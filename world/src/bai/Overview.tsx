import { memo, useLayoutEffect, useRef } from 'react'
import { ViewportPortal, type NodeProps } from '@xyflow/react'
import type { Example, Scene } from '@/lib/bai/factory'
import { useDay } from '@/components/bai-day/shared'
import { useExample, type Piece } from './StudioObjects'
import { modules } from '@/lib/bai/selection'
import { accents, MapBrand, ModuleTile } from './Introduction'
import './overview.css'

export function overview(frame:HTMLElement,stories:Record<Example,Scene>):Piece[]{
  const grid=frame.querySelector<HTMLElement>('.bi-layout')
  if(!grid)return []
  const cell=(key:string)=>{
    const node=grid.querySelector<HTMLElement>('[data-slot="'+key+'"]')!
    return {position:{x:grid.offsetLeft+node.offsetLeft,y:grid.offsetTop+node.offsetTop},width:node.offsetWidth,height:node.offsetHeight}
  }
  const stationNodes:Piece[]=modules.map((station,index)=>({
    id:'map-'+station,type:'station',...cell(station),data:{index,station},
    ariaLabel:stories[station].title,ariaRole:'group',dragHandle:'.fc-grip',
  }))
  const core=cell('core')
  const size=Math.min(core.width,core.height)
  stationNodes.push({
    id:'map-core',type:'centre',data:{},position:{x:core.position.x+(core.width-size)/2,y:core.position.y+(core.height-size)/2},
    width:size,height:size,ariaLabel:'B-AI',ariaRole:'group',focusable:false,draggable:false,selectable:false,
  })
  return stationNodes
}

export const Station=memo(function Station({data:{station='cases'}}:NodeProps<Piece>){
  const {stories,tech,enter,point,selection}=useExample()
  return <ModuleTile id={station} scene={stories[station]} tech={tech} selected={selection.ids.includes(station)} enter={enter} point={point}/>
})

export const Centre=memo(function Centre({data:{bridge}}:NodeProps<Piece>){
  const {cue,pause,playback,tech}=useExample()
  const {t}=useDay()
  const {current,playing,phase,done}=playback
  return <>
    <MapBrand cue={cue} pause={pause}/>
    {current&&!bridge&&<div className="bj-caption">
      <img width={65} height={22} alt="B-AI" src="/bai/wordmark.svg" draggable={false}/>
      <span data-running={playing}>
        {tech?current.field:done?t('Przepływ zakończony','Workflow complete'):
          !playing?t('Dane przykładowe','Sample data'):
          phase===0?t('Odczytuję dane','Reading data'):
          phase===1?(current.private?t('Sprawdzam dostęp','Checking access'):t('Łączę dane','Matching records')):
          t('Przekazuję wynik','Sending result')}
      </span>
    </div>}
  </>
})

// Curves are drawn in world coordinates. Moving any card or changing the
// camera keeps its connection attached to the same point on the sculpture.
export function MapLines({nodes,hot}:{nodes:Piece[];hot?:Example}){
  const core=nodes.find(node=>node.type==='centre')
  if(!core)return null
  const x=core.position.x+core.width!/2, y=core.position.y+core.height!/2
  return <ViewportPortal>
    <svg aria-hidden className="bi-wires">
      {nodes.map(({id,data,position,width=0,height=0})=>{
        if(!data.station)return null
        const a=position.x+width/2,b=position.y+height/2
        const dx=x-a,dy=y-b
        const curve=Math.abs(dy)<height/2
          ? `M${a} ${b} C${a+dx*.6} ${b}, ${x-dx*.4} ${y}, ${x} ${y}`
          : `M${a} ${b} C${a} ${b+dy*.82}, ${x-dx*.42} ${y}, ${x} ${y}`
        const i=data.index||0
        return <g key={id} style={{['--tone' as string]:accents[i],['--delay' as string]:(-i*.49)+'s'}} data-lit={hot===data.station}>
          <path d={curve}/>
          <path d={curve} pathLength="100"/>
          <path d={curve} pathLength="100"/>
        </g>
      })}
    </svg>
  </ViewportPortal>
}

export function Modules(){
  const {t,still}=useDay()
  const {example,stories,tech,enter,selection,locate,activeModule}=useExample()
  const key=activeModule??example
  const bar=useRef<HTMLElement>(null)
  useLayoutEffect(()=>{
    const list=bar.current,item=list?.querySelector<HTMLElement>('[data-active=true]')
    if(!list||!item)return
    function center(){
      if(!list||!item)return
      const x=item.offsetLeft+(item.offsetWidth-list.clientWidth)/2
      const y=item.offsetTop+(item.offsetHeight-list.clientHeight)/2
      list.scrollTo({left:x,top:y,behavior:still?'instant':'smooth'})
    }
    let pending=0
    const observer=new ResizeObserver(()=>{
      if(!pending)pending=requestAnimationFrame(()=>{pending=0;center()})
    })
    observer.observe(list)
    center()
    return ()=>{observer.disconnect();cancelAnimationFrame(pending)}
  },[key,still])
  return <nav className="bi-rail" ref={bar} aria-label={t('Dodaj proces lub otwórz szczegóły','Add a workflow or view details')}>
    {modules.map(id=><ModuleTile key={id} id={id} scene={stories[id]} tech={tech} active={id===key} selected={selection.ids.includes(id)} dock joined={!!locate} enter={locate&&selection.ids.includes(id)?locate:enter}/>)}
  </nav>
}
