// Event runner for Automation Factory. IDs, virtual time and cost are local to this lab.
// Every edge is an executable successor. Only an explicit gate can authorize a write.
export const kinds = [
  'trigger',
  'webhook',
  'message',
  'classifier',
  'agent',
  'condition',
  'router',
  'database',
  'crm',
  'delay',
  'schedule',
  'api',
  'approval',
  'email',
  'social',
  'analytics',
  'handler',
] as const
export type Kind = (typeof kinds)[number]
export type Module = {
  id: number
  kind: Kind
  option: number
  grant: boolean
  retries: number
  next?: number
  other?: number
}
export type Stage = 'running' | 'approval' | 'success' | 'failed' | 'rejected'
export const firms = ['Cardevo', 'StarCars', 'Re-Energy', 'Bernecki.dev']
export const seeds = [
  ['Potrzebuję 30 kart Wallet dla kawiarni.', 'I need 30 Wallet cards for a café.'],
  ['Pilnie szukam auta z USA do 85 000 zł.', 'Urgently looking for a car from the USA for 85 000 PLN.'],
  ['Jaka jest cena magazynu energii 15 kWh?', 'What is the price of a 15 kWh home battery?'],
  ['Szukam CRM do automatyzacji dla 8 osób.', 'I need CRM automation for 8 employees.'],
]
type Payload = {
  event: string
  body: string
  tenant: string
  origin?: string
  intent?: string
  suggestion?: string
  company?: string
  priority?: string
  number?: string
  filtered?: boolean
  lead?: string
  draft?: string
  qa?: boolean
  approved?: boolean
  stored?: string
  response?: number
  source?: string
  analysis?: string
  schedule?: number
  fallback?: boolean
}
export type Attempt = {
  id: number
  kind: Kind
  owner: string
  at: number
  end: number
  cost: number
  try: number
  input: Payload
  output: Payload
  note: string
  next?: number
}
export type Execution = {
  id: number
  start: number
  graph: Module[]
  en: boolean
  stage: Stage
  node: number
  payload: Payload
  log: Attempt[]
  issue: string
  cost: number
  end: number
}
export type FactoryState = {
  nodes: Module[]
  run?: Execution
  history: Execution[]
  ledger: string[]
  serial: number
  elapsed: number
  stats: { cost: number; duplicates: number; approved: number; errors: number }
}
export const makeModule = (id: number, kind: Kind): Module => ({
  id,
  kind,
  option: 0,
  retries: 1,
  grant: true,
})
export const morePort = (kind: Kind) => kind === 'condition' || kind === 'api'
export function freshFactory(): FactoryState {
  const preset: Kind[] = ['trigger', 'classifier', 'router', 'crm', 'email', 'agent', 'approval', 'database']
  return {
    nodes: preset.map((k, i) => ({ ...makeModule(i + 1, k), next: i === 2 || i === 7 ? undefined : i + 2 })),
    history: [],
    serial: 0,
    ledger: [],
    elapsed: 0,
    stats: { cost: 0, duplicates: 0, approved: 0, errors: 0 },
  }
}
export const factoryStats = (s: FactoryState) => ({ nodes: s.nodes.length, runs: s.serial, ...s.stats })
const replace = (nodes: Module[], id: number, patch: Partial<Module>) =>
  nodes.map((n) => (n.id === id ? { ...n, ...patch } : n))
export function edit(s: FactoryState, nodes: Module[]): FactoryState {
  return { ...s, nodes, history: s.run ? [s.run, ...s.history].slice(0, 5) : s.history, run: undefined }
}
export const configure = (
  s: FactoryState,
  id: number,
  patch: Partial<Pick<Module, 'grant' | 'option' | 'retries' | 'next' | 'other'>>,
) => edit(s, replace(s.nodes, id, patch))
export function insert(
  s: FactoryState,
  at: number,
  kind: Kind,
  port: 'next' | 'other' = 'next',
): FactoryState {
  const id = Math.max(0, ...s.nodes.map((n) => n.id)) + 1
  const prev = s.nodes.find((n) => n.id === at)
  const nodes = prev ? replace(s.nodes, at, { [port]: id }) : [...s.nodes]
  nodes.splice(prev ? s.nodes.indexOf(prev) + 1 : nodes.length, 0, {
    ...makeModule(id, kind),
    next: prev?.[port],
  })
  return edit(s, nodes)
}
export function remove(s: FactoryState, id: number): FactoryState {
  const node = s.nodes.find((n) => n.id === id)
  return edit(
    s,
    s.nodes
      .filter((n) => n.id !== id)
      .map((n) => ({
        ...n,
        next: n.next === id ? node?.next : n.next,
        other: n.other === id ? node?.next : n.other,
      })),
  )
}
export type Problem = { id: number; error: string }
export function check(nodes: Module[]): Problem | undefined {
  const start = nodes.filter((n) => n.kind === 'trigger')
  if (start.length !== 1) return { id: start[1]?.id || 0, error: 'trigger' }
  const malformed = nodes.find(
    (n, i) => !Number.isSafeInteger(n.id) || n.id < 1 || nodes.findIndex((x) => x.id === n.id) !== i,
  )
  if (malformed) return { id: malformed.id, error: 'orphan' }
  const path = new Set<number>(),
    seen = new Set<number>()
  function visit(n: Module): Problem | undefined {
    if (path.has(n.id)) return { id: n.id, error: 'cycle' }
    if (seen.has(n.id)) return
    seen.add(n.id)
    path.add(n.id)
    if (n.kind === 'condition' && (!n.next || !n.other || n.next === n.other))
      return { id: n.id, error: 'branches' }
    if (n.other && !morePort(n.kind)) return { id: n.id, error: 'port' }
    for (const id of [n.next, n.other])
      if (id != null) {
        const target = nodes.find((x) => x.id === id)
        if (!target) return { id: n.id, error: 'orphan' }
        if (n.kind === 'api' && n.other === id && target.kind !== 'handler')
          return { id: n.id, error: 'handler' }
        if (target.kind === 'handler' && (n.kind !== 'api' || n.next === id))
          return { id: n.id, error: 'noerror' }
        const issue = visit(target)
        if (issue) return issue
      }
    path.delete(n.id)
  }
  const err = visit(start[0])
  if (err) return err
  const stray = nodes.find((n) => !seen.has(n.id))
  if (stray) return { id: stray.id, error: 'detached' }
}
export function begin(s: FactoryState, en = false): FactoryState {
  const game = edit(s, s.nodes)
  const invalid = check(s.nodes)
  const start = s.nodes.find((n) => n.kind === 'trigger')
  const tenant = firms[start?.option || 0] || firms[0]
  const payload = {
    event: 'SIM-' + (firms.indexOf(tenant) + 1).toString().padStart(3, '0'),
    tenant,
    body: seeds[firms.indexOf(tenant)][+en],
  }
  const run: Execution = {
    id: s.serial + 1,
    start: s.elapsed,
    graph: s.nodes,
    en,
    node: invalid?.id || start?.id || 0,
    log: [],
    stage: invalid ? 'failed' : 'running',
    issue: invalid?.error || '',
    payload,
    cost: 0,
    end: s.elapsed,
  }
  return {
    ...game,
    run,
    serial: run.id,
    stats: { ...game.stats, errors: game.stats.errors + Number(!!invalid) },
  }
}
const auth = (n: Module) =>
  ['agent', 'crm', 'database', 'webhook', 'api', 'email', 'social', 'approval'].includes(n.kind)
export { auth }
const price: Record<Kind, number> = {
  trigger: 1,
  webhook: 1,
  message: 1,
  classifier: 3,
  agent: 4,
  condition: 1,
  router: 1,
  database: 2,
  crm: 2,
  delay: 0,
  schedule: 0,
  api: 3,
  approval: 0,
  email: 3,
  social: 4,
  analytics: 2,
  handler: 1,
}
const matches = [/kart|wallet/i, /\b(?:auto|auta|car|usa)\b/i, /kwh|energ|battery/i, /crm|autom/i]
const copy = [
  ['Jakie nagrody przewidujesz w programie kawiarni?', 'Which rewards would you offer at your café?'],
  ['Jaki model i rocznik auta Cię interesują?', 'What model and year are you interested in?'],
  ['Jaką moc ma obecna instalacja PV?', 'What is the capacity of your existing solar array?'],
  ['Jakie zadania zespołu chcesz automatyzować?', 'Which team activities should we automate?'],
]
export function step(s: FactoryState, answer?: 'yes' | 'no'): FactoryState {
  const r = s.run
  if (
    !r ||
    (r.stage !== 'running' && r.stage !== 'approval') ||
    (r.stage === 'approval' && answer !== 'yes' && answer !== 'no')
  )
    return s
  const n = r.graph.find((a) => a.id === r.node)
  if (!n) return s
  const input = r.payload,
    out = { ...input },
    en = r.en,
    opt = n.option
  const t = (a: string, b: string) => (en ? b : a)
  let cost = price[n.kind],
    duration = 1 + cost,
    issue = '',
    note = 'ok',
    next = n.next,
    stage: Stage = 'running'
  let ledger = s.ledger
  const stats = { ...s.stats }
  const attempt = r.log.filter((x) => x.id === n.id).length + 1
  const index = firms.indexOf(input.tenant)
  const scoped = input.company === input.tenant
  const ready = !!(out.draft && out.qa && out.lead && scoped)
  const invalidate = () => {
    delete out.approved
    delete out.qa
    delete out.stored
  }
  if (auth(n) && !n.grant) issue = 'permission'
  else
    switch (n.kind) {
      case 'trigger':
        out.origin = 'Inbox'
        break
      case 'webhook':
        out.origin = opt ? 'Form' : 'Webhook'
        break
      case 'message':
        out.body = opt ? out.body.toLowerCase() : out.body.trim()
        break
      case 'classifier': {
        const found = matches.map((pattern, i) => (pattern.test(out.body) ? firms[i] : '')).filter(Boolean)
        if (found.length !== 1) {
          issue = 'uncertain'
          break
        }
        out.suggestion = found[0]
        out.intent = opt ? 'support' : 'lead'
        out.priority = /piln|urgent/i.test(out.body) ? 'high' : 'normal'
        out.number = out.body.match(/\d[\d ]*/)?.[0].trim()
        break
      }
      case 'router': {
        if (!out.suggestion) {
          issue = 'classify'
          break
        }
        const company = opt ? firms[opt - 1] : out.suggestion
        if (company !== out.tenant) {
          issue = 'tenant'
          break
        }
        out.company = company
        break
      }
      case 'condition': {
        const hit = opt === 0 ? out.intent === 'lead' : opt === 1 ? out.priority === 'high' : !!out.draft
        out.filtered = hit
        note = hit ? 'yes' : 'no'
        next = hit ? n.next : n.other
        break
      }
      case 'crm':
        if (!scoped) {
          issue = 'route'
          break
        }
        invalidate()
        out.lead = (opt ? 'Follow-up' : 'New') + ' · ' + out.tenant + ' / ' + out.event
        note = 'preview'
        break
      case 'agent':
        if (!scoped) {
          issue = 'route'
          break
        }
        if (opt) {
          out.analysis = t('Znaleziono wartość ', 'Value found ') + (out.number || '—')
          break
        }
        if (!out.lead || !out.draft || !out.draft.includes(out.tenant)) {
          issue = 'draft'
          break
        }
        out.qa = true
        break
      case 'email':
      case 'social': {
        if (!scoped || !out.lead) {
          issue = 'lead'
          break
        }
        invalidate()
        const prefix = n.kind === 'social' ? '#' + out.tenant : out.tenant
        out.draft =
          prefix +
          ' · ' +
          (opt ? '' : t('Dziękujemy za kontakt! ', 'Thank you for reaching out! ')) +
          copy[index][+en]
        break
      }
      case 'approval':
        if (!ready) {
          issue = 'quality'
          break
        }
        if (r.stage !== 'approval') return { ...s, run: { ...r, stage: 'approval' } }
        if (answer === 'no') {
          stage = 'rejected'
          note = 'rejected'
          next = undefined
        } else {
          delete out.stored
          out.approved = true
          note = 'approved'
          stats.approved++
        }
        break
      case 'database': {
        // Each human grant authorizes exactly one local mutation. A second destination,
        // a modified proposal, or a stale approval flag from a saved session must stop.
        const permit = r.log
          .slice()
          .reverse()
          .find((a) => a.kind === 'approval' || a.kind === 'database')
        if (
          !ready ||
          !out.approved ||
          permit?.kind !== 'approval' ||
          permit.note !== 'approved' ||
          permit.output.draft !== out.draft ||
          permit.output.lead !== out.lead ||
          permit.output.tenant !== out.tenant ||
          permit.output.event !== out.event
        ) {
          issue = 'gate'
          break
        }
        const key = [out.tenant, out.event, opt ? 'task' : 'lead'].join(':')
        if (s.ledger.includes(key)) {
          note = 'duplicate'
          stats.duplicates++
        } else {
          ledger = [...ledger, key]
          note = 'saved'
        }
        out.stored = key
        break
      }
      case 'schedule':
      case 'delay': {
        const wait = n.kind === 'delay' ? [5, 30, 60][opt] : [300, 600, 900][opt]
        duration = wait
        out.schedule = r.end + wait
        break
      }
      case 'api': {
        out.response = opt === 2 || (opt === 1 && attempt === 1) ? 503 : 200
        if (out.response === 503) {
          if (attempt <= Math.min(3, n.retries)) {
            note = 'retry'
            next = n.id
            duration += 2 ** attempt
          } else if (n.other) {
            next = n.other
            note = 'fallback'
          } else issue = 'unavailable'
        } else out.source = 'Mock API'
        break
      }
      case 'analytics':
        out.analysis = opt ? t('Koszt ', 'Cost ') + r.cost : t('Etapy ', 'Steps ') + r.log.length
        break
      case 'handler':
        if (input.response !== 503) issue = 'noerror'
        else if (opt) issue = 'escalated'
        else {
          out.source = 'Local cache'
          out.fallback = true
        }
        break
    }
  if (issue) {
    stage = 'failed'
    note = issue
    cost = issue === 'permission' ? 0 : cost
    next = undefined
  } else if (stage !== 'rejected' && next === undefined) {
    if (out.stored && out.approved && out.qa) stage = 'success'
    else {
      stage = 'failed'
      issue = 'unfinished'
    }
  }
  if (issue || (out.response === 503 && n.kind === 'api')) stats.errors++
  stats.cost += cost
  const owner =
    n.kind === 'approval'
      ? 'Human'
      : n.kind === 'agent'
        ? opt
          ? 'Research'
          : 'QA'
        : n.kind === 'crm'
          ? 'CRM'
          : n.kind === 'email'
            ? 'Inbox'
            : n.kind === 'social'
              ? 'Social'
              : 'Core'
  const at = r.end,
    end = at + duration
  const record: Attempt = {
    id: n.id,
    kind: n.kind,
    owner,
    at,
    end,
    cost,
    try: attempt,
    input,
    output: out,
    note,
    next,
  }
  return {
    ...s,
    ledger,
    stats,
    elapsed: end,
    run: {
      ...r,
      node: next ?? n.id,
      stage,
      payload: out,
      cost: r.cost + cost,
      end,
      issue,
      log: [...r.log, record],
    },
  }
}

// Retry a step with the exact input and immutable graph captured by an earlier execution.
// A write always re-enters human review, regardless of earlier approvals.
export function retryFrom(s: FactoryState, runId: number, index: number): FactoryState {
  const previous = [s.run, ...s.history].find((old) => old?.id === runId)
  if (!previous?.log[index]) return s
  const record = previous.log[index]
  const original = record.input.approved
    ? previous.log
        .slice(0, index)
        .reverse()
        .find((a) => a.kind === 'approval')
    : record
  if (!original) return s
  // A replay cannot silently restore revoked capabilities. Re-enter at the first
  // revoked node if its output would otherwise be carried in as trusted input.
  const revoked = new Set(s.nodes.filter((n) => auth(n) && !n.grant).map((n) => n.id + ':' + n.kind))
  const graph = previous.graph.map((n) => (revoked.has(n.id + ':' + n.kind) ? { ...n, grant: false } : n))
  const blocked = previous.log.slice(0, index + 1).find((a) => revoked.has(a.id + ':' + a.kind))
  const start = blocked && previous.log.indexOf(blocked) < previous.log.indexOf(original) ? blocked : original
  const next = begin({ ...s, nodes: graph }, previous.en)
  if (!next.run || next.run.stage !== 'running') return s
  return {
    ...next,
    run: {
      ...next.run,
      node: start.id,
      payload: { ...start.input, approved: false, stored: undefined },
    },
  }
}
