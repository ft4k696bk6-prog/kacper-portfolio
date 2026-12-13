export type Mission = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
export type Wallet = 'apple' | 'google'
export interface Program {
  name: string
  type: 'stamps' | 'points'
  color: string // hex #rrggbb
  logo: 'cup' | 'bean' | 'star'
  background: 'coffee' | 'plain' | 'season'
  goal: number // 2..12, 1 stamp or 1 point per purchase
  reward: string
  message: string
}
export interface Customer {
  id: number // index
  name: string
  cardId: string // empty before issue
  wallet: Wallet
  stamps: number
  rewards: number
  version: number
}
export interface Tx {
  id: string
  customer: number
  kind: 'purchase' | 'reward'
  balance: number
  amount: number // PLN, reward cost is negative
}
export interface Rules {
  goal: number
  price: number // PLN
  cost: number
  rewardCost: number
  promo: 'none' | 'double' | 'discount' // double units or 10% off on weekends
}
export interface Metrics {
  visits: number
  issued: number
  active: number
  rewards: number
  revenue: number
  rewardCost: number
  margin: number // PLN
  returning: number
}
export interface Trial {
  rules: Rules
  stats: Metrics
  daily: Metrics[]
}
export interface Geo {
  active: boolean
  location: 0 | 1
  route: 0 | 1
  distance: number // metres 0..400
  message: string
  inside: boolean
  entries: number
  exits: number
}
export type Fault = 'validation' | 'card' | 'duplicate' | 'network' | 'queue'
export type Fix = 'amount' | 'lookup' | 'receipt' | 'retry' | 'sync'
export interface Incident {
  receipt: { id: string; cardId: string; amount: number }
  payload: { id: string; cardId: string; amount: number }
  status: number // API response
  code: string
  queue: 'empty' | 'pending' | 'delivered'
  balance: number // server side. Compare to customers[0].stamps
  fault: Fault
  solved: boolean
  attempts: number
}
export interface Event {
  seq: number
  code: string
  ok: boolean
  pl: string
  en: string
}
export interface Game {
  mission: Mission
  business: { name: string; staff: { id: string; name: string }[]; locations: [string, string] }
  versions: Record<number, Program> // per-wallet snapshot while an update is in flight
  program: Program
  version: number
  qr: 'idle' | 'shared' | 'scanned'
  customers: Customer[]
  selected: number
  verified: boolean
  online: boolean
  order: string // current purchase id, retained after credit until next order
  tx: Tx[]
  rules: Rules
  trials: Trial[] // [A,B]
  chosen: number // -1 initially
  geo: Geo
  update: Partial<Program>
  pending: number[] // customer ids
  incident: Incident | null
  solved: Fault[]
  logs: Event[] // oldest first
  last: Event
}
export type Action =
  | { type: 'design'; patch: Partial<Program> }
  | { type: 'publish' } // -> 2
  | { type: 'share'; name: string }
  | { type: 'scan' }
  | { type: 'issue'; wallet: Wallet } // -> 3
  | { type: 'select'; id: number }
  | { type: 'verify'; cardId: string }
  | { type: 'online'; value: boolean }
  | { type: 'stamp'; id?: string } // defaults to game.order, resending is safe
  | { type: 'next' } // creates next purchase after stamp
  | { type: 'redeem' }
  | { type: 'history' } // -> 4 after a reward
  | { type: 'rules'; patch: Partial<Rules> }
  | { type: 'simulate'; slot: 0 | 1 }
  | { type: 'choose'; slot: 0 | 1 } // -> 5 after comparing two distinct trials
  | { type: 'geo'; patch: Partial<Pick<Geo, 'active' | 'location' | 'route' | 'distance' | 'message'>> }
  | { type: 'finishGeo' } // -> 6 after entry and exit
  | { type: 'edit'; patch: Partial<Program> } // update draft, only reward/background/message
  | { type: 'broadcast' } // enqueue
  | { type: 'deliver'; wallet: Wallet } // drain platform queue
  | { type: 'debug'; fault?: Fault } // -> 7 after both queues drain, or inject another fault from 8
  | { type: 'fix'; fix: Fix } // -> 8 on verifying data integrity
