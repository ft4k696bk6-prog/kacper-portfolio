// Quarter-hour teaching model. Power in kW, stored energy in kWh, rates in PLN/kWh.
// The simulation has no live tariff feed and no connection to physical equipment.
export type Device = 'lights' | 'fridge' | 'ac' | 'heat' | 'washer' | 'oven' | 'pc'
export type Weather = 'sun' | 'cloud' | 'overcast' | 'rain' | 'winter'
export const devices: Device[] = ['lights', 'fridge', 'ac', 'heat', 'washer', 'oven', 'pc']
export const weatherTypes: Weather[] = ['sun', 'cloud', 'overcast', 'rain', 'winter']
export const dt = 0.25
export const EV_SIZE = 60
export const efficiency = 0.95 // one-way stationary storage
export type Rule = {
  source: 'outage' | 'soc' | 'pv' | 'load'
  threshold: number
  target: Device
  enabled: boolean
}
export type Config = {
  rule: Rule
  panels: number[]
  watt: number
  direction: 'S' | 'E' | 'W'
  tilt: number
  inverter: number
  capacity: number
  charge: number
  discharge: number
  reserve: number
  backup: boolean
  isolated: boolean
  hybrid: boolean
  devices: Record<Device, boolean>
  essential: Device[]
  ev: boolean
  evStart: number
  evTarget: number
  evMax: number
  departure: number
  gridEV: boolean
  solarEV: boolean
  store: boolean
  useBattery: boolean
  exportSurplus: boolean
  exportFirst: boolean
  shed: boolean
  limit: number
  connected: boolean
  annual: number
  sunProfile: number
  pvPrice: number
  batteryPrice: number
  extras: number
  buy: number
  sell: number
  upkeep: number
}
export type Frame = {
  hour: number
  sun: number
  pv: number
  load: number
  charge: number
  discharge: number
  grid: number
  ev: number
  soc: number
  evPct: number
  unmet: number
  online: boolean
  served: Record<Device, number>
  demand: Record<Device, number>
  log: string[]
  rawPV: number
  clipped: number
  curtailed: number
  loss: number
  cost: number
  shed: number
  startSoc: number
  startEV: number
  island: boolean
  essentialUnmet: number
  balance: number
}
export type Economy = {
  demand: number
  pv: number
  imported: number
  exported: number
  selfUse: number
  autonomy: number
  investment: number
  baseline: number
  cost: number
  savings: number
  payback: number | null
}
export function defaults(): Config {
  return {
    rule: { source: 'outage', threshold: 0, target: 'ac', enabled: false },
    panels: [],
    watt: 450,
    direction: 'S',
    tilt: 30,
    inverter: 5,
    capacity: 0,
    charge: 3,
    discharge: 3,
    reserve: 15,
    backup: false,
    isolated: false,
    hybrid: false,
    devices: { lights: true, fridge: true, ac: true, heat: true, washer: true, oven: true, pc: true },
    essential: ['lights', 'fridge'],
    ev: false,
    evStart: 40,
    evTarget: 65,
    evMax: 7.4,
    departure: 18,
    gridEV: true,
    solarEV: false,
    store: true,
    useBattery: true,
    exportSurplus: true,
    exportFirst: false,
    shed: false,
    limit: 6,
    connected: true,
    annual: 5200,
    sunProfile: 100,
    pvPrice: 3400,
    batteryPrice: 1400,
    extras: 3200,
    buy: 1.04,
    sell: 0.32,
    upkeep: 280,
  }
}

export const evEfficiency = 0.92
const epsilon = 1e-8
const rad = Math.PI / 180
const bounded = (n: number, lo: number, hi: number) =>
  Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo
const positive = (n: number) => bounded(n, 0, 1e8)
const sum = (values: Record<Device, number>) => devices.reduce((t, k) => t + values[k], 0)
const on = (h: number, from: number, to: number) => h >= from && h < to

export function conflicts(c: Config) {
  return c.store && c.exportFirst
}

// Shadows of a chimney in the first two rows. A western obstruction primarily
// removes afternoon light. The cell coordinates also drive the roof overlay.
export function shade(slot: number, hour = 12) {
  if (slot !== 0 && slot !== 6) return 0
  return (slot === 0 ? 0.73 : 0.45) * bounded((hour - 6) / 6, 0.28, 1)
}
export function solar(hour: number, weather: Weather) {
  const winter = weather === 'winter'
  const span = winter ? 8 : 13
  const fraction = bounded(0.5 + (hour - 12) / span, 0, 1)
  const sun = fraction === 0 || fraction === 1 ? 0 : Math.sin(Math.PI * fraction) * (winter ? 0.54 : 1)
  const cloud =
    weather === 'sun'
      ? 1
      : weather === 'cloud'
        ? 0.65 + 0.16 * Math.cos(hour * 2.35)
        : weather === 'overcast'
          ? 0.3
          : weather === 'rain'
            ? 0.15
            : 0.68
  const azimuth = (fraction - 0.5) * Math.PI
  return { sun, cloud, azimuth, altitude: sun * 60 * rad }
}

// Typical *average* power over the interval, taking thermostat cycles into account.
function household(h: number, w: Weather): Record<Device, number> {
  const eve = on(h, 17, 23.5)
  const morning = on(h, 6, 9)
  const cold = w === 'winter'
  return {
    lights: eve || morning ? 0.155 : cold || w === 'rain' ? 0.05 : 0.022,
    fridge: Math.floor(h * 4) % 4 === 0 ? 0.124 : 0.044,
    ac: cold ? 0 : on(h, 12, 21) ? (w === 'sun' ? 0.55 : w === 'cloud' ? 0.36 : 0.105) : 0.012,
    heat: (cold ? 1.95 : w === 'rain' ? 1.04 : w === 'sun' ? 0.36 : 0.61) * (morning || eve ? 1.0 : 0.32),
    washer: on(h, 19, 20.5) ? (h < 19.5 ? 1.58 : 0.19) : 0.003,
    oven: on(h, 19.5, 20.5) ? 2.35 : 0.002,
    pc: on(h, 8, 11) || on(h, 17, 23) ? 0.2 : 0.009,
  }
}
const days = weatherTypes.map((weather) => Array.from({ length: 96 }, (_, i) => household(i * dt, weather)))
const scaleBase =
  days.reduce((acc, weather) => acc + weather.reduce((t, row) => t + sum(row) * dt, 0), 0) * 73

function normalize(c: Config): Config {
  return {
    ...c,
    panels: [...new Set(c.panels.filter((i) => Number.isInteger(i) && i >= 0 && i < 18))],
    watt: bounded(c.watt, 0, 2000),
    inverter: positive(c.inverter),
    tilt: bounded(c.tilt, 0, 90),
    capacity: positive(c.capacity),
    charge: positive(c.charge),
    discharge: positive(c.discharge),
    reserve: bounded(c.reserve, 0, 100),
    limit: positive(c.limit),
    evStart: bounded(c.evStart, 0, 100),
    evTarget: bounded(c.evTarget, 0, 100),
    evMax: positive(c.evMax),
    departure: Math.round(bounded(c.departure, 0, 24) / dt) * dt,
    annual: positive(c.annual),
    sunProfile: bounded(c.sunProfile, 0, 400),
    buy: positive(c.buy),
    sell: positive(c.sell),
    extras: positive(c.extras),
    upkeep: positive(c.upkeep),
    pvPrice: positive(c.pvPrice),
    batteryPrice: positive(c.batteryPrice),
    essential: [...new Set(c.essential.filter((d) => devices.includes(d)))],
  }
}
function output(c: Config, weather: Weather, h: number) {
  const { sun, cloud, azimuth, altitude } = solar(h, weather)
  const facing = c.direction === 'S' ? 0 : c.direction === 'E' ? -Math.PI / 2 : Math.PI / 2
  const slope = c.tilt * rad
  const cosine = Math.max(
    0,
    Math.sin(altitude) * Math.cos(slope) + Math.cos(altitude) * Math.sin(slope) * Math.cos(azimuth - facing),
  )
  const irradiance = (sun * cloud * (0.18 + 0.82 * cosine) * 0.86 * c.sunProfile) / 100
  let equivalent = 0
  for (const i of c.panels) equivalent += 1 - shade(i, h)
  return { sun, rawPV: (equivalent * c.watt * irradiance) / 1000 }
}
type Cycle = { soc: number; evPct: number }
function step(c: Config, weather: Weather, i: number, state: Cycle, outageHours: number): Frame {
  const hour = i * dt
  const online = !on(hour, 20, 20 + outageHours)
  const island = !online && c.backup && c.hybrid && c.isolated
  const live = online || island
  const log: string[] = []
  if (!online) log.push('outage', island ? 'island' : 'blocked')
  const { sun, rawPV } = output(c, weather, hour)
  const availablePV = Math.min(c.inverter, rawPV)
  const clipped = rawPV - availablePV
  const acPV = live ? availablePV : 0
  if (clipped > epsilon) log.push('clipped')
  if (rawPV > epsilon && (c.panels.includes(0) || c.panels.includes(6))) log.push('shade')
  const startSoc = bounded(state.soc, 0, c.capacity)
  const startEV = state.evPct
  const floor = (c.capacity * c.reserve) / 100
  const battery = live && c.connected && c.capacity > 0
  if (!c.connected && c.capacity > 0) log.push('offline')
  if (conflicts(c)) log.push('conflict')
  const maxDischarge =
    battery && c.useBattery
      ? Math.min(c.discharge, c.inverter - acPV, (Math.max(0, startSoc - floor) * efficiency) / dt)
      : 0
  const profile = days[weatherTypes.indexOf(weather)][i]
  const demand = {} as Record<Device, number>
  const served = {} as Record<Device, number>
  for (const d of devices) demand[d] = c.devices[d] ? (profile[d] * c.annual) / scaleBase : 0
  const rule = c.rule
  const triggered =
    rule?.enabled &&
    (rule.source === 'outage'
      ? !online
      : rule.source === 'pv'
        ? acPV < rule.threshold
        : rule.source === 'soc'
          ? c.capacity > 0 && startSoc * 100 < c.capacity * rule.threshold
          : sum(demand) > rule.threshold)
  if (triggered && c.essential.includes(rule.target)) log.push('protected')
  let headroom = c.shed ? c.limit : Infinity
  let supply = online ? Infinity : acPV + maxDischarge
  let essentialUnmet = 0,
    unmet = 0,
    shed = 0
  // Feed high-priority circuits first. The EMS may pause complete optional
  // circuits, never an essential one. Unserved power is tracked separately.
  for (const d of [...c.essential, ...devices.filter((d) => !c.essential.includes(d))]) {
    const important = c.essential.includes(d)
    const paused = triggered && d === rule.target && demand[d] > epsilon
    if (!important && (paused || demand[d] > headroom + epsilon)) {
      if (paused) log.push('pause')
      served[d] = 0
      shed += demand[d]
      continue
    }
    const actual = Math.min(demand[d], supply)
    const missing = demand[d] - actual
    if (important) essentialUnmet += missing
    unmet += missing
    headroom = Math.max(0, headroom - actual)
    supply -= actual
    served[d] = actual
  }
  const house = sum(served)
  if (shed > epsilon) log.push('shed')
  if (unmet > epsilon) log.push('unmet')
  const surplus = Math.max(0, acPV - house)
  // Vehicle is connected at midnight and leaves at departure. Solar priority
  // defers imports until the last feasible slot given the AC charger's rating.
  let ev = 0
  if (c.ev && online && hour < c.departure && startEV < c.evTarget) {
    const needed = (((c.evTarget - startEV) / 100) * EV_SIZE) / evEfficiency
    const future = Math.max(0, c.departure - hour - dt) * c.evMax
    const urgent = Math.max(0, needed - future) / dt
    const requested = !c.gridEV ? surplus : c.solarEV ? Math.max(surplus, urgent) : c.evMax
    ev = Math.min(requested, headroom, c.evMax, needed / dt)
  }
  const evPct = bounded(
    startEV + (100 * ev * dt * evEfficiency) / EV_SIZE,
    startEV,
    Math.max(startEV, c.evTarget),
  )
  if (ev > epsilon) log.push('ev')
  const load = house + ev
  const excess = Math.max(0, acPV - load)
  const shortage = Math.max(0, load - acPV)
  const charge =
    battery && c.store && !c.exportFirst
      ? Math.min(excess, c.charge, (c.capacity - startSoc) / (efficiency * dt))
      : 0
  // Surplus-priority charging never drains the stationary battery into the car.
  const discharge = Math.min(maxDischarge, c.solarEV ? Math.max(0, house - acPV) : shortage)
  const soc = bounded(startSoc + (charge * efficiency - discharge / efficiency) * dt, 0, c.capacity)
  const sell = online && c.exportSurplus ? excess - charge : 0
  const grid = online ? shortage - discharge - sell : 0
  const curtailed = Math.max(0, availablePV - acPV + excess - charge - sell)
  const pv = Math.max(0, acPV - excess + charge + sell)
  const loss = charge * (1 - efficiency) + discharge * (1 / efficiency - 1) + ev * (1 - evEfficiency)
  const cost = dt * grid * (grid >= 0 ? c.buy : c.sell)
  if (charge > epsilon) log.push('store')
  if (discharge > epsilon) log.push('supply')
  if (sell > epsilon) log.push('export')
  if (curtailed > epsilon) log.push('curtail')
  if (battery && soc >= c.capacity - epsilon) log.push('full')
  if (battery && soc <= floor + epsilon && shortage > epsilon) log.push('reserve')
  // Check the whole boundary, including the chemical energy added to both
  // batteries. AC flows, curtailment and round-trip losses are not double-counted.
  const netStored = (soc - startSoc + ((evPct - startEV) * EV_SIZE) / 100) / dt
  const balance = rawPV + grid - clipped - curtailed - house - netStored - loss
  if (!Number.isFinite(balance) || Math.abs(balance) > 1e-6)
    throw new Error('Energy balance failed at interval ' + i)
  return {
    hour,
    sun,
    pv,
    load,
    charge,
    discharge,
    grid,
    ev,
    soc,
    evPct,
    unmet,
    online,
    served,
    demand,
    log,
    rawPV,
    clipped,
    curtailed,
    loss,
    cost,
    shed,
    startSoc,
    startEV,
    island,
    essentialUnmet,
    balance,
  }
}
function run(c: Config, w: Weather, outageHours: number, initial: number): Frame[] {
  const result: Frame[] = []
  let state: Cycle = { soc: initial, evPct: c.evStart }
  for (let i = 0; i < 96; i++) {
    const frame = step(c, w, i, state, outageHours)
    result.push(frame)
    state = frame
  }
  return result
}
export function day(config: Config, weather: Weather = 'sun', outageHours = 0): Frame[] {
  const c = normalize(config)
  return run(
    c,
    weatherTypes.includes(weather) ? weather : 'sun',
    Math.round(bounded(outageHours, 0, 4) / dt) * dt,
    c.capacity * 0.2,
  )
}

export function economics(config: Config): Economy {
  const c = normalize(config)
  // Five representative days x 73. Carry energy through nights, including
  // the boundary between cycles. Warm up to a repeating SoC; never grant a
  // fresh 20% each morning. EV arrives afresh each day after use elsewhere.
  const floor = (c.capacity * c.reserve) / 100
  function cycle(initial: number) {
    let soc = initial
    const observations: Frame[] = []
    for (const w of weatherTypes) {
      const sample = run(c, w, 0, soc)
      soc = sample[95].soc
      observations.push(...sample)
    }
    return { soc, observations }
  }
  // With the grid available, net load excluding the battery is independent of
  // stored energy. Each step translates SoC and clamps it to [floor, capacity].
  // The composite map is a clamped translation too. A fixed point is at one
  // of its output endpoints. This handles very slow charging and oversized
  // stores without counting the same initial fill 73 times.
  const lower = cycle(floor).soc
  let { soc, observations } = cycle(lower)
  if (soc > lower + epsilon) observations = cycle(cycle(c.capacity).soc).observations
  let imported = 0,
    exported = 0,
    pv = 0,
    demand = 0
  for (const f of observations) {
    imported += Math.max(0, f.grid) * dt * 73
    exported += Math.max(0, -f.grid) * dt * 73
    pv += f.pv * dt * 73
    demand += f.load * dt * 73
  }
  const selfUse = pv > epsilon ? bounded((100 * (pv - exported)) / pv, 0, 100) : 0
  const autonomy = demand > epsilon ? bounded((100 * (demand - imported)) / demand, 0, 100) : 0
  const investment = ((c.panels.length * c.watt) / 1000) * c.pvPrice + c.capacity * c.batteryPrice + c.extras
  const baseline = demand * c.buy
  const cost = imported * c.buy - exported * c.sell + c.upkeep
  const savings = baseline - cost
  return {
    demand,
    pv,
    imported,
    exported,
    selfUse,
    autonomy,
    investment,
    baseline,
    cost,
    savings,
    payback: savings > epsilon ? investment / savings : null,
  }
}
