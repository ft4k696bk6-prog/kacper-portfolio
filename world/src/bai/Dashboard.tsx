import { useEffect, useState, type CSSProperties } from 'react'
import { ArrowUp, ArrowUpRight, ChartArea, ChartColumn, ChartLine, ChartPie, Check, ChevronDown, CornerDownLeft, GripVertical, LayoutDashboard, Scaling, Plus, RotateCcw, Trash2, Undo2 } from 'lucide-react'
import { changeBoard, colours, label, maxCards, maxName, metricKeys, metrics, newCard, periods, sizes, styles, titleOf, type Card, type Days, type Edit, type Metric } from '@/lib/bai/board'
import { directReply, questionLimit } from '@/lib/bai/intent'
import { Chart, palette } from './Charts'
import { useWidgets } from './useWidgets'
import { Dialog } from './Dialog'
import type { Session } from './session'
import './panel.css'

const colourNames = {
  violet: ['Fiolet', 'Violet'], blue: ['Niebieski', 'Blue'], mint: ['Mięta', 'Mint'],
  amber: ['Bursztyn', 'Amber'], rose: ['Róż', 'Rose'], cyan: ['Turkus', 'Cyan'],
} as const
const sizeNames = {
  auto: ['Auto', 'Auto'], small: ['Mały', 'Small'], medium: ['Średni', 'Medium'], large: ['Duży', 'Large'],
} as const
const chartTypes = {
  area: [ChartArea, 'Obszar', 'Area'], line: [ChartLine, 'Linia', 'Line'],
  bars: [ChartColumn, 'Słupki', 'Bars'], ring: [ChartPie, 'Pierścień', 'Ring'],
} as const
type DashboardProps = { en: boolean; session: Session; goChat: () => void }

function Editor({ en, session, today, current, close }: Omit<DashboardProps, 'goChat'> & {
  today: number; current: Card | 'add'; close: () => void
}) {
  const { board, apply } = session
  const adding = current === 'add'
  const firstFree = metricKeys.find(key => !board.cards.some(c => c.metric === key)) || 'custom'
  const [draft, setDraft] = useState<Card>(() => adding
    ? newCard(firstFree, Math.max(...board.cards.map(c => c.id)) + 1) : current)
  const [index, position] = useState(adding ? board.cards.length : board.cards.indexOf(current))
  const [deleting, confirm] = useState(false)
  const [error, fail] = useState(false)
  const t = (pl: string, english: string) => en ? english : pl
  function save() {
    const { metric, colour, style, part, id } = draft
    const details = { metric, colour, style, part, size: draft.size || 'auto' as const, name: draft.name?.trim() || '', total: draft.total || 0 }
    const edit: Edit = adding ? { op: 'add', ...details } : { op: 'update', id, ...details }
    const edits: Edit[] = [edit]
    if (index !== (adding ? board.cards.length : board.cards.indexOf(current))) edits.push({ op: 'move', id, index })
    if (!apply(edits)) return fail(true)
    close()
  }
  function changeMetric(metric: Metric) {
    setDraft({ ...newCard(metric, draft.id), size: draft.size, ...(adding ? {} : { colour: draft.colour, style: draft.style }) })
  }
  const multiple = metrics[draft.metric].parts.length > 1
  const inputTitle = label(metrics[draft.metric].title, en)
  return <Dialog en={en} close={close} title={adding ? t('Dodaj wykres', 'Add chart') : t('Edytuj wykres', 'Edit chart')} type="ba-editor">
    <form onSubmit={e => { e.preventDefault(); save() }}>
      <div className="ba-preview">
        <Chart key={[draft.metric, draft.style, draft.part].join('/')} card={draft} en={en} days={board.days} today={today}/>
        <span className="ba-small">{t('Podgląd · dane przykładowe', 'Preview · sample data')} · {board.days} {t('dni', 'days')}</span>
      </div>
      <div className="ba-edit-fields">
        <label>{t('Co mierzymy?', 'Metric')}
          <span><select value={draft.metric} onChange={e => changeMetric(e.target.value as Metric)}>
            {metricKeys.map(key => <option key={key} value={key}>{label(metrics[key].title, en)}</option>)}
          </select><ChevronDown/></span>
        </label>
        {multiple && <label>{t('Pokaż na wykresie', 'Show on chart')}
          <span><select value={draft.part} onChange={e => setDraft({ ...draft, part: Number(e.target.value), total: undefined })}>
            <option value="0">{t('Wszystkie kategorie', 'All categories')}</option>
            {metrics[draft.metric].parts.map((pair, i) => <option key={i} value={i + 1}>{label(pair, en)}</option>)}
          </select><ChevronDown/></span>
        </label>}
        <fieldset><legend>{t('Rodzaj wykresu', 'Chart style')}</legend>
          <div className="ba-types">{styles.map(style => {
            const [Icon, pl, english] = chartTypes[style]
            return <button key={style} type="button" onClick={() => setDraft({ ...draft, style })} aria-pressed={draft.style === style}><Icon/>{t(pl, english)}</button>
          })}</div>
        </fieldset>
        <fieldset><legend>{t('Rozmiar kafelka', 'Widget size')}</legend>
          <div className="ba-types ba-sizes">{sizes.map(size => <button key={size} type="button"
            onClick={() => setDraft({ ...draft, size })} aria-pressed={(draft.size || 'auto') === size}>
            <span data-size={size} aria-hidden="true"/>{label(sizeNames[size], en)}
          </button>)}</div>
        </fieldset>
        <fieldset><legend>{t('Kolor', 'Colour')}</legend>
          <div className="ba-colours">{colours.map(colour => <button key={colour} type="button" onClick={() => setDraft({ ...draft, colour })}
            aria-label={label(colourNames[colour], en)} aria-pressed={draft.colour === colour} title={label(colourNames[colour], en)}
            style={{ '--swatch': palette[colour] } as CSSProperties}>{draft.colour === colour && <Check/>}</button>)}</div>
        </fieldset>
        <label>{t('Tytuł wykresu', 'Chart title')}
          <input type="text" maxLength={maxName} placeholder={inputTitle} value={draft.name ?? ''} required={draft.metric === 'custom'}
            onChange={e => setDraft({ ...draft, name: e.target.value })}/>
        </label>
        <div className="ba-edit-pair">
          <label>{t('Przykładowa suma', 'Sample total')}
            <input type="number" inputMode="numeric" min="1" max="9999999" step="1" value={draft.total ?? ''} placeholder={t('Automatyczna', 'Automatic')}
              onChange={e => setDraft({ ...draft, total: e.target.value ? Math.min(Number(e.target.value), 9999999) : undefined })}/>
          </label>
          <label>{t('Pozycja', 'Position')}
            <span><select value={index} onChange={e => position(Number(e.target.value))}>
              {Array.from({ length: board.cards.length + Number(adding) }, (_, i) => <option key={i} value={i}>{i + 1}</option>)}
            </select><ChevronDown/></span>
          </label>
        </div>
      </div>
      <div className="ba-editor-actions">
        {error && <span role="alert">{t('Sprawdź dane wykresu.', 'Check your chart settings.')}</span>}
        {deleting ? <div className="ba-confirm">
          <span>{t('Usunąć wykres?', 'Remove chart?')}</span>
          <button type="button" onClick={() => { apply([{ op: 'remove', id: draft.id }]); close() }}>{t('Usuń', 'Remove')}</button>
          <button type="button" onClick={() => confirm(false)}>{t('Anuluj', 'Cancel')}</button>
        </div> : <>
          {!adding && board.cards.length > 1 && <button className="ba-text" type="button" onClick={() => confirm(true)}><Trash2/>{t('Usuń', 'Remove')}</button>}
          <button type="submit" className="ba-light" disabled={draft.metric === 'custom' && !draft.name?.trim()}><Check/>
            {adding ? t('Dodaj wykres', 'Add chart') : t('Zapisz zmiany', 'Save changes')}</button>
        </>}
      </div>
    </form>
  </Dialog>
}

export default function Dashboard({ session, en, goChat }: DashboardProps) {
  const [editing, edit] = useState<Card | 'add' | null>(null)
  const [today, setToday] = useState(0)
  const [request, type] = useState('')
  const [entered, reveal] = useState(false)
  const { grid, cards, ghost, start, target, keyboard, skipClick } = useWidgets(session, en)
  const { board, apply, undo, canUndo, note, highlight } = session
  const t = (pl: string, english: string) => en ? english : pl
  const starter = changeBoard(board, [{ op: 'reset' }])!
  const original = JSON.stringify(starter) === JSON.stringify(board)
  const moving = cards.find(card => card.id === target?.id)
  function resize(card: Card) {
    const size = sizes[(sizes.indexOf(card.size || 'auto') + 1) % sizes.length]
    apply([{ op: 'update', id: card.id, size }], titleOf(card, en) + ' · ' + label(sizeNames[size], en))
  }
  useEffect(() => {
    setToday(Date.now())
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      reveal(true)
      observer.disconnect()
    }, { threshold: .04 })
    observer.observe(grid.current!)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!highlight.length) return
    const id = highlight[0]
    const target = grid.current?.querySelector<HTMLElement>('[data-card="' + id + '"]')
    if (!target || target.getBoundingClientRect().top < innerHeight) return
    const timer = window.setTimeout(() => {
      const area = target.getBoundingClientRect()
      if (area.top > innerHeight * .8 && area.top < grid.current!.clientHeight + 260) {
        target.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
      }
    }, 750)
    return () => clearTimeout(timer)
  }, [highlight])
  function period(days: Days) { if (days !== board.days) apply([{ op: 'period', days }]) }
  return <section className="ba-dashboard" id="panel" aria-labelledby="ba-panel-title">
    <div className="ba-container">
      <div className="ba-panel-title">
        <div>
          <p className="ba-kicker"><span/>{t('Dane przykładowe', 'Sample data')}</p>
          <h2 id="ba-panel-title">{t('Panel sterowania', 'Dashboard')}</h2>
        </div>
        <div className="ba-toolbar">
          <div role="group" aria-label={t('Zakres danych', 'Date range')} className="ba-range">
            {periods.map(n => <button key={n} aria-pressed={board.days === n} onClick={() => period(n)}>{n} {t('dni', 'days')}</button>)}
          </div>
          <button className="ba-icon" onClick={undo} disabled={!canUndo} aria-label={t('Cofnij zmianę', 'Undo change')} title={t('Cofnij zmianę', 'Undo change')}><Undo2/></button>
          <button className="ba-icon" onClick={() => apply([{ op: 'reset' }])} disabled={original} aria-label={t('Przywróć układ początkowy', 'Restore original layout')} title={t('Przywróć układ początkowy', 'Restore original layout')}><RotateCcw/></button>
          <button className="ba-outline" disabled={board.cards.length >= maxCards} onClick={() => edit('add')}><Plus/>
            {board.cards.length >= maxCards ? t('Limit 8 wykresów', '8 chart limit') : t('Dodaj wykres', 'Add chart')}</button>
          <button className="ba-light ba-design" disabled={!session.ready || session.pending} onClick={() => { session.startGuide(); goChat() }}>
            <img src="/bai/orbit.svg" width="23" height="23" alt=""/>{t('Stwórz wykres z B-AI', 'Design a chart with B-AI')}
          </button>
        </div>
      </div>
      <p className="ba-panel-help" id="ba-chart-help"><span>{t(
        'Najedź na wykres, aby odczytać wartości. Przeciągnij kafelek, zmień rozmiar strzałką lub kliknij, żeby edytować.',
        'Hover for exact figures. Drag a widget to move it, use the arrow to resize it or click to edit.')}</span>
        <span>{t('Przeciągnij za kropki, żeby przenieść kafelek. Strzałką zmienisz rozmiar. Dotknij wykresu, żeby go edytować.',
          'Drag the dots to move a widget. Use the arrow to resize it or tap the chart to edit.')}</span>
        <span className="ba-sr">{t('Użyj strzałek w lewo i w prawo do odczytu wartości.', 'Use the left and right arrow keys to inspect values.')}</span>
      </p>
      <div className="ba-cards" ref={grid} data-shown={entered} data-count={cards.length}
        data-sizing={cards.some(c => c.size && c.size !== 'auto')} data-moving={!!target}
        onClickCapture={e => { if (skipClick() && e.detail) e.stopPropagation() }}>
        {cards.map((card, i) => {
          const title = titleOf(card, en)
          const size = card.size || 'auto'
          const wide = size === 'large' || (size === 'auto' && (i === 0 || cards.length < 3))
          const help = t('Przesuń', 'Move') + ' · ' + title
          const zoom = t('Zmień rozmiar', 'Resize') + ' · ' + title + ' · ' + label(sizeNames[size], en)
          return <div key={card.id} data-card={card.id} className="ba-slot" data-size={size}
            data-drag={target?.id === card.id} onPointerDown={e => start(e, card)}>
            <div className="ba-widget-tools">
              {cards.length > 1 && <button className="ba-grab" title={help} aria-label={help}
                aria-description={t('Przeciągnij, użyj strzałek lub wybierz pozycję w edytorze.', 'Drag, use arrow keys or choose the position in the editor.')}
                onKeyDown={e => keyboard(e, card)} onClick={() => edit(card)}><GripVertical/></button>}
              <button className="ba-resize" title={zoom} aria-label={zoom} onClick={() => resize(card)}><Scaling/></button>
            </div>
            <Chart key={[card.metric, card.style, card.part, card.total, board.days].join('/')} card={card} en={en} days={board.days} today={today}
              wide={wide} edit={() => edit(card)} highlight={highlight.includes(card.id)}/>
          </div>
        })}
      </div>
      {moving && target && <div className="ba-floating-widget" ref={ghost} aria-hidden="true"
        style={{ '--series': palette[moving.colour] } as CSSProperties}>
        <GripVertical/><span>{titleOf(moving, en)}</span><b>{target.index + 1}/{cards.length}</b>
      </div>}
      <div className="ba-panel-foot">
        <span className="ba-small">{t('Zmiana względem poprzedniego okresu', 'Change vs the previous period')}</span>
        <span className="ba-small" role="status">{note || (session.storageError
          ? t('Ustawienia tymczasowe', 'Temporary settings') : t('Ustawienia na tym urządzeniu', 'Settings saved on this device'))}</span>
      </div>
      {note && <div className="ba-confirmation">
        <div className="ba-toast"><Check/><span>{note}</span>
          {canUndo && <button onClick={undo}>{t('Cofnij', 'Undo')}</button>}
          <button onClick={goChat}>{t('Czat', 'Chat')}<ArrowUpRight/></button>
        </div>
      </div>}
      <form className="ba-command" onSubmit={e => {
        e.preventDefault()
        if (!request.trim() || session.pending) return
        const quick = directReply(request, board, en)
        void session.askFromPage(request)
        type('')
        if (quick?.edits || quick?.reveal || (quick?.undo && canUndo)) e.currentTarget.querySelector('input')?.blur()
        else goChat()
      }}>
        <LayoutDashboard/>
        <label htmlFor="ba-command">{t('Co zmienić w panelu?', 'What should change?')}</label>
        <input id="ba-command" type="text" value={request} onChange={e => type(e.target.value)} maxLength={questionLimit}
          placeholder={t('Np. Pokaż umowy jako niebieskie słupki', 'Try “Show contracts as blue bars”')}/>
        {request.trim() ? <button className="ba-light" disabled={session.pending} type="submit">{t('Zastosuj', 'Apply')}<CornerDownLeft/></button>
          : <button className="ba-outline" type="button" onClick={goChat}>{t('Wróć do czatu', 'Back to chat')}<ArrowUp/></button>}
      </form>
      {editing && <Editor current={editing} en={en} session={session} today={today} close={() => edit(null)}/>}
    </div>
  </section>
}
