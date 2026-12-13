import { useEffect, useRef, useState } from 'react'
import {
  Cable,
  Cloud,
  Calculator,
  Database,
  Contact,
  LayoutDashboard,
  LockKeyhole,
  PanelsTopLeft,
  Users,
  ChartColumn,
  Server,
  Bell,
} from 'lucide-react'
import { architecture } from './knowledge'

import { startGraph } from './graphBoard'
import '../card/graph.css'

type Props = {
  blocked?: number
  active: number
  en: boolean
  onSelect: (index: number) => void
  motion: boolean
  quality: string
}

const icons = [
  LayoutDashboard,
  PanelsTopLeft,
  Cable,
  LockKeyhole,
  Server,
  Database,
  Contact,
  Users,
  Calculator,
  Bell,
  ChartColumn,
  Cloud,
]
const labels = {
  en: [
    'Website',
    'Form',
    'API',
    'Auth',
    'Backend',
    'Data',
    'CRM',
    'Team',
    'Costs',
    'Notify',
    'Analytics',
    'Host',
  ],
  pl: [
    'Strona',
    'Formularz',
    'API',
    'Dostęp',
    'Backend',
    'Baza',
    'CRM',
    'Zespół',
    'Koszty',
    'Alerty',
    'Analityka',
    'Host',
  ],
}
const nodes = architecture()
export default function Graph({ blocked = -1, active, en, onSelect, motion, quality }: Props) {
  const hardware = useRef<HTMLDivElement>(null)
  const controls = useRef<HTMLDivElement>(null)
  const pending = false
  const model = useRef<ReturnType<typeof startGraph>>(null)
  const records = architecture(en)
  const [fallback, plan] = useState(false)
  useEffect(() => {
    const target = hardware.current!,
      dom = controls.current!
    try {
      model.current = startGraph(target, dom, quality)
      plan(false)
    } catch {
      target.replaceChildren()
      plan(true)
    }
    return () => {
      model.current?.dispose()
      model.current = null
    }
  }, [quality])
  useEffect(() => {
    model.current?.update({ motion, active, blocked, pending })
  }, [quality, motion, active, blocked, pending])
  return (
    <div className="cd-graph">
      <div ref={hardware} aria-hidden="true" />
      {fallback &&
        [4, 3].map((cols) => (
          <svg
            key={cols}
            className={'graph-wires graph-' + cols}
            viewBox={'0 0 ' + cols * 100 + ' ' + 1200 / cols}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {nodes.flatMap((n, i) =>
              n.links.map((link) => {
                const j = nodes.findIndex((r) => r.id === link)
                const light = i === active || j === active
                return (
                  <line
                    key={n.id + link}
                    x1={50 + 100 * (i % cols)}
                    y1={50 + 100 * Math.floor(i / cols)}
                    x2={50 + 100 * (j % cols)}
                    y2={50 + 100 * Math.floor(j / cols)}
                    stroke={i === blocked || j === blocked ? '#ff9971' : light ? '#ff3c32' : '#c6eaff'}
                    strokeOpacity={light ? 1 : 0.21}
                    strokeWidth={light ? 2 : 1}
                  />
                )
              }),
            )}
          </svg>
        ))}
      <div
        className="graph-switches"
        ref={controls}
        role="group"
        aria-label={en ? 'StarCars architecture' : 'Architektura StarCars'}
      >
        {records.map((item, index) => {
          const Icon = icons[index],
            problem = index === blocked
          return (
            <button
              type="button"
              className="graph-chip"
              key={item.id}
              title={item.title}
              aria-label={item.title + (problem ? (en ? ' · incident' : ' · incydent') : '')}
              aria-pressed={index === active}
              data-signal={
                problem
                  ? 'error'
                  : pending && index === 10
                    ? 'pending'
                    : nodes[active]?.links.includes(item.id)
                      ? 'linked'
                      : 'standby'
              }
              onClick={() => onSelect(index)}
            >
              <span>
                <Icon size={16} />
                {labels[en ? 'en' : 'pl'][index]}
                {problem && <b>!</b>}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
