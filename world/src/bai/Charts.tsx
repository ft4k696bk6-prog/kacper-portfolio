import { lazy, Suspense, useId, useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { ArrowDownRight, ArrowUpRight, Headset, FileText, CircleDollarSign, Truck, Box, PackageOpen, BriefcaseBusiness, CalendarCheck, Megaphone, Undo2, BadgeDollarSign, CalendarDays, ClipboardCheck, Factory, Inbox, Layers3, MessageCircle, Package, ShoppingBag, UserRoundPlus, WalletCards } from 'lucide-react'
import { isCurrency, titleOf, type Card, type Colour, type Days } from '@/lib/bai/board'
import { chartData, format, ringBreakdown, type ChartData } from '@/lib/bai/data'

import {Plot,designFor} from './gallery/Plot'
import {Week} from './Readout'
import {hours} from '@/lib/bai/hours'
import {lens} from '@/lib/bai/lens'
import {useDay} from '@/components/bai-day/shared'
const StudioPlots=lazy(()=>import('./StudioPlots'))

// SVG patterns, the one-shot reveal mask, glow and staggered bar entrances
// adapted from EvilCharts (Gurbinder, MIT, world/licenses/evilcharts.txt).
// Render from a shared daily series, including the keyboard/touch readout.
export const palette: Record<Colour, string> = {
  violet: '#ae94ff', blue: '#719fff', mint: '#55dfbf', rose: '#ff84ad', amber: '#ffb46f', cyan: '#66d9fb',
}
const icons = {
  messages: Inbox, parcels: Package, contracts: ClipboardCheck, revenue: BadgeDollarSign,
  wallet: WalletCards, bookings: CalendarDays, orders: ShoppingBag, leads: UserRoundPlus,
  claims: Headset, invoices: FileText, margin: CircleDollarSign, surcharges: Truck, stock: Box, supply: PackageOpen,
  outstanding: CircleDollarSign, jobs: BriefcaseBusiness, interviews: CalendarCheck, spend: Megaphone, returns: Undo2,
  production: Factory, social: MessageCircle, custom: Layers3,
}
export function colours(colour: Colour) {
  const rest: Colour[] = ['violet', 'mint', 'amber', 'blue', 'rose']
  return [colour, ...rest.filter(c => c !== colour)].map(c => palette[c])
}

type Common = { en: boolean; card: Card; days: Days; today: number }
type PlotProps = Common & { data: ChartData; cursor: number; select: (i: number) => void; shades: string[] }
function dayName(today: number, days: number, index: number, en: boolean) {
  if (!today) return (en ? 'Day ' : 'Dzień ') + (index + 1)
  const date = new Date(today)
  date.setDate(date.getDate() - days + index + 1)
  return date.toLocaleDateString(en ? 'en-GB' : 'pl-PL', { month: 'short', day: 'numeric' })
}
function path(points: number[][]) {
  return points.map(([x, y], i) => {
    if (!i) return 'M' + x + ' ' + y
    const [left, before] = points[i - 1]
    const dx = (x - left) * .45
    return 'C' + (left + dx) + ' ' + before + ' ' + (x - dx) + ' ' + y + ' ' + x + ' ' + y
  }).join(' ')
}

function Timeline({ card, data, cursor, select, en, days, today, shades, preview }: PlotProps & { preview: boolean }) {
  const id = (preview ? 'ba-preview-' : 'ba-plot-') + card.id + '-' + useId().replace(/[^a-zA-Z0-9]/g,'')
  const studio=['stacked','layers','duo','compare'].includes(card.style)
  const {still}=useDay()
  const bars = ['bars','stacked','duo'].includes(card.style)
  const step = 600 / (bars ? days : days - 1)
  const high = Math.max(...data.values, 1)
  const points = data.values.map((n, i) => [step * (i + (bars ? .5 : 0)), 146 - n / high * 126])
  const curve = path(points)
  const pos = points[cursor]
  const x = pos?.[0] ?? 0
  const y = pos?.[1] ?? 0
  const percent = x / 6
  const currency = isCurrency(card.metric)
  function where(e: PointerEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const u = (e.clientX - rect.x) / rect.width * 600
    select(Math.min(days - 1, Math.max(0, bars ? Math.floor(u / step) : Math.round(u / step))))
  }
  return <span className="ba-timeline" onPointerMove={where} onPointerDown={where} onPointerLeave={() => select(-1)}>
    {studio?<span aria-hidden="true" className="ba-native-plot">
      <Suspense fallback={<span className="ba-plot-load"/>}>
        <StudioPlots style={card.style} data={data} shades={shades} still={still}/>
      </Suspense>
      {pos&&<span className="ba-studio-rule" style={{left:percent+'%'}}/>}
    </span>:<><svg viewBox="0 0 600 154"  preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'fill'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shades[0]} stopOpacity={bars ? .95 : .49}/>
          <stop offset="100%" stopColor={shades[0]} stopOpacity={bars ? .3 : .005}/>
        </linearGradient>
        <linearGradient id={id + 'stroke'}>
          <stop stopColor={shades[0]}/><stop offset=".68" stopColor={shades[0]}/><stop offset="1" stopColor={shades[0]}/>
        </linearGradient>
        <pattern id={id + 'dots'} width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r=".72" fill={shades[0]} fillOpacity=".42"/>
        </pattern>
        <pattern id={id + 'hatch'} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <rect x="0" y="0" width="2.5" height="7" fill={shades[0]} fillOpacity=".56"/>
        </pattern>
        <mask id={id + 'reveal'} maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="-4" y="0" width="608" height="154">
          <rect x="-4" y="0" width="608" height="154" fill="#fff" className="ba-wipe"/>
        </mask>
      </defs>
      {[20,62,104,146].map(y => <line key={y} y1={y} y2={y} x2="600" stroke="#ffffff16" strokeDasharray="3 5" vectorEffect="non-scaling-stroke"/>)}
      {bars ? points.map(([x, y], i) => {
        const width = step * (days === 7 ? .57 : .68)
        const emphasis = cursor === i || (cursor < 0 && data.values[i] === high)
        const hatch = card.metric === 'wallet' && !emphasis
        return <g key={i} style={{ opacity: cursor < 0 || emphasis ? 1 : .45 }}>
          <g className="ba-grow" style={{ animationDelay: 40 + i * (days === 30 ? 22 : 42) + 'ms' }}>
            <rect x={x - width / 2} y={y} width={width} height={146 - y} rx={Math.min(width / 3, 5)}
              fill={emphasis ? shades[0] : 'url(#' + id + (hatch ? 'hatch' : 'fill') + ')'}/>
            {data.values[i] > 0 && <rect x={x - width / 2 + 1} width={width - 2} y={y} height="2.2" fill={emphasis ? '#ffffffa0' : shades[0]} rx="1"/>}
          </g>
        </g>
      }) : <g mask={'url(#' + id + 'reveal)'}>
        {card.style === 'area' && <>
          <path d={curve + ' V146 H0Z'} fill={'url(#' + id + 'fill)'}/>
          <path d={curve + ' V146 H0Z'} fill={'url(#' + id + 'dots)'}/>
        </>}
        <path d={curve} stroke={shades[0]} strokeWidth="8" opacity=".16" vectorEffect="non-scaling-stroke" fill="none" style={{ filter: 'blur(4px)' }}/>
        <path d={curve} stroke={'url(#' + id + 'stroke)'} strokeWidth="2.45" strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke"/>
      </g>}
      {pos && <line x1={x} x2={x} y1="3" y2="146" stroke={shades[0]} strokeDasharray="3 3" opacity=".75"/>}
    </svg>
    {!bars && <span className="ba-pin" style={{ left: (pos ? percent : 100) + '%', top: (pos ? y : points[points.length - 1][1]) / 1.54 + '%' }}/>}
    </>}
    <span className="ba-axis">{[0, 1, 2, 3].map(i => <span key={i}>{dayName(today, days, Math.round(i * (days - 1) / 3), en)}</span>)}</span>
    {pos && <span className="ba-tooltip" role="status" style={{ left: 'clamp(0px, calc(' + percent + '% - 95px), 100% - 190px)' }}>
      <span>{dayName(today, days, cursor, en)} <b>{format(data.values[cursor], en, currency)}</b></span>
      {data.series.map((s, i) => <span key={s.name}><i style={{ background: shades[i] }}/>{s.name} <strong>{format(s.values[cursor], en, currency)}</strong></span>)}
    </span>}
  </span>
}

function Ring({ card, data, cursor, select, en, shades, ring }: PlotProps & { ring: ReturnType<typeof ringBreakdown> }) {
  const selected = ring.series[cursor]
  const currency = isCurrency(card.metric)
  const share = (n: number) => format(n / ring.total * 100, en) + '%'
  const centre = selected ? share(selected.total) : format(data.total, en)
  const denominator = (en ? 'of ' : 'z ') + format(ring.total, en, currency)
  const breakdown = ring.series.map(s => format(s.total, en, currency))
  const caption = selected ? selected.name : ring.focused
    ? denominator.length <= 8 ? denominator : share(data.total)
    : currency ? 'PLN' : en ? 'Total' : 'Łącznie'
  let start = 0
  const sectors = ring.series.map((s, i) => {
    const size = s.total / Math.max(ring.total, 1) * 100
    const offset = start
    start += size
    const arc = size - Math.min(size * .25, 1.08)
    const focus = !selected && ring.focused && i === 0
    return <circle key={s.name} cx="100" cy="100" r="79" pathLength="100" fill="none"
      stroke={shades[i]} strokeWidth={cursor === i || focus ? 30 : 23} strokeDasharray={arc + ' ' + (100 - arc)}
      strokeDashoffset={-offset} opacity={selected ? cursor !== i ? .38 : 1 : ring.focused && !focus ? .55 : 1}
      style={{ animationDelay: .1 * i + 's' }} onPointerMove={() => select(i)} onPointerDown={() => select(i)}/>
  })
  return <span className="ba-ring-plot" data-long={breakdown.some(v => v.length > 6)} onPointerLeave={() => select(-1)}>
    <span className="ba-ring">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="79" fill="none" stroke="#ffffff07" strokeWidth="23"/>
        <g className="ba-arcs">{sectors}</g>
        <circle cx="100" cy="100" r="60" fill="none" stroke="#ffffff3d" strokeDasharray=".8 4.43" strokeWidth="4"/>
      </svg>
      <span role="status" title={ring.focused ? format(data.total, en) + ' ' + denominator : undefined}>
        <strong style={{ '--digits': centre.length } as Record<string, string | number>}>{centre}</strong>
        <small>{caption}</small></span>
    </span>
    <span className="ba-legend">
      {ring.series.map((s, i) => <span key={s.name} onPointerMove={() => select(i)} onPointerDown={() => select(i)} data-muted={!!selected && cursor !== i}>
        <i style={{ background: shades[i] }}/>{s.name}<strong>{breakdown[i]}</strong>
      </span>)}
    </span>
  </span>
}

export function Chart({ en, card, days, today, edit, highlight = false, wide = false }: Common & {
  edit?: () => void; highlight?: boolean; wide?: boolean
}) {
  const [cursor, select] = useState(-1)
  const {still}=useDay()
  const shades = useMemo(()=>colours(card.colour),[card.colour])
  const Icon = icons[card.metric]
  const raw = useMemo(()=>chartData(card, days, en),[card,days,en])
  const data:ChartData = ['compare','duo'].includes(card.style)?{...raw,series:[
    {...raw.series[0],name:en?'Current':'Teraz',values:raw.values,total:raw.total},
    {...raw.series[0],name:en?'Previous':'Poprzednio',values:raw.previous,total:raw.prior},
  ]}:raw
  const grid=useMemo(()=>card.style==='hours'?hours(raw,today,en):undefined,[card.style,raw,today,en])
  const entry=designFor(card)
  const opt=useMemo(()=>entry?lens(card,days,en,today,entry):undefined,[card,days,en,today,entry])
  const ring = card.style === 'ring' ? ringBreakdown(card, days, en, data) : undefined
  const up = Number(data.change) >= 0
  const title = titleOf(card, en)
  const props: PlotProps = { card, en, data, days, today, cursor, select, shades }
  const last = grid?167:opt ? opt.ticks.length-1 : ring ? ring.series.length - 1 : days - 1
  const display = format(data.total, en, isCurrency(card.metric))
  function onKey(e: KeyboardEvent) {
    if(entry&&edit&&(e.key==='Enter'||e.key===' ')&&e.target===e.currentTarget){e.preventDefault();edit();return}
    if(grid&&(e.key==='ArrowDown'||e.key==='ArrowUp')){
      e.preventDefault()
      const delta=e.key==='ArrowDown'?24:-24
      select(((cursor<0?grid.highest:cursor)+delta+168)%168)
      return
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const delta = e.key === 'ArrowRight' ? 1 : -1
      select(cursor < 0 ? delta === 1 ? 0 : last : (cursor + delta + last + 1) % (last + 1))
    } else if (e.key === 'Escape') select(-1)
  }
  const Tag = edit&&!entry ? 'button' : 'div'
  const editLabel=(en?'Edit chart':'Edytuj wykres') + ' · ' + title + ' · ' +display
  return <Tag className="ba-chart" data-style={card.style} data-highlight={highlight} data-wide={wide}
    style={{ '--series': shades[0] } as Record<string, string | number>} onClick={edit} tabIndex={0} role={edit ? entry ? 'button' : undefined : 'group'} onBlur={() => select(-1)}
    onKeyDown={onKey} aria-label={edit ? entry?editLabel:undefined : title + ' · ' + display}
    aria-describedby={edit ? 'ba-chart-help' : undefined}>
    {edit && <span className="ba-sr">{en ? 'Edit chart' : 'Edytuj wykres'}</span>}
    <span className="ba-chart-top"><Icon/><span>{title}</span></span>
    {!ring && <span className="ba-figure">
      <strong>{display}</strong>
      {data.change !== null && <span data-up={up} title={(en ? 'Previous period · ' : 'Poprzedni okres · ') + format(data.prior, en, isCurrency(card.metric))}>
        {up ? <ArrowUpRight/> : <ArrowDownRight/>}{format(Math.abs(data.change), en)}%
      </span>}
    </span>}
    {grid?<Week grid={grid} en={en} cursor={cursor} select={select} currency={isCurrency(card.metric)}/>:entry&&opt?<div className="ba-custom-plot">
      <Plot key={[entry.id,days,card.part,card.metric].join('-')} entry={entry} card={card} en={en} days={days} today={today} shades={shades} still={still}/>
      <div className="ba-plot-info" role="status">{opt.blocks[cursor]?<>
        <b>{opt.ticks[cursor]}</b> · {opt.blocks[cursor].map((n,i)=>opt.heads[i]+' '+opt.total(n)).join(' · ')}
      </>:opt.desc}</div>
    </div>:ring ? <Ring {...props} ring={ring}/> : <>
      <Timeline {...props} preview={!edit}/>
      <span className="ba-legend">
        {data.series.map((s, i) => <span key={s.name}>
          <i style={{ background: shades[i] }}/>{s.name}<strong>{format(s.total, en, isCurrency(card.metric))}</strong>
        </span>)}
      </span>
    </>}
  </Tag>
}
