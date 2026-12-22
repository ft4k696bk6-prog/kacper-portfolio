import {Component,lazy,memo,Suspense,useMemo,type ReactNode} from 'react'
import {lens} from '@/lib/bai/lens'
import type {Card,Days} from '@/lib/bai/board'
import {design, type Design} from '@/lib/bai/gallery'
import {modules} from './load'
import {configOf} from './data'
import './gallery.css'

const charts=Object.fromEntries(Object.entries(modules).map(([id,f])=>[id,lazy(f)]))
class Guard extends Component<{children:ReactNode;en:boolean},{failed:boolean}>{
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?<span role="alert" className="ba-plot-error">{this.props.en?'Unable to load this chart. Select another style or reload.':'Nie udało się wczytać wykresu. Wybierz inny wzór lub odśwież.'}</span>:this.props.children}
}
export function designFor(card:Card){
  const key=card.variant||(['pie','sankey','heatmap','radial','radar'].includes(card.style)?'r-'+card.style+'-base':undefined)
  return design(key)
}
type Props={card:Card;days:Days;today:number;en:boolean;shades:string[];still:boolean;entry:Design;compact?:boolean}
export const Plot=memo(function Plot({card,days,today,en,shades,still,entry,compact=false}:Props){
  const Chart=charts[entry.folder]
  const model=useMemo(()=>lens(card,days,en,today,entry),[card,days,en,entry,today])
  const config=useMemo(()=>configOf(entry,model,shades,en),[entry,model,shades,en])
  return <div className="ba-engine dark" data-design={entry.id} data-engine={entry.engine} data-kind={entry.family} data-compact={compact}
    data-still={still} data-loading={entry.loading}>
    <Guard en={en} key={entry.id}>
      <Suspense fallback={<div className="ba-plot-load" aria-hidden/>}>
        {entry.loading&&still?<div className="ba-static-loading" aria-hidden>
          {[34,48,29,60,55,78,98,84,63,90,54,76].map((h,i)=><i key={i} style={{height:h+'%'}}/>)}
        </div>:<Chart entry={entry} config={config} model={model} still={still} en={en}/>}
      </Suspense>
    </Guard>
  </div>
})
