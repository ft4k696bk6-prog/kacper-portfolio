import { useRef, useState } from 'react'
import { Bot, Check, ContactRound, FlaskConical, RotateCcw, WalletCards, Webhook } from 'lucide-react'
import './playground.css'

// The four branching simulations from the original Engineering preview.
// All example contacts, passes and jobs live only in this component.
const scenarios = [
  ['b-crm', 'B-CRM', ContactRound],
  ['cardevo', 'Cardevo', WalletCards],
  ['starcars', 'StarCars', Webhook],
  ['b-ai', 'B-AI', Bot],
] as const

const csvRows = [
  { id: 'A', name: 'Anna', phone: '+48 000 000 101' },
  { id: 'B', name: 'Jan', phone: '+48 000 000 102' },
  { id: 'A', name: 'Ewa', phone: '000 000 101' },
]
type Snapshot = { contacts: ReadonlyMap<string, string>; routing: number }
type Csv = {
  id: 'b-crm'
  stage: 'file' | 'committed' | 'lost' | 'retried' | 'rollback'
  before: Snapshot
  after: Snapshot
  outcomes: ('added' | 'skipped' | 'error' | 'cancelled')[]
}
type Lead = {
  id: 'b-crm'
  stage: 'lead' | 'ignored' | 'pool' | 'assigned' | 'offer' | 'contact'
  phone: string
  region: string
}
type Wallet = {
  id: 'cardevo'
  stage: 'pass' | 'scan' | 'stamped' | 'retry'
  keys: string[]
}
type WebhookState = {
  id: 'starcars'
  stage: 'ready' | 'test' | 'missing' | 'outage' | 'saved' | 'duplicate'
}
type Batch = {
  id: 'b-ai'
  stage: 'brief' | 'queued' | 'dedup' | 'pilot' | 'held' | 'approved' | 'done'
}
type State = Csv | Lead | Wallet | WebhookState | Batch
type Localize = (pl: string, en: string) => string
type Action = [label: string, next: State]
type View = {
  steps: string[]
  step: number
  title: string
  description: string
  fields: [string, string][]
  actions: Action[]
}

function start(id: string, assign = false): State {
  switch (id) {
    case 'cardevo': return { id, stage: 'pass', keys: [] }
    case 'starcars': return { id, stage: 'ready' }
    case 'b-ai': return { id, stage: 'brief' }
    default: {
      if (assign) return { id: 'b-crm', stage: 'lead', phone: '+48 000 000 101', region: 'PL-14' }
      const empty: Snapshot = { contacts: new Map(), routing: 0 }
      return { id: 'b-crm', stage: 'file', before: empty, after: empty, outcomes: [] }
    }
  }
}

function phoneKey(phone: string) {
  return phone.replace(/\D/g, '').slice(-9)
}

// One region, automatic routing enabled. Keep the results in file order.
function importCsv(state: Csv, fail = false): Csv {
  const before = state.after
  const contacts = new Map(before.contacts)
  let routing = before.routing
  const outcomes: Csv['outcomes'] = []
  const rows = csvRows.map(({ phone }, index) => ({ index, key: phoneKey(phone) }))
  rows.sort((a, b) => a.key.localeCompare(b.key) || a.index - b.index)
  for (const { index, key } of rows) {
    const row = csvRows[index]
    if (fail && row.id === 'B') {
      // A conflict on a different field discards all pending changes.
      return {
        id: 'b-crm', stage: 'rollback', before, after: before,
        outcomes: csvRows.map((_, i) => i === index ? 'error' : 'cancelled'),
      }
    }
    if (contacts.has(key)) {
      outcomes[index] = 'skipped'
      continue
    }
    contacts.set(key, row.name)
    routing++
    outcomes[index] = 'added'
  }
  return {
    id: 'b-crm', stage: state.stage === 'lost' ? 'retried' : 'committed',
    before, after: { contacts, routing }, outcomes,
  }
}

function csv(state: Csv, t: Localize): View {
  const { stage, before, after, outcomes } = state
  const firstName = after.contacts.get(phoneKey(csvRows[0].phone))
  const added = outcomes.filter(result => result === 'added').length
  const skipped = outcomes.filter(result => result === 'skipped').length
  const actions: Action[] = []
  if (stage === 'file') actions.push(
    [t('Importuj 3 wiersze', 'Import 3 rows'), importCsv(state)],
    [t('Wywołaj błąd w B', 'Trigger an error in B'), importCsv(state, true)],
  )
  if (stage === 'committed') actions.push(
    [t('Zerwij połączenie', 'Drop connection'), { ...state, stage: 'lost' }],
  )
  if (stage === 'lost') actions.push([t('Ponów import', 'Retry import'), importCsv(state)])
  const [step, title, description] = ({
    file: [
      0, t('Trzy wiersze, dwa numery', 'Three rows, two numbers'),
      t('Anna i Ewa mają te same ostatnie 9 cyfr telefonu. Sprawdź, co trafi do CRM przy włączonym przydziale regionalnym.', 'Anna and Ewa share the last nine phone digits. Try importing all three rows with regional routing enabled.'),
    ],
    committed: [
      1, t('Partia zatwierdzona', 'Batch committed'),
      t('CRM zachował pierwszy wpis dla A. Zerwij połączenie, zanim panel otrzyma wynik importu.', 'The CRM kept the first entry for A. Drop the connection before the dashboard receives the result.'),
    ],
    lost: [
      2, t('Odpowiedź zaginęła', 'Response lost'),
      t('Kontakty są już w CRM. Panel nie dostał potwierdzenia, więc ponowi całą partię.', 'The contacts are in the CRM. Without confirmation, the dashboard retries the entire batch.'),
    ],
    retried: [
      3, t(`${added} nowych, ${skipped} pominięte`, `${added} added, ${skipped} skipped`),
      t(`Panel potwierdził import. Pod numerem A nadal widnieje ${firstName}. Kolejka handlowców się nie przesunęła.`, `The dashboard confirmed the import. A still belongs to ${firstName}. The sales queue did not advance.`),
    ],
    rollback: [
      1, t('Wycofano całą partię', 'Batch rolled back'),
      t('W B powtórzyła się wartość innego unikalnego pola. CRM wycofał także wpis A i przywrócił licznik przydziałów.', 'Row B duplicated a different unique field. The CRM rolled back A as well and restored the routing counter.'),
    ],
  } as const)[stage]
  const change = (a: number, b: number) => stage === 'file' ? String(a) : a + ' → ' + b
  return {
    steps: ['CSV', t('Zapis', 'Write'), t('Odpowiedź', 'Response'), t('Powtórka', 'Retry')],
    step, title, description, actions,
    fields: [
      [t('Dodano / pominięto', 'Added / skipped'), stage === 'file' || stage === 'rollback' ? '—' : added + ' / ' + skipped],
      [t('Kontakty w CRM', 'CRM contacts'), change(before.contacts.size, after.contacts.size)],
      [t('Licznik przydziałów', 'Routing counter'), change(before.routing, after.routing)],
    ],
  }
}

function lead(state: Lead, t: Localize): View {
  const { stage } = state
  const [step, title, description] = ({
    lead: [
      0,
      t("Kto przejmie zgłoszenie?", "Who gets this lead?"),
      t("Zaimportuj kontakt L-042 lub zmień dane wejściowe. CRM porówna numer i czas zgłoszenia, zanim wybierze handlowca.", "Import contact L-042 or change the input. The CRM checks the phone number and timestamp before assigning a rep."),
    ],
    ignored: [
      1,
      t("Starszy wpis pominięty", "Older record skipped"),
      t("Ostatnie 9 cyfr pasuje do wpisu z 12:00. Zgłoszenie z 11:00 nie zmieni przypisanego handlowca.", "The last nine digits match a record from 12:00. The 11:00 entry cannot change the assigned rep."),
    ],
    pool: [
      1,
      t("Zgłoszenie we wspólnej puli", "Lead in the shared pool"),
      t("Brakuje regionu do automatycznego przydziału. Wybierz handlowca ręcznie.", "Automatic routing needs a region. Assign the lead to a rep manually."),
    ],
    assigned: [
      1,
      t("Handlowiec ma kontakt", "The rep has the lead"),
      t("CRM rozpoznał kontakt po ostatnich 9 cyfrach. Handlowiec może teraz przygotować wycenę w kalkulatorze.", "The CRM identified the contact by the last nine digits. The rep can now use the calculator to prepare a quote."),
    ],
    offer: [
      2,
      t("Oferta gotowa do sprawdzenia", "Quote ready for review"),
      t("Handlowiec użył kalkulatora. To on decyduje, kiedy skontaktować się z klientem.", "The rep used the calculator and decides when to contact the customer."),
    ],
    contact: [
      3,
      t("Handlowiec przekazał ofertę", "The rep shared the quote"),
      t("Koniec symulacji. Kontakt wymagał decyzji handlowca. Żadna wiadomość nie opuściła przeglądarki.", "Simulation complete. The rep chose when to make contact. No message left your browser."),
    ],
  } as const)[stage]

  function importLead(region: string, duplicate = false): Lead {
    const phone = phoneKey(state.phone)
    const existing = duplicate ? { phone: '000000101', time: '12:00' } : undefined
    const older = existing?.phone === phone && '11:00' < existing.time
    return { ...state, phone, region, stage: older ? 'ignored' : region ? 'assigned' : 'pool' }
  }

  const actions: Action[] = []
  if (stage === 'lead') actions.push(
    [t('Importuj kontakt', 'Import contact'), importLead(state.region)],
    [t('Bez regionu', 'No region'), importLead('')],
    [t('Starszy duplikat', 'Older duplicate'), importLead(state.region, true)],
  )
  if (stage === 'pool') actions.push([t('Przypisz do A', 'Assign to A'), { ...state, stage: 'assigned' }])
  if (stage === 'assigned') actions.push([t('Przygotuj wycenę', 'Prepare quote'), { ...state, stage: 'offer' }])
  if (stage === 'offer') actions.push([t('Przekaż ofertę', 'Share quote'), { ...state, stage: 'contact' }])
  return {
    steps: ['Lead', 'CRM', t('Oferta', 'Quote'), t('Kontakt', 'Contact')],
    step, title, description, actions,
    fields: [
      [t('Telefon', 'Phone'), state.phone],
      [t('Region', 'Region'), state.region || '—'],
      [t('Handlowiec', 'Sales rep'), stage === 'lead' || stage === 'pool' ? '—' : 'A'],
    ],
  }
}

function wallet(state: Wallet, t: Localize): View {
  const { stage, keys } = state
  const stamps = 3 + keys.length
  const reward = stamps === 10
  const [step, title, description] = ({
    pass: [
      0,
      t("Czy skan zmienia saldo?", "Does scanning change the balance?"),
      t("Na karcie C-17 są 3 pieczątki. Zeskanuj kod QR i sprawdź stan karty przed potwierdzeniem wizyty.", "Pass C-17 has 3 stamps. Scan the QR code and inspect the balance before confirming the visit."),
    ],
    scan: [
      1,
      t("Skan tylko odczytuje kartę", "The scan only reads the pass"),
      t("Saldo pozostaje bez zmian. Dopiero potwierdzenie wizyty przez obsługę dodaje pieczątkę.", "The balance stays the same. A staff member must confirm the visit to add a stamp."),
    ],
    stamped: [
      reward ? 3 : 2,
      reward
        ? t("Nagroda dostępna", "Reward unlocked")
        : t("Dodano pieczątkę", "Stamp added"),
      t("Spróbuj ponowić zapis z tym samym kluczem. Sprawdź, czy licznik wzrośnie drugi raz.", "Retry the write with the same key. Check whether the counter goes up twice."),
    ],
    retry: [
      reward ? 3 : 2,
      t("Powtórny zapis pominięty", "Duplicate write skipped"),
      t("Ten klucz już istnieje. Jedna wizyta daje jedną pieczątkę, nawet po ponowieniu żądania.", "This key already exists. One visit earns one stamp, even after a retry."),
    ],
  } as const)[stage]

  function confirm(key: string): Wallet {
    return keys.includes(key)
      ? { ...state, stage: 'retry' }
      : { ...state, stage: 'stamped', keys: [...keys, key] }
  }

  const actions: Action[] = []
  if (stage === 'scan') {
    actions.push([t('Potwierdź wizytę', 'Confirm visit'), confirm('V-' + (stamps + 1))])
  } else if (!reward) {
    actions.push([
      stage === 'pass' ? t('Skanuj QR', 'Scan QR') : t('Kolejny skan', 'Scan next visit'),
      { ...state, stage: 'scan' },
    ])
  }
  if (stage === 'stamped') actions.push([t('Ponów zapis', 'Retry write'), confirm(keys[keys.length - 1])])
  return {
    steps: [t('Karta', 'Pass'), t('Skan', 'Scan'), t('Zapis', 'Write'), t('Nagroda', 'Reward')],
    step, title, description, actions,
    fields: [
      [t('Pieczątki', 'Stamps'), stamps + ' / 10'],
      [t('Ostatni klucz', 'Last key'), keys.at(-1) ?? '—'],
      [t('Nagroda', 'Reward'), reward ? t('Dostępna', 'Available') : t('Zablokowana', 'Locked')],
    ],
  }
}

function webhook(state: WebhookState, t: Localize): View {
  const { stage } = state
  const saved = stage === 'saved' || stage === 'duplicate'
  const [step, title, description, http] = ({
    ready: [
      0,
      t("Jak CRM odpowie na webhook?", "How will the CRM handle a webhook?"),
      t("Wybierz wariant zgłoszenia z Google Ads. Porównaj odpowiedź HTTP z liczbą zapisanych kontaktów.", "Choose a Google Ads event. Compare the HTTP response with the number of records stored."),
      "—",
    ],
    test: [
      1,
      t("Test połączenia", "Connection test"),
      t("CRM potwierdza odbiór testu bez tworzenia kontaktu. Wyślij zwykłe zgłoszenie z tym samym ID.", "The CRM acknowledges a test without saving a contact. Try a regular submission with the same ID."),
      "200",
    ],
    missing: [
      1,
      t("Brak danych kontaktowych", "No contact details"),
      t("Żądanie nie przeszło walidacji. Uzupełnij dane przed kolejną próbą.", "Validation failed. Add contact details before retrying."),
      "400",
    ],
    outage: [
      2,
      t("Baza niedostępna", "Database unavailable"),
      t("CRM nie potwierdził zapisu. Po przywróceniu bazy można ponowić żądanie z tym samym ID.", "The CRM could not confirm the write. Retry with the same ID once the database recovers."),
      "503",
    ],
    saved: [
      3,
      t("Zapisano jeden kontakt", "One contact saved"),
      t("Sprawdź, co się stanie, gdy Google Ads dostarczy identyczne zdarzenie po raz drugi.", "See what happens when Google Ads delivers the same event twice."),
      "200",
    ],
    duplicate: [
      3,
      t("Zdarzenie już obsłużone", "Event already processed"),
      t("To ID jest już w bazie. CRM potwierdza odbiór, a liczba kontaktów pozostaje bez zmian.", "This ID is already in the database. The CRM acknowledges receipt and the contact count stays the same."),
      "200",
    ],
  } as const)[stage]
  const actions: Action[] = []
  const submit = stage === 'missing' ? t('Uzupełnij i ponów', 'Add details and retry')
    : stage === 'outage' ? t('Przywróć bazę i ponów', 'Restore and retry')
    : saved ? t('Powtórz to samo ID', 'Replay same ID')
    : t('Wyślij lead', 'Submit lead')
  if (stage !== 'duplicate') actions.push([submit, { ...state, stage: saved ? 'duplicate' : 'saved' }])
  if (stage === 'ready') actions.push(
    ['Test', { ...state, stage: 'test' }],
    [t('Bez kontaktu', 'No contact'), { ...state, stage: 'missing' }],
    [t('Awaria bazy', 'DB failure'), { ...state, stage: 'outage' }],
  )
  return {
    steps: ['Google Ads', t('Walidacja', 'Validation'), t('Baza', 'Database'), 'CRM'],
    step, title, description, actions,
    fields: [['ID', 'A-15'], ['HTTP', http], [t('Rekordy', 'Records'), saved ? '1' : '0']],
  }
}

function batch(state: Batch, t: Localize): View {
  const { stage } = state
  const [step, title, description, status, count] = ({
    brief: [
      0,
      t("Kto uruchamia całą serię?", "Who starts the full batch?"),
      t("Zleć agentowi Studio trzy grafiki. Zobacz, w którym momencie system czeka na decyzję człowieka.", "Ask the Studio agent for three images. See when the system waits for a human decision."),
      "—",
      0,
    ],
    queued: [
      1,
      t("Zadanie w kolejce", "Job queued"),
      t("Czat pozostaje dostępny. Uruchom zadanie lub powtórz identyczne żądanie w tym samym czacie.", "Chat stays available. Run the job or repeat the exact request in the same chat."),
      "queued",
      0,
    ],
    dedup: [
      1,
      t("Jedno zadanie w kolejce", "One queued job"),
      t("Identyczne żądanie w ciągu 90 sekund zwraca poprzedni identyfikator zadania.", "The same request within 90 seconds returns the existing job ID."),
      "queued",
      0,
    ],
    pilot: [
      2,
      t("Próbka czeka na ocenę", "Sample awaiting review"),
      t("Agent przygotował tylko pierwszą grafikę. Sprawdź ją i zdecyduj, czy kontynuować serię.", "The agent prepared the first image only. Review it and decide whether to continue."),
      "awaiting_approval",
      1,
    ],
    held: [
      2,
      t("Seria wstrzymana", "Batch on hold"),
      t("Bez zgody właściciela kolejka nie uruchomi pozostałych zadań. Możesz wrócić do oceny.", "The remaining work waits for owner approval. You can return to the review."),
      "awaiting_approval",
      1,
    ],
    approved: [
      3,
      t("Zgoda zapisana", "Approval recorded"),
      t("To samo zadanie wraca do kolejki na drugi etap. Gotowa próbka zostaje zachowana.", "The same job returns to the queue for its second stage. The first image is retained."),
      "queued",
      1,
    ],
    done: [
      3,
      t("Seria gotowa", "Batch complete"),
      t("Po zatwierdzeniu doszły dwie grafiki. Symulacja nie wywołała modelu ani nie opublikowała materiałów.", "Approval unlocked two more images. This simulation never called a model or published content."),
      "completed",
      3,
    ],
  } as const)[stage]
  const actions: Action[] = []
  function offer(label: string, next: Batch['stage']) {
    actions.push([label, { ...state, stage: next }])
  }
  if (stage === 'brief') offer(t('Zleć serię', 'Queue batch'), 'queued')
  if (stage === 'queued' || stage === 'dedup') offer(t('Uruchom zadanie', 'Run job'), 'pilot')
  if (stage === 'queued') offer(t('Powtórz żądanie', 'Repeat request'), 'dedup')
  if (stage === 'pilot') {
    offer(t('Zatwierdź próbkę', 'Approve sample'), 'approved')
    offer(t('Wstrzymaj', 'Hold'), 'held')
  }
  if (stage === 'held') offer(t('Oceń próbkę', 'Review sample'), 'pilot')
  if (stage === 'approved') offer(t('Dokończ serię', 'Finish batch'), 'done')
  return {
    steps: ['Brief', t('Kolejka', 'Queue'), t('Ocena', 'Review'), t('Seria', 'Batch')],
    step, title, description, actions,
    fields: [
      [t('Zadanie', 'Job'), stage === 'brief' ? '—' : 'J-08'],
      [t('Stan', 'Status'), status],
      [t('Grafiki', 'Images'), count + ' / 3'],
    ],
  }
}

function present(state: State, t: Localize) {
  switch (state.id) {
    case 'b-crm': return 'outcomes' in state ? csv(state, t) : lead(state, t)
    case 'cardevo': return wallet(state, t)
    case 'starcars': return webhook(state, t)
    case 'b-ai': return batch(state, t)
  }
}

export default function Playground({ en, initial = 'b-crm' }: { en: boolean; initial?: string }) {
  const [state, setState] = useState(() => start(initial))
  const firstAction = useRef<HTMLButtonElement>(null)
  const t: Localize = (pl, english) => en ? english : pl
  const { title, description, steps, step, actions, fields } = present(state, t)
  const assigning = state.id === 'b-crm' && 'phone' in state
  const reset = start(state.id, assigning)
  const finished = actions.length === 0
  if (finished) actions.push([t('Spróbuj ponownie', 'Try again'), reset])

  function advance(next: State) {
    setState(next)
    firstAction.current?.focus({ preventScroll: true })
  }

  return (
    <div className="eng-playground">
      <div className="play-header">
        <div className="play-tabs" role="group" aria-label={t('Wybierz symulację', 'Choose a simulation')}>
          {scenarios.map(([id, name, Icon]) => (
            <button type="button" key={id} aria-pressed={id === state.id}
              onClick={() => { if (id !== state.id) setState(start(id)) }}>
              <Icon size={17} aria-hidden />{name}
            </button>
          ))}
        </div>
        <span className="play-notice">
          <FlaskConical size={15} aria-hidden />
          {t('Symulacja lokalna · dane testowe', 'Local simulation · test data')}
        </span>
      </div>
      <div className="play-body">
        {state.id === 'b-crm' && (
          <div className="play-crm-switch" role="group" aria-label={t('Scenariusz B-CRM', 'B-CRM scenario')}>
            <button type="button" aria-pressed={!assigning} onClick={() => assigning && setState(start('b-crm'))}>
              {t('Import CSV', 'CSV import')}
            </button>
            <button type="button" aria-pressed={assigning} onClick={() => !assigning && setState(start('b-crm', true))}>
              {t('Przydział leadów', 'Lead routing')}
            </button>
          </div>
        )}
        <ol className="play-track" aria-label={t('Etapy procesu', 'Process stages')}>
          {steps.map((label, index) => (
            <li key={label} aria-current={index === step ? 'step' : undefined} data-reached={index <= step}>
              <span aria-hidden>{index < step ? <Check size={14} /> : index + 1}</span>{label}
            </li>
          ))}
        </ol>
        <div className="play-details" role="status" aria-atomic="true">
          <div className="play-copy">
            <h3>{title}</h3>
            <p>{description}</p>
            {'outcomes' in state && (
              <ol className="play-csv" aria-label={t('Wiersze pliku CSV', 'CSV rows')}>
                {csvRows.map(({ id, name, phone }, index) => {
                  const outcome = state.outcomes[index]
                  return <li key={index} data-result={outcome}>
                    <b>{id}</b><span>{name}</span><code>{phone}</code>
                    <span>{outcome && ({
                      added: t('Dodano', 'Added'), skipped: t('Pominięto', 'Skipped'),
                      error: t('Błąd', 'Error'), cancelled: t('Wycofano', 'Rolled back'),
                    })[outcome]}</span>
                  </li>
                })}
              </ol>
            )}
          </div>
          <dl className="play-fields">
            {fields.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
          </dl>
        </div>
        <div className="play-actions">
          {actions.map(([label, next], index) => (
            <button ref={index === 0 ? firstAction : undefined} key={index} type="button" onClick={() => advance(next)}>
              {finished && <RotateCcw size={15} aria-hidden />}
              {label}
            </button>
          ))}
          {!finished && state.stage !== reset.stage && (
            <button type="button" className="play-reset" onClick={() => advance(reset)}>
              <RotateCcw size={15} aria-hidden />{t('Od początku', 'Reset')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
