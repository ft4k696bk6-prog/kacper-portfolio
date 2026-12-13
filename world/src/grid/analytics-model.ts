import { day, defaults, dt, efficiency, type Config, type Weather } from './engine.ts'

import { slots } from './campaign.ts'

export const interventions = ['rule', 'array', 'power', 'storage', 'link'] as const
export type Intervention = (typeof interventions)[number]

// Each replay starts at midnight in the lab. Keep the player's house unchanged.
// Success is measured at the DC storage terminals, not by comparing menu ids.
export function storageTest(caseNo: number, action?: Intervention) {
  const config: Config = {
    ...defaults(),
    capacity: 24,
    inverter: 6,
    useBattery: false,
    charge: 4,
    panels: Array.from({ length: 14 }, (_, i) => i + 1),
  }
  const weather: Weather = 'sun'
  if (caseNo === 0) config.connected = false
  if (caseNo === 1) config.store = false
  if (caseNo === 2) config.capacity = 1
  if (caseNo === 3) config.charge = 0
  if (caseNo === 4) config.panels = [0]
  if (action === 'link') config.connected = true
  if (action === 'rule') config.store = true
  if (action === 'storage') config.capacity = 32
  if (action === 'power') config.charge = 4
  if (action === 'array') config.panels = slots(config, 18)
  const frame = day(config, weather)[12 / dt]
  const passed =
    frame.charge > 0.001 && frame.soc > frame.startSoc + 0.00001 && Math.abs(frame.balance) < 0.00001
  return { config, frame, passed }
}

export type PlantConfig = {
  limit: number
  shift: boolean
  battery: boolean
  stopLeak: boolean
  compensate: boolean
  weather: Weather
}
export const plantDefaults: PlantConfig = {
  limit: 180,
  shift: false,
  battery: false,
  stopLeak: false,
  compensate: false,
  weather: 'sun',
}

/** Factory extension. AC solar output follows the same sun and weather model as
 * the villa, with 22 identical strings. Each setup is simulated for one shift.
 * No continuous operation is implied outside this day. */
export function factory(c: PlantConfig) {
  const array: Config = {
    ...defaults(),
    panels: Array.from({ length: 18 }, (_, i) => i),
    watt: 450,
    inverter: 8,
    exportSurplus: true,
  }
  const profile = day(array, c.weather)
  let soc = 50
  const rows = profile.map((frame) => {
    const hour = frame.hour
    const base = hour >= 6 && hour < 20 ? 117 : 22
    const leak = hour >= 1 && hour < 4 ? 42 : 0
    const batch = c.shift ? 11 : 17
    const gross = base + (hour >= batch && hour < batch + 2 ? 110 : 0) + (c.stopLeak ? 0 : leak)
    const pv = frame.pv * 22
    const demand = gross - pv
    const before = soc
    const charge = c.battery ? Math.min(75, Math.max(0, -demand), (250 - before) / dt / efficiency) : 0
    const discharge = c.battery
      ? Math.min(75, Math.max(0, demand - c.limit), ((before - 25) / dt) * efficiency)
      : 0
    soc = before + dt * (charge * efficiency - discharge / efficiency)
    const net = demand + charge - discharge
    const imported = Math.max(0, net)
    // An inductive load with Q/P=.55. The controller targets Q/P<=.20 at
    // the connection point, capped at 100 kvar and never overcompensating.
    const rawQ = gross * 0.55
    const comp = c.compensate ? Math.min(100, Math.max(0, rawQ - 0.2 * Math.abs(net))) : 0
    const kvar = rawQ - comp
    const apparent = Math.hypot(net, kvar)
    const loss = (charge * (1 - efficiency) + discharge * (1 / efficiency - 1)) * dt
    return { hour, gross, pv, charge, discharge, loss, before, soc, net, imported, kvar, apparent, comp }
  })
  const peak = rows.reduce((a, b) => (a.imported >= b.imported ? a : b))
  const maxKVA = rows.reduce((a, b) => (a.apparent >= b.apparent ? a : b))
  // Night-time alarm uses the calculated load instead of tracking a toggle.
  const alert = rows.find((f) => f.hour < 5 && f.gross > 40)
  const imported = rows.reduce((sum, r) => sum + dt * r.imported, 0)
  return { rows, peak, maxKVA, alert, imported }
}
