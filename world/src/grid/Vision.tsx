import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import {
  ArrowRightLeft,
  BatteryCharging,
  Bot,
  Cable,
  Calculator,
  ChevronRight,
  CircuitBoard,
  CodeXml,
  Cpu,
  Database,
  FileCheck2,
  Gauge,
  Globe2,
  HousePlug,
  PlugZap,
  Server,
  SunMedium,
  TextCursorInput,
  UsersRound,
  UtilityPole,
  Waypoints,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import type { Config, Frame } from './engine'
import { clock, name, pointPower, translation } from './campaign'
import { softwareNodes } from './Operations'
import './vision.css'

type Props = {
  en: boolean
  config: Config
  frame: Frame
  motion: boolean
  inspect: (id: string, software: boolean) => void
}

type Edges = [string, string, number, boolean?][]
type Point = [number, number]
const icons: Record<string, LucideIcon> = {
  pv: SunMedium,
  inverter: ArrowRightLeft,
  grid: UtilityPole,
  meter: Gauge,
  battery: BatteryCharging,
  loads: HousePlug,
  ev: PlugZap,
  ems: Cpu,
  web: Globe2,
  forms: TextCursorInput,
  api: Cable,
  server: Server,
  db: Database,
  crm: UsersRound,
  routing: Waypoints,
  calc: Calculator,
  offer: FileCheck2,
  ai: Bot,
}

// The power bus is kept separate from the controller. Its dashed connection
// carries control signals and no electrical power. Negative values reverse the link.
const energyMap = [
  ['pv', 'battery', 'grid'],
  ['inverter', 'bus', 'meter'],
  ['ev', 'ems', 'loads'],
]
const softwareWide = [
  ['web', 'forms', 'api', 'server', 'db'],
  ['ai', 'offer', 'calc', 'routing', 'crm'],
]
const softwareNarrow = [
  ['web', 'forms', 'ai'],
  ['db', 'server', 'api'],
  ['crm', 'routing', 'calc'],
  ['offer'],
]
const softwarePaths: Edges = [
  ['web', 'forms', 1],
  ['ai', 'forms', 1],
  ['forms', 'api', 1],
  ['api', 'server', 1],
  ['server', 'db', 1],
  ['db', 'crm', 1],
  ['crm', 'routing', 1],
  ['routing', 'calc', 1],
  ['calc', 'offer', 1],
]

function connections(f: Frame): Edges {
  return [
    ['pv', 'inverter', f.pv],
    ['inverter', 'bus', f.pv],
    ['grid', 'meter', f.grid],
    ['meter', 'bus', f.grid],
    ['bus', 'battery', f.charge - f.discharge],
    ['bus', 'ev', f.ev],
    ['bus', 'loads', Math.max(0, f.load - f.ev)],
    ['ems', 'bus', 0, true],
  ]
}

function energyLabel(id: string, { config: c, frame: f, en }: Props) {
  const t = translation(en)
  const power = pointPower(id, f)
  const magnitude = Math.abs(power)
  const num = magnitude > 0 && magnitude < 0.005 ? t('<0,01', '<0.01') : +magnitude.toFixed(2)
  const kw = String(num).replace('.', en ? '.' : ',') + ' kW'
  const idle = t('Brak', 'Not installed')
  const fault =
    ((id === 'grid' || id === 'meter') && !f.online) ||
    (id === 'battery' && c.capacity > 0 && !c.connected) ||
    (id === 'ems' && f.log.includes('conflict')) ||
    (id === 'loads' && f.unmet > 0.00001)
  let value = kw
  if (id === 'grid' || id === 'meter')
    value = !f.online ? t('Awaria', 'Offline') : power < 0 ? '↑ ' + kw : power > 0 ? '↓ ' + kw : kw
  if (id === 'pv' && !c.panels.length) value = idle
  if (id === 'battery')
    value = !c.capacity
      ? idle
      : !c.connected
        ? t('Brak łącza', 'Offline')
        : (power > 0 ? '+' : power < 0 ? '−' : '') + kw
  if (id === 'ev' && !c.ev) value = t('Odłączona', 'Offline')
  if (id === 'ems')
    value = fault ? t('Konflikt', 'Conflict') : f.island ? t('Wyspa', 'Island') : t('Reguły', 'Rules')
  return { value, tone: fault ? 'fault' : magnitude > 0.00001 || id === 'ems' ? 'live' : 'idle' }
}

function Link({
  start,
  end,
  amount,
  control,
  soft,
  related,
}: {
  start: Point
  end: Point
  amount: number
  control: boolean
  soft: boolean
  related: boolean
}) {
  const [[x, y], [tx, ty]] = amount < 0 ? [end, start] : [start, end]
  const dx = tx - x,
    dy = ty - y
  const length = Math.hypot(dx, dy)
  if (length < 1) return null
  const live = Math.abs(amount) > 0.00001
  const speed = soft ? 105 : 65 + Math.min(10, Math.abs(amount)) * 18
  // The travelling dash covers exactly one cable length per cycle, independent of aspect.
  return (
    <g
      className={'gv-wire' + (control ? ' gv-control' : live ? ' gv-live' : '') + (related ? ' gv-near' : '')}
      transform={`translate(${x} ${y}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`}
    >
      <path d={'M0 0 H' + length} className="gv-channel" />
      <path d={'M0 0 H' + length} className="gv-trace" />
      {live && (
        <>
          <path
            className="gv-pulse"
            d={'M0 0 H' + length}
            pathLength="100"
            style={{ animationDuration: Math.max(0.7, length / speed) + 's' }}
          />
          <path
            className="gv-arrow"
            d="M-3 -4 L2 0 L-3 4"
            transform={`translate(${length * (Math.abs(dy) > 0.6 * length ? 0.585 : 0.5)} 0)`}
          />
        </>
      )}
    </g>
  )
}

export function Vision(props: Props) {
  const { en, frame, motion, inspect } = props
  const t = translation(en)
  const [software, setSoftware] = useState(false)
  const [hover, focus] = useState('')
  const [selected, select] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  const [[w, h], resize] = useState([0, 0])

  useLayoutEffect(() => {
    const board = ref.current!
    const measure = () => resize([board.clientWidth, board.clientHeight])
    const observer = new ResizeObserver(measure)
    observer.observe(board)
    measure()
    return () => observer.disconnect()
  }, [])

  const compact = (w < 480 && h >= 270) || (w < 610 && h >= 310) || (w < 735 && h > 510)
  const layout = software ? (compact ? softwareNarrow : softwareWide) : energyMap
  const points: Record<string, Point> = {}
  for (const [row, items] of layout.entries()) {
    items.forEach((id, col) => {
      const x = ((col + 0.5) * w) / items.length
      // Align wires to the pedestal centre, leaving the captions below it.
      const offset = Math.min(software ? 10 : 17, (h / layout.length) * 0.09)
      points[id] = [x, ((row + 0.5) * h) / layout.length - offset]
    })
  }
  const paths = software ? softwarePaths : connections(frame)
  const labels = softwareNodes.map((node) => ({ ...node, title: en ? node.label : node.pl }))
  const zone = software ? t('Oprogramowanie', 'Software') : t('Energia', 'Energy')
  const active = hover || selected
  const status = frame.online
    ? clock(frame.hour)
    : frame.island
      ? t('Wyspa', 'Island')
      : t('Awaria', 'Outage')
  const busFlow = frame.load + frame.charge + Math.max(0, -frame.grid)
  const open = (id: string) => {
    select(id)
    inspect(id, software)
  }
  const mode = (soft: boolean) => {
    focus('')
    select('')
    setSoftware(soft)
  }
  return (
    <div className="gv-scene" data-motion={motion} data-layer={software ? 'software' : 'energy'}>
      <div className="gv-mode" role="group" aria-label={t('Warstwa architektury', 'Architecture layer')}>
        <button type="button" aria-pressed={!software} onClick={() => mode(false)}>
          <Zap />
          {t('Energia', 'Energy')}
        </button>
        <button type="button" aria-pressed={software} onClick={() => mode(true)}>
          <CodeXml />
          {t('Oprogramowanie', 'Software')}
        </button>
      </div>
      <div className="gv-board" ref={ref} data-compact={compact} role="group" aria-label={zone}>
        <div aria-hidden="true" className="gv-matrix" />
        <svg className="gv-traces" aria-hidden="true" width="100%" height="100%">
          {paths.map(([a, b, power, ctrl]) => (
            <Link
              key={a + b}
              start={points[a]}
              end={points[b]}
              amount={power}
              control={!!ctrl}
              soft={software}
              related={active === a || active === b}
            />
          ))}
        </svg>
        {Object.keys(points).map((id) => {
          const [left, top] = points[id]
          const style = { left, top } as CSSProperties
          if (id === 'bus')
            return (
              <div
                key={id}
                style={style}
                className="gv-core"
                data-offline={busFlow < 0.00001}
                aria-label={t('Szyna AC', 'AC bus') + ' · ' + status}
              >
                <span>{status}</span>
                <small>{t('Szyna AC', 'AC bus')}</small>
              </div>
            )
          const item = labels.find((n) => n.id === id)
          const title = item?.title || name(id, en)
          const Icon = icons[id] ?? CircuitBoard
          const provenance = ['api', 'server', 'db', 'calc', 'offer'].includes(id)
            ? 'B-CRM demo'
            : ['web', 'forms', 'ai'].includes(id)
              ? 'Re-Energy'
              : t('Wdrożenie', 'Rollout')
          const { value, tone } = software ? { value: provenance, tone: 'soft' } : energyLabel(id, props)
          const connected = paths.some(([a, b]) => (id === a && active === b) || (id === b && active === a))
          return (
            <button
              key={id}
              type="button"
              className="gv-node"
              data-node={id}
              data-tone={tone}
              data-selected={id === active}
              data-near={connected}
              aria-haspopup="dialog"
              onPointerEnter={(ev) => {
                if (ev.pointerType !== 'touch') focus(id)
              }}
              onPointerLeave={() => focus('')}
              onFocus={() => focus(id)}
              onBlur={() => focus('')}
              onClick={() => open(id)}
              aria-label={title + (value ? ', ' + value : '')}
              style={style}
            >
              <span className="gv-depth" aria-hidden="true">
                <span className="gv-tile">
                  <i />
                  <i />
                  <i />
                </span>
                <Icon strokeWidth={1.7} />
              </span>
              <span className="gv-caption">
                <span>{title}</span>
                {value && <small>{value}</small>}
              </span>
            </button>
          )
        })}
      </div>
      <div className="gv-captionbar">
        <span>
          <i />
          {software
            ? t('Przykładowy przepływ danych', 'Illustrative data flow')
            : t('Przepływ mocy', 'Power flow')}
        </span>
        {!software && (
          <span>
            <i />
            {t('Sterowanie', 'Control')}
          </span>
        )}
        <span className="gv-cta">
          {t('Wybierz węzeł', 'Select a node')}
          <ChevronRight />
        </span>
      </div>
    </div>
  )
}
