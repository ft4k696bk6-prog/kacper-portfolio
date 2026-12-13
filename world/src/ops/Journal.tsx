import { useState } from 'react'
import { ChevronRight, ChevronDown, Search } from 'lucide-react'
import { logs, type Game, type Panel } from './engine'
import { names } from './shared'
export function Journal({ game, pl, open }: { game: Game; pl: boolean; open: (panel: Panel) => void }) {
  const [filter, set] = useState(false),
    [search, term] = useState('')
  const entries = logs(game, pl).filter(
    (e) =>
      (!filter || ['warn', 'error'].includes(e.level)) &&
      [e.text, e.detail, e.time, names(pl)[e.panel]].join(' ').toLowerCase().includes(search.toLowerCase()),
  )
  return (
    <div className="journal">
      <div>
        <label>
          <Search size={16} />
          <input
            aria-label={pl ? 'Szukaj' : 'Search'}
            value={search}
            onChange={(e) => term(e.target.value)}
            placeholder={pl ? 'Szukaj w logach' : 'Search events'}
          />
        </label>
        <button onClick={() => set(!filter)} aria-pressed={filter}>
          {pl ? 'Tylko problemy' : 'Issues only'}
        </button>
      </div>
      {!entries.length && <p>{pl ? 'Brak pasujących zdarzeń.' : 'No matching events.'}</p>}
      {entries.map((e) => (
        <details key={e.id} open={e.id === entries[0].id} className={e.level}>
          <summary>
            <small>
              {e.time} · {names(pl)[e.panel]} · {e.level}
            </small>
            <b>{e.text}</b>
            <ChevronDown size={16} />
          </summary>
          <p>{e.detail}</p>
          <button onClick={() => open(e.panel)}>
            {names(pl)[e.panel]}
            <ChevronRight size={14} />
          </button>
        </details>
      ))}
    </div>
  )
}
