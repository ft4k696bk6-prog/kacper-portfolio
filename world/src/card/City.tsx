import { useEffect, useRef, useState } from 'react'
import { Coffee, Focus, Minus, Plus, UserRound, WalletCards } from 'lucide-react'
import type { Game, Action } from './schema'
import { view } from './cityView'
import './city.css'

export interface CityProps {
  state: Game
  dispatch: (action: Action) => void
  mode: 'map' | 'radius' | 'updates' | 'final'
  en: boolean
  motion: boolean
  quality: string | number
  onCafe: () => void
}

// A projected plan keeps the mission reachable when WebGL is unavailable.
function Plan({ state, dispatch, mode, onCafe, en }: CityProps) {
  const { geo } = state,
    radius = mode === 'radius',
    sign = geo.route ? -1 : 1
  const d = geo.distance
  return (
    <div className="cv-plan">
      <svg viewBox="-345 -206 690 412" width="100%" height="100%" aria-hidden="true">
        <defs>
          <pattern id="cv-streets" width="56" height="56" patternUnits="userSpaceOnUse">
            <rect x="4" y="4" width="48" height="48" fill="#222932" rx="4" />
            <path
              stroke="#454b53"
              strokeWidth="1.25"
              fill="#303941"
              d="M7 7h17v24H7z M28 7h19v12H28z M28 22h19v22H28z M7 35h17v12H7z"
            />
            <circle cx="23" cy="48" r="2" fill="#5c7651" />
            <circle cx="7" cy="31" r="2" fill="#566e48" />
          </pattern>
        </defs>
        <g transform={radius ? 'scale(1 .58) rotate(45)' : 'scale(2 1.15) rotate(45)'}>
          <rect
            x={geo.location === 0 ? -800 : -912}
            y="-800"
            width="1750"
            height="1750"
            fill="url(#cv-streets)"
          />
          <rect x="-45" y="-35" width="42" height="31" fill="#d2a274" rx="3" />
          <rect x="-40" y="-31" width="32" height="21" fill="#4a4741" />
          {radius && geo.active && (
            <>
              <circle r="200" stroke="#c6ed3e" strokeWidth="3" fill="#c6ed3e" fillOpacity=".1" />
              <path
                d={'M0 0 L' + (geo.route ? 0 : 400) + ' ' + (geo.route ? 400 : 0)}
                stroke="#fff"
                strokeWidth="2"
                strokeDasharray="8 8"
              />
              <path
                d={'M0 0 L' + (geo.route ? 0 : d) + ' ' + (geo.route ? d : 0)}
                stroke="#edffb2"
                strokeWidth="3"
              />
            </>
          )}
        </g>
      </svg>
      {radius ? (
        <>
          <span className="cv-loc cv-fallback-loc">
            <Coffee size={18} />
          </span>
          {geo.active && (
            <button
              className="cv-fallback-guest"
              style={{
                left:
                  'clamp(44px,calc(50% ' +
                  (sign === 1 ? '+' : '-') +
                  ' min(' +
                  d * 0.10248 +
                  'cqw,' +
                  d * 0.17163 +
                  'cqh)),100% - 44px)',
                top: 'min(calc(50% + min(' + d * 0.05944 + 'cqw,' + d * 0.09954 + 'cqh)),100% - 24px)',
              }}
              aria-label={en ? 'Move guest' : 'Przemieść klienta'}
              onClick={() => dispatch({ type: 'geo', patch: { distance: geo.inside ? 260 : 155 } })}
            >
              <UserRound size={17} />
              {d} m
            </button>
          )}
        </>
      ) : (
        <button className="cv-loc cv-fallback-loc" onClick={onCafe}>
          <Coffee size={18} /> Luma Café
        </button>
      )}
    </div>
  )
}

export function City(props: CityProps) {
  const { en, mode, quality, state, onCafe, motion } = props
  const c = useRef<HTMLDivElement>(null)
  const current = useRef(props)
  current.current = props
  const stage = useRef<ReturnType<typeof view> | null>(null)
  const [unavailable, fail] = useState(false)
  const radius = mode === 'radius',
    g = state.geo
  const t = (pl: string, english: string) => (en ? english : pl)
  useEffect(() => {
    if (!c.current || unavailable) return
    try {
      const instance = view(
        c.current,
        () => current.current,
        () => fail(true),
      )
      stage.current = instance
      return () => {
        stage.current = null
        instance.stop()
      }
    } catch {
      fail(true)
    }
  }, [mode, quality, unavailable])
  if (unavailable) return <Plan {...props} />
  const controls = [
    ['in', Plus, t('Przybliż', 'Zoom in')],
    ['out', Minus, t('Oddal', 'Zoom out')],
    ['reset', Focus, t('Wyśrodkuj widok', 'Reset view')],
  ] as const
  return (
    <div
      ref={c}
      className={'cv-city' + (motion ? ' cv-motion' : '') + (radius ? ' cv-radius' : '')}
      tabIndex={0}
      role="region"
      aria-label={t('Dzielnica Cardevo w 3D', '3D Cardevo district')}
      onKeyDown={(e) => {
        const shortcuts: Record<string, 'left' | 'right' | 'out' | 'in' | 'reset'> = {
          ArrowLeft: 'left',
          ArrowRight: 'right',
          '-': 'out',
          '+': 'in',
          Home: 'reset',
        }
        const key = shortcuts[e.key]
        if (key) {
          e.preventDefault()
          e.stopPropagation()
          stage.current?.control(key)
        }
      }}
    >
      {radius ? (
        <span className="cv-loc">
          <Coffee size={18} />
        </span>
      ) : (
        <button className="cv-loc" onClick={onCafe} aria-label={t('Otwórz Luma Café', 'Open Luma Café')}>
          <Coffee size={18} />
        </button>
      )}
      {radius && (
        <div className={'cv-guest' + (g.inside ? ' cv-guest-in' : '')} hidden={!g.active} aria-hidden="true">
          {g.inside ? <WalletCards size={16} /> : <UserRound size={16} />} {g.distance} m
        </div>
      )}
      <div className="cv-zoom">
        {controls.map(([id, Icon, label]) => (
          <button key={id} title={label} aria-label={label} onClick={() => stage.current?.control(id)}>
            <Icon size={18} />
          </button>
        ))}
      </div>
    </div>
  )
}
export default City
