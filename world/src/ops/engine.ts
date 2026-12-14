import { capture, type Checkpoint } from './history.ts'
export type Panel = 'inbox' | 'integrations' | 'flow' | 'team' | 'offers' | 'logs'
export type Bi = { pl: string; en: string }
export type Channel = 'email' | 'form' | 'chat'
export type Mapping = 'email' | 'contact' | 'name'
export type Intent = 'website' | 'automation' | 'support'
export type Module = 'inbox' | 'ai' | 'crm' | 'assign' | 'task' | 'offer'
export type Rule = 'fixed' | 'least' | 'skill'
export type Staff = { id: string; name: string; available: boolean; capacity: number; skill: Intent }
export type Line = { name: string; qty: number; price: number } // whole PLN
export type Quote = { lines: Line[]; approved: boolean }
export type Fault = { panel: Panel; code: string; reason: Bi; fix: Bi }
export type Message = {
  id: number
  name: string
  channel: Channel
  body: Bi
  time: string
  payload: Partial<Record<Mapping, string>>
  email?: string
  budget?: number
  prediction: Intent
  confidence: number // % 0-100
  intent?: Intent
  manual: boolean
  lead: boolean
  owner?: string
  task: boolean
  contacted: boolean
  quote?: Quote
  done: boolean
  fault?: Fault
  stage: Module
}
export type Log = {
  id: number
  time: string
  text: Bi
  detail: Bi
  level: 'ok' | 'warn' | 'error' | 'info'
  panel: Panel
  messageId?: number
}
export type Game = {
  history?: Checkpoint[]
  scenario: number
  messages: Message[]
  channels: Record<Channel, boolean>
  mapping: Mapping // form mapping only
  threshold: number
  links: [Module, Module][]
  team: Staff[]
  rule: Rule
  fixed: string
  events: Log[]
  tick: number
}
export type Action =
  | { type: 'channel'; channel: Channel; on: boolean }
  | { type: 'mapping'; field: Mapping }
  | { type: 'threshold'; value: number } // 50-100
  | { type: 'classify'; id: number; intent: Intent }
  | { type: 'link'; from: Module; to: Module } // one outgoing per module, replaces existing
  | { type: 'unlink'; from: Module }
  | { type: 'rule'; rule: Rule; fixed?: string }
  | { type: 'staff'; id: string; available?: boolean; capacity?: number } // 1-5
  | { type: 'assign'; id: number; staff: string }
  | { type: 'contact'; id: number } // after task. support closes here
  | { type: 'quote'; id: number; lines: Line[] } // autogenerates after contact if offer linked
  | { type: 'approve'; id: number }
  | { type: 'retry'; id: number }
export const modules: Module[] = ['inbox', 'ai', 'crm', 'assign', 'task', 'offer']
export const channels: Channel[] = ['email', 'form', 'chat']
export const intents: Intent[] = ['website', 'automation', 'support']
export const total = (lines: Line[]) => lines.reduce((n, l) => n + l.price * l.qty, 0)
export const load = (game: Game, id: string) => game.messages.filter((m) => m.owner === id && !m.done).length

const bi = (pl: string, en: string): Bi => ({ pl, en })
const local = (value: Bi, pl: boolean) => (pl ? value.pl : value.en)
const channelNames = { email: bi('E-mail', 'Email'), form: bi('Formularz', 'Form'), chat: bi('Czat', 'Chat') }
const intentNames = {
  website: bi('strona WWW', 'website'),
  automation: bi('automatyzacja', 'automation'),
  support: bi('wsparcie', 'support'),
}
const nodeNames = {
  inbox: bi('Skrzynka', 'Inbox'),
  ai: bi('Filtr AI', 'AI filter'),
  crm: bi('CRM', 'CRM'),
  assign: bi('Przydział', 'Routing'),
  task: bi('Zadanie', 'Task'),
  offer: bi('Oferta', 'Quote'),
}
const ruleNames = {
  fixed: bi('Stały opiekun', 'Fixed owner'),
  least: bi('Najmniej zadań', 'Least busy'),
  skill: bi('Specjalizacja', 'Specialty'),
}
const titles = [
  bi('Pierwsze zlecenie', 'First commission'),
  bi('Trzy kanały', 'Three channels'),
  bi('Awaria po migracji', 'Migration incident'),
]

// Each event is an incoming payload plus the business outcome expected by the scenario.
// A dependency on the previous record makes arrivals deterministic even on restoring a save.
type Arrival = {
  name: string
  address: string
  channel: Channel
  body: Bi
  expected: Intent
  budget?: number
  when?: 'intake' | 'lead' | 'contact'
}
const scenarios: Arrival[][] = [
  [
    {
      name: 'Anna Mazur',
      address: 'anna',
      channel: 'email',
      expected: 'website',
      budget: 6000,
      body: bi(
        'Potrzebuję strony WWW dla studia jogi. Proszę o wycenę projektu graficznego i wdrożenia. Mam 6 000 zł.',
        'I need a website for a yoga studio. Could you quote the design and development? My budget is PLN 6,000.',
      ),
    },
    {
      name: 'Leon Nowak',
      address: 'leon',
      when: 'contact',
      channel: 'email',
      expected: 'support',
      body: bi(
        'Nie działa logowanie, mam błąd przy zmianie hasła. Potrzebuję pomocy.',
        'My login is broken. I get an error when I reset my password. Can you help?',
      ),
    },
  ],
  [
    {
      name: 'Karol Wilk',
      address: 'karol',
      channel: 'form',
      expected: 'automation',
      budget: 9000,
      body: bi(
        'Czy możecie połączyć formularz z CRM, żeby dane wpadały tam same? Do 9 000 zł.',
        'Could you connect my form to the CRM so it populates itself? Up to PLN 9,000.',
      ),
    },
    {
      name: 'Lena Zając',
      address: 'lena',
      when: 'lead',
      channel: 'chat',
      expected: 'support',
      body: bi(
        'Po aktualizacji nie działa eksport. Widzimy błąd 403. Proszę o pomoc.',
        'The export is broken after the update. We see error 403. Please help.',
      ),
    },
    {
      name: 'Adam Sokół',
      address: 'adam',
      when: 'contact',
      channel: 'email',
      expected: 'website',
      budget: 5400,
      body: bi(
        'Przygotujcie proszę projekt i wdrożenie strony WWW z cennikiem, do 5 400 zł.',
        'Please quote the design and development of a website with pricing, up to PLN 5,400.',
      ),
    },
  ],
  [
    {
      name: 'Julia Lis',
      address: 'julia',
      channel: 'form',
      expected: 'automation',
      budget: 6500,
      body: bi(
        'Proszę o automatyzację ofert w CRM i integrację API. Mamy limit 6 500 zł.',
        'Please quote CRM automation and API integration. Our limit is PLN 6,500.',
      ),
    },
    {
      name: 'Maks Krawiec',
      address: 'maks',
      when: 'intake',
      channel: 'chat',
      expected: 'support',
      body: bi(
        'CRM i automatyzacja przestały działać. Zgłaszam błąd, nie potrzebuję wdrożenia.',
        'Our CRM automation stopped running. This is a bug report, not a new order.',
      ),
    },
    {
      name: 'Ida Kot',
      address: 'ida',
      when: 'lead',
      channel: 'email',
      expected: 'website',
      budget: 7200,
      body: bi(
        'Potrzebuję strony WWW i projektu graficznego dla pracowni. Budżet to 7 200 zł.',
        'We need a website and visual design for our studio. The budget is PLN 7,200.',
      ),
    },
    {
      name: 'Filip Król',
      address: 'filip',
      when: 'contact',
      channel: 'form',
      expected: 'automation',
      budget: 12000,
      body: bi(
        'Chcę zautomatyzować rezerwacje i przekazywać dane z API do CRM. Budżet 12 000 zł.',
        'Can you automate reservations and sync data from the API to our CRM? Budget PLN 12,000.',
      ),
    },
  ],
]

// A local keyword model, independent of the hidden outcome and language selected in the UI.
export function classify(text: string) {
  const cues: Record<Intent, RegExp[]> = {
    website: [/website|stron[ęay]/i, /design|projekt/i, /development|wdrożenie/i],
    automation: [/automat/i, /\bcrm\b/i, /\bapi\b|integrac/i],
    support: [/error|bug|błąd/i, /help|pomoc/i, /password|hasł|broken|nie działa/i],
  }
  const scores = intents
    .map((intent) => ({ intent, score: cues[intent].filter((x) => x.test(text)).length }))
    .sort((a, b) => b.score - a.score)
  return {
    prediction: scores[0].intent,
    confidence: Math.min(98, 50 + 16 * scores[0].score - 9 * scores[1].score),
  }
}

function clock(game: Game) {
  const t = (9 * 60 + game.tick) % 1440
  return [Math.floor(t / 60), t % 60].map((n) => String(n).padStart(2, '0')).join(':')
}
function emit(game: Game, panel: Panel, level: Log['level'], text: Bi, detail: Bi, m?: Message) {
  const prefix = m ? '#' + m.id + ' ' + m.name + ' · ' : ''
  game.events.unshift({
    id: (game.events[0]?.id ?? 0) + 1,
    time: clock(game),
    panel,
    level,
    ...(m ? { messageId: m.id } : {}),
    text: bi(prefix + text.pl, prefix + text.en),
    detail,
  })
  if (game.events.length > 180) game.events.length = 180
}

function receive(game: Game) {
  const previous = game.messages.at(-1)
  const incoming = scenarios[game.scenario][game.messages.length]
  if (!incoming) return false
  if (
    previous &&
    !(incoming.when === 'intake'
      ? previous.email
      : incoming.when === 'lead'
        ? previous.lead
        : previous.contacted)
  )
    return false
  const { name, channel, body, budget, address } = incoming
  const field = channel === 'form' && game.scenario === 2 ? 'contact' : 'email'
  const m: Message = {
    id: game.messages.length + 1,
    name,
    channel,
    body,
    budget,
    time: clock(game),
    payload: { name, [field]: address + '@example.invalid' },
    ...classify(body.en),
    stage: 'inbox',
    manual: false,
    lead: false,
    task: false,
    contacted: false,
    done: false,
  }
  game.messages.push(m)
  emit(game, 'inbox', 'info', channelNames[m.channel], m.body, m)
  return true
}

function fault(game: Game, m: Message, panel: Panel, code: string, reason: Bi, fix: Bi) {
  if (m.fault?.code !== code)
    emit(
      game,
      panel,
      code === 'LOW_CONFIDENCE' ? 'warn' : 'error',
      reason,
      bi(code + ' · ' + fix.pl, code + ' · ' + fix.en),
      m,
    )
  m.fault = { panel, code, reason, fix }
}
function connect(game: Game, m: Message, from: Module, to: Module) {
  const next = game.links.find(([a]) => a === from)?.[1]
  if (next === to) {
    m.stage = to
    return true
  }
  const a = nodeNames[from],
    b = nodeNames[to]
  const reason = next
    ? bi('Błędna trasa z modułu ' + a.pl, 'Wrong route from ' + a.en)
    : bi('Przerwa za modułem ' + a.pl, 'Missing link after ' + a.en)
  fault(
    game,
    m,
    'flow',
    'LINK_' + from + '_' + (next ?? 'EMPTY'),
    reason,
    bi('Połącz ' + a.pl + ' → ' + b.pl + '.', 'Connect ' + a.en + ' → ' + b.en + '.'),
  )
  return false
}
function route(game: Game, m: Message) {
  const pool = game.team.filter((worker) => {
    if (game.rule === 'skill') return worker.skill === m.intent
    if (game.rule === 'fixed') return worker.id === game.fixed
    return true
  })
  const free = pool
    .filter((x) => x.available && load(game, x.id) < x.capacity)
    .sort((a, b) => load(game, a.id) - load(game, b.id))
  if (free.length) {
    assign(game, m, free[0])
    return true
  }
  const target = pool.length === 1 ? pool[0].name : ''
  if (!pool.some((x) => x.available)) {
    fault(
      game,
      m,
      'team',
      'OFFLINE_' + game.rule + target,
      bi('Brak dostępnego opiekuna', 'No available owner'),
      bi(
        'Przywróć dostępność' + (target ? ' · ' + target : '') + ' lub zmień regułę przydziału.',
        'Restore availability' + (target ? ' · ' + target : '') + ' or change routing.',
      ),
    )
  } else {
    fault(
      game,
      m,
      'team',
      'CAPACITY_' + game.rule + target,
      bi('Wyczerpany limit zadań', 'Capacity reached'),
      bi(
        'Zwiększ limit' + (target ? ' · ' + target : '') + ' lub zakończ otwartą sprawę.',
        'Raise capacity' + (target ? ' · ' + target : '') + ' or close another case.',
      ),
    )
  }
  return false
}
function assign(game: Game, m: Message, worker: Staff) {
  m.owner = worker.id
  emit(game, 'team', 'ok', bi('Przydzielono opiekuna', 'Owner assigned'), bi(worker.name, worker.name), m)
}
export function quoteDraft(intent: Exclude<Intent, 'support'>): Line[] {
  return intent === 'website'
    ? [
        { name: 'UX / UI', qty: 1, price: 1800 },
        { name: 'Frontend', qty: 1, price: 3000 },
      ]
    : [
        { name: 'CRM', qty: 1, price: 3000 },
        { name: 'API', qty: 2, price: 2100 },
      ]
}

// Advance the unfinished portion of a record. Acknowledged stages never run twice.
// New settings unblock pending work without duplicating leads or executing a human decision.
function advance(game: Game, m: Message) {
  if (m.done) return
  const channel = channelNames[m.channel]
  const target = scenarios[game.scenario][m.id - 1].expected
  if (!m.email) {
    if (!game.channels[m.channel])
      return fault(
        game,
        m,
        'integrations',
        'DISCONNECTED_' + m.channel,
        bi('Kanał offline · ' + channel.pl, 'Channel offline · ' + channel.en),
        bi(
          'Włącz kanał ' + channel.pl + ', by odebrać wiadomość.',
          'Enable ' + channel.en + ' to receive the message.',
        ),
      )
    const key = m.channel === 'form' ? game.mapping : 'email'
    const address = m.payload[key]
    if (!address || !/^\S+@\S+\.\S+$/.test(address)) {
      const emailKey = Object.keys(m.payload).find((k) => m.payload[k as Mapping]?.includes('@'))
      return fault(
        game,
        m,
        'integrations',
        'BAD_MAPPING_' + key,
        bi('Nieprawidłowy e-mail z pola ' + key, 'Invalid email from ' + key),
        bi(
          'Ustaw źródło e-maila formularza na pole „' + emailKey + '”.',
          'Map the form email to the “' + emailKey + '” field.',
        ),
      )
    }
    m.email = address
    emit(game, 'inbox', 'ok', bi('Odebrano wiadomość', 'Message received'), bi(address, address), m)
  }
  if (m.stage === 'inbox' && !connect(game, m, 'inbox', 'ai')) return
  if (m.stage === 'ai') {
    if (!m.intent) {
      if (m.confidence < game.threshold)
        return fault(
          game,
          m,
          'inbox',
          'LOW_CONFIDENCE',
          bi('AI wymaga weryfikacji · ' + m.confidence + '%', 'AI needs review · ' + m.confidence + '%'),
          bi(
            'Wybierz kategorię w skrzynce lub obniż próg w zakładce Automatyzacje do ' + m.confidence + '%.',
            'Choose a category in Inbox or lower the threshold in Automations to ' + m.confidence + '%.',
          ),
        )
      m.intent = m.prediction
      emit(
        game,
        'inbox',
        'ok',
        bi('Klasyfikacja AI', 'AI classification'),
        bi(
          intentNames[m.intent].pl + ' · ' + m.confidence + '%',
          intentNames[m.intent].en + ' · ' + m.confidence + '%',
        ),
        m,
      )
    }
    if (m.intent !== target)
      return fault(
        game,
        m,
        'inbox',
        'CATEGORY_' + m.intent,
        bi('Niezgodność z treścią', 'Category mismatch'),
        bi(
          'Popraw kategorię na „' + intentNames[target].pl + '”.',
          'Change the category to “' + intentNames[target].en + '”.',
        ),
      )
    if (!connect(game, m, 'ai', 'crm')) return
  }
  if (m.stage === 'crm') {
    if (!m.lead) {
      m.lead = true
      emit(game, 'inbox', 'ok', bi('Zapisano rekord CRM', 'CRM record saved'), bi(m.email, m.email), m)
    }
    if (!connect(game, m, 'crm', 'assign')) return
  }
  if (m.stage === 'assign') {
    if (!m.owner && !route(game, m)) return
    if (!connect(game, m, 'assign', 'task')) return
  }
  if (!m.contacted) {
    if (!m.task) {
      m.task = true
      emit(
        game,
        'inbox',
        'info',
        bi('Nowe zadanie', 'New task'),
        bi('Skontaktuj się z klientem w skrzynce.', 'Contact the customer in the inbox.'),
        m,
      )
    }
    delete m.fault
    return
  }
  if (m.stage === 'task' && !connect(game, m, 'task', 'offer')) return
  if (!m.quote) {
    m.quote = { lines: quoteDraft(m.intent === 'website' ? 'website' : 'automation'), approved: false }
    const value = total(m.quote.lines) + ' PLN'
    emit(game, 'offers', 'info', bi('Szkic oferty', 'Quote drafted'), bi(value, value), m)
  }
  const excess = total(m.quote.lines) - (m.budget ?? Infinity)
  if (excess > 0)
    return fault(
      game,
      m,
      'offers',
      'BUDGET_' + excess,
      bi('Przekroczono budżet o ' + excess + ' zł', 'Over budget by PLN ' + excess),
      bi(
        'Dostosuj zakres lub ceny do ' + m.budget + ' zł i zapisz ofertę.',
        'Adjust scope or prices to PLN ' + m.budget + ' and save the quote.',
      ),
    )
  delete m.fault
}

function settle(game: Game) {
  const counts = new Map<string, number>()
  for (const m of game.messages) {
    if (!m.owner || m.done) continue
    const worker = game.team.find((x) => x.id === m.owner)
    const n = counts.get(m.owner) ?? 0
    if (!worker?.available || n >= worker.capacity) {
      emit(
        game,
        'team',
        'warn',
        bi('Ponowny przydział', 'Reassignment'),
        bi('Opiekun niedostępny lub przeciążony.', 'Owner unavailable or over capacity.'),
        m,
      )
      delete m.owner
      m.task = false
      m.stage = 'assign'
    } else counts.set(m.owner, n + 1)
  }
  do {
    for (const m of game.messages) advance(game, m)
  } while (receive(game))
}

export function createGame(scenario: number): Game {
  const index = [0, 1, 2].includes(scenario) ? scenario : 0
  const game: Game = {
    scenario: index,
    messages: [],
    tick: 0,
    events: [],
    channels: { email: index !== 0, form: index !== 0, chat: false },
    mapping: 'email',
    threshold: 80,
    links: [
      ['inbox', 'ai'],
      ['ai', 'crm'],
      ['assign', 'task'],
    ],
    team: [
      { id: 'jan', name: 'Jan', skill: 'website', available: true, capacity: index === 2 ? 1 : 2 },
      { id: 'ola', name: 'Ola', skill: 'automation', available: index === 0, capacity: 2 },
      { id: 'ewa', name: 'Ewa', skill: 'support', available: true, capacity: index === 2 ? 1 : 2 },
    ],
    rule: index === 0 ? 'least' : index === 1 ? 'skill' : 'fixed',
    fixed: 'ola',
  }
  if (index !== 0) game.links.push(['crm', index === 1 ? 'assign' : 'task'])
  if (index !== 1) game.links.push(['task', 'offer'])
  settle(game)
  return game
}

function integer(n: number, lo: number, hi: number) {
  return Number.isInteger(n) && n >= lo && n <= hi
}

function apply(game: Game, a: Action) {
  function reject(panel: Panel, reason: Bi) {
    emit(game, panel, 'error', bi('Nie wykonano operacji', 'Action rejected'), reason)
    return false
  }
  const invalid = bi('Sprawdź dane wejściowe.', 'Check the input values.')
  switch (a.type) {
    case 'channel': {
      if (!channels.includes(a.channel)) return reject('integrations', invalid)
      game.channels[a.channel] = a.on
      emit(
        game,
        'integrations',
        'info',
        channelNames[a.channel],
        a.on ? bi('Połączono', 'Connected') : bi('Rozłączono', 'Disconnected'),
      )
      return true
    }
    case 'mapping':
      if (!['email', 'contact', 'name'].includes(a.field)) return reject('integrations', invalid)
      game.mapping = a.field
      emit(
        game,
        'integrations',
        'info',
        bi('Odbiór formularza', 'Form mapping'),
        bi(a.field + ' → email', a.field + ' → email'),
      )
      return true
    case 'threshold':
      if (!integer(a.value, 50, 100))
        return reject('inbox', bi('Próg musi wynosić 50–100%.', 'Threshold must be 50–100%.'))
      game.threshold = a.value
      emit(game, 'inbox', 'info', bi('Próg AI', 'AI threshold'), bi(a.value + '%', a.value + '%'))
      return true
    case 'link':
    case 'unlink': {
      if (
        !modules.includes(a.from) ||
        a.from === 'offer' ||
        (a.type === 'link' && (!modules.includes(a.to) || a.from === a.to))
      )
        return reject(
          'flow',
          bi(
            'Wybierz dwa różne moduły. Oferta kończy przepływ.',
            'Choose two different modules. Offer ends the flow.',
          ),
        )
      game.links = game.links.filter(([from]) => from !== a.from)
      const from = nodeNames[a.from]
      if (a.type === 'link') {
        game.links.push([a.from, a.to])
        const to = nodeNames[a.to],
          valid = modules[modules.indexOf(a.from) + 1] === a.to
        emit(
          game,
          'flow',
          valid ? 'ok' : 'error',
          bi(from.pl + ' → ' + to.pl, from.en + ' → ' + to.en),
          valid
            ? bi('Moduły połączone.', 'Modules connected.')
            : bi('Kolejność niezgodna ze schematem danych.', 'Module order violates the data schema.'),
        )
      } else emit(game, 'flow', 'warn', bi('Odłączono wyjście', 'Output disconnected'), from)
      return true
    }
    case 'rule': {
      if (a.fixed !== undefined && !game.team.some((x) => x.id === a.fixed))
        return reject('team', bi('Nieznany opiekun.', 'Unknown owner.'))
      game.rule = a.rule
      game.fixed = a.fixed ?? game.fixed
      emit(game, 'team', 'info', bi('Reguła przydziału', 'Routing rule'), ruleNames[a.rule])
      return true
    }
    case 'staff': {
      const worker = game.team.find((x) => x.id === a.id)
      if (!worker || (a.capacity !== undefined && !integer(a.capacity, 1, 5)))
        return reject(
          'team',
          bi('Limit opiekuna wynosi od 1 do 5.', 'Owner capacity must be between 1 and 5.'),
        )
      worker.available = a.available ?? worker.available
      worker.capacity = a.capacity ?? worker.capacity
      emit(
        game,
        'team',
        'info',
        bi(worker.name, worker.name),
        bi(
          (worker.available ? 'Dostępność · tak' : 'Dostępność · nie') + ' · limit ' + worker.capacity,
          (worker.available ? 'Online' : 'Offline') + ' · capacity ' + worker.capacity,
        ),
      )
      return true
    }
  }
  const m = game.messages.find((x) => x.id === a.id)
  if (!m || m.done) return reject('inbox', bi('Wybierz otwartą sprawę.', 'Select an open case.'))
  switch (a.type) {
    case 'retry':
      delete m.fault
      emit(game, 'inbox', 'info', bi('Ponowienie', 'Retry'), m.body, m)
      break
    case 'classify':
      if (!m.email || m.contacted || !intents.includes(a.intent))
        return reject(
          'inbox',
          bi('Wybierz odebraną wiadomość przed kontaktem.', 'Select a received message before contact.'),
        )
      if (a.intent !== m.intent) {
        if (m.stage !== 'inbox') m.stage = 'ai'
        m.task = false
        delete m.owner
      }
      m.intent = a.intent
      m.manual = true
      emit(
        game,
        'inbox',
        'info',
        bi('Ręczna klasyfikacja', 'Manual classification'),
        intentNames[a.intent],
        m,
      )
      break
    case 'assign': {
      const worker = game.team.find((x) => x.id === a.staff)
      if (!m.lead || !['assign', 'task', 'offer'].includes(m.stage))
        return reject('flow', bi('Najpierw połącz CRM z przydziałem.', 'Connect CRM to Routing first.'))
      if (!worker?.available) return reject('team', bi('Opiekun niedostępny.', 'Owner unavailable.'))
      if (worker.id !== m.owner && load(game, worker.id) >= worker.capacity)
        return reject('team', bi('Brak wolnych miejsc u tego opiekuna.', 'This owner has no spare capacity.'))
      assign(game, m, worker)
      break
    }
    case 'contact':
      if (!m.task || !m.owner || m.contacted)
        return reject(
          'inbox',
          bi('Wymagane aktywne zadanie kontaktu.', 'An active contact task is required.'),
        )
      m.contacted = true
      m.task = false
      m.done = m.intent === 'support'
      emit(
        game,
        'inbox',
        'ok',
        bi('Kontakt potwierdzony', 'Contact confirmed'),
        m.done
          ? bi('Zamknięto zgłoszenie pomocy.', 'Support case closed.')
          : bi('Potwierdzono zakres oferty.', 'Quote scope confirmed.'),
        m,
      )
      break
    case 'quote':
      if (!m.quote || m.stage !== 'offer' || !m.owner)
        return reject(
          'offers',
          bi('Najpierw utwórz szkic i przydziel opiekuna.', 'A draft and owner are required.'),
        )
      if (
        !integer(a.lines.length, 1, 12) ||
        !a.lines.every(
          (l) =>
            integer(l.qty, 1, 1000) && integer(l.price, 1, 1000000) && integer(l.name.trim().length, 1, 80),
        )
      )
        return reject(
          'offers',
          bi(
            'Uzupełnij 1–12 pozycji. Nazwa do 80 znaków, liczba sztuk 1–1 000, cena 1–1 000 000 zł. Tylko liczby całkowite.',
            'Enter 1–12 lines, names up to 80 characters, quantity 1–1,000 and price PLN 1–1,000,000. Whole numbers only.',
          ),
        )
      m.quote.lines = a.lines.map((l) => ({ ...l, name: l.name.trim() }))
      emit(
        game,
        'offers',
        'info',
        bi('Zapisano wycenę', 'Quote saved'),
        bi(total(a.lines) + ' zł', total(a.lines) + ' PLN'),
        m,
      )
      break
    case 'approve':
      if (!m.quote || m.stage !== 'offer' || !m.owner)
        return reject('offers', bi('Brak gotowego szkicu lub opiekuna.', 'Missing draft or owner.'))
      if (total(m.quote.lines) > (m.budget ?? Infinity))
        return reject('offers', bi('Wycena przekracza budżet klienta.', 'Quote exceeds the budget.'))
      m.quote.approved = true
      m.done = true
      emit(
        game,
        'offers',
        'ok',
        bi('Zatwierdzono ofertę', 'Quote approved'),
        bi(total(m.quote.lines) + ' zł', total(m.quote.lines) + ' PLN'),
        m,
      )
      break
  }
  return true
}

export function reduce(previous: Game, action: Action): Game {
  const { history, ...state } = previous
  const game: Game = structuredClone(state)
  game.tick++
  if (apply(game, action)) settle(game)
  game.history = capture(previous, game)
  return game
}

export function logs(game: Game, pl: boolean) {
  return game.events.map((e) => ({ ...e, text: local(e.text, pl), detail: local(e.detail, pl) }))
}

export function summarize(game: Game, pl: boolean) {
  const records = game.messages
  const scenario = scenarios[game.scenario]
  const progress = records.reduce(
    (n, m, i) =>
      n +
      [
        m.email,
        m.intent === scenario[i].expected,
        m.lead,
        m.owner,
        m.task || m.contacted,
        m.contacted,
        m.quote,
        m.quote?.approved,
      ].filter(Boolean).length,
    0,
  )
  const total = scenario.reduce((n, s) => n + (s.expected === 'support' ? 6 : 8), 0)
  const won = records.length === scenario.length && records.every((m) => m.done)
  const pending = records.find((m) => !m.done)
  let next: Panel = 'logs'
  let objective = bi('Wszystkie sprawy zamknięte', 'All cases closed')
  let hint = bi(
    'Sprawdź historię zdarzeń lub wybierz inny scenariusz.',
    'Review the trace or choose another scenario.',
  )
  if (pending?.fault) {
    next = pending.fault.panel
    objective = pending.fault.reason
    hint = pending.fault.fix
  } else if (pending?.quote) {
    next = 'offers'
    objective = bi('Zatwierdź ofertę', 'Approve the quote')
    hint = bi(
      pending.name + ' · Sprawdź ceny i zatwierdź wycenę.',
      pending.name + ' · Check prices and approve the quote.',
    )
  } else if (pending) {
    next = 'inbox'
    objective = bi('Skontaktuj się z klientem', 'Contact the customer')
    hint = bi(
      'Otwórz wiadomość i potwierdź kontakt · ' + pending.name,
      'Open the message and confirm contact · ' + pending.name,
    )
  }
  return {
    title: local(titles[game.scenario], pl),
    objective: local(objective, pl),
    hint: local(hint, pl),
    next,
    progress,
    total,
    won,
    unread: records.filter((m) => !m.contacted).length,
    blocked: records.filter((m) => m.fault).length,
    leads: records.filter((m) => m.lead).length,
    offers: records.filter((m) => m.quote).length,
    assigned: records.filter((m) => m.owner).length,
  }
}
