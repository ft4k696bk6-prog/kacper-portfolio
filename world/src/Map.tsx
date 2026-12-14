import { engineeringPath } from './engineering/bridge'
import { districtPaths, travel } from './routes'
import { Check, ChevronRight } from 'lucide-react'
import { coords, places, number } from './data'
type Props = { active: number; done: number[]; visit: (id: number) => void }
export function Radar({ active, done, visit }: Props) {
  return (
    <div className="radar">
      <svg viewBox="-25 -25 50 50" fill="none" stroke="currentColor" strokeWidth=".22">
        {[7, 14, 20, 24].map((r) => (
          <circle key={r} r={r} strokeDasharray={r === 24 ? '.24 .6' : undefined} />
        ))}
        {coords.slice(1).map(([x, y]) => (
          <line key={x + ':' + y} x2={x} y2={y} />
        ))}
      </svg>
      {coords.map(([x, y], i) => (
        <button
          key={i}
          style={{ left: 50 + x * 2 + '%', top: 50 + y * 2 + '%' }}
          data-active={active === i}
          data-done={done.includes(i)}
          onClick={() => visit(i)}
          title={places[i][0]}
          data-destination={districtPaths[i]}
        >
          {number(i)}
        </button>
      ))}
    </div>
  )
}
export function Atlas({ pl, ...props }: Props & { pl: boolean }) {
  return (
    <div className="atlas">
      <Radar {...props} />
      <nav>
        {places.map(([name, en, pol], i) => (
          <button key={name} data-destination={districtPaths[i]} onClick={() => props.visit(i)}>
            <span className="mono">{number(i)}</span>
            <div>
              {name}
              <small>{pl ? pol : en}</small>
            </div>
            {props.done.includes(i) ? <Check color="var(--lime)" /> : <ChevronRight size={18} />}
          </button>
        ))}
        <button data-destination="/museum/" onClick={() => travel('/museum/')}>
          <span className="mono">M</span>
          <div>Engineering Museum<small>{pl ? 'Wystawa i laboratoria' : 'Exhibition and labs'}</small></div>
          <ChevronRight size={18} />
        </button>
        <button data-destination={engineeringPath(!pl, 'technical')} onClick={() => travel(engineeringPath(!pl, 'technical'))}>
          <span className="mono">&lt;/&gt;</span>
          <div>Technical Overview<small>{pl ? 'Katalog i kompetencje' : 'Projects and skills'}</small></div>
          <ChevronRight size={18} />
        </button>
        <button className="new-world-link" data-destination="/final/" onClick={() => travel('/final/')}>
          <span className="mono">★</span>
          <div>The Final Core<small>Systems United</small></div>
          <ChevronRight size={18} />
        </button>
        <button className="new-world-link" data-destination={engineeringPath(!pl, 'express')} onClick={() => travel(engineeringPath(!pl, 'express'))}>
          <span className="mono">CV</span>
          <div>Recruiter Express<small>Kacper Bernecki</small></div>
          <ChevronRight size={18} />
        </button>
      </nav>
    </div>
  )
}
