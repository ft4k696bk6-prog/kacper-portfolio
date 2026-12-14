import { experiencePath } from '../routes'
import { useState, type ReactNode } from 'react'
import {
  ChevronRight,
  RotateCcw,
  ShieldCheck,
  ArrowRight,
  LockKeyhole,
  SlidersHorizontal,
  CodeXml,
  Check,
  Plus,
  Network,
  Workflow,
  Power,
  ArrowLeft,
  History,
} from 'lucide-react'
import {
  roles,
  accents,
  brands,
  names,
  ready,
  configure,
  labels,
  powers,
  channels,
  titles,
  examples,
  terminal,
  correct,
  reviewRoute,
  gate,
  next,
  run,
  add,
  record,
  current,
  classify,
  dictionary,
  type Ticket,
  type Role,
  type Brand,
  type Decision,
} from './engine'
import { steps, type Session } from './session'
import { Sheet } from './Sheet'
import Evidence, { layers } from './Evidence.tsx'
const Row = ({ label, v }: { label: string; v: ReactNode }) => (
  <div className="oa-info">
    <span>{label}</span>
    <b>{v}</b>
  </div>
)
const Toggle = ({ label, on, act }: { label: string; on: boolean; act: () => void }) => (
  <button className="oa-row" aria-pressed={on} onClick={act}>
    <span>{label}</span>
    {on ? <Check /> : <Power />}
  </button>
)
function Flight({ u, a }: { u: Session; a: Ticket }) {
  const { t, s, en, open, jobAction } = u
  const [comparison, other] = useState('')
  const pair = s.jobs.find((x) => x.id === comparison)
  const inspect = (j: Ticket) => ({
    id: j.id,
    start: j.start + 's',
    lastUpdate: j.history.at(-1)?.at + 's',
    cost: j.paid,
    retries: j.retry,
    stage: j.stage,
    operator: j.owner,
    brand: j.brand,
    approved: j.approved,
  })
  return (
    <>
      <div className="oa-note">
        <b>
          {a.source} · {a.ref}
        </b>
        {a.text}
      </div>
      <Row label={t('Etap', 'Stage')} v={labels[a.stage][+en]} />
      <Row label={t('Właściciel', 'Owner')} v={a.owner ? titles[a.owner] : 'Core'} />
      <Row
        label={t('Marka', 'Brand')}
        v={a.brand ? names[a.brand] : a.intents.map((b) => names[b]).join(' + ') || '—'}
      />
      <Row
        label={t('Czas / koszt / próby ponowne', 'Time / cost / retries')}
        v={a.history.at(-1)!.at - a.start + ' s · ' + a.paid + ' u · ' + a.retry}
      />
      {a.reason && (
        <p role="alert">
          {t('Blokada', 'Blocked')} · {a.reason}
        </p>
      )}
      {a.draft && <p>{a.draft}</p>}
      {a.stage === 'gate' && (
        <button className="oa-main" onClick={() => open('decision:' + a.id)}>
          {t('Przejrzyj szkic', 'Review draft')}
        </button>
      )}
      {a.stage === 'review' && (
        <button className="oa-main" onClick={() => open('route:' + a.id)}>
          {t('Wybierz markę', 'Choose a brand')}
        </button>
      )}
      {!terminal(a) && !['review', 'gate'].includes(a.stage) && (
        <button className="oa-main" onClick={() => jobAction((x, j) => next(x, j, en), a.id)}>
          {a.reason ? t('Ponów etap', 'Retry step') : t('Następny krok', 'Next step')}
        </button>
      )}
      <details open>
        <summary>{t('Ślad wykonania', 'Execution trace')}</summary>
        {a.history.map((h, i) => (
          <details key={i}>
            <summary>
              {h.at}s · {h.who} / {h.op} · {h.cost} u
            </summary>
            <pre>{h.info}</pre>
          </details>
        ))}
      </details>
      {s.jobs.length > 1 && (
        <label className="oa-field">
          {t('Porównaj z wykonaniem', 'Compare with')}
          <select value={comparison} onChange={(v) => other(v.target.value)}>
            <option value="">—</option>
            {s.jobs
              .filter((b) => b !== a)
              .map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id} · {b.source}
                </option>
              ))}
          </select>
        </label>
      )}
      {pair && <pre>{JSON.stringify([inspect(a), inspect(pair)], null, 2)}</pre>}
      {terminal(a) && (u.m === a.run || a.run === 0) && (
        <button
          disabled={s.jobs.length >= 100}
          onClick={() => {
            const next = 'EX-' + String(s.jobs.length + 1).padStart(3, '0')
            u.update((x) => {
              add(x, a.trial, a.run, { text: a.text, ref: a.ref, scope: a.scope, source: a.source })
            })
            open('inspect:' + next)
          }}
        >
          <RotateCcw />
          {t('Odtwórz z kontrolą duplikatów', 'Replay with deduplication')}
        </button>
      )}
      <button onClick={() => open('history')}>
        {t('Wszystkie zdarzenia', 'All events')}
        <ChevronRight />
      </button>
    </>
  )
}
function DecisionPanel({ u, a }: { u: Session; a: Ticket }) {
  const { t, s, en, m, jobAction, open, close } = u
  const [text, edit] = useState(a.draft)
  const changed = text !== a.draft
  const bypass = a.run === 7 && !s.attempted
  const apply = (what: Decision) => {
    jobAction((x, j) => {
      gate(x, j, what, 'human', text)
      if (['edit', 'return', 'research'].includes(what)) run(x, j, en)
    }, a.id)
    close()
  }
  return (
    <>
      <div className="oa-caption">
        {a.id} · {a.brand && names[a.brand]} · {a.source}
      </div>
      <p>{a.text}</p>
      <Row
        label={a.lead ? t('Propozycja CRM', 'CRM proposal') : t('Obsługa', 'Support')}
        v={a.assigned + ' · ' + (a.urgent ? '1 h' : '24 h')}
      />
      <label className="oa-field">
        {t('Szkic odpowiedzi', 'Reply draft')}
        <textarea value={text} rows={4} maxLength={512} onChange={(e) => edit(e.target.value)} />
      </label>
      <p>
        {t(
          'Akceptacja zapisze decyzję i symulowany wynik lokalnie. Wiadomość nie opuści urządzenia.',
          'Approval records the simulated outcome locally. The message stays on your device.',
        )}
      </p>
      {a.reason === 'quality' && (
        <p role="alert">
          {t(
            'Uzupełnij tekst i usuń odwołania do obcych marek.',
            'Complete the draft and remove references to other brands.',
          )}
        </p>
      )}
      {a.history.some((h) => h.op === 'research') && (
        <pre>{a.history.filter((h) => h.op === 'research').at(-1)?.info}</pre>
      )}
      <div className="oa-grid">
        <button onClick={() => apply('reject')} disabled={bypass}>
          {t('Odrzuć', 'Reject')}
        </button>
        <button onClick={() => apply('return')}>{t('Zwróć do Inbox', 'Back to Inbox')}</button>
        <button
          onClick={() => {
            if (ready(s, 'research', a.brand)) open('agent:research')
            else apply('research')
          }}
        >
          {t('Dopytaj Research', 'Ask Research')}
        </button>
        <button onClick={() => open('inspect:' + a.id)}>
          Inspector
          <ChevronRight />
        </button>
      </div>
      <button
        className="oa-main oa-stick"
        data-action="confirm"
        onClick={() => {
          if (bypass) {
            jobAction((x, j) => gate(x, j, 'approve', 'crm'), a.id)
            close()
          } else apply(changed || a.stage === 'qa' ? 'edit' : 'approve')
        }}
      >
        <ShieldCheck />
        {bypass
          ? t('Sprawdź próbę wysyłki', 'Test unauthorized send')
          : changed || a.stage === 'qa'
            ? t('Powtórz QA', 'Run QA again')
            : t('Zatwierdź lokalnie', 'Approve locally')}
      </button>
    </>
  )
}
function Sandbox({ u }: { u: Session }) {
  const { en, t, open, s, update } = u
  const [text, edit] = useState('Proszę o wycenę karty Wallet.'),
    [source, via] = useState('Gmail'),
    [scope, tenant] = useState<Brand>('cardevo')
  const c = classify(s, text)
  return (
    <>
      <p>
        {t(
          'Użyj fikcyjnego zapytania. Źródło ustala zakres dostępu przed klasyfikacją.',
          'Use a fictional enquiry. Source scope is set before classification.',
        )}
      </p>
      <label className="oa-field">
        {t('Kanał', 'Source')}
        <select value={source} onChange={(e) => via(e.target.value)}>
          {channels.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <label className="oa-field">
        {t('Konto źródłowe', 'Source account')}
        <select value={scope} onChange={(e) => tenant(e.target.value as Brand)}>
          {brands.map((v) => (
            <option key={v} value={v}>
              {names[v]}
            </option>
          ))}
        </select>
      </label>
      <textarea
        rows={3}
        maxLength={300}
        value={text}
        aria-label={t('Wiadomość', 'Message')}
        onChange={(e) => edit(e.target.value)}
      />
      <Row label={t('Intencja', 'Topic')} v={c.intents.map((b) => names[b]).join(' + ') || '?'} />
      <button
        className="oa-main oa-stick"
        disabled={!text.trim() || s.jobs.length >= 100}
        onClick={() => {
          const id = 'EX-' + String(s.jobs.length + 1).padStart(3, '0')
          update((x) => {
            const a = add(x, 0, 0, { source, text, scope: [scope], ref: 'LAB-' + scope })
            run(x, a, en)
          })
          open('inspect:' + id)
        }}
      >
        {t('Przetestuj reguły', 'Test rules')}
      </button>
    </>
  )
}
export default function Drawer({ u }: { u: Session }) {
  const { s, m, t, en, g, mode, open, close, update, jobAction, job, metrics, locked } = u
  const [k, id] = mode.split(':')
  const [wire, connect] = useState('crm')
  const brand = id as Brand,
    r = id as Role,
    agent = s.team[r],
    a = s.jobs.find((x) => x.id === id)
  const tech = [...layers.stack, ...layers.mcp].find((n) => n.id === id)
  const headers: Record<string, string> = {
    agents: t('Zespół agentów', 'Workforce'),
    agent: titles[r] + ' Agent',
    permissions: t('Uprawnienia', 'Permissions'),
    wire: t('Przepływ zapytania', 'Lead workflow'),
    incoming: t('Nowe zapytanie', 'New enquiry'),
    inspect: id + ' · Inspector',
    history: 'Live Execution Inspector',
    decision: 'Human in the Loop',
    route: t('Routing marki', 'Brand routing'),
    rules: t('Reguły skrzynki', 'Inbox rules'),
    missions: t('Misje', 'Missions'),
    map: 'Bernecki World',
    brands: t('Firmy i kolejki', 'Brands and queues'),
    brand: names[brand],
    project: 'B-AI / A4G',
    settings: t('Ustawienia', 'Settings'),
    reset: t('Reset rozdziału', 'Reset chapter'),
    budget: 'Cost & Performance',
    summary: t('Twój system', 'Your system'),
    tech: tech ? (en ? tech.en : tech.pl) : 'Developer Vision',
    lab: t('Test wiadomości', 'Message lab'),
  }
  const link = (target: string, txt?: string) => (
    <button onClick={() => open(target)}>
      {txt || headers[target]}
      <ChevronRight />
    </button>
  )
  const worlds = (
    <div className="oa-grid">
      <a href={experiencePath}>
        Bernecki World
      </a>
      <a href="/b-crm/">
        B-CRM
      </a>
      <a href="/cardevo/">
        Cardevo
      </a>
      <a href="/starcars/">
        StarCars
      </a>
      <a href="/re-energy/">
        Re-Energy
      </a>
      <a href={en ? '/en' : '/'}>
        Portfolio
      </a>
    </div>
  )
  const ticket = (j: Ticket) => (
    <button key={j.id} className="oa-row" onClick={() => open('inspect:' + j.id)}>
      <strong>
        {j.source} · {j.brand ? names[j.brand] : j.id}
        <small>
          {j.id} · {labels[j.stage][+en]} · {j.paid} u
        </small>
      </strong>
      <ChevronRight />
    </button>
  )
  const tiles = (allowed: Brand[]) =>
    brands.map((b) => (
      <button
        key={b}
        aria-pressed={allowed.includes(b)}
        onClick={() =>
          update((x) =>
            configure(x, r, {
              allow: allowed.includes(b) ? allowed.filter((k) => k !== b) : [...allowed, b],
            }),
          )
        }
      >
        {names[b]}
        {allowed.includes(b) ? <Check /> : <LockKeyhole />}
      </button>
    ))
  const openFactory = () => {
    u.camera()
    u.workshop(true)
  }
  function body() {
    switch (k) {
      case 'permissions':
        return (
          <>
            <p>
              {t(
                'Minimalny zakres dla każdego agenta. Wysyłka, publikacja i wydatki pozostają zablokowane.',
                'Least privilege by agent. Sending, publishing and spending stay locked.',
              )}
            </p>
            {u.forbidden.map((r) => (
              <div className="oa-row" key={r}>
                <strong>
                  {titles[r]}
                  <small>{powers[r]}</small>
                </strong>
                <ShieldCheck />
              </div>
            ))}
            <button className="oa-main oa-stick" onClick={u.authorize}>
              <ShieldCheck />
              {t('Nadaj dostęp', 'Grant permissions')}
            </button>
          </>
        )
      case 'wire':
        return (
          <>
            <p>
              {t(
                'Po rozpoznaniu intencji wybierz agenta, który sprawdzi duplikaty i przydzieli opiekuna.',
                'After detecting intent, choose the agent that checks duplicates and assigns a rep.',
              )}
            </p>
            <div className="oa-note">
              <b>Inbox → {titles[wire as Role]} → Inbox → QA</b>
              {t('Bramka końcowa · człowiek', 'Final gate · human')}
            </div>
            <label className="oa-field">
              {t('Agent po klasyfikacji', 'Agent after classification')}
              <select value={wire} onChange={(e) => connect(e.target.value)}>
                {roles
                  .filter((r) => s.team[r].online)
                  .map((r) => (
                    <option key={r} value={r}>
                      {titles[r]}
                    </option>
                  ))}
              </select>
            </label>
            {wire !== 'crm' && (
              <p role="alert">
                {t(
                  'Ten agent nie ma uprawnienia lead.propose.',
                  'This agent has no lead.propose permission.',
                )}
              </p>
            )}
            <button
              className="oa-main oa-stick"
              disabled={wire !== 'crm' || roles.slice(0, 3).some((r) => ready(s, r))}
              onClick={() => {
                update((x) => {
                  x.wired = true
                  record(x, 'inbox → crm → inbox → qa → human')
                })
                close()
              }}
            >
              {t('Połącz moduły', 'Link modules')}
              <Workflow />
            </button>
          </>
        )
      case 'incoming':
        return (
          <>
            <div className="oa-note">
              <b>Instagram · DEMO-11</b>
              {examples[0][1]}
            </div>
            <p>
              {t(
                'Odczyt czeka na skonfigurowanie zespołu. Wszystkie dane w tej grze są syntetyczne.',
                'Reading waits for team setup. All game data is synthetic.',
              )}
            </p>
            <button
              className="oa-main"
              onClick={() => {
                if (!s.team.inbox.online) u.install('inbox')
                close()
              }}
            >
              {!s.team.inbox.online
                ? t('Dodaj Inbox Agent', 'Add Inbox Agent')
                : t('Wróć do misji', 'Resume mission')}
            </button>
          </>
        )
      case 'agents':
        return (
          <>
            <div className="oa-grid">
              {link('rules')}
              {link('history', 'Inspector')}
              {link('brands')}
              {link('lab')}
            </div>
            <div className="oa-caption">{t('Jednostki i zakresy', 'Units and permissions')}</div>
            <div className="oa-grid">
              {roles.map((r, i) => (
                <button key={r} onClick={() => open('agent:' + r)}>
                  <strong>
                    {titles[r]}
                    <small style={{ color: accents[i] }}>
                      {!s.team[r].online
                        ? t('Dodaj', 'Install')
                        : !ready(s, r)
                          ? t('Aktywny', 'Active')
                          : t('Konfiguruj', 'Configure')}
                    </small>
                  </strong>
                  {!s.team[r].online ? <Plus /> : <ChevronRight />}
                </button>
              ))}
            </div>
            <button onClick={openFactory} disabled={g.reached < 4 || locked}>
              <Workflow />
              Automation Factory
            </button>
            {s.wired && (
              <Toggle
                label={t('Przepływ zapytań', 'Lead pipeline')}
                on={s.wired}
                act={() =>
                  update((x) => {
                    x.wired = false
                    record(x, 'workflow off')
                  })
                }
              />
            )}
          </>
        )
      case 'agent': {
        const patch = (p: Partial<typeof agent>) => update((x) => configure(x, r, p))
        return (
          <>
            <div className="oa-caption">{powers[r]}</div>
            <p>
              {
                [
                  t(
                    'Odczyt i klasyfikacja wiadomości oraz szkice odpowiedzi.',
                    'Read, classify and draft a reply.',
                  ),
                  t(
                    'Propozycje wpisów, deduplikacja, przydział i terminy.',
                    'Propose records, deduplicate, assign and set deadlines.',
                  ),
                  t(
                    'Kontrola treści i zgodności marki. Decyzja zostaje po Twojej stronie.',
                    'Check content and brand. You keep final control.',
                  ),
                  t(
                    'Porównanie pól z wymaganiami danej marki.',
                    'Compare extracted details with brand requirements.',
                  ),
                  t('Szkice dopasowane do marki i języka.', 'Brand and language specific drafts.'),
                  t('Kolejka publikacji i kontrola formatów.', 'Publishing queue and format controls.'),
                  t('Pomiar konwersji i anomalii.', 'Conversion and anomaly analysis.'),
                  t('Propozycje budżetów reklam.', 'Ad budget recommendations.'),
                ][roles.indexOf(r)]
              }
            </p>
            {!agent.online ? (
              <button
                className="oa-main"
                onClick={() => {
                  u.install(r)
                  close()
                }}
              >
                {t('Dodaj ', 'Add ') + titles[r] + ' Agent'}
              </button>
            ) : (
              <>
                <Toggle
                  label={t('Połącz z rdzeniem', 'Core link')}
                  on={agent.linked}
                  act={() => patch({ linked: !agent.linked })}
                />
                <Toggle
                  label={t('Uprawnienie operacyjne', 'Agent permission')}
                  on={agent.grant}
                  act={() => patch({ grant: !agent.grant })}
                />
                <div className="oa-caption">{t('Dozwolone marki', 'Allowed brands')}</div>
                <div className="oa-grid">{tiles(agent.allow)}</div>
                <button onClick={() => patch({ online: false })}>
                  <Power />
                  {t('Odłącz jednostkę', 'Deactivate unit')}
                </button>
                <button
                  className="oa-main oa-stick"
                  onClick={() => {
                    u.camera()
                    u.pick(r)
                  }}
                >
                  {t('Pokaż jednostkę', 'Focus unit')}
                </button>
              </>
            )}
          </>
        )
      }
      case 'rules':
        return (
          <>
            <p>
              {t(
                'Zmień wykrywanie tematów i ich odbiorców. Konto źródłowe ogranicza dostęp do danych.',
                'Set topic matching and destination. The source account restricts data access.',
              )}
            </p>
            {brands.map((b) => (
              <div key={b} className="oa-pair">
                <label style={{ flex: 1 }} className="oa-field">
                  {names[b]}
                  <input
                    value={s.keywords[b]}
                    maxLength={160}
                    onChange={(e) =>
                      update((x) => {
                        x.keywords[b] = e.target.value
                        record(x, 'keywords · ' + b)
                      })
                    }
                  />
                </label>
                <label style={{ width: '43%' }} className="oa-field">
                  {t('Odbiorca', 'Destination')}
                  <select
                    value={s.routing[b]}
                    onChange={(e) => {
                      const val = e.target.value as Brand
                      update((x) => {
                        x.routing[b] = val
                        record(x, b + ' → ' + val)
                      })
                    }}
                  >
                    {brands.map((v) => (
                      <option key={v} value={v}>
                        {names[v]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            ))}
            <label className="oa-field">
              {t('Pilność', 'Urgency')}
              <input
                value={s.fast}
                onChange={(e) => {
                  const v = e.target.value
                  update((x) => {
                    x.fast = v
                    record(x, 'urgency')
                  })
                }}
              />
            </label>
            <label className="oa-field">
              Lead
              <input
                value={s.leadWords}
                onChange={(e) => {
                  const v = e.target.value
                  update((x) => {
                    x.leadWords = v
                    record(x, 'leads')
                  })
                }}
              />
            </label>
            <Toggle
              label={t('Wykrywaj duplikaty', 'Detect duplicates')}
              on={s.dedup}
              act={() =>
                update((x) => {
                  x.dedup = !x.dedup
                  record(x, 'dedup ' + x.dedup)
                })
              }
            />
            <Toggle
              label={t('Zawsze pytaj o markę', 'Always ask for a brand')}
              on={s.manual}
              act={() =>
                update((x) => {
                  x.manual = !x.manual
                  record(x, 'manual ' + x.manual)
                })
              }
            />
            <details>
              <summary>{t('Kanały demonstracyjne', 'Demo channels')}</summary>
              <div className="oa-grid">
                {channels.map((c) => (
                  <Toggle
                    key={c}
                    label={c}
                    on={s.sources[c]}
                    act={() =>
                      update((x) => {
                        x.sources[c] = !x.sources[c]
                        record(x, c + ' ' + x.sources[c])
                      })
                    }
                  />
                ))}
              </div>
            </details>
            <button
              onClick={() =>
                update((x) => {
                  x.keywords = { ...dictionary }
                  x.routing = { ...Object.fromEntries(brands.map((b) => [b, b])) } as StateMap
                  x.manual = false
                  x.dedup = true
                  channels.forEach((a) => (x.sources[a] = true))
                  record(x, 'routing reset')
                })
              }
            >
              <RotateCcw />
              {t('Przywróć routing', 'Restore routing')}
            </button>
            <button
              className="oa-main oa-stick"
              onClick={() => {
                if (job?.stage === 'review' || job?.reason)
                  jobAction((x, j) => {
                    if (j.stage === 'review') correct(x, j)
                    run(x, j, en)
                  })
                close()
              }}
            >
              {t('Zastosuj reguły', 'Apply rules')}
            </button>
          </>
        )
      case 'route':
        if (a)
          return (
            <>
              <div className="oa-note">
                <b>
                  {a.source} · {a.id}
                </b>
                {a.text}
              </div>
              <p>
                {a.reason === 'isolation'
                  ? t(
                      'Niewłaściwa marka. System zablokował dostęp do treści. Popraw regułę lub wybierz konto źródłowe.',
                      'Wrong company. Access blocked. Correct the rule or choose the source account.',
                    )
                  : t(
                      'Kilka pasujących tematów lub brak pewności. Tylko uprawniona marka może otrzymać zgłoszenie.',
                      'Ambiguous topic. Only an authorized company can receive this request.',
                    )}
              </p>
              <div className="oa-grid">
                {brands.map((b) => (
                  <button
                    key={b}
                    data-brand={b}
                    onClick={() => {
                      jobAction((x, j) => {
                        reviewRoute(x, j, b)
                        if (j.stage !== 'review') run(x, j, en)
                      }, a.id)
                      if (a.scope.includes(b)) close()
                    }}
                  >
                    {names[b]}
                    {a.scope.includes(b) ? <ArrowRight /> : <LockKeyhole />}
                  </button>
                ))}
              </div>
              {link('rules')}
            </>
          )
        break
      case 'decision':
        if (a) return <DecisionPanel u={u} a={a} />
        break
      case 'inspect':
        if (a) return <Flight u={u} a={a} />
        break
      case 'lab':
        return <Sandbox u={u} />
      case 'history':
        return (
          <>
            <Row label={t('Czas symulacji', 'Simulation time')} v={metrics.elapsed + ' s'} />
            <div className="oa-grid">
              {link('rules')}
              {link('lab')}
              {link('budget')}
              {link('brands')}
            </div>
            {g.reached >= 4 && (
              <button disabled={locked} onClick={openFactory}>
                <Workflow />
                Automation Factory · {g.factory.serial}
              </button>
            )}
            {m >= 8 &&
              g.surge[m === 8 ? 'wave' : 'fault'].jobs.slice(0, 8).map((j) => (
                <button
                  key={j.id}
                  onClick={() => {
                    if (m === 10) u.move(9)
                    else close()
                    u.show(j.id)
                  }}
                >
                  {j.id} · {j.brand} · {j.status}
                  <ChevronRight />
                </button>
              ))}
            {s.jobs.slice().reverse().map(ticket)}
            {!s.jobs.length && link('incoming')}
            {g.studio.audit.length > 0 && (
              <details>
                <summary>Social Media / Ads</summary>
                <pre>{JSON.stringify(g.studio.audit.slice(-10), null, 2)}</pre>
              </details>
            )}
            <details>
              <summary>{t('Dziennik zdarzeń', 'Audit log')}</summary>
              <pre>{s.log.slice().reverse().join('\n') || '—'}</pre>
            </details>
          </>
        )
      case 'map':
        return (
          <>
            <div className="oa-caption">05 · The Orchestrator</div>
            {link('missions')}
            {link('brands')}
            <button
              onClick={() => {
                u.camera()
                u.zoom(true)
              }}
            >
              <Network />
              {t('Pokaż ekosystem', 'View ecosystem')}
            </button>
            {worlds}
          </>
        )
      case 'brands':
        return (
          <>
            <p>
              {t(
                'Kolejki są rozdzielone według marki. B-CRM jest tutaj demonstracyjną warstwą obsługi leadów.',
                'Queues are separated by brand. B-CRM represents a simulated lead layer.',
              )}
            </p>
            {brands.map((b) => (
              <button key={b} className="oa-row" onClick={() => open('brand:' + b)}>
                <strong>
                  {names[b]}
                  <small>
                    {s.queue[b].length} · {t('przyjęte', 'routed')}
                  </small>
                </strong>
                <ChevronRight />
              </button>
            ))}
          </>
        )
      case 'brand':
        return (
          <>
            <p>
              {
                {
                  cardevo: t('Karty Wallet i programy lojalnościowe.', 'Wallet cards and loyalty programs.'),
                  starcars: t('Import, kalkulacje i oferty.', 'Imports, calculations and quotes.'),
                  energy: t('Zapotrzebowanie, fotowoltaika i magazyny.', 'Demand, solar and storage.'),
                  dev: t('Strony, CRM i automatyzacja.', 'Websites, CRM and automation.'),
                }[brand]
              }
            </p>
            <Row label="B-CRM · DEMO" v={s.leads[brand].length} />
            {s.leads[brand].map((l) => (
              <div key={l.id} className="oa-note">
                <b>
                  {l.id} · {l.rep}
                </b>
                {l.ref} · {t('termin', 'due')} T+{l.due}s
              </div>
            ))}
            {s.jobs.filter((a) => a.brand === brand).map(ticket)}
            {link('brands')}
            {link('lab')}
          </>
        )
      case 'missions':
        return (
          <>
            <small className="oa-caption">One intelligence. Multiple businesses. Infinite workflows.</small>
            {steps.map((step, i) => (
              <button
                key={i}
                className="oa-row"
                data-step={i + 1}
                disabled={g.reached < i + 1}
                aria-pressed={m === i + 1}
                onClick={() => u.move(i + 1)}
              >
                <strong>
                  {i === 9 ? '✓' : '0' + (i + 1)} · {step}
                </strong>
                {g.reached < i + 1 ? <LockKeyhole /> : g.reached > i + 1 ? <Check /> : <ChevronRight />}
              </button>
            ))}
          </>
        )
      case 'settings':
        return (
          <>
            <label className="oa-field">
              {t('Język', 'Language')}
              <select value={en ? 'en' : 'pl'} onChange={(e) => u.lang(e.target.value === 'en')}>
                <option value="pl">Polski</option>
                <option value="en">English</option>
              </select>
            </label>
            <label className="oa-field">
              {t('Grafika', 'Graphics')}
              <select value={u.quality} onChange={(e) => u.graphics(e.target.value)}>
                {['Auto', 'Performance', 'Balanced', 'Ultra'].map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </label>
            <Toggle label={t('Animacje', 'Motion')} on={u.motion} act={() => u.animate(!u.motion)} />
            <Toggle label={t('Wibracje', 'Haptics')} on={u.vibration} act={() => u.vibe(!u.vibration)} />
            <p>
              {t(
                'Obracaj kamerę przeciągnięciem lub strzałkami. Zbliżenie zmienisz gestem, kółkiem myszy lub klawiszami + i −. Zapis jest lokalny.',
                'Drag or use arrows to orbit. Zoom with a pinch, wheel or + and − keys. Progress is local.',
              )}
            </p>
            {link('reset')}
          </>
        )
      case 'reset':
        return (
          <>
            <p>
              {t(
                'Zostaną usunięte zespoły, symulowane operacje i postęp tylko w tym rozdziale.',
                'Clear this chapter’s teams, simulated operations and progress.',
              )}
            </p>
            <button className="oa-main" onClick={u.restart}>
              <RotateCcw />
              {t('Zacznij od nowa', 'Start over')}
            </button>
            <button onClick={close}>{t('Anuluj', 'Cancel')}</button>
          </>
        )
      case 'budget':
        return (
          <>
            <Row label={t('Łącznie', 'Total')} v={metrics.cost + ' u'} />
            <Row label={t('Obsługa zapytań', 'Inbox')} v={s.jobs.reduce((n, j) => n + j.paid, 0) + ' u'} />
            <Row label="Workflow" v={g.factory.stats.cost + ' u'} />
            <Row label={t('Czas wirtualny', 'Virtual time')} v={metrics.elapsed + ' s'} />
            <p>
              {t(
                'Jednostki u są umowne. Przykładowo odczyt kosztuje 1 u, klasyfikacja 2 u, a szkic 3 u. Czas wynika z liczby kroków i kosztu symulacji.',
                'Units are fictional. Reading costs 1 u, classification 2 u and drafting 3 u. Time depends on steps and simulated cost.',
              )}
            </p>
            <button disabled={g.reached < 8} onClick={() => u.move(8)}>
              08 · Cost & Performance Lab <ChevronRight />
            </button>
            {link('history', 'Inspector')}
          </>
        )
      case 'summary':
        return (
          <>
            <div className="oa-caption">09 / 09 · {t('Wyniki symulacji', 'Simulation results')}</div>
            <h3>{t('Cztery marki pod kontrolą', 'Four companies in sync')}</h3>
            <Row label={t('Obsłużone zdarzenia', 'Processed events')} v={metrics.processed} />
            <Row label={t('Duplikaty', 'Duplicates')} v={metrics.duplicates} />
            <Row label={t('Akceptacje człowieka', 'Human approvals')} v={metrics.approved} />
            <Row
              label={t('Koszt i czas symulacji', 'Simulation cost and time')}
              v={metrics.cost + ' u · ' + metrics.elapsed + ' s'}
            />
            <Row
              label={t('Naprawione blokady routingu i integracji', 'Resolved routing and integration blocks')}
              v={s.repaired + u.surgeErrors}
            />
            <Row label={t('Wykonania grafu', 'Graph runs')} v={g.factory.serial} />
            <details>
              <summary>{t('Technologie i decyzje', 'Technologies and decisions')}</summary>
              <p>
                {t(
                  'W grze zastosowałeś routing według intencji, kontrolę dostępu, deduplikację i kolejkę z ponawianiem żądań.',
                  'In the game you applied intent routing, access checks, deduplication and a queue with retries.',
                )}
              </p>
              <Row
                label={t('Szkice zatwierdzone / odrzucone', 'Drafts approved / rejected')}
                v={
                  s.jobs.filter((j) => j.approved).length +
                  ' / ' +
                  s.jobs.filter((j) => j.stage === 'rejected').length
                }
              />
              <Row
                label={t('Jednostki w szczycie', 'Workers under load')}
                v={Object.values(g.surge.wave.policy.workers).reduce((a, b) => a + b, 0)}
              />
              <Row label="Circuit breaker" v={g.surge.fault.policy.breaker ? 'ON' : 'OFF'} />
              <Row label={t('Limit ponowień', 'Retry limit')} v={g.surge.fault.policy.retries} />
            </details>
            <details>
              <summary>{t('Workflow i decyzje', 'Workflow and decisions')}</summary>
              <p>{g.factory.nodes.map((n) => n.kind).join(' → ')}</p>
              <pre>{s.log.slice(-14).join('\n')}</pre>
            </details>
            <p>
              {t(
                'Ta gra łączy obsługę zapytań, projektowanie przepływów, integracje i kontrolę dostępu. Panel projektu oddziela udokumentowane realizacje Kacpra od scenariuszy gry.',
                'The game connects enquiries, workflow design, integration and permissions. Project details separate documented work from game scenarios.',
              )}
            </p>
            <div className="oa-grid">
              {link('project')}
              {link('history', 'Inspector')}
              <button
                onClick={() => {
                  close()
                  u.toggleDev()
                }}
              >
                Developer Vision
              </button>
              {link('reset')}
            </div>
            {worlds}
          </>
        )
      case 'project':
        return <Evidence en={en} id="project" />
      case 'tech':
        return <Evidence en={en} id={id} />
    }
    return <button onClick={close}>OK</button>
  }
  return (
    <Sheet title={headers[k] || 'Orchestrator'} en={en} close={close}>
      {body()}
    </Sheet>
  )
}
type StateMap = Record<Brand, Brand>
