export type Text = { pl: string; en: string }
export type Mission = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
export type Part = 'front' | 'rear' | 'left' | 'right' | 'roof' | 'interior' | 'engine'
export type Treatment = 'skip' | 'repair' | 'replace'
export interface Damage {
  part: Part
  label: Text
  repair: number
  replace: number
  required: Treatment
}
export interface Lot {
  id: number
  vin: string
  make: string
  model: string
  year: number
  km: number
  fuel: Text
  equipment: string[]
  currency: 'USD' | 'CAD'
  city: string
  country: 'USA' | 'Canada'
  port: string
  price: number
  title: Text
  damage: Damage[]
  risk: number
  color: string
  description: Text
}
export interface Lead {
  id: number
  name: string
  channel: string
  text: Text
  make: string
  model: string
  budget: number
  preference: Text
  feature: 'Panorama' | 'PHEV' | '360°' | null
  damage: Text
  tolerance: 'minor' | 'body' | 'cosmetic'
  deadline: number
  notes: Text
  reply: Text
  country: string
  missing: Text[]
}
export interface Costs {
  price: number
  auction: number
  inland: number
  ocean: number // USD or CAD
  fx: number
  euro: number // PLN per local currency / EUR
  port: number
  broker: number // EUR
  duty: number
  vat: number
  excise: number // percentages
  road: number
  fee: number
  documents: number
  repairs: number
  reserve: number // PLN
}
export interface Total {
  purchase: number
  auction: number
  inland: number
  ocean: number
  port: number
  duty: number
  excise: number
  vat: number
  broker: number
  road: number
  fee: number
  documents: number
  repairs: number
  reserve: number
  extra: number
  delivered: number
  ready: number
  remaining: number
  maxBid: number
  risk: number
  cause: Text
}
export interface Auction {
  status: 'open' | 'lost' | 'won' | 'withdrawn'
  bid: number
  limit: number
  leader: string
  round: number
  step: number
  rivals: { name: string; limit: number; step: number }[]
  history: { name: string; bid: number }[]
}
export interface Route {
  id: number
  name: Text
  port: string
  days: number
  cost: number
  risk: number
  available: boolean
}
export type Problem = 'delay' | 'document' | 'surcharge' | 'rate' | 'reschedule'
export interface Incident {
  kind: Problem
  message: Text
  cost: number
  days: number
  solution: Text
  alternative: Text
  altCost: number
  altDays: number
}
export interface Shipping {
  route: number // -1 initially, otherwise route id
  stage: number // 0 yard, 1 inland, 2 origin port, 3 loading, 4 ocean, 5 EU port, 6 Poland, 7 delivered
  days: number
  extra: number
  event: Incident | null
  resolved: (Incident & { alternativeChosen: boolean })[]
}
export type Fault = 'vin' | 'missing' | 'incomplete' | 'duplicate' | 'client'
export interface Doc {
  id: number
  title: Text
  field: Text
  actual: string
  expected: string
  fault: Fault | null
  status: 'pending' | 'verified' | 'escalated'
}
export interface Event extends Text {
  seq: number
  code: string
  ok: boolean
}
export interface Game {
  mission: Mission
  seed: number
  lead: number
  analyzed: boolean
  clarified: boolean
  crm: string
  budget: number
  lot: number
  parts: Partial<Record<Part, Treatment>>
  costs: Costs
  plan: Total | null
  auction: Auction
  scope: string
  plannedCosts: Costs | null
  surprise: number
  status: 'Nowy' | 'Oferta' | 'Deal'
  shipping: Shipping
  docs: Doc[]
  approved: boolean
  delivered: boolean
  logs: Event[]
  last: Event
}
export type Action =
  | { type: 'lead'; id: number }
  | { type: 'analyze' }
  | { type: 'clarify' }
  | { type: 'crm' } // → 2
  | { type: 'select'; id: number }
  | { type: 'inspect' } // → 3
  | { type: 'mark'; part: Part; choice: Treatment }
  | { type: 'calculate' } // → 4
  | { type: 'cost'; patch: Partial<Costs> } // also 8 for fee, reserve and repairs
  | { type: 'budget'; value: number }
  | { type: 'offer' } // → 5
  | { type: 'limit'; value: number }
  | { type: 'bid'; amount?: number }
  | { type: 'hold' }
  | { type: 'withdraw' }
  | { type: 'retry' }
  | { type: 'buy' } // → 6 if won
  | { type: 'route'; id: number }
  | { type: 'move' } // stage 6 → 7
  | { type: 'resolve'; alternative: boolean }
  | { type: 'check'; id: number; fix: 'verify' | 'escalate' | Fault }
  | { type: 'documents' } // → 8
  | { type: 'scope'; value: string }
  | { type: 'approve' }
  | { type: 'deliver' } // → 9
  | { type: 'back'; mission: Mission } // return to a previous decision, earlier steps intact
