// Entirely local. All people, offers and data here are synthetic fixtures.
export type Stop = 'never' | 'deal' | 'consent'
export const leads = [
  {
    name: 'Iga',
    status: 'Nie odbiera',
    model: 'BMW X5',
    budget: 120000,
    reason: ['Nie odebrała telefonu', 'Missed call'],
  },
  {
    name: 'Maks',
    status: 'Oferta',
    model: 'Audi Q5',
    budget: 95000,
    reason: ['Czeka na ofertę', 'Waiting for quote'],
  },
  {
    name: 'Ewa',
    status: 'Call back',
    model: 'Lexus NX',
    budget: 104000,
    reason: ['Brak odpowiedzi', 'No reply yet'],
  },
  {
    name: 'Jan',
    status: 'Nowy',
    model: 'BMW X5',
    budget: 99000,
    reason: ['Obniżył budżet', 'Lowered budget'],
  },
  {
    name: 'Mila',
    status: 'Call back',
    model: 'Honda CR-V',
    budget: 86000,
    reason: ['Odrzuciła auto', 'Declined one lot'],
  },
  {
    name: 'Leon',
    status: 'Oferta',
    model: 'Ford Mustang',
    budget: 128000,
    reason: ['Wycofał zgodę', 'Opted out'],
  },
] as const
export const staff = ['Ola', 'Robert', 'Ada']
export const alternatives = [
  { name: 'BMW X3', price: 93000 },
  { name: 'Toyota RAV4', price: 84000 },
  { name: 'BMW X5', price: 114000 },
]
export type Plan = { owner: string; days: number; reminder: string; alternative: number; draft: string }
export type Crm = {
  stop: Stop
  selected: number
  checked: boolean
  blocked: number[]
  plans: Record<number, Plan>
}
export const newCrm = (): Crm => ({ stop: 'never', selected: 0, checked: false, blocked: [5], plans: {} })
export function denied(c: Crm) {
  // A bad rule can flag an attempted contact, but the independent consent guard always stops it.
  return c.stop === 'consent' ? [] : c.blocked
}
export function ready(c: Crm) {
  return c.checked && denied(c).length === 0
}
export function completed(c: Crm) {
  return ready(c) && Object.keys(c.plans).length > 0
}
export function setRule(c: Crm, stop: Stop): Crm {
  return { ...c, stop, checked: true }
}
export function markStop(c: Crm): Crm {
  const blocked = Array.from(new Set([...c.blocked, c.selected]))
  const plans = { ...c.plans }
  delete plans[c.selected]
  const next = leads.findIndex((_, i) => !blocked.includes(i))
  return { ...c, checked: false, plans, blocked, selected: next < 0 ? c.selected : next }
}
export const newPlan = (c: Crm, en: boolean): Plan => {
  const id = c.selected,
    guest = leads[id]
  const alt = alternatives.findIndex((a) => a.price <= guest.budget && a.name !== guest.model)
  return {
    owner: '',
    days: id === 1 ? 1 : 2,
    alternative: id === 3 || id === 4 ? alt : -1,
    reminder: (en ? 'Follow up with ' : 'Wróć do sprawy • ') + guest.name + ' · ' + guest.model,
    draft: '',
  }
}
export function validPlan(c: Crm, p: Plan) {
  const alt = alternatives[p.alternative]
  const guest = leads[c.selected]
  return (
    ready(c) &&
    !!guest &&
    !c.blocked.includes(c.selected) &&
    staff.includes(p.owner) &&
    Number.isInteger(p.days) &&
    p.days > 0 &&
    p.days <= 30 &&
    !!p.reminder.trim() &&
    (p.alternative === -1 ? c.selected !== 4 : !!alt && alt.price <= guest.budget && guest.model !== alt.name)
  )
}
export function preview(c: Crm, p: Plan, en: boolean) {
  if (!validPlan(c, p)) return ''
  const guest = leads[c.selected]
  const alternative = alternatives[p.alternative]
  const body = [
    [
      'Czy możemy ustalić dogodną porę na rozmowę o ' + guest.model + '?',
      'When would be a good time to discuss the ' + guest.model + '?',
    ],
    [
      'Przygotowuję ofertę na ' + guest.model + '. Czy mam uwzględnić też pełną rezerwę na naprawy?',
      'I’m preparing your ' + guest.model + ' estimate. Should it include a full repair reserve?',
    ],
    [
      'Czy nadal szukasz ' + guest.model + '? Mogę odświeżyć wycenę.',
      'Are you still looking for a ' + guest.model + '? I can update the estimate.',
    ],
    [
      'Uwzględnię nowy limit ' + guest.budget + ' zł w kolejnej kalkulacji.',
      'I’ll use your updated limit of PLN ' + guest.budget + ' in the next estimate.',
    ],
    [
      'Odrzucony egzemplarz został wykluczony z poszukiwań.',
      'I have removed the declined lot from your shortlist.',
    ],
  ][c.selected]
  return (
    (en ? 'Hello! ' : 'Dzień dobry! ') +
    body[Number(en)] +
    (alternative
      ? en
        ? ' Would you consider a ' + alternative.name + ' for about PLN ' + alternative.price + '?'
        : ' Czy wziąć pod uwagę ' + alternative.name + ' za ok. ' + alternative.price + ' zł?'
      : '') +
    ' — ' +
    p.owner
  )
}
export function savePlan(c: Crm, p: Plan): Crm {
  if (!validPlan(c, p) || !p.draft.trim()) return c
  return { ...c, plans: { ...c.plans, [c.selected]: { ...p } } }
}

export type Fault = 'mapping' | 'missing' | 'format' | 'duplicate' | 'network'
export type Repair = 'map' | 'restore' | 'phone' | 'reuse' | 'reconnect'
export const errors: Fault[] = ['mapping', 'missing', 'format', 'duplicate', 'network']
type Payload = { id: string; model: string; budget?: number; phone: string }
type Row = Payload & { owner: string; notified: boolean }
export type Debug = {
  fault: Fault
  source: Payload
  input: Payload
  online: boolean
  mapped: boolean
  merge: boolean
  db: Row[]
  code: string
  status: number
  blocked: number
  steps: string[]
  history: string[]
  attempts: number
  solved: boolean
}
export const path = [1, 2, 2, 4, 5, 7, 9]
function simulate(prev: Debug, retry: boolean): Debug {
  const d = structuredClone(prev)
  if (retry) d.attempts++
  const p = d.input
  const done = (code: string, status: number, index: number) => {
    d.status = status
    d.blocked = status >= 400 ? path[index] : -1
    d.code = code
    d.solved = status < 400
    d.steps = path.map((_, i) => (index === i ? code : i < index ? 'OK' : '—'))
    d.history = [...d.history, d.attempts + 1 + ' · HTTP ' + status + ' · ' + code].slice(-12)
    return d
  }
  if (!d.online) return done('NO_UPSTREAM', 503, 1)
  if (!p.budget || p.budget <= 0) return done('BUDGET_REQUIRED', 422, 2)
  if (!/^\+48[0-9]{9}$/.test(p.phone)) return done('PHONE_FORMAT', 422, 2)
  if (!d.mapped) return done('MODEL_FIELD_UNMAPPED', 422, 3)
  const existing = d.db.find((r) => r.id === p.id)
  if (existing?.notified) return done('REPLAY_CACHED', 200, 6)
  if (existing && !d.merge) return done('DUPLICATE_ID', 409, 4)
  const row = existing ?? { ...p, owner: '', notified: false }
  if (!existing) d.db.push(row)
  row.owner = staff[0]
  row.notified = true
  return done(existing ? 'MATCHED_AND_ASSIGNED' : 'CREATED', existing ? 200 : 201, 6)
}
export function createDebug(fault: Fault = 'mapping'): Debug {
  // Reserved all-zero subscriber digits deliberately cannot reach a customer.
  const source: Payload = {
    id: 'DEMO-30' + errors.indexOf(fault),
    model: 'X5',
    budget: 120000,
    phone: '+48000000000',
  }
  const input = { ...source }
  if (fault === 'missing') delete input.budget
  if (fault === 'format') input.phone = '000 000 000'
  return simulate(
    {
      fault,
      source,
      input,
      online: fault !== 'network',
      mapped: fault !== 'mapping',
      merge: false,
      db: fault === 'duplicate' ? [{ ...source, owner: '', notified: false }] : [],
      code: '',
      status: 0,
      blocked: -1,
      steps: [],
      history: [],
      attempts: 0,
      solved: false,
    },
    false,
  )
}
export function repair(d: Debug, how?: Repair) {
  const next = structuredClone(d)
  if (!d.solved)
    switch (how) {
      case 'map':
        next.mapped = true
        break
      case 'restore':
        next.input.budget = d.source.budget
        break
      case 'phone':
        next.input.phone = d.source.phone
        break
      case 'reuse':
        next.merge = true
        break
      case 'reconnect':
        next.online = true
        break
    }
  return simulate(next, true)
}
