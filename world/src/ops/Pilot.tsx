import {
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  CircleHelp,
  FileCheck2,
  Hand,
  Info,
  ListChecks,
  Mail,
  MailOpen,
  Map as MapIcon,
  Minus,
  Plus,
  Scan,
  SlidersHorizontal,
  Target,
  Cable,
  Unplug,
  Phone,
  SquareTerminal,
  FileText,
  Activity,
  Building2,
} from 'lucide-react'
import type { Step } from './advisor'
import { total, type Game, type Action, type Panel, type Message } from './engine'
import { names, seq, stations, symbols, type CameraAction } from './shared'
import './pilot.css'

export type Place = 'room' | 'work' | 'map'
export type Result = { text: string; error: boolean }
type Text = (pl: string, en: string) => string
type Props = {
  game: Game
  step: Step
  pl: boolean
  place: Place
  first: boolean
  viewport: boolean
  failed: boolean
  result: Result | null
  title: string
  progress: number
  act: () => void
  move: (p: Place) => void
  open: (p: Panel) => void
  camera: (a: CameraAction) => void
  sheet: (type: 'estimate' | 'help' | 'project' | 'scenarios' | 'stats') => void
}
const format = (v: number, pl: boolean) => v.toLocaleString(pl ? 'pl-PL' : 'en-US') + (pl ? ' zł' : ' PLN')
const actionIcon = {
  channel: Cable,
  mapping: SlidersHorizontal,
  wire: Unplug,
  classify: ListChecks,
  staff: symbols.team,
  contact: Phone,
  budget: FileText,
  approve: FileCheck2,
  done: Check,
}

function Statement({ step, m, pl, t }: { step: Step; m?: Message; pl: boolean; t: Text }) {
  if (m?.quote && (step.kind === 'approve' || step.kind === 'budget')) {
    const amount = total(m.quote.lines)
    const sum = step.action?.type === 'quote' ? total(step.action.lines) : amount
    return (
      <div className="quote-line">
        {sum !== amount && <del>{format(amount, pl)}</del>}
        <strong>{format(sum, pl)}</strong>
        {m.budget != null && (
          <span>
            {t('Budżet', 'Budget')} {format(m.budget, pl)}
          </span>
        )}
      </div>
    )
  }
  if (m && (step.kind === 'classify' || step.kind === 'contact'))
    return (
      <p>
        “{pl ? m.body.pl.replace(/(\d) (?=\d{3} zł)/g, '$1\u00a0').replace(' zł', '\u00a0zł') : m.body.en}”
      </p>
    )
  return <p>{step.detail}</p>
}

export function Beacon({ run, reset, label }: { run: () => void; reset: () => void; label: string }) {
  return (
    <button
      id="op-beacon"
      aria-label={label}
      onClick={(e) => (e.currentTarget.dataset.edge === 'true' ? reset() : run())}
    >
      <i />
      <ArrowUp size={21} />
      <span>
        <Hand size={17} />
      </span>
    </button>
  )
}

export function Pilot({
  game,
  step,
  pl,
  place,
  first,
  viewport,
  failed,
  result,
  title,
  progress,
  act,
  move,
  open,
  camera,
  sheet,
}: Props) {
  const t: Text = (a, b) => (pl ? a : b)
  const msg = game.messages.find((m) => m.id === step.id)
  const map = place === 'map',
    room = place === 'room',
    done = step.kind === 'done'
  const label = names(pl)
  const topic =
    done && !map
      ? step.title
      : first
        ? t('Nowa wiadomość', 'Incoming message')
        : map
          ? t('Plan centrum', 'Operations floor')
          : room
            ? label[step.panel]
            : step.title
  const cta = first
    ? t('Sprawdź pocztę', 'Check inbox')
    : (map || room) && !done
      ? t('Wróć do zadania', 'Resume task')
      : step.cta
  const Icon = first ? MailOpen : (map || room) && !done ? Target : actionIcon[step.kind]
  const Station = symbols[step.panel]
  const timestamp = game.events[0].time
  function station(k: Panel) {
    if (k === step.panel && !done) move('work')
    else open(k)
  }
  const status = msg && (step.kind === 'contact' || step.kind === 'classify') ? step.detail : ''
  return (
    <main className="pilot-hud">
      <div className="pilot-line">
        <button className="pilot-mission" onClick={() => sheet('scenarios')}>
          <span className="pilot-counter">
            {t('Misja', 'Mission')} {seq(game.scenario)}
            <i>/ 03</i>
            <b>{progress}%</b>
          </span>
          <strong>
            {title} <ChevronDown size={16} />
          </strong>
          <span
            className="pilot-track"
            role="progressbar"
            aria-label={title}
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span style={{ width: progress + '%' }} />
          </span>
        </button>
        <button
          className="pilot-time"
          onClick={() => sheet('stats')}
          aria-label={t('Stan firmy', 'Company status')}
        >
          <i />
          {t('Symulacja', 'Simulation')}
          <b>{timestamp}</b>
          <Activity size={17} />
        </button>
      </div>
      <div className="pilot-field">
        {room && !done && (
          <button className={'inbound pin-' + step.panel} onClick={act} aria-label={cta}>
            <span>
              {first ? <Mail size={18} /> : <Station size={18} />} {first ? msg?.name : label[step.panel]}{' '}
              {first && <b>1</b>}
            </span>
            <i />
          </button>
        )}
        {room && (
          <nav aria-label={t('Stanowiska', 'Stations')} className="quiet-tools">
            {stations
              .filter((k) => k !== step.panel && k !== 'logs')
              .map((k) => {
                const Symbol = symbols[k]
                return (
                  <button key={k} className={'pin-' + k} onClick={() => open(k)} aria-label={label[k]}>
                    <Symbol size={19} />
                    <span>{label[k]}</span>
                  </button>
                )
              })}
          </nav>
        )}
        {map && (
          <nav className={'floor-links' + (failed ? ' plain' : '')} aria-label={t('Stanowiska', 'Stations')}>
            {stations.map((k) => {
              if (!failed && k === step.panel && !done) return null
              const Symbol = symbols[k]
              return (
                <button
                  key={k}
                  className="floor-pin"
                  id={failed ? undefined : 'plan-' + k}
                  data-panel={k}
                  onClick={() => station(k)}
                  title={label[k]}
                  aria-label={label[k]}
                >
                  <Symbol size={17} />
                  <span>
                    {k === 'logs' ? t('Logi', 'Logs') : k === 'flow' ? t('Moduły', 'Modules') : label[k]}
                  </span>
                </button>
              )
            })}
          </nav>
        )}
        {map && (
          <button className="back-room" onClick={() => move('room')}>
            <Building2 size={16} />
            {t('Centrala', 'Lobby')}
          </button>
        )}
        {!room && !map && (
          <div className="pilot-status" aria-live="polite" role="status">
            {result ? (
              <span data-error={result.error} key={game.tick + '-' + result.text}>
                {result.error ? <CircleAlert size={16} /> : <Check size={16} />} {result.text}
              </span>
            ) : (
              <button onClick={() => open(step.panel)}>
                <Station size={16} />
                {label[step.panel]}
                <ChevronRight size={14} />
              </button>
            )}
          </div>
        )}
        {!room && !failed && viewport && (
          <div className="pilot-camera">
            <button aria-label={t('Przybliż', 'Zoom in')} onClick={() => camera('in')}>
              <Plus size={18} />
            </button>
            <button aria-label={t('Wycentruj', 'Reset view')} onClick={() => camera('reset')}>
              <Scan size={19} />
            </button>
            <button aria-label={t('Oddal', 'Zoom out')} onClick={() => camera('out')}>
              <Minus size={18} />
            </button>
          </div>
        )}
        {failed && !map && !room && (
          <button className="pilot-2d" aria-label={cta} onClick={act}>
            <Station size={42} />
            <span>{label[step.panel]} · 2D</span>
          </button>
        )}
      </div>
      <div className="pilot-dock">
        <section className="pilot-task" aria-labelledby="pilot-title">
          <div className="pilot-copy" key={place + step.key}>
            {!room && !map && msg && (
              <button className="pilot-client" onClick={() => open('inbox')}>
                <span>{msg.name}</span> {status && <small> · {status}</small>}
                <ChevronRight size={14} />
              </button>
            )}
            <h1 id="pilot-title" aria-live="polite">
              {topic}
            </h1>
            {first ? (
              <p>{t('Studio jogi prosi o wycenę strony.', 'A yoga studio needs a website quote.')}</p>
            ) : map || room ? (
              <p>
                {map
                  ? done
                    ? t('Wybierz stanowisko', 'Select a station')
                    : t('Cel · ', 'Target · ') + label[step.panel]
                  : done
                    ? step.detail
                    : step.title}
              </p>
            ) : (
              <Statement {...{ step, m: msg, t, pl }} />
            )}
            {!map && !room && msg?.quote && (
              <button className="quote-more" onClick={() => sheet('estimate')}>
                {t('Pozycje i ceny', 'Items and prices')} <ChevronRight size={15} />
              </button>
            )}
          </div>
          <div className="pilot-actions">
            <button
              className="pilot-act"
              aria-describedby="pilot-title"
              data-kind={first ? 'intro' : step.kind}
              onClick={act}
            >
              <Icon size={20} />
              {cta}
            </button>
            <button className="pilot-hint" aria-label={t('Wskazówka', 'Hint')} onClick={() => sheet('help')}>
              <CircleHelp size={22} />
            </button>
          </div>
        </section>
        <nav className="pilot-nav" aria-label={t('Nawigacja', 'Navigation')}>
          <button className="p-map" aria-pressed={map} onClick={() => move(map ? 'work' : 'map')}>
            <MapIcon />
            {t('Mapa', 'Map')}
          </button>
          <button className="p-missions" onClick={() => sheet('scenarios')}>
            <ListChecks />
            {t('Misje', 'Missions')}
          </button>
          <button className="p-panel" onClick={() => open(step.panel)}>
            <SlidersHorizontal />
            {t('Panel', 'Controls')}
          </button>
          <button className="p-logs" onClick={() => open('logs')}>
            <SquareTerminal />
            {t('Logi', 'Logs')}
          </button>
          <button className="p-project" onClick={() => sheet('project')}>
            <Info />
            {t('Projekt', 'Project')}
          </button>
        </nav>
      </div>
    </main>
  )
}

function choiceKey(a: Action) {
  switch (a.type) {
    case 'classify':
      return a.intent
    case 'mapping':
      return a.field
    case 'staff':
      return a.id
    case 'assign':
      return a.staff
    default:
      return a.type
  }
}
export function Decision({
  step,
  game,
  pl,
  choose,
}: {
  step: Step
  game: Game
  pl: boolean
  choose: (a: Action) => void
}) {
  const m = game.messages.find((msg) => msg.id === step.id)!
  return (
    <div className="decisions">
      <strong>{m.name}</strong>
      <p>{step.kind === 'classify' ? (pl ? m.body.pl : m.body.en) : step.detail}</p>
      {step.choices?.map(({ label, detail, action }) => (
        <button
          key={label}
          data-choice={choiceKey(action)}
          className="decision-option"
          onClick={() => choose(action)}
        >
          <span>
            {label}
            {detail && <small>{detail}</small>}
          </span>
          <ChevronRight size={18} />
        </button>
      ))}
    </div>
  )
}

export function QuoteReview({
  game,
  step,
  pl,
  edit,
  commit,
}: {
  game: Game
  step: Step
  pl: boolean
  edit: () => void
  commit: () => void
}) {
  const t: Text = (a, b) => (pl ? a : b)
  const msg = game.messages.find((m) => m.id === step.id)
  if (!msg?.quote) return null
  const original = msg.quote.lines
  const lines = step.action?.type === 'quote' ? step.action.lines : original
  return (
    <div className="estimate">
      <div className="estimate-name">
        {msg.name}
        <span>
          {t('Budżet', 'Budget')} {format(msg.budget ?? 0, pl)}
        </span>
      </div>
      <div className="estimate-items">
        {lines.map(({ name, qty, price }, i) => (
          <div key={i}>
            <span>
              {name}
              <small>
                {qty} × {format(price, pl)}
              </small>
            </span>
            <b>
              {(qty !== original[i].qty || price !== original[i].price) && (
                <del>{format(original[i].qty * original[i].price, pl)}</del>
              )}
              {format(price * qty, pl)}
            </b>
          </div>
        ))}
      </div>
      <div className="estimate-price">
        <span>{t('Łącznie', 'Total')}</span>
        <strong>{format(total(lines), pl)}</strong>
      </div>
      <div className="estimate-buttons">
        <button onClick={edit}>{t('Edytuj', 'Edit')}</button>
        <button className="estimate-accept" onClick={commit}>
          {step.cta}
        </button>
      </div>
    </div>
  )
}
