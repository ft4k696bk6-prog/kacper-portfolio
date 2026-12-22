import type {Design} from '@/lib/bai/gallery'
import type {Lens} from '@/lib/bai/lens'
import type {ChartConfig} from '@/components/bai-day/vendor/chart'
import {Clock3,History} from 'lucide-react'
export type PlotArgs={entry:Design;model:Lens;en:boolean;still:boolean;config:ChartConfig}
function shade(hex:string,mix:number,white=false){
  const rgb=hex.slice(1).match(/../g)!
  return '#'+rgb.map((v,i)=>Math.round(parseInt(v,16)*(1-mix)+(white?255:[20,21,31][i])*mix).toString(16).padStart(2,'0')).join('')
}
export function configOf(entry:Design,m:Lens,colors:string[],en:boolean):ChartConfig{
  const deep=entry.key.includes('gradient-colors')
  const icons=entry.key==='chart-config-icons'
  function item(label:string,i:number,steps=false){
    const fg=colors[i%colors.length]
    const scale=steps?[shade(fg,.78),shade(fg,.55),shade(fg,.23),fg,shade(fg,.28,true)]:
      deep?[shade(fg,.37,true),fg,shade(fg,.25),shade(fg,.44)]:[fg]
    return {label,colors:{dark:scale,light:scale},icon:icons?(i?History:Clock3):undefined}
  }
  switch(entry.family){
    case 'sankey': return Object.fromEntries(m.all.map((s,i)=>['entry'+i,item(s,i)]))
    case 'pie':case 'radial':return Object.fromEntries(m.sectors.map((p,i)=>[p.browser,item(p.name,i)]))
    case 'heatmap':return {contributions:item(en?'Amount':'Wynik',0,true)}
    case 'composed':return {revenue:item(m.labels[0],0),profit:item(m.labels[1],1)}
    default:return {desktop:item(m.labels[0],0),mobile:item(m.labels[1],1)}
  }
}
