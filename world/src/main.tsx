import { chapterMeta } from './perspective/chapters'
import { engineeringPath } from './engineering/bridge'
import { CodeXml } from 'lucide-react'
import { lazy, Suspense, useRef, useEffect, useState } from 'react'
import {
  Settings2,
  Map as MapIcon,
  X,
  RotateCcw,
  Box,
  LayoutGrid,
  Check,
  Diamond,
  Home,
  ChevronLeft,
  ChevronRight,
  Mouse,
  Keyboard,
  Orbit,
} from 'lucide-react'
import './fonts.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-ext-500.css'
import './style.css'
import { places, number, read, write } from './data'
import { Intro, Gate } from './Intro'
import { Radar, Atlas } from './Map'
import Dossier from './Dossier'
import { districtPaths, travel, ready as frameReady } from './routes'
import { isAudioEnabled, toggleAudio, tone } from './sound'
import type { Quality, SceneState } from './types'
import type { World } from './world'

const Portfolio = lazy(() => import('./Portfolio'))
const Wallet = lazy(() => import('./Wallet'))
const Engineering = lazy(() => import('./Engineering'))
const AI = lazy(() => import('./AI'))
const index = () => places.findIndex((p) => p[5] === location.pathname.split('/')[1])
type View = 'map' | 'portfolio' | 'contact' | 'settings' | null
function Clock() {
  const [time, tick] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => tick(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return <span className="clock">{time.toISOString().slice(11, 19)} UTC</span>
}
function App({ transitioned = false }: { transitioned?: boolean }) {
  const [home, setHome] = useState(index() < 0 && !location.pathname.startsWith('/world')),
    [view, setView] = useState<View>(location.hash === '#portfolio' ? 'portfolio' : null)
  const [id, select] = useState(index),
    [pl, lang] = useState(() => read('pl', true))
  const [sound, audio] = useState(isAudioEnabled),
    [quality, setQuality] = useState<Quality>(() => read('quality', 'Auto'))
  const [still, reduce] = useState(() =>
    read('still', matchMedia('(prefers-reduced-motion: reduce)').matches),
  )
  const [wire, technical] = useState(() => read('wire', false)),
    [debug, debugMode] = useState(false)
  const [started, begin] = useState(!home)
  const [fallback, noGL] = useState(false),
    [loaded, ready] = useState(false)
  const [done, save] = useState<number[]>(() => read('done', [])),
    [finale, finish] = useState(false)
  const [notice, award] = useState(-1)
  const scene = useRef<World | null>(null),
    modal = useRef<HTMLDialogElement>(null)
  const pending = useRef(new Map<number, [number, number]>())
  function signalFor(n: number, s: number, v: number) {
    if (scene.current) scene.current.signal(n, s, v)
    else pending.current.set(n, [s, v])
  }
  const state: SceneState = { id, quality, focus: id >= 0, still, wire, done, finale, open: !home && !view }
  const latest = useRef(state)
  latest.current = state
  const t = (a: string, b: string) => (pl ? b : a)
  const close = t('Close', 'Zamknij')
  const see = (v: View) => {
    setView(v)
    tone(300)
  }
  function navigate(n: number, record = true) {
    if (n >= 1 && n <= 5) return travel(districtPaths[n])
    if (n !== -2) begin(true)
    award(-1)
    finish(false)
    setHome(n === -2)
    select(n < 0 ? -1 : n)
    setView(null)
    tone(n >= 0 ? 230 + n * 30 : 150, 0.52)
    const url = n === -2 ? '/home/' : n === -1 ? '/world/' : '/' + places[n][5] + '/'
    if (record && url !== location.pathname) history.pushState(null, '', url)
    if (record && n === latest.current.id) scene.current?.reset()
    else if (n >= 0) signalFor(n, 0, 0)
  }
  function enter() {
    if (fallback) see('portfolio')
    else navigate(-1)
  }
  function complete(n: number) {
    if (latest.current.id !== n) return
    if (done.includes(n)) {
      award(n)
      return
    }
    const next = [...done, n]
    save(next)
    write('done', next)
    award(n)
    tone(680, 0.64)
  }
  useEffect(() => {
    if (!started) return
    let active = true
    const onFail = () => {
      noGL(true)
      frameReady()
      if (!latest.current.focus && latest.current.open) setView('map')
    }
    const host = document.getElementById('viewport')!
    import('./world')
      .then(({ world }) => {
        if (!active) return
        scene.current = world(host, () => latest.current, navigate, onFail, frameReady)
        pending.current.forEach(([s, v], n) => scene.current?.signal(n, s, v))
        pending.current.clear()
        ready(true)
      })
      .catch((e) => {
        if (!active) return
        console.warn('3D unavailable', e)
        onFail()
      })
    return () => {
      active = false
      scene.current?.dispose()
      scene.current = null
    }
  }, [started])
  useEffect(() => {
    document.documentElement.lang = pl ? 'pl' : 'en'
    document.documentElement.toggleAttribute('data-still', still)
    document.title = id >= 0 ? places[id][0] + ' — Bernecki World' : pl ? chapterMeta('hub').title : 'Bernecki World · Kacper Bernecki'
    write('pl', pl)
    write('quality', quality)
    write('still', still)
    write('wire', wire)
  }, [pl, quality, still, id, wire])
  useEffect(() => {
    if (view) {
      modal.current?.showModal()
      modal.current?.scrollTo(0, 0)
    } else modal.current?.close()
  }, [view])
  useEffect(() => {
    const back = () => {
      scene.current?.cancelDeparture()
      navigate(location.pathname.startsWith('/world') ? -1 : index() < 0 ? -2 : index(), false)
      if (location.hash === '#portfolio') setView('portfolio')
    }
    const depart = (event: Event) => {
      setView(null)
      modal.current?.close()
      const district = (event as CustomEvent<number>).detail
      if (district >= 0) scene.current?.depart(district)
    }
    function key(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.repeat ||
        (e.key !== 'Escape' && /input|textarea|select/i.test((e.target as HTMLElement).tagName))
      )
        return
      if (e.key === 'Escape') {
        e.preventDefault()
        if (view) see(null)
        else if (!home) navigate(id >= 0 ? -1 : -2)
      }
      if (e.key.toLowerCase() === 'm' && (!view || view === 'map')) see(view ? null : 'map')
      if (!view && !home) {
        if (e.key.toLowerCase() === 'f') technical((v) => !v)
        if (e.key === '\x60') debugMode((v) => !v)
        if (e.key.toLowerCase() === 'r') scene.current?.reset()
      }
    }
    window.addEventListener('keydown', key)
    window.addEventListener('world:sync', back)
    window.addEventListener('world:depart', depart)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('world:sync', back)
    window.removeEventListener('world:depart', depart)
    }
  }, [home, id, view])
  const Mission = id === 1 || id === 2 ? Wallet : id === 3 || id === 4 ? Engineering : AI
  const map = t('World map', 'Mapa świata'),
    settings = t('Settings', 'Ustawienia'),
    quick = t('Quick portfolio', 'Portfolio'),
    contact = t('Contact', 'Kontakt')
  const overview = t('World overview', 'Widok świata')
  return (
    <>
      <div id="viewport" className={home ? 'hidden' : ''} />
      {(!transitioned || home || fallback) && <Gate interactive={home} still={still} go={() => navigate(0)} active={home || fallback || !loaded} />}
      <header>
        <button className="brand" onClick={() => travel(pl ? '/' : '/en/')} aria-label="Bernecki.dev">
          <img src="/mark.svg" alt="" />
          BERNECKI <b>WORLD</b>
        </button>
        <nav>
          <button
            className="sound"
            aria-label={t('Sound', 'Dźwięk')}
            aria-pressed={sound}
            onClick={() => {
              audio(!sound)
              toggleAudio(!sound)
            }}
          >
            <span>
              {[6, 14, 21, 11, 17, 7].map((h, i) => (
                <i key={i} style={{ height: h, animationDelay: i * -0.17 + 's' }} />
              ))}
            </span>
            <b>{sound ? t('Sound on', 'Dźwięk wł.') : t('Sound off', 'Dźwięk wył.')}</b>
          </button>
          <i className="split" />
          <button className="lang" aria-label={pl ? 'English' : 'Polski'} onClick={() => lang(!pl)}>
            <span className={pl ? 'dim' : ''}>EN</span>
            <em>/</em>
            <span className={!pl ? 'dim' : ''}>PL</span>
          </button>
          <button className="icon" title="Technical Overview" aria-label="Technical Overview" onClick={() => travel(engineeringPath(!pl, 'technical'))}>
            <CodeXml size={21} />
          </button>
          <button className="icon" title={settings} aria-label={settings} onClick={() => see('settings')}>
            <Settings2 size={21} />
          </button>
          <button className="contact" onClick={() => see(home ? 'contact' : 'portfolio')}>
            {home ? contact : quick}
            {!home && <LayoutGrid size={16} />}
          </button>
        </nav>
      </header>
      {home ? (
        <Intro pl={pl} enter={enter} portfolio={() => see('portfolio')} />
      ) : (
        <>
          <main className="game">
            {fallback && id < 0 && !finale && (
              <div className="offline">
                <p>
                  {t(
                    '3D is unavailable. Play the interactive missions in 2D.',
                    'Tryb 3D niedostępny. Wypróbuj interaktywne misje w 2D.',
                  )}
                </p>
                <button className="cta" onClick={() => see('map')}>
                  {map}
                </button>
              </div>
            )}
            {id < 0 && !finale && (
              <div className="points">
                {places.map(([name], i) => (
                  <button
                    key={i}
                    id={'node' + i}
                    data-destination={districtPaths[i]}
                    onPointerUp={(e) => {
                      if (e.pointerType === 'touch') navigate(i)
                    }}
                    onClick={() => navigate(i)}
                  >
                    <span>{done.includes(i) ? <Check size={14} /> : number(i)}</span>
                    {name}
                  </button>
                ))}
              </div>
            )}
            {id < 0 && (
              <div className="location mono">
                {finale ? (
                  <>
                    <strong>{t('Systems connected', 'Systemy połączone')}</strong>
                    <button className="cta" onClick={() => finish(false)}>
                      {overview}
                    </button>
                  </>
                ) : (
                  <>
                    <span>
                      <i className="live" />
                      {overview}
                    </span>
                    <small>{t('Select a district', 'Wybierz dzielnicę')}</small>
                  </>
                )}
              </div>
            )}
            {!fallback && (
              <div className="tools">
                <button
                  title={t('Reset camera', 'Przywróć kamerę') + ' (R)'}
                  onClick={() => scene.current?.reset()}
                >
                  <RotateCcw />
                </button>
                <button
                  title={t('Wireframe', 'Siatka') + ' (F)'}
                  aria-pressed={wire}
                  onClick={() => technical(!wire)}
                >
                  <Box />
                </button>
                {id >= 0 && (
                  <button title={overview} onClick={() => navigate(-1)}>
                    <Orbit />
                  </button>
                )}
              </div>
            )}
            {id < 0 && (
              <div className="mini">
                <Radar active={id} done={done} visit={navigate} />
              </div>
            )}
            {debug && <output id="debug" className="mono" />}
          </main>
          {id >= 0 && (
            <aside key={id} className="panel">
              <div className="panelhead">
                <div className="mono">
                  {number(id)} / 07 <i /> {places[id][pl ? 2 : 1]}
                </div>
                <button className="icon" title={overview} onClick={() => navigate(-1)}>
                  <X />
                </button>
                <h2>{places[id][0]}</h2>
                <small className="mono">
                  <i className="live" />
                  {t('Local simulation', 'Symulacja lokalna')} {done.includes(id) && <Check size={16} />}
                </small>
              </div>
              <div className="mission" tabIndex={0} role="region" aria-label={places[id][0]}>
                <Suspense fallback="…">
                  <Mission
                    id={id}
                    pl={pl}
                    complete={() => complete(id)}
                    signal={(s, v = 0) => signalFor(id, s, v)}
                  />
                </Suspense>
                <Dossier id={id} pl={pl} unlocked={done.includes(id)} />
                <div className="row cycle">
                  <button onClick={() => navigate((id + 6) % 7)}>
                    <ChevronLeft size={14} />
                    {places[(id + 6) % 7][0]}
                  </button>
                  <button onClick={() => navigate((id + 1) % 7)}>
                    {places[(id + 1) % 7][0]}
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
              {notice >= 0 && (
                <div className="reward" role="status">
                  <span className="mono">
                    <Diamond size={15} /> {t('Fragment acquired', 'Zdobyto fragment')} {done.length}/7
                  </span>
                  <b>{places[id][pl ? 4 : 3]}</b>
                  <button aria-label={close} className="icon" onClick={() => award(-1)}>
                    <X size={16} />
                  </button>
                  <button
                    className="next"
                    onClick={() => {
                      if (done.length === 7) {
                        navigate(-1)
                        finish(true)
                      } else
                        navigate(
                          Array.from({ length: 7 }, (_, i) => (i + id + 1) % 7).find(
                            (n) => !done.includes(n),
                          )!,
                        )
                    }}
                  >
                    {done.length === 7
                      ? t('Activate ecosystem', 'Uruchom ekosystem')
                      : t('Next mission', 'Kolejna misja')}
                  </button>
                </div>
              )}
            </aside>
          )}
        </>
      )}
      <footer className={id >= 0 ? 'compact' : ''}>
        {home ? (
          <div className="status mono">
            <i className="live" />
            {t('System online', 'System aktywny')}
            <i className="split" />
            <Clock />
          </div>
        ) : (
          <div className="status mono">
            <button
              onClick={() => navigate(id >= 0 ? -1 : -2)}
              title={id >= 0 ? overview : t('Home', 'Start')}
            >
              <Home size={18} />
            </button>
            <button
              onClick={() => {
                if (done.length === 7) {
                  navigate(-1)
                  finish(true)
                } else see('map')
              }}
            >
              <Diamond size={16} color="var(--lime)" />
              {done.length}/7 <span>{t('Fragments', 'Fragmenty')}</span>
            </button>
          </div>
        )}
        {!home && !fallback && (
          <div className="hints mono">
            <Mouse size={15} />
            {t('Drag / Zoom', 'Obróć / Zbliż')} <Keyboard size={16} />
            WASD
          </div>
        )}
        <button className="mapbtn" onClick={() => see('map')}>
          <MapIcon size={20} />
          {map}
          <kbd>M</kbd>
        </button>
      </footer>
      <dialog
        ref={modal}
        className={view ?? ''}
        aria-label={
          view === 'settings' ? settings : view === 'map' ? map : view === 'contact' ? contact : quick
        }
        onCancel={() => see(null)}
        onClick={(e) => {
          if (e.target === modal.current) see(null)
        }}
      >
        {view && (
          <section>
            <div className="modalhead">
              <span className="mono">
                {view === 'settings' ? settings : view === 'map' ? map : view === 'contact' ? contact : quick}
              </span>
              <button aria-label={close} className="icon" onClick={() => see(null)}>
                <X />
              </button>
            </div>
            {view === 'settings' ? (
              <div className="prefs">
                <label>
                  {t('Graphics', 'Grafika')}
                  <select value={quality} onChange={(e) => setQuality(e.target.value as Quality)}>
                    {['Auto', 'Ultra', 'Balanced', 'Performance'].map((q) => (
                      <option key={q}>{q}</option>
                    ))}
                  </select>
                </label>
                <button aria-pressed={!still} onClick={() => reduce(!still)}>
                  {t('Motion', 'Animacje')}
                  <i />
                </button>
                <button
                  aria-pressed={sound}
                  onClick={() => {
                    audio(!sound)
                    toggleAudio(!sound)
                  }}
                >
                  {t('Sound', 'Dźwięk')}
                  <i />
                </button>
                <button aria-pressed={wire} onClick={() => technical(!wire)}>
                  {t('Wireframe in world', 'Siatka w świecie 3D')}
                  <i />
                </button>
                <p>
                  {t(
                    'Drag to orbit · Scroll or pinch to zoom · WASD / arrows to fly · R to recenter · M for map · F for wireframe · Esc to return.',
                    'Przeciągnij, aby obracać · Zbliżaj kółkiem lub gestem · WASD / strzałki to lot · R centruje kamerę · M otwiera mapę · F włącza siatkę · Esc wraca.',
                  )}
                </p>
              </div>
            ) : view === 'map' ? (
              <Atlas pl={pl} active={id} done={done} visit={navigate} />
            ) : (
              <Suspense fallback="…">
                <Portfolio unavailable={fallback} contact={view === 'contact'} pl={pl} visit={navigate} />
              </Suspense>
            )}
          </section>
        )}
      </dialog>
    </>
  )
}

export default App
