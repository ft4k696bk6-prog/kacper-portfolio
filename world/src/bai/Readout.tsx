import type {PointerEvent} from 'react'
import {ChevronDown,TableProperties} from 'lucide-react'
import {isCurrency,type Card,type Days} from '@/lib/bai/board'
import {chartData,format,ringBreakdown} from '@/lib/bai/data'
import {clockLabel,hours,type HourMap} from '@/lib/bai/hours'
import {lens} from '@/lib/bai/lens'
import {designFor} from './gallery/Plot'
import './readout.css'

type MapProps={en:boolean;grid:HourMap;currency:boolean;cursor:number;select:(i:number)=>void}
export function Week({en,grid,currency,cursor,select}:MapProps){
  function where(e:PointerEvent<HTMLSpanElement>){
    const rect=e.currentTarget.getBoundingClientRect()
    const by=(ratio:number,n:number)=>Math.min(n-1,Math.max(0,Math.floor(ratio*n)))
    select(by((e.clientY-rect.top)/rect.height,7)*24+by((e.clientX-rect.x)/rect.width,24))
  }
  const i=cursor<0?grid.highest:cursor
  return <span className="ba-week">
    <span className="ba-week-grid" aria-hidden="true">
      <span className="ba-hour-days">{grid.names.map(s=><span key={s}>{s}</span>)}</span>
      <span className="ba-hour-map" onPointerDown={where} onPointerMove={where} onPointerLeave={()=>select(-1)}>
        {grid.values.map((n,k)=><i key={k} data-hit={i===k} style={{'--value':n?.19+Math.sqrt(n/Math.max(1,grid.peak))*.81:.064} as Record<string,number>}/>)}
      </span>
      <span className="ba-hour-times">{[0,6,12,18,23].map(h=><span key={h}>{String(h).padStart(2,'0')}</span>)}</span>
    </span>
    <span className="ba-hour-foot" role="status">
      <span>{cursor<0?en?'Peak':'Szczyt':en?'Time':'Godzina'}</span>
      <b>{grid.names[Math.floor(i/24)]} · {clockLabel(i)}</b>
      <strong>{format(grid.values[i],en,currency)}</strong>
    </span>
  </span>
}

type Common={card:Card;days:Days;today:number;en:boolean}
// Numerical equivalent for charts which use a canvas or compact labels.
function table({card,days,today,en}:Common){
  const t=(p:string,e:string)=>en?e:p,d=chartData(card,days,en)
  const amount=t('Wynik','Amount'),day=t('Dzień','Day')
  const share=t('Udział','Share'),cat=t('Kategoria','Category')
  const entry=designFor(card)
  const part=(n:number,total:number)=>total?new Intl.NumberFormat(en?'en-GB':'pl-PL',{style:'percent',maximumFractionDigits:1}).format(n/total):'–'
  const f=(n:number)=>format(n,en,isCurrency(card.metric))
  const change=t('Bieżący i poprzedni okres tej samej długości.','Current and previous periods of equal length.')
  if(card.style==='hours'){
    const grid=hours(d,today,en)
    return {titles:[t('Godz.','Hour'),...grid.names],rows:grid.rows[0].map((_,k)=>[clockLabel(k),...grid.rows.map(row=>f(row[k]))]),
      total:d.total,note:t('Przykładowy rozkład godzinowy. Kolumny sumują te same dni tygodnia.','Sample hourly pattern. Each column sums one weekday across the period.')}
  }
  if(['pie','ring','radial'].includes(card.style)){
    const ring=ringBreakdown(card,days,en,d)
    return {titles:[cat,amount,share],total:ring.total,rows:ring.series.map(s=>[s.name,f(s.total),part(s.total,ring.total)]),
      note:ring.focused?t('Udział wybranej kategorii względem wszystkich kategorii.','Selected category as a share of all categories.'):''}
  }
  if(entry){
    const m=lens(card,days,en,today,entry)
    if(entry.family==='sankey'){
      const middle=m.flow.links.filter(l=>l.source===0)[0]?.target
      return {titles:[t('Etap','Stage'),cat,amount],total:d.total,rows:m.all.map((s,i)=>[
        i===middle?t('Suma','Total'):i<middle?t('Źródło','Source'):t('Podział','Split'),s,f(m.blocks[i][0])]),
        note:t('Ta sama suma jest pokazana przy wejściu i po podziale.','The same total appears before and after the split.')}
    }
    return {titles:[day,...m.heads],rows:m.blocks.map((row,i)=>[m.ticks[i],...row.map(f)]),total:d.total,
      note:m.heads.length===2&&!m.split?change:m.desc}
  }
  const compare=['duo','compare'].includes(card.style)
  const heads=compare?[t('Teraz','Current'),t('Poprzednio','Previous')]:d.series.map(s=>s.name)
  const rows=d.values.map((n,i)=>{
    const date=new Date(today||Date.UTC(2026,11,7,12))
    date.setDate(date.getDate()+1-days+i)
    const key=date.toLocaleDateString(en?'en-GB':'pl-PL',{month:'short',day:'numeric'})
    return [key,...(compare?[f(n),f(d.previous[i])]:d.series.map(s=>f(s.values[i])))]
  })
  return {titles:[day,...heads],rows,total:d.total,note:compare?change:''}
}
export function Readout(props:Common){
  const {en,card}=props
  const {titles,rows,total,note}=table(props)
  const name=en?'Chart data':'Dane wykresu'
  return <details className="ba-values" data-total={total}>
    <summary data-testid="show-values"><TableProperties/>{name}<ChevronDown/></summary>
    {note&&<p>{note}</p>}
    <div role="region" aria-label={name} tabIndex={0}>
      <table>
        <thead><tr>{titles.map((s,i)=><th key={i} scope="col">{s}</th>)}</tr></thead>
        <tbody>{rows.map(([key,...row],i)=><tr key={i}><th scope="row">{key}</th>{row.map((s,k)=><td key={k}>{s}</td>)}</tr>)}</tbody>
      </table>
    </div>
    <p>{en?'Total':'Razem'} · <strong>{format(total,en,isCurrency(card.metric))}</strong></p>
  </details>
}
