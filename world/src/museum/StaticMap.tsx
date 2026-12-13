import { norm, tx, technologies, nameFor } from './registry'
import type { Stage } from './Scene'

// Indexed by the same two endpoint IDs as the 3D atlas, without a WebGL context.
export function StaticMap({ mode, p, tech, category, query, en, pick }: Stage) {
  const visible = technologies.filter(
    (t) => (!category || t.family === category) && norm(tx(t.label, en)).includes(norm(query)),
  )
  const focus = visible.find((t) => t.id === tech)
  const root = focus ? 't:' + focus.id : 'p:' + p.id
  const others = new Map<string, string>()
  const links: [string, string][] = []
  const near = new Set<string>()
  const label = focus ? tx(focus.label, en) : nameFor(p, en)
  for (const t of visible)
    for (const peer of t.projects) {
      const a = 'p:' + peer.id,
        b = 't:' + t.id
      if (a === root || b === root) near.add(a === root ? b : a)
      else if (mode === 'dna') continue
      links.push([a, b])
      if (a !== root) others.set(a, nameFor(peer, en))
      if (b !== root) others.set(b, tx(t.label, en))
    }
  const far = [...others.keys()].filter((k) => !near.has(k))
  const points = new Map([[root, [250, 250]]])
  for (const orbit of [[...near], far]) {
    orbit.forEach((s, i) => {
      const a = (2 * Math.PI * (i + (orbit.length % 2 === 0 ? 0.5 : 0))) / orbit.length
      const radius = orbit === far ? 232 - (i % 2) * 14 : 164
      points.set(s, [250 + Math.sin(a) * radius, 250 - Math.cos(a) * radius])
    })
  }
  return (
    <svg className="mu-constellation" viewBox="0 0 500 500" aria-label={label}>
      {links.map(([a, b]) => (
        <line
          key={a + b}
          x1={points.get(a)![0]}
          y1={points.get(a)![1]}
          x2={points.get(b)![0]}
          y2={points.get(b)![1]}
          stroke={a === root || b === root ? '#70ffe1' : '#598fb955'}
        />
      ))}
      <circle cx="250" cy="250" r="44" stroke="#52d9cb66" fill="#163642" />
      {[...far, ...near, root].map((k) => {
        const main = k === root,
          active = near.has(k) || main,
          [x, y] = points.get(k)!,
          caption = main ? label : others.get(k)!
        return (
          <g
            transform={'translate(' + x + ',' + y + ')'}
            onClick={() => pick(k)}
            key={k}
            style={{ cursor: 'pointer' }}
          >
            <title>{caption}</title>
            <circle
              r={main ? 19 : active ? 7 : 4}
              fill={k.startsWith('p:') ? '#85ffdf' : '#a4abff'}
              style={{ filter: 'drop-shadow(0 0 6px #76ccff)' }}
            />
            <circle r={active ? 24 : 11} fill="transparent" />
            {active && (
              <text
                y={main ? 47 : 23}
                fill="white"
                stroke="#09171f"
                strokeWidth="5"
                paintOrder="stroke"
                textAnchor="middle"
                fontSize={main ? 19 : 14}
              >
                {caption}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
