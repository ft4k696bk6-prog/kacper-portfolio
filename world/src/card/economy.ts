import type { Customer, Metrics, Rules, Trial, Tx } from './schema.ts'

// Fixed, purpose-specific draws give paired A/B trials the *same* people and opportunities.
// A skipped visit must never shift another person's random sequence.
function draw(person: number, day: number, purpose: number) {
  let x = 1729 + (person * 16 + day) * 4 + purpose
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d)
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}

function empty(): Metrics {
  return { visits: 0, issued: 0, active: 0, rewards: 0, revenue: 0, rewardCost: 0, margin: 0, returning: 0 }
}

export function simulate(rules: Rules, initial: Customer[]) {
  const { price, cost, goal, rewardCost, promo } = rules
  // The cashier uses grosze. Expose all prices and net contribution in PLN.
  const cents = (x: number) => Math.round(100 * x)
  const daily: Metrics[] = []
  const stats = empty()
  const customers = initial.map((person) => ({ ...person }))
  const tx: Tx[] = []
  const group = Array.from({ length: 100 }, (_, id) => ({
    member: !!customers[id]?.cardId,
    balance: customers[id]?.stamps ?? 0,
    visits: 0,
    active: false,
    segment: id % 5,
  }))
  for (let day = 0; day < 14; day++) {
    const row = empty()
    const promotion = day % 7 >= 5 ? promo : 'none'
    const sale = Math.round(cents(price) * (promotion === 'discount' ? 0.9 : 1))
    for (const [id, person] of group.entries()) {
      // Equally sized groups: occasional, regular, newcomer, reward seeker, promo shopper.
      const k = person.segment
      if (k === 2 && day < 3) continue
      const base = [0.1, 0.45, 0.16, 0.18, 0.15][k]
      const pull = k === 3 ? 1.8 : 1
      const progress = Math.min(1, person.balance / goal)
      const loyalty = person.member ? pull * (0.36 / goal + 0.12 * progress) : 0
      const offer = promotion === 'none' ? 0 : k === 4 ? 0.35 : 0.06
      const demand = Math.max(0.25, 1 + (1600 - sale) / 2400)
      const chance = Math.min(0.95, (base + loyalty + offer) * demand)
      if (draw(id, day, 0) >= chance) continue
      person.visits++
      if (person.visits >= 2) row.returning++
      if (person.visits === 2) stats.returning++
      row.visits++
      row.revenue += sale
      if (!person.member && draw(id, day, 1) < Math.min(0.95, 0.25 + (pull * 0.9) / goal + offer)) {
        person.member = true
        row.issued++
      }
      if (!person.member) continue
      if (!person.active) stats.active++
      person.active = true
      row.active++
      const order = 'D' + String(day + 1).padStart(2, '0') + '-' + id
      person.balance += promotion === 'double' ? 2 : 1
      const customer = customers[id]
      if (customer)
        tx.push({ id: order, customer: id, kind: 'purchase', balance: person.balance, amount: sale / 100 })
      // Redeem on purchase, including a balance carried over from the counter.
      while (person.balance >= goal) {
        person.balance -= goal
        row.rewards++
        if (customer) {
          customer.rewards++
          tx.push({
            id: order + '-R' + customer.rewards,
            customer: id,
            kind: 'reward',
            balance: person.balance,
            amount: -rewardCost,
          })
        }
      }
      if (customer) customer.stamps = person.balance
    }
    row.rewardCost = row.rewards * cents(rewardCost)
    row.margin = row.revenue - cents(cost) * row.visits - row.rewardCost
    for (const key of ['visits', 'issued', 'rewards', 'revenue', 'rewardCost', 'margin'] as const) {
      stats[key] += row[key]
    }
    daily.push(row)
  }
  for (const row of [...daily, stats]) {
    row.revenue /= 100
    row.rewardCost /= 100
    row.margin /= 100
  }
  const trial: Trial = { rules: { ...rules }, daily, stats }
  return { trial, customers, tx }
}
