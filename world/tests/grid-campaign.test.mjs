import test from 'node:test'
import assert from 'node:assert/strict'
import { day, defaults, devices, dt, shade, weatherTypes } from '../src/grid/engine.ts'
import {
  audit,
  changes,
  clock,
  fresh,
  peak,
  pointPower,
  restore,
  slots,
  steps,
  sum,
  times,
  views,
  why,
} from '../src/grid/campaign.ts'

const near = (x, y) => assert.ok(Number.isFinite(x) && Math.abs(x - y) < 1e-8, x + ' differs from ' + y)
const home = (patch = {}) =>
  changes(defaults(), {
    panels: slots(defaults(), 12),
    capacity: 10,
    hybrid: true,
    backup: true,
    isolated: true,
    ...patch,
  })
const blackout = (c, hours, weather = 'sun') => day(c, weather, hours).filter((f) => !f.online)

test('Fresh campaign starts in the evening with grid power only, independently of other saves', () => {
  const first = fresh(),
    other = fresh()
  assert.equal(first.mission, 1)
  assert.equal(first.reached, 1)
  assert.equal(first.tick, times[0])
  assert.equal(clock(first.tick * dt), '19:45')
  assert.equal(clock(95 * dt), '23:45')
  assert.equal(views.length, steps.length)
  assert.equal(times.length, steps.length)
  assert.ok(times.every((i) => Number.isInteger(i) && i >= 0 && i < 96))
  const frame = day(first.c, first.weather)[first.tick]
  assert.ok(frame.load > 0)
  near(frame.grid, frame.load)
  near(frame.pv + frame.soc + frame.ev, 0)
  first.c.panels.push(6)
  first.c.devices.fridge = false
  first.log.push('first save')
  assert.deepEqual(other, fresh())
})

test('Roof allocation retains custom placement, fills unshaded slots first and caps physical occupancy', () => {
  const start = defaults()
  const all = slots(start, 18)
  assert.deepEqual(
    [...all].sort((a, b) => a - b),
    Array.from({ length: 18 }, (_, i) => i),
  )
  assert.deepEqual(slots(start, 20), all)
  assert.ok(all.slice(0, 16).every((i) => shade(i) === 0))
  assert.ok(all.slice(16).every((i) => shade(i) > 0))
  const custom = changes(start, { panels: [17, 0, 17, 5, 0, 1.3, -1, 18, NaN], watt: 500 })
  assert.deepEqual(custom.panels, [17, 0, 5])
  near(peak(custom), 1.5)
  assert.deepEqual(slots(custom, 0), [])
  assert.deepEqual(slots(custom, 2), [17, 0])
  const expanded = slots(custom, 12)
  assert.deepEqual(expanded.slice(0, 3), custom.panels)
  assert.equal(new Set(expanded).size, 12)
  near(peak(changes(custom, { panels: expanded })), 6)
  assert.deepEqual(custom.panels, [17, 0, 5])
  assert.deepEqual(start.panels, [])
})

test('Backup requires a working storage link, hybrid inverter, backup system and grid isolation', () => {
  for (const patch of [
    { hybrid: false },
    { isolated: false },
    { backup: false },
    { connected: false },
    { capacity: 0 },
  ]) {
    const c = home(patch)
    const result = audit(c, 'sun', 3)
    assert.equal(result.ok, false)
    assert.equal(result.reason, 'mode')
    assert.equal(result.first, 20)
    assert.ok(result.lost >= result.missing && result.missing > 0)
    assert.ok(blackout(c, 3).every((f) => f.grid === 0 && f.load === 0))
  }
  const success = audit(home(), 'sun', 3)
  assert.equal(success.ok, true)
  assert.equal(success.reason, 'ok')
  near(success.lost, 0)
  near(success.missing, 0)
  assert.ok(success.begin > success.end)
})

test('Switching off or demoting essential circuits cannot earn a blackout pass', () => {
  const base = home()
  for (const essential of [[], ['lights'], ['fridge'], ['heat', 'oven'], ['fridge', 'fridge']]) {
    const result = audit(changes(base, { essential }), 'sun', 2)
    assert.equal(result.ok, false)
    assert.equal(result.reason, 'off')
  }
  for (const disabled of [['lights'], ['fridge'], devices]) {
    const toggles = { ...base.devices }
    for (const id of disabled) toggles[id] = false
    const result = audit(changes(base, { devices: toggles }), 'sun', 2)
    near(result.missing, 0)
    assert.equal(result.reason, 'off')
    assert.equal(result.ok, false)
  }
  assert.ok(audit(changes(base, { essential: ['fridge', 'heat', 'lights'] }), 'sun', 2).ok)
})

test('A power shortage is distinct from exhaustion, and a priority pass may leave other loads unserved', () => {
  for (const patch of [{ discharge: 0.1 }, { useBattery: false }]) {
    const c = home(patch)
    const result = audit(c, 'sun', 3)
    assert.equal(result.reason, 'power')
    assert.ok(!result.ok && result.missing > 0)
    assert.ok(result.end > (c.capacity * c.reserve) / 100)
  }
  const limited = home({ discharge: 0.5 })
  const report = audit(limited, 'sun', 3)
  assert.ok(report.ok && report.lost > 0)
  near(report.missing, 0)
  const expanded = changes(limited, { essential: [...limited.essential, 'oven'] })
  assert.equal(audit(expanded, 'sun', 3).reason, 'power')
  assert.ok(Object.values(why).every((pair) => pair.length === 2 && pair.every((s) => s.trim())))
})

test('Longer outage reveals the first failed quarter. Reducing optional demand repairs the same design', () => {
  const small = home({ capacity: 6 })
  assert.ok(audit(small, 'sun', 1).ok)
  const report = audit(small, 'sun', 4)
  assert.equal(report.reason, 'reserve')
  assert.equal(report.ok, false)
  assert.ok(report.first > 20 && report.first < 24)
  near(report.end, (small.capacity * small.reserve) / 100)
  const corrected = changes(small, { devices: { ...small.devices, oven: false } })
  assert.equal(audit(corrected, 'sun', 4).ok, true)
  assert.deepEqual(audit(small, 'sun', 4), report)
})

test('Each weather profile feeds the outage audit from its own prior energy history', () => {
  const c = home()
  for (const weather of weatherTypes) {
    for (const duration of [1, 2, 3, 4]) {
      const report = audit(c, weather, duration)
      const rows = blackout(c, duration, weather)
      assert.equal(report.duration, duration)
      assert.equal(rows.length, duration / dt)
      near(report.begin, day(c, weather)[79].soc)
      near(report.end, rows.at(-1).soc)
      near(report.lost, sum(rows, 'unmet'))
      near(
        report.missing,
        rows.reduce((n, f) => n + dt * f.essentialUnmet, 0),
      )
      const failure = rows.find((f) => f.essentialUnmet > 1e-6)
      assert.equal(report.ok, !failure)
      if (failure) near(report.first, failure.hour)
    }
  }
  const dry = audit(c, 'sun', 3),
    wet = audit(c, 'rain', 3)
  assert.ok(dry.begin > wet.begin && dry.ok && !wet.ok)
  assert.ok(sum(day(c, 'winter'), 'pv') < sum(day(c, 'sun'), 'pv'))
})

test('Daily totals split import/export, integrate powers once and preserve already-priced intervals', () => {
  const c = home({ ev: true, solarEV: false, evTarget: 50 })
  const frames = day(c, 'sun')
  const incoming = sum(frames, 'grid'),
    outgoing = sum(frames, 'out')
  assert.ok(incoming > 0 && outgoing > 0)
  near(
    incoming - outgoing,
    frames.reduce((n, f) => n + dt * f.grid, 0),
  )
  near(sum(frames, 'cost'), incoming * c.buy - outgoing * c.sell)
  near(
    sum(frames, 'lost'),
    frames.reduce((n, f) => n + dt * f.loss, 0),
  )
  near(
    sum(frames, 'ev'),
    frames.reduce((n, f) => n + dt * f.ev, 0),
  )
  near(
    sum(frames, 'load') - sum(frames, 'ev'),
    frames.reduce((n, f) => n + dt * pointPower('loads', f), 0),
  )
  near(
    sum(frames, 'pv') + incoming - outgoing - sum(frames, 'load'),
    frames.reduce((n, f) => n + dt * pointPower('battery', f), 0),
  )
  for (const f of frames) {
    near(pointPower('grid', f), pointPower('meter', f))
    near(pointPower('panel', f), f.load)
    near(pointPower('ev', f), f.ev)
    for (const d of devices) near(pointPower(d, f), f.served[d])
  }
  for (const key of ['grid', 'out', 'load', 'pv', 'ev', 'cost', 'unmet', 'lost']) near(sum([], key), 0)
})

test('Serialized campaign preserves decisions, report and previous configuration after a reload', () => {
  const c = home({ capacity: 6, ev: true, solarEV: true })
  const report = audit(c, 'sun', 3)
  const state = {
    ...fresh(),
    mission: 7,
    reached: 8,
    previous: home(),
    test: true,
    report,
    tick: report.first / dt,
    read: true,
    visited: ['rain', 'sun'],
    log: ['PV', 'EV'],
    client: 'demo',
    c,
  }
  const loaded = restore(JSON.parse(JSON.stringify(state)))
  assert.deepEqual(loaded, state)
  assert.deepEqual(audit(loaded.c, loaded.weather, loaded.hours), loaded.report)
  assert.ok(audit(loaded.previous, loaded.weather, loaded.hours).ok)
  const older = { ...loaded.c }
  delete older.evMax
  const migrated = restore({ ...loaded, c: older })
  assert.equal(migrated.c.evMax, defaults().evMax)
  assert.deepEqual(migrated.c.panels, c.panels)
  assert.equal(migrated.mission, loaded.mission)
})

test('Invalid chapter positions and structurally unusable saves start a fresh run', () => {
  const g = { ...fresh(), mission: 5, reached: 6, read: true, c: home() }
  for (const saved of [
    null,
    {},
    { ...g, c: null },
    { ...g, c: { ...g.c, panels: null } },
    { ...g, c: { ...g.c, devices: null } },
    { ...g, mission: 0 },
    { ...g, mission: steps.length + 1 },
    { ...g, tick: -1 },
    { ...g, tick: 96 },
    { ...g, tick: 20.5 },
  ]) {
    assert.deepEqual(restore(saved), fresh())
  }
})

test('An optional circuit that was marked as a priority may be turned off deliberately', () => {
  const c = home({ essential: ['lights', 'fridge', 'oven'], devices: { ...defaults().devices, oven: false } })
  const report = audit(c, 'sun', 3)
  assert.equal(report.reason, 'ok')
  assert.equal(report.ok, true)
  near(report.missing, 0)
})

test('Local repair normalizes the roof and invalid outage settings without deleting progress', () => {
  const state = {
    ...fresh(),
    mission: 7,
    reached: 7,
    c: home({ essential: null, panels: [17, 17, -1, 2, 18, 0.5, 6] }),
  }
  for (const hours of [0, -1, 5, 1.3, null]) {
    const recovered = restore({ ...state, hours })
    assert.equal(recovered.hours, 3)
    assert.equal(recovered.mission, 7)
    assert.deepEqual(recovered.c.essential, defaults().essential)
    assert.deepEqual(recovered.c.panels, [17, 2, 6])
    assert.deepEqual(slots(recovered.c, -1), [])
    near(peak(recovered.c), (3 * recovered.c.watt) / 1000)
    assert.equal(audit(recovered.c, recovered.weather, recovered.hours).duration, 3)
  }
})

test('Restore retains priority order under limited power and recalculates a stale success report', () => {
  const c = home({ essential: ['oven', 'lights', 'fridge'], discharge: 0.5 })
  const original = day(c, 'sun', 3)[80]
  const stale = audit(home(), 'sun', 3)
  assert.ok(stale.ok)
  const recovered = restore({
    ...fresh(),
    c: { ...c, essential: [...c.essential, 'oven', 'unknown'] },
    mission: 7,
    reached: 7,
    tick: 80,
    test: true,
    report: stale,
  })
  assert.deepEqual(recovered.c.essential, c.essential)
  assert.deepEqual(day(recovered.c, recovered.weather, recovered.hours)[80].served, original.served)
  assert.deepEqual(recovered.report, audit(c, 'sun', 3))
  assert.equal(recovered.report.reason, 'power')
})
