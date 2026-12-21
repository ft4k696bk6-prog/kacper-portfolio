import { chapterMeta } from '../perspective/chapters'
import { ChapterLink } from '../engineering/ChapterLink'
import { profiles, resolveQuality } from '../quality'
import { experiencePath } from '../routes'
import { useEffect, useRef, useState, lazy, Suspense } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Check,
  Plus,
  Minus,
  Scan,
  CodeXml,
  Volume2,
  VolumeX,
  Settings,
  X,
  Target,
  Mail,
  Users,
  FileCheck2,
  Activity,
  ListTree,
  CircleAlert,
  RotateCcw,
  Boxes,
  Move3d,
  Info,
  PanelTop,
  ShieldCheck,
} from 'lucide-react'
import '../fonts.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-ext-500.css'
import './game.css'
import './trace.css'
import { read, write } from '../data'
import { isAudioEnabled, tone, toggleAudio } from '../sound'
import {
  channels,
  modules,
  summarize,
  createGame,
  reduce,
  logs,
  type Game,
  type Panel,
  type Action,
} from './engine'
import { stations, names, symbols, seq, type Mode, type Frame, type CameraAction } from './shared'
import { Pilot, Decision, Beacon, QuoteReview, type Result, type Place } from './Pilot'
import { advise, feedback } from './advisor'
import { Replay } from './Replay'
import { atDecision } from './history'
import { Journal } from './Journal'
import type { Stage } from './stage'
const Controls = lazy(() => import('./Controls'))
const Developer = lazy(() => import('./Developer'))
const LeadTrace = lazy(() => import('./LeadTrace'))
const slot = (i: number) => 'crm.v3.' + i
const restore = (i: number) => read<Game | null>(slot(i), null) ?? createGame(i)
type Dialog =
  | 'scenarios'
  | 'settings'
  | 'reset'
  | 'won'
  | 'help'
  | 'rollback'
  | 'project'
  | 'stats'
  | 'decision'
  | 'estimate'
  | 'lead-trace'
const intro = [
  [
    'Przywróć obsługę poczty i przygotuj ofertę dla studia jogi.',
    'Restore the email channel and quote a website for a yoga studio.',
  ],
  [
    'Połącz trzy źródła zapytań i przydziel pracę według specjalizacji.',
    'Connect three channels and route enquiries by specialty.',
  ],
  [
    'Napraw dane z formularza i przepływ zadań po migracji.',
    'Repair field mapping and routing after the migration.',
  ],
]
const storageKey = 'crm.active'
function Operations() {
  const [game, update] = useState(() => restore(read(storageKey, 0)))
  const [guided, guide] = useState(() => read('crm.guide', true))
  const [unlocked, unlock] = useState(
    () => read('crm.exploration', false) || [0, 1, 2].some((i) => summarize(restore(i), true).won),
  )
  const [haptic, buzz] = useState(() => read('crm.vibrate', false))
  const [destination, placeAt] = useState<Place>(() =>
    game.tick === 0 && game.scenario === 0 ? 'room' : 'work',
  )
  const [ack, report] = useState<Result | null>(null)
  const [depart, leaving] = useState<Panel | null>(null)
  const departure = useRef<number>(0)
  const [panel, show] = useState<Mode>(null)
  const [modal, dialog] = useState<Dialog | null>(null)
  const [pending, patch] = useState(-1)
  const [node, setNode] = useState(0)
  const [pl, switchLang] = useState(() => read('pl', true))
  const [sound, setSound] = useState(isAudioEnabled)
  const [still, motion] = useState(() =>
    read('still', matchMedia('(prefers-reduced-motion: reduce)').matches),
  )
  const [preference, level] = useState(() => read<number>('opsQuality', -1))
  const quality = preference < 0 ? profiles.indexOf(resolveQuality('Auto')) : preference
  const [failed, fail] = useState(false)
  const [cursor, seek] = useState(-1)
  const replay = cursor >= 0 && panel === 'logs'
  const view = replay ? atDecision(game, cursor) : game
  const [plan, layout] = useState(false)
  const [viewport, mark] = useState(false)
  const [expanded, expand] = useState(false)
  const [event, notify] = useState(0)
  const engine = useRef<Stage | null>(null),
    timer = useRef<number>(0)
  const screen = useRef<HTMLDivElement>(null)
  const t = (p: string, e: string) => (pl ? p : e)
  const label = names(pl)
  const brief = summarize(game, pl)
  const recent = logs(game, pl)[0]
  const s = game.scenario
  const progress = Math.round((brief.progress * 100) / brief.total)
  const place = brief.won && destination !== 'map' ? 'room' : destination
  const pilot = guided && !panel
  const step = advise(game, pl, pending)
  const first = place === 'room' && s === 0 && game.tick === 0
  const inspecting = pilot && place === 'work' && !brief.won
  const atlas = pilot && place === 'map'
  const current = useRef<Frame>({
    game,
    pl,
    panel,
    node,
    still,
    quality,
    pending,
    plan: plan && !panel && !failed,
  })
  current.current = {
    game: view,
    pl,
    panel: replay ? null : inspecting ? (depart ?? step.panel) : panel,
    node,
    still,
    quality,
    pending,
    plan: (replay || atlas || (plan && !guided && !panel)) && !failed,
    guide:
      (inspecting || atlas) && !brief.won && !depart
        ? { station: step.panel, index: step.index, key: place + '-' + step.key }
        : undefined,
    replay,
  }
  const drawer = useRef<HTMLElement>(null),
    scroll = useRef<HTMLDivElement>(null)
  const win = useRef<HTMLDialogElement>(null)
  const TitleIcon = panel && panel !== 'dev' ? symbols[panel] : CodeXml
  const camera = (action: CameraAction) => engine.current?.control(action)
  function stopTravel() {
    clearTimeout(departure.current)
    leaving(null)
  }
  function move(dest: Place) {
    stopTravel()
    placeAt(dest)
    patch(-1)
    layout(false)
    report(null)
    tone(350, 0.14)
  }
  function flash(value: Result) {
    report(value)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      report(null)
      notify(0)
    }, 3300)
  }
  function switchGuide() {
    guide(!guided)
    write('crm.guide', !guided)
    move(brief.won ? 'room' : 'work')
    if (panel) open(null)
  }
  const guideToggle = (
    <button className="opt guide-toggle" aria-pressed={guided} onClick={switchGuide}>
      <span>
        {t('Prowadzenie', 'Guided play')}
        {!guided && <small> · {t('tryb swobodny', 'free play')}</small>}
      </span>
      <i />
    </button>
  )
  const open = (dest: Mode) => {
    if (dest !== panel) {
      stopTravel()
      if (dest) report(null)
      if (!dest && guided && place === 'map') placeAt('work')
      seek(-1)
      show(dest)
      patch(-1)
      expand(false)
      notify(0)
      tone(dest ? 360 : 190, 0.21)
    }
  }
  const choose = (i: number, reset = false) => {
    const fresh = reset ? createGame(i) : restore(i)
    move(i === 0 && fresh.tick === 0 ? 'room' : 'work')
    update(fresh)
    open(null)
    dialog(null)
    tone(460)
  }
  function send(a: Action) {
    patch(-1)
    const next = reduce(game, a)
    update(next)
    const success = summarize(next, pl).won
    const response = feedback(game, next, a, pl)
    stopTravel()
    if (pilot) {
      if (!still && !success && !failed && step.panel !== advise(next, pl, -1).panel) {
        leaving(step.panel)
        departure.current = window.setTimeout(() => leaving(null), 520)
      }
      placeAt(success ? 'room' : 'work')
    }
    if (haptic && navigator.vibrate)
      navigator.vibrate(response.error ? [22, 45, 22] : success ? [30, 40, 55] : 18)
    flash(response)
    if (success && !brief.won) {
      dialog('won')
      tone(735, 0.65)
    } else tone(response.error ? 124 : 465, 0.16)
    notify(next.events[0]?.id ?? 0)
  }
  function act() {
    if (brief.won) {
      dialog('won')
      return
    }
    if (place !== 'work') {
      move('work')
      return
    }
    if (step.choices) {
      dialog('decision')
      return
    }
    if (step.select != null) {
      stopTravel()
      patch(step.select)
      report(null)
      tone(300)
      if (haptic && navigator.vibrate) navigator.vibrate(12)
    } else if (step.action) send(step.action)
  }
  function interact() {
    if (atlas) move('work')
    else if (step.kind === 'approve' || step.kind === 'budget') dialog('estimate')
    else act()
  }
  function resume() {
    open(null)
    move(brief.won ? 'room' : 'work')
    if (brief.won) dialog('won')
  }
  const selectPhysical = useRef((i: number) => {})
  selectPhysical.current = (i: number) => {
    if (replay) return
    if (pilot) {
      if (depart) return
      if (place !== 'work' || brief.won) {
        if (i === -1) move('map')
        else if (stations[i] === step.panel) move('work')
        else open(stations[i])
      } else if (i === step.index) interact()
      else if (step.panel === 'flow' && pending >= 0 && i !== pending && i >= 0)
        send({ type: 'link', from: modules[pending], to: modules[i] })
      else if (step.panel === 'team' && step.choices) act()
      else {
        camera('reset')
        flash({ text: t('Wybierz podświetlone miejsce', 'Select the highlighted target'), error: true })
      }
      return
    }
    if (!panel) {
      if (i === -1) layout(true)
      else open(stations[i])
      return
    }
    if (panel === 'integrations') {
      const channel = channels[i]
      send({ type: 'channel', channel, on: !game.channels[channel] })
    }
    if (panel === 'team') {
      const worker = game.team[i]
      send({ type: 'staff', id: worker.id, available: !worker.available })
    }
    if (panel === 'flow') {
      if (pending === -1) {
        if (i !== 5) {
          patch(i)
          tone(300)
        }
      } else if (pending === i) {
        patch(-1)
      } else send({ type: 'link', from: modules[pending], to: modules[i] })
    }
  }
  const instructions =
    panel === 'flow'
      ? pending < 0
        ? t('Wybierz dwa moduły, aby je połączyć', 'Select two modules to connect them')
        : t('Moduł ', 'Module ') + seq(pending) + t(' → wybierz cel', ' → choose a target')
      : panel === 'integrations'
        ? t('Kliknij gniazdo, aby zmienić połączenie', 'Select a socket to toggle the connection')
        : panel === 'team'
          ? t('Wybierz monitor, aby zmienić dostępność', 'Select a screen to toggle availability')
          : t('Przeciągnij, aby obrócić model', 'Drag to orbit the model')
  useEffect(
    () => () => {
      clearTimeout(timer.current)
      clearTimeout(departure.current)
    },
    [],
  )
  function audio() {
    toggleAudio(!sound)
    setSound(!sound)
  }
  useEffect(() => {
    write(storageKey, s)
    write(slot(s), game)
    if (brief.won) {
      unlock(true)
      write('crm.exploration', true)
      const done = read<number[]>('done', [])
      if (!done.includes(2)) write('done', [...done, 2])
    }
  }, [game])
  useEffect(() => {
    document.documentElement.lang = pl ? 'pl' : 'en'
    document.documentElement.toggleAttribute('data-still', still)
    write('pl', pl)
    write('still', still)
    write('opsQuality', preference)
    document.title = pl ? chapterMeta('ops').title : 'B-CRM · Operations center — Bernecki World'
  }, [pl, still, preference])
  useEffect(() => {
    if (modal) win.current?.showModal()
    else win.current?.close()
  }, [modal])
  useEffect(() => {
    if (panel) {
      scroll.current?.scrollTo(0, 0)
      drawer.current?.focus({ preventScroll: true })
    }
  }, [panel])
  useEffect(() => {
    let active = true
    import('./stage')
      .then(({ stage }) => {
        if (!active) return
        engine.current = stage(
          screen.current!,
          () => current.current,
          setNode,
          (i) => selectPhysical.current(i),
          () => fail(true),
        )
        mark(true)
      })
      .catch(() => { if (active) fail(true) })
    return () => {
      active = false
      engine.current?.dispose()
    }
  }, [])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (modal || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return
      if (e.key === 'Escape') {
        if (panel) open(null)
        else if (guided) move(place === 'room' ? 'work' : 'room')
        else layout(false)
        return
      }
      if (/input|select|textarea/i.test((e.target as HTMLElement).tagName)) return
      if (e.key >= '1' && e.key <= '6') open(stations[+e.key - 1])
      if (pilot && e.key.toLowerCase() === 'm') move(atlas ? 'work' : 'map')
      if (e.key.toLowerCase() === 'v') open(panel === 'dev' ? null : 'dev')
      if (e.key === 'ArrowLeft' || e.key === 'a') camera('left')
      if (e.key === 'ArrowRight' || e.key === 'd') camera('right')
      if (e.key === '+' || e.key === '=') camera('in')
      if (e.key === '-') camera('out')
      if (e.key.toLowerCase() === 'r') camera('reset')
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [panel, modal, guided, place])
  const close = t('Zamknij', 'Close')

  const missionTitle = t('Scenariusz', 'Scenario')
  const settings = t('Ustawienia', 'Settings')
  const dialogTitles: Record<Dialog, string> = {
    estimate:
      step.kind === 'budget'
        ? t('Propozycja korekty', 'Proposed change')
        : t('Podgląd oferty', 'Quote preview'),
    decision: step.title,
    'lead-trace': t('Ślad zgłoszenia', 'Enquiry trace'),
    project: t('O projekcie', 'About B-CRM'),
    stats: t('Stan firmy', 'Company status'),
    settings,
    rollback: t('Przywrócić stan?', 'Restore this state?'),
    reset: t('Od nowa?', 'Start over?'),
    scenarios: t('Misje', 'Missions'),
    won: t('Misja ukończona', 'Mission complete'),
    help: t('Cel misji', 'Mission objective'),
  }
  const next = () => (brief.won ? dialog('won') : open(brief.next))
  const currentIntro = intro[s][pl ? 0 : 1]
  function station(k: Panel) {
    const Icon = symbols[k]
    const count = k === 'inbox' ? brief.unread : 0
    return (
      <button
        key={k}
        className={'station ' + k}
        aria-label={label[k]}
        title={label[k]}
        data-panel={k}
        data-here={panel === k}
        data-next={k === brief.next && !brief.won}
        onClick={() => open(k)}
      >
        <Icon />
        <span>{label[k]}</span>
        {count > 0 && <b>{count}</b>}
        <i />
      </button>
    )
  }
  const progressLine = (
    <div
      className="meter"
      role="progressbar"
      aria-label={missionTitle}
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <i style={{ width: progress + '%' }} />
    </div>
  )
  return (
    <div
      className={
        'ops ' +
        (pilot
          ? 'pilot ' + (atlas ? 'atlas-view' : inspecting ? 'at-work' : 'in-room') + ' '
          : guided
            ? 'in-tools '
            : '') +
        (panel ? 'focused ' : '') +
        (panel === 'dev' ? 'developer ' : '') +
        (expanded ? 'expanded ' : '') +
        (failed ? 'fallback' : replay ? 'reviewing' : !pilot && current.current.plan ? 'plan' : '')
      }
    >
      <div className="room" aria-hidden="true">
        <div className="photograph" />
        <div className="falloff" />
      </div>
      <div ref={screen} className="screen">
        {(inspecting || atlas) && !brief.won && !depart && !failed && (
          <Beacon
            run={interact}
            reset={() => camera('reset')}
            label={
              atlas
                ? label[step.panel]
                : step.panel === 'offers'
                  ? t('Szczegóły oferty', 'Quote details')
                  : step.cta
            }
          />
        )}
      </div>
      <header className="opbar">
        <div className="opbrand">
          <img src="/mark.svg" alt="" />
          <strong>B-CRM</strong>
          <i />
          {t('Centrum operacyjne', 'Operations center')}
        </div>
        <div className="optools">
          <ChapterLink en={!pl} id="b-crm"/>
          <button
            className="dv-switch"
            title="Developer Vision (V)"
            aria-label="Developer Vision"
            aria-pressed={panel === 'dev'}
            onClick={() => open(panel === 'dev' ? null : 'dev')}
          >
            <CodeXml size={19} />
            <span>Developer Vision</span>
            <i />
          </button>
          <button
            className="opicon op-trace-trigger"
            title={dialogTitles['lead-trace']}
            aria-label={dialogTitles['lead-trace']}
            onClick={() => dialog('lead-trace')}
          >
            <ListTree size={19} />
          </button>
          <div className="barline" />
          <button className="opicon" onClick={audio} aria-label={t('Dźwięk', 'Sound')} aria-pressed={sound}>
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            className="opicon"
            title={settings}
            aria-label={settings}
            onClick={() => dialog('settings')}
          >
            <Settings />
          </button>
          <a className="worldlink" href={experiencePath} aria-label={t('Wróć do świata', 'Back to world')}>
            <ArrowLeft size={17} />
            <span>{t('Wróć do świata', 'Back to world')}</span>
          </a>
        </div>
      </header>
      {pilot ? (
        <Pilot
          {...{
            game,
            step,
            pl,
            place,
            first,
            viewport,
            failed,
            result: ack,
            title: brief.title,
            progress,
            act,
            move,
            open,
            camera,
            sheet: dialog,
          }}
        />
      ) : !panel ? (
        <main>
          <div className="task">
            <button className="chapter" onClick={() => dialog('scenarios')}>
              <Target size={17} />
              {missionTitle} {seq(s)} <em>/ 03</em>
              <ChevronDown size={16} />
            </button>
            <h1>{brief.title}</h1>
            <p>
              {brief.won
                ? t('Wszystkie sprawy zamknięte.', 'All cases closed.')
                : brief.progress === 0
                  ? currentIntro
                  : brief.objective}
            </p>
            <div className="progressline">
              {progressLine}
              <b>{progress}%</b>
            </div>
            <button className="primary-op ops-next" onClick={next}>
              {brief.won
                ? t('Podsumowanie', 'Summary')
                : {
                    integrations: t('Otwórz integracje', 'Open integrations'),
                    inbox: t('Otwórz skrzynkę', 'Open inbox'),
                    team: t('Zarządzaj zespołem', 'Manage team'),
                    flow: t('Połącz moduły', 'Connect modules'),
                    offers: t('Sprawdź ofertę', 'Review quote'),
                    logs: label.logs,
                  }[brief.next]}
              <ArrowRight size={17} />
            </button>
          </div>
          <button
            className="live-time"
            title={t('Czas symulacji', 'Simulation clock')}
            onClick={() => dialog('help')}
          >
            <i />
            {t('Symulacja', 'Simulation')}
            <b>{recent?.time || '09:00'}</b>
            <Info size={14} />
          </button>
          <nav
            key={current.current.plan ? 'floor' : 'dashboard'}
            className={current.current.plan ? 'plan-pins' : 'hotspots'}
            aria-label={t('Stanowiska', 'Stations')}
          >
            {current.current.plan
              ? stations.map((k) => {
                  const Icon = symbols[k]
                  return (
                    <button
                      id={'plan-' + k}
                      key={k}
                      className="plan-tag"
                      data-panel={k}
                      aria-label={label[k]}
                      title={label[k]}
                      data-fault={game.messages.some((m) => m.fault?.panel === k)}
                      onClick={() => open(k)}
                    >
                      <Icon size={15} />
                      <span>{label[k]}</span>
                    </button>
                  )
                })
              : stations.slice(0, 5).map(station)}
          </nav>
          <footer className="opfoot">
            <div className="numbers">
              {(
                [
                  [Mail, t('Zapytania', 'Enquiries'), game.messages.length, 'inbox'],
                  [Users, t('Leady', 'Leads'), brief.leads, 'team'],
                  [FileCheck2, t('Oferty', 'Quotes'), brief.offers, 'offers'],
                  [CircleAlert, t('Problemy', 'Issues'), brief.blocked, 'logs'],
                ] as const
              ).map(([Icon, name, val, k], i) => (
                <button onClick={() => open(k)} className={i === 3 && val ? 'alert' : ''} key={k}>
                  <Icon />
                  <span>{name}</span>
                  <b>{val}</b>
                </button>
              ))}
            </div>
            <button className="oplog" data-panel="logs" onClick={() => open('logs')}>
              <div>
                <Activity size={21} />
              </div>
              <b>{label.logs}</b>
              <small>{recent?.text || t('Oczekiwanie na zdarzenia', 'Listening for events')}</small>
              <ChevronRight size={18} />
            </button>
          </footer>
        </main>
      ) : (
        <>
          <aside
            className="opdrawer"
            ref={drawer}
            tabIndex={-1}
            aria-label={panel === 'dev' ? 'Developer Vision' : label[panel]}
          >
            <div className="ophd">
              <TitleIcon size={21} />
              <h1>{panel === 'dev' ? 'Developer Vision' : label[panel]}</h1>
              <button
                className="opicon grow"
                onClick={() => expand(!expanded)}
                aria-label={t('Zmień wysokość', 'Resize panel')}
              >
                <PanelTop />
              </button>
              <button className="ops-close opicon" aria-label={close} onClick={() => open(null)}>
                <X />
              </button>
            </div>
            {guided && (
              <button className="pilot-return" onClick={resume}>
                <Target size={17} />
                {t('Wróć do zadania', 'Resume task')}
                <span>{progress}%</span>
              </button>
            )}
            {!guided && panel !== 'dev' && !replay && (
              <div className="guide">
                <button className="guide-status" onClick={() => dialog('scenarios')}>
                  <Target size={15} />
                  {brief.title} <ChevronDown size={15} />
                  {progressLine}
                  {progress}%
                </button>
                <button
                  className="ops-next"
                  onClick={() => (panel === brief.next && !brief.won ? dialog('help') : next())}
                >
                  <span>{brief.won ? t('Zobacz podsumowanie', 'View summary') : brief.objective}</span>
                  {panel !== brief.next && !brief.won && <small>{label[brief.next]}</small>}
                  {panel === brief.next && !brief.won ? <Info size={16} /> : <ArrowRight size={17} />}
                </button>
              </div>
            )}
            <div className="opscroll" ref={scroll}>
              <Suspense fallback={<div className="pending">···</div>}>
                {panel === 'dev' ? (
                  <Developer {...{ pl, game, node, setNode }} />
                ) : panel === 'logs' ? (
                  <>
                    <Replay {...{ pl, game, view, cursor, seek }} restore={() => dialog('rollback')} />
                    <Journal {...{ pl, game: view, open }} />
                  </>
                ) : (
                  <Controls
                    initialId={guided ? step.id : undefined}
                    key={panel}
                    {...{ game, pl, panel, send, open }}
                  />
                )}
              </Suspense>
            </div>
            {panel !== 'dev' && (
              <nav className="stationbar" aria-label={t('Stanowiska', 'Stations')}>
                {stations.map(station)}
              </nav>
            )}
          </aside>
          <div className="capture-label">
            <small>
              {replay
                ? t('Historia decyzji', 'Decision history')
                : panel === 'dev'
                  ? t('Model techniczny', 'Technical model')
                  : t('Stanowisko', 'Station') + ' / ' + seq(stations.indexOf(panel))}
            </small>
            <b>
              {replay
                ? view.events[0].time
                : panel === 'dev'
                  ? [
                      'Frontend',
                      'API',
                      t('Baza danych', 'Database'),
                      t('Logika biznesowa', 'Business logic'),
                      'Webhooks',
                    ][node]
                  : label[panel]}
            </b>
          </div>
          {panel === 'dev' && (
            <div className="graphlabels">
              {['UI', 'API', 'SQL', 'RBAC', 'HTTP'].map((l, i) => (
                <button key={i} id={'pin' + i} onClick={() => setNode(i)} aria-pressed={node === i}>
                  {l}
                </button>
              ))}
            </div>
          )}
          {!failed && (
            <div className={'model-tip' + (pending >= 0 ? ' selecting' : '')}>
              <Move3d size={16} />
              {replay
                ? t('Podgląd stanu firmy', 'Company state preview') + ' · ' + view.events[0].time
                : instructions}
            </div>
          )}
          {event !== 0 && recent && panel !== 'dev' && (
            <button
              className={'notice ' + (ack ? (ack.error ? 'error' : 'ok') : recent.level)}
              key={event}
              role="status"
              onClick={() => open('logs')}
            >
              <Activity size={16} />
              {ack?.text ?? recent.text}
              <ChevronRight size={14} />
            </button>
          )}
        </>
      )}
      {pilot ? null : failed ? (
        <span className="op-fallback">{t('Tryb 2D', '2D mode')}</span>
      ) : (
        <div className="camera-tools" hidden={!viewport}>
          {!panel && (
            <button
              className="plan-switch"
              aria-label={t('Plan 3D', '3D floor plan')}
              aria-pressed={plan}
              onClick={() => {
                layout(!plan)
                tone(325)
              }}
            >
              <Boxes size={17} />
              <span>{plan ? t('Pulpit', 'Overview') : t('Plan 3D', '3D view')}</span>
            </button>
          )}
          {(
            [
              [Minus, 'out', t('Oddal', 'Zoom out')],
              [Scan, 'reset', t('Wycentruj', 'Reset view')],
              [Plus, 'in', t('Przybliż', 'Zoom in')],
            ] as const
          ).map(([Icon, k, title]) => (
            <button key={k} title={title} aria-label={title} onClick={() => camera(k)}>
              <Icon size={16} />
            </button>
          ))}
        </div>
      )}
      <dialog
        data-sheet={modal}
        aria-labelledby="dialog-title"
        ref={win}
        onClick={(e) => {
          if (e.target === win.current) dialog(null)
        }}
        onCancel={() => dialog(null)}
      >
        {modal && (
          <section>
            <div className="modaltitle">
              <h2 id="dialog-title">{dialogTitles[modal]}</h2>
              <button className="opicon" aria-label={close} onClick={() => dialog(null)}>
                <X />
              </button>
            </div>
            {modal === 'lead-trace' ? (
              <Suspense fallback={<p role="status">{t('Odczytuję lokalne zdarzenia…', 'Reading local events…')}</p>}>
                <LeadTrace game={game} pl={pl} />
              </Suspense>
            ) : modal === 'estimate' ? (
              <QuoteReview
                {...{ game, step, pl }}
                edit={() => {
                  dialog(null)
                  open('offers')
                }}
                commit={() => {
                  dialog(null)
                  act()
                }}
              />
            ) : modal === 'decision' ? (
              <Decision
                {...{ step, game, pl }}
                choose={(a) => {
                  dialog(null)
                  send(a)
                }}
              />
            ) : modal === 'project' ? (
              <>
                <h3>B-CRM · Kacper Bernecki</h3>
                <p>
                  {t(
                    'W B-CRM handlowiec prowadzi sprawę od zapytania do podpisania umowy. Zespół realizacji przejmuje ją we własnym widoku.',
                    'B-CRM takes sales teams from the first enquiry to a signed contract. Operations then take over in their own workspace.',
                  )}
                </p>
                <p>
                  {t(
                    'Tu grasz na fikcyjnych danych. Klasyfikacja, połączenia i wyceny działają lokalnie. Wiadomości pozostają na urządzeniu.',
                    'This game uses fictional data. Classification, connections and pricing run locally. Messages stay on your device.',
                  )}
                </p>
                <a href="https://bernecki.dev/case-studies/b-crm" target="_blank" rel="noreferrer">
                  B-CRM · Case study
                </a>
                <button
                  className="primary-op"
                  onClick={() => {
                    dialog(null)
                    open('dev')
                  }}
                >
                  <CodeXml size={18} />
                  Developer Vision
                </button>
              </>
            ) : modal === 'stats' ? (
              <>
                {[
                  [t('Zapytania', 'Enquiries'), game.messages.length, 'inbox'],
                  [t('Leady', 'Leads'), brief.leads, 'team'],
                  [label.offers, brief.offers, 'offers'],
                  [t('Problemy', 'Issues'), brief.blocked, 'logs'],
                ].map(([name, value, k]) => (
                  <button
                    key={k}
                    className="opt"
                    onClick={() => {
                      dialog(null)
                      open(k as Panel)
                    }}
                  >
                    {name}
                    <strong>{value}</strong>
                  </button>
                ))}
                <p>
                  {t(
                    'Lokalna symulacja. Każda decyzja przesuwa zegar o minutę.',
                    'Local simulation. Each decision advances the clock by a minute.',
                  )}
                </p>
                <button
                  className="primary-op"
                  onClick={() => {
                    dialog(null)
                    open('logs')
                  }}
                >
                  {label.logs}
                  <Activity size={17} />
                </button>
              </>
            ) : modal === 'rollback' ? (
              <>
                <p>
                  {t('Zachowasz stan firmy z godziny ', 'Keep the company state at ')}
                  {view.events[0].time}
                  {t(
                    '. Późniejsze decyzje w tym scenariuszu zostaną usunięte.',
                    '. Later decisions in this scenario will be removed.',
                  )}
                </p>
                <button
                  className="primary-op confirm-rollback"
                  onClick={() => {
                    update(view)
                    if (guided) move('work')
                    seek(-1)
                    dialog(null)
                    open(null)
                    tone(485)
                  }}
                >
                  {t('Przywróć stan', 'Restore state')}
                  <RotateCcw size={16} />
                </button>
              </>
            ) : modal === 'scenarios' ? (
              intro.map((item, i) => {
                const b = summarize(i === s ? game : restore(i), pl)
                return (
                  <button key={i} className="pick" aria-pressed={s === i} onClick={() => choose(i)}>
                    <span>{seq(i)}</span>
                    <div>
                      <b>{b.title}</b>
                      <p>{item[pl ? 0 : 1]}</p>
                    </div>
                    {b.won ? <Check /> : <ChevronRight size={18} />}
                  </button>
                )
              })
            ) : modal === 'reset' ? (
              <>
                <p>
                  {t(
                    'Usuniesz lokalny postęp tylko w tym scenariuszu.',
                    'This clears local progress in this scenario only.',
                  )}
                </p>
                <button className="primary-op" onClick={() => choose(s, true)}>
                  {t('Rozpocznij od nowa', 'Start over')}
                  <RotateCcw size={16} />
                </button>
              </>
            ) : modal === 'settings' ? (
              <>
                {unlocked && guideToggle}
                <label>
                  {t('Język', 'Language')}
                  <select value={pl ? 'PL' : 'EN'} onChange={(e) => switchLang(e.target.value === 'PL')}>
                    <option>PL</option>
                    <option>EN</option>
                  </select>
                </label>
                <label>
                  {t('Grafika', 'Graphics')}
                  <select value={preference} onChange={(e) => level(+e.target.value)}>
                    <option value={-1}>Auto · {profiles[quality]}</option>
                    {['Performance', 'Balanced', 'Ultra'].map((v, i) => (
                      <option value={i} key={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <button className="opt" aria-pressed={!still} onClick={() => motion(!still)}>
                  {t('Animacje', 'Motion')}
                  <i />
                </button>
                <button className="opt" aria-pressed={sound} onClick={audio}>
                  {t('Dźwięk', 'Sound')}
                  <i />
                </button>
                {typeof navigator.vibrate === 'function' && (
                  <button
                    className="opt"
                    aria-pressed={haptic}
                    onClick={() => {
                      buzz(!haptic)
                      write('crm.vibrate', !haptic)
                      if (!haptic) navigator.vibrate(20)
                    }}
                  >
                    {t('Wibracje', 'Haptics')}
                    <i />
                  </button>
                )}
                <button className="opt" onClick={() => dialog('scenarios')}>
                  {t('Zmień scenariusz', 'Change scenario')}
                  <ChevronRight size={16} />
                </button>
                <button className="opt" onClick={() => dialog('reset')}>
                  {t('Zresetuj scenariusz', 'Reset scenario')}
                  <RotateCcw size={16} />
                </button>
                <p>
                  {t(
                    'Dotknij globusa, aby otworzyć plan 3D. Obracaj modele przeciągnięciem. Użyj kółka lub dwóch palców do zbliżania. Klawisze 1–6 otwierają stanowiska, V włącza Developer Vision, R przywraca kamerę, Esc zamyka panel.',
                    'Tap the globe for a 3D floor plan. Drag to orbit. Zoom with the wheel or pinch. Keys 1–6 switch stations, V opens Developer Vision, R resets the view and Esc closes panels.',
                  )}
                </p>
                <a href="https://bernecki.dev/case-studies/b-crm" target="_blank" rel="noreferrer">
                  B-CRM · Case study
                </a>
              </>
            ) : modal === 'won' ? (
              <div className="ops-win">
                <ShieldCheck size={48} />
                <h3>{brief.title}</h3>
                <p>
                  {t('Zamknięte sprawy', 'Resolved cases')} · {game.messages.length} / {game.messages.length}
                </p>
                <p>
                  {t('Zaakceptowane oferty', 'Approved quotes')} ·{' '}
                  {game.messages.filter((m) => m.quote?.approved).length}
                </p>
                {guideToggle}
                <button className="opt restart-won" onClick={() => dialog('reset')}>
                  {t('Powtórz misję', 'Replay mission')}
                  <RotateCcw size={17} />
                </button>
                <button
                  className="primary-op ops-advance"
                  onClick={() => (s < 2 ? choose(s + 1) : dialog('scenarios'))}
                >
                  {s < 2
                    ? t('Kolejny scenariusz', 'Next scenario')
                    : t('Wszystkie scenariusze', 'All scenarios')}
                  <ArrowRight size={18} />
                </button>
              </div>
            ) : (
              <>
                <h3>{brief.title}</h3>
                <p>{currentIntro}</p>
                <p>
                  {first && guided
                    ? t(
                        'Sprawdź wiadomość od Anny na oznaczonym stanowisku.',
                        'Check Anna’s message at the highlighted station.',
                      )
                    : brief.hint}
                </p>
                <button
                  className="primary-op"
                  onClick={() => {
                    dialog(null)
                    if (guided) resume()
                    else next()
                  }}
                >
                  {brief.won
                    ? t('Podsumowanie', 'Summary')
                    : guided
                      ? t('Wróć do zadania', 'Resume task')
                      : label[brief.next]}
                  <ArrowRight size={16} />
                </button>
                <p>
                  {t(
                    'Lokalna symulacja. Klasyfikator rozpoznaje słowa kluczowe. Wiadomości, osoby i koszty są fikcyjne. Zegar przesuwa się wraz z działaniami. Nic nie jest wysyłane.',
                    'Local simulation with a keyword classifier. Messages, staff and costs are fictional. Actions advance the clock. Nothing is sent.',
                  )}
                </p>
              </>
            )}
          </section>
        )}
      </dialog>
    </div>
  )
}

export default Operations
