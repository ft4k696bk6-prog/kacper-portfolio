import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  Check,
  CodeXml,
  Database,
  Plus,
  X,
  RotateCcw,
  Workflow,
  TriangleAlert,
  Bug,
  ChevronDown,
  Play,
} from 'lucide-react'
import {
  sections,
  exercises,
  inputs,
  runExample,
  newSystem,
  handle,
  endpoints,
  codes,
  schemas,
  parentOf,
  childOf,
  blank,
  save,
  select,
  tableLabels,
  duplicateTrial,
  retryTrial,
  perfTrial,
  heavy,
  type Section,
  type CodeInput,
  type System,
  type Table,
  type Row,
  type Request,
  type Status,
} from './lab.ts'
import crmSrc from '../ops/engine.ts?raw'
import walletSrc from '../card/economy.ts?raw'
import carSrc from '../star/cost.ts?raw'
import solarSrc from '../grid/engine.ts?raw'
import aiSrc from '../orch/engine.ts?raw'
import './lab.css'

export type LabFrame = {
  items: { id: string; title: string; detail: string }[]
  active: string
  edges: [string, string][]
  packet: string[]
  serial: number
  onPick: (id: string) => void
}
type LabProps = {
  mode: 'code' | 'api' | 'database' | 'debug'
  en: boolean
  close: () => void
  onFrame: (frame: LabFrame) => void
  initialCode?: Section
}
type Controls = Pick<LabProps, 'onFrame' | 'en' | 'initialCode'>
type Translate = (pl: string, eng: string) => string
const tr =
  (en: boolean): Translate =>
  (pl, eng) =>
    en ? eng : pl
type Pair = [string, string]
const line = (items: LabFrame['items']): Pair[] => items.slice(1).map(({ id }, i) => [items[i].id, id])
function useFrame({ onPick, ...frame }: LabFrame, onFrame: Controls['onFrame']) {
  const click = useRef(onPick),
    notify = useRef(onFrame)
  click.current = onPick
  notify.current = onFrame
  const key = JSON.stringify(frame)
  const lastRun = useRef(0)
  useEffect(() => {
    // Inspecting a terminal does not submit its last request a second time.
    const packet = lastRun.current === frame.serial ? [] : frame.packet
    lastRun.current = frame.serial
    notify.current({ ...frame, packet, onPick: (id) => click.current(id) })
  }, [key])
}
function Choice({
  label,
  values,
  value,
  set,
  compact = false,
}: {
  label: string
  values: Pair[]
  value: string
  set: (k: string) => void
  compact?: boolean
}) {
  return (
    <label className="ml-label">
      {!compact && label}
      <span className="ml-select">
        <select aria-label={label} value={value} onChange={(e) => set(e.target.value)}>
          {values.map(([id, text]) => (
            <option key={id} value={id}>
              {text}
            </option>
          ))}
        </select>
        <ChevronDown size={16} />
      </span>
    </label>
  )
}
function Switch({
  label,
  checked,
  toggle,
}: {
  label: string
  checked: boolean
  toggle: (v: boolean) => void
}) {
  return (
    <button type="button" className="ml-switch" aria-pressed={checked} onClick={() => toggle(!checked)}>
      <span>{label}</span>
      <i />
    </button>
  )
}
function Tabs({
  labels,
  current,
  choose,
}: {
  labels: string[]
  current: number
  choose: (index: number) => void
}) {
  return (
    <div className="ml-tabs">
      {labels.map((label, i) => (
        <button type="button" key={i} aria-pressed={i === current} onClick={() => choose(i)}>
          {label}
        </button>
      ))}
    </div>
  )
}
function Range({
  label,
  value,
  min,
  max,
  step = 1,
  set,
  unit = '',
  display,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  set: (v: number) => void
  unit?: string
  display?: string
}) {
  return (
    <label className="ml-range">
      <span>
        {label}
        <b>
          {display || value}
          {unit}
        </b>
      </span>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(e.target.valueAsNumber)}
      />
    </label>
  )
}
function Json({ data }: { data: unknown }) {
  return <pre>{JSON.stringify(data, null, 2)}</pre>
}
function Flag({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <div className="ml-flag" role="status" data-ok={ok}>
      {ok ? <Check /> : <TriangleAlert />}
      <strong>{children}</strong>
    </div>
  )
}
function Tool({ children, footer, page }: { children: ReactNode; footer: ReactNode; page: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = 0
  }, [page])
  return (
    <>
      <div className="ml-scroll" ref={ref}>
        {children}
      </div>
      <div className="ml-foot">{footer}</div>
    </>
  )
}
function Back({ en, act }: { en: boolean; act: () => void }) {
  return (
    <button className="ml-secondary" onClick={act} aria-label={en ? 'Back' : 'Wróć'}>
      <ArrowLeft />
    </button>
  )
}

const cut = (text: string, from: string, to: string) => {
  const begin = text.indexOf(from),
    end = text.indexOf(to, begin + from.length)
  return begin >= 0 && end > begin ? text.slice(begin, end).trimEnd() : ''
}
const snippets: Record<Section, string> = {
  crm: cut(crmSrc, 'export function classify', 'function clock'),
  wallet: cut(walletSrc, '      const k = person.segment', '      person.visits++'),
  car: cut(carSrc, 'function lines(', '\nexport function total('),
  solar: cut(solarSrc, 'function output(', '\ntype Cycle'),
  ai: cut(aiSrc, 'function match(', 'export const terminal'),
  dedup: cut(aiSrc, "    case 'receive':", "    case 'classify':"),
}
// Render only React text nodes. The token colors never change the displayed source.
function Source({ source }: { source: string }) {
  const tokens = source.split(
    /(\/\/[^\n]*|'[^'\n]*'|\b(?:export|const|let|function|return|if|for|of|break|case|type|while|else|boolean|string|number)\b|\b\d+(?:\.\d+)?\b)/gu,
  )
  return (
    <pre className="ml-code">
      <code>
        {tokens.map((s, i) =>
          i % 2 ? (
            <span
              key={i}
              className={
                s.startsWith('//')
                  ? 'ml-comment'
                  : s.startsWith("'")
                    ? 'ml-str'
                    : /^\d/.test(s)
                      ? 'ml-num'
                      : 'ml-kw'
              }
            >
              {s}
            </span>
          ) : (
            s
          ),
        )}
      </code>
    </pre>
  )
}
function Code({ en, onFrame, initialCode = 'crm' }: Controls) {
  const t = tr(en)
  const [k, pick] = useState<Section>(() => (sections.includes(initialCode) ? initialCode : 'crm'))
  const [v, set] = useState<CodeInput>(() => inputs(k, en))
  const [page, show] = useState(0),
    [serial, inc] = useState(0)
  const [out, result] = useState<ReturnType<typeof runExample>>()
  const e = exercises[k]
  const [wide] = useState(() => matchMedia('(min-width:1000px) and (min-height:730px)').matches)
  const info = {
    crm: t(
      'Rozpoznaj temat zapytania. Wynik opiera się na liczbie dopasowanych reguł. Remis wygrywa pierwsza kategoria.',
      'Detect intent by counting matched rules. The first category wins a tie.',
    ),
    wallet: t(
      'Sprawdź marżę za 14 dni. Te same losowania dla 100 gości pozwalają porównać progi nagrody.',
      'Estimate 14-day margin. The same draws for 100 visitors let you compare reward thresholds.',
    ),
    car: t(
      'Przelicz koszt auta z USA z rezerwą. Każda pozycja jest zaokrąglana do groszy. Stawki z gry.',
      'Price a US import with a reserve. Round each line to 0.01 PLN using the game’s rates.',
    ),
    solar: t(
      'Porównaj moc modułów w różnych warunkach. Zacienienie liczy się osobno dla każdego pola.',
      'Compare panel output under different conditions. Shading is per roof slot.',
    ),
    ai: t(
      'Skieruj zapytanie do marki. Kilka dopasowań lub brak rozpoznania oznacza decyzję człowieka.',
      'Route a message to a brand. Multiple or missing matches require review.',
    ),
    dedup: t(
      'Ten sam event trafia do kolejki dwa razy. Filtr pomija powtórzenie przy odbiorze.',
      'One event enters the queue twice. The filter skips replays on arrival.',
    ),
  }[k]
  const patch = (p: Partial<CodeInput>) => {
    set({ ...v, ...p })
    result(undefined)
  }
  function choose(id: Section) {
    pick(id)
    set(inputs(id, en))
    show(0)
    result(undefined)
  }
  function run() {
    result(runExample(k, v))
    show(2)
    inc((i) => i + 1)
  }
  const items = [
    { id: 'input', title: t('Wejście', 'Input'), detail: e.project },
    { id: 'fn', title: e.name + '()', detail: 'TypeScript' },
    { id: 'output', title: t('Wynik', 'Result'), detail: out?.short || '—' },
  ]
  useFrame(
    {
      items,
      active: items[page].id,
      edges: line(items),
      packet: out ? items.map((a) => a.id) : [],
      serial,
      onPick: (id) => show(items.findIndex((i) => i.id === id)),
    },
    onFrame,
  )
  return (
    <Tool
      page={k + page + serial}
      footer={
        <>
          {page !== 0 && <Back en={en} act={() => show(0)} />}
          <button
            type="button"
            className="ml-main"
            disabled={['crm', 'ai'].includes(k) && !v.text.trim()}
            onClick={page === 2 && out ? () => show(0) : run}
          >
            {page === 2 && out ? t('Zmień dane', 'Edit input') : t('Uruchom kod', 'Run example')}
            {page === 2 && out ? <ArrowRight /> : <Play />}
          </button>
        </>
      }
    >
      <Choice
        label={t('Przykład', 'Example')}
        compact
        values={sections.map((i) => [i, exercises[i].project + '  ·  ' + exercises[i].label])}
        value={k}
        set={(id) => choose(id as Section)}
      />
      <Tabs
        labels={[t('Dane', 'Input'), t('Kod', 'Source'), t('Wynik', 'Result')]}
        current={page}
        choose={show}
      />
      {page === 0 && (
        <>
          {k === 'crm' || k === 'ai' ? (
            <textarea
              rows={2}
              maxLength={240}
              value={v.text}
              aria-label={t('Fikcyjne zapytanie', 'Sample request')}
              onChange={(e) => patch({ text: e.target.value })}
            />
          ) : k === 'dedup' ? (
            <>
              <pre>DEMO-13 → DEMO-13</pre>
              <Switch
                label={t('Filtr duplikatów', 'Deduplicate on arrival')}
                checked={v.check}
                toggle={(check) => patch({ check })}
              />
            </>
          ) : (
            <>
              {k === 'solar' && (
                <Choice
                  compact
                  label={t('Pogoda', 'Weather')}
                  value={v.weather}
                  values={[
                    ['sun', t('Słońce', 'Sun')],
                    ['overcast', t('Zachmurzenie', 'Overcast')],
                    ['rain', t('Deszcz', 'Rain')],
                    ['winter', t('Zima', 'Winter')],
                  ]}
                  set={(weather) => patch({ weather: weather as CodeInput['weather'] })}
                />
              )}
              <Range
                label={
                  k === 'car'
                    ? t('Cena zakupu', 'Price')
                    : k === 'solar'
                      ? t('Godzina', 'Hour')
                      : t('Pieczątki', 'Stamps')
                }
                value={v.a}
                min={k === 'car' ? 5000 : k === 'solar' ? 0 : 2}
                max={k === 'car' ? 45000 : k === 'solar' ? 23 : 12}
                step={k === 'car' ? 500 : 1}
                set={(a) => patch({ a })}
                unit={k === 'car' ? ' USD' : k === 'solar' ? ':00' : ''}
              />
              <Range
                label={
                  k === 'car'
                    ? t('Kurs USD', 'USD rate')
                    : k === 'solar'
                      ? t('Moduły', 'Modules')
                      : t('Cena kawy', 'Coffee price')
                }
                value={v.b}
                min={k === 'car' ? 2 : k === 'solar' ? 1 : 8}
                max={k === 'car' ? 6 : k === 'solar' ? 18 : 30}
                step={k === 'car' ? 0.01 : 1}
                set={(b) => patch({ b })}
                unit={k === 'solar' ? '' : ' PLN'}
              />
            </>
          )}
          <p>{info}</p>
          <small>{t('Kod gry · dane fikcyjne', 'Game code · synthetic data')}</small>
          {wide && (
            <details open>
              <summary>TypeScript · src/{e.file}.ts</summary>
              <Source source={snippets[k]} />
            </details>
          )}
        </>
      )}
      {page === 1 && (
        <>
          <small>TypeScript · src/{e.file}.ts</small>
          <p>{info}</p>
          <Source source={snippets[k]} />
          <p>
            {t(
              'Fragment silnika BERNECKI WORLD. Uruchamiasz lokalną funkcję z tego pliku. Kod aplikacji komercyjnej nie jest tu publicznie udostępniany.',
              'Excerpt from the BERNECKI WORLD engine. You run a local function from this file. No commercial source is disclosed.',
            )}
          </p>
        </>
      )}
      {page === 2 &&
        (out ? (
          <>
            <Flag ok>{out.short}</Flag>
            <div className="ml-trace">
              {out.trace.map((p, i) => (
                <span key={i}>{p}</span>
              ))}
            </div>
            <Json data={out.output} />
            <details>
              <summary>{t('Parametry wywołania', 'Invocation parameters')}</summary>
              <Json data={out.input} />
            </details>
          </>
        ) : (
          <p>{t('Uruchom kod dla wybranych danych.', 'Run the selected input to see output.')}</p>
        ))}
    </Tool>
  )
}

const explain = (status: Status, t: Translate) =>
  ({
    200: t('Operacja wykonana.', 'Operation complete.'),
    201: t('Wstawiono rekord.', 'Record inserted.'),
    202: t(
      'Zdarzenie przyjęte. Kolejna próba z tym ID zwróci replay.',
      'Event accepted. Another call with the same ID returns a replay.',
    ),
    400: t('Uzupełnij pustą wartość.', 'Fill in the missing value.'),
    401: t('Włącz autoryzację demonstracyjną.', 'Enable simulated authorization.'),
    404: t('Wybierz istniejący rekord.', 'Choose an existing row.'),
    409: t(
      'Ta nazwa już istnieje pod tym samym kluczem obcym.',
      'That name exists under the same foreign key.',
    ),
    412: t('Wersja zmieniona. Ponownie wybierz rekord.', 'Revision changed. Select the row again.'),
    422: t(
      'Brak powiązania. Wybierz istniejący rekord nadrzędny.',
      'Missing relation. Choose a valid parent row.',
    ),
    423: t(
      'Otwarty rekord wymaga otwartego rodzica. Zamknij najpierw powiązane dane.',
      'An open row needs an open parent. Close dependent rows first.',
    ),
    429: t(
      'Limit czterech wywołań. Otwórz kolejne okno testu.',
      'Four requests per interval. Advance to the next window.',
    ),
    507: t(
      'Limit danych demo. Edytuj istniejący rekord lub zresetuj laboratorium.',
      'Demo storage full. Edit a row or reset the lab.',
    ),
  })[status]

type Shared = Controls & { s: System; update: (s: System) => void }
function Api({ en, onFrame, s, update }: Shared) {
  const t = tr(en)
  const defaultRequest = (method: number, auth = true): Request => ({
    method,
    id: method === 3 ? 'card-1' : 'lead-1',
    body: [
      'Lead ' + (s.db.lead.length + 1),
      '',
      'Lead ' + (s.db.lead.length + 1),
      'VIP ' + s.db.card[0].rev,
      'evt-101',
    ][method],
    auth,
    parent: 'customer-1',
  })
  const [wide] = useState(() => matchMedia('(min-width:1000px) and (min-height:730px)').matches)
  const [r, request] = useState<Request>(() => defaultRequest(0))
  const [page, show] = useState(0),
    [serial, inc] = useState(0),
    [focus, point] = useState('ui')
  const [sent, mark] = useState(false)
  const last = s.log[0]
  const data = sent && last
  const patch = (p: Partial<Request>) => {
    request({ ...r, ...p })
    mark(false)
    point('ui')
  }
  const send = () => {
    const next = handle(s, r)
    update(next)
    mark(true)
    show(1)
    point(next.log[0].via.at(-1)!)
    inc((x) => x + 1)
  }
  function pick(i: number) {
    show(i)
    if (i === 0) point('ui')
  }
  const items = [
    { id: 'ui', title: t('Klient', 'Client'), detail: endpoints[r.method].split(' ')[0] },
    { id: 'api', title: 'API', detail: data ? 'HTTP ' + data.status : 'Auth' },
    { id: 'logic', title: 'Backend', detail: t('Reguły', 'Rules') },
    {
      id: 'db',
      title: 'DB',
      detail:
        r.method === 4
          ? s.events.length + ' events'
          : r.method === 3
            ? s.db.card.length + ' cards'
            : s.db.lead.length + ' leads',
    },
  ]
  const outbound = data ? data.via : []
  useFrame(
    {
      items,
      active: focus,
      edges: line(items),
      packet: [...outbound, ...outbound.slice(0, -1).reverse()],
      serial,
      onPick: (id) => {
        point(id)
        show(id === 'ui' ? 0 : id === 'db' ? 2 : 1)
      },
    },
    onFrame,
  )
  const limited = s.clock >= 4
  return (
    <Tool
      page={page + '-' + serial + '-' + r.method}
      footer={
        <>
          {page !== 0 && <Back en={en} act={() => pick(0)} />}
          <button
            type="button"
            className="ml-main"
            onClick={
              limited && last?.status === 429
                ? () => {
                    update({ ...s, clock: 0 })
                    mark(false)
                    pick(0)
                  }
                : page === 1 && data && data.status >= 400
                  ? () => pick(0)
                  : send
            }
          >
            {limited && last?.status === 429
              ? t('Nowe okno limitu', 'Next rate window')
              : page === 1 && data && data.status >= 400
                ? t('Popraw żądanie', 'Edit request')
                : t('Wyślij lokalnie', 'Send locally')}
            <ArrowRight />
          </button>
        </>
      }
    >
      <Tabs
        labels={[t('Żądanie', 'Request'), t('Odpowiedź', 'Response'), t('Dziennik', 'Log')]}
        current={page}
        choose={pick}
      />
      {page === 0 && (
        <>
          <Choice
            label="Endpoint"
            compact
            value={String(r.method)}
            values={endpoints.map((label, i) => ['' + i, label])}
            set={(method) => patch(defaultRequest(+method, r.auth))}
          />
          <div className="ml-pair">
            {r.method === 0 && (
              <Choice
                compact
                label="customer_id"
                value={r.parent}
                values={[...s.db.customer.map(({ id }): Pair => [id, id]), ['missing', 'missing']]}
                set={(parent) => patch({ parent })}
              />
            )}
            {r.method > 0 && r.method < 4 && (
              <Choice
                compact
                label="ID"
                value={r.id}
                values={[
                  ...s.db[r.method === 3 ? 'card' : 'lead'].map(({ id }): Pair => [id, id]),
                  ['missing', 'missing'],
                ]}
                set={(id) => patch({ id })}
              />
            )}
            {r.method !== 1 && (
              <input
                aria-label={r.method === 4 ? 'event_id' : 'name'}
                autoComplete="off"
                maxLength={40}
                placeholder={r.method === 4 ? 'event_id' : 'name'}
                value={r.body}
                onChange={(e) => patch({ body: e.target.value })}
              />
            )}
          </div>
          <Switch
            label={t('Autoryzacja', 'Authorization') + ' · ' + Math.min(s.clock, 4) + '/4'}
            checked={r.auth}
            toggle={(auth) => patch({ auth })}
          />
          <details open={wide}>
            <summary>{t('Podgląd żądania', 'Request preview')}</summary>
            <Json data={handle(s, r).log[0].request} />
            <p>
              {t(
                'Limit wynosi 4 wywołania na okno testu, także błędne. Laboratorium bazy danych korzysta z tych samych fikcyjnych rekordów do odświeżenia strony.',
                'Four calls per test window, including errors. Database Lab shares these synthetic rows until page reload.',
              )}
            </p>
          </details>
        </>
      )}
      {page === 1 &&
        (data ? (
          <>
            <Flag ok={data.status < 400}>
              HTTP {data.status} · {codes[data.status]}
            </Flag>
            <p>{explain(data.status, t)}</p>
            <Json data={data.result} />
            <details>
              <summary>{t('Ślad żądania', 'Request trace')}</summary>
              <p>{data.via.join(' → ')}</p>
              <Json data={data.request} />
            </details>
          </>
        ) : (
          <p>{t('Wyślij żądanie, aby zobaczyć JSON.', 'Send a request to see JSON.')}</p>
        ))}
      {page === 2 && (
        <>
          <small>{t('12 ostatnich wywołań', 'Last 12 calls')}</small>
          {s.log.map((job, i) => (
            <details key={serial + '-' + i}>
              <summary>
                <b className={job.status < 400 ? 'ml-ok' : 'ml-error'}>{job.status}</b>{' '}
                {String((job.request as { route: string }).route)}
              </summary>
              <Json data={job} />
            </details>
          ))}
          {!s.log.length && <p>{t('Brak wywołań.', 'No requests yet.')}</p>}
          <details>
            <summary>{t('Stan bazy', 'Storage snapshot')}</summary>
            <Json data={{ lead: s.db.lead, card: s.db.card, webhook: s.events }} />
          </details>
        </>
      )}
    </Tool>
  )
}
function Db({ s, update, onFrame, en }: Shared) {
  const t = tr(en)
  const [table, view] = useState<Table>('lead'),
    [page, show] = useState(0)
  const [selected, focus] = useState('lead-1'),
    [edit, draft] = useState<Row>(blank()),
    [q, search] = useState(''),
    [via, relate] = useState('')
  const [issue, warn] = useState<Status>(),
    [serial, inc] = useState(0),
    [path, trace] = useState<string[]>([]),
    [confirm, ask] = useState(false)
  const [inside, drill] = useState(false)
  const [filterBy, filter] = useState({ text: '', parent: '' })
  const db = s.db
  const chain = schemas.find((a) => a.some((b) => b === table))!
  const parent = parentOf(table),
    child = childOf(table)
  const rows = select(db, table, q, via)
  const activeRow = db[table].find((a) => a.id === selected)
  const src = parent ? db[parent].find((r) => r.id === activeRow?.parent) : undefined
  const dst = child ? db[child].filter((r) => r.parent === activeRow?.id) : []
  const title = (i: Table) => tableLabels[i][+en]
  const record = (i: Row) => ({ id: i.id, title: i.id, detail: i.name.slice(0, 16) })
  const frameRows = (
    activeRow && rows.includes(activeRow) ? [activeRow, ...rows.filter((a) => a.id !== activeRow.id)] : rows
  ).slice(0, 4)
  const unit = (name: string) => (issue && issue >= 400 ? codes[issue].split('_')[0] + ' · ' + issue : name)
  const unitIfActive = (t: Table, x: string) => (t === table ? unit(x) : x)
  const items = inside
    ? [
        { id: table, title: title(table), detail: unit('SELECT · ' + rows.length) },
        ...frameRows.map(record),
        ...(src ? [record(src)] : []),
      ]
    : chain.map((a) => ({
        id: a,
        title: title(a),
        detail: unitIfActive(a, db[a].length + t(' wierszy', ' rows')),
      }))
  function activate(which: Table, row?: Row, inspect = false) {
    const id = row?.id || db[which][0]?.id || ''
    view(which)
    focus(id)
    show(0)
    search('')
    relate('')
    warn(undefined)
    trace([])
    ask(false)
    drill(inspect)
  }
  function change(i: number) {
    show(i)
    trace([])
    warn(undefined)
    ask(false)
    if (i === 2) filter({ text: q, parent: via })
    if (i === 0 && page === 2) {
      search(filterBy.text)
      relate(filterBy.parent)
    }
    if (i === 1) draft(activeRow || blank(parent ? db[parent][0].id : ''))
  }
  function follow(t: Table, r: Row) {
    activate(t, r)
    trace([table, t])
    inc((i) => i + 1)
  }
  function run() {
    if (page === 1) {
      const res = save(db, table, edit)
      warn(res.code)
      inc((i) => i + 1)
      if (res.row) {
        update({ ...s, db: res.db })
        activate(table, res.row, true)
        warn(res.code)
        trace([table, res.row.id])
      } else trace([table])
    } else if (page === 2) {
      drill(true)
      focus(rows[0]?.id || '')
      trace(rows.length ? [table, rows[0].id] : [table])
      inc((i) => i + 1)
      show(0)
    } else if (!inside) {
      drill(true)
      const id = rows.find((a) => a.id === selected)?.id || rows[0]?.id
      focus(id || '')
      inc((i) => i + 1)
      trace(id ? [table, id] : [table])
    } else {
      change(1)
    }
  }
  useFrame(
    {
      items,
      active: inside && frameRows.some((r) => r.id === selected) ? selected : table,
      packet: path,
      serial,
      edges: inside
        ? [
            ...frameRows.map((r): Pair => [table, r.id]),
            ...(src && activeRow && frameRows.includes(activeRow) ? [[src.id, activeRow.id] as Pair] : []),
          ]
        : line(items),
      onPick: (id) => {
        if (inside) {
          if (id === table) activate(table)
          else if (parent && src?.id === id) follow(parent, src)
          else {
            focus(id)
            show(0)
            trace([])
            warn(undefined)
          }
        } else if (chain.some((k) => k === id)) activate(id as Table, undefined, true)
      },
    },
    onFrame,
  )
  const empty = page === 0 && inside && !rows.length
  return (
    <Tool
      page={table + '-' + page + serial + inside}
      footer={
        <>
          {(page !== 0 || inside) && <Back en={en} act={() => (page ? change(0) : activate(table))} />}
          <button className="ml-main" onClick={empty ? () => change(2) : run}>
            {page === 1
              ? t('Zapisz rekord', 'Save row')
              : page === 2
                ? t('Wykonaj SELECT', 'Run SELECT')
                : empty
                  ? t('Zmień filtr', 'Edit filter')
                  : inside
                    ? t('Edytuj rekord', 'Edit row')
                    : t('Wejdź do tabeli', 'Enter table')}
            <ArrowRight />
          </button>
        </>
      }
    >
      {page === 0 && (
        <>
          <div className="ml-pair">
            <Choice
              label="Schema"
              compact
              value={String(schemas.findIndex((a) => a === chain))}
              values={['CRM', 'Wallet', 'Agents'].map((a, i) => ['' + i, a])}
              set={(n) => activate(schemas[+n][1])}
            />
            <Choice
              label={t('Tabela', 'Table')}
              compact
              value={table}
              values={chain.map((k) => [k, title(k)])}
              set={(k) => activate(k as Table)}
            />
          </div>
          <div className="ml-row">
            <button
              onClick={() => {
                change(1)
                draft(blank(parent ? db[parent][0].id : ''))
              }}
            >
              <Plus />
              {t('Dodaj', 'Add')}
            </button>
            <button onClick={() => change(2)}>
              <CodeXml />
              SELECT
            </button>
          </div>
          {issue && <Flag ok={issue < 400}>{explain(issue, t)}</Flag>}
          {inside && rows.length > 4 && (
            <small>
              {t('W scenie 4 z ', 'Showing 4 of ')}
              {rows.length}
              {t(' rekordów · wybierz dowolny poniżej', ' rows · choose any below')}
            </small>
          )}
          {empty ? (
            <p>{t('Brak rekordów spełniających filtr.', 'No matching rows.')}</p>
          ) : (
            <>
              <Choice
                label={t('Rekord', 'Row')}
                compact
                value={selected}
                values={rows.map((r) => [r.id, r.id + ' · ' + r.name])}
                set={(id) => {
                  focus(id)
                  trace([])
                  warn(undefined)
                  drill(true)
                }}
              />
              {activeRow && (
                <>
                  <div className="ml-row">
                    {parent && src && (
                      <button onClick={() => follow(parent, src)}>
                        <ArrowLeft />
                        {src.id}
                      </button>
                    )}
                    {child && dst.length > 0 && (
                      <button onClick={() => follow(child, dst[0])}>
                        {dst[0].id}
                        <ArrowRight />
                      </button>
                    )}
                  </div>
                  {child && dst.length > 1 && (
                    <details>
                      <summary>
                        {t('Powiązane rekordy', 'Related rows')} · {dst.length}
                      </summary>
                      {dst.map((r) => (
                        <button key={r.id} onClick={() => follow(child, r)}>
                          {r.id}
                        </button>
                      ))}
                    </details>
                  )}
                  <details>
                    <summary>{t('Dane rekordu', 'Row data')}</summary>
                    <Json data={activeRow} />
                  </details>
                </>
              )}
            </>
          )}
          <small>{t('Schemat edukacyjny · wspólne dane z API', 'Teaching schema · shared API data')}</small>
          {confirm ? (
            <button
              onClick={() => {
                update(newSystem())
                activate('lead')
              }}
            >
              {t('Potwierdź wyczyszczenie bazy i API', 'Confirm resetting DB and API')}
            </button>
          ) : (
            <button className="ml-link" onClick={() => ask(true)}>
              <RotateCcw />
              {t('Reset bazy i API', 'Reset DB & API')}
            </button>
          )}
        </>
      )}
      {page === 1 && (
        <>
          <small>
            {title(table)} · {edit.id || 'INSERT'} {edit.id ? 'v' + edit.rev : ''}
          </small>
          {issue && <Flag ok={false}>{explain(issue, t)}</Flag>}
          <input
            aria-label={t('Nazwa', 'Name')}
            value={edit.name}
            maxLength={40}
            autoComplete="off"
            placeholder={t('Fikcyjna nazwa', 'Fictional name')}
            onChange={(e) => {
              draft({ ...edit, name: e.target.value })
              warn(undefined)
            }}
          />
          {parent && (
            <Choice
              label={title(parent) + ' · FK'}
              compact
              value={edit.parent}
              values={[
                ...db[parent].map((r): Pair => [r.id, r.id + ' · ' + r.name]),
                ['missing', t('Brak relacji', 'No relation')],
              ]}
              set={(id) => {
                draft({ ...edit, parent: id })
                warn(undefined)
              }}
            />
          )}
          <Switch
            label={t('Zamknięty', 'Closed')}
            checked={edit.closed}
            toggle={(closed) => {
              draft({ ...edit, closed })
              warn(undefined)
            }}
          />
        </>
      )}
      {page === 2 && (
        <>
          <small>{t('Przygotowany filtr · lokalny model SQL', 'Prepared filter · local SQL model')}</small>
          <pre>
            SELECT * FROM {table}
            {'\n'}WHERE POSITION(LOWER($1) IN LOWER(name)) &gt; 0{via ? ' AND parent = $2' : ''}
          </pre>
          <input
            aria-label={t('Filtr', 'Filter')}
            autoComplete="off"
            value={q}
            placeholder={t('Fragment nazwy', 'Name contains')}
            maxLength={40}
            onChange={(e) => search(e.target.value)}
          />
          {parent && (
            <Choice
              compact
              label={title(parent)}
              value={via}
              values={[
                ['', t('Wszystkie powiązania', 'All relations')],
                ...db[parent].map((r): Pair => [r.id, r.id]),
              ]}
              set={relate}
            />
          )}
          <small>
            {t('Podgląd', 'Preview')} · {rows.length} / {db[table].length}
          </small>
        </>
      )}
    </Tool>
  )
}

const challengeKey = 'bw:museum.arena.1'
function completed() {
  try {
    return Number(localStorage.getItem(challengeKey) || '0') & 7
  } catch {
    return 0
  }
}
function Arena({ en, onFrame }: Controls) {
  const t = tr(en)
  const [level, pick] = useState(0),
    [won, mark] = useState(completed),
    [screen, page] = useState(0)
  const [key, dedup] = useState<'none' | 'person' | 'event'>('none')
  const [retry, count] = useState(1),
    [backoff, delay] = useState(false),
    [safe, guard] = useState(false)
  const [perf, adjust] = useState(heavy)
  const change = (p: Partial<typeof heavy>) => adjust({ ...perf, ...p })
  const [serial, inc] = useState(0),
    [trials, record] = useState([duplicateTrial('none'), retryTrial(1, 'flat', false), perfTrial(heavy)])
  const trial = trials[level]
  const tabs = [t('Leady', 'Leads'), t('Integracja', 'Integration'), t('Wydajność', 'Performance')]
  const hints = [
    t(
      'Zachowaj trzy różne leady. Zablokuj ponowne przyjęcie zdarzenia w tej samej firmie.',
      'Keep three unique leads. Block an event replay within a company.',
    ),
    t(
      'Odzyskaj jedno zlecenie. API zapisuje od 2 s, ale odpowiada poprawnie dopiero po 6 s.',
      'Recover one job. The API starts writing at 2 s but only replies successfully at 6 s.',
    ),
    t(
      'Cel ≤ 16,7 ms i ≤ 64 MiB. Zachowaj co najmniej 400 obiektów, 50 animacji oraz skalę 1×.',
      'Target ≤ 16.7 ms and ≤ 64 MiB. Keep 400+ objects, 50+ animations and at least 1× scale.',
    ),
  ]
  const titles = [
    [t('Firma', 'Tenant'), 'Event', t('Filtr', 'Filter'), 'CRM'],
    [t('Klient', 'Client'), 'API', 'Retry', 'SQL'],
    ['Assets', 'GPU', 'CPU', t('Klatka', 'Frame')],
  ][level]
  const items = titles.map((title, i) => ({
    id: 'step' + i,
    title,
    detail:
      i === 3
        ? (trial.ok ? 'OK · ' : 'ERR · ') + trial.score
        : level === 0
          ? ['A / B', '4 events', key][i]
          : level === 1
            ? [safe ? '1 key' : 'new key', '503 → 504', String(retry)][i]
            : [perf.lazy ? 'lazy' : 'full', perf.scale + '×', perf.objects + ' obj'][i],
  }))
  const [step, focus] = useState('step0')
  useFrame(
    {
      items,
      active: step,
      edges: line(items),
      packet: serial ? items.map((i) => i.id) : [],
      serial,
      onPick: (id) => {
        focus(id)
        page(id === 'step0' ? 0 : id === 'step1' ? 1 : 2)
      },
    },
    onFrame,
  )
  function test() {
    const out =
      level === 0
        ? duplicateTrial(key)
        : level === 1
          ? retryTrial(retry, backoff ? 'backoff' : 'flat', safe)
          : perfTrial(perf)
    if (out.ok) {
      const flags = won | (1 << level)
      mark(flags)
      try {
        localStorage.setItem(challengeKey, String(flags))
      } catch {}
    }
    record(trials.map((x, i) => (i === level ? out : x)))
    page(2)
    focus('step3')
    inc((i) => i + 1)
  }
  function select(i: number) {
    pick(i)
    page(0)
    focus('step0')
    inc(0)
  }
  return (
    <Tool
      page={level + '-' + screen + serial}
      footer={
        <>
          {screen !== 0 && <Back en={en} act={() => page(0)} />}
          <button
            type="button"
            className="ml-main"
            onClick={
              screen === 2
                ? trial.ok
                  ? () => select((level + 1) % 3)
                  : () => page(1)
                : screen === 0
                  ? () => page(1)
                  : test
            }
          >
            {screen === 2
              ? trial.ok
                ? t('Następna próba', 'Next challenge')
                : t('Zmień ustawienia', 'Adjust strategy')
              : screen === 0
                ? t('Ustaw strategię', 'Choose strategy')
                : t('Ponów test', 'Run trial')}
            <ArrowRight />
          </button>
        </>
      }
    >
      <Tabs labels={tabs.map((x, i) => (won & (1 << i) ? '✓ ' : '') + x)} current={level} choose={select} />
      {screen !== 1 && (
        <>
          <Flag ok={trial.ok}>{trial.score}</Flag>
          <p>{hints[level]}</p>
          {level === 2 && (
            <small>
              {t('Model symulacyjny · bez pomiaru sprzętu', 'Simulation model · no device readings')}
            </small>
          )}
          <pre>
            {trial.log
              .map((entry) =>
                'tenant' in entry
                  ? [entry.tenant, entry.id, entry.op].join('  /  ')
                  : 'second' in entry
                    ? [entry.second + 's', entry.status, entry.action].join('  /  ')
                    : JSON.stringify(entry),
              )
              .join('\n')}
          </pre>
          {level === 2 && (
            <details>
              <summary>{t('Założenia modelu', 'Model assumptions')}</summary>
              <p>
                {t(
                  'Klatka to 2 ms narzutu, koszt pikseli (skala² × 2,1 ms lub 4,7 ms z efektami) oraz koszt widocznych obiektów (0,012 ms) i animacji (0,021 ms). Przy ładowaniu na żądanie model przyjmuje 62% sceny i 4 z 9 tekstur RGBA.',
                  'Frame time includes 2 ms overhead, scale² × 2.1 ms or 4.7 ms with effects, 0.012 ms per visible object and 0.021 ms per animation. Lazy loading assumes 62% of the scene and 4 of 9 RGBA textures.',
                )}
              </p>
            </details>
          )}
        </>
      )}
      {screen === 1 && (
        <>
          {level === 0 ? (
            <div className="ml-stack">
              {(['none', 'person', 'event'] as const).map((id, i) => (
                <button key={id} onClick={() => dedup(id)} aria-pressed={key === id}>
                  {
                    [
                      t('Każde żądanie', 'Every request'),
                      t('Klucz firmy', 'Company key'),
                      t('Firma + ID zdarzenia', 'Company + event ID'),
                    ][i]
                  }
                  {key === id && <Check />}
                </button>
              ))}
            </div>
          ) : level === 1 ? (
            <>
              <Range label={t('Limit ponowień', 'Retry limit')} min={0} max={5} value={retry} set={count} />
              <Switch label="Exponential backoff" checked={backoff} toggle={delay} />
              <Switch
                label={t('Stały klucz idempotencji', 'Stable idempotency key')}
                checked={safe}
                toggle={guard}
              />
            </>
          ) : (
            <div className="ml-pair ml-perf">
              <Range
                label={t('Skala', 'Scale')}
                min={0.5}
                max={2}
                step={0.25}
                value={perf.scale}
                set={(scale) => change({ scale })}
              />
              <Range
                label={t('Obiekty', 'Objects')}
                min={100}
                max={1500}
                step={100}
                value={perf.objects}
                set={(objects) => change({ objects })}
              />
              <Range
                label={t('Tekstura', 'Texture')}
                min={8}
                max={12}
                value={Math.log2(perf.size)}
                set={(x) => change({ size: 2 ** x })}
                display={perf.size + ' px'}
              />
              <Range
                label={t('Animacje', 'Animations')}
                min={0}
                max={300}
                step={10}
                value={perf.animations}
                set={(animations) => change({ animations })}
              />
              <Switch
                label={t('Efekty', 'Effects')}
                checked={perf.effects}
                toggle={(effects) => change({ effects })}
              />
              <Switch label="Lazy load" checked={perf.lazy} toggle={(lazy) => change({ lazy })} />
            </div>
          )}
          <p>{hints[level]}</p>
          {level === 1 && (
            <p>
              {t(
                'Domyślnie co 1 s. Backoff zwiększa przerwy dwukrotnie. Przy HTTP 504 brak odpowiedzi nie wyklucza zapisu.',
                'Default retry every 1 s. Backoff doubles the interval each time. HTTP 504 can hide a completed write.',
              )}
            </p>
          )}
        </>
      )}
    </Tool>
  )
}

// Only synthetic rows survive opening another room. Reloading clears all transient inputs.
let session = newSystem()
export default function Lab({ mode, close, ...rest }: LabProps) {
  const { en } = rest
  const title = {
    code: 'Code Observatory',
    api: 'API Laboratory',
    database: 'Database Laboratory',
    debug: 'Debugging Arena',
  }[mode]
  const [s, set] = useState(() => session)
  function update(value: System) {
    session = value
    set(value)
  }
  const Icon = { code: CodeXml, api: Workflow, database: Database, debug: Bug }[mode]
  return (
    <section aria-label={title} className="ml-panel" data-mode={mode}>
      <header className="ml-head">
        <Icon />
        <h2>{title}</h2>
        <span>DEMO</span>
        <button aria-label={en ? 'Close' : 'Zamknij'} onClick={close}>
          <X size={20} />
        </button>
      </header>
      {mode === 'code' ? (
        <Code key={rest.initialCode} {...rest} />
      ) : mode === 'api' ? (
        <Api {...rest} s={s} update={update} />
      ) : mode === 'database' ? (
        <Db {...rest} s={s} update={update} />
      ) : (
        <Arena {...rest} />
      )}
    </section>
  )
}
