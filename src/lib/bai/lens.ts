import type {Design} from './gallery'
import {chartData,ringBreakdown,format} from './data'
import {isCurrency,type Card,type Days} from './board'
import {sourcesOf} from './origins'

const sum=(values:number[])=>values.reduce((n,v)=>n+v,0)
const number=(n:number)=>String(n).padStart(2,'0')
const cellDate=(d:Date)=>d.getFullYear()+'-'+number(d.getMonth()+1)+'-'+number(d.getDate())
export function lens(card:Card,days:Days,en:boolean,today:number,template:Design){
  const t=(p:string,e:string)=>en?e:p, key=template.key
  const d=chartData(card,days,en),week=['Pn','Wt','Śr','Cz','Pt','So','Nd'],units=isCurrency(card.metric)
  const day=(i:number)=>{
    const date=new Date(today||Date.UTC(2026,11,7,12))
    date.setHours(12,0,0,0);date.setDate(date.getDate()+1-days+i)
    return date
  }
  const date=(i:number)=>day(i).toLocaleDateString(en?'en-GB':'pl-PL',{day:'numeric',month:'short'})
  const total=(v:number)=>format(v,en,units)
  const cumulative=template.family==='area'&&key!=='default-type'
  const split=(cumulative||['stacked-type','expanded-type','percent-type'].includes(key))&&d.series.length>1
  // Two periods are comparable but never additive. Only stack a same-day
  // breakdown. A filtered category is shown as two independent periods.
  const stackMode=<M extends 'stacked'|'expanded'|'percent'>(requested:M):M|'default'=>split?requested:'default'
  const left=split?d.series[0].values:d.values
  const right=split?d.values.map((n,i)=>n-left[i]):d.previous
  const labels=[split?d.series[0].name:t('Teraz','Current'),split?t('Pozostałe','Other'):t('Poprzednio','Previous')]
  const line=d.values.map((_,i)=>({month:String(i+1),date:t('Dzień ','Day ')+(i+1),desktop:left[i],mobile:right[i],revenue:left[i],profit:right[i]}))
  const radar=week.map((label,i)=>{
    const matches=(offset:number)=>((day(offset).getDay()+6)%7)===i
    return {skill:en?['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]:label,desktop:sum(d.values.filter((_,k)=>matches(k))),
      mobile:sum(d.previous.filter((_,k)=>matches(k-days)))}
  })
  const heat=d.values.map((value,i)=>({date:cellDate(day(i)),value}))
  const interval:[string,string]=[heat[0].date,heat[days-1].date]
  const tiers=[.34,.66].map(v=>Math.max(1,Math.ceil(Math.max(...d.values)*v)))
  if(tiers[1]===tiers[0])tiers[1]++
  const ring=ringBreakdown(card,days,en,d)
  const sectors=ring.series.map((s,i)=>({browser:'part'+i,visitors:s.total,name:s.name}))
  const origins=sourcesOf(card,days,en,d).filter(s=>s.total>0)
  const outputs=d.series.filter(s=>s.total>0)
  const all=[...origins.map(s=>s.label),t('Suma','Total'),...outputs.map(s=>s.name)]
  const center=origins.length
  const flow={nodes:all.map((_,i)=>({name:'entry'+i})), links:[
    ...origins.map((s,i)=>({source:i,target:center,value:s.total})),
    ...outputs.map((s,i)=>({source:center,target:center+1+i,value:s.total}))
  ]}
  const counts=[...origins.map(s=>s.total),d.total,...outputs.map(s=>s.total)]
  const categories=template.family==='pie'||template.family==='radial'
  const columns=template.family==='sankey'?all:categories?sectors.map(v=>v.name):template.family==='heatmap'?[t('Wynik','Amount')]:labels
  const axis=template.family==='radar'?radar.map(s=>s.skill):d.values.map((_,i)=>date(i))
  const blocks=template.family==='sankey'?counts.map(n=>[n]):categories?sectors.map(s=>[s.visitors]):
    template.family==='radar'?radar.map(p=>[p.desktop,p.mobile]):template.family==='heatmap'?d.values.map(v=>[v]):line.map(p=>[p.desktop,p.mobile])
  const ticks=template.family==='sankey'||categories?columns:axis
  const heads=template.family==='sankey'||categories||template.family==='heatmap'?[t('Wynik','Amount')]:labels
  const desc=template.family==='sankey'?t('Źródła → suma → kategorie','Sources → total → categories'):
    categories?(ring.focused?t('Wybrana część zestawienia','Selected part of the total'):t('Udział w sumie','Share of total')):
    template.family==='radar'?t('Dni tygodnia · dwa okresy','Weekdays · two periods'):template.family==='heatmap'?t('Jasność pola rośnie z wynikiem','Brighter days have higher values'):
    split?t('Skład wyniku · dzień po dniu','Daily breakdown'):t('Kolejne dni okresu','Days in period')
  return {d,split,stackMode,line,labels,heat,tiers,interval,ring,sectors,radar,all,flow,ticks,blocks,heads,total,desc,
    daysShort:en?['Su','Mo','Tu','We','Th','Fr','Sa']:['Nd',...week.slice(0,6)]}
}
export type Lens=ReturnType<typeof lens>
