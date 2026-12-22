import {lazy,Suspense,useEffect,useLayoutEffect,useRef,useState,type RefObject} from 'react'
import {useDay} from '@/components/bai-day/shared'
import {Introduction,type StartProps} from './Introduction'
import type {Jump} from '@/lib/bai/journey'
import type {Example} from '@/lib/bai/factory'
import type {Session} from './session'
import './factory.css'
import './canvas.css'

const Studio=lazy(()=>import('./Studio'))
export type FactoryProps=StartProps & {
  setPerspective:(value:boolean)=>void
  target?:Jump;standing:(state:{workflow:Example|'map';tech:boolean})=>void
  session:Session;goChat:()=>void;goPanel:()=>void
  canvasPanel:RefObject<((cardId?:number)=>boolean)|null>
}
export function Factory(props:FactoryProps){
  const {en}=useDay()
  const slot=useRef<HTMLDivElement>(null)
  const [present,set]=useState(false)
  const [wide,expand]=useState(false)
  const [tech,engineer]=useState(false)
  const [map,showMap]=useState(true)
  // Read a shared board's perspective before the first interactive paint.
  useLayoutEffect(()=>{
    if(props.target){
      set(true)
      // Make the conversation available even when measurement is delayed.
      showMap(!!props.target.map)
      if(props.target.tech!==undefined)engineer(props.target.tech)
    }
  },[props.target])
  useEffect(()=>{
    const target=slot.current
    if(!target) return
    if(!window.IntersectionObserver){set(true);return}
    // Direct links to chat or the dashboard do not need the graph engine.
    const spy=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting && entry.intersectionRatio >= .25){set(true);spy.disconnect()}
    }, {threshold: .25})
    spy.observe(target)
    return ()=>spy.disconnect()
  },[])
  useEffect(()=>{
    if(!wide||!slot.current)return
    const hide:HTMLElement[]=[]
    for(let node:HTMLElement|null=slot.current;node&&node!==document.body;node=node.parentElement){
      for(const sibling of Array.from(node.parentElement?.children||[])){
        if(sibling instanceof HTMLElement&&sibling!==node&&!sibling.inert&&!sibling.matches('script,style,link')){
          sibling.inert=true
          hide.push(sibling)
        }
      }
    }
    const escape=(e:KeyboardEvent)=>{
      if(e.key==='Escape'&&!document.querySelector('dialog[open]')&&!e.defaultPrevented)expand(false)
    }
    window.addEventListener('keydown',escape)
    return ()=>{window.removeEventListener('keydown',escape);hide.forEach(el=>{el.inert=false})}
  },[wide])
  const modes={wide,expand,tech,engineer:(value:boolean)=>{engineer(value);props.setPerspective(value)}}
  const text=<Introduction {...props} {...modes} activate={key=>{
    props.activate(key)
    props.session.goCanvas(key==='map'?{map:true,tech}:{example:key,tech})
  }}/>
  return <div id="start" ref={slot} className="fc-slot" tabIndex={-1} data-map={map}>
    <section id="przestrzen" tabIndex={-1} data-map={map} data-wide={wide} data-tech={tech} className="fc" aria-label={en?'B-AI workspace':'Plansza B-AI'}
      role={wide?'dialog':undefined} aria-modal={wide||undefined}>
      {present?<Suspense fallback={text}>
        <Studio {...props} {...modes} map={map} showMap={showMap}/>
      </Suspense>:text}
    </section>
  </div>
}
