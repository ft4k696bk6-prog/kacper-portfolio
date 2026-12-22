import {lazy,Suspense,useEffect,useRef,useState,type RefObject} from 'react'
import {useDay} from '@/components/bai-day/shared'
import type {Jump} from '@/lib/bai/journey'
import type {Example} from '@/lib/bai/factory'
import type {Session} from './session'
import './factory.css'

const Studio=lazy(()=>import('./Studio'))
export type FactoryProps={
  target?:Jump;standing:(state:{workflow:Example|'map';tech:boolean})=>void
  session:Session;goChat:()=>void;goPanel:()=>void
  canvasPanel:RefObject<((cardId?:number)=>boolean)|null>
}
export function Factory(props:FactoryProps){
  const {t}=useDay(),slot=useRef<HTMLDivElement>(null)
  const [present,set]=useState(false)
  const [wide,expand]=useState(false)
  const [tech,engineer]=useState(false)
  useEffect(()=>{
    if(props.target){
      set(true)
      if(props.target.tech!==undefined)engineer(props.target.tech)
    }
  },[props.target])
  useEffect(()=>{
    const target=slot.current
    if(!target) return
    if(!window.IntersectionObserver){set(true);return}
    // A small part of the next section can be visible on entry. Don't pay
    // for the diagram engine until the visitor starts exploring the board.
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
  const text=<div className="fc-loading">
    <img height={76} width={76} alt="" src="/bai/orbit.svg"/>
    <h2>{t('Co trafia na początek kolejki?','What goes to the front of the queue?')}</h2>
    <p>{t('Pięć maili, trzy wiadomości i dwa komentarze dotyczą jednej sprawy. Odpowiedź na drugą jest potrzebna już jutro.','Five emails, three messages and two comments concern one claim. Another needs a reply tomorrow.')}</p>
    <a href="#sprawa">{t('Zobacz przykład reklamacji','See the claim example')}</a>
  </div>
  return <div ref={slot} className="fc-slot">
    <section id="przestrzen" tabIndex={-1} data-wide={wide} data-tech={tech} className="fc" aria-label={t('Plansza B-AI','B-AI workspace')}
      role={wide?'dialog':undefined} aria-modal={wide||undefined}>
      {present?<Suspense fallback={text}>
        <Studio {...props} wide={wide} expand={expand} tech={tech} engineer={engineer}/>
      </Suspense>:text}
    </section>
  </div>
}
