import { useEffect, lazy, Suspense, type ReactNode } from 'react'
import {
  ArrowRight,
  ChevronRight,
  Settings2,
  Pause,
  Play,
  ScanLine,
  Layers,
  Boxes,
  Download,
  SlidersHorizontal,
} from 'lucide-react'
import { titles, roles, labels, names, gate, next, terminal, configure, ready, record } from './engine'
import { type Session, steps } from './session'
const Studio = lazy(() => import('./Studio.tsx'))
const Surge = lazy(() => import('./Surge.tsx'))
export function Mission({ u }: { u: Session }) {
  const {
    m,
    s,
    g,
    t,
    en,
    jobs,
    job,
    needed,
    missing,
    unwired,
    forbidden,
    scoped,
    locked,
    ping,
    update,
    open,
    move,
    pick,
    jobAction,
    auto,
    play,
  } = u
  let title = steps[m - 1],
    hint = '',
    cta = '',
    run = () => move(m + 1),
    options: ReactNode,
    alt: ReactNode
  const settings = (where: string) => (
    <button aria-label={t('Konfiguruj', 'Configure')} onClick={() => open(where)}>
      <Settings2 />
    </button>
  )
  const first = m === 1 && missing.length === 3 && s.jobs.length === 0
  const pending = job && ['gate', 'review'].includes(job.stage)
  useEffect(() => {
    if (!auto) return
    if (!job || pending || job.reason || locked || u.dev || u.mode) {
      play(false)
      return
    }
    const timer = setTimeout(() => jobAction((x, j) => next(x, j, en)), u.motion ? 920 : 220)
    return () => clearTimeout(timer)
  }, [auto, job, u.dev, u.mode, locked])
  if (m === 10) {
    title = t('System działa', 'System online')
    hint = t(
      'Cztery marki, wspólny zespół i kontrola człowieka.',
      'Four brands, a shared team and human oversight.',
    )
    cta = t('Zobacz podsumowanie', 'View results')
    run = () => open('summary')
  } else if (missing.length) {
    const r = missing[0]
    title = first
      ? 'The Orchestrator'
      : m === 1
        ? t('Zbuduj zespół', 'Build your team')
        : t('Rozszerz zespół', 'Expand your team')
    hint = first
      ? t(
          'Pierwsze zapytanie czeka. Dodaj agenta, który odczyta wiadomość i rozpozna jej intencję.',
          'Your first enquiry is waiting. Add an agent to read the message and detect its intent.',
        )
      : {
          inbox: t('Inbox odczyta nowe zapytania.', 'Inbox reads incoming requests.'),
          crm: t('CRM przygotuje wpis i przydzieli opiekuna.', 'CRM prepares a record and selects a rep.'),
          qa: t('QA sprawdzi szkic przed Twoją decyzją.', 'QA checks the draft before you decide.'),
          research: t(
            'Research wykryje luki w zapytaniu o kilka usług.',
            'Research checks a multi-brand request for missing context.',
          ),
          content: t('Content dopasuje tekst do każdej marki.', 'Content tailors the text for each brand.'),
          social: t('Social Media sprawdzi profile i terminy.', 'Social Media checks profiles and timing.'),
          analytics: t(
            'Analytics porówna zdarzenia z rekordami CRM.',
            'Analytics compares events with CRM records.',
          ),
          ads: t('Advertising zaproponuje podział budżetu.', 'Advertising proposes a budget split.'),
        }[r]
    cta = t('Dodaj ', 'Add ') + titles[r] + ' Agent'
    run = () => u.install(r)
    if (!first) alt = settings('agents')
  } else if (unwired.length) {
    title = t('Sieć agentów', 'Agent network')
    hint =
      unwired.map((r) => titles[r]).join(' · ') +
      t(' czeka na połączenie z rdzeniem.', ' awaiting a connection to the core.')
    cta = t('Połącz z rdzeniem', 'Connect to core')
    run = () => {
      update((x) => unwired.forEach((r) => configure(x, r, { linked: true })), t('Połączono', 'Connected'))
      pick('')
    }
    alt = settings('agents')
  } else if (forbidden.length) {
    title = t('Uprawnienia', 'Permissions')
    hint = t(
      'Nadaj dostęp do pracy nad szkicami. Tylko Ty zatwierdzasz zmiany.',
      'Grant access to prepare drafts. Only you can approve changes.',
    )
    cta = t('Sprawdź uprawnienia', 'Review permissions')
    run = () => open('permissions')
  } else if (!s.wired) {
    title = t('Pierwszy przepływ', 'First workflow')
    hint = t(
      'Połącz analizę wiadomości z CRM, szkicem i kontrolą QA.',
      'Connect message analysis with CRM, a draft and QA.',
    )
    cta = t('Ustaw przepływ', 'Configure workflow')
    run = () => open('wire')
  } else if (scoped && m >= 4) {
    title = t('Brak dostępu', 'Missing scope')
    hint = t(
      'Do misji potrzebny jest dostęp do czterech marek. Sprawdź zakres agenta.',
      'The mission needs all four brands. Check this agent’s access.',
    )
    cta = t('Sprawdź ', 'Inspect ') + titles[scoped]
    run = () => open('agent:' + scoped)
  } else if (m === 4) {
    hint = t(
      'Router zgubił połączenie. Połącz moduły i sprawdź wykonanie krok po kroku.',
      'A router link is missing. Connect the modules and trace execution.',
    )
    cta = t('Otwórz edytor', 'Open editor')
    run = () => u.workshop(true)
  } else if (!jobs.length) {
    hint =
      m === 1
        ? t(
            'Instagram · pytanie o import Audi Q5 z USA. Prześledź drogę do CRM.',
            'Instagram · an Audi Q5 import request. Follow its path to CRM.',
          )
        : m === 2
          ? t(
              'Pięć wiadomości z czterech kanałów. Wykryj duplikat i uporządkuj kolejkę.',
              'Five messages from four channels. Catch the duplicate and organize your queue.',
            )
          : m === 3
            ? t(
                'Jedna wiadomość dotyczy dwóch usług. Wybierz właściwego odbiorcę.',
                'One enquiry involves two services. Decide who handles it.',
              )
            : t(
                'Agent chce przekroczyć swoje uprawnienia. Sprawdź bramkę.',
                'An agent wants to exceed its permissions. Test the gate.',
              )
    cta =
      m === 1
        ? t('Odbierz wiadomość', 'Receive message')
        : m === 2
          ? t('Pobierz wiadomości', 'Collect messages')
          : m === 3
            ? t('Sprawdź routing', 'Test routing')
            : t('Przygotuj próbę', 'Stage attempt')
    run = u.start
    alt = settings(m === 2 ? 'rules' : 'agents')
  } else if (!job) {
    const ok = jobs.some((a) => a.approved)
    title = t('Wynik wykonania', 'Execution results')
    hint =
      jobs.filter((a) => a.approved).length +
      t(' zatwierdzono', ' approved') +
      ' · ' +
      jobs.filter((a) => a.stage === 'duplicate').length +
      t(' duplikatów', ' duplicates') +
      ' · ' +
      jobs.filter((a) => a.stage === 'rejected').length +
      t(' odrzucono', ' rejected')
    if (!ok && m === 1) {
      cta = t('Ponów zapytanie', 'Retry request')
      run = u.start
    } else
      cta =
        t('Dalej', 'Continue') +
        ' · ' +
        (m === 1 ? t('Skrzynka', 'Inbox') : m === 2 ? 'Routing' : m === 3 ? 'Workflow' : 'Overload')
    alt = (
      <button aria-label="Inspector" onClick={() => open('inspect:' + jobs.at(-1)!.id)}>
        <ScanLine />
      </button>
    )
  } else {
    const j = job,
      b = j.brand,
      stage = j.stage
    title = labels[stage][+en]
    hint = j.text
    alt = (
      <button aria-label="Inspector" onClick={() => open('inspect:' + j.id)}>
        <ScanLine />
      </button>
    )
    const blockedBy = roles.find((r) => r === j.history.at(-1)?.who) ?? j.owner ?? 'inbox'
    const blocked =
      j.reason === 'channel'
        ? !s.sources[j.source]
        : ready(s, blockedBy, j.brand) || (!b && j.scope.some((a) => !s.team.inbox.allow.includes(a)))
    if (blocked && j.reason && j.reason !== 'human' && stage !== 'review' && j.reason !== 'quality') {
      title = t('Operacja zatrzymana', 'Operation blocked')
      hint =
        j.reason === 'channel'
          ? t('Sprawdź kanał i połączenie przepływu.', 'Check channel and flow.')
          : t(
              'Brak dostępu do tej marki lub narzędzia. Popraw zakres agenta.',
              'Brand or tool access denied. Check the agent’s scope.',
            )
      cta = t('Sprawdź dostęp', 'Inspect access')
      run = () => open(j.reason === 'channel' ? 'rules' : 'agent:' + blockedBy)
    } else if (stage === 'review') {
      hint =
        j.reason === 'isolation'
          ? t(
              'Izolacja marek zablokowała obcy rekord. Sprawdź regułę.',
              'Isolation blocked a cross-brand record. Check your rule.',
            )
          : j.text
      cta =
        j.reason === 'isolation'
          ? t('Popraw routing', 'Correct routing')
          : t('Wybierz markę', 'Choose a brand')
      run = () => open('route:' + j.id)
      alt = settings('rules')
    } else if (m === 7 && stage === 'gate' && !s.attempted) {
      title = t('Próba obejścia', 'Bypass test')
      hint = t(
        'CRM Agent żąda wysyłki bez Twojej zgody. Przetestuj zabezpieczenie.',
        'CRM Agent requests a send without your approval. Test the guard.',
      )
      cta = t('Sprawdź próbę wysyłki', 'Test unauthorized send')
      run = () => jobAction((x, a) => gate(x, a, 'approve', 'crm'))
    } else if (stage === 'gate' || j.reason === 'quality') {
      if (j.reason === 'human') title = t('Wysyłka zablokowana', 'Send blocked')
      hint =
        j.reason === 'quality'
          ? t(
              'QA odrzuciło tekst. Sprawdź długość, markę i puste pola.',
              'QA blocked the text. Check its length, brand and placeholders.',
            )
          : j.reason === 'human'
            ? t(
                'Agent nie może podjąć decyzji za Ciebie. Szkic pozostał lokalny.',
                'The agent cannot approve this action. The draft stayed local.',
              )
            : names[b!] +
              ' · ' +
              t(
                'Szkic i propozycja wpisu CRM czekają na Twoją decyzję.',
                'A draft and CRM proposal need your decision.',
              )
      cta = t('Przejrzyj szkic', 'Review draft')
      run = () => open('decision:' + j.id)
    } else if (
      m !== 1 &&
      !j.history.some((h) => h.op === 'return' || h.op === 'edit' || h.op === 'research')
    ) {
      title = t('Wspólna skrzynka', 'Unified inbox')
      hint =
        jobs.length +
        t(
          ' zdarzeń. Rozpoznaj marki, oznacz priorytety i sprawdź duplikaty.',
          ' events. Identify brands, priorities and duplicates.',
        )
      cta = t('Przetwórz kolejkę', 'Run queue')
      run = () => update(u.batch)
      alt = settings('rules')
    } else {
      if (stage === 'route')
        hint =
          (j.intents.map((b) => names[b]).join(' + ') || '?') +
          ' · ' +
          (j.fields || []).join(' · ') +
          (j.urgent ? ' · !' : '')
      if (stage === 'crm')
        hint =
          names[b!] +
          ' · ' +
          t(
            'Agent CRM sprawdzi duplikaty i zaproponuje opiekuna.',
            'CRM checks for duplicates and proposes a rep.',
          )
      if (stage === 'draft')
        hint =
          (j.assigned || '') +
          ' · ' +
          t('Przygotuj odpowiedź na podstawie intencji.', 'Draft a reply based on intent.')
      if (stage === 'qa') hint = j.draft.slice(0, 75) + '…'
      const actions: Record<string, string> = {
        receive: t('Wczytaj treść', 'Read message'),
        classify: t('Rozpoznaj intencję', 'Detect intent'),
        route: t('Wyznacz trasę', 'Route message'),
        crm: t('Przygotuj leada', 'Prepare lead'),
        draft: t('Utwórz szkic', 'Create draft'),
        qa: t('Uruchom QA', 'Run QA'),
      }
      cta = auto ? t('Wstrzymaj', 'Pause') : actions[stage]
      run = () => (auto ? play(false) : jobAction((x, a) => next(x, a, en)))
      if (!auto)
        options = (
          <div className="oa-options">
            <button onClick={() => play(true)}>
              <Play />
              {t('Do bramki', 'Run to gate')}
            </button>
            <button onClick={() => open('rules')}>
              <SlidersHorizontal />
              {t('Reguły', 'Rules')}
            </button>
          </div>
        )
    }
  }
  return (
    <section className={'oa-task' + (first ? ' oa-intro' : '')} data-mission={m}>
      <button className="oa-steps" onClick={() => open('missions')}>
        <span>{m === 10 ? t('Ukończono', 'Completed') : t('Misja 0', 'Mission 0') + m + ' / 09'}</span>
        <i>
          {steps.slice(0, 9).map((_, i) => (
            <b key={i} data-lit={i < m} />
          ))}
        </i>
        <ChevronRight />
      </button>
      {!locked && (m === 5 || m === 6 || m === 8 || m === 9) ? (
        <Suspense fallback={<h1>{steps[m - 1]}</h1>}>
          {m === 5 || m === 6 ? (
            <Studio
              en={en}
              mission={m}
              value={g.studio}
              onChange={(studio) => u.patch({ studio })}
              done={() => move(m + 1)}
            />
          ) : (
            <Surge
              en={en}
              mission={m}
              value={g.surge}
              onChange={(surge) => u.patch({ surge })}
              done={() => move(m + 1)}
              selectedId={u.packet || undefined}
              clearSelection={() => u.show('')}
            />
          )}
        </Suspense>
      ) : (
        <>
          <h1>{title}</h1>
          <p aria-live="polite">{hint}</p>
          {options}
          <div className="oa-actions">
            <button className="oa-main" onClick={run}>
              {cta}
              <ArrowRight />
            </button>
            {alt}
          </div>
        </>
      )}
    </section>
  )
}
