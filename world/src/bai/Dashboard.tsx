import { lazy, Suspense, useEffect, useState } from 'react'
import { Readout } from './Readout'
import { Clock3, GalleryHorizontalEnd, ChartNetwork, Grid3X3, Radar, ChartNoAxesGantt, PanelsTopLeft, ChartSpline, ChartColumnStacked, ChartNoAxesCombined, Workflow, FileText, Headphones, ShoppingBag, Boxes, ChartNoAxesColumn, Users, Warehouse, ArrowUp, ArrowUpRight, ChartArea, ChartColumn, ChartLine, ChartPie, Check, ChevronDown, CornerDownLeft, GripVertical, LayoutDashboard, Scaling, Plus, RotateCcw, Trash2, Undo2 } from 'lucide-react'
import { type Role, roles, departments } from '@/components/bai-day/model'
import { desk, suitsDesk } from '@/lib/bai/desks'
import { colours, label, maxCards, maxName, metricKeys, metrics, newCard, periods, sizes, styles, titleOf, type Card, type Days, type Edit, type Metric } from '@/lib/bai/board'
import { directReply, questionLimit } from '@/lib/bai/intent'
import { Chart, palette } from './Charts'
import { SourceBar, OriginFlow, sourceCount } from './OriginFlow'
import { sourcesOf } from '@/lib/bai/origins'
import { baiEvent } from '@/lib/bai/analytics'
import { useWidgets } from './useWidgets'
import { Dialog } from './Dialog'
import type { Session } from './session'
import './panel.css'
import {designTitle} from './gallery/names'
import {design} from '@/lib/bai/gallery'
const Gallery=lazy(()=>import('./gallery/Gallery'))

const departmentsIcon={owner:LayoutDashboard,support:Headphones,operations:Warehouse,sales:ShoppingBag,finance:FileText,marketing:ChartNoAxesColumn,buying:Boxes,hr:Users}
const colourNames = {
  violet: ['Fiolet', 'Violet'], blue: ['Niebieski', 'Blue'], mint: ['Mięta', 'Mint'],
  amber: ['Bursztyn', 'Amber'], rose: ['Róż', 'Rose'], cyan: ['Turkus', 'Cyan'],
} as const
const sizeNames = {
  auto: ['Auto', 'Auto'], small: ['Mały', 'Small'], medium: ['Średni', 'Medium'], large: ['Duży', 'Large'],
} as const
const chartTypes = {
  hours: [Clock3, 'Godziny', 'Hourly'], heatmap: [Grid3X3, 'Kalendarz', 'Heatmap'], pie: [ChartPie,'Sektory','Pie'], radar: [Radar,'Radar','Radar'],
  radial: [ChartNoAxesGantt, 'Radialny', 'Radial'], sankey: [ChartNetwork,'Przepływ','Flow'],
  stacked: [ChartColumnStacked, 'Podział', 'Stacked'], layers: [PanelsTopLeft, 'Warstwy', 'Layers'],
  duo: [ChartNoAxesCombined, 'Mieszany', 'Combo'], compare: [ChartSpline, 'Porównaj', 'Compare'],
  area: [ChartArea, 'Obszar', 'Area'], line: [ChartLine, 'Linia', 'Line'],
  bars: [ChartColumn, 'Słupki', 'Bars'], ring: [ChartPie, 'Pierścień', 'Ring'],
} as const
type DashboardProps = { en: boolean; session: Session; goChat: () => void; job: Role; chooseJob: (job:Role)=>void }

export function Editor({ en, session, today, current, close, job, preset }: Omit<DashboardProps, 'goChat' | 'chooseJob'> & {
  today: number; current: Card | 'add'; close: () => void; preset?:Card
}) {
  const { board, apply } = session
  const adding = current === 'add'
  const available = metricKeys.filter(metric=>suitsDesk(job,{days:board.days,cards:[newCard(metric, 1)]}))
  const firstFree = available.find(key => !board.cards.some(c => c.metric === key)) || 'custom'
  const [collection,browse]=useState(false)
  const [draft, setDraft] = useState<Card>(() => preset??(adding
    ? newCard(firstFree, Math.max(...board.cards.map(c => c.id)) + 1) : current))
  const activeDesign=design(draft.variant)
  const [index, position] = useState(adding ? board.cards.length : board.cards.indexOf(current))
  const [deleting, confirm] = useState(false)
  const [error, fail] = useState(false)
  const t = (pl: string, english: string) => en ? english : pl
  function save() {
    const { metric, colour, style, part, id } = draft
    const details = { metric, colour, style, variant: draft.variant||'', part, size: draft.size || 'auto' as const, name: draft.name?.trim() || '', total: draft.total || 0 }
    const edit: Edit = adding ? { op: 'add', ...details } : { op: 'update', id, ...details }
    const edits: Edit[] = [edit]
    if (index !== (adding ? board.cards.length : board.cards.indexOf(current))) edits.push({ op: 'move', id, index })
    if (!apply(edits)) return fail(true)
    close()
  }
  function changeMetric(metric: Metric) {
    setDraft({ ...newCard(metric, draft.id), size: draft.size, ...(adding ? {} : { colour: draft.colour, style: draft.style, variant:draft.variant }) })
  }
  const multiple = metrics[draft.metric].parts.length > 1
  const inputTitle = label(metrics[draft.metric].title, en)
  return <Dialog en={en} close={close} title={adding ? t('Dodaj wykres', 'Add chart') : t('Edytuj wykres', 'Edit chart')} type="ba-editor">
    <form onSubmit={e => { e.preventDefault(); save() }}>
      <div className="ba-preview" data-show={draft.style}>
        <Chart key={[draft.metric, draft.style, draft.part, draft.variant].join('/')} card={draft} en={en} days={board.days} today={today}/>
        <span className="ba-small">{t('Podgląd · dane przykładowe', 'Preview · sample data')} · {board.days} {t('dni', 'days')}</span>
        <div className="ba-preview-origin">
          <Workflow aria-hidden/>{sourcesOf(draft,board.days,en).map(s=>s.label).join(' · ')}
        </div>
        <p className="ba-preview-meaning">{({
          hours:t('Każde pole pokazuje sumę dla danej godziny i dnia tygodnia. Rozkład godzin jest przykładowy.','Each cell totals one hour and weekday. The hourly pattern is illustrative.'),
          heatmap:t('Każdy dzień ma swój kolor. Im więcej zdarzeń, tym jaśniejsze pole.','A brighter cell marks a busier day.'),
          pie:t('Powierzchnia wycinka pokazuje udział kategorii.','Each sector shows the share of one category.'),
          radar:t('Siedem osi zestawia wyniki według dnia tygodnia.','Seven axes compare results by day of the week.'),
          radial:t('Osobny łuk pokazuje wynik każdej kategorii.','Each arc represents a category.'),
          sankey:t('Szerokość strumienia odpowiada liczbie lub kwocie.','Wider flows represent larger counts or amounts.'),
          compare:t('Linia przerywana pokazuje poprzedni okres o tej samej długości.','The dashed line shows the previous period of the same length.'),
          duo:t('Słupki pokazują wynik bieżący, a linia wynik z poprzedniego okresu.','Bars show the current period and the line shows the previous period.'),
          stacked:t('Każdy kolor to inna kategoria w dziennej sumie.','Each colour shows a different part of the daily total.'),
          layers:t('Wysokość każdej warstwy to wynik jednej kategorii.','Each band shows the contribution of one category.'),
          bars:t('Jeden słupek pokazuje jeden dzień.','Each bar shows one day.'),
          area:t('Sprawdź, kiedy dzienny wynik był najwyższy.','See when the daily count peaked.'),
          line:t('Linia pokazuje zmiany dzień po dniu.','Follow the change from day to day.'),
          ring:t('Wybierz segment, by zobaczyć jego udział w całości.','Select a segment to see its share of the total.'),
        })[draft.style]}</p>
        <Readout card={draft} en={en} days={board.days} today={today}/>
      </div>
      <div className="ba-edit-fields">
        <label>{t('Co mierzymy?', 'Metric')}
          <span><select value={draft.metric} onChange={e => changeMetric(e.target.value as Metric)}>
            {available.map(key => <option key={key} value={key}>{label(metrics[key].title, en)}</option>)}
          </select><ChevronDown/></span>
        </label>
        {multiple && <label>{t('Pokaż na wykresie', 'Show on chart')}
          <span><select value={draft.part} onChange={e => setDraft({ ...draft, part: Number(e.target.value), total: undefined })}>
            <option value="0">{t('Wszystkie kategorie', 'All categories')}</option>
            {metrics[draft.metric].parts.map((pair, i) => <option key={i} value={i + 1}>{label(pair, en)}</option>)}
          </select><ChevronDown/></span>
        </label>}
        <fieldset><legend>{t('Rodzaj wykresu', 'Chart style')}</legend>
          <button type="button" className="ba-browse" data-testid="choose-design" onClick={()=>{baiEvent('bai_gallery_open');browse(true)}}>
            <GalleryHorizontalEnd/>{activeDesign?designTitle(activeDesign,en):t('Galeria wykresów','Chart gallery')}<span>{activeDesign?t('Zmień','Change'):'245'}</span>
          </button>
          <div className="ba-types ba-chart-types">{styles.map(style => {
            const [Icon, pl, english] = chartTypes[style]
            return <button key={style} type="button" onClick={() => setDraft({ ...draft, style, variant:undefined })} aria-pressed={draft.style === style&&!draft.variant} data-style-key={style}><Icon/>{t(pl, english)}</button>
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
            style={{ '--swatch': palette[colour] } as Record<string, string | number>}>{draft.colour === colour && <Check/>}</button>)}</div>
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
    {collection&&<Suspense fallback={<p role="status">{t('Otwieram galerię…','Opening gallery…')}</p>}>
      <Gallery job={job} en={en} today={today} days={board.days} card={draft} close={()=>browse(false)}
        save={next=>{setDraft(next);browse(false)}}/>
    </Suspense>}
  </Dialog>
}

export default function Dashboard({ session, en, goChat, job, chooseJob }: DashboardProps) {
  const [collection,browse]=useState(false)
  const [preset,pick]=useState<Card>()
  const [source, view]=useState<number>()
  function from(id:number){view(id);baiEvent('bai_sources_view')}
  const [editing, chooseEdit] = useState<Card | 'add' | null>(null)
  function edit(value:Card|'add'|null){pick(undefined);chooseEdit(value)}
  const [today, setToday] = useState(0)
  const [request, type] = useState('')
  const [entered, reveal] = useState(false)
  const { grid, cards, ghost, start, target, keyboard, skipClick } = useWidgets(session, en)
  const { board, apply, undo, canUndo, note, highlight } = session
  const t = (pl: string, english: string) => en ? english : pl
  const Dept=departmentsIcon[job]
  const starter = desk(job)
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
    if (!highlight.length||document.querySelector('.ba-editor[open]')) return
    const id = highlight[0]
    const target = grid.current?.querySelector<HTMLElement>('[data-card="' + id + '"]')
    if (!target || target.getBoundingClientRect().top < innerHeight) return
    const timer = window.setTimeout(() => {
      const dashboard=grid.current?.closest('.ba-dashboard')
      if(!dashboard||dashboard.getBoundingClientRect().top>innerHeight*.45)return
      const area = target.getBoundingClientRect()
      if (area.top > innerHeight * .8 && area.top < grid.current!.clientHeight + 260) {
        target.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
      }
    }, 750)
    return () => clearTimeout(timer)
  }, [highlight])
  function period(days: Days) { if (days !== board.days) apply([{ op: 'period', days }]) }
  return <section className="ba-dashboard" id="panel" tabIndex={-1} aria-labelledby="ba-panel-title">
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
          <button type="button" className="ba-outline ba-open-gallery" data-testid="open-gallery" onClick={()=>{baiEvent('bai_gallery_open');browse(true)}}>
            <GalleryHorizontalEnd/><span>{t('Galeria','Gallery')}</span>
          </button>
          <button className="ba-outline ba-add-chart" disabled={board.cards.length >= maxCards} onClick={() => edit('add')}><Plus/>
            <span className="ba-lg">{board.cards.length >= maxCards ? t('Limit 8 wykresów', '8 chart limit') : t('Dodaj wykres', 'Add chart')}</span>
            <span className="ba-xs">{board.cards.length >= maxCards ? t('Limit 8', 'Max 8') : t('Dodaj','Add')}</span></button>
          <button className="ba-light ba-design" disabled={!session.ready || session.pending} onClick={() => { session.startGuide(); goChat() }}>
            <img src="/bai/orbit.svg" width="23" height="23" alt=""/><span className="ba-lg">{t('Stwórz wykres z B-AI', 'Design a chart with B-AI')}</span><span className="ba-xs">{t('Stwórz z B-AI', 'Build with B-AI')}</span>
          </button>
        </div>
      </div>
      <div className="ba-desks" id="zespol"><div role="group" aria-label={t('Panel działu','Team dashboard')}>
        {roles.map(k=>{
          const Icon=departmentsIcon[k]
          return <button type="button" data-job={k} key={k} aria-pressed={job===k} onClick={e=>{
            chooseJob(k);baiEvent('bai_team_switch')
            e.currentTarget.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
          }}><Icon aria-hidden/>{label(departments[k],en)}</button>
        })}
      </div>
      <label className="ba-choose-desk">
        <Dept aria-hidden/><span>{label(departments[job],en)}</span><ChevronDown aria-hidden/>
        <select data-testid="change-view" value={job} aria-label={t('Panel działu','Team dashboard')} onChange={e=>{
          chooseJob(e.target.value as Role);baiEvent('bai_team_switch')
        }}>{roles.map(k=><option key={k} value={k}>{label(departments[k],en)}</option>)}</select>
      </label>
      <button className="ba-source-open" type="button" aria-haspopup="dialog" aria-label={t('Źródła danych','Data sources')} onClick={()=>from(board.cards[0].id)}>
        <Workflow aria-hidden/><span>{t('Źródła','Sources')}</span><b>{sourceCount(board)}</b>
      </button></div>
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
            <Chart key={[card.metric, card.style, card.part, card.total, card.variant, board.days].join('/')} card={card} en={en} days={board.days} today={today}
              wide={wide} edit={() => edit(card)} highlight={highlight.includes(card.id)}/>
            <SourceBar card={card} en={en} days={board.days} open={()=>from(card.id)}/>
          </div>
        })}
      </div>
      {moving && target && <div className="ba-floating-widget" ref={ghost} aria-hidden="true"
        style={{ '--series': palette[moving.colour] } as Record<string, string | number>}>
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
          : <button className="ba-outline" type="button" onClick={goChat}>{t('Otwórz czat', 'Open chat')}<ArrowUp/></button>}
      </form>
      {source!==undefined && <OriginFlow board={board} en={en} start={source} close={()=>view(undefined)}/>}
      {collection&&<Suspense fallback={<p role="status">{t('Otwieram galerię…','Opening gallery…')}</p>}>
        <Gallery job={job} en={en} today={today} days={board.days} cards={board.cards} card={board.cards[0]} close={()=>browse(false)}
          save={next=>{
            browse(false)
            pick(next)
            chooseEdit(board.cards.find(c=>c.id===next.id)??'add')
          }}/>
      </Suspense>}
      {editing && <Editor job={job} preset={preset} current={editing} en={en} session={session} today={today} close={() => edit(null)}/>}
    </div>
  </section>
}
