// The only executable examples are these fixed, local portfolio functions.
// Table names, identifiers and HTTP calls below are synthetic museum fixtures.
import { classify as intent } from '../ops/engine.ts'
import { simulate } from '../card/economy.ts'
import { createGame, total } from '../star/engine.ts'
import { day, defaults, type Weather } from '../grid/engine.ts'
import { classify, add, initial, next, configure } from '../orch/engine.ts'

export const sections = ['crm', 'wallet', 'car', 'solar', 'ai', 'dedup'] as const
export type Section = (typeof sections)[number]
export const exercises = {
  crm: { project: 'B-CRM', file: 'ops/engine', name: 'classify', label: 'Inbox → CRM' },
  wallet: { project: 'Cardevo', file: 'card/economy', name: 'simulate', label: 'Wallet → Analytics' },
  car: { project: 'StarCars', file: 'star/cost', name: 'lines', label: 'USD → PLN' },
  solar: { project: 'Re-Energy', file: 'grid/engine', name: 'output', label: 'PV → AC' },
  ai: { project: 'B-AI', file: 'orch/engine', name: 'classify', label: 'Inbox → Router' },
  dedup: { project: 'B-AI', file: 'orch/engine', name: 'next', label: 'Event → Queue' },
}
export type CodeInput = { text: string; a: number; b: number; weather: Weather; check: boolean }
export function inputs(k: Section, en: boolean): CodeInput {
  const [a, b] = {
    crm: [0, 0],
    wallet: [5, 16],
    car: [16500, 3.88],
    solar: [12, 12],
    ai: [0, 0],
    dedup: [0, 0],
  }[k]
  return {
    a,
    b,
    text:
      k === 'crm'
        ? en
          ? 'My CRM needs API integration.'
          : 'Potrzebuję integracji API z CRM.'
        : en
          ? 'Urgent, I need a 15 kWh solar battery.'
          : 'Pilne, interesuje mnie magazyn energii 15 kWh.',
    weather: 'sun',
    check: true,
  }
}
export function runExample(k: Section, p: CodeInput) {
  const { a, b, text, weather, check } = p
  const f = (short: string, trace: string[], input: object, output: object) => ({
    short,
    trace,
    input,
    output,
  })
  switch (k) {
    case 'crm': {
      const out = intent(text)
      return f(out.prediction, ['inbox.receive', 'score.rules', 'intent.' + out.prediction], { text }, out)
    }
    case 'wallet': {
      const rules = { goal: a, price: b, cost: 5, rewardCost: 5, promo: 'none' as const }
      if (!Number.isInteger(a) || a < 1 || a > 12 || !Number.isFinite(b) || b < 1 || b > 40)
        throw Error('range')
      const { stats } = simulate(rules, []).trial
      return f(
        stats.margin + ' PLN',
        ['100 × 14d', stats.visits + ' visits', stats.rewards + ' rewards'],
        rules,
        stats,
      )
    }
    case 'car': {
      if (!Number.isFinite(a) || a < 100 || a > 1e6 || !Number.isFinite(b) || b < 0.1 || b > 50)
        throw Error('range')
      const g = createGame()
      g.costs.price = a
      g.costs.fx = b
      const { purchase, auction, delivered, ready, remaining, maxBid } = total(g)
      return f(ready + ' PLN', ['lot.01', purchase + ' PLN', delivered + ' PLN'], g.costs, {
        purchase,
        auction,
        delivered,
        ready,
        remaining,
        maxBid,
      })
    }
    case 'solar': {
      if (!Number.isInteger(a) || a < 0 || a > 23 || !Number.isInteger(b) || b < 1 || b > 18)
        throw Error('range')
      const c = defaults()
      c.panels = Array.from({ length: b }, (_, i) => i)
      const r = day(c, weather)[a * 4]
      const n = (v: number) => Number(v.toFixed(3))
      return f(
        n(r.pv) + ' kW',
        [a + ':00', weather, n(r.rawPV) + ' kW'],
        { hour: a, weather, panels: b, watt: c.watt, inverter: c.inverter },
        { rawPV: n(r.rawPV), pv: n(r.pv), grid: n(r.grid), log: r.log },
      )
    }
    case 'ai': {
      const out = classify(initial(), text)
      const target = out.intents.length === 1 ? out.intents[0] : 'review'
      return f(target, ['message', out.intents.join(' + ') || '?', target], { text }, out)
    }
    case 'dedup': {
      const s = initial()
      s.wired = true
      s.dedup = check
      configure(s, 'inbox', { online: true, linked: true, grant: true })
      const stages = ['A', 'A'].map(() => {
        const j = add(s, 2, 1)
        next(s, j)
        return j.stage
      })
      const accepted = stages.filter((x) => x !== 'duplicate').length
      return f(
        accepted + ' / 2',
        ['A × 2', check ? 'dedup' : 'bypass', stages[1]],
        { dedup: check, events: s.jobs.map((j) => j.ref) },
        { stages, accepted },
      )
    }
  }
}

export const schemas = [
  ['org', 'customer', 'lead', 'offer', 'task'],
  ['program', 'card', 'tx', 'reward'],
  ['agent', 'job', 'execution', 'audit'],
] as const
export type Table = (typeof schemas)[number][number]
export const tableLabels: Record<Table, [string, string]> = {
  org: ['Firma', 'Company'],
  customer: ['Klient', 'Customer'],
  lead: ['Lead', 'Lead'],
  offer: ['Oferta', 'Offer'],
  task: ['Zadanie', 'Task'],
  program: ['Program', 'Program'],
  card: ['Karta', 'Card'],
  tx: ['Transakcja', 'Transaction'],
  reward: ['Nagroda', 'Reward'],
  agent: ['Agent', 'Agent'],
  job: ['Zlecenie', 'Job'],
  execution: ['Wykonanie', 'Run'],
  audit: ['Log', 'Log'],
}
export type Row = { id: string; name: string; parent: string; closed: boolean; rev: number }
export type Tables = Record<Table, Row[]>
export const parentOf = (table: Table): Table | undefined => {
  const list = schemas.find((s) => s.some((i) => i === table))!
  return list[list.indexOf(table as never) - 1]
}
export const childOf = (table: Table): Table | undefined => schemas.flat().find((i) => parentOf(i) === table)
export function makeTables(): Tables {
  const rows = {} as Tables
  const subjects = ['CRM', 'Wallet', 'AI']
  schemas.forEach((s, i) =>
    s.forEach((t) => {
      rows[t] = [1, 2].map((n) => ({
        id: t + '-' + n,
        name: (t === 'lead' ? ['CRM', 'PV'][n - 1] : subjects[i]) + ' ' + ['Alpha', 'Beta'][n - 1],
        parent: parentOf(t) ? parentOf(t) + '-' + n : '',
        closed: false,
        rev: 1,
      }))
    }),
  )
  return rows
}
export const codes = {
  200: 'OK',
  201: 'CREATED',
  202: 'ACCEPTED',
  400: 'MISSING_NAME',
  401: 'NO_AUTH',
  404: 'NOT_FOUND',
  409: 'DUPLICATE',
  412: 'STALE_VERSION',
  422: 'INVALID_RELATION',
  423: 'OPEN_CHILD_OR_CLOSED_PARENT',
  429: 'RATE_LIMIT',
  507: 'DEMO_FULL',
} as const
export type Status = keyof typeof codes
type Mutation = { code: Status; row?: Row; db: Tables }
export function save(db: Tables, t: Table, r: Row): Mutation {
  const deny = (code: Status): Mutation => ({ code, db })
  const name = r.name.trim().replace(/\s+/gu, ' ').slice(0, 40)
  if (!name) return deny(400)
  const here = db[t],
    parent = parentOf(t),
    child = childOf(t)
  const prev = here.find((x) => x.id === r.id)
  if (r.id && !prev) return deny(404)
  if (prev && prev.rev !== r.rev) return deny(412)
  if (here.some((x) => x.id !== r.id && x.name.toLowerCase() === name.toLowerCase() && x.parent === r.parent))
    return deny(409)
  const ancestor = parent && db[parent].find((x) => x.id === r.parent)
  if (parent ? !ancestor : !!r.parent) return deny(422)
  if (
    (!r.closed && ancestor?.closed) ||
    (r.closed && child && db[child].some((x) => x.parent === r.id && !x.closed))
  )
    return deny(423)
  if (!prev && here.length >= 25) return deny(507)
  const row = { ...r, id: prev?.id ?? t + '-' + (here.length + 1), name, rev: (prev?.rev || 0) + 1 }
  return {
    code: prev ? 200 : 201,
    row,
    db: { ...db, [t]: prev ? here.map((x) => (x.id === r.id ? row : x)) : [...here, row] },
  }
}
export function select(db: Tables, t: Table, q: string, parent = '') {
  return db[t].filter(
    (r) => (!parent || r.parent === parent) && r.name.toLowerCase().includes(q.trim().toLowerCase()),
  )
}
export const blank = (parent = ''): Row => ({ id: '', name: '', parent, closed: false, rev: 0 })
export const endpoints = [
  'POST /leads',
  'GET /leads',
  'PATCH /leads',
  'PATCH /wallet',
  'POST /events',
] as const
export type Request = { method: number; id: string; body: string; auth: boolean; parent: string }
export type HTTP = { status: Status; result: object; request: object; via: string[] }
export type System = { db: Tables; events: string[]; clock: number; log: HTTP[] }
export const newSystem = (): System => ({ db: makeTables(), events: [], clock: 0, log: [] })
export function handle(s: System, r: Request): System {
  const { method, id, body, auth, parent } = r
  const route = endpoints[method] + ([1, 2, 3].includes(method) ? '/' + id : '')
  const request = {
    route,
    auth,
    body:
      method === 1
        ? undefined
        : method === 4
          ? { id: body }
          : method === 0
            ? { name: body, parent }
            : { name: body },
  }
  const done = (
    status: Status,
    value: object = {},
    db = s.db,
    events = s.events,
    via = ['ui', 'api', 'logic', 'db'],
  ): System => {
    const row = { status, result: { status, code: codes[status], ...value }, request, via }
    return { db, events, clock: s.clock + 1, log: [row, ...s.log].slice(0, 12) }
  }
  if (!auth) return done(401, {}, s.db, s.events, ['ui', 'api'])
  if (s.clock >= 4) return done(429, { retryAfter: 'next simulation window' }, s.db, s.events, ['ui', 'api'])
  if (method === 4) {
    const event = body.trim().slice(0, 40)
    if (!event) return done(400, {}, s.db, s.events, ['ui', 'api', 'logic'])
    if (s.events.includes(event)) return done(200, { event, replay: true })
    if (s.events.length >= 50) return done(507)
    return done(202, { event, replay: false }, s.db, [...s.events, event])
  }
  const t = method === 3 ? 'card' : 'lead'
  const record = s.db[t].find((x) => x.id === id)
  if (method !== 0 && !record) return done(404)
  if (method === 1) return done(200, { record })
  if (!body.trim()) return done(400, {}, s.db, s.events, ['ui', 'api', 'logic'])
  const out = save(s.db, t, { ...(method === 0 ? blank(parent) : record!), name: body })
  return done(out.code, out.row ? { record: out.row } : {}, out.db)
}

// Each challenge runs an entire synthetic trial, including negative controls.
export function duplicateTrial(rule: 'none' | 'person' | 'event') {
  const batch = [
    ['A', 'e-1'],
    ['A', 'e-1'],
    ['A', 'e-2'],
    ['B', 'e-1'],
  ]
  const seen = new Set<string>()
  const log = batch.map(([tenant, id], i) => {
    const key = rule === 'event' ? tenant + '/' + id : rule === 'person' ? tenant : String(i)
    const op = seen.has(key) ? 'SKIP' : 'INSERT'
    seen.add(key)
    return { tenant, id, op }
  })
  const ok = log.map((x) => x.op).join(' ') === 'INSERT SKIP INSERT INSERT'
  return { ok, log, score: seen.size + ' / 3' }
}
export function retryTrial(limit: number, strategy: 'flat' | 'backoff', safe: boolean) {
  const log = [] as { second: number; status: number; action: string }[]
  let time = 0,
    count = 0
  const keys = new Set<string>()
  for (let i = 0; i <= Math.max(0, Math.min(limit, 5)); i++) {
    if (i > 0) time += strategy === 'flat' ? 1 : 2 ** (i - 1)
    const key = safe ? 'e-1' : 'e-1.' + i
    const action = time < 2 ? 'WAIT' : keys.has(key) ? 'REPLAY' : 'INSERT'
    if (action === 'INSERT') {
      keys.add(key)
      count++
    }
    const status = time < 2 ? 503 : time < 6 ? 504 : 200
    log.push({ second: time, status, action })
    if (status === 200) break
  }
  return {
    ok: count === 1 && log.at(-1)?.status === 200,
    log,
    score: count + ' × SQL · HTTP ' + log.at(-1)!.status,
  }
}
export const heavy = { scale: 2, objects: 1200, effects: true, size: 2048, animations: 280, lazy: false }
export function perfTrial(p: typeof heavy) {
  const ratio = p.lazy ? 0.62 : 1
  const cost = {
    pixels: +(p.scale ** 2 * (p.effects ? 4.7 : 2.1)).toFixed(2),
    draws: +(p.objects * ratio * 0.012).toFixed(2),
    motion: +(p.animations * ratio * 0.021).toFixed(2),
  }
  const frame = +(cost.pixels + cost.draws + cost.motion + 2).toFixed(1)
  const mb = Math.round((4 * p.size * p.size * (p.lazy ? 4 : 9)) / 1048576)
  const ok = frame <= 16.7 && mb <= 64 && p.objects >= 400 && p.animations >= 50 && p.scale >= 1
  return { ok, log: [cost, { frameMs: frame, textureMiB: mb }], score: frame + ' ms · ' + mb + ' MiB' }
}
