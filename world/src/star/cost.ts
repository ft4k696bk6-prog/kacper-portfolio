import type { Costs, Damage, Game, Lot, Part, Text, Total, Treatment } from './schema.ts'
import { T, leads } from './leads.ts'

export const parts: Part[] = ['front', 'rear', 'left', 'right', 'roof', 'interior', 'engine']
const issue = (
  part: Part,
  pl: string,
  en: string,
  repair: number,
  replace: number,
  required: Treatment = 'repair',
): Damage => ({ part, label: T(pl, en), repair, replace, required })
const common = {
  make: 'BMW',
  model: 'X5',
  currency: 'USD',
  country: 'USA',
  fuel: T('Benzyna', 'Petrol'),
} as const
export const lots: Lot[] = [
  {
    ...common,
    id: 0,
    vin: 'DEMO-X5-2101',
    year: 2021,
    km: 63800,
    city: 'Philadelphia',
    port: 'Newark',
    price: 16500,
    equipment: ['xDrive', '360°', 'Panorama'],
    color: '#a7adb3',
    title: T('Komplet', 'Complete'),
    risk: 15,
    description: T(
      'Blisko portu. Lekkie szkody z przodu i z lewej strony.',
      'Near the port. Minor front and left damage.',
    ),
    damage: [
      issue('front', 'Pęknięta osłona zderzaka', 'Cracked bumper cover', 2600, 5300),
      issue('left', 'Wgniecenie drzwi', 'Dented door', 1800, 3900),
    ],
  },
  {
    ...common,
    id: 1,
    vin: 'DEMO-X5-2002',
    year: 2020,
    km: 89400,
    city: 'Chicago',
    port: 'Baltimore',
    price: 12200,
    equipment: ['xDrive', '360°', 'M Sport'],
    color: '#393f49',
    title: T('Brak kopii', 'Copy missing'),
    risk: 46,
    description: T(
      'Niższa cena. Kilka elementów do wymiany i niepełne dokumenty.',
      'Lower price. Several replacements and missing paperwork.',
    ),
    damage: [
      issue('front', 'Uszkodzony reflektor', 'Broken headlamp', 1950, 9600, 'replace'),
      issue('engine', 'Nieszczelna chłodnica', 'Leaking radiator', 2050, 8300, 'replace'),
      issue('right', 'Porysowany próg', 'Scratched sill', 2600, 4300),
    ],
  },
  {
    ...common,
    id: 2,
    vin: 'DEMO-X5-2203',
    year: 2022,
    km: 44100,
    city: 'Toronto',
    port: 'Halifax',
    price: 25800,
    country: 'Canada',
    currency: 'CAD',
    equipment: ['xDrive', 'Panorama', 'M Sport', 'HUD'],
    color: '#284769',
    title: T('Komplet', 'Complete'),
    risk: 17,
    description: T(
      'Niski przebieg i panorama. Uwaga na kurs CAD i dojazd do portu.',
      'Low mileage and a sunroof. Check CAD and inland transport.',
    ),
    damage: [
      issue('rear', 'Przetarty lakier zderzaka', 'Scuffed bumper paint', 1650, 4900),
      issue('interior', 'Zużyta tapicerka fotela', 'Worn seat trim', 870, 3650),
    ],
  },
  {
    ...common,
    id: 3,
    vin: 'DEMO-X5-2104',
    year: 2021,
    km: 57200,
    city: 'Denver',
    port: 'Newark',
    price: 18300,
    fuel: T('Hybryda plug-in', 'Plug-in hybrid'),
    equipment: ['xDrive', '360°', 'HUD', 'PHEV'],
    color: '#3c242a',
    title: T('Do weryfikacji', 'Review needed'),
    risk: 27,
    description: T(
      'Hybryda. Drogie przewozy lądowe i ślady po gradzie.',
      'Hybrid. Costly inland haulage and hail marks.',
    ),
    damage: [
      issue('roof', 'Wgniecenia po gradzie', 'Hail dents', 3800, 11300),
      issue('right', 'Wgniecenia błotnika', 'Dented fender', 1600, 3700),
    ],
  },
]
const replacement: Record<Part, number> = {
  front: 5500,
  rear: 4200,
  left: 4900,
  right: 4900,
  roof: 8600,
  interior: 2300,
  engine: 8900,
}
export function damageFor(lot: Lot, part: Part): Damage {
  const d = lot.damage.find((item) => item.part === part)
  return (
    d ??
    issue(
      part,
      'W scenariuszu brak widocznej szkody',
      'No visible damage in this scenario',
      450,
      replacement[part],
      'skip',
    )
  )
}
export function repairs(g: Game, actual = false): number {
  return parts.reduce((sum, key) => {
    const d = damageFor(lots[g.lot], key),
      value = g.parts[key] ?? 'skip'
    const cost = (v: Treatment) => (v === 'skip' ? 0 : d[v])
    return sum + Math.max(cost(value), actual ? cost(d.required) : 0)
  }, 0)
}

export function defaults(id: number): Costs {
  const car = lots[id],
    canada = car.currency === 'CAD'
  return {
    price: car.price,
    auction: canada ? 1490 : 1090,
    inland: [360, 980, 1750, 1920][id],
    ocean: canada ? 1830 : 1210,
    fx: canada ? 2.85 : 3.88,
    euro: 4.29,
    port: 410,
    broker: 240,
    duty: 8,
    vat: 16,
    excise: 5,
    road: 1900,
    fee: 3700,
    documents: 880,
    repairs: 0,
    reserve: 4200,
  }
}

export function validCosts(patch: Partial<Costs>) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return false
  const keys = Object.keys(defaults(0))
  return Object.entries(patch).every(
    ([key, v]) =>
      keys.includes(key) &&
      Number.isFinite(v) &&
      v >= 0 &&
      (['fx', 'euro'].includes(key)
        ? v >= 0.1 && v <= 50
        : ['duty', 'excise', 'vat'].includes(key)
          ? v <= 100
          : key === 'price'
            ? v >= 100 && v <= 1000000
            : v <= 1000000),
  )
}
export function round(x: number) {
  // Keep half-grosz ties from falling below 0.5 after FX multiplication.
  return Math.round((x + Math.abs(x) * Number.EPSILON) * 100) / 100
}

// Game-only arithmetic. All converted lines and tax bases use rounded PLN.
function lines(c: Costs, extra: number, price = c.price) {
  const purchase = round(price * c.fx),
    auction = round(c.auction * c.fx)
  const inland = round(c.inland * c.fx),
    ocean = round(c.ocean * c.fx)
  const port = round(c.port * c.euro),
    broker = round(c.broker * c.euro)
  const basis = round(purchase + auction + inland + ocean)
  const duty = round((basis * c.duty) / 100)
  const excise = round(((basis + duty) * c.excise) / 100)
  const vat = round(((basis + duty + excise) * c.vat) / 100)
  const road = round(c.road),
    fee = round(c.fee),
    documents = round(c.documents)
  const repairs = round(c.repairs),
    reserve = round(c.reserve)
  const delivered = round(basis + port + duty + excise + vat + broker + road + fee + documents + extra)
  return {
    purchase,
    auction,
    inland,
    ocean,
    port,
    duty,
    excise,
    vat,
    broker,
    road,
    fee,
    documents,
    repairs,
    reserve,
    delivered,
    extra,
    ready: round(delivered + repairs + reserve),
  }
}

export function total(g: Game): Total {
  const c = g.costs,
    car = lots[g.lot],
    lead = leads[g.lead]
  const extra = round(g.shipping.extra)
  const base = lines(c, extra)
  const ready = round(base.ready + g.surprise)
  // Whole units of the auction currency. A binary search avoids rounding-driven overspend.
  let lo = 0,
    hi = Math.min(1000001, Math.floor(g.budget / c.fx) + 1)
  while (hi - lo > 1) {
    const mid = Math.floor((hi + lo) / 2)
    if (round(lines(c, extra, mid).ready + g.surprise) <= g.budget) lo = mid
    else hi = mid
  }
  const missed = Math.max(0, repairs(g, true) - c.repairs - g.surprise)
  const remaining = round(g.budget - ready)
  const mismatch =
    Number(car.country !== lead.country) * 7 +
    (lead.feature && !car.equipment.includes(lead.feature) ? (lead.feature === 'PHEV' ? 9 : 5) : 0)
  const pressure = Math.max(0, Math.min(40, (6000 - remaining) / 400))
  const damageMismatch = car.damage.some((d) =>
    lead.tolerance === 'cosmetic'
      ? d.repair > 2000
      : lead.tolerance === 'body'
        ? d.part === 'engine' || d.part === 'interior'
        : d.required === 'replace',
  )
    ? 8
    : 0
  const risk = Math.min(
    100,
    Math.max(
      1,
      Math.round(
        car.risk +
          mismatch +
          damageMismatch +
          missed / 500 +
          Math.max(0, 4000 - c.reserve) / 200 +
          pressure +
          (remaining < 0 ? 12 : 0) +
          (g.shipping.days > lead.deadline ? 12 : 0) +
          g.shipping.resolved.length * 3,
      ),
    ),
  )
  const causes: [number, Text][] = [
    [base.repairs + g.surprise, T('Naprawy', 'Repairs')],
    [base.inland + base.ocean + base.road + base.extra, T('Transport', 'Transport')],
    [base.vat + base.duty + base.excise, T('Podatki i cło', 'Taxes and duty')],
    [base.port + base.broker, T('Port i broker', 'Port and broker')],
    [base.fee + base.documents + base.auction, T('Opłaty', 'Fees')],
    [base.reserve, T('Rezerwa', 'Contingency')],
  ]
  const primary = causes.sort((a, b) => b[0] - a[0])[0][1]
  const cause =
    remaining >= 0
      ? T('W budżecie', 'Within budget')
      : base.purchase > g.budget
        ? T('Zakup przekracza budżet', 'Purchase exceeds budget')
        : g.surprise >= -remaining
          ? T('Pominięte naprawy', 'Unplanned repairs')
          : extra >= -remaining
            ? T('Dopłaty logistyczne', 'Shipping surcharges')
            : T(
                'Największy dodatek do ceny auta • ' + primary.pl,
                'Largest cost beyond the car • ' + primary.en,
              )
  return { ...base, extra: round(extra + g.surprise), ready, remaining, maxBid: lo, risk, cause }
}
