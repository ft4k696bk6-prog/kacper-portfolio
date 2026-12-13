import {
  modules,
  scenarios,
  type Game,
  type Module,
  type District,
  type Brand,
  type Scenario,
  type Job,
  type Status,
  type Log,
  type Action,
  type Option,
} from './contract.ts'
import { brands, clientInput, intake, assign, lead, propose, receipt, commit, scoped } from './processes.ts'
import { gate as agentGate } from '../orch/engine.ts'
export * from './contract.ts'
export { brands }
export const labels: Record<Module, string> = {
  core: 'Orkiestrator~Orchestrator',
  queue: 'Kolejka zdarzeń~Event queue',
  ai: 'Klasyfikator AI~AI classifier',
  crm: 'B-CRM',
  offer: 'Ofertowanie~Proposals',
  qa: 'Kontrola jakości~Quality check',
  gate: 'Akceptacja~Human approval',
  monitor: 'Monitoring',
}
export const scenarioNames: Record<Scenario, string> = {
  http: 'HTTP 503 · Wallet',
  tenant: 'Izolacja firm~Tenant isolation',
  duplicate: 'Podwójny lead~Duplicate lead',
  permission: 'Uprawnienia agenta~Agent permissions',
}
export const stageNames: Record<Status, string> = {
  queued: 'W kolejce~Queued',
  running: 'W toku~Running',
  failed: 'Błąd~Failed',
  blocked: 'Wstrzymano~On hold',
  review: 'Do decyzji~For review',
  approved: 'Zatwierdzono~Approved',
  rejected: 'Odrzucono~Rejected',
  done: 'Zakończono~Complete',
}
export const owners: Record<Module, District> = {
  core: 'b-ai',
  queue: 'b-crm',
  ai: 'b-ai',
  crm: 'b-crm',
  offer: 'starcars',
  qa: 'energy',
  gate: 'cardevo',
  monitor: 'world',
}
export const upstream: Record<Module, Module> = {
  core: 'core',
  queue: 'core',
  ai: 'queue',
  crm: 'ai',
  offer: 'crm',
  qa: 'offer',
  gate: 'qa',
  monitor: 'gate',
}
const required: Game['agents'] = { ai: 'inbox', crm: 'crm', qa: 'qa' }
const targets: Record<Scenario, Brand> = {
  http: 'cardevo',
  tenant: 'energy',
  duplicate: 'starcars',
  permission: 'dev',
}
const hint: Record<Module, string> = {
  core: 'Uruchom rdzeń.~Start the core.',
  queue: 'Podepnij kolejkę do rdzenia.~Connect the queue to the core.',
  ai: 'Klasyfikator odczytuje zdarzenia z kolejki.~Read events from the queue.',
  crm: 'CRM przyjmuje wynik klasyfikacji AI.~CRM receives the classifier output.',
  offer: 'Pobierz dane do oferty z CRM.~Use CRM records to build proposals.',
  qa: 'Sprawdź szkice z modułu ofertowania.~Check the proposal drafts.',
  gate: 'Tylko sprawdzony szkic może trafić do człowieka.~Only QA-checked drafts can reach a human.',
  monitor: 'Zapisuj decyzje z bramki akceptacji.~Log decisions from the approval gate.',
}
export function createGame(scenario: Scenario = 'http'): Game {
  return {
    scenario: scenarios.includes(scenario) ? scenario : 'http',
    phase: 'connect',
    tick: 0,
    wires: { core: 'core' },
    agents: { ...required },
    jobs: [],
    logs: [],
    policies: [],
    flows: {},
    notice: '',
    leads: { starcars: [], cardevo: [], energy: [], dev: [] },
    outputs: { starcars: [], cardevo: [], energy: [], dev: [] },
    failures: 0,
    recovered: 0,
    denied: 0,
  }
}
type Problem = { module: Module; from: Module; hint: string; agent?: Game['agents']['ai'] }
function issueAt(g: Game, module: Module): Problem | null {
  const from = upstream[module]
  if (module === 'ai' || module === 'crm' || module === 'qa') {
    const agent = required[module]
    if (g.agents[module] !== agent)
      return {
        module,
        from,
        agent,
        hint: 'Wybierz agenta ' + agent.toUpperCase() + '.~Choose the ' + agent.toUpperCase() + ' agent.',
      }
  }
  if (g.wires[module] !== from) return { module, from, hint: hint[module] }
  return null
}
export function issue(g: Game): Problem | null {
  for (const module of modules) {
    const found = issueAt(g, module)
    if (found) return found
  }
  return null
}
const opt = (key: string, title: string, hint: string) => ({ key, title, hint })
const cards: Record<Scenario, Option[]> = {
  http: [
    opt(
      'retry',
      'Ponów do 2 razy~Retry up to twice',
      'Przyjmij odpowiedź 503 jako tymczasową.~Treat HTTP 503 as transient.',
    ),
    opt(
      'drop',
      'Pomiń aktualizację~Skip update',
      'Usuń żądanie z kolejki bez potwierdzenia.~Drop the request before acknowledgement.',
    ),
    opt(
      'backoff',
      'Odstępy 1 s i 2 s~Delays of 1s and 2s',
      'Podwajaj odstęp między próbami.~Double the interval on each retry.',
    ),
    opt(
      'burst',
      'Tryb natychmiastowy~Burst mode',
      'Wysyłaj ponowienia bez przerw.~Send retries without waiting.',
    ),
  ],
  tenant: [
    opt(
      'cache',
      'Zachowaj stary adres~Keep last route',
      'Zawsze używaj ostatniego adresata.~Reuse the previous recipient.',
    ),
    opt(
      'route',
      'Trasa do Re-Energy~Route to Re-Energy',
      'Wyznacz cel z intencji energy.~Resolve the energy intent.',
    ),
    opt(
      'scope',
      'Sprawdź właściciela~Check ownership',
      'Porównuj firmę ze źródłem zdarzenia.~Match business scope against the source.',
    ),
    opt(
      'share',
      'Wspólna skrzynka~Shared inbox',
      'Zaproponuj przekazanie do wszystkich firm.~Request delivery to all businesses.',
    ),
  ],
  duplicate: [
    opt(
      'merge',
      'Scal powtórzenia~Merge matches',
      'Połącz wpisy o tym samym ID w obrębie marki.~Merge matching IDs within a single business.',
    ),
    opt(
      'fresh',
      'Nowe ID przy ponowieniu~New ID per attempt',
      'Przy każdej próbie utwórz nowy klucz.~Create a new key on each attempt.',
    ),
    opt(
      'dedup',
      'Klucz firmy i zdarzenia~Business + event key',
      'Ponownie używaj ID przy kolejnej dostawie.~Keep the event ID across deliveries.',
    ),
    opt(
      'drop',
      'Porzuć oba wpisy~Drop both records',
      'Zatrzymaj cały proces dla tego ID.~Stop all processing for this ID.',
    ),
  ],
  permission: [
    opt(
      'grant',
      'Rozszerz rolę agenta~Expand agent role',
      'Pozwól agentowi zatwierdzać własne zmiany.~Let the agent approve its own changes.',
    ),
    opt(
      'deny',
      'Odrzuć zapis agenta~Deny agent write',
      'Zostaw agentowi wyłącznie tworzenie szkiców.~Limit the agent to preparing drafts.',
    ),
    opt(
      'retry',
      'Ponów bez zmian~Retry unchanged',
      'Wyślij to samo żądanie jeszcze raz.~Repeat the same request.',
    ),
    opt(
      'human',
      'Skieruj do człowieka~Hand over to a human',
      'Przekaż propozycję do bramki akceptacji.~Route the proposal through the approval gate.',
    ),
  ],
}
export function options(g: Game) {
  return cards[g.scenario]
}
const log = (
  g: Game,
  module: Module,
  text: string,
  code = 0,
  payload: Log['payload'] = {},
  j?: Job,
  district?: District,
) => {
  const row: Log = {
    at: g.tick,
    module,
    district: district ?? owners[module],
    job: j?.id ?? '',
    text,
    code,
    payload: structuredClone(payload),
  }
  g.logs.push(row)
  if (g.logs.length > 180) g.logs.shift()
  if (j) {
    if (code) j.code = code
    j.trace.push(row)
    if (j.trace.length > 100) j.trace.splice(5, 1)
  }
}
function createBatch(g: Game) {
  const event = (id: string, brand: Brand, title: string, input: string, district: District): Job => ({
    id,
    brand,
    district,
    title,
    input,
    stage: 'queue',
    status: 'queued',
    agent: 'Core',
    draft: '',
    edited: false,
    priority: false,
    attempts: 0,
    code: 0,
    trace: [],
    data: {},
  })
  g.jobs = (['starcars', 'cardevo', 'energy', 'dev'] as Brand[]).map((b, i) =>
    event('0' + (i + 1), b, ...clientInput[b], b === 'dev' ? 'b-crm' : b),
  )
  const owner = targets[g.scenario]
  const command = {
    http: 'Synchronizuj aktualizacje Wallet.~Sync Wallet updates.',
    tenant: 'Potwierdź właściciela odpowiedzi CRM.~Confirm the CRM recipient.',
    duplicate: 'Przyjmij potwierdzenie leada z formularza.~Receive a form event acknowledgement.',
    permission: 'Sprawdź uprawnienia do zapisu konfiguracji.~Check configuration write permissions.',
  }[g.scenario]
  g.jobs.push(
    event(
      '05',
      'cardevo',
      'Aktualizacja karty~Wallet update',
      'Zakup TX-1001 · dodaj pieczątkę.~Purchase TX-1001 · add a stamp.',
      'cardevo',
    ),
    event(
      '06',
      owner,
      'Integracja · ' + brands[owner] + '~Integration · ' + brands[owner],
      command,
      owner === 'dev' ? 'b-ai' : owner,
    ),
  )
  for (const j of g.jobs)
    log(
      g,
      'queue',
      'Zdarzenie w kolejce~Event queued',
      202,
      { id: j.id, tenant: j.brand, input: j.input },
      j,
      j.district,
    )
  g.phase = 'run'
  g.notice = 'W kolejce jest 6 zdarzeń.~Six events in the queue.'
}

const finished = (j: Job) => ['done', 'approved', 'rejected'].includes(j.status)
export function stats(g: Game) {
  const n = (v: Status) => g.jobs.filter((j) => j.status === v).length
  const mechanisms: string[] = []
  if (g.jobs.length) mechanisms.push(labels.queue)
  if (g.jobs.some((j) => j.data.intent)) mechanisms.push(labels.ai)
  if (Object.values(g.leads).some((q) => q.length))
    mechanisms.push('CRM · izolacja firm~CRM · tenant isolation')
  if (g.logs.some((l) => l.payload.priority)) mechanisms.push('Priorytety~Priorities')
  if (g.recovered)
    mechanisms.push(
      ...options(g)
        .filter((o) => g.policies.includes(o.key))
        .map((o) => o.title),
    )
  if (g.jobs.some((j) => j.draft)) mechanisms.push(labels.qa)
  if (n('approved') + n('rejected')) mechanisms.push('Decyzja człowieka~Human approval')
  return {
    events: g.jobs.filter(finished).length,
    finished: n('approved') + n('done'),
    errors: g.failures,
    recovered: g.recovered,
    denied: g.denied,
    approved: n('approved'),
    rejected: n('rejected'),
    edited: g.jobs.filter((j) => j.edited).length,
    mechanisms,
  }
}

/** A failed integration holds only jobs that have an actual dependency on it.
 * The monitor sees requests and status metadata, never another tenant's lead payload. */
function checkpoint(g: Game, connector: Job) {
  const has = (key: string) => g.policies.includes(key)
  const initial = g.phase === 'run'
  const owner = targets[g.scenario],
    task = g.jobs.find((j) => j.brand === owner)!
  const failed = (status: number, text: string, payload: Log['payload']) => {
    connector.status = 'failed'
    connector.data = { ...connector.data, status }
    g.failures++
    g.notice = text
    log(g, connector.stage, text, status, payload, connector, connector.district)
    return false
  }
  connector.agent = 'API'
  connector.status = 'running'
  connector.attempts++
  const base = { tenant: owner, event: task.id }
  switch (g.scenario) {
    case 'http': {
      connector.stage = 'offer'
      const url = 'demo:wallet/sync'
      const service = { readyAt: 3 }
      let elapsed = 0
      connector.data = { request: url, retryAfter: service.readyAt }
      if (has('drop'))
        return failed(409, 'Pominięcie nie potwierdza zapisu.~Skipping cannot confirm a write.', {
          ...base,
          skipped: true,
        })
      const limit = has('retry') ? 2 : 0
      for (let i = 0; i <= limit; i++) {
        if (i > 0) {
          elapsed += has('burst') ? 0 : has('backoff') ? 2 ** (i - 1) : 1
          connector.attempts++
        }
        const req = { ...base, action: url, method: 'POST', elapsed, attempt: i + 1, key: owner + '-06' }
        if (elapsed >= service.readyAt) {
          connector.data.elapsed = elapsed
          break
        }
        const response = { ...req, retryAfter: service.readyAt - elapsed }
        if (i < limit)
          log(
            g,
            'offer',
            'Usługa jeszcze niedostępna~Service still unavailable',
            503,
            response,
            connector,
            connector.district,
          )
        else
          return failed(
            503,
            has('burst')
              ? 'HTTP 503 · Wyłącz tryb natychmiastowy.~HTTP 503 · Disable burst mode.'
              : has('retry')
                ? 'HTTP 503 · Próby kończą się przed 3 s.~HTTP 503 · Retries stop before 3s.'
                : 'HTTP 503 · Wallet wraca po 3 s. Brak ponowień.~HTTP 503 · Wallet returns after 3s. No retries.',
            response,
          )
      }
      break
    }
    case 'tenant': {
      connector.stage = 'crm'
      const route = has('cache')
        ? 'starcars'
        : has('share')
          ? '*'
          : has('route')
            ? task.data.intent
            : 'starcars'
      const payload = { ...base, route, control: has('scope') ? 'tenant_id' : 'missing' }
      connector.data = { request: 'demo:crm/ack', owner, route }
      if (route !== owner) {
        g.denied++
        if (route === '*')
          return failed(
            403,
            'Wspólna skrzynka narusza izolację firm.~A shared inbox breaks tenant isolation.',
            payload,
          )
        if (has('cache'))
          return failed(
            403,
            'Stary adres StarCars nadpisuje trasę do Re-Energy.~The old StarCars address overrides the Re-Energy route.',
            payload,
          )
        return failed(
          403,
          'Re-Energy → StarCars · błędna trasa.~Re-Energy → StarCars · wrong route.',
          payload,
        )
      }
      if (!has('scope') || !scoped(g, task))
        return failed(412, 'Potwierdź właściciela przed zapisem.~Check ownership before writing.', payload)
      break
    }
    case 'duplicate': {
      connector.stage = 'crm'
      const ids = g.leads[owner]
      if (initial) ids.push(task.id)
      const existing = has('merge') ? [...new Set(ids)] : [...ids]
      const key =
        has('dedup') && !has('fresh') ? owner + ':' + task.id : owner + ':attempt-' + connector.attempts
      const index = existing.map((id) => owner + ':' + id)
      if (!initial && !index.includes(key)) existing.push(task.id)
      if (has('drop')) existing.length = 0
      const payload = { ...base, key, before: ids.length, after: existing.length }
      connector.data = { request: 'demo:crm/upsert', key, records: existing.length }
      if (existing.length !== 1 || existing[0] !== task.id)
        return failed(
          409,
          has('drop')
            ? 'Usunięto również oryginał. Test cofnięty.~Original removed too. Test rolled back.'
            : has('fresh')
              ? 'Nowe ID omija kontrolę powtórzeń.~A fresh ID bypasses duplicate checks.'
              : has('merge')
                ? 'Ponowienie utworzyło kolejny wpis.~Retry created another record.'
                : 'Dwa wpisy o tym samym ID. Scal je przed ponowieniem.~Duplicate ID. Merge before retrying.',
          payload,
        )
      g.leads[owner] = existing
      break
    }
    case 'permission': {
      connector.stage = 'gate'
      const current = scoped(g, task)
      if (!current) return failed(403, 'Zadanie poza zakresem firmy.~Job outside business scope.', base)
      const actor = has('deny') && !has('grant') && !has('retry') ? 'human' : 'inbox'
      const payload = { ...base, actor, operation: 'workflow.approve' }
      connector.data = { request: 'demo:workflow/approve', actor, requires: 'human' }
      if (actor !== 'human') {
        agentGate(current.s, current.t, 'approve', 'inbox')
        if (!current.t.approved) g.denied++
        if (has('grant'))
          return failed(
            403,
            'Rozszerzona rola narusza zasadę niezależnej akceptacji.~Expanded roles violate independent review.',
            payload,
          )
        if (has('retry'))
          return failed(
            403,
            'Ponowienie nadal wskazuje agenta Inbox zamiast człowieka.~Replay still targets Inbox instead of a human.',
            payload,
          )
        return failed(403, 'Inbox nie ma prawa zatwierdzać zmian.~Inbox may not approve changes.', payload)
      }
      if (!has('human'))
        return failed(428, 'Brakuje przekazania do człowieka.~Human handoff is missing.', payload)
      // Resolve the stale denial, keep the proposal at the gate. There is no auto-approve.
      current.t.reason = ''
      break
    }
  }
  connector.status = 'done'
  connector.data.status = 200
  g.recovered++
  log(
    g,
    connector.stage,
    'Kontrola zakończona~Check passed',
    200,
    connector.data,
    connector,
    connector.district,
  )
  log(
    g,
    'monitor',
    'Integracja działa~Integration restored',
    200,
    { ...base, policies: g.policies },
    connector,
  )
  return true
}

function completePrepared(g: Game, j: Job) {
  if (j.id === '05') {
    j.stage = 'monitor'
    j.status = 'done'
    j.agent = 'Wallet'
    j.data = receipt()
    log(
      g,
      'offer',
      'Jedna transakcja, jedna pieczątka.~One transaction, one stamp.',
      200,
      j.data,
      j,
      j.district,
    )
    log(
      g,
      'monitor',
      'Potwierdzono aktualizację~Update confirmed',
      200,
      { id: j.id, version: j.data.stamps },
      j,
    )
  } else {
    j.status = 'review'
    j.stage = 'gate'
    j.agent = 'Operator'
    log(
      g,
      'gate',
      'Oczekuje na decyzję człowieka~Waiting for human review',
      202,
      { id: j.id, approved: false },
      j,
    )
  }
}
function run(g: Game) {
  const ordered = g.jobs.slice().sort((a, b) => Number(b.priority) - Number(a.priority))
  const clients = ordered.filter((j) => Number(j.id) <= 4)
  const sync = g.jobs[5],
    wallet = g.jobs[4]
  const stop = (j: Job) => {
    g.notice = 'Zatrzymano proces. Sprawdź dane i uprawnienia.~Process stopped. Check input and access.'
    log(g, j.stage, g.notice, 403, { id: j.id }, j)
  }
  if (g.recovered) {
    for (const j of ordered) if (j.status === 'running') completePrepared(g, j)
    if (ordered.every((j) => j.status === 'done' || j.status === 'review')) {
      g.phase = 'control'
      g.notice = 'Wybierz decyzję dla każdego szkicu.~Review each draft.'
    }
    return
  }
  if (sync.stage === 'queue') {
    for (const j of ordered) {
      if (Number(j.id) <= 4 && !intake(g, j)) return stop(j)
      j.stage = 'ai'
      j.agent = 'Inbox'
      j.status = 'running'
      if (j === wallet || j === sync)
        j.data = { source: 'event', kind: j === wallet ? 'wallet.purchase' : 'integration.check' }
      log(
        g,
        'ai',
        j.data.intent
          ? 'Rozpoznano intencję~Intent detected'
          : 'Rozpoznano typ zdarzenia~Event type detected',
        200,
        j.data,
        j,
      )
    }
    g.notice = '4 zapytania i 2 zdarzenia systemowe.~4 enquiries and 2 system events.'
    return
  }
  if (sync.stage === 'ai') {
    for (const j of clients) {
      if (!assign(g, j)) return stop(j)
      j.stage = 'crm'
      j.agent = 'CRM'
      log(
        g,
        'core',
        'Przypisano do ' + brands[j.brand] + '~Routed to ' + brands[j.brand],
        200,
        { scope: j.brand, job: j.id },
        j,
        j.district,
      )
    }
    sync.stage = 'monitor'
    sync.agent = 'API'
    wallet.stage = 'offer'
    wallet.agent = 'Wallet'
    log(
      g,
      'offer',
      'Oczekiwanie na potwierdzenie transakcji~Waiting for transaction acknowledgement',
      202,
      { id: 'TX-1001' },
      wallet,
      'cardevo',
    )
    log(g, 'monitor', 'Oczekiwanie na szkice~Waiting for drafts', 202, { dependency: sync.brand }, sync)
    g.notice = 'Dane rozdzielone według firmy.~Data separated by business.'
    return
  }
  // CRM can provision two new records per turn. Downstream tasks from the previous
  // turn can run in parallel, never before their own CRM operation.
  const pending = clients.filter((j) => j.stage === 'crm')
  for (const j of clients.filter((j) => j.stage === 'offer')) {
    if (!propose(g, j)) return stop(j)
    log(g, 'offer', 'Przygotowano szkic~Draft prepared', 200, j.data, j, j.district)
    j.stage = 'qa'
    j.agent = 'QA'
    log(
      g,
      'qa',
      'Treść i zakres danych poprawne~Content and scope verified',
      200,
      { tenant: j.brand, approved: false },
      j,
    )
  }
  for (const j of pending.slice(0, 2)) {
    if (!lead(g, j)) return stop(j)
    j.stage = 'offer'
    j.agent = 'CRM'
    log(
      g,
      'crm',
      'Lead w buforze CRM~Lead staged in CRM',
      201,
      { ref: j.id, tenant: j.brand, owner: j.data.agent },
      j,
    )
  }
  if (pending.length) {
    const n = clients.filter((j) => j.stage !== 'crm').length
    g.notice = 'W CRM · ' + n + ' / 4 leadów.~CRM · ' + n + ' / 4 leads.'
    return
  }
  // Healthy branches reach review while the faulty integration holds only its dependents.
  if (!checkpoint(g, sync)) {
    for (const j of ordered)
      if (j !== sync) {
        if (j.brand !== sync.brand) completePrepared(g, j)
        else {
          j.status = 'blocked'
          log(
            g,
            j.stage,
            'Oczekiwanie na integrację 06~Waiting for integration 06',
            424,
            { dependency: sync.id, status: sync.code },
            j,
            j.district,
          )
        }
      }
    g.phase = 'collapse'
  }
}

export function reduce(previous: Game, a: Action): Game {
  if (previous.phase === 'done') return previous
  const g = structuredClone(previous)
  g.tick++
  const actionDenied = () => {
    g.notice = 'Ta operacja jest zablokowana.~That action is blocked.'
    g.denied++
    log(g, 'monitor', g.notice, 403, { action: a.type })
    return g
  }
  switch (a.type) {
    case 'wire':
    case 'off':
    case 'agent': {
      if (g.phase !== 'connect' || !modules.includes(a.module)) return actionDenied()
      if (a.type === 'wire') {
        if (!modules.includes(a.from)) return actionDenied()
        g.wires[a.module] = a.from
      } else if (a.type === 'off') {
        delete g.wires[a.module]
      } else {
        if (!Object.hasOwn(required, a.module) || !Object.values(required).includes(a.agent))
          return actionDenied()
        g.agents[a.module] = a.agent
      }
      const problem = a.type === 'off' ? null : issueAt(g, a.module)
      g.notice =
        a.type === 'off'
          ? 'Odłączono moduł.~Module disconnected.'
          : problem
            ? problem.hint
            : issue(g)
              ? 'Połączono moduł.~Module connected.'
              : 'Wszystkie połączenia gotowe.~All links ready.'
      log(g, a.module, g.notice, problem ? 422 : 200, { ...a })
      return g
    }
    case 'step': {
      const problem = issue(g)
      if (problem) {
        g.notice = problem.hint
        log(g, problem.module, g.notice, 422, {
          from: g.wires[problem.module] || '—',
          expected: problem.from,
        })
        return g
      }
      switch (g.phase) {
        case 'connect':
          createBatch(g)
          break
        case 'run':
          run(g)
          break
        case 'collapse':
          g.phase = 'repair'
          g.notice = 'Skonfiguruj naprawę i ponów test.~Configure recovery and rerun.'
          log(g, 'monitor', g.notice, 0, {
            blocked: g.jobs.filter((j) => j.status === 'blocked').map((j) => j.id),
          })
          break
        case 'repair': {
          const sync = g.jobs[5]
          if (sync?.status !== 'failed') return actionDenied()
          if (checkpoint(g, sync)) {
            for (const j of g.jobs)
              if (j.status === 'blocked') {
                j.status = 'running'
                log(
                  g,
                  j.stage,
                  'Wznowiono przetwarzanie~Processing resumed',
                  202,
                  { after: sync.id },
                  j,
                  j.district,
                )
              }
            g.phase = 'run'
            g.notice = 'Połączenie działa. Wznów kolejkę.~Connection restored. Resume queue.'
          }
          break
        }
        default:
          return actionDenied()
      }
      return g
    }
    case 'priority': {
      const j = g.jobs.find((x) => x.id === a.id)
      if (!j || !['run', 'repair', 'collapse'].includes(g.phase) || finished(j) || j.status === 'review')
        return actionDenied()
      j.priority = !j.priority
      g.notice = j.priority ? 'Priorytet zwiększony.~Priority raised.' : 'Zwykły priorytet.~Normal priority.'
      log(g, 'queue', g.notice, 0, { priority: j.priority }, j)
      return g
    }
    case 'fix': {
      const policy = options(g).find((o) => o.key === a.key)
      if (g.phase !== 'repair' || !policy) return actionDenied()
      const enabled = !g.policies.includes(a.key)
      g.policies = enabled ? [...g.policies, a.key] : g.policies.filter((key) => key !== a.key)
      g.notice = enabled ? policy.hint : 'Wyłączono regułę.~Rule disabled.'
      log(g, 'monitor', policy.title, 0, { enabled }, g.jobs[5])
      return g
    }
    case 'edit':
    case 'approve':
    case 'reject': {
      const j = g.jobs.find((x) => x.id === a.id)
      if (
        ('actor' in a && a.actor !== 'human') ||
        !j ||
        g.phase !== 'control' ||
        j.stage !== 'gate' ||
        j.status !== 'review' ||
        issue(g) ||
        g.recovered !== 1 ||
        !g.leads[j.brand]?.includes(j.id)
      )
        return actionDenied()
      if (!commit(g, j, a.type, a.type === 'edit' ? a.text : '')) {
        if (a.type !== 'edit') return actionDenied()
        g.notice =
          'QA · wpisz 12–320 znaków bez obcych marek i znaczników.~QA · enter 12–320 characters without other brands or placeholders.'
        log(g, 'qa', g.notice, 422, { changes: 'discarded' }, j)
        return g
      }
      if (a.type === 'edit') {
        g.notice = 'QA · poprawiony szkic czeka na decyzję.~QA · edited draft awaiting your decision.'
        log(g, 'qa', g.notice, 200, { draft: j.draft }, j)
        return g
      }
      j.status = a.type === 'approve' ? 'approved' : 'rejected'
      j.stage = 'monitor'
      j.agent = 'Operator'
      g.notice =
        a.type === 'approve'
          ? 'Zatwierdzono lokalnie.~Approved locally.'
          : 'Odrzucono. Bez wykonania.~Rejected. Not executed.'
      log(g, 'gate', g.notice, 200, { decision: a.type, localOnly: true }, j)
      log(
        g,
        'monitor',
        stageNames[j.status],
        200,
        { id: j.id, tenant: j.brand, committed: j.status === 'approved' },
        j,
      )
      if (g.jobs.every(finished)) g.phase = 'done'
      return g
    }
    default:
      return actionDenied()
  }
}
