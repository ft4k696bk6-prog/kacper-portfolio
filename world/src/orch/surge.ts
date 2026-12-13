// Discrete, deterministic simulation. One tick is a virtual second.
// No network or AI service. Only inbox topic labels are memoized, never CRM data.
export const agents = ['inbox', 'crm', 'qa', 'content', 'social', 'ads', 'analytics', 'research'] as const
export type Specialist = (typeof agents)[number]
const orgs = ['cardevo', 'starcars', 'energy', 'dev'] as const
export const orgNames = { cardevo: 'Cardevo', starcars: 'StarCars', energy: 'Re-Energy', dev: 'Bernecki.dev' }
export const roles: Record<Specialist, string> = {
  inbox: 'Inbox',
  crm: 'CRM',
  qa: 'QA',
  content: 'Content',
  social: 'Social',
  ads: 'Ads',
  analytics: 'Analytics',
  research: 'Research',
}
const paths = {
  message: ['inbox', 'crm', 'qa'],
  comment: ['social', 'inbox', 'qa'],
  lead: ['crm', 'qa'],
  post: ['content', 'social', 'qa'],
  report: ['analytics', 'ads', 'qa'],
  incident: ['research', 'crm', 'qa'],
  request: ['crm', 'qa'],
} as const
export const types = {
  message: ['Wiadomość', 'Message'],
  comment: ['Komentarz', 'Comment'],
  lead: ['Nowy lead', 'New lead'],
  post: ['Publikacja', 'Post'],
  report: ['Raport', 'Report'],
  incident: ['Błąd integracji', 'Integration fault'],
  request: ['Szkic CRM', 'CRM draft'],
}
type Kind = keyof typeof paths
export type Policy = {
  capacity: number
  workers: Record<Specialist, number>
  model: 'light' | 'adaptive' | 'deep'
  budget: number
  priority: 'sla' | 'fifo' | 'brand'
  hold: boolean
  batch: boolean
  cache: boolean
  retries: number
  breaker: boolean
  backup: boolean
  backoff: boolean
  rate: number
  timeout: number
}
export type Audit = {
  at: number
  agent: Specialist | 'operator'
  event: string
  status: number
  cost: number
  via?: 'primary' | 'fallback'
}
export type Job = {
  id: string
  brand: (typeof orgs)[number]
  key: string
  kind: Kind
  step: number
  status: 'queued' | 'retry' | 'approval' | 'done' | 'failed' | 'duplicate' | 'rejected'
  due: number
  tries: number
  trace: Audit[]
  topic: number
}
export type Round = {
  tick: number
  cost: number
  jobs: Job[]
  receipts: string[]
  labels: string[]
  failures: number
  openUntil: number
  log: { tick: number; label: string }[]
  state: 'idle' | 'running' | 'review' | 'won' | 'failed'
  reason: 'budget' | 'limit' | 'dead' | 'paused' | ''
  deadline: number
  policy: Policy
}
export type SurgeState = { wave: Round; fault: Round; baselines?: { wave?: Policy; fault?: Policy } }
export type Command =
  | { type: 'start' | 'run' | 'step' | 'reset' | 'baseline' }
  | { type: 'configure'; patch: Partial<Policy> }
  | { type: 'review'; reject: string[] }
  | { type: 'retry' | 'escalate'; id: string }
const unitCost = { inbox: 1, crm: 2, qa: 2, content: 3, social: 1, ads: 3, analytics: 2, research: 2 }
export const stage = (j: Job): Specialist => paths[j.kind][Math.min(j.step, paths[j.kind].length - 1)]
export const topicLabel = (j: Job, en: boolean) => {
  const labels = {
    cardevo: [
      ['Karty Wallet', 'Wallet passes'],
      ['Pieczątki', 'Stamps'],
      ['Lojalność', 'Loyalty'],
    ],
    starcars: [
      ['Import', 'Import'],
      ['Aukcja', 'Auction'],
      ['Transport', 'Transport'],
    ],
    energy: [
      ['Fotowoltaika', 'Solar'],
      ['Magazyn', 'Battery'],
      ['Ładowarka', 'Charger'],
    ],
    dev: [
      ['CRM', 'CRM'],
      ['Automatyzacje', 'Automation'],
      ['Strony', 'Websites'],
    ],
  }
  return labels[j.brand][j.topic][+en]
}
// Materialize the same synthetic source record on every replay, including re-deliveries.
export function sourceRecord(j: Job, en: boolean) {
  const topic = topicLabel(j, en)
  const channels = {
    message: ['Gmail', 'iCloud Mail', 'Messenger'][j.topic],
    comment: 'Instagram',
    post: ['LinkedIn', 'Facebook'][j.topic],
    report: 'Analytics',
    lead: en ? 'Form' : 'Formularz',
    incident: 'Webhook',
    request: 'CRM · API',
  }
  const body = {
    message: en ? 'Could I get a quote?' : 'Czy mogę prosić o wycenę?',
    comment: en ? 'How do I get started?' : 'Od czego mogę zacząć?',
    lead: en ? 'Request for a consultation' : 'Prośba o konsultację',
    post: en
      ? 'What should you check before deciding? Book a consultation.'
      : 'Co sprawdzić przed decyzją? Umów konsultację.',
    report: en ? 'Compare campaign costs.' : 'Porównaj koszty kampanii.',
    incident: en ? 'Check connector availability.' : 'Sprawdź dostępność połączenia.',
    request: en ? 'Prepare a draft for review.' : 'Przygotuj szkic do weryfikacji.',
  }
  return { tenant: j.brand, key: j.key, topic, source: channels[j.kind], message: body[j.kind] }
}
export const active = (j: Job) => j.status === 'queued' || j.status === 'retry'
const low = (j: Job) => j.kind === 'comment' || j.kind === 'report'
const defaultPolicy = (): Policy => ({
  workers: { inbox: 1, crm: 1, qa: 1, content: 1, social: 1, ads: 1, analytics: 1, research: 1 },
  capacity: 12,
  model: 'adaptive',
  budget: 610,
  priority: 'sla',
  hold: false,
  batch: false,
  cache: false,
  retries: 2,
  breaker: false,
  backup: false,
  backoff: false,
  rate: 4,
  timeout: 1,
})
function round(fault: boolean, policy = defaultPolicy()): Round {
  return {
    policy,
    tick: 0,
    cost: 0,
    jobs: [],
    receipts: [],
    labels: [],
    log: [],
    failures: 0,
    openUntil: 0,
    state: 'idle',
    reason: '',
    deadline: fault ? 17 : 14,
  }
}
export const freshSurge = (): SurgeState => ({
  wave: round(false),
  fault: round(true, {
    ...defaultPolicy(),
    workers: { ...defaultPolicy().workers, crm: 4, qa: 4 },
    budget: 150,
  }),
})
function emit(fault: boolean) {
  const list: Job[] = []
  function add(kind: Kind, n: number) {
    for (let i = 0; i < n; i++) {
      const brand = orgs[list.length % 4],
        id = (fault ? 'C' : 'S') + '-' + String(list.length + 1).padStart(3, '0')
      // Last two inquiries are re-deliveries of the first two (same tenant and event key).
      const source = kind === 'message' && i >= 38 ? i - 36 : i
      list.push({
        kind,
        id,
        brand,
        key: brand + '/' + kind + '/' + Math.floor(source / 4),
        step: 0,
        status: 'queued',
        due: 1,
        tries: 0,
        trace: [],
        topic: Math.floor(source / 4) % 3,
      })
    }
  }
  if (fault) add('request', 8)
  else {
    add('message', 40)
    add('comment', 15)
    add('lead', 12)
    add('post', 8)
    add('report', 4)
    add('incident', 3)
  }
  return list
}
export const count = (r: Round, status: Job['status']) => r.jobs.filter((j) => j.status === status).length
export function totals(r: Round) {
  const duplicates =
    count(r, 'duplicate') + r.jobs.filter((j) => j.trace.some((x) => x.event === 'replay')).length
  const backlog = r.jobs.filter((j) => active(j) || j.status === 'failed' || j.status === 'approval').length
  const errors = r.jobs.filter((j) => j.trace.some((x) => x.status >= 400)).length
  const fixed = r.jobs.filter((j) => j.status === 'done' && j.trace.some((x) => x.status >= 400)).length
  const approved = r.jobs.filter((j) => j.trace.some((x) => x.event === 'approve')).length
  const retries = r.jobs.reduce((sum, j) => sum + Math.max(0, j.trace.filter((x) => x.via).length - 1), 0)
  const rechecks = r.jobs.filter((j) => j.trace.some((x) => x.event === 'recheck')).length
  const hits = r.jobs.filter((j) => j.trace.some((x) => x.event === 'cached')).length
  return {
    processed: r.jobs.length - backlog,
    duplicates,
    errors,
    approved,
    backlog,
    cost: r.cost,
    elapsed: r.tick,
    fixed,
    retries,
    rechecks,
    hits,
  }
}
function record(r: Round, j: Job, event: string, status = 200, cost = 0, via?: Audit['via'], human = false) {
  j.trace.push({
    at: r.tick,
    agent: human ? 'operator' : stage(j),
    event,
    status,
    cost,
    ...(via ? { via } : {}),
  })
  r.cost += cost
}
function finishNode(r: Round, j: Job) {
  j.due = r.tick + 1
  j.tries = 0
  j.status = 'queued'
  if (j.step + 1 < paths[j.kind].length) {
    j.step++
    return
  }
  j.status = j.kind === 'lead' || j.kind === 'post' ? 'approval' : 'done'
}
function rejectRequest(r: Round, j: Job, code: number, event: string, cost: number) {
  const p = r.policy
  record(r, j, event, code, cost, 'primary')
  r.failures++
  if (p.breaker && r.failures >= 2) r.openUntil = r.tick + 4
  j.tries++
  j.status = j.tries > p.retries ? 'failed' : 'retry'
  j.due = r.tick + (p.backoff ? 2 ** (j.tries - 1) : 1)
}
function handleRequest(r: Round, j: Job, position: number, price: number) {
  const c = r.policy
  const fault = j.kind === 'request'
  const detour = fault ? c.breaker && r.tick < r.openUntil && c.backup : c.backup
  const ledger = j.key + '#draft'
  if (!detour) {
    if (!fault) return rejectRequest(r, j, 503, 'offline', price)
    // The upstream committed a draft but its acknowledgement was lost.
    if (j.id === 'C-001' && r.tick === 1) {
      if (!r.receipts.includes(ledger)) r.receipts.push(ledger)
      return rejectRequest(r, j, 504, 'ack', price)
    }
    if (r.tick < 8) return rejectRequest(r, j, 503, 'offline', price)
    if (position > 2) return rejectRequest(r, j, 429, 'rate', price)
    if (c.timeout < 2) return rejectRequest(r, j, 504, 'timeout', price)
  }
  const seen = r.receipts.includes(ledger)
  if (!seen) r.receipts.push(ledger)
  record(
    r,
    j,
    seen ? 'replay' : 'saved',
    seen ? 200 : 201,
    price + (detour ? 1 : 0),
    detour ? 'fallback' : 'primary',
  )
  if (!detour) r.failures = 0
  finishNode(r, j)
}
const priority: Record<Kind, number> = {
  incident: 0,
  lead: 1,
  request: 1,
  message: 2,
  post: 3,
  comment: 4,
  report: 5,
}
export const scaled = (): Policy['workers'] => ({
  inbox: 6,
  crm: 6,
  qa: 8,
  content: 2,
  social: 3,
  ads: 1,
  analytics: 1,
  research: 2,
})
const score = (p: Policy, j: Job) =>
  p.priority === 'sla' ? priority[j.kind] : p.priority === 'brand' ? Number(j.brand !== 'energy') : 0
function advance(r: Round) {
  if (r.state !== 'running') return
  r.tick++
  const p = r.policy
  const ready = r.jobs
    .filter((j) => active(j) && j.due <= r.tick && !(p.hold && low(j)))
    .sort((a, b) => score(p, a) - score(p, b) || a.due - b.due)
  const used: Partial<Record<Specialist, number>> = {}
  let primary = 0
  for (const j of ready) {
    const a = stage(j)
    const grouped = p.batch && (a === 'inbox' || a === 'social' || a === 'qa')
    const cap = Math.min(p.capacity, p.workers[a] * (grouped ? 2 : 1))
    const n = used[a] || 0
    if (n >= cap) continue
    if (j.kind === 'request' && a === 'crm') {
      if (p.breaker && r.tick < r.openUntil) {
        if (!p.backup) continue
      } else {
        if (primary >= p.rate) continue
        primary++
      }
    }
    // Estimate maximum cost before dispatch, then account for actual execution only.
    const label = j.brand + '/' + j.kind + '/' + j.topic
    const cached = p.cache && a === 'inbox' && r.labels.includes(label)
    const complex = ['analytics', 'research', 'ads', 'content'].includes(a)
    const compressed = p.model === 'light' && complex
    const needsReview = compressed && !j.trace.some((x) => x.agent === a && x.event === 'recheck')
    const price = cached
      ? 0
      : Math.max(
          1,
          unitCost[a] + (p.model === 'deep' ? 2 : p.model === 'light' ? -1 : 0) - (grouped && n % 2 ? 1 : 0),
        ) + +(n > 0 && !grouped && n % 3 === 0)
    const endpoint = a === 'crm' && (j.kind === 'request' || j.kind === 'incident')
    const reserve =
      price + +(endpoint && p.backup && (j.kind === 'incident' || (p.breaker && r.tick < r.openUntil)))
    if (r.cost + reserve > p.budget) {
      r.reason = 'budget'
      r.state = 'failed'
      return
    }
    used[a] = n + 1
    if (j.step === 0 && j.kind === 'message') {
      if (r.receipts.includes(j.key)) {
        record(r, j, 'duplicate', 200, 0)
        j.status = 'duplicate'
        continue
      }
      r.receipts.push(j.key)
    }
    if (needsReview) {
      record(r, j, 'recheck', 202, price)
      j.due = r.tick + 1
      continue
    }
    if (endpoint) {
      handleRequest(r, j, primary, price)
      continue
    }
    if (a === 'inbox' && p.cache && !cached) r.labels.push(label)
    record(r, j, cached ? 'cached' : a, 200, price)
    finishNode(r, j)
  }
  const remaining = r.jobs.filter(active)
  if (remaining.length === 0) {
    if (count(r, 'failed')) {
      r.state = 'failed'
      r.reason = 'dead'
    } else r.state = count(r, 'approval') ? 'review' : 'won'
  } else if (r.tick >= r.deadline) {
    r.state = 'failed'
    r.reason = 'limit'
  } else if (p.hold && remaining.every(low)) {
    r.reason = 'paused'
  }
}
function config(p: Policy, patch: Partial<Policy>) {
  const c = { ...p, ...patch, workers: { ...p.workers, ...patch.workers } }
  const limit = (v: number, lo: number, hi: number) =>
    Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : lo
  c.retries = limit(c.retries, 0, 5)
  c.timeout = limit(c.timeout, 1, 6)
  c.rate = limit(c.rate, 1, 8)
  c.capacity = limit(c.capacity, 1, 12)
  c.budget = limit(c.budget, 1, 1800)
  for (const a of agents) c.workers[a] = limit(c.workers[a], 1, 8)
  return c
}
function evolve(initial: Round, fault: boolean, command: Command): Round {
  let r = structuredClone(initial)
  const { type } = command
  if (type === 'baseline') return initial
  if (type === 'reset') return round(fault, r.policy)
  if (type === 'configure') {
    if (r.state === 'won' || r.state === 'review') return initial
    r.policy = config(r.policy, command.patch)
    r.log.push({ tick: r.tick, label: JSON.stringify(command.patch) })
    if (r.log.length > 60) r.log.shift()
    return r
  }
  if (type === 'review') {
    if (r.state !== 'review') return initial
    for (const j of r.jobs.filter((j) => j.status === 'approval')) {
      const rejected = command.reject.includes(j.id)
      record(r, j, rejected ? 'reject' : 'approve', 200, 0, undefined, true)
      if (!rejected && !r.receipts.includes(j.key + '#commit')) r.receipts.push(j.key + '#commit')
      j.status = rejected ? 'rejected' : 'done'
    }
    r.state = 'won'
    return r
  }
  if (type === 'escalate') {
    const j = r.jobs.find((j) => j.id === command.id)
    if (!j || j.status !== 'failed' || j.trace.some((e) => e.event === 'escalate')) return initial
    record(r, j, 'escalate', 202, 0, undefined, true)
    return r
  }
  if (type === 'retry') {
    const j = r.jobs.find((j) => j.id === command.id)
    if (!j || !['retry', 'failed'].includes(j.status) || r.tick >= r.deadline) return initial
    j.tries = 0
    j.status = 'queued'
    j.due = r.tick + 1
    r.state = 'running'
    r.reason = ''
    record(r, j, 'redrive', 202, 0, undefined, true)
    advance(r)
    return r
  }
  if (r.state === 'won' || r.state === 'review') return initial
  if (type === 'start' && r.state !== 'idle') return initial
  if (r.state === 'failed' && r.reason !== 'dead' && r.reason !== 'budget') r = round(fault, r.policy)
  if (r.state === 'failed' && r.tick >= r.deadline) r = round(fault, r.policy)
  if (r.state === 'failed' && r.reason === 'dead') {
    for (const j of r.jobs.filter((j) => j.status === 'failed')) {
      j.tries = 0
      j.status = 'queued'
      j.due = r.tick + 1
      record(r, j, 'redrive', 202, 0, undefined, true)
    }
    if (r.policy.breaker && r.failures >= 2) r.openUntil = r.tick + 4
  }
  if (!r.jobs.length) r.jobs = emit(fault)
  r.state = 'running'
  r.reason = ''
  r.log.push({ tick: r.tick, label: type })
  const n = type === 'step' ? 1 : type === 'start' && !fault ? 2 : r.deadline
  for (let k = 0; k < n && r.state === 'running' && !r.reason; k++) advance(r)
  return r
}
export function surgeAction(s: SurgeState, m: number, a: Command): SurgeState {
  const mode = m >= 9 ? 'fault' : 'wave'
  if (a.type === 'baseline')
    return { ...s, baselines: { ...s.baselines, [mode]: structuredClone(s[mode].policy) } }
  return { ...s, [mode]: evolve(s[mode], m >= 9, a) }
}
export function surgePreview(p: Policy, fault: boolean) {
  const r = evolve(round(fault, p), fault, { type: 'run' })
  return { ...totals(r), state: r.state, reason: r.reason }
}
export function packetDetail(j: Job, en: boolean) {
  return [j.id, orgNames[j.brand], types[j.kind][+en], roles[stage(j)], j.status].join(' · ')
}
export function surgeStats(s: SurgeState, mission: number) {
  const r = mission >= 9 ? s.fault : s.wave
  const a = totals(s.wave),
    b = totals(s.fault)
  const rank = { failed: 0, retry: 1, approval: 2, queued: 3, done: 4, duplicate: 5, rejected: 6 }
  const packets =
    mission < 8
      ? []
      : [...r.jobs]
          .sort((x, y) => rank[x.status] - rank[y.status] || y.step - x.step)
          .slice(0, 24)
          .map((j) => ({
            id: j.id,
            brand: j.brand,
            agent: stage(j),
            status: j.status,
            detail: packetDetail(j, false),
          }))
  return {
    cost: a.cost + b.cost,
    elapsed: a.elapsed + b.elapsed,
    processed: a.processed + b.processed,
    approved: a.approved + b.approved,
    errors: a.fixed + b.fixed,
    duplicates: a.duplicates + b.duplicates,
    backlog: mission < 8 ? 0 : totals(r).backlog,
    alarm:
      mission >= 8 &&
      (r.state === 'failed' || (r.state === 'running' && (r.failures > 0 || r.jobs.length > 20))),
    packets,
  }
}
