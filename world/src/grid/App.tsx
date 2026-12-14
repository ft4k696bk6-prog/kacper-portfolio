import { ChapterLink } from '../engineering/ChapterLink'
import { Experiment } from '../Experiment'
import { useState, useMemo } from 'react'
import { FlaskConical } from 'lucide-react'
import { compareRoof } from './experiment'
import { experiencePath } from '../routes'
import { lazy, Suspense } from 'react'
import {
  Sun,
  HousePlug,
  UtilityPole,
  BatteryMedium,
  ChevronDown,
  VolumeX,
  Volume2,
  Layers,
  Settings,
  Map,
  Info,
  ListChecks,
  Activity,
  ScanLine,
  ArrowLeft,
  RotateCcw,
  CodeXml,
  Play,
  Pause,
  ChevronUp,
  Focus,
  Power,
  CircuitBoard,
  Moon,
  PanelTop,
  ChartSpline,
  SlidersHorizontal,
} from 'lucide-react'
import '../fonts.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-ext-500.css'
import '../card/district.css'
import './grid.css'
import { toggleAudio } from '../sound'
import { Task } from './Task'
import { useSession } from './session'
import { views, name, number, clock } from './campaign'
import { weatherIcons } from './Panels'
const Scene = lazy(() => import('./Scene'))
const Vision = lazy(() => import('./Vision').then((m) => ({ default: m.Vision })))
const Drawer = lazy(() => import('./Drawer'))
const roofNumbers = {
  pl: new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2 }),
  en: new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }),
}
function App() {
  const u = useSession()
  const {
    g,
    c,
    m,
    tick,
    f,
    weather,
    en,
    t,
    n,
    dev,
    quality,
    motion,
    sound,
    mode,
    selected,
    toast,
    view,
    reset,
    speed,
    flow,
    change,
    open,
    close,
    camera,
    pick,
    vision,
    play,
  } = u
  const [panels, count] = useState<number|null>(null)
  const [clouds, cloud] = useState(false)
  const test = useMemo(()=>panels===null?null:compareRoof(panels,clouds,48),[panels,clouds])
  const roofNumber = roofNumbers[en ? 'en' : 'pl'].format
  const Sky = !f.online ? weatherIcons.rain : f.sun === 0 ? Moon : weatherIcons[weather]
  const nav = [
    [Map, t('Mapa', 'Map'), 'map'],
    [ListChecks, t('Misje', 'Missions'), 'missions'],
    [HousePlug, n('home'), 'home'],
    [CircuitBoard, t('System', 'System'), 'more'],
    [Info, t('Projekt', 'Project'), 'project'],
  ] as const
  const data = [
    [Sun, t('Produkcja', 'Solar'), number(f.pv), 'kW', 'pv'],
    [HousePlug, t('Zużycie', 'Load'), number(f.load), 'kW', 'loads'],
    [BatteryMedium, n('battery'), c.capacity ? number((100 * f.soc) / c.capacity, 0) : '—', '%', 'battery'],
    [
      UtilityPole,
      !f.online ? t('Awaria', 'Outage') : f.grid >= 0 ? t('Z sieci', 'Import') : t('Do sieci', 'Export'),
      number(Math.abs(f.grid)),
      'kW',
      'meter',
    ],
  ] as const
  return (
    <div
      className={'cd eg' + (motion ? '' : ' cd-still') + (dev ? ' eg-dev' : '')}
      data-m={m}
      data-view={test ? 'roof' : view}
      data-night={!f.online}
    >
      <header className="cd-head">
        <a className="cd-brand" aria-label="Bernecki World" href={experiencePath}>
          <img src="/mark.svg" alt="" />
          <span>
            BERNECKI <b>WORLD</b>
          </span>
        </a>
        <i className="cd-divider" />
        <button className="cd-word" onClick={() => open('project')}>
          <img src="/grid/logo.png" alt="Re-Energy System" />
        </button>
        <div className="cd-tools">
          <ChapterLink en={en} id="energy"/>
          <button
            className="cd-dev"
            title="Developer Vision (V)"
            aria-label="Developer Vision"
            aria-pressed={dev}
            onClick={() => {
              vision(!dev)
              play(0)
            }}
          >
            <CodeXml />
            <span>Developer Vision</span>
            <i />
          </button>
          <i className="cd-divider" />
          <button
            aria-pressed={sound}
            aria-label={t('Dźwięk', 'Sound')}
            onClick={() => {
              toggleAudio(!sound)
              u.audio(!sound)
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button aria-label={t('Ustawienia', 'Settings')} onClick={() => open('settings')}>
            <Settings />
          </button>
          <a className="cd-home" href={experiencePath}>
            <ArrowLeft />
            {t('Wróć do świata', 'Back to world')}
          </a>
        </div>
      </header>
      {dev ? (
        <div className="eg-vision">
          <Suspense fallback={<div className="eg-placeholder" />}>
            <Vision
              en={en}
              config={c}
              frame={f}
              motion={motion}
              inspect={(id, sw) => open((sw ? 'sw-' : 'eg-') + id)}
            />
          </Suspense>
        </div>
      ) : (
        <>
          <div className="eg-base" />
          <Suspense>
            <Scene
              c={test?.c ?? c}
              frame={test?.frame ?? f}
              motion={motion}
              quality={quality.toLowerCase()}
              en={en}
              weather={test ? (clouds?'overcast':'sun') : weather}
              showEV={g.reached >= 6 || c.ev}
              showFlow={!!test || flow}
              mission={m}
              view={test ? 'roof' : view}
              cut={false}
              select={selected}
              reset={reset}
              pick={pick}
              paused={!!mode}
            />
          </Suspense>
          <div className="eg-vignette" />
          <div className="eg-status">
            <div className="eg-kicker">
              <i /> {t('Rozdział', 'Chapter')} 04 <b>/</b> {t('Symulacja OZE', 'Energy simulation')}
            </div>
            <div className="eg-meters">
              {data.map(([Icon, label, val, unit, id]) => (
                <button key={id} onClick={() => open(id)}>
                  <span>
                    <Icon />
                    {label}
                  </span>
                  <b>
                    {val} <em>{unit}</em>
                  </b>
                </button>
              ))}
            </div>
          </div>
          <div className="eg-time">
            <div className="eg-tline">
              <button
                className="eg-timeview"
                aria-label={t('Pogoda i wykres', 'Weather and chart')}
                onClick={() => open('timeline')}
              >
                <Sky />
                <b>{clock(f.hour)}</b>
                <ChevronDown />
              </button>
              <button
                aria-label={speed ? t('Pauza', 'Pause') : t('Uruchom czas', 'Play time')}
                onClick={() => play(speed ? 0 : 1)}
              >
                {speed ? <Pause /> : <Play />}
              </button>
              <button
                aria-label={t('Tempo czasu', 'Time speed')}
                onClick={() => play(speed === 3 ? 1 : speed + 1)}
              >
                {[1, 1, 3, 7][speed]}×
              </button>
            </div>
            <div className="eg-tbar">
              <Moon />
              <input
                type="range"
                min="0"
                max="95"
                aria-label={t('Godzina', 'Hour')}
                aria-valuetext={clock(f.hour)}
                value={tick}
                onChange={(e) => {
                  play(0)
                  change({ tick: +e.target.value })
                }}
              />
              <Sun />
            </div>
          </div>
          <div className="eg-cam">
            <button className="bw-trigger" title={t('Porównaj uzysk','Compare output')} aria-label={t('Porównaj uzysk','Compare output')}
              onClick={()=>{play(0);count(9);cloud(false)}}>
              <FlaskConical/><span>{t('Test PV','Solar test')}</span>
            </button>
            <button
              aria-label={t('Warstwy', 'Layers')}
              title={t('Warstwy', 'Layers')}
              onClick={() => open('layers')}
            >
              <Layers />
            </button>
            <button
              title={t('Przekrój', 'Cutaway')}
              aria-label={t('Przekrój', 'Cutaway')}
              aria-pressed={view === 'cut'}
              onClick={() => {
                if (m === 1 && !g.read) change({ read: true })
                camera(view === 'cut' ? 'home' : 'cut')
              }}
            >
              <ScanLine />
            </button>
            <button
              aria-label={t('Przywróć kamerę', 'Reset camera')}
              title={t('Przywróć kamerę', 'Reset camera')}
              onClick={() => camera(g.read && m === 1 ? 'cut' : views[m - 1])}
            >
              <Focus />
            </button>
          </div>
          <Task u={u} />
          <button onClick={() => open('timeline')} className="eg-feed">
            <Activity />
            {!f.online
              ? f.island
                ? t('Tryb wyspowy', 'Island mode')
                : t('Awaria sieci', 'Grid failure')
              : f.charge > 0
                ? t('Ładowanie baterii', 'Charging battery')
                : f.discharge > 0
                  ? t('Zasilanie z baterii', 'Battery power')
                  : f.grid < 0
                    ? t('Eksport energii', 'Exporting power')
                    : t('Połączono z siecią', 'Grid connected')}
          </button>
        </>
      )}
      <nav className="cd-nav" aria-label={t('Nawigacja', 'Navigation')}>
        {nav.map(([Icon, label, id]) => (
          <button
            key={id}
            aria-current={mode === id || (!mode && id === 'home' && !dev) ? 'page' : undefined}
            onClick={() => {
              if (id === 'home') {
                camera('home')
              } else open(id)
            }}
          >
            <Icon />
            {label}
          </button>
        ))}
      </nav>
      {test && panels!==null && (
        <Experiment title={t('Test dachu','Roof test')} en={en} close={()=>count(null)}>
          <div className="bw-line"><label htmlFor="roof-count">{t('Panele','Panels')} · {panels}/18</label>
            <b>{roofNumber(panels*test.c.watt/1000)} kWp</b>
          </div>
          <input type="range" min="0" max="18" id="roof-count" value={panels} onChange={e=>count(e.target.valueAsNumber)}/>
          <div className="bw-pair">
            <button aria-pressed={!clouds} onClick={()=>cloud(false)}>{t('Słońce','Sunny')}</button>
            <button aria-pressed={clouds} onClick={()=>cloud(true)}>{t('Zachmurzenie','Overcast')}</button>
          </div>
          <div className="bw-line"><span>{t('Moc o 12.00','Power at noon')}</span><b>{roofNumber(test.frame.pv)} kW</b></div>
          <p aria-live="polite">{t('Pobór z sieci w ciągu doby bez PV i z PV','Daily grid imports without and with PV')}<br/>
            {roofNumber(test.base)} → {roofNumber(test.daily)} kWh</p>
          <button className="bw-next" onClick={()=>count(null)}>{t('Wróć do misji','Back to mission')}</button>
        </Experiment>
      )}
      {toast && !mode && (
        <div className="eg-toast" role="status">
          {toast}
        </div>
      )}
      {mode && (
        <Suspense>
          <Drawer u={u} />
        </Suspense>
      )}
    </div>
  )
}

export default App
