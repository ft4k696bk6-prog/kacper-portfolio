import { ArrowLeft, ArrowRight, History, RotateCcw, X } from 'lucide-react'
import { summarize, type Game } from './engine'
export function Replay({
  pl,
  game,
  view,
  cursor,
  seek,
  restore,
}: {
  pl: boolean
  game: Game
  view: Game
  cursor: number
  seek: (n: number) => void
  restore: () => void
}) {
  const t = (p: string, e: string) => (pl ? p : e)
  const max = game.history?.length ?? 0
  const brief = summarize(view, pl)
  if (!max) return null
  if (cursor < 0)
    return (
      <button className="inspect-past" onClick={() => seek(max - 1)}>
        <History size={17} />
        {t('Prześledź decyzje', 'Review decisions')}
        <ArrowRight size={16} />
      </button>
    )
  return (
    <section className="replay">
      <header>
        <History size={15} />
        {t('Oś czasu', 'Timeline')} · {view.events[0].time}
        <button aria-label={t('Wróć do teraz', 'Return to present')} onClick={() => seek(-1)}>
          <X size={17} />
        </button>
      </header>
      <div>
        <button
          aria-label={t('Wcześniej', 'Earlier')}
          disabled={cursor === 0}
          onClick={() => seek(cursor - 1)}
        >
          <ArrowLeft size={17} />
        </button>
        <input
          type="range"
          min={0}
          max={max}
          value={cursor}
          aria-label={t('Decyzja', 'Decision')}
          onChange={(e) => seek(e.currentTarget.valueAsNumber)}
        />
        <button aria-label={t('Później', 'Later')} disabled={cursor === max} onClick={() => seek(cursor + 1)}>
          <ArrowRight size={17} />
        </button>
      </div>
      <footer>
        <output aria-live="polite">
          {t('Leady', 'Leads')} {brief.leads} · {t('Problemy', 'Issues')} {brief.blocked}
        </output>
        <button className="rollback" onClick={restore} disabled={cursor === max}>
          <RotateCcw size={14} />
          {cursor === max ? t('Teraz', 'Present') : t('Przywróć', 'Restore')}
        </button>
      </footer>
    </section>
  )
}
