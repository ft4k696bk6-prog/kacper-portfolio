import test from 'node:test'
import assert from 'node:assert/strict'
import {
  day,
  defaults,
  devices,
  weatherTypes,
  conflicts,
  dt,
  shade,
  economics,
  EV_SIZE,
  efficiency,
  evEfficiency,
} from '../src/grid/engine.ts'

const near = (x, y) => assert.ok(Number.isFinite(x) && Math.abs(x - y) < 1e-7, x + ' differs from ' + y)
const sum = (d) => Object.values(d).reduce((a, b) => a + b, 0)
const integral = (sample, k) => sample.reduce((t, f) => t + dt * f[k], 0)
const roof = Array.from({ length: 18 }, (_, i) => i)
const equipped = (patch = {}) => ({
  ...defaults(),
  capacity: 10,
  panels: roof.slice(1, 13),
  hybrid: true,
  isolated: true,
  backup: true,
  ...patch,
})

test('Grid only start and household controls affect costs at 19:45', () => {
  const c = defaults()
  const frames = day(c, 'sun')
  assert.equal(frames.length, 96)
  assert.deepEqual(frames, day(c, 'sun'))
  const all = frames[79]
  near(all.hour, 19.75)
  near(all.load, all.grid)
  near(all.cost, all.grid * dt * c.buy)
  assert.equal(all.soc, 0)
  assert.equal(all.pv, 0)
  assert.ok(all.load > frames[44].load)
  for (const d of devices) {
    const disabled = day({ ...c, devices: { ...c.devices, [d]: false } }, 'sun')[79]
    near(disabled.grid, all.grid - all.demand[d])
    assert.ok(disabled.cost < all.cost)
  }
  assert.deepEqual(defaults(), c)
})

test('Panel slots, shade, tilt, direction, weather, seasons and AC clipping change production', () => {
  const prod = (changes, weather = 'sun', slot = 48) =>
    day(equipped({ panels: [1], ...changes }), weather)[slot].rawPV
  near(prod({ panels: [0] }), prod({}) * (1 - shade(0)))
  near(prod({ panels: [1, 1, -1, 18, 1.1, NaN] }), prod({}))
  near(prod({ watt: 225 }), prod({}) * 0.5)
  assert.ok(prod({ tilt: 30 }) > prod({ tilt: 80 }))
  assert.ok(prod({ direction: 'E' }, 'sun', 32) > prod({ direction: 'W' }, 'sun', 32))
  assert.ok(prod({ direction: 'W' }, 'sun', 64) > prod({ direction: 'E' }, 'sun', 64))
  near(prod({ direction: 'W', tilt: 0 }), prod({ direction: 'E', tilt: 0 }))
  near(prod({}, 'sun', 1), 0)
  assert.ok(prod({}, 'sun') > prod({}, 'cloud'))
  assert.ok(prod({}, 'cloud') > prod({}, 'overcast'))
  assert.ok(prod({}, 'rain') < prod({}, 'overcast'))
  near(prod({}, 'winter', 28), 0)
  assert.ok(prod({}, 'sun', 28) > 0)
  const noon = day(equipped({ panels: roof, inverter: 1 }), 'sun')[48]
  assert.ok(noon.clipped > 0 && noon.log.includes('clipped'))
  near(noon.pv, 1)
  near(noon.rawPV, noon.clipped + noon.pv)
  const narrow = day(equipped({ inverter: 0 }), 'sun')
  near(integral(narrow, 'pv') + integral(narrow, 'discharge'), 0)
})

test('Battery fills without exceeding capacity, reserve or port ratings', () => {
  const c = equipped({ capacity: 5, charge: 1.9, discharge: 0.73, reserve: 15 })
  const rows = day(c, 'sun')
  near(rows[0].startSoc, 1)
  near(Math.max(...rows.map((f) => f.soc)), c.capacity)
  near(Math.min(...rows.map((f) => f.soc)), (c.capacity * c.reserve) / 100)
  near(Math.max(...rows.map((f) => f.charge)), c.charge)
  near(Math.max(...rows.map((f) => f.discharge)), c.discharge)
  near(
    rows.at(-1).soc - rows[0].startSoc,
    integral(rows, 'charge') * efficiency - integral(rows, 'discharge') / efficiency,
  )
  const socEmpty = day(equipped({ capacity: 0 }), 'sun')
  near(integral(socEmpty, 'discharge') + integral(socEmpty, 'charge'), 0)
  const locked = day(equipped({ reserve: 100 }), 'sun')
  near(integral(locked, 'discharge'), 0)
  assert.ok(integral(locked, 'charge') > 0)
})

test('Conflicting, disconnected, zero charge, full and disabled states do not charge', () => {
  const base = equipped({ capacity: 20 })
  assert.ok(day(base, 'sun')[48].charge > 0)
  assert.ok(conflicts({ ...base, exportFirst: true }))
  for (const [changes, reason] of [
    [{ exportFirst: true }, 'conflict'],
    [{ connected: false }, 'offline'],
    [{ charge: 0 }],
    [{ capacity: 5 }, 'full'],
    [{ store: false }],
  ]) {
    const f = day({ ...base, ...changes }, 'sun')[48]
    if (reason) assert.ok(f.log.includes(reason))
    near(f.charge, 0)
    assert.ok(f.grid < 0)
  }
  const restricted = day({ ...base, store: false, exportSurplus: false }, 'sun')[48]
  near(restricted.grid, 0)
  near(restricted.pv, restricted.load)
  assert.ok(restricted.curtailed > 0)
})

test('Managed loads preserve essential circuits, while missing backup is a real outage', () => {
  const c = equipped({ limit: 0.4, shed: true })
  const regular = day(c, 'sun')[79]
  assert.ok(regular.load <= c.limit && regular.shed > 1)
  near(regular.unmet, 0)
  for (const d of c.essential) near(regular.served[d], regular.demand[d])
  for (const missing of ['backup', 'isolated', 'hybrid']) {
    const interrupted = day({ ...c, [missing]: false }, 'sun', 2)
    assert.equal(interrupted.filter((f) => !f.online).length, 8)
    for (const f of interrupted.slice(80, 88)) {
      near(f.grid, 0)
      near(f.load, 0)
      assert.equal(f.island, false)
      assert.ok(f.log.includes('blocked') && f.essentialUnmet > 0)
    }
    assert.equal(interrupted[88].online, true)
  }
  const survival = day(c, 'sun', 4)
  near(integral(survival, 'essentialUnmet'), 0)
  assert.ok(survival.at(-1).island && survival.at(-1).soc > 0)
  for (const bad of [
    { discharge: 0.01 },
    { capacity: 0.01 },
    { connected: false },
    { useBattery: false },
    { panels: [] },
  ]) {
    assert.ok(integral(day({ ...c, ...bad }, 'sun', 4), 'essentialUnmet') > 0)
  }
  const highPriority = day({ ...c, discharge: 0.3, shed: false }, 'sun', 4)[80]
  assert.ok(highPriority.unmet > 0)
  near(highPriority.essentialUnmet, 0)
})

test('EV waits for solar surplus, obeys departure and cannot charge for free', () => {
  const c = equipped({ ev: true })
  const now = day(c, 'sun')
  const smart = day({ ...c, solarEV: true }, 'sun')
  near(smart[0].ev, 0)
  near(now[0].ev, c.evMax)
  near(now.at(-1).evPct, c.evTarget)
  near(smart.at(-1).evPct, c.evTarget)
  near(integral(smart, 'ev') * evEfficiency, ((c.evTarget - c.evStart) / 100) * EV_SIZE)
  assert.ok(smart.reduce((v, f) => v + f.cost, 0) < now.reduce((v, f) => v + f.cost, 0))
  const tight = day({ ...c, evMax: 2, departure: 2, solarEV: true }, 'rain')
  near(integral(tight, 'ev'), 4)
  assert.ok(tight[8].evPct < c.evTarget)
  assert.ok(tight.slice(8).every((f) => f.ev === 0))
  near(integral(day({ ...c, gridEV: false, panels: [] }, 'sun'), 'ev'), 0)
  near(integral(day({ ...c, evTarget: 30 }, 'sun'), 'ev'), 0)
  near(integral(day({ ...c, ev: false }, 'sun'), 'ev'), 0)
})

test('Annual estimates use the same served demand, carry energy and distinguish capex from opex', () => {
  const c = defaults()
  const base = economics(c)
  near(base.demand, c.annual)
  near(base.imported, c.annual)
  near(base.baseline, c.annual * c.buy)
  near(base.savings, -c.upkeep)
  assert.equal(base.payback, null)
  const fit = economics(equipped())
  const expensive = economics(equipped({ capacity: 75 }))
  near(fit.investment, ((12 * c.watt) / 1000) * c.pvPrice + 10 * c.batteryPrice + c.extras)
  near(fit.cost, fit.imported * c.buy - fit.exported * c.sell + c.upkeep)
  near(fit.autonomy, 100 * (1 - fit.imported / fit.demand))
  near(fit.selfUse, 100 * (1 - fit.exported / fit.pv))
  near(fit.payback, fit.investment / fit.savings)
  assert.ok(expensive.payback > fit.payback)
  assert.ok(economics(equipped({ sunProfile: 55 })).pv < fit.pv)
  assert.ok(economics(equipped({ ev: true })).demand > fit.demand)
  const empty = economics(equipped({ annual: 0, capacity: 999, charge: 0.01 }))
  near(empty.demand, 0)
  near(empty.exported, empty.pv)
  near(empty.autonomy, 0)
  near(empty.selfUse, 0)
  const noPV = economics(equipped({ panels: [], reserve: 0 }))
  near(noPV.imported, base.imported)
})

test('Conservation and deterministic replay across 240 configurations and 23,040 intervals', () => {
  let seed = 43
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const bit = () => random() > 0.5
  for (let run = 0; run < 240; run++) {
    const c = equipped({
      panels: roof.filter(bit),
      direction: ['E', 'S', 'W'][run % 3],
      tilt: 90 * random(),
      inverter: random() * 9,
      reserve: 100 * random(),
      capacity: random() * 28,
      charge: random() * 7,
      discharge: random() * 5,
      connected: bit(),
      backup: bit(),
      hybrid: bit(),
      isolated: bit(),
      ev: bit(),
      evStart: 100 * random(),
      evTarget: 100 * random(),
      evMax: random() * 11,
      gridEV: bit(),
      solarEV: bit(),
      store: bit(),
      useBattery: bit(),
      exportFirst: bit(),
      exportSurplus: bit(),
      essential: devices.filter(bit),
      devices: Object.fromEntries(devices.map((d) => [d, bit()])),
      annual: 10000 * random(),
      sunProfile: 200 * random(),
      limit: 9 * random(),
      shed: bit(),
      departure: Math.ceil(random() * 24),
    })
    const weather = weatherTypes[run % weatherTypes.length]
    const test = day(c, weather, run % 5)
    assert.deepEqual(test.at(-1), day(c, weather, run % 5).at(-1))
    let previousSoc = c.capacity * 0.2,
      previousEV = c.evStart
    for (const f of test) {
      assert.ok(f.soc >= 0 && f.soc <= c.capacity)
      assert.ok(f.evPct >= previousEV && f.evPct <= Math.max(c.evStart, c.evTarget) + 1e-9)
      assert.ok(f.charge <= c.charge && f.discharge <= c.discharge && f.ev <= c.evMax)
      assert.ok(f.charge === 0 || f.discharge === 0)
      assert.ok(f.pv + f.discharge <= c.inverter + 1e-8)
      if (!f.online) near(f.grid, 0)
      if (!c.exportSurplus) assert.ok(f.grid >= 0)
      if (f.discharge > 0) assert.ok(f.soc + 1e-9 >= (c.reserve * c.capacity) / 100)
      near(f.startSoc, previousSoc)
      near(f.startEV, previousEV)
      near(f.soc - previousSoc, dt * (f.charge * efficiency - f.discharge / efficiency))
      near(((f.evPct - previousEV) / 100) * EV_SIZE, dt * f.ev * evEfficiency)
      near(f.rawPV, f.clipped + f.curtailed + f.pv)
      near(f.pv + f.grid + f.discharge, f.load + f.charge)
      near(f.load, sum(f.served) + f.ev)
      near(sum(f.demand), sum(f.served) + f.unmet + f.shed)
      near(f.balance, 0)
      near(
        (f.rawPV + f.grid - f.clipped - f.curtailed - sum(f.served) - f.loss) * dt,
        f.soc - previousSoc + ((f.evPct - previousEV) * EV_SIZE) / 100,
      )
      previousSoc = f.soc
      previousEV = f.evPct
    }
  }
})

test('The custom EMS connection is evaluated at every step and never switches off a protected load', () => {
  const c = {
    ...defaults(),
    panels: [1, 2, 3, 4, 5, 7, 8, 9],
    capacity: 12,
    hybrid: true,
    backup: true,
    isolated: true,
  }
  const before = day(c, 'sun', 3)
  c.rule = { source: 'outage', enabled: true, target: 'ac', threshold: 0 }
  const outage = day(c, 'sun', 3)
  assert.deepEqual(outage.slice(0, 80), before.slice(0, 80))
  assert(outage[80].log.includes('pause'))
  assert.equal(outage[80].served.ac, 0)
  assert(outage[91].soc > before[91].soc)
  c.essential.push('ac')
  const shield = day(c, 'sun', 3)
  assert(shield[80].log.includes('protected'))
  assert(shield[80].served.ac > 0)
  assert(!shield[80].log.includes('pause'))
})
test('EMS uses pre-control demand, available PV and starting battery level for its three threshold sources', () => {
  const c = { ...defaults(), panels: [1, 2, 3, 4, 5, 7, 8, 9], capacity: 12 }
  const profile = day(c)
  for (const [source, threshold, signal] of [
    ['pv', 0.75, (x) => x.pv < 0.75],
    ['load', 1, (x) => x.load > 1],
    ['soc', 50, (x) => x.startSoc < c.capacity / 2],
  ]) {
    c.rule = { source, threshold, enabled: true, target: 'pc' }
    const result = day(c)
    let off = 0
    result.forEach((f, i) => {
      const shouldPause = signal(source === 'soc' ? f : profile[i])
      assert.equal(f.log.includes('pause'), shouldPause)
      if (shouldPause) {
        assert.equal(f.served.pc, 0)
        off++
      }
    })
    assert(off > 0 && off < 96)
  }
})
