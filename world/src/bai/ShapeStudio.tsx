import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Check, Dices, Grid2X2, Orbit, Pause, Pencil, Play, RotateCcw, Trash2, Type, Undo2 } from 'lucide-react'
import { pictogram } from '@/lib/bai/pictogram'
import { Dialog } from './Dialog'
import { Sculpture } from './Light'
import { flow, tints, type Drawing, type Pose, type Tint } from './poses'
import { signalNames, signals } from './signals'
import './studio.css'

const tabs = [
  ['gallery', Grid2X2, 'Gotowe', 'Gallery'], ['flow', Orbit, 'Generuj', 'Generate'],
  ['sketch', Pencil, 'Rysuj', 'Draw'], ['word', Type, 'Napis', 'Text'],
] as const
const swatches = {
  ice: ['#88baff', 'Błękit', 'Blue'], lilac: ['#ae92ff', 'Fiolet', 'Violet'],
  mint: ['#67ead8', 'Mięta', 'Mint'], gold: ['#ffc879', 'Złoto', 'Gold'],
  rose: ['#ff89c0', 'Róż', 'Rose'], coral: ['#ff8b67', 'Koral', 'Coral'],
} as const
type Mode = typeof tabs[number][0]

function Pad({ en, strokes, update }: { en: boolean; strokes: Drawing; update: (next: Drawing) => void }) {
  const pointer = useRef(-1)
  const [ink, trace] = useState<Drawing[number]>([])
  const remaining = 4096 - strokes.reduce((n, line) => n + line.length, 0)
  const full = strokes.length >= 80 || remaining <= 0
  function move(e: PointerEvent<SVGSVGElement>) {
    if (e.pointerId !== pointer.current) return
    const box = e.currentTarget.getBoundingClientRect()
    const clamp = (n: number) => Math.max(0, Math.min(1, n))
    const x = clamp((e.clientX - box.left) / box.width), y = clamp((e.clientY - box.top) / box.height)
    trace(points => {
      const prev = points.at(-1)
      if (!prev) return [[x, y]]
      const dx = x - prev[0], dy = y - prev[1]
      const n = Math.min(remaining - points.length, Math.floor(Math.hypot(dx, dy) * 70))
      if (n < 1) return points
      const next = points.slice()
      for (let i = 1; i <= n; i++) next.push([prev[0] + dx * i / n, prev[1] + dy * i / n])
      return next
    })
  }
  function finish(e: PointerEvent<SVGSVGElement>) {
    if (pointer.current !== e.pointerId) return
    pointer.current = -1
    if (ink.length) update([...strokes, ink])
    trace([])
  }
  return <div className="ba-sketch">
    <div className="ba-paper">
      <svg viewBox="0 0 100 100" aria-label={en ? 'Draw with a finger or mouse' : 'Rysuj palcem lub myszą'} role="img"
        onPointerDown={e => {
          if (!e.isPrimary || e.button !== 0 || full) return
          pointer.current = e.pointerId
          e.currentTarget.setPointerCapture(e.pointerId)
          move(e)
        }}
        onPointerMove={move} onPointerUp={finish} onLostPointerCapture={finish}>
        {[...strokes, ink].map((line, i) => <g key={i}>
          {line.map(([x, y], j) => <circle key={j} cx={100 * x} cy={100 * y} r=".62" fill="currentColor"/>)}
        </g>)}
      </svg>
      {!strokes.length && !ink.length && <span><Pencil/>{en ? 'Draw here' : 'Narysuj tutaj'}</span>}
    </div>
    <div className="ba-ink-tools">
      <button className="ba-text" disabled={!strokes.length} onClick={() => update(strokes.slice(0, -1))}><Undo2/>{en ? 'Undo' : 'Cofnij'}</button>
      <button className="ba-text" disabled={!strokes.length} onClick={() => update([])}><Trash2/>{en ? 'Clear' : 'Wyczyść'}</button>
    </div>
    {full && <p role="status">{en ? 'Canvas full. Undo a stroke or use your shape.' : 'Brak miejsca. Cofnij ruch lub użyj znaku.'}</p>}
  </div>
}

export default function ShapeStudio({ en, still, toggleMotion, close, use, last }: {
  en: boolean; still: boolean; toggleMotion?: () => void; close: () => void; use: (pose: Pose) => void; last?: Pose
}) {
  const t = (pl: string, english: string) => en ? english : pl
  const given = typeof last === 'object' && last
  const [mode, show] = useState<Mode>('gallery')
  const [form, generate] = useState(() => given && given.kind === 'flow' ? given : flow())
  const [tint, colour] = useState<Tint>(given ? given.tint : 'ice')
  const [strokes, draw] = useState<Drawing>(given && given.kind === 'sketch' ? given.strokes : [])
  const [text, type] = useState(given && given.kind === 'word' ? given.text : given && given.kind === 'glyph' ? given.symbol : 'B-AI')
  const reset = () => { const next = flow(); generate(next); colour(next.tint) }
  const word = text.trim()
  const symbol = pictogram(word)
  const valid = mode === 'sketch' ? strokes.length > 0 : mode !== 'word' || !!symbol || /^[\p{L}\p{N} &+.!?#-]{1,6}$/u.test(word)
  const pose: Pose = !valid ? 'orbit' : mode === 'sketch' ? { kind: 'sketch', strokes, tint }
    : mode === 'word' ? symbol ? { kind: 'glyph', symbol, tint } : { kind: 'word', text: word, tint }
    : { ...form, tint }
  return <Dialog en={en} title={t('Kształty B-AI', 'B-AI shapes')} close={close} type="ba-library">
    <div className="ba-modes" role="group" aria-label={t('Wybierz lub stwórz znak', 'Choose or create a shape')}>
      {tabs.map(([id, Icon, pl, english]) => <button key={id} aria-pressed={mode === id} onClick={() => show(id)}>
        <Icon/>{t(pl, english)}
      </button>)}
    </div>
    {mode === 'gallery' ? <>
      <div className="ba-shape-info">
        <p>{t('Znak reaguje na to, co piszesz. Wstaw emoji w czacie albo stwórz własną bryłę.', 'The mark reacts as you type. Try an emoji in chat or make your own shape.')}</p>
        {toggleMotion && <button className="ba-text" onClick={toggleMotion}>
          {still ? <Play/> : <Pause/>}
          {still ? t('Wznów animacje', 'Resume motion') : t('Zatrzymaj animacje', 'Pause motion')}
        </button>}
      </div>
      <div className="ba-gallery">
        {signalNames.map((name, i) => <button key={name} onClick={() => use(name)}>
          <span aria-hidden="true" style={{ backgroundPosition: (i % 8) * 100 / 7 + '% ' + Math.floor(i / 8) * 100 / 6 + '%' }}/>
          {signals[name][en ? 1 : 0]}
        </button>)}
      </div>
    </> : <div className="ba-studio" data-mode={mode}>
      <div className="ba-stage">
        <Sculpture cue={pose} en={en} active still={still} preview/>
        <small><RotateCcw/>{still ? t('Kliknij, aby obrócić', 'Tap to rotate') : t('Przeciągnij, aby obrócić', 'Drag to rotate')}</small>
      </div>
      <div className="ba-create">
        {mode === 'flow' ? <>
          <h3>{t('Za każdym razem inna', 'A different shape every time')}</h3>
          <p>{t('Losuj splot, wybierz kolor i zobacz, jak punkty podążają za Twoim ruchem.', 'Generate a shape, choose a colour and watch the dots follow your movements.')}</p>
          <button className="ba-outline" onClick={reset}><Dices/>{t('Losuj bryłę', 'Generate another')}</button>
        </> : mode === 'sketch' ? <Pad strokes={strokes} update={draw} en={en}/> : <>
          <label htmlFor="ba-word">{t('Inicjały, napis lub emoji', 'Initials, text or an emoji')}</label>
          <input id="ba-word" autoComplete="off" maxLength={8} spellCheck={false} value={text} placeholder="B-AI"
            aria-invalid={!valid} aria-describedby="ba-word-help" onChange={e => type(e.target.value)}/>
          <p id="ba-word-help">{t('Do 6 znaków lub jedno emoji. Spróbuj np. „Studio” albo „🦋”.', 'Up to 6 characters or one emoji. Try “Studio” or “🦋”.')}</p>
        </>}
        <div className="ba-paints" role="group" aria-label={t('Kolor znaku', 'Shape colour')}>
          {tints.map(key => <button key={key} style={{ '--paint': swatches[key][0] } as CSSProperties}
            aria-label={swatches[key][en ? 2 : 1]} aria-pressed={key === tint} onClick={() => colour(key)}>
            {key === tint && <Check/>}
          </button>)}
        </div>
        <button className="ba-light" disabled={!valid} onClick={() => use(pose)}><Check/>{t('Użyj znaku', 'Use shape')}</button>
        <small>{t('Znak zostaje w tej karcie do chwili, gdy zaczniesz pisać.', 'Your shape stays in this tab until you start typing.')}</small>
      </div>
    </div>}
  </Dialog>
}
