import type { Auction, Game } from './schema.ts'
import { lots, total } from './cost.ts'

export function roll(seed: number, n: number) {
  let x = (seed ^ Math.imul(n + 101, 0x9e3779b9)) >>> 0
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d)
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}

export function idle(): Auction {
  return { status: 'open', bid: 0, round: 0, step: 250, limit: 0, leader: '', history: [], rivals: [] }
}

export function open(g: Game): Auction {
  const a = idle(),
    lot = lots[g.lot],
    price = lot.price
  a.step = lot.currency === 'CAD' ? 350 : 250
  const gap = roll(g.seed, 3 + g.lot)
  const unit = (fraction: number) => Math.round((fraction * price) / a.step) * a.step
  a.bid = unit(0.815 + 0.04 * gap)
  a.limit = Math.floor(total(g).maxBid / a.step) * a.step
  a.rivals = ['R-17', 'R-21', 'R-42'].map((name, i) => ({
    name,
    limit: unit([0.88, 0.92, 0.89][i] + roll(g.seed, 5 + g.lot * 3 + i) * [0.1, 0.1, 0.18][i]),
    step: [1, 2, 3][i] * a.step,
  }))
  a.leader = a.rivals[0].name
  a.history.push({ name: a.leader, bid: a.bid })
  return a
}

// An incremental bidder, a jumper, and a late bidder compete for a single lot.
// The auction has no wall-clock dependency. Passing twice closes the lot.
export function advance(g: Game, amount: number | null) {
  const a = g.auction
  const put = (name: string, bid: number) => {
    a.bid = bid
    a.leader = name
    a.history.push({ name, bid })
    g.costs.price = bid
  }
  a.round++
  if (amount !== null) put('YOU', amount)
  const waiting = a.history.length > 1 && a.history[a.history.length - 2].name !== 'YOU'
  if (amount === null && waiting) {
    a.status = 'lost'
    return
  }
  const eligible = a.rivals.filter((x) => x.name !== a.leader && x.limit >= a.bid + a.step)
  if (!eligible.length) {
    a.status = amount === null ? 'lost' : 'won'
    return
  }
  const bidders = eligible.filter((x) => a.round > 1 || x.name !== 'R-42')
  const candidates = bidders.length ? bidders : eligible
  const opponent = candidates[Math.floor(roll(g.seed, 50 + a.round) * candidates.length)]
  put(opponent.name, Math.min(opponent.limit, a.bid + opponent.step))
  // Following the counterbid, the player can choose to raise a self-imposed cap.
}
