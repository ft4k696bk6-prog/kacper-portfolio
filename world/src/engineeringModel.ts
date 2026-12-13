// Fixed illustrative rates for the portfolio simulator. No exchange rate or live quotes.
export const vehicles = [
  { name: 'BMW X5', year: 2019, price: 74000, freight: 8100 },
  { name: 'Ford Mustang GT', year: 2020, price: 62000, freight: 7800 },
  { name: 'Audi A4', year: 2021, price: 49000, freight: 7400 },
]

export function importQuote(car: number, price: number, budget: number) {
  const auction = Math.round(price * 0.05)
  const freight = vehicles[car].freight
  const tax = Math.round((price + auction + freight) * 0.3)
  const service = 2500
  const total = price + auction + freight + tax + service
  return { auction, freight, tax, service, total, balance: budget - total }
}

// A single, idealised cycle. Energy units in tenths of a kWh to avoid displaying negative zero.
export function energyCycle(demand: number, pv: number, capacity: number) {
  const generation = pv * 35
  const day = demand * 6
  const night = demand * 4
  const direct = Math.min(generation, day)
  const charged = Math.min(capacity * 10, generation - direct)
  const discharged = Math.min(night, charged)
  const fromGrid = demand * 10 - direct - discharged
  return {
    generated: generation / 10,
    dayUse: day / 10,
    nightUse: night / 10,
    dayGrid: (day - direct) / 10,
    nightGrid: (night - discharged) / 10,
    stored: charged / 10,
    excess: (generation - direct - charged) / 10,
    delivered: discharged / 10,
    remainder: (charged - discharged) / 10,
    dayFlow: generation < day ? (generation - day) / day : Math.min(1, charged / day),
    nightFlow: discharged / night,
    fromGrid: fromGrid / 10,
    coverage: Math.round(100 - (10 * fromGrid) / demand),
    targetPv: Math.ceil((demand * 10) / 35),
    targetBattery: Math.ceil(night / 10),
  }
}
