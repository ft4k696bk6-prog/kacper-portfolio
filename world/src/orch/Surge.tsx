import { useMemo, useState } from 'react'
import {
  Activity,
  ArrowRight,
  Check,
  ChartNoAxesCombined,
  ChevronRight,
  Clock3,
  ListFilter,
  Plus,
  Minus,
  ShieldCheck,
  StepForward,
  ToggleLeft,
  ToggleRight,
  SlidersHorizontal,
} from 'lucide-react'
import { Sheet } from './Sheet'
import {
  agents,
  roles,
  stage,
  orgNames,
  types,
  topicLabel,
  sourceRecord,
  totals,
  count,
  active,
  surgeAction,
  surgePreview,
  scaled,
  type SurgeState,
  type Policy,
  type Command,
  type Job,
  type Specialist,
} from './surge.ts'
import './surge.css'

type Props = {
  en: boolean
  mission: number
  value: SurgeState
  onChange: (s: SurgeState) => void
  done: () => void
  selectedId?: string
  clearSelection?: () => void
}
type Tab = 'tune' | 'queue' | 'cost' | 'review' | ''
const local = (en: boolean) => (pl: string, eng: string) => (en ? eng : pl)
const statusLabels = {
  queued: ['Czeka', 'Queued'],
  retry: ['Ponowienie', 'Retry'],
  approval: ['Decyzja', 'Review'],
  done: ['Gotowe', 'Done'],
  failed: ['Izolacja', 'DLQ'],
  duplicate: ['Duplikat', 'Duplicate'],
  rejected: ['Odrzucono', 'Rejected'],
}
const events: Record<string, string[]> = {
  escalate: ['Przekazano operatorowi', 'Escalated to operator'],
  inbox: ['Temat rozpoznany', 'Classified'],
  crm: ['Szkic wpisu CRM', 'CRM proposal'],
  social: ['Profil sprawdzony', 'Profile checked'],
  content: ['Treść gotowa', 'Copy ready'],
  ads: ['Rekomendacja', 'Recommendation'],
  research: ['Źródło sprawdzone', 'Source checked'],
  analytics: ['Raport gotowy', 'Report ready'],
  qa: ['Kontrola danych', 'Data validated'],
  recheck: ['Dodatkowa kontrola', 'Extra check'],
  duplicate: ['Duplikat pominięty', 'Duplicate skipped'],
  rate: ['Limit ruchu', 'Rate limited'],
  offline: ['Brak połączenia', 'Offline'],
  ack: ['Utracono potwierdzenie', 'Acknowledgement lost'],
  timeout: ['Limit czasu', 'Timeout'],
  saved: ['Szkic zapisany', 'Draft saved'],
  replay: ['Zwrócono istniejący szkic', 'Existing draft reused'],
  approve: ['Zatwierdzono lokalnie', 'Approved locally'],
  reject: ['Odrzucono', 'Declined'],
  redrive: ['Wznowiono etap', 'Stage requeued'],
  cached: ['Temat z pamięci', 'Cached topic'],
}
const labels = {
  wave: ['System overload', 'System overload'],
  fault: ['Awaria API', 'Cascade failure'],
  tune: ['Sterowanie', 'Controls'],
  queue: ['Kolejka', 'Queue'],
  cost: ['Koszt A/B', 'Cost A/B'],
  review: ['Bramka akceptacji', 'Approval gate'],
}
const onOff = (active: boolean) => (active ? <ToggleRight size={24} /> : <ToggleLeft size={24} />)
function JobLog({
  j,
  en,
  retry,
  escalate,
}: {
  j: Job
  en: boolean
  retry?: () => void
  escalate: () => void
}) {
  const t = local(en),
    event = j.trace.at(-1),
    api = [...j.trace].reverse().find((e) => e.via)
  const payload = { id: j.id, ...sourceRecord(j, en), stage: stage(j) }
  return (
    <div className="os-log">
      <small>
        {orgNames[j.brand]} · {statusLabels[j.status][+en]}
      </small>
      <h3>
        {types[j.kind][+en]} · {topicLabel(j, en)}
      </h3>
      <p>
        {payload.source} · {payload.message}
      </p>
      <div className="os-number">
        <span>{roles[stage(j)]}</span>
        <b>+{event?.at ?? 0} s</b>
        <span>
          {t('Próby API', 'API attempts')} {j.trace.filter((e) => e.via).length}
        </span>
        <span>{j.trace.reduce((v, e) => v + e.cost, 0)} u</span>
      </div>
      {j.status === 'failed' && !j.trace.some((e) => e.event === 'escalate') && (
        <button onClick={escalate}>{t('Eskaluj do operatora', 'Escalate to operator')}</button>
      )}
      {j.trace.map((e, i) => (
        <div className="os-line" key={i} data-bad={e.status >= 400}>
          <em>{e.at}s</em>
          <span>
            {events[e.event]?.[+en] || e.event}
            <small>
              {e.agent}
              {e.via ? ' / ' + e.via : ''}
            </small>
          </span>
          <b>
            {e.via ? 'HTTP ' : ''}
            {e.status}
          </b>
        </div>
      ))}
      {!event && <p>{t('Oczekuje na wolnego agenta.', 'Waiting for a free agent.')}</p>}
      {retry && (
        <button onClick={retry}>
          {t('Ponów etap', 'Retry stage')} <StepForward />
        </button>
      )}
      <details>
        <summary>{t('Dane i odpowiedź', 'Input and response')}</summary>
        <pre>
          {JSON.stringify(
            {
              input: payload,
              output: api ? { http: api.status, route: api.via, result: api.event } : (event?.event ?? null),
            },
            null,
            2,
          )}
        </pre>
      </details>
    </div>
  )
}
function Rate({
  label,
  value,
  min = 0,
  max,
  step = 1,
  change,
}: {
  label: string
  value: number
  min?: number
  max: number
  step?: number
  change: (v: number) => void
}) {
  return (
    <label className="os-range">
      <span>{label}</span>
      <b>{value}</b>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => change(+e.currentTarget.value)}
      />
    </label>
  )
}
export default function Surge({ en, mission, value, onChange, done, selectedId, clearSelection }: Props) {
  const t = local(en),
    fault = mission >= 9,
    mode = fault ? 'fault' : 'wave',
    r = value[mode],
    p = r.policy
  const [localTab, set] = useState<Tab>(''),
    [chosen, choose] = useState(''),
    [reject, skip] = useState<string[]>([]),
    [filter, filterBy] = useState('all')
  const tab = selectedId === 'gate' && r.state === 'review' ? 'review' : localTab
  const a = value.baselines?.[mode]
  const projection = useMemo(() => (tab === 'cost' ? surgePreview(p, fault) : undefined), [p, tab, fault])
  const baseline = useMemo(() => (tab === 'cost' && a ? surgePreview(a, fault) : undefined), [a, tab, fault])
  const job = r.jobs.find((j) => j.id === (selectedId || chosen))
  const send = (a: Command) => onChange(surgeAction(value, mission, a))
  const configure = (patch: Partial<Policy>) => send({ type: 'configure', patch })
  const close = () => {
    set('')
    choose('')
    clearSelection?.()
  }
  const view = (v: Tab) => {
    choose('')
    set(v)
  }
  const run = (type: 'start' | 'run' | 'step' | 'reset') => {
    send({ type })
    close()
    skip([])
    filterBy('all')
  }
  const s = totals(r),
    idle = r.state === 'idle',
    finished = r.state === 'won',
    reviewing = r.state === 'review'
  const locked = finished || reviewing
  const fail = r.state === 'failed',
    reason = r.reason
  const status = finished
    ? t('Zakończono', 'Completed')
    : reviewing
      ? t('Czeka na zgodę', 'Needs approval')
      : reason === 'budget'
        ? t('Brak budżetu', 'Budget exhausted')
        : reason === 'dead'
          ? t('Izolacja', 'Dead letters')
          : reason === 'limit'
            ? t('Po terminie', 'Deadline missed')
            : reason === 'paused'
              ? t('Pauza', 'Paused')
              : t('W toku', 'In progress')
  const review = r.jobs.filter((j) => j.status === 'approval')
  const issues = r.jobs.filter((j) => j.status === 'failed' || j.status === 'retry')
  const target =
    filter === 'all'
      ? r.jobs
      : filter === 'errors'
        ? r.jobs.filter((j) => j.trace.some((e) => e.status >= 400))
        : filter === 'active'
          ? r.jobs.filter(active)
          : r.jobs.filter((j) => j.brand === filter)
  const controls = fault ? labels.fault[+en] : t('Ruch i zasoby', 'Traffic and capacity')
  const title = finished
    ? fault
      ? t('Łącze działa', 'API restored')
      : t('Stabilizacja', 'Stabilized')
    : reviewing
      ? t('Twoja decyzja', 'Your decision')
      : idle
        ? fault
          ? 'Cascade failure'
          : 'System overload'
        : fail && reason !== 'dead'
          ? status
          : fault
            ? t('Awaria API', 'API outage')
            : t('Przeciążenie', 'Overloaded')
  const hint = finished
    ? fault
      ? s.processed +
        ' / ' +
        r.jobs.length +
        t(' szkiców. Bez podwójnego zapisu.', ' drafts. No duplicate writes.')
      : s.processed + t(' zdarzenia. Duplikaty pominięte.', ' events handled. Duplicates skipped.')
    : reviewing
      ? review.length + t(' zmian czeka na zgodę. Sprawdź listę.', ' changes need review. Check the list.')
      : idle
        ? fault
          ? t(
              'Zapis bez potwierdzenia może się powtórzyć. Przetestuj API.',
              'A lost acknowledgement can cause duplicate writes. Test the API.',
            )
          : t(
              '82 zdarzenia. Zmieść się w czasie i budżecie.',
              '82 events incoming. Stay on time and within budget.',
            )
        : reason === 'budget'
          ? t('Zwiększ budżet lub wybierz tańszy model.', 'Raise the budget or use a cheaper model.')
          : reason === 'limit'
            ? t(
                'Przekroczono czas. Zmień ustawienia i powtórz próbę.',
                'Out of time. Adjust settings and retry.',
              )
            : reason === 'paused'
              ? t('Wznów komentarze i raporty, aby zakończyć.', 'Resume comments and reports to finish.')
              : fault
                ? t('Sprawdź błędy i ustaw trasę zapasową.', 'Inspect the errors and configure a backup.')
                : t('Dodaj agentów i przekieruj błędne zadania.', 'Scale up and reroute failed tasks.')
  const primary = finished ? 'done' : idle ? 'start' : reviewing ? 'review' : 'tune'
  const btn = finished
    ? fault
      ? t('Zobacz wynik', 'See results')
      : t('Przejdź do awarii', 'Test API failure')
    : idle
      ? fault
        ? t('Przetestuj API', 'Test API')
        : t('Przyjmij zdarzenia', 'Accept traffic')
      : reviewing
        ? t('Sprawdź operacje', 'Review actions')
        : fault
          ? t('Zbadaj awarię', 'Diagnose failure')
          : t('Rozdziel ruch', 'Balance traffic')
  const move = () => {
    if (finished) done()
    else if (idle) run('start')
    else view(reviewing ? 'review' : 'tune')
  }
  const panelTitle = job ? job.id : tab === 'review' ? labels.review[+en] : controls
  const multi = Object.values(p.workers).reduce((a, b) => a + b, 0)
  const tabButton = (id: 'tune' | 'queue' | 'cost') => (
    <button type="button" aria-pressed={tab === id} onClick={() => view(id)}>
      {labels[id][+en]}
    </button>
  )
  const toggle = (id: 'backup' | 'breaker' | 'hold' | 'batch' | 'cache' | 'backoff', label: string) => (
    <button
      type="button"
      className="os-setting"
      data-surge={id}
      aria-pressed={p[id]}
      onClick={() => configure({ [id]: !p[id] })}
    >
      {label}
      {onOff(p[id])}
    </button>
  )
  const staff = (agent: Specialist, delta: number) =>
    configure({ workers: { ...p.workers, [agent]: p.workers[agent] + delta } })
  const calc = (k: 'cost' | 'processed' | 'elapsed' | 'retries' | 'rechecks' | 'hits', label: string) => (
    <div className="os-compare">
      <span>{label}</span>
      <b>{baseline?.[k] ?? '—'}</b>
      <b>{projection?.[k]}</b>
    </div>
  )
  const configureLab = (
    <>
      <small>
        {fault
          ? t('Próba od zera · bez bramki', 'Trial from the start · drafts only')
          : t('Próba od zera · do bramki', 'From start · to approval')}
      </small>
      <div className="os-compare">
        <span>{t('Prognoza', 'Forecast')}</span>
        <b>A</b>
        <b>B</b>
      </div>
      <div className="os-compare">
        <span>{t('Rezultat', 'Outcome')}</span>
        <b>{baseline ? (baseline.state === 'won' ? 'OK' : baseline.state === 'review' ? 'QA' : '×') : '—'}</b>
        <b>{projection?.state === 'won' ? 'OK' : projection?.state === 'review' ? 'QA' : '×'}</b>
      </div>
      {calc('cost', t('Koszt · u', 'Cost · u'))}
      {calc('elapsed', t('Czas · s', 'Time · s'))}
      {calc('processed', t('Zamknięte', 'Closed'))}
      {calc('retries', 'Retry')}
      {calc('rechecks', t('Ponowne analizy', 'Rechecks'))}
      {calc('hits', 'Cache')}
      <button onClick={() => send({ type: 'baseline' })}>
        {t('Zapisz obecny wariant A', 'Save current setup as A')} <ChartNoAxesCombined />
      </button>
      {!locked && (
        <>
          <label>
            {t('Strategia modelu', 'Model strategy')}
            <select value={p.model} onChange={(e) => configure({ model: e.target.value as Policy['model'] })}>
              <option value="light">{t('Lekki · dodatkowa kontrola', 'Light · rechecks')}</option>
              <option value="adaptive">{t('Adaptacyjny', 'Adaptive')}</option>
              <option value="deep">{t('Pełny · wyższy koszt', 'Deep · higher cost')}</option>
            </select>
          </label>
          <Rate
            label={t('Budżet · u', 'Budget · u')}
            value={p.budget}
            min={10}
            max={1800}
            step={10}
            change={(budget) => configure({ budget })}
          />
          <Rate
            label={t('Limit na rolę / s', 'Per-role limit / s')}
            value={p.capacity}
            min={1}
            max={12}
            change={(capacity) => configure({ capacity })}
          />
          {toggle('batch', t('Grupowanie', 'Batching'))}
          {!fault && toggle('cache', t('Pamięć tematów', 'Topic cache'))}
        </>
      )}
      <details>
        <summary>{t('Założenia kosztowe', 'Cost assumptions')}</summary>
        <p>
          {t(
            'Jednostki u są umowne. Krok agenta kosztuje 1–3 u. Pełny model dodaje 2 u. Lekki odejmuje 1 u do minimum 1 i powtarza trudne analizy. Grupowanie zwiększa przepustowość Inbox, Social i QA. Pamięć dotyczy tylko tematu w obrębie marki.',
            'Simulation units only. Agent steps cost 1–3 u. Deep adds 2 u. Light reduces by 1 u to a minimum of 1 and rechecks complex tasks. Batching increases Inbox, Social and QA throughput. Only same-brand topics are cached.',
          )}
        </p>
      </details>
    </>
  )
  const httpCodes = [
    ...new Set(r.jobs.flatMap((j) => j.trace.filter((e) => e.status >= 400).map((e) => e.status))),
  ]
  const reasonHint =
    reason === 'budget'
      ? t('Limit kosztu. Otwórz Koszt A/B.', 'Budget exhausted. Open Cost A/B.')
      : reason === 'paused'
        ? hint
        : fault
          ? t(
              'Po dwóch błędach otwórz obwód. Przekieruj kolejne próby.',
              'Open the circuit after two errors. Reroute retries.',
            )
          : t(
              'Wzmocnij zespół i włącz trasę zapasową dla CRM.',
              'Scale the team and enable a CRM backup route.',
            )
  const tuning = (
    <>
      <div className="os-number">
        <strong>{status}</strong>
        <span>
          {r.tick}/{r.deadline} s
        </span>
        <span>
          {r.cost}/{p.budget} u
        </span>
      </div>
      {locked ? (
        <>
          <p>
            {s.processed} / {r.jobs.length} · {s.approved} {t('zatwierdzono', 'approved')}
          </p>
          {finished && (
            <button onClick={() => run('reset')}>{t('Powtórz scenariusz', 'Replay scenario')}</button>
          )}
        </>
      ) : (
        <>
          {fault && httpCodes.length > 0 && (
            <div className="os-danger">
              <button
                onClick={() => choose(r.jobs.find((j) => j.trace.some((e) => e.status >= 400))?.id || '')}
              >
                <span>HTTP {httpCodes.join(' · ')}</span>DLQ {count(r, 'failed')} <ChevronRight />
              </button>
            </div>
          )}
          <p>{reasonHint}</p>
          {fault ? (
            toggle('breaker', 'Circuit breaker')
          ) : (
            <button
              className="os-setting"
              data-surge="scale"
              aria-pressed={multi > 8}
              onClick={() => configure({ workers: scaled(), capacity: 12 })}
            >
              {multi > 8 ? t('Skaluj zespół', 'Scale team') : t('Dodaj agentów', 'Add agents')}
              <span>{multi === 29 ? '29 ✓' : multi + ' → 29'}</span>
            </button>
          )}
          {toggle('backup', t('Trasa zapasowa', 'Fallback route'))}
          {fault ? (
            <details>
              <summary>Retry · timeout · rate limit</summary>
              <p>
                {t(
                  'Pierwsze wywołanie zapisuje szkic, ale traci odpowiedź. API wraca po 7 s z limitem dwóch prób na sekundę. Klucz żądania jest stały na obu trasach.',
                  'The first write loses its acknowledgement. The API resumes after 7 s and handles two requests per second. Both routes use the same idempotency key.',
                )}
              </p>
              {toggle('backoff', 'Exponential backoff')}
              <Rate
                label={t('Limit ponowień', 'Retry cap')}
                max={5}
                value={p.retries}
                change={(retries) => configure({ retries })}
              />
              <Rate
                label="Timeout · s"
                min={1}
                max={6}
                value={p.timeout}
                change={(timeout) => configure({ timeout })}
              />
              <Rate
                label="Rate limit · /s"
                min={1}
                max={8}
                value={p.rate}
                change={(rate) => configure({ rate })}
              />
              <small>
                {t('Przywrócenie wymaga 2 s na odpowiedź.', 'Restored endpoint needs a 2 s timeout.')}
              </small>
            </details>
          ) : (
            <details>
              <summary>{t('Priorytety i zespół', 'Priorities and staffing')}</summary>
              <label>
                {t('Pierwszeństwo', 'Priority')}
                <select
                  value={p.priority}
                  onChange={(e) => configure({ priority: e.target.value as Policy['priority'] })}
                >
                  <option value="sla">{t('Błędy i leady', 'Faults and leads')}</option>
                  <option value="brand">Re-Energy</option>
                  <option value="fifo">FIFO</option>
                </select>
              </label>
              {toggle('hold', t('Wstrzymaj komentarze i raporty', 'Pause comments and reports'))}
              {agents.map((a) => (
                <div className="os-row" key={a}>
                  <span>{roles[a]}</span>
                  <button
                    aria-label={roles[a] + ' −'}
                    disabled={p.workers[a] <= 1}
                    onClick={() => staff(a, -1)}
                  >
                    <Minus />
                  </button>
                  {p.workers[a]}
                  <button
                    aria-label={roles[a] + ' +'}
                    disabled={p.workers[a] >= 8}
                    onClick={() => staff(a, 1)}
                  >
                    <Plus />
                  </button>
                </div>
              ))}
            </details>
          )}
        </>
      )}
    </>
  )
  return (
    <>
      <h1>{title}</h1>
      <p aria-live="polite">{hint}</p>
      {!idle && (
        <div className="oa-options os-options">
          <button onClick={() => view('queue')} aria-label={labels.queue[+en]}>
            <ListFilter /> {s.backlog}
          </button>
          <button onClick={() => view('tune')} aria-label={controls}>
            <Clock3 /> {r.tick}/{r.deadline} s
          </button>
          <button onClick={() => view('cost')} aria-label={labels.cost[+en]}>
            <Activity /> {r.cost} u
          </button>
        </div>
      )}
      <div className="oa-actions">
        <button className="oa-main" data-surge={primary} onClick={move}>
          {btn} <ArrowRight />
        </button>
        {finished && (
          <button onClick={() => view('tune')} aria-label={controls}>
            <SlidersHorizontal />
          </button>
        )}
      </div>
      {(tab || job) && (
        <Sheet title={panelTitle} close={close} en={en}>
          {job ? (
            <div className="os-wrap">
              <JobLog
                j={job}
                en={en}
                escalate={() => send({ type: 'escalate', id: job.id })}
                retry={
                  (job.status === 'failed' || job.status === 'retry') && r.tick < r.deadline
                    ? () => send({ type: 'retry', id: job.id })
                    : undefined
                }
              />
              {job.status === 'approval' && reviewing && (
                <button
                  onClick={() => {
                    view('review')
                    clearSelection?.()
                  }}
                >
                  {t('Sprawdź operacje', 'Review actions')}
                </button>
              )}
              {!selectedId && <button onClick={() => choose('')}>{t('Wróć', 'Back')}</button>}
            </div>
          ) : tab === 'review' ? (
            <>
              <div className="os-wrap">
                <p>
                  {t('Lokalna symulacja. Odznacz, aby odrzucić.', 'Local simulation. Uncheck to reject.')}
                </p>
                <button
                  className="os-batch"
                  onClick={() => skip(reject.length === review.length ? [] : review.map((j) => j.id))}
                >
                  {reject.length === review.length
                    ? t('Zaznacz wszystkie', 'Select all')
                    : t('Odznacz wszystkie', 'Deselect all')}
                </button>
                {review.map((j) => (
                  <button
                    aria-pressed={!reject.includes(j.id)}
                    className="os-setting"
                    key={j.id}
                    onClick={() =>
                      skip(reject.includes(j.id) ? reject.filter((x) => x !== j.id) : [...reject, j.id])
                    }
                  >
                    <span>
                      {orgNames[j.brand]} ·{' '}
                      {j.kind === 'lead' ? t('Dodaj lead', 'Add lead') : t('Publikuj', 'Publish')}
                      <small>
                        {j.id} · {sourceRecord(j, en).source} · {topicLabel(j, en)}
                      </small>
                      {j.kind === 'post' && <small>{sourceRecord(j, en).message}</small>}
                    </span>
                    {reject.includes(j.id) ? t('Odrzuć', 'Reject') : <Check />}
                  </button>
                ))}
              </div>
              <button
                className="oa-stick oa-main"
                data-surge="approve"
                onClick={() => {
                  send({ type: 'review', reject })
                  close()
                  skip([])
                }}
              >
                <ShieldCheck />
                {reject.length === review.length
                  ? t('Odrzuć wszystkie', 'Reject all')
                  : t('Zatwierdź', 'Approve') + ' ' + (review.length - reject.length) + ' / ' + review.length}
              </button>
            </>
          ) : (
            <>
              <div className="os-wrap">
                <div className="os-tabs">
                  {tabButton('tune')}
                  {tabButton('queue')}
                  {tabButton('cost')}
                </div>
                {tab === 'tune' ? (
                  tuning
                ) : tab === 'cost' ? (
                  configureLab
                ) : (
                  <>
                    <select
                      aria-label={t('Filtr', 'Filter')}
                      value={filter}
                      onChange={(e) => filterBy(e.currentTarget.value)}
                    >
                      <option value="all">
                        {t('Wszystkie', 'All')} · {r.jobs.length}
                      </option>
                      <option value="errors">
                        {t('Z błędami', 'With errors')} · {s.errors}
                      </option>
                      <option value="active">
                        {t('Aktywne', 'Active')} · {r.jobs.filter(active).length}
                      </option>
                      {Object.entries(orgNames).map(([id, name]) => (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      ))}
                    </select>
                    {issues.length > 0 && <small>Retry / DLQ · {issues.length}</small>}
                    {r.log.length > 0 && (
                      <details>
                        <summary>{t('Dziennik operatora', 'Operator log')}</summary>
                        <pre>{r.log.map((e) => '+' + e.tick + ' s   ' + e.label).join('\n')}</pre>
                      </details>
                    )}
                    {[...target]
                      .sort((a, b) => Number(issues.includes(b)) - Number(issues.includes(a)))
                      .map((j) => (
                        <button key={j.id} className="os-setting" onClick={() => choose(j.id)}>
                          <span>
                            {orgNames[j.brand]} · {types[j.kind][+en]}
                            <small>
                              {j.id} · {roles[stage(j)]}
                            </small>
                          </span>
                          <em>{statusLabels[j.status][+en]}</em>
                        </button>
                      ))}
                    {!target.length && <p>{t('Brak zdarzeń.', 'No events.')}</p>}
                  </>
                )}
              </div>
              {!locked && (
                <div className="oa-stick os-run">
                  <button
                    aria-label={t('Jeden krok', 'One step')}
                    title={t('Jeden krok', 'One step')}
                    onClick={() => run('step')}
                  >
                    <StepForward />
                  </button>
                  <button className="oa-main" data-surge="run" onClick={() => run('run')}>
                    {fail ? t('Ponów kolejkę', 'Retry queue') : t('Uruchom kolejkę', 'Run queue')}
                    <ArrowRight />
                  </button>
                </div>
              )}
            </>
          )}
        </Sheet>
      )}
    </>
  )
}
