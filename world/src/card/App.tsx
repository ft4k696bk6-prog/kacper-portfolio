import { ChapterLink } from '../engineering/ChapterLink'
import {
  useState,
  useEffect,
  useRef,
  useReducer,
  useLayoutEffect,
  lazy,
  Suspense,
  type ReactNode,
} from 'react'
import {
  Activity,
  ArrowLeft,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  CircleAlert,
  Check,
  ListChecks,
  CodeXml,
  Coffee,
  Gift,
  Map as MapIcon,
  WalletCards,
  Info,
  Volume2,
  VolumeX,
  X,
  Layers3,
  RotateCcw,
  QrCode,
  Stamp,
  WifiOff,
  Settings,
  FlaskConical,
  Sparkles,
  ScanLine,
  Smartphone,
  History,
  Box,
  BookOpen,
  Focus,
  Hand,
  LockKeyhole,
  ChartNoAxesCombined,
  Nfc,
} from 'lucide-react'
import QR from 'qrcode'
import '../fonts.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-ext-500.css'
import './district.css'
import { isAudioEnabled, tone, toggleAudio } from '../sound'
import { canPrefetch, travel, experiencePath } from '../routes'
import { read, write } from '../data'
import { resolveQuality } from '../quality'
import { seq } from '../ops/shared'
import { createGame, reduce, type Game, type Wallet, type Program } from './engine'
import { useEarly, WalletSwitch, walletName, type Task, type Text } from './Early'
import { later } from './Later'
import { explore, missions, Project, type Area } from './Explore'
import { gallery } from './gallery'
import { Terminal } from './Terminal'

const City = lazy(() => import('./City')),
  Product = lazy(() => import('./Product')),
  Graph = lazy(() => import('./Graph'))
const saveKey = 'cd.ch02.v1'
function restore() {
  const g = read<Game | null>(saveKey, null)
  return g &&
    g.business &&
    g.program &&
    g.customers?.length === 3 &&
    g.logs &&
    g.mission >= 1 &&
    g.mission <= 8
    ? g
    : createGame(read('pl', true))
}
const passFields = ['name', 'type', 'color', 'logo', 'background', 'goal', 'reward', 'message'] as const
const asUrl = (program: Program) =>
  location.protocol === 'file:'
    ? 'DEMO / ' + program.name + ' / ' + program.goal + ' x ' + program.reward
    : location.origin +
      '/pass.html#' +
      btoa(
        Array.from(new TextEncoder().encode(JSON.stringify(passFields.map((k) => program[k]))), (n) =>
          String.fromCharCode(n),
        ).join(''),
      )
function QRsign({ game, run, en }: { game: Game; run: () => void; en: boolean }) {
  const el = useRef<HTMLCanvasElement>(null)
  const shared = game.qr === 'shared'
  useEffect(() => {
    if (shared && el.current)
      void QR.toCanvas(el.current, asUrl(game.program), { width: 620, margin: 4, errorCorrectionLevel: 'L' })
  }, [shared, game.program])
  return (
    <button className={'cd-sign' + (shared ? ' ready' : '')} onClick={run}>
      <strong>{game.business.name}</strong>
      {shared ? <canvas ref={el} data-preview={asUrl(game.program)} /> : <QrCode strokeWidth={1.3} />}
      <span>{shared ? (en ? 'Scan to join' : 'Zeskanuj i dołącz') : 'Cardevo'}</span>
    </button>
  )
}
function Pass() {
  const template = createGame().program
  let pass = template,
    found = false
  try {
    const values = JSON.parse(
      new TextDecoder().decode(Uint8Array.from(atob(location.hash.slice(1)), (c) => c.charCodeAt(0))),
    )
    const keys = passFields
    if (
      values.length === keys.length &&
      keys.every((k, j) => typeof values[j] === typeof template[k as keyof Program]) &&
      ['points', 'stamps'].includes(values[1]) &&
      ['cup', 'bean', 'star'].includes(values[3]) &&
      ['coffee', 'plain', 'season'].includes(values[4]) &&
      values.every((v: string | number) => typeof v !== 'string' || v.length <= 96)
    ) {
      pass = reduce(createGame(), {
        type: 'design',
        patch: Object.fromEntries(keys.map((k, i) => [k, values[i]])),
      }).program
      found = true
    }
  } catch {}
  const [wallet, change] = useState<Wallet>('apple')
  return (
    <div className="cd-pass">
      <img className="cd-logo" src="/cardevo-lockup.svg" alt="Cardevo" />
      <h2>{found ? pass.name : 'Przykład · Luma Café'}</h2>
      <WalletSwitch value={wallet} set={change} />
      <div>
        <Product
          program={pass}
          amount={0}
          mode="phone"
          code="DEMO"
          platform={wallet}
          en={false}
          motion={false}
          quality="balanced"
        />
      </div>
      <p>
        {pass.reward} · {pass.goal} × kawa
      </p>
      <small>Podgląd demonstracyjny · bez zapisu do Wallet</small>
      <a className="cd-primary" href="/cardevo/">
        The Wallet District
      </a>
    </div>
  )
}
function Sheet({
  title,
  node,
  close,
  en,
  bench,
}: {
  title: string
  node: ReactNode
  close: () => void
  en: boolean
  bench?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className={bench ? "cd-bench-dialog" : undefined}
      aria-label={title}
      onCancel={close}
      onPointerDown={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="cd-sheet">
        <header>
          <h2>{title}</h2>
          <button aria-label={en ? 'Close' : 'Zamknij'} onClick={close}>
            <X />
          </button>
        </header>
        <div className="cd-sheetbody">{node}</div>
      </div>
    </dialog>
  )
}

function App() {
  const [g, send] = useReducer(reduce, null, restore)
  const [en, lang] = useState(!read('pl', true)),
    [quality, level] = useState(read('quality', 'Auto') as string)
  const activeProfile = resolveQuality(quality)
  const [motion, animate] = useState(!read('still', matchMedia('(prefers-reduced-motion: reduce)').matches))
  const [sound, audio] = useState(isAudioEnabled),
    [haptic, vibe] = useState(read('crm.vibrate', false))
  const [sheet, show] = useState<{ title: string; node: ReactNode; id: number; bench?: boolean } | null>(null)
  const sceneMotion = motion && !sheet?.bench
  const sheetId = useRef(0)
  const [step, stage] = useState(Math.max(0, Math.min(4, read('cd.step', 0))))
  const [wallet, change] = useState<Wallet>(read('cd.wallet', 'apple'))
  const [layers, explode] = useState(false)
  const [area, screen] = useState<Area>('play'),
    [index, pick] = useState(0)
  const [notice, toast] = useState(false),
    [back, home] = useState(false)

  const [prev, savePrev] = useState(g.mission)
  useEffect(() => {
    const h = setTimeout(() => {
      if (!document.hidden && canPrefetch(navigator)) void import('./Product').catch(() => {})
    }, 950)
    return () => clearTimeout(h)
  }, [])
  const t: Text = (a, b) => (en ? b : a)
  const m = g.mission,
    dev = area === 'dev',
    c = g.customers[g.selected]
  const intro = area === 'play' && (back || (m === 1 && step === 0))
  const studio = area === 'play' && m === 1 && !intro
  const counter = area === 'play' && !intro && (m === 2 || m === 3 || m === 7)
  const finish = m === 8
  const last = useRef(g.last.seq)
  function detail(title: string, node: ReactNode, bench?: boolean) {
    show({ title, node, id: ++sheetId.current, bench })
    tone(325, 0.1)
  }
  const close = () => show(null)
  function go(next: Area) {
    close()
    home(false)
    screen(next)
    tone(300, 0.15)
    explode(false)
    pick(
      next === 'dev' && m === 7
        ? g.incident?.status === 202
          ? 10
          : g.incident?.status === 503
            ? 2
            : [404, 409].includes(g.incident?.status || 0)
              ? 5
              : 4
        : 0,
    )
  }
  function setStep(n: number) {
    stage(n)
    explode(false)
    write('cd.step', n)
    tone(400, 0.14)
  }
  function reset() {
    detail(
      t('Nowa kampania', 'New campaign'),
      <>
        <p>
          {t(
            'Usuniesz lokalny postęp Cardevo. Pozostałe dzielnice zachowają swoje zapisy.',
            'This resets your local Cardevo progress. Other districts keep their saves.',
          )}
        </p>
        <button
          className="cd-primary"
          onClick={() => {
            write(saveKey, null)
            write('cd.step', 0)
            write('cd.wallet', 'apple')
            write(
              'done',
              read<number[]>('done', []).filter((n) => n !== 1),
            )
            travel('')
          }}
        >
          <RotateCcw />
          {t('Rozpocznij od nowa', 'Start over')}
        </button>
        <button onClick={close}>{t('Anuluj', 'Cancel')}</button>
      </>,
    )
  }
  const p = {
    game: g,
    send,
    en,
    detail,
    close,
    dev,
    setDev: (d: boolean) => go(d ? 'dev' : 'play'),
    motion,
    quality: activeProfile.toLowerCase(),
  }
  const extra = explore(p, area, index, pick, go, reset)
  const laterTask = later(p)
  const early = useEarly(p, step, setStep, wallet, change)
  const help = m === 7 && dev
  const play = area === 'play' || help
  const target = play && !finish ? (m < 4 ? early : laterTask) : extra.task()
  function begin() {
    home(false)
    if (m === 1 && step === 0) setStep(1)
    else go('play')
  }
  const first = m === 1 && !step
  const task: Task = intro
    ? {
        title: missions[m - 1] ?? 'Make Them Come Back',
        hint: first
          ? t('Stwórz kartę lojalnościową dla Luma Café.', 'Create a loyalty pass for Luma Café.')
          : target.hint,
        action: first ? t('Otwórz studio kart', 'Open card studio') : t('Wróć do zadania', 'Resume mission'),
        run: begin,
        progress: first ? 0 : target.progress,
      }
    : target
  const labels = {
    dev: 'Developer Vision',
    lab: 'Wallet Lab',
    gallery: t('Galeria kart', 'Pass gallery'),
    map: t('Mapa dzielnicy', 'District map'),
    play: 'Cardevo',
  }
  const title = play ? (missions[m - 1] ?? t('Kampania ukończona', 'Campaign complete')) : labels[area]
  const fraction = finish ? 100 : Math.round(((m - 1 + target.progress) / 7) * 100)
  function list() {
    detail(
      t('Kampania', 'Campaign'),
      <>
        <small>Make Them Come Back · {fraction}%</small>
        <div className="cd-list cd-sequence">
          {missions.map((name, i) => (
            <button
              key={i}
              aria-pressed={i === m - 1}
              disabled={i > m - 1}
              onClick={() => {
                if (i === m - 1) {
                  go('play')
                  if (first) setStep(1)
                } else {
                  const events = g.logs.filter(
                    (x) =>
                      ['published', 'issued', 'history', 'chosen', 'tested', 'incident', 'solved'][i] ===
                      x.code,
                  )
                  detail(
                    name,
                    <>
                      <small>{t('Misja ukończona', 'Mission complete')}</small>
                      <p>{events.map((x) => (en ? x.en : x.pl)).join(' · ') || name}</p>
                      <button onClick={extra.logs}>
                        <History />
                        {t('Dziennik zdarzeń', 'Event log')}
                      </button>
                      <button onClick={list}>
                        <ListChecks />
                        {t('Misje', 'Missions')}
                      </button>
                    </>,
                  )
                }
              }}
            >
              <code>{seq(i)}</code>
              {name}
              {i < m - 1 ? <Check /> : i === m - 1 ? <ChevronRight /> : <LockKeyhole />}
            </button>
          ))}
        </div>
        <div className="cd-pair">
          <button onClick={extra.logs}>
            <History />
            {t('Zdarzenia', 'Events')}
          </button>
          <button onClick={reset}>
            <RotateCcw />
            {t('Od nowa', 'Restart')}
          </button>
        </div>
      </>,
    )
  }
  function settings() {
    detail(
      t('Ustawienia', 'Settings'),
      <>
        <label>
          {t('Język', 'Language')}
          <select
            defaultValue={en ? 'EN' : 'PL'}
            onChange={(e) => {
              lang(e.target.value === 'EN')
              close()
            }}
          >
            <option value="PL">Polski</option>
            <option value="EN">English</option>
          </select>
        </label>
        <label>
          {t('Jakość grafiki', 'Graphics quality')}
          <select defaultValue={quality} onChange={(e) => level(e.target.value)}>
            {['Auto', 'Performance', 'Balanced', 'Ultra'].map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <label>
          {t('Animacje', 'Animations')}
          <input type="checkbox" defaultChecked={motion} onChange={(e) => animate(e.target.checked)} />
        </label>
        {'vibrate' in navigator && (
          <label>
            {t('Wibracje', 'Haptics')}
            <input type="checkbox" defaultChecked={haptic} onChange={(e) => vibe(e.target.checked)} />
          </label>
        )}
        <div className="cd-pair">
          <a href={experiencePath}>Bernecki World</a>
          <a href="/b-crm/">B-CRM</a>
        </div>
        <a className="cd-out" href={en ? '/en' : '/'}>
          {t('Portfolio Kacpra', 'Kacper’s portfolio')}
        </a>
        <button onClick={reset}>
          <RotateCcw />
          {t('Resetuj Cardevo', 'Reset Cardevo')}
        </button>
      </>,
    )
  }
  useEffect(() => {
    write('pl', !en)
    document.documentElement.lang = en ? 'en' : 'pl'
    write('still', !motion)
    write('quality', quality)
    write('cd.wallet', wallet)
    write('crm.vibrate', haptic)
  }, [en, motion, quality, wallet, haptic])
  useEffect(() => {
    write(saveKey, g)
    if (g.last.seq === last.current) return
    last.current = g.last.seq
    if (g.last.code === 'incident' && dev)
      pick(
        g.incident?.status === 202
          ? 10
          : g.incident?.status === 503
            ? 2
            : [404, 409].includes(g.incident?.status || 0)
              ? 5
              : 4,
      )
    if (g.mission !== prev) {
      savePrev(m)
      explode(false)
      if (m === 8) {
        const done = read<number[]>('done', [])
        if (!done.includes(1)) write('done', [...done, 1])
        go('play')
      }
    }
    const showIt = !['design', 'move', 'edit', 'rules'].includes(g.last.code)
    toast(showIt)
    if (showIt) {
      tone(g.last.ok ? (m !== prev ? 660 : 440) : 105)
      if (haptic) navigator.vibrate?.(g.last.ok ? 13 : [22, 50, 22])
    }
    const timer = setTimeout(
      () => {
        toast(false)
      },
      g.last.ok ? 1900 : 3300,
    )
    return () => clearTimeout(timer)
  }, [g])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        sheet ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.metaKey ||
        e.ctrlKey
      )
        return
      if (e.key === 'Escape') {
        if (!play || dev) go('play')
        else if (layers) explode(false)
        else if (studio) setStep(step - 1)
        else home(!back)
      }
      if (e.key.toLowerCase() === 'v') go(dev ? 'play' : 'dev')
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  useEffect(() => {
    const vv = window.visualViewport
    function height() {
      const typing =
        document.activeElement?.matches(
          'textarea,input[type="text"],input[type="number"],input:not([type])',
        ) &&
        vv &&
        vv.height < innerHeight * 0.8
      document.body.classList.toggle('cd-typing', !!typing)
      document.documentElement.style.setProperty('--cdH', typing ? vv.height + 'px' : '100dvh')
      document.documentElement.style.setProperty('--cdTop', typing ? vv.offsetTop + 'px' : '0px')
    }
    height()
    vv?.addEventListener('resize', height)
    vv?.addEventListener('scroll', height)
    return () => {
      vv?.removeEventListener('resize', height)
      vv?.removeEventListener('scroll', height)
      document.body.classList.remove('cd-typing')
      document.documentElement.style.removeProperty('--cdH')
      document.documentElement.style.removeProperty('--cdTop')
    }
  }, [])
  const actionIcon = intro
    ? WalletCards
    : area === 'dev'
      ? CodeXml
      : area === 'map'
        ? Focus
        : area === 'lab'
          ? BookOpen
          : area === 'gallery'
            ? Layers3
            : m === 2
              ? g.qr === 'idle'
                ? QrCode
                : ScanLine
              : m === 3
                ? c.stamps >= g.program.goal
                  ? Gift
                  : Stamp
                : m === 4
                  ? ChartNoAxesCombined
                  : m === 5
                    ? MapIcon
                    : m === 6
                      ? Smartphone
                      : m === 8
                        ? Sparkles
                        : Check
  const ActionIcon = actionIcon
  const product = {
    program: g.program,
    platform: wallet,
    amount: 0,
    code: 'DEMO',
    en,
    motion: sceneMotion,
    quality: activeProfile.toLowerCase(),
  }
  function scene() {
    if (intro)
      return (
        <button className="cd-marker" aria-label={task.action} onClick={begin}>
          <i>
            <Coffee />
          </i>
          <b>{first ? t('Studio kart', 'Card studio') : 'Luma Café'}</b>
          <em />
          <span />
        </button>
      )
    if (area === 'dev')
      return (
        <Graph
          game={g}
          en={en}
          active={index}
          onSelect={(k) => {
            pick(k)
            extra.inspect(k)
          }}
          motion={sceneMotion}
          quality={activeProfile}
        />
      )
    if (area === 'gallery')
      return (
        <>
          <Product {...product} mode="gallery" image={gallery[index].example} concept={gallery[index].id} />
          <small className="cd-caption">
            {gallery[index].verified
              ? 'Cardevo · ' + t('oficjalny projekt', 'official design')
              : t('Koncepcja gry', 'Game concept')}
          </small>
        </>
      )
    if (area === 'lab')
      return (
        <div className="cd-lab">
          {(['apple', 'google'] as const).map((w) => (
            <section key={w}>
              <div>
                <Product {...product} mode="phone" platform={w} />
              </div>
              <button onClick={() => extra.study(index)}>{walletName(w)}</button>
            </section>
          ))}
        </div>
      )
    if (area === 'map' || m === 5 || m === 8 || (m === 6 && g.version > 1) || m === 4)
      return (
        <>
          <City
            state={g}
            dispatch={send}
            mode={
              area === 'map' ? 'map' : m === 5 ? 'radius' : m === 6 ? 'updates' : m === 8 ? 'final' : 'map'
            }
            en={en}
            motion={sceneMotion}
            quality={product.quality}
            onCafe={() => {
              if (area === 'map') go('play')
              else if (m === 8) extra.summary()
              else extra.logs()
            }}
          />
          {area === 'play' && m === 4 && g.trials.length > 0 && (
            <div className="cd-chart" key={g.last.seq}>
              <small>
                {t('Wizyty', 'Visits')} · 14 {t('dni', 'days')}
              </small>
              <div>
                {g.trials.at(-1)!.daily.map((d, i) => (
                  <i
                    style={{ height: Math.min(100, d.visits * 2) + '%', animationDelay: i * 40 + 'ms' }}
                    key={i}
                    title={String(d.visits)}
                  />
                ))}
              </div>
            </div>
          )}
          {area === 'play' && m === 5 && g.geo.inside && (
            <button className="cd-bubble" onClick={() => extra.study(6)}>
              <Smartphone />
              <span>
                {walletName(g.customers[0].wallet)} · Demo
                <b>
                  {g.customers[0].wallet === 'apple'
                    ? g.geo.message
                    : t('Karta w pobliżu', 'Nearby pass') + ' · ' + g.program.name}
                </b>
              </span>
            </button>
          )}
        </>
      )
    if (m === 2 && g.qr !== 'scanned') return <QRsign game={g} en={en} run={task.run} />
    const owner = m === 7 ? g.customers[0] : c
    return (
      <>
        {(studio || m === 6) && (
          <div className="cd-viewtools">
            <WalletSwitch value={wallet} set={change} />
            <button
              aria-label={t('Warstwy', 'Layers')}
              title={t('Warstwy', 'Layers')}
              aria-pressed={layers}
              onClick={() => explode(!layers)}
            >
              <Layers3 />
            </button>
          </div>
        )}
        <div className={'cd-device ' + (studio || m === 6 ? 'has-tools' : '')}>
          <Product
            {...product}
            program={m === 6 ? { ...g.program, ...g.update } : g.program}
            mode={(studio || m === 6) && layers ? 'layers' : studio || m === 6 ? 'studio' : 'phone'}
            platform={m === 3 || m === 7 ? owner.wallet : wallet}
            code={owner.cardId || 'DEMO'}
            amount={owner.stamps}
          />
        </div>
        {m === 3 && ['stamp', 'unlocked'].includes(g.last.code) && motion && (
          <div className="cd-stamp" key={g.last.seq}>
            <Coffee />
            +1
          </div>
        )}
        {m === 3 && !g.online && (
          <div className="cd-offline">
            <WifiOff />
            Offline
          </div>
        )}
        {studio && (
          <small className="cd-caption">
            <Hand size={14} />
            {t('Obróć lub przybliż', 'Rotate or zoom')} · Demo
          </small>
        )}
      </>
    )
  }
  function openTerminal() {
    detail(t('Tabliczka Cardevo NFC', 'Cardevo NFC display'), <Terminal en={en} still={!motion} quality={activeProfile} />, true)
  }
  const project = () => detail(t('O projekcie', 'About Cardevo'), <Project t={t} go={go} />)
  const nav = [
    [MapIcon, t('Mapa', 'Map'), () => go(area === 'map' ? 'play' : 'map'), 'map'],
    [ListChecks, t('Misje', 'Missions'), list, 'play'],
    [WalletCards, t('Galeria', 'Gallery'), () => go(area === 'gallery' ? 'play' : 'gallery'), 'gallery'],
    [FlaskConical, 'Wallet Lab', () => go(area === 'lab' ? 'play' : 'lab'), 'lab'],
    [Info, t('Projekt', 'Project'), project, 'about'],
  ] as const
  const backLabel = t('Wróć', 'Back')
  return (
    <div
      className={
        'cd ' + (intro ? 'cd-intro' : counter ? 'cd-counter' : 'cd-panel') + (!motion ? ' cd-still' : '')
      }
      data-area={area}
      data-mission={m}
      data-step={step}
    >
      <div className="cd-env" />
      <div className="cd-shade" />
      <header className="cd-head">
        <a className="cd-brand" aria-label="Bernecki World" href={experiencePath}>
          <img src="/mark.svg" alt="" />
          <span>
            BERNECKI <b>WORLD</b>
          </span>
        </a>
        <i className="cd-divider" />
        <button className="cd-word" onClick={project}>
          <img src="/cardevo-lockup.svg" alt="Cardevo" />
        </button>
        <div className="cd-tools">
          <ChapterLink en={en} id="cardevo"/>
          <button
            className="cd-dev"
            title="Developer Vision (V)"
            aria-label="Developer Vision"
            aria-pressed={dev}
            onClick={() => go(dev ? 'play' : 'dev')}
          >
            <CodeXml />
            <span>Developer Vision</span>
            <i />
          </button>
          <i className="cd-divider" />
          <button
            className="cd-sound"
            aria-label={t('Dźwięk', 'Sound')}
            aria-pressed={sound}
            onClick={() => {
              audio(!sound)
              toggleAudio(!sound)
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button aria-label={t('Ustawienia', 'Settings')} onClick={settings}>
            <Settings />
          </button>
          <a className="cd-home" href={experiencePath} aria-label="Bernecki World">
            <ArrowLeft />
            {t('Wróć do świata', 'Back to world')}
          </a>
        </div>
      </header>
      <div className="cd-top" style={{ '--progress': fraction + '%' } as React.CSSProperties}>
        <div className="cd-chapter">
          {intro ? (
            <>
              <small>
                <i />
                CHAPTER 02
              </small>
              <h2>The Wallet District</h2>
              <p className="cd-motto">Don’t build another app. Build a reason to return.</p>
            </>
          ) : (
            <>
              <button
                aria-label={backLabel}
                className="cd-back"
                onClick={() => {
                  if (!play || dev) go('play')
                  else if (studio) setStep(step - 1)
                  else home(true)
                }}
              >
                <ChevronLeft />
              </button>
              <button className="cd-title" onClick={play ? list : () => go('play')}>
                <small>{play && !finish ? t('Misja ', 'Mission ') + seq(m - 1) + ' / 07' : 'Cardevo'}</small>
                <strong>
                  {title}
                  {play && <ChevronDown size={16} />}
                </strong>
              </button>
            </>
          )}
        </div>
        <button className="cd-status" onClick={extra.logs} aria-label={t('Dziennik zdarzeń', 'Event log')}>
          <i />
          <span>{t('Symulacja', 'Simulation')}</span>
          <Activity />
        </button>
      </div>
      <main className="cd-scene" aria-label={title}>
        <Suspense
          fallback={
            <div className="cd-loader">
              <img alt="Cardevo" src="/cardevo/mark.svg" />
            </div>
          }
        >
          {scene()}
        </Suspense>
      </main>
      <section className="cd-task" aria-label={t('Bieżące zadanie', 'Current task')}>
        <button className="cd-taskline" onClick={play ? list : () => go('play')}>
          <small>
            {studio
              ? t('Krok ', 'Step ') + seq(step - 1) + ' / 04'
              : play
                ? finish
                  ? t('Finał', 'Finale')
                  : t('Misja ', 'Mission ') + seq(m - 1) + ' / 07'
                : labels[area]}
          </small>
          <span
            className="cd-progress"
            aria-label={t('Postęp kampanii', 'Campaign progress')}
            role="progressbar"
            aria-valuenow={fraction}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            {(studio ? missions.slice(0, 4) : missions).map((_, i) => (
              <i key={i} className={i <= (studio ? step - 1 : m - 1) ? 'active' : ''} />
            ))}
          </span>
          {intro && <ChevronDown size={17} />}
        </button>
        <h1>{task.title}</h1>
        <p>{task.hint}</p>
        {task.controls}
        <div className="cd-actrow">
          {studio && step > 1 && (
            <button
              className="cd-prev"
              aria-label={t('Poprzedni krok', 'Previous step')}
              onClick={() => setStep(step - 1)}
            >
              <ChevronLeft />
            </button>
          )}
          <button disabled={task.disabled} className="cd-primary cd-cta" onClick={task.run}>
            <ActionIcon />
            {task.action}
          </button>
        </div>
        {(area === 'lab' || (play && m === 2)) && (
          <button type="button" className="cd-bench-entry" onClick={openTerminal}>
            <Nfc /> {t('Sprawdź tabliczkę NFC', 'Try the NFC display')}
          </button>
        )}
      </section>
      <nav className="cd-nav" aria-label={t('Nawigacja', 'Navigation')}>
        {nav.map(([Icon, label, run, id]) => (
          <button key={id} onClick={run} aria-current={area === id ? 'page' : undefined}>
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      {intro && (
        <button
          className="cd-mapshot"
          onClick={() => go('map')}
          aria-label={t('Otwórz miasto 3D', 'Explore 3D city')}
        >
          <Box />
          3D
        </button>
      )}
      {notice && (
        <div key={g.last.seq} role="status" className={'cd-toast' + (g.last.ok ? '' : ' bad')}>
          {g.last.ok ? <CircleCheck /> : <CircleAlert />}
          {en ? g.last.en : g.last.pl}
        </div>
      )}
      {sheet && <Sheet key={sheet.id} {...sheet} close={close} en={en} />}
    </div>
  )
}

export default function Cardevo() {
  return <Suspense>{location.pathname === '/pass.html' ? <Pass /> : <App />}</Suspense>
}
