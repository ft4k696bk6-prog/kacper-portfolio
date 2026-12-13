import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import {
  ArrowLeft,
  Braces,
  BrainCircuit,
  CalendarClock,
  ChevronRight,
  CircleCheckBig,
  ClipboardList,
  CloudCog,
  CodeXml,
  Database,
  FileCheck2,
  Fingerprint,
  Inbox,
  Layers3,
  ListTree,
  ListChecks,
  MemoryStick,
  Monitor,
  Network,
  PanelTop,
  PlugZap,
  Route,
  Server,
  Terminal,
  Waypoints,
  Webhook,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import type { Session } from './session'
import { evidence, labels, layers } from './evidence'
import './technical.css'

type Layer = keyof typeof layers
const icons: Record<string, LucideIcon> = {
  web: PanelTop,
  inbox: Inbox,
  hooks: Webhook,
  api: Braces,
  models: BrainCircuit,
  routing: Route,
  memory: MemoryStick,
  storage: Database,
  auth: Fingerprint,
  queue: ListTree,
  planner: CalendarClock,
  tools: Wrench,
  quality: FileCheck2,
  approval: CircleCheckBig,
  audit: ClipboardList,
  runtime: CloudCog,
  host: Monitor,
  client: PlugZap,
  server: Server,
  list: ListChecks,
  call: Terminal,
  result: CodeXml,
}
const related: Record<string, string[]> = {
  web: ['api', 'auth'],
  inbox: ['routing', 'models', 'quality'],
  hooks: ['routing', 'queue'],
  api: ['storage', 'auth'],
  models: ['memory', 'tools', 'routing'],
  routing: ['queue', 'auth'],
  memory: ['storage', 'auth'],
  storage: ['auth'],
  auth: ['tools', 'approval'],
  queue: ['tools', 'audit'],
  planner: ['approval', 'quality'],
  tools: ['quality', 'audit'],
  quality: ['approval'],
  approval: ['audit'],
  runtime: ['web', 'api'],
  host: ['client', 'result'],
  client: ['server', 'list', 'call'],
  server: ['list', 'call', 'result'],
  call: ['result', 'list'],
}
// These labels refer to the source behind a node. Connections illustrate the local exercise.
const short: Record<string, [string, string]> = {
  design: ['Projekt B-AI', 'B-AI design'],
  pilot: ['Test B-AI', 'B-AI test'],
  product: ['Realizacja', 'Project'],
  crm: ['Demo B-CRM', 'B-CRM demo'],
  game: ['Gra', 'Game'],
  protocol: ['Protokół', 'Protocol'],
}

export default function Technical({ u }: { u: Session }) {
  const { t, en } = u
  const [layer, swap] = useState<Layer>('stack'),
    [hover, focus] = useState('')
  const isMcp = layer === 'mcp'
  const wires = useRef<SVGSVGElement>(null)
  const [rim, setRim] = useState({ rx: 155, ry: 155 })
  useLayoutEffect(() => {
    const svg = wires.current!
    const measure = () => {
      const ring = svg.nextElementSibling!.getBoundingClientRect()
      if (svg.clientWidth && svg.clientHeight)
        setRim({ rx: (500 * ring.width) / svg.clientWidth, ry: (500 * ring.height) / svg.clientHeight })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(svg)
    return () => observer.disconnect()
  }, [layer])
  const nodes = layers[layer],
    rows = nodes.length / 2
  const active = nodes.find((a) => a.id === hover)
  const state = (id: string) =>
    !active
      ? 'idle'
      : active.id === id
        ? 'active'
        : related[id]?.includes(hover) || related[hover]?.includes(id)
          ? 'near'
          : 'far'
  const status = (id: string) => evidence[id].status
  const nodeStyle = (id: string, i: number) =>
    ({
      '--row': i % rows,
      '--delay': -i * 0.54 + 's',
      '--tone': {
        crm: '#b3caff',
        game: '#ffb368',
        design: '#94d7ff',
        pilot: '#79e0c3',
        product: '#c6b7ff',
        protocol: '#9cdcff',
      }[status(id)],
    }) as CSSProperties
  const note = isMcp
    ? t('Protokół MCP · przykład lokalny', 'MCP protocol · local example')
    : t('Połączenia w grze · wybierz moduł', 'Game connections · select a module')
  return (
    <section className="oa-vision ot-panel" aria-label="Developer Vision" data-view={layer}>
      <header className="ot-bar">
        <h2>{isMcp ? 'Model Context Protocol' : 'The Agent Stack'}</h2>
        <div role="group" aria-label={t('Warstwa', 'Layer')}>
          {(['stack', 'mcp'] as const).map((key) => (
            <button
              type="button"
              key={key}
              data-layer={key}
              aria-pressed={key === layer}
              onClick={() => {
                focus('')
                swap(key)
              }}
            >
              {key === 'stack' ? <Layers3 /> : <Network />}
              {key === 'stack' ? t('System', 'Stack') : 'MCP'}
            </button>
          ))}
        </div>
        <button type="button" className="ot-close" onClick={u.toggleDev}>
          <ArrowLeft />
          {t('Wróć do gry', 'Back to game')}
        </button>
      </header>
      <div className="ot-frame">
        <div className="ot-map" key={layer} style={{ '--rows': rows } as CSSProperties}>
          <svg
            ref={wires}
            aria-hidden="true"
            className="ot-lines"
            preserveAspectRatio="none"
            viewBox="0 0 1000 1000"
          >
            {nodes.map(({ id }, i) => {
              const y = 1000 * (((i % rows) + 0.5) / rows)
              const angle = (y / 1000 - 0.5) * 2.5
              const endpoint = 500 - rim.rx * Math.cos(angle)
              const ey = 500 + rim.ry * Math.sin(angle)
              const d =
                'M 0 ' +
                y +
                ' H ' +
                endpoint * 0.17 +
                ' C ' +
                endpoint * 0.64 +
                ' ' +
                y +
                ', ' +
                endpoint * 0.56 +
                ' ' +
                ey +
                ', ' +
                endpoint +
                ' ' +
                ey
              return (
                <g
                  key={id}
                  style={nodeStyle(id, i)}
                  data-match={state(id)}
                  transform={i >= rows ? 'translate(1000 0) scale(-1 1)' : undefined}
                >
                  <path d={d} />
                  <path d={d} pathLength={100} />
                </g>
              )
            })}
          </svg>
          <div aria-hidden="true" className="ot-ring" />
          {nodes.map(({ id, pl, en: eng }, i) => {
            const Icon = icons[id]
            const desc = labels[status(id)][+en],
              name = en ? eng : pl
            return (
              <button
                type="button"
                key={id}
                data-node={id}
                data-side={i < rows ? 'left' : 'right'}
                data-match={state(id)}
                aria-label={name + ' · ' + desc}
                aria-haspopup="dialog"
                style={nodeStyle(id, i)}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') focus(id)
                }}
                onPointerLeave={() => focus('')}
                onFocus={() => focus(id)}
                onBlur={() => focus('')}
                onClick={() => u.open('tech:' + id)}
              >
                <Icon />
                <span>
                  {name}
                  <small>{short[status(id)][+en]}</small>
                </span>
                <ChevronRight />
              </button>
            )
          })}
        </div>
      </div>
      <div className="ot-foot">
        <Waypoints />
        {active ? evidence[active.id].route : note}
      </div>
    </section>
  )
}
