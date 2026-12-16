import { SiteHeader } from '../perspective/SiteHeader'
import { homeMeta } from '../perspective/navigation'
import './world-header.css'
import { lazy, Suspense, useMemo, useEffect, useRef, useState, useCallback, type CSSProperties, type ReactNode } from 'react'
import {
  ArrowRight,
  RotateCcw,
  RotateCw,
  Bot,
  Building2,
  CarFront,
  Check,
  ChevronRight,
  CircleHelp,
  Clock3,
  CodeXml,
  Compass,
  CreditCard,
  Focus,
  Grid2x2,
  HousePlug,
  Layers3,
  Map,
  Minus,
  Orbit,
  PanelsTopLeft,
  Play,
  Plus,
  Radio,
  Settings2,
  SkipForward,
  Terminal,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { read, write } from '../data'
import { route as sceneAt } from '../routes'
import { tx, findProject } from '../museum/registry'
import {
  type Action,
  type District,
  type Module,
  type Scenario,
  type Game,
  createGame,
  reduce,
  stageNames,
  scenarios,
} from './engine'
import { guide, steps, number } from './controller'
import { sites, nodes, siteFor, districtName, path, fileMode, movieLength } from './map'
import { audio, play, disposeAudio } from './audio'
import { suspendAmbient, resumeAmbient } from '../sound'
import Room, { type Panel } from './Room'
import '../fonts.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-ext-500.css'
import { probe } from './probe'
import './final.css'
import './astra.css'
const Stage = lazy(() => import('./Stage'))
const badges = {
  cardevo: CreditCard,
  'b-ai': Bot,
  world: Building2,
  energy: HousePlug,
  starcars: CarFront,
  'b-crm': PanelsTopLeft,
}
const key = 'united.v1'
function load() {
  const stored = read<{ game: Game; started: boolean; tech: string[] } | null>(key, null)
  if (
    stored?.game?.wires &&
    scenarios.includes(stored.game.scenario) &&
    Array.isArray(stored.game.jobs) &&
    stored.game.flows &&
    stored.game.logs &&
    stored.tech
  )
    return stored
  return { game: createGame(), started: false, tech: [] }
}
function focusedDistrict() {
  return sites.find(site => site.id === history.state?.bwDistrict)?.id ?? null
}
function App({ returning = false, portalCovered = false }: { returning?: boolean; portalCovered?: boolean }) {
  const [sceneReady, setSceneReady] = useState(false)
  const [headerHeight, setHeaderHeight] = useState(0)
  const revealHeader = useCallback(() => setSceneReady(true), [])
  const [initial] = useState(load),
    [g, setGame] = useState(initial.game),
    [seen, track] = useState(initial.tech),
    [landing, cover] = useState(!initial.started)
  const [en, lang] = useState(() => {
    const locale = new URLSearchParams(location.search).get('lang')
    return locale === 'en' || (locale !== 'pl' && !read('pl', true))
  }),
    [quality, graphics] = useState(read('quality', 'Auto')),
    [motion, animate] = useState(!read('still', matchMedia('(prefers-reduced-motion: reduce)').matches)),
    [volume, level] = useState(read('final.volume', 0.48)),
    [sound, mute] = useState(false)
  const selectLanguage = (english: boolean) => {
    const url = new URL(location.href)
    url.searchParams.set('lang', english ? 'en' : 'pl')
    history.replaceState(history.state, '', url)
    lang(english)
  }
  const [intro, opening] = useState(landing && motion && !returning && !history.state?.bwDistrict),
    [movie, film] = useState(-1),
    [xray, vision] = useState(false),
    [secret, easter] = useState(false)
  const [panel, sheet] = useState<Panel | null>(null),
    [focus, look] = useState(focusedDistrict),
    [target, setTarget] = useState<District>(focus ?? 'b-crm'),
    [job, inspect] = useState(''),
    [module, setMod] = useState<Module>('queue')
  const [step, scrub] = useState<number>(() => history.state?.bwProbe?.step ?? 0)
  const [turn, rotate] = useState<number>(() => history.state?.bwProbe?.turn ?? 0)
  useEffect(() => {
    if (focus && focus === history.state?.bwDistrict) {
      history.replaceState({ ...history.state, bwProbe: { step, turn } }, '')
    }
  }, [focus, step, turn])
  const reading = useMemo(() => focus && !xray ? probe(focus,step,en) : null,[focus,step,xray,en])
  const [reset, resetTo] = useState(0),
    [zoom, scale] = useState(1),
    [pathJob, follow] = useState('')
  const [confirm, scenario] = useState<Scenario>('http')
  const t = (text: string) => tx(text, en)
  const aim = guide(g),
    isDone = g.phase === 'done',
    cinema = movie >= 0,
    scar = g.phase === 'collapse' || g.phase === 'repair'
  const highlight = xray ? target : landing || isDone ? null : aim.highlight
  const viewed = g.jobs.find((a) => a.id === pathJob)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const active = nodes.find((a) => a.id === target)!
  function close() {
    sheet(null)
  }
  function open(p: Panel) {
    if (p === 'architecture') remember(target)
    opening(false)
    sheet(p)
    play('open')
  }
  function center() {
    if (history.state?.bwDistrict) history.back()
    look(null)
    scale(1)
    resetTo((a) => a + 1)
    follow('')
    easter(false)
    opening(false)
  }
  function stop() {
    film(-1)
    center()
  }
  function toggle() {
    center()
    vision(!xray)
    play('pulse')
  }
  function setAudio(on: boolean, v = volume) {
    mute(audio(on, v))
    level(v)
    if (on) play('open')
  }
  function returnToCore() {
    close()
    vision(false)
    center()
  }
  function visit(id: District) {
    // One temporary step for inspecting a district. Moving between pins
    // replaces that step, and opening a chapter consumes it in beginVisit.
    const action = history.state?.bwDistrict ? 'replaceState' : 'pushState'
    history[action]({ ...history.state, bwDistrict: id, bwProbe: undefined }, '')
    setTarget(id)
    scrub(0)
    rotate(0)
    look(id)
    follow('')
    opening(false)
    scale(1)
    easter(false)
    play('pulse')
  }
  useEffect(() => {
    function restoreDistrict() {
      if (sceneAt(location.pathname)?.scene !== 'final') return
      const next = focusedDistrict()
      if (next === focus) return
      close()
      scrub(history.state?.bwProbe?.step ?? 0)
      rotate(history.state?.bwProbe?.turn ?? 0)
      look(next)
      if (next) setTarget(next)
      vision(false)
      scale(1)
      follow('')
      easter(false)
      opening(false)
      resetTo(a => a + 1)
    }
    window.addEventListener('popstate', restoreDistrict)
    return () => window.removeEventListener('popstate', restoreDistrict)
  }, [focus])
  function pick(id: District | 'core') {
    opening(false)
    if (id === 'core') {
      open('terminal')
      return
    }
    if (xray) {
      remember(id)
      visit(id)
      sheet('architecture')
      return
    }
    if (!landing && highlight === id && !focus && !pathJob) {
      primary()
      return
    }
    if (focus === id) {
      open('district')
      return
    }
    visit(id)
  }
  function route(id: string) {
    close()
    center()
    vision(false)
    follow(id)
  }
  function remember(s: District) {
    const tools = findProject(s).tech
    track((old) => (tools.every((x) => old.includes(x)) ? old : Array.from(new Set(old.concat(tools)))))
  }
  function chooseModule(m: Module) {
    setMod(m)
    open('module')
  }
  function chooseJob(id: string) {
    inspect(id)
    open('job')
  }
  function review(id: string) {
    inspect(id)
    open('review')
  }
  function replay() {
    close()
    vision(false)
    center()
    film(0)
    play('back')
  }
  function begin(selected: Scenario) {
    close()
    setGame(createGame(selected))
    track([])
    cover(false)
    vision(false)
    center()
    film(-1)
    play('connect')
  }
  function start() {
    cover(false)
    center()
    play('connect')
  }
  function send(...actions: Action[]) {
    const next = actions.reduce(reduce, g)
    setGame(next)
    const error = (next.logs.at(-1)?.code || 0) >= 400
    if (next.phase === 'done' && g.phase !== 'done') replay()
    else if (error || next.phase === 'collapse') play('alarm')
    else if (next.recovered !== g.recovered) play('back')
    else if (actions.some((a) => a.type === 'wire' || a.type === 'approve')) play('connect')
    else play('pulse')
    return next
  }
  function primary() {
    if (xray) {
      remember(target)
      open('architecture')
      return
    }
    if (focus) {
      open('district')
      return
    }
    if (pathJob) {
      chooseJob(pathJob)
      return
    }
    if (landing) {
      start()
      return
    }
    if (aim.trouble) {
      chooseModule(aim.trouble.module)
      return
    }
    if (isDone) {
      open('results')
      return
    }
    if (g.phase === 'collapse') {
      open('incident')
      return
    }
    if (g.phase === 'repair') {
      open('repair')
      return
    }
    if (g.phase === 'control') {
      review(aim.pending[0].id)
      return
    }
    send({ type: 'step' })
  }
  useEffect(() => {
    suspendAmbient()
    return () => {
      disposeAudio()
      if (document.documentElement.dataset.scene !== 'portfolio') resumeAmbient()
    }
  }, [])
  useEffect(() => {
    write(key, { game: g, started: !landing, tech: seen })
  }, [g, landing, seen])
  useEffect(() => {
    document.documentElement.lang = en ? 'en' : 'pl'
    write('pl', !en)
    write('quality', quality)
    write('still', !motion)
    write('final.volume', volume)
  }, [en, quality, motion, volume])
  useEffect(() => {
    if (!intro) return
    const timeout = setTimeout(() => opening(false), 2750)
    return () => clearTimeout(timeout)
  }, [intro])
  useEffect(() => {
    if (!cinema) return
    const length = motion ? movieLength : 6
    let id = 0,
      passed = 0,
      last = performance.now(),
      cue = -1
    const tick = (now: number) => {
      if (!document.hidden) passed += Math.min(0.3, (now - last) / 1000)
      last = now
      const t = motion ? passed : 8.1 + passed
      const index = t < 8 ? Math.floor(t / 1.53) : 7
      if (cue !== index) {
        cue = index
        play(index === 7 ? 'final' : 'beat')
      }
      film(t)
      if (passed > length) {
        film(-1)
        sheet('results')
      } else id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [cinema, motion])
  useEffect(() => {
    const keyboard = (e: KeyboardEvent) => {
      if (
        e.defaultPrevented ||
        e.repeat ||
        panel ||
        (e.target instanceof Element && e.target.closest('.site-nav')) ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return
      if (cinema) {
        if (['Escape', 'Enter', ' '].includes(e.key)) {
          stop()
          open('results')
        }
        return
      }
      const k = e.key.toLowerCase()
      if (k === 'escape' || k === 'r') {
        center()
        vision(false)
      }
      if (k === 'v') toggle()
      if (k === 'm') open('map')
      if (k === 'p') open('queue')
      if (k === 'd' && !(e.target instanceof HTMLCanvasElement)) open('logs')
      if (k === '`') open('terminal')
      if (k === ' ' && e.target === document.body) {
        e.preventDefault()
        primary()
      }
    }
    window.addEventListener('keydown', keyboard)
    return () => window.removeEventListener('keydown', keyboard)
  })
  useEffect(() => {
    const vv = window.visualViewport
    function layout() {
      const mobile =
        vv && vv.height < innerHeight * 0.83 && document.activeElement?.matches('input,textarea,select')
      document.documentElement.style.setProperty('--fc-height', mobile ? vv!.height + 'px' : '100dvh')
      document.documentElement.style.setProperty('--fc-offset', mobile ? vv!.offsetTop + 'px' : '0px')
    }
    layout()
    vv?.addEventListener('resize', layout)
    vv?.addEventListener('scroll', layout)
    return () => {
      vv?.removeEventListener('resize', layout)
      vv?.removeEventListener('scroll', layout)
      document.documentElement.style.removeProperty('--fc-height')
      document.documentElement.style.removeProperty('--fc-offset')
    }
  }, [])
  const idle = landing && !xray && !focus && !pathJob
  const ship = (x: District) => g.jobs.filter((a) => a.district === x)
  const stopped = (x: District) => ship(x).some((a) => ['blocked', 'failed'].includes(a.status))
  const display = t(
    xray ? 'Developer Vision' : focus ? siteFor(focus).label : viewed ? viewed.title : aim.title,
  )
  const desc = t(
    xray
      ? 'Wybierz dzielnicę, aby zbadać jej architekturę i źródła w muzeum.~Pick a district to explore its architecture and sources in the museum.'
      : focus
        ? findProject(focus).category
        : viewed
          ? stageNames[viewed.status] + ''
          : aim.description,
  )
  const cta = t(
    xray
      ? 'Warstwy projektu~Inspect layers'
      : focus
        ? 'Zobacz dzielnicę~Explore district'
        : pathJob
          ? 'Szczegóły zdarzenia~Inspect event'
          : landing
            ? 'Rozpocznij misję~Start mission'
            : aim.button,
  )
  const eventTotal = g.jobs.filter((a) =>
    ['queued', 'running', 'blocked', 'failed'].includes(a.status),
  ).length
  const state = t(
    isDone
      ? 'Stabilny~Stable'
      : scar
        ? 'Awaria~Incident'
        : xray
          ? 'Architektura~Architecture'
          : g.phase === 'run'
            ? 'Przetwarzanie~Processing'
            : g.phase === 'control'
              ? 'Do decyzji~For review'
              : landing
                ? 'Symulacja lokalna~Local simulation'
                : 'Konfiguracja~Configuring',
  )
  const label =
    movie < 0
      ? ''
      : ['Products.', 'Integrations.', 'Automation.', 'Artificial Intelligence.', 'Engineering.'][
          Math.floor(movie / 1.53)
        ] || ''
  const iconButton = (text: string, icon: ReactNode, fn: () => void, cls = '', off = false) => (
    <button
      type="button"
      className={'fc-icon ' + cls}
      aria-label={text}
      title={text}
      disabled={off}
      onClick={fn}
    >
      {icon}
    </button>
  )
  const inspecting = !!(focus || xray || pathJob || secret)
  const Home = inspecting ? 'button' : 'a'
  const homeProps = inspecting
    ? { onClick: returnToCore }
    : { href: path(en ? '/en' : '/'), 'data-return-projects': '' }
  const homeLabel = inspecting ? t('Wróć do centrali~Back to core') : t('Wróć na stronę~Back to portfolio')
  const nav = [
    [Map, 'Mapa świata~World map', 'Mapa~Map', () => open('map')],
    [Layers3, 'Moduły~Modules', 'Moduły~Modules', () => open('network')],
    [
      Orbit,
      'Rdzeń~Core',
      'Rdzeń~Core',
      () => {
        if (!xray && !focus && !pathJob && !secret) open('mission')
        else {
          center()
          vision(false)
        }
      },
    ],
    [Radio, 'Zdarzenia~Events', 'Zdarzenia~Events', () => open('queue')],
    [CodeXml, 'Developer Vision', 'Vision', toggle],
  ] as const
  return (
    <div className="world-shell" style={{ '--world-topbar': headerHeight + 'px' } as CSSProperties}>
    {!fileMode && (
      <div className="view-theme world-header-theme" data-mode="engineering">
        <SiteHeader
          page={{ en, engineering: false, path: '/final/', search: '', meta: homeMeta(en, false) }}
          world={{ ready: sceneReady && !portalCovered, reflow: setHeaderHeight, language: selectLanguage }}
        />
      </div>
    )}
    <div
      className={'fc' + (!motion ? ' fc-still' : '')}
      data-mode={cinema ? 'film' : xray ? 'vision' : idle ? 'hero' : focus || pathJob ? 'inspect' : g.phase}
      data-fault={scar}
      data-phase={g.phase}
    >
      <div className="fc-poster" />
      <Suspense fallback={null}>
        <Stage
          {...{
            g,
            landing,
            focus,
            zoom,
            intro,
            reset,
            pathJob,
            probe: reading?.progress ?? 0,
            turn,
            movie,
            xray,
            motion,
            pulse: g.tick,
            secret,
            quality,
            hidden: !!panel,
            highlight,
            onPick: pick,
            onMove: () => opening(false),
            onReady: revealHeader,
          }}
        />
      </Suspense>
      <div className="fc-shade" />
      <div className="fc-fallback-tint" />
      <div className="fc-pins" aria-hidden={cinema}>
        {sites.map(({ id, color, label }, i) => {
          const Icon = badges[id],
            marked = highlight === id || focus === id
          return (
            <button
              id={'pin-' + id}
              key={id}
              data-stalled={stopped(id)}
              data-active={marked}
              className={'fc-pin site-' + i}
              style={{ '--site': color } as CSSProperties}
              onClick={() => pick(id)}
              aria-label={t(label)}
            >
              <span>
                <Icon />
                <strong>
                  {t(label)}
                  {xray && <small>{t(findProject(id).layers[0].title)}</small>}
                </strong>
                {stopped(id) && <b>!</b>}
              </span>
              <i />
            </button>
          )
        })}
        <button id="pin-core" onClick={() => pick('core')} aria-label={t('Terminal rdzenia~Core terminal')} />
      </div>
      {cinema ? (
        <section className="fc-film">
          <div aria-live="polite">
            {movie < 7.7 ? (
              <h2 key={label}>{label}</h2>
            ) : (
              <div className="fc-wordmark">
                <strong>
                  BERNECKI<span>.</span>DEV
                </strong>
                {movie > 8.22 && (
                  <>
                    <p>
                      I don’t just build software.
                      <br />I make systems work together.
                    </p>
                    <small>KACPER BERNECKI</small>
                  </>
                )}
              </div>
            )}
          </div>
          <button
            onClick={() => {
              stop()
              open('results')
            }}
          >
            {t('Pomiń~Skip')} <SkipForward />
          </button>
        </section>
      ) : (
        <>
          <header className={fileMode ? "fc-head" : "fc-head fc-world-tools"} aria-label={t("Sterowanie World~World controls")}>
            {(fileMode || inspecting) && (
              <Home className="fc-brand" aria-label={homeLabel} title={homeLabel} {...homeProps}>
                {fileMode ? <img src="/mark.svg" alt="" /> : <Compass />}
                {fileMode && <span>BERNECKI <b>WORLD</b></span>}
              </Home>
            )}
            {fileMode && <i />}
            <button className="fc-mark" onClick={() => open('map')}>
              <Orbit /> {t('Projekty~Projects')}
            </button>
            <div className="fc-actions">
              {fileMode && <>
                <a className="fc-express" href={path('/express/')} title={t('Profil, CV i projekty~Profile, CV and projects')}>
                  <CodeXml />Recruiter Express
                </a>
                <i />
              </>}
              {iconButton(
                t('Dźwięk~Sound'),
                sound ? <Volume2 /> : <VolumeX />,
                () => setAudio(!sound),
                sound ? 'on' : '',
              )}
              {iconButton(t('Ustawienia~Settings'), <Settings2 />, () => open('settings'))}
              {(fileMode || inspecting) && <Home className="fc-home" {...homeProps}>
                <Compass />
                {homeLabel}
              </Home>}
            </div>
          </header>
          <main className="fc-command" key={xray ? 'vision' : idle ? 'hero' : display}>
            {idle ? (
              <>
                <button className="fc-brow" onClick={() => open('mission')}>
                  <i />
                  ASTRA <em>/</em> {t('Rozdział 07~Chapter 07')}
                </button>
                <h1>
                  The Final
                  <br /> Core<span>.</span>
                </h1>
                <p>
                  {t('Połącz sześć systemów i usuń awarię.~Connect six systems and fix an outage.')}
                  <br />
                  {t('Wybierz model, żeby go przetestować.~Pick a model to test it first.')}
                </p>
              </>
            ) : (
              <>
                <button
                  className="fc-brow"
                  onClick={() =>
                    open(xray ? 'architecture' : focus ? 'district' : pathJob ? 'queue' : 'mission')
                  }
                >
                  <i />
                  {xray
                    ? 'Network X-Ray'
                    : focus
                      ? t('Dzielnica~District')
                      : pathJob
                        ? 'Trace ' + pathJob
                        : t('Faza~Phase') + ' ' + number(aim.phase + 1) + ' / 06'}
                  <ChevronRight />
                </button>
                <h1>{display}</h1>
                {!xray && !focus && !pathJob && (
                  <div
                    className="fc-progress"
                    aria-label={t('Postęp~Progress')}
                    role="progressbar"
                    aria-valuenow={aim.progress}
                  >
                    <i style={{ width: aim.progress + '%' }} />
                  </div>
                )}
                {!reading && <p>{desc}</p>}
                {reading && focus && (
                  <section className="fc-probe" style={{'--probe':siteFor(focus).color} as CSSProperties}
                    aria-label={t('Symulacja projektu~Project simulation')}>
                    <div className="fc-instrument">
                      <label htmlFor="test-drive">{reading.label}</label>
                      <strong>{reading.value}</strong>
                    </div>
                    <input type="range" min={0} max={reading.max} step={1} value={step}
                      id="test-drive" aria-valuetext={reading.value} onChange={(e)=>scrub(e.target.valueAsNumber)}
                      style={{'--done':reading.progress*100+'%'} as CSSProperties} />
                    <output htmlFor="test-drive" aria-live="polite">
                      {reading.href ? <a href={path(fileMode ? reading.href.replace(/^\/(en\/)?engineering\//, '/') : reading.href)}>{reading.result}</a> : <span key={reading.result}>{reading.result}</span>}
                    </output>
                    <div className="fc-dials">
                      <button aria-label={t('Obróć w lewo~Rotate left')} onClick={()=>rotate(v=>v-Math.PI/4)}><RotateCcw/></button>
                      <button aria-label={t('Obróć w prawo~Rotate right')} onClick={()=>rotate(v=>v+Math.PI/4)}><RotateCw/></button>
                      <small>{t('Symulacja lokalna~Local simulation')}</small>
                    </div>
                  </section>
                )}
                {xray ? (
                  <button
                    className="fc-examine"
                    onClick={() => {
                      remember(target)
                      open('architecture')
                    }}
                  >
                    {districtName(target, en)} · {active.project.tech.length} {t('technologii~technologies')}
                    <ChevronRight />
                  </button>
                ) : focus ? (
                  <button className="fc-examine fc-events" onClick={() => open('queue')}>
                    {t('Zdarzenia~Events')} · {ship(focus).length}
                    <ChevronRight />
                  </button>
                ) : pathJob ? (
                  <button className="fc-examine" onClick={() => open('logs')}>
                    {t('Historia operacji~Activity log')}
                    <ChevronRight />
                  </button>
                ) : (
                  <button
                    className="fc-examine"
                    onClick={() => open(g.phase === 'connect' ? 'network' : isDone ? 'mission' : 'queue')}
                  >
                    {g.phase === 'connect'
                      ? number(aim.ready) + ' / 08 · ' + t('Moduły~Modules')
                      : isDone
                        ? t('Finał misji~Mission finale')
                        : g.phase === 'control'
                          ? number(aim.pending.length) + ' / 04 · ' + t('Do decyzji~Pending')
                          : number(eventTotal) + ' / 06 · ' + t('W kolejce~In queue')}
                    <ChevronRight />
                  </button>
                )}
              </>
            )}
            <div className="fc-buttons">
              <button data-main ref={buttonRef} className="fc-main" onClick={primary}>
                {idle && <Play fill="currentColor" />}
                {cta}
                <ArrowRight />
              </button>
              {iconButton(
                t(
                  focus || pathJob || xray
                    ? 'Powrót do misji~Back to mission'
                    : idle
                      ? 'Wybierz scenariusz~Choose scenario'
                      : 'Dziennik zdarzeń~Event log',
                ),
                focus || pathJob || xray ? <X /> : idle ? <Grid2x2 /> : <Terminal />,
                () => {
                  if (focus || pathJob || xray) {
                    vision(false)
                    center()
                  } else open(idle ? 'scenarios' : 'logs')
                },
                'fc-more',
              )}
            </div>
            {idle && (
              <button className="fc-duration" onClick={() => open('scenarios')}>
                <Clock3 />
                3–5 min
                <i /> {t('4 scenariusze~4 scenarios')}
                <ChevronRight />
              </button>
            )}
            {!idle && g.notice && !xray && !focus && !pathJob && !scar && (
              <button className="fc-flash" key={g.tick} onClick={() => open('logs')}>
                <Check />
                {t(g.notice)}
              </button>
            )}
          </main>
          <div className="fc-lens">
            {iconButton(
              t('Zbliż~Zoom in'),
              <Plus />,
              () => {
                opening(false)
                scale((a) => a - 0.17)
              },
              '',
              zoom < 0.59,
            )}
            {iconButton(
              t('Oddal~Zoom out'),
              <Minus />,
              () => {
                opening(false)
                scale((a) => a + 0.17)
              },
              '',
              zoom > 1.3,
            )}
            {iconButton(t('Wycentruj~Recenter'), <Focus />, center)}
          </div>
          {secret && (
            <button className="fc-secret" onClick={center}>
              Orbit 360° <X />
            </button>
          )}
          <footer className="fc-foot">
            <button className="fc-status" onClick={() => open('about')}>
              <i />
              {state}
            </button>
            <nav>
              {nav.map(([Icon, word, short, fn], i) => (
                <button key={word} data-nav={i} aria-pressed={xray ? i === 4 : i === 2} onClick={fn}>
                  <Icon />
                  <span>{t(word)}</span>
                  <b>{t(short)}</b>
                  {i === 3 && !!g.jobs.length && <i>{eventTotal || aim.pending.length || '✓'}</i>}
                </button>
              ))}
            </nav>
            <button className="fc-info" onClick={() => open('mission')}>
              <CircleHelp />
              {t('Misja~Mission')}
            </button>
          </footer>
          {panel && (
            <Room
              key={panel + job + module + target}
              {...{
                g,
                panel,
                en,
                open,
                close,
                chooseJob,
                chooseModule,
                visit,
                job,
                module,
                target,
                confirm,
                scenario,
                quality,
                graphics,
                sound,
                volume,
                setAudio,
                motion,
                animate,
                lang,
                begin,
                send,
                route,
                review,
                seen,
                replay,
                returnToCore,
                remember,
              }}
              xray={(s) => {
                setTarget(s)
                center()
                close()
                vision(true)
              }}
              secret={() => {
                center()
                close()
                vision(false)
                easter(true)
              }}
            />
          )}
        </>
      )}
    </div>
    </div>
  )
}

export default App
