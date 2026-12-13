import { experiencePath } from '../routes'
import { lazy, Suspense } from 'react'
import {
  AudioLines,
  Power,
  Activity,
  ScanLine,
  Map,
  Focus,
  UsersRound,
  Info,
  Layers,
  Boxes,
  Settings,
  ArrowLeft,
  Waypoints,
  CircuitBoard,
  Workflow,
  CodeXml,
  Volume2,
  VolumeX,
  ChevronRight,
  ShieldCheck,
  CopyCheck,
  Globe2,
  Inbox,
  RadioTower,
  Network,
  Layers3,
  Maximize2,
  Orbit,
  Route,
  Container,
} from 'lucide-react'
import '../fonts.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-ext-500.css'
import '../card/district.css'
import './index.css'
import { Mission } from './Mission'
import { useSession } from './session'
import { roles, titles, labels, terminal } from './engine'
const Scene = lazy(() => import('./Scene'))
const Drawer = lazy(() => import('./Drawer'))
const Technical = lazy(() => import('./Technical'))
const Factory = lazy(() => import('./Factory'))
function App() {
  const u = useSession()
  const { g, m, s, en, t, dev, lab, display: d, metrics, locked, job, open, mode, sound, wide } = u
  const nav = [
    [Map, t('Mapa', 'Map'), 'map'],
    [Layers3, t('Misje', 'Missions'), 'missions'],
    [Orbit, t('Rdzeń', 'Core'), 'core'],
    [UsersRound, t('Agenci', 'Agents'), 'agents'],
    [Info, t('Projekt', 'Project'), 'project'],
  ] as const
  const count = d.team.filter((x) => x.active).length
  const busy = !!job || (m >= 5 && m < 10 && !!d.flow.length)
  const chip = job
    ? job.source + ' · ' + job.id
    : m === 1 && !g.s.jobs.length
      ? t('Nowe zapytanie', 'New enquiry')
      : m === 10
        ? t('Wyniki', 'Results')
        : t('Inspektor', 'Inspector')
  const subView = lab && !dev && !locked
  return (
    <div
      className={'cd oa' + (u.motion ? '' : ' cd-still') + (dev ? ' oa-dev' : '')}
      data-m={m}
      data-alarm={d.alarm}
      data-lab={subView}
    >
      <header className="cd-head">
        <a className="cd-brand" aria-label="Bernecki World" href={experiencePath}>
          <img src="/mark.svg" alt="" />
          <span>
            BERNECKI <b>WORLD</b>
          </span>
        </a>
        <i className="cd-divider" />
        <button className="cd-word oa-title" onClick={() => open('project')}>
          <Orbit /> B-AI
        </button>
        <div className="cd-tools">
          <button
            className="cd-dev"
            title="Developer Vision (V)"
            aria-label="Developer Vision"
            aria-pressed={dev}
            onClick={u.toggleDev}
          >
            <CodeXml />
            <span>Developer Vision</span>
            <i />
          </button>
          <i className="cd-divider" />
          <button aria-pressed={sound} aria-label={t('Dźwięk', 'Sound')} onClick={u.speaker}>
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
      {subView ? (
        <div className="oa-factory">
          <Suspense fallback={<div className="oa-loading">Automation Factory</div>}>
            <Factory
              en={en}
              value={g.factory}
              onChange={(factory) => u.patch({ factory })}
              close={u.camera}
              done={() => {
                if (m === 4) u.move(5)
                else u.camera()
              }}
            />
          </Suspense>
        </div>
      ) : (
        <>
          <div className="oa-cover" />
          <Suspense>
            <Scene {...d} />
          </Suspense>
          <div className="oa-fade" />
          {dev ? (
            <Suspense>
              <Technical u={u} />
            </Suspense>
          ) : (
            <>
              <div className="oa-status">
                <div className="oa-eyebrow">
                  <i />
                  {t('Rozdział', 'Chapter')} 05 <em>/</em> {t('Symulacja AI', 'AI simulation')}
                </div>
                <div className="oa-readings">
                  <button onClick={() => open('agents')}>
                    <span>
                      <Boxes />
                      {t('Agenci', 'Agents')}
                    </span>
                    <b>
                      {count}
                      <em> / 8</em>
                    </b>
                  </button>
                  <button onClick={() => open('history')}>
                    <span>
                      <Layers />
                      {t('Kolejka', 'Queue')}
                    </span>
                    <b>{metrics.backlog}</b>
                  </button>
                  <button onClick={() => open('budget')}>
                    <span>
                      <Activity />
                      {t('Koszt', 'Cost')}
                    </span>
                    <b>
                      {+metrics.cost.toFixed(1)} <em>u</em>
                    </b>
                  </button>
                </div>
              </div>
              <button
                className="oa-packet"
                onClick={() =>
                  job
                    ? open('inspect:' + job.id)
                    : open(m === 10 ? 'summary' : m === 1 && !g.s.jobs.length ? 'incoming' : 'history')
                }
              >
                <span className="oa-badge">{d.gate ? <ShieldCheck /> : busy ? <Activity /> : <Inbox />}</span>
                <span>{chip}</span>
                <ChevronRight />
              </button>
              <div className="oa-camera">
                <button
                  title={t('Widok marek', 'Company view')}
                  aria-label={t('Widok marek', 'Company view')}
                  aria-pressed={wide}
                  onClick={() => u.zoom(!wide)}
                >
                  <Network />
                </button>
                <button
                  title={t('Przywróć kamerę', 'Reset camera')}
                  aria-label={t('Przywróć kamerę', 'Reset camera')}
                  onClick={u.camera}
                >
                  <Focus />
                </button>
              </div>
              <Mission u={u} />
              <button className="oa-meter" onClick={() => open('history')}>
                <i />
                <span>
                  {d.alarm
                    ? t('Blokada', 'Blocked')
                    : d.gate
                      ? t('Decyzja wymagana', 'Awaiting approval')
                      : busy
                        ? t('Przetwarzanie', 'Processing')
                        : t('Rdzeń aktywny', 'Core online')}
                </span>
                <b>
                  {Array.from({ length: 13 }, (_, i) => (
                    <i
                      key={i}
                      style={{
                        height: 4 + Math.pow(Math.sin(i * 1.7), 2) * 11 + 'px',
                        animationDelay: -0.11 * i + 's',
                      }}
                    />
                  ))}
                </b>
              </button>
              {wide && (
                <button className="oa-sync" onClick={() => open('brands')}>
                  {t('Kolejki marek', 'Brand queues')}
                  <ChevronRight />
                </button>
              )}
            </>
          )}
        </>
      )}
      <nav className="cd-nav" aria-label={t('Nawigacja', 'Navigation')}>
        {nav.map(([Icon, label, id]) => (
          <button
            key={id}
            aria-current={mode === id || (!mode && id === 'core' && !dev && !lab) ? 'page' : undefined}
            onClick={() => (id === 'core' ? u.camera() : open(id))}
          >
            <Icon />
            {label}
          </button>
        ))}
      </nav>
      {u.toast && !mode && (
        <div className="oa-toast" role="status">
          {u.toast}
        </div>
      )}
      {mode && (
        <Suspense>
          <Drawer key={mode} u={u} />
        </Suspense>
      )}
    </div>
  )
}

export default App
