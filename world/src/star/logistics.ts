import type { Game, Route, Incident, Shipping } from './schema.ts'
import { roll } from './auction.ts'
import { T } from './leads.ts'
import { round, total } from './cost.ts'

export function emptyShipping(): Shipping {
  return { route: -1, stage: 0, days: 0, extra: 0, event: null, resolved: [] }
}
export function routes(g: Game): Route[] {
  const road = [0, 5, 4, 8][g.lot]
  return [
    {
      id: 0,
      name: T('Standard', 'Standard'),
      port: 'Bremerhaven',
      days: 40 + road,
      cost: 0,
      risk: 22,
      available: true,
    },
    {
      id: 1,
      name: T('Priorytet', 'Priority'),
      port: 'Rotterdam',
      days: 31 + road,
      cost: 2650,
      risk: 10,
      available: g.lot !== 1,
    },
    {
      id: 2,
      name: T('Ekonomiczna', 'Economy'),
      port: 'Gdynia',
      days: 53 + road,
      cost: -920,
      risk: 38,
      available: true,
    },
  ]
}

export function eventAt(g: Game): Incident | null {
  const { route, stage } = g.shipping
  const risk = routes(g)[route].risk
  const random = Math.floor(roll(g.seed, 70 + 10 * g.lot + stage) * 100)
  // One guaranteed trade-off per journey. Route, lot and seed set the others.
  if (stage === 1 && (g.lot === 3 || random < risk))
    return {
      kind: 'delay',
      message: T('Opóźniona laweta', 'Late vehicle carrier'),
      cost: 0,
      days: 4,
      solution: T('Poczekaj na lawetę', 'Wait for the truck'),
      altCost: 950,
      altDays: 0,
      alternative: T('Zmień przewoźnika', 'Switch carrier'),
    }
  if (stage === 2 && (g.lot === 1 || g.lot === 3))
    return {
      kind: 'document',
      message: T('Brak kopii potwierdzenia', 'Confirmation copy missing'),
      cost: 0,
      days: 3,
      solution: T('Poproś o kopię', 'Request a copy'),
      altCost: 480,
      altDays: 1,
      alternative: T('Zleć tryb pilny', 'Request urgent handling'),
    }
  if (stage === 3 && (random < risk || route === 2))
    return {
      kind: 'reschedule',
      message: T('Zmiana okna załadunku', 'Loading slot changed'),
      cost: 0,
      days: 6,
      solution: T('Następny rejs', 'Next sailing'),
      altCost: 1580,
      altDays: 1,
      alternative: T('Rezerwacja priorytetowa', 'Priority slot'),
    }
  if (stage === 4 && (g.lot === 2 || random < risk + 15 || !g.shipping.resolved.length))
    return {
      kind: 'rate',
      message: T('Kurs rośnie o 2%', 'Exchange rate up 2%'),
      cost: 0,
      days: 0,
      solution: T('Przelicz po nowym kursie', 'Use the new rate'),
      altCost: 930,
      altDays: 1,
      alternative: T('Użyj zabezpieczenia', 'Use rate protection'),
    }
  if (stage === 5 && random < risk + 5)
    return {
      kind: 'surcharge',
      message: T('Dopłata terminalowa', 'Terminal surcharge'),
      cost: 760,
      days: 0,
      solution: T('Zapłać w grze', 'Pay in the game'),
      altCost: 180,
      altDays: 4,
      alternative: T('Poproś o weryfikację', 'Request a review'),
    }
  return null
}

export function resolveEvent(g: Game, alternative: boolean) {
  const s = g.shipping,
    e = s.event!
  s.days += alternative ? e.altDays : e.days
  s.extra = round(s.extra + (alternative ? e.altCost : e.cost))
  if (e.kind === 'rate' && !alternative) {
    const before = total(g).ready
    g.costs.fx = Math.round(g.costs.fx * 1.02 * 10000) / 10000
    // Record the rate delta for the action log, never add it twice to transport.
    e.cost = round(total(g).ready - before)
  }
  s.resolved.push({ ...e, alternativeChosen: alternative })
  s.event = null
}
