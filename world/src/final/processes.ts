// Run real chapter functions on local data. No chapter save or live account is opened.
import * as ai from '../orch/engine.ts'
import * as crm from '../ops/engine.ts'
import * as cars from '../star/engine.ts'
import * as wallet from '../card/engine.ts'
import * as solar from '../grid/engine.ts'
import type { Brand, Game, Job } from './contract.ts'

export const brands = ai.names
const sources: Record<Brand, string> = {
  starcars: 'WWW',
  cardevo: 'Gmail',
  energy: 'iCloud Mail',
  dev: 'Messenger',
}
export const clientInput: Record<Brand, [string, string]> = {
  starcars: ['Import BMW X5~BMW X5 import', cars.leads[0].text.pl + '~' + cars.leads[0].text.en],
  cardevo: [
    'Program lojalnościowy~Loyalty program',
    'Czy mogę mieć kartę lojalnościową dla kawiarni z nagrodą po 6 pieczątkach?~Can my café offer a reward after 6 stamps on a loyalty card?',
  ],
  energy: [
    'Dobór magazynu~Storage sizing',
    'Interesuje mnie fotowoltaika i magazyn energii 15 kWh. Proszę o wycenę.~I’m interested in solar and a 15 kWh battery. Please provide an estimate.',
  ],
  dev: [
    'Automatyzacja CRM~CRM automation',
    'Potrzebuję automatyzacji CRM. Czy można zintegrować API formularza i przydzielać leady?~I need CRM automation. Can we integrate our form API and assign leads?',
  ],
}
const bi = (pl: string, en: string) => pl + '~' + en
const digits = (n: number, en = false) =>
  n.toLocaleString(en ? 'en-US' : 'pl-PL', { maximumFractionDigits: 2 })
export const pl = (s: string) => s.split('~')[0]
export function intake(g: Game, j: Job) {
  const b = j.brand,
    s = ai.initial()
  g.flows[b] = s
  s.wired = true
  for (const role of Object.values(g.agents))
    ai.configure(s, role, { online: true, linked: true, grant: true, allow: [b] })
  const request = ai.add(s, 0, 1, { text: pl(j.input), source: sources[b], scope: [b], ref: j.id })
  ai.next(s, request)
  ai.next(s, request)
  j.data = {
    source: request.source,
    intent: request.intents.join('+'),
    fields: request.fields?.join(', ') || '—',
  }
  return request.stage === 'route' && request.lead && request.intents.length === 1 && request.intents[0] === b
}
export function scoped(g: Game, j: Job) {
  const s = g.flows[j.brand],
    t = s?.jobs[0]
  if (
    !s ||
    !t ||
    t.ref !== j.id ||
    t.scope.length !== 1 ||
    t.scope[0] !== j.brand ||
    (t.brand && t.brand !== j.brand)
  )
    return null
  return { s, t }
}
export function assign(g: Game, j: Job) {
  const task = scoped(g, j)
  if (!task) return false
  const { s, t } = task
  ai.next(s, t)
  return t.stage === 'crm' && t.brand === j.brand
}
export function lead(g: Game, j: Job) {
  const task = scoped(g, j)
  if (!task) return false
  const { s, t } = task
  ai.next(s, t)
  if (t.brand !== j.brand || !t.assigned || !t.due || t.stage !== 'draft') return false
  const queue = g.leads[j.brand]
  if (!queue.includes(j.id)) queue.push(j.id)
  j.data = { ...j.data, agent: t.assigned, deadline: t.due }
  return true
}

function plan(b: Brand, text: string): { draft: string; data: Job['data'] } {
  switch (b) {
    case 'starcars': {
      const car = cars.createGame()
      car.costs.repairs = cars.repairs(car, true)
      const { purchase, delivered, ready, remaining, maxBid } = cars.total(car)
      return {
        data: {
          USD: car.costs.price,
          fx: car.costs.fx,
          purchase,
          deliveryPLN: delivered,
          repairsPLN: car.costs.repairs,
          reservePLN: car.costs.reserve,
          readyPLN: ready,
          budgetPLN: car.budget,
          balancePLN: remaining,
          maxBidUSD: maxBid,
        },
        draft: bi(
          'Zakup i dostawa BMW X5 z USA kosztują ' +
            digits(delivered) +
            ' PLN. Z naprawą i rezerwą to ' +
            digits(ready) +
            ' PLN. Potwierdźmy stan auta przed aukcją.',
          'A BMW X5 from the US costs PLN ' +
            digits(delivered, true) +
            ' delivered, or PLN ' +
            digits(ready, true) +
            ' including repairs and a reserve. Let’s confirm its condition before bidding.',
        ),
      }
    }
    case 'cardevo': {
      const goal = Number(text.match(/(\d+) pieczątk/)?.[1])
      const card = wallet.reduce(wallet.createGame(), { type: 'design', patch: { goal } })
      const { stats } = wallet.simulate(card.rules, []).trial
      const n = card.program.goal
      return {
        data: {
          goal: n,
          product: card.program.type,
          trialDays: 14,
          simulatedVisits: stats.visits,
          simulatedRewards: stats.rewards,
        },
        draft: bi(
          'Przygotowaliśmy szkic karty Wallet. Gość skanuje QR i po ' +
            n +
            ' zakupach odbiera kawę gratis. Czy taki próg pasuje do kawiarni?',
          'We’ve prepared a Wallet card draft. Guests scan a QR code and earn a free coffee after ' +
            n +
            ' purchases. Does that fit your café?',
        ),
      }
    }
    case 'energy': {
      const c = solar.defaults()
      c.panels = Array.from({ length: 12 }, (_, i) => i)
      c.capacity = Number(text.match(/(\d+) kWh/i)?.[1]) || 10
      const { investment } = solar.economics(c)
      const peak = (c.watt * c.panels.length) / 1000,
        noon = solar.day(c)[48]
      return {
        data: {
          kWp: peak,
          kWh: c.capacity,
          annualAssumption: c.annual,
          investmentPLN: investment,
          pvKW: +noon.pv.toFixed(2),
          chargeKW: +noon.charge.toFixed(2),
          loadKW: +noon.load.toFixed(2),
          gridKW: +noon.grid.toFixed(2),
          hour: 12,
        },
        draft: bi(
          'Wariant ' +
            digits(peak) +
            ' kWp i ' +
            c.capacity +
            ' kWh to około ' +
            digits(investment) +
            ' PLN. Założyliśmy ' +
            digits(c.annual) +
            ' kWh rocznie. Proszę o zużycie z rachunków i dostępną powierzchnię dachu.',
          'A ' +
            digits(peak, true) +
            ' kWp system with ' +
            c.capacity +
            ' kWh storage is about PLN ' +
            digits(investment, true) +
            ' assuming ' +
            digits(c.annual, true) +
            ' kWh/year. Please confirm demand and usable roof area.',
        ),
      }
    }
    case 'dev': {
      const match = crm.classify(text)
      const owner = crm.createGame(0).team.find((m) => m.skill === match.prediction && m.available)
      const who = owner?.name || 'CRM'
      return {
        data: {
          category: match.prediction,
          ruleScore: match.confidence,
          operator: who,
          workflow: 'form → API → tenant + event ID → CRM → review',
        },
        draft: bi(
          'Formularz przekazuje zgłoszenie przez API. CRM sprawdza duplikaty w ramach firmy. W symulacji sprawę prowadzi ' +
            who +
            '. Odpowiedź wymaga akceptacji człowieka.',
          'The form sends an API event. The CRM checks for duplicates within the business. In this simulation, ' +
            who +
            ' handles the case. Each reply needs human approval.',
        ),
      }
    }
  }
}
export function propose(g: Game, j: Job) {
  const task = scoped(g, j)
  if (!task) return false
  const { s, t } = task
  ai.next(s, t)
  if (t.stage !== 'qa' || t.reason) return false
  const quote = plan(j.brand, t.text)
  j.draft = quote.draft
  j.data = { ...j.data, ...quote.data }
  t.draft = pl(quote.draft)
  ai.next(s, t)
  return String(t.stage) === 'gate' && !t.reason
}

// An existing, verified demo purchase. This does not publish the new café program.
export function receipt() {
  let c = wallet.createGame()
  for (const a of [
    { type: 'publish' },
    { type: 'share', name: c.program.name },
    { type: 'scan' },
    { type: 'issue', wallet: 'apple' },
  ] as const)
    c = wallet.reduce(c, a)
  const cardId = c.customers[0].cardId
  c = wallet.reduce(c, { type: 'verify', cardId })
  c = wallet.reduce(c, { type: 'stamp', id: c.order })
  const replay = wallet.reduce(c, { type: 'stamp', id: c.order })
  return {
    transaction: c.order,
    card: cardId,
    stamps: c.customers[0].stamps,
    goal: c.program.goal,
    replay: replay.last.code,
    transactions: replay.tx.length,
  }
}

// Apply the chapter's gate and its QA rules on a private copy. Invalid edits must never
// replace the last valid preview or change verification of a rejected request.
export function commit(g: Game, j: Job, decision: 'approve' | 'reject' | 'edit', text = '') {
  const current = scoped(g, j)
  if (!current || current.t.stage !== 'gate' || pl(j.draft) !== current.t.draft) return false
  const s = structuredClone(current.s),
    t = s.jobs[0]
  if (
    decision === 'edit' &&
    (typeof text !== 'string' || text.trim().length < 12 || text.trim().length > 320 || text.includes('~'))
  )
    return false
  ai.gate(s, t, decision, 'human', text)
  if (decision === 'edit') {
    ai.next(s, t)
    if (t.reason || t.stage !== 'gate') return false
    j.draft = t.draft
    j.edited = true
  } else if (decision === 'approve') {
    if (!t.approved || t.stage !== 'done' || s.sent.length !== 1) return false
    g.outputs[j.brand].push(j.draft)
  } else if (t.stage !== 'rejected') return false
  g.flows[j.brand] = s
  return true
}
