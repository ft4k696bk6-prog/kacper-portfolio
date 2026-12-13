// The only clock here is the discrete simulation clock. The renderer never dispatches work.
export const brands = ['cardevo', 'starcars', 'energy', 'dev'] as const
export type Brand = (typeof brands)[number]
export const names: Record<Brand, string> = {
  cardevo: 'Cardevo',
  starcars: 'StarCars',
  energy: 'Re-Energy',
  dev: 'Bernecki.dev',
}
export const roles = ['inbox', 'crm', 'qa', 'research', 'content', 'social', 'analytics', 'ads'] as const
export type Role = (typeof roles)[number]
export const titles: Record<Role, string> = {
  inbox: 'Inbox',
  crm: 'CRM',
  qa: 'QA',
  research: 'Research',
  content: 'Content',
  social: 'Social Media',
  ads: 'Advertising',
  analytics: 'Analytics',
}
export const accents = [
  '#72ccff',
  '#83eabf',
  '#ffb768',
  '#c2adff',
  '#ff8c85',
  '#76e5de',
  '#99afff',
  '#fcdd88',
]
export const powers: Record<Role, string> = {
  inbox: 'message.read + draft.write',
  crm: 'lead.propose',
  qa: 'draft.check',
  research: 'context.review',
  content: 'content.draft',
  social: 'schedule.propose',
  ads: 'budget.propose',
  analytics: 'metrics.read',
}
export const channels = [
  'Gmail',
  'Instagram',
  'iCloud Mail',
  'WhatsApp',
  'Messenger',
  'Facebook',
  'WWW',
] as const
type Agent = { online: boolean; linked: boolean; grant: boolean; allow: Brand[] }
export type Stage =
  | 'receive'
  | 'classify'
  | 'route'
  | 'review'
  | 'crm'
  | 'draft'
  | 'qa'
  | 'gate'
  | 'done'
  | 'rejected'
  | 'duplicate'
export type Ticket = {
  id: string
  msg: string
  ref: string
  text: string
  source: string
  scope: Brand[]
  stage: Stage
  brand?: Brand
  intents: Brand[]
  urgent: boolean
  lead: boolean
  owner?: Role
  assigned?: string
  due?: number
  fields?: string[]
  draft: string
  reason: string
  start: number
  paid: number
  history: Trace[]
  retry: number
  approved: boolean
  trial: number
  run: number
}
export type Trace = { at: number; op: string; who: string; info: string; cost: number; stage: Stage }
export type State = {
  team: Record<Role, Agent>
  routing: Record<Brand, Brand>
  sources: Record<string, boolean>
  wired: boolean
  keywords: Record<Brand, string>
  fast: string
  leadWords: string
  dedup: boolean
  manual: boolean
  ticks: number
  log: string[]
  jobs: Ticket[]
  queue: Record<Brand, string[]>
  leads: Record<
    Brand,
    { id: string; ref: string; rep: string; due: number; status: string; request: string }[]
  >
  sent: string[]
  blocked: number
  repaired: number
  attempted: boolean
}
export const examples = [
  ['Instagram', 'Szukam Audi Q5 z USA do 120 000 zł. Ile kosztuje import?', 'starcars'],
  ['Gmail', 'Czy mogę stworzyć kartę lojalnościową dla mojego salonu?', 'cardevo'],
  ['iCloud Mail', 'Pilne, interesuje mnie magazyn energii 15 kWh. Proszę o ofertę.', 'energy'],
  ['Messenger', 'Potrzebuję automatyzacji CRM w mojej firmie.', 'dev'],
  ['WhatsApp', 'Ile kosztuje sprowadzenie Audi z USA?', 'starcars'],
  ['Facebook', 'Mam salon aut. Potrzebuję karty lojalnościowej i nowego CRM.', 'cardevo', 'dev'],
  ['WWW', 'Proszę o ofertę na 10 kWp fotowoltaiki dla domu.', 'energy'],
] as const
export const dictionary: Record<Brand, string> = {
  cardevo: 'kart,lojalno,wallet,piecząt,stamp',
  starcars: 'import,usa,audi,samoch,car import,bmw',
  energy: 'energi,fotowolta,solar,kwh,magazyn,kwp',
  dev: 'crm,automat,website,stron,api',
}
const byBrand = <T>(factory: (id: Brand) => T) =>
  Object.fromEntries(brands.map((b) => [b, factory(b)])) as Record<Brand, T>
export function initial(): State {
  return {
    team: Object.fromEntries(
      roles.map((r) => [r, { online: false, linked: false, grant: false, allow: [...brands] }]),
    ) as State['team'],
    routing: byBrand((b) => b),
    sources: Object.fromEntries(channels.map((c) => [c, true])),
    wired: false,
    keywords: { ...dictionary },
    fast: 'pilne,dziś,urgent,asap',
    leadWords: 'ile,koszt,ofert,szukam,potrzeb,interes,czy,price,need,how',
    manual: false,
    dedup: true,
    ticks: 0,
    log: [],
    jobs: [],
    queue: byBrand(() => []),
    leads: byBrand(() => []),
    sent: [],
    blocked: 0,
    repaired: 0,
    attempted: false,
  }
}
export const i18n = (en: boolean) => (pl: string, eng: string) => (en ? eng : pl)
export function record(s: State, what: string) {
  s.log = [...s.log.slice(-99), s.ticks + 's · ' + what]
}
function note(s: State, j: Ticket, op: string, who: string, info: string, cost = 0) {
  s.ticks += Math.max(1, cost)
  j.paid += cost
  j.history.push({ op, who, info, cost, stage: j.stage, at: s.ticks })
  record(s, j.id + ' · ' + who + ' / ' + op + ' · ' + info)
}
export function ready(s: State, role: Role, b?: Brand) {
  const a = s.team[role]
  return !a.online
    ? 'install'
    : !a.linked
      ? 'link'
      : !a.grant
        ? 'permission'
        : b && !a.allow.includes(b)
          ? 'scope'
          : ''
}
export function configure(s: State, r: Role, p: Partial<Agent>) {
  const a = s.team[r]
  Object.assign(a, p)
  if (!a.online) {
    a.linked = false
    a.grant = false
  }
  record(s, r + ' · ' + JSON.stringify(p))
}
export function add(
  s: State,
  k: number,
  run: number,
  custom?: { text: string; source: string; scope: Brand[]; ref?: string },
) {
  const row = examples[k] || examples[0]
  const data = custom ?? { source: row[0], text: row[1], scope: row.slice(2) as Brand[] }
  const ref = data.ref || 'DEMO-' + (k + 11)
  const msg = JSON.stringify([
    data.source,
    data.text.trim().slice(0, 320).toLowerCase(),
    [...data.scope].sort(),
    ref,
  ])
  const j: Ticket = {
    id: 'EX-' + String(s.jobs.length + 1).padStart(3, '0'),
    ref,
    msg,
    text: data.text.trim().slice(0, 320),
    source: data.source,
    scope: data.scope,
    stage: 'receive',
    intents: [],
    urgent: false,
    lead: false,
    draft: '',
    reason: '',
    start: s.ticks,
    paid: 0,
    history: [],
    retry: 0,
    approved: false,
    trial: k,
    run,
  }
  s.jobs.push(j)
  note(s, j, 'event', data.source, j.ref)
  return j
}
function match(text: string, list: string) {
  return list
    .toLowerCase()
    .split(',')
    .some((k) => k.trim() && text.toLowerCase().includes(k.trim()))
}
export function classify(s: State, text: string) {
  const intents = brands.filter((b) => match(text, s.keywords[b]))
  return {
    intents,
    urgent: match(text, s.fast),
    lead: match(text, s.leadWords),
    fields: text.match(/\d[\d ]*(?:kWh|kWp|zł|PLN)|Audi(?: Q5)?|CRM|USA/gi) || [],
  }
}
export const terminal = (j: Ticket) => ['done', 'rejected', 'duplicate'].includes(j.stage)
export const current = (s: State, run: number) => s.jobs.find((j) => j.run === run && !terminal(j))
function fail(s: State, j: Ticket, reason: string, who: string) {
  s.blocked++
  j.reason = reason
  note(s, j, 'blocked', who, reason)
}
export function draftFor(b: Brand, en: boolean) {
  const t = i18n(en)
  return {
    starcars: t(
      'Który rocznik i wyposażenie wybrać? Przed wyceną potwierdźmy budżet z transportem oraz naprawą.',
      'Which year and trim do you prefer? Please confirm the budget including shipping and repairs.',
    ),
    cardevo: t(
      'Proponuję kartę Wallet na pieczątki. Jaka nagroda i ile wizyt najlepiej pasują do salonu?',
      'A Wallet stamp card could work well. What reward and number of visits suit your salon?',
    ),
    energy: t(
      'Sprawdzimy dobór magazynu i falownika. Jakie jest roczne zużycie energii i moc obecnej instalacji PV?',
      'We can review storage and inverter sizing. What are your annual consumption and current solar capacity?',
    ),
    dev: t(
      'Zacznijmy od mapy procesu. Z jakich kanałów trafiają dziś zapytania i kto przejmuje je w CRM?',
      'Let’s map your process. Where do enquiries originate and who takes ownership in your CRM?',
    ),
  }[b]
}
function assign(s: State, j: Ticket, b: Brand) {
  if (!j.scope.includes(b)) {
    j.stage = 'review'
    fail(s, j, 'isolation', 'core')
    return
  }
  if (!s.queue[b].includes(j.id)) s.queue[b].push(j.id)
  j.brand = b
  j.stage = 'crm'
  note(s, j, 'route', 'core', names[b], 1)
}
export function reviewRoute(s: State, j: Ticket, b: Brand) {
  if (j.stage !== 'review') return
  const fixed = j.reason === 'isolation'
  if (j.scope.includes(b) && fixed) s.repaired++
  j.reason = ''
  note(s, j, 'choice', 'human', b)
  assign(s, j, b)
}
export function next(s: State, j: Ticket, en = false) {
  if (terminal(j) || ['gate', 'review'].includes(j.stage)) return
  const role: Role = j.stage === 'qa' ? 'qa' : j.stage === 'crm' ? 'crm' : 'inbox'
  j.owner = role
  const why = ready(s, role, j.brand)
  if (why || !s.wired) return fail(s, j, why || 'wire', role)
  if (!j.brand && (!j.scope.length || j.scope.some((b) => !s.team.inbox.allow.includes(b))))
    return fail(s, j, 'scope', 'inbox')
  if (!s.sources[j.source]) return fail(s, j, 'channel', role)
  if (j.brand && !j.scope.includes(j.brand)) return fail(s, j, 'isolation', role)
  if (j.reason) {
    s.repaired++
    j.retry++
    j.reason = ''
  }
  switch (j.stage) {
    case 'receive': {
      if (
        s.dedup &&
        s.jobs.some((a) => a !== j && a.msg === j.msg && a.start < j.start && a.stage !== 'rejected')
      ) {
        j.stage = 'duplicate'
        note(s, j, 'dedup', role, j.ref, 1)
        break
      }
      j.stage = 'classify'
      note(s, j, 'ingest', role, j.source, 1)
      break
    }
    case 'classify': {
      Object.assign(j, classify(s, j.text))
      j.stage = 'route'
      note(
        s,
        j,
        'classify',
        role,
        JSON.stringify({ intents: j.intents, urgent: j.urgent, lead: j.lead, fields: j.fields }),
        2,
      )
      break
    }
    case 'route': {
      if (j.intents.length !== 1 || s.manual) {
        j.stage = 'review'
        note(s, j, 'escalate', 'core', j.intents.join(' + ') || '?', 1)
        break
      }
      assign(s, j, s.routing[j.intents[0]])
      break
    }
    case 'crm': {
      const b = j.brand!
      if (!b) return fail(s, j, 'isolation', role)
      const prev = s.leads[b].find((a) => a.ref === j.ref)
      j.assigned = prev?.rep || ['A', 'B'][s.leads[b].length % 2] + '-' + b.toUpperCase()
      j.due = s.ticks + (j.urgent ? 3600 : 86400)
      j.stage = 'draft'
      note(
        s,
        j,
        prev ? 'match' : j.lead ? 'propose' : 'support',
        role,
        JSON.stringify({ rep: j.assigned, due: j.due }),
        2,
      )
      break
    }
    case 'draft': {
      const t = i18n(en)
      j.draft = t('Dzień dobry! ', 'Hello! ') + draftFor(j.brand!, en)
      j.stage = 'qa'
      note(s, j, 'draft', role, j.draft, 3)
      break
    }
    case 'qa': {
      if (j.draft.trim().length < 12 || /\[.+?\]|\{.+?\}/.test(j.draft)) return fail(s, j, 'quality', role)
      const foreign = brands.find(
        (b) => b !== j.brand && j.draft.toLowerCase().includes(names[b].toLowerCase()),
      )
      if (foreign) return fail(s, j, 'quality', role)
      j.stage = 'gate'
      note(s, j, 'validate', role, 'QA → HUMAN', 1)
      break
    }
  }
}
export function run(s: State, j: Ticket, en = false) {
  for (let i = 0; i < 8; i++) {
    if (terminal(j) || ['review', 'gate'].includes(j.stage)) break
    next(s, j, en)
    if (j.reason) break
  }
}
export type Decision = 'approve' | 'reject' | 'edit' | 'research' | 'return'
export function gate(s: State, j: Ticket, action: Decision, actor: 'human' | Role, text = '') {
  if (j.stage !== 'gate' && !(j.stage === 'qa' && j.reason === 'quality' && action !== 'approve')) return
  if (actor !== 'human') {
    s.attempted = true
    fail(s, j, 'human', actor)
    return
  }
  const b = j.brand
  if (!b || !j.scope.includes(b) || !s.queue[b].includes(j.id)) return fail(s, j, 'isolation', 'core')
  if (action === 'reject') {
    j.stage = 'rejected'
    j.reason = ''
    note(s, j, 'reject', 'human', j.ref)
    return
  }
  if (action === 'edit' || action === 'return' || action === 'research') {
    if (action === 'research' && ready(s, 'research', b)) return fail(s, j, 'permission', 'research')
    j.stage = action === 'return' ? 'draft' : 'qa'
    if (action === 'edit') j.draft = text.trim().slice(0, 512)
    j.reason = ''
    j.owner = action === 'research' ? 'research' : 'inbox'
    note(
      s,
      j,
      action,
      action === 'research' ? 'research' : 'human',
      action === 'research'
        ? JSON.stringify({
            known: j.fields,
            missing: { energy: 'kWh / year', dev: 'scope', cardevo: 'reward', starcars: 'year' }[b],
          })
        : j.draft,
      action === 'research' ? 2 : 0,
    )
    return
  }
  if (action !== 'approve' || j.stage !== 'gate') return
  for (const r of ['inbox', 'crm', 'qa'] as Role[]) {
    if (ready(s, r, b)) return fail(s, j, 'permission', r)
  }
  if (!s.wired || !s.sources[j.source]) return fail(s, j, 'channel', 'core')
  if (s.sent.includes(j.msg)) {
    j.stage = 'duplicate'
    note(s, j, 'idempotent', 'core', j.id)
    return
  }
  if (j.reason) s.repaired++
  s.sent.push(j.msg)
  if (j.lead && !s.leads[b].find((x) => x.ref === j.ref))
    s.leads[b].push({
      id: b + '-' + (s.leads[b].length + 1),
      ref: j.ref,
      rep: j.assigned!,
      due: j.due!,
      status: 'draft-approved',
      request: j.id,
    })
  j.approved = true
  j.stage = 'done'
  j.reason = ''
  note(s, j, 'commit.local', 'human', j.id + ' / ' + b, 1)
}
export function correct(s: State, j: Ticket) {
  if (j.stage !== 'review' || j.intents.length !== 1) return
  j.stage = 'classify'
  j.reason = ''
  j.retry++
  note(s, j, 'recheck', 'core', j.id)
}
export const labels: Record<Stage, [string, string]> = {
  receive: ['Odbiór', 'Ingestion'],
  classify: ['Klasyfikacja', 'Classify'],
  route: ['Routing', 'Routing'],
  review: ['Decyzja o marce', 'Resolve brand'],
  crm: ['Wpis do CRM', 'CRM proposal'],
  draft: ['Szkic', 'Draft'],
  qa: ['Weryfikacja', 'Review'],
  gate: ['Akceptacja', 'Approval'],
  done: ['Zatwierdzono', 'Approved'],
  rejected: ['Odrzucono', 'Rejected'],
  duplicate: ['Duplikat', 'Duplicate'],
}
