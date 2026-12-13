import { handoff } from './leads'
import { useState, useRef, useEffect } from 'react'
import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  Bot,
  Check,
  ChevronRight,
  CircleDashed,
  Database,
  Flag,
  GitBranch,
  Inbox,
  Mail,
  Megaphone,
  MessagesSquare,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  SkipForward,
  Sparkles,
  Workflow,
  Zap,
} from 'lucide-react'
import type { MissionProps } from './types'
import { classify } from './classify'
import './ai.css'

type Lang = (en: string, pl: string) => string
const strings =
  (polish: boolean): Lang =>
  (en, pl) =>
    polish ? pl : en
const sample = (t: Lang) =>
  t(
    'I want to import a BMW X5 from the US. My budget is PLN 120,000.',
    'Chcę sprowadzić BMW X5 z USA. Mam budżet 120 tysięcy złotych.',
  )

// Timed steps are skippable. A new run or leaving the view cancels pending effects.
function useSequence() {
  const [step, setStep] = useState(0)
  const [length, setLength] = useState(0)
  const timer = useRef<number | undefined>(undefined)
  const finish = useRef<() => void>(() => {})
  const stop = () => window.clearTimeout(timer.current)
  useEffect(() => stop, [])
  const reset = () => {
    stop()
    setStep(0)
    setLength(0)
  }
  const run = (steps: number, signal: (i: number) => void, complete?: () => void) => {
    stop()
    setLength(steps)
    finish.current = () => {
      stop()
      setStep(steps)
      signal(steps)
      complete?.()
    }
    const tick = (i: number) => {
      if (i >= steps || document.documentElement.hasAttribute('data-still')) return finish.current()
      signal(i)
      setStep(i)
      timer.current = window.setTimeout(() => tick(i + 1), 520)
    }
    tick(1)
  }
  return { step, running: step < length, reset, run, finish: () => finish.current() }
}

function Run({
  label,
  seq,
  onRun,
  disabled,
  t,
}: {
  label: string
  seq: ReturnType<typeof useSequence>
  onRun: () => void
  disabled?: boolean
  t: Lang
}) {
  return (
    <button className="primary" disabled={disabled} onClick={seq.running ? seq.finish : onRun}>
      {seq.running ? (
        <>
          <SkipForward />
          {t('Show result', 'Pokaż wynik')}
        </>
      ) : (
        <>
          <Play />
          {label}
        </>
      )}
    </button>
  )
}

function Terminal({ pl, signal, complete, id }: MissionProps) {
  const t = strings(pl)
  const lab = id === 6
  const [input, setInput] = useState<string>()
  const message = input ?? sample(t)
  const seq = useSequence()
  const data = classify(message, pl)
  const stages = [
    [t('Received', 'Odebrano'), t('Local inbox', 'Skrzynka lokalna')],
    [t('Intent', 'Intencja'), data.intent],
    [t('Fields', 'Dane'), data.facts],
    [t('Segment', 'Segment'), data.segment],
    [t('Lead', 'Lead'), '#' + data.ref + ' · ' + data.brand],
    [t('Route', 'Trasa'), data.brand + ' → B-CRM'],
    [t('Task', 'Zadanie'), data.task],
    [t('Draft', 'Szkic'), data.reply],
  ].slice(0, lab ? 4 : 8)
  return (
    <>
      {!lab && <h3>{t('Turn a message into a lead', 'Zamień wiadomość w leada')}</h3>}
      <p>
        {t(
          'Try a vehicle, solar or loyalty inquiry. This local demo uses keywords and templates. Use fictitious data.',
          'Zapytaj o auto, fotowoltaikę lub karty lojalnościowe. Demo działa lokalnie na słowach kluczowych i szablonach. Użyj fikcyjnych danych.',
        )}
      </p>
      <label>
        {t('Customer message', 'Wiadomość klienta')}
        <textarea
          rows={3}
          value={message}
          maxLength={700}
          onChange={(e) => {
            setInput(e.target.value)
            seq.reset()
          }}
        />
      </label>
      <Run
        t={t}
        seq={seq}
        disabled={!message.trim()}
        label={lab ? t('Classify', 'Klasyfikuj') : t('Run pipeline', 'Uruchom proces')}
        onRun={() =>
          seq.run(
            stages.length,
            (n) => (lab ? signal(n, 4) : signal(n)),
            lab
              ? undefined
              : () => {
                  handoff('The Core · ' + data.brand, '#' + data.ref + ' · ' + data.facts + ' · ' + data.task)
                  complete()
                },
          )
        }
      />
      <ol className="ai-trace" aria-live="polite">
        {stages.map(([label, output], i) => (
          <li key={i} className={seq.step > i ? 'ai-on' : ''}>
            <span>{seq.step > i ? <Check /> : '0' + (i + 1)}</span>
            <b>{label}</b>
            <span>{seq.step > i ? output : '—'}</span>
          </li>
        ))}
      </ol>
    </>
  )
}

const agents = [
  [Inbox, 'Inbox'],
  [MessagesSquare, 'Social Media'],
  [Database, 'CRM'],
  [BarChart3, 'Analytics'],
  [Megaphone, 'Advertising'],
  [Search, 'Research'],
  [ShieldCheck, 'QA'],
] as const

function events(t: Lang) {
  const spend = 200,
    leads = 25
  return [
    {
      icon: Mail,
      name: 'Gmail',
      topic: t('Cafe program', 'Program dla kawiarni'),
      path: [1, 6, 7],
      input: t('Can we reward regulars without an app?', 'Czy możemy nagradzać stałych gości bez aplikacji?'),
      task: t('Draft reply', 'Szkic odpowiedzi'),
      draft: t(
        'Yes. Guests scan a QR code and save a loyalty card to their phone wallet.',
        'Tak. Gość skanuje kod QR i zapisuje kartę lojalnościową w portfelu telefonu.',
      ),
    },
    {
      icon: MessagesSquare,
      name: 'Instagram',
      topic: t('Comment', 'Komentarz'),
      path: [1, 2, 7],
      input: t('Does this work on Android?', 'Czy to działa na Androidzie?'),
      task: t('Public reply', 'Odpowiedź publiczna'),
      draft: t('Yes, you can add your card to Google Wallet.', 'Tak, możesz dodać kartę do Portfela Google.'),
    },
    {
      icon: Database,
      name: 'B-CRM',
      topic: t('New lead', 'Nowy lead'),
      path: [1, 3, 7],
      input: t(
        'We need passes for two cafes. Can we book a demo?',
        'Potrzebujemy kart dla dwóch kawiarni. Czy możemy umówić demo?',
      ),
      task: t('CRM handoff', 'Zadanie w CRM'),
      draft: t(
        'Lead #307 · Assign to sales. Prepare a two-location Cardevo demo.',
        'Lead #307 · Przypisz do sprzedaży. Przygotuj demo Cardevo dla dwóch lokali.',
      ),
    },
    {
      icon: Sparkles,
      name: 'LinkedIn',
      topic: t('Post brief', 'Brief wpisu'),
      path: [6, 2, 7],
      input: t(
        'Create a post for cafe owners about mobile stamps.',
        'Przygotuj wpis o cyfrowych pieczątkach dla właścicieli kawiarni.',
      ),
      task: t('Content queue', 'Kolejka publikacji'),
      draft: t(
        'Another coffee, another stamp. Let your guests keep their loyalty card on their phone with Cardevo.',
        'Kolejna kawa, kolejna pieczątka. Z Cardevo Twoi goście mają kartę lojalnościową w telefonie.',
      ),
    },
    {
      icon: BarChart3,
      name: 'Ads',
      topic: t('Campaign', 'Kampania'),
      path: [4, 5, 7],
      input: t(
        `Demo spend of PLN ${spend} generated ${leads} leads. Compare to PLN 10 target.`,
        `Przykład. Wydano ${spend} zł, pozyskano ${leads} leadów. Porównaj z celem 10 zł za lead.`,
      ),
      task: t('Cost per lead', 'Koszt leada'),
      draft: t(
        `PLN ${spend / leads} per lead. Below target. Check lead quality in CRM before increasing spend.`,
        `${spend / leads} zł za lead. Poniżej celu. Sprawdź jakość leadów w CRM przed zwiększeniem budżetu.`,
      ),
    },
  ]
}

function Command({ pl, signal, complete }: MissionProps) {
  const t = strings(pl)
  const queue = events(t)
  const [index, select] = useState(0)
  const [prepared, prepare] = useState(false)
  const [approved, approve] = useState<number[]>([])
  const [edits, edit] = useState<Record<number, string>>({})
  const seq = useSequence()
  const item = queue[index]
  const done = approved.includes(index)
  const proposed = edits[index] ?? item.draft
  const statuses = [
    [
      t('Checking for a product question', 'Wykrywanie pytania o produkt'),
      t('Verifying the wallet flow', 'Weryfikacja dodawania karty'),
    ],
    [
      t('Detecting a device question', 'Rozpoznawanie pytania o urządzenie'),
      t('Drafting an Android reply', 'Szkic odpowiedzi o Androidzie'),
    ],
    [
      t('Identifying sales intent', 'Wykrywanie intencji zakupu'),
      t('Routing the demo to sales', 'Przekazywanie demo do sprzedaży'),
    ],
    [
      t('Reviewing the cafe brief', 'Analiza briefu kawiarni'),
      t('Writing a LinkedIn post', 'Tworzenie wpisu na LinkedIn'),
    ],
    [
      t('Calculating cost per lead', 'Obliczanie kosztu leada'),
      t('Checking against target', 'Porównanie z celem'),
    ],
  ]
  const launch = (i: number) => {
    select(i)
    prepare(true)
    const path = queue[i].path
    seq.run(path.length, (n) => signal(path[n - 1]))
  }
  return (
    <>
      <h3>{t('Orchestrate the company', 'Koordynuj pracę firmy')}</h3>
      <p>
        {t(
          'Choose a request, trace the agents and approve one proposal. Nothing is sent.',
          'Wybierz zgłoszenie, prześledź pracę agentów i zatwierdź jedną propozycję. Nic nie zostanie wysłane.',
        )}
      </p>
      <div className="ai-queue">
        <div className="ai-caption">
          {t('Shared inbox', 'Wspólna skrzynka')}
          <span>{approved.length} / 5</span>
        </div>
        {queue.map(({ icon: Icon, name, topic }, i) => (
          <button key={i} aria-pressed={index === i} onClick={() => launch(i)}>
            <Icon />
            <strong>{name}</strong>
            <span>{topic}</span>
            {approved.includes(i) ? (
              <Check aria-label={t('Approved', 'Zatwierdzono')} />
            ) : index === i ? (
              <ChevronRight />
            ) : (
              <CircleDashed />
            )}
          </button>
        ))}
      </div>
      <div className="ai-incoming">{item.input}</div>
      <ol className="ai-agents">
        {item.path.map((n, i) => {
          const [Icon, name] = agents[n - 1]
          return (
            <li key={n} className={seq.step > i ? 'ai-on' : ''}>
              <Icon />
              <span>{name}</span>
              {i < 2 && <ArrowRight />}
            </li>
          )
        })}
      </ol>
      {prepared && (
        <div className="ai-step" role="status">
          {seq.running
            ? statuses[index][seq.step - 1]
            : done
              ? t('Review complete', 'Weryfikacja zakończona')
              : t('Awaiting your approval', 'Oczekuje na Twoją akceptację')}
        </div>
      )}
      {!prepared || seq.running ? (
        <Run seq={seq} t={t} label={t('Dispatch agents', 'Uruchom agentów')} onRun={() => launch(index)} />
      ) : (
        <>
          <label>
            {item.task}
            <textarea
              rows={3}
              maxLength={400}
              value={proposed}
              readOnly={done}
              onChange={(e) => edit({ ...edits, [index]: e.target.value })}
            />
          </label>
          {done ? (
            <div className="ai-confirm" role="status">
              <Check />
              {t('Approved locally', 'Zatwierdzono lokalnie')}
            </div>
          ) : (
            <button
              className="primary"
              disabled={!proposed.trim()}
              onClick={() => {
                approve([...approved, index])
                if (index === 2) handoff('B-AI', proposed)
                signal(item.path[1])
                if (!approved.length) complete()
              }}
            >
              <ShieldCheck />
              {t('Approve proposal', 'Zatwierdź propozycję')}
            </button>
          )}
        </>
      )}
      <details>
        <summary>{t('What has been tested in B-AI?', 'Co przetestowano w B-AI?')}</summary>
        <p>
          {t(
            'Partial DM and Gmail access, drafts of a reply and posts. These seven agents and their integrations are a simulation.',
            'Częściowy odczyt DM i Gmaila, szkice odpowiedzi i wpisów. Siedmiu agentów i ich integracje to symulacja.',
          )}
        </p>
        <a href="https://bernecki.dev/case-studies/b-ai" target="_blank" rel="noreferrer">
          B-AI
        </a>
      </details>
    </>
  )
}

type Lead = { id: number; subject: string; owner: number; task: string }
type LabProps = MissionProps & { records: Lead[]; add: (lead: Lead) => void }

function Builder({ pl, signal, complete, records, add }: LabProps) {
  const t = strings(pl)
  const [path, connect] = useState<number[]>([])
  const [amount, setAmount] = useState(100000)
  const seq = useSequence()
  const [created, setCreated] = useState<number>()
  const blocks = [
    { name: t('Trigger', 'Start'), icon: Zap, info: t('Inquiry received', 'Nowe zgłoszenie') },
    {
      name: t('Condition', 'Warunek'),
      icon: GitBranch,
      info:
        amount >= 50000
          ? t('Priority ≥ 50k', 'Priorytet ≥ 50 tys.')
          : t('Standard < 50k', 'Standard < 50 tys.'),
    },
    { name: 'AI', icon: Bot, info: classify('BMW X5', pl).intent },
    { name: 'CRM', icon: Database, info: 'B-CRM · #' + (created ?? records.length + 1) },
    {
      name: t('Action', 'Akcja'),
      icon: Flag,
      info: amount >= 50000 ? t('Call customer', 'Telefon do klienta') : t('Draft email', 'Szkic e-maila'),
    },
  ]
  const valid = path.length === blocks.length
  const change = (newPath: number[]) => {
    seq.reset()
    setCreated(undefined)
    connect(newPath)
    if (newPath.length) signal(newPath[newPath.length - 1] + 1, 2)
  }
  const run = () => {
    const id = records.length + 1
    setCreated(id)
    seq.run(
      path.length,
      (i) => signal(path[i - 1] + 1, 2),
      () => {
        add({
          id,
          subject: 'BMW X5 · ' + amount + ' PLN',
          owner: 1,
          task: amount >= 50000 ? 'call' : 'email',
        })
        complete()
      },
    )
  }
  return (
    <>
      <p>
        {t(
          'Connect all five modules and run the workflow. The budget selects a follow-up action for a BMW X5 inquiry.',
          'Połącz pięć modułów i uruchom proces. Budżet decyduje o kolejnym kroku po zapytaniu o BMW X5.',
        )}
      </p>
      <label>
        {t('Budget', 'Budżet')} · {amount.toLocaleString(pl ? 'pl-PL' : 'en-US')} PLN
        <input
          type="range"
          min="10000"
          max="200000"
          step="5000"
          value={amount}
          onChange={(e) => {
            change(path)
            setAmount(+e.target.value)
          }}
        />
      </label>
      <div className="ai-rack">
        {blocks.map(({ name, icon: Icon, info }, i) => {
          const pos = path.indexOf(i)
          const available =
            i === 0 || (path.length > 0 && (i === 4 ? path.length >= 4 : i === 3 ? path.length >= 3 : true))
          return (
            <button
              key={i}
              disabled={!available}
              aria-pressed={pos >= 0}
              className={pos >= 0 && seq.step > pos ? 'ai-on' : ''}
              onClick={() => change(pos >= 0 ? path.slice(0, pos) : [...path, i])}
            >
              <span>{pos >= 0 ? '0' + (pos + 1) : '+'}</span>
              <Icon />
              <b>{name}</b>
              <span>{info}</span>
              {pos >= 0 && seq.step > pos && <Check />}
            </button>
          )
        })}
      </div>
      <div className="ai-flow" aria-label={t('Workflow order', 'Kolejność procesu')}>
        {[0, 1, 2, 3, 4].map((i) => {
          const Icon = blocks[path[i]]?.icon
          return (
            <span key={i} className={seq.step > i ? 'ai-on' : ''}>
              <b>{Icon ? <Icon aria-label={blocks[path[i]].name} /> : i + 1}</b>
              {i < 4 && <ArrowRight />}
            </span>
          )
        })}
      </div>
      <div className="ai-tools">
        <button onClick={() => change(valid ? [] : [0, 1, 2, 3, 4])}>
          {valid ? (
            <>
              <RotateCcw />
              {t('Reset', 'Resetuj')}
            </>
          ) : (
            t('Connect all', 'Połącz wszystkie')
          )}
        </button>
        <Run seq={seq} t={t} label={t('Run workflow', 'Uruchom proces')} onRun={run} disabled={!valid} />
      </div>
      {seq.step === 5 && (
        <div role="status" className="ai-confirm">
          <Check />
          {t('Lead added to Database', 'Lead w bazie')} · #{created} · {blocks[4].info}
        </div>
      )}
    </>
  )
}

function Playground({ pl, signal, records, add }: LabProps) {
  const t = strings(pl)
  const seq = useSequence()
  const [method, select] = useState('GET')
  const [input, set] = useState('Cardevo')
  const [response, result] = useState('')
  const send = () => {
    const record = { id: records.length + 1, subject: input.trim(), owner: 2, task: 'email' }
    seq.run(
      5,
      (i) => signal(i, 1),
      () => {
        if (method === 'POST') add(record)
        const res = method === 'POST' ? { status: 201, data: record } : { status: 200, data: records }
        result(JSON.stringify(res, null, 2))
      },
    )
  }
  return (
    <>
      <p>
        {t(
          'Read leads or add a new record. Explore relationships in Database. Data lasts until you leave the Lab.',
          'Pobierz leady lub dodaj rekord. Zbadaj relacje w bazie danych. Dane znikną po opuszczeniu Lab.',
        )}
      </p>
      <label>
        HTTP
        <select
          value={method}
          onChange={(e) => {
            seq.reset()
            select(e.target.value)
          }}
        >
          <option value="GET">GET /leads</option>
          <option value="POST">POST /leads</option>
        </select>
      </label>
      {method === 'POST' && (
        <label>
          {t('Subject', 'Temat')}
          <input
            value={input}
            maxLength={70}
            onChange={(e) => {
              seq.reset()
              set(e.target.value)
            }}
          />
        </label>
      )}
      <div className="ai-flow">
        {['UI', 'API', 'DB', 'API', 'UI'].map((node, i) => (
          <span className={seq.step > i ? 'ai-on' : ''} key={i}>
            <b>{node}</b>
            {i < 4 && <ArrowRight />}
          </span>
        ))}
      </div>
      <Run
        t={t}
        seq={seq}
        label={t('Send request', 'Wyślij zapytanie')}
        disabled={method === 'POST' && !input.trim()}
        onRun={send}
      />
      {seq.step === 5 && <pre role="status">{response}</pre>}
    </>
  )
}

function Records({ records, signal, pl }: LabProps) {
  const t = strings(pl)
  const [index, select] = useState(0)
  const { id, owner, task } = records[index]
  const tables = [
    ['leads', 'id', id, 'owner_id', owner],
    ['owners', 'id', owner, 'team', owner === 1 ? t('Sales', 'Sprzedaż') : t('Support', 'Wsparcie')],
    ['tasks', 'lead_id', id, 'type', task],
  ]
  const [focus, set] = useState(0)
  const info = [
    t(
      'A lead belongs to one owner and can have many tasks.',
      'Lead ma jednego opiekuna i może mieć wiele zadań.',
    ),
    t(
      'Match owners.id to leads.owner_id. Leads assigned to this team',
      'Połącz owners.id z leads.owner_id. Leady tego zespołu',
    ) +
      ' · ' +
      records.filter((r) => r.owner === owner).length,
    t(
      'Match tasks.lead_id to leads.id to see the follow-up action.',
      'Połącz tasks.lead_id z leads.id, by zobaczyć kolejną czynność.',
    ),
  ]
  return (
    <>
      <label>
        {t('Lead record', 'Rekord leada')}
        <select
          value={index}
          onChange={(e) => {
            select(+e.target.value)
            set(0)
            signal(1, 3)
          }}
        >
          {records.map((r, i) => (
            <option value={i} key={r.id}>
              #{r.id} · {r.subject}
            </option>
          ))}
        </select>
      </label>
      <div className="ai-tree">
        {tables.map(([label, prop, value, prop2, value2], i) => (
          <button
            key={label}
            aria-pressed={focus === i}
            onClick={() => {
              set(i)
              signal(i + 1, 3)
            }}
          >
            <b>{label}</b>
            <span>
              {prop} · {value}
            </span>
            <span>
              {prop2} · {value2}
            </span>
          </button>
        ))}
      </div>
      <p aria-live="polite">{info[focus]}</p>
      <p>
        {t(
          'Add leads with a POST request or the automation builder.',
          'Dodaj leady zapytaniem POST lub za pomocą automatyzacji.',
        )}
      </p>
    </>
  )
}

function Architecture({ pl, signal }: MissionProps) {
  const t = strings(pl)
  const [focus, set] = useState(0)
  const nodes = [
    [
      'Frontend',
      t(
        'Collect a message and show the result to the user.',
        'Pobierz wiadomość i pokaż wynik użytkownikowi.',
      ),
    ],
    [
      'Backend',
      t(
        'Validate fields, apply rules, assign an owner.',
        'Sprawdź dane, zastosuj reguły i przypisz opiekuna.',
      ),
    ],
    [
      t('Database', 'Baza danych'),
      t(
        'Store the lead and its task in a single transaction.',
        'Zapisz leada i zadanie w jednej transakcji.',
      ),
    ],
    [
      'API',
      t('Translate the record into an authenticated request.', 'Zamień rekord w uwierzytelnione żądanie.'),
    ],
    [
      t('External CRM', 'Zewnętrzny CRM'),
      t(
        'Update the customer profile without creating a duplicate.',
        'Zaktualizuj profil klienta bez tworzenia duplikatu.',
      ),
    ],
  ]
  return (
    <>
      <p>{t('Inspect each layer of this example system.', 'Zbadaj każdą warstwę przykładowego systemu.')}</p>
      <div className="ai-network">
        {nodes.map(([name], i) => (
          <button
            key={i}
            aria-pressed={focus === i}
            onClick={() => {
              set(i)
              signal(i + 1, 5)
            }}
          >
            {name}
            {[0, 3].includes(i) && <ArrowDown />}
          </button>
        ))}
      </div>
      <div className="ai-incoming" aria-live="polite">
        <b>{nodes[focus][0]}</b>
        <br />
        {nodes[focus][1]}
      </div>
    </>
  )
}

function Lab(props: MissionProps) {
  const t = strings(props.pl)
  const [active, select] = useState(0)
  const [records, save] = useState<Lead[]>([
    { id: 1, subject: 'BMW X5', owner: 1, task: 'call' },
    { id: 2, subject: 'Wallet QR', owner: 2, task: 'email' },
  ])
  const tools = [
    t('Automation Builder', 'Kreator automatyzacji'),
    t('API Playground', 'Testowanie API'),
    t('Database Visualizer', 'Wizualizacja bazy danych'),
    t('AI Classifier', 'Klasyfikator AI'),
    t('System Architecture', 'Architektura systemu'),
  ]
  const View = [Builder, Playground, Records, Terminal, Architecture][active]
  return (
    <>
      <h3>{t('Build a workflow', 'Zbuduj proces')}</h3>
      <label>
        {t('Experiment', 'Eksperyment')}
        <select
          value={active}
          onChange={(e) => {
            const n = +e.target.value
            select(n)
            props.signal(1, [2, 1, 3, 4, 5][n])
          }}
        >
          {tools.map((name, i) => (
            <option value={i} key={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {active !== 0 && (
        <button
          className="ai-shortcut"
          onClick={() => {
            select(0)
            props.signal(1, 2)
          }}
        >
          <Workflow /> {t('Mission · Build a workflow', 'Misja · Zbuduj proces')}
        </button>
      )}
      <View {...props} records={records} add={(lead) => save((rows) => [...rows, lead])} />
    </>
  )
}

export default function AI(props: MissionProps) {
  const View = props.id === 0 ? Terminal : props.id === 5 ? Command : Lab
  return (
    <div className="ai-mission stack">
      <View {...props} />
    </div>
  )
}
