"use client"

import { useEffect, useReducer, useState, type ReactNode } from 'react'
import { MotionConfig } from 'framer-motion'
import { Tooltip } from '@base-ui/react/tooltip'
import { ChevronDown, ClipboardList, Layers3, Milestone, PackageCheck, Workflow } from 'lucide-react'
import { departments, type Role, type Subject, type Action, type IntakeState, arrival, restoreIntake, transition } from './model'
import { Day } from './shared'
import { Hero } from './Ticket'
import { Claim } from './Claim'
import { Board } from './Board'
import { Packing } from './Packing'
import { TeamExplorer } from './Teams'
import type { Jump } from '@/lib/bai/journey'
import { Scope, Deployment } from './Deployment'
import { Fallback } from './Fallback'
import './day.css'

const intakeKey='bernecki:bai:sample-stages:1'
function sample(state:IntakeState,event:Action|{type:'restore';data:unknown}){
  return event.type==='restore'?restoreIntake(event.data):transition(state,event)
}
export type ProductActions={show:(jump:Jump)=>void;ask:(q:string)=>void;busy:boolean;contact:()=>void}
export function BaiDay({en,job,assign,still,system,pause,project,actions,children}:{actions:ProductActions;children?:ReactNode;en:boolean;job:Role;assign:(r:Role)=>void;still:boolean;system:boolean;pause:()=>void;project:boolean}){
  const [state,dispatch]=useReducer(sample,arrival)
  const [expandedRole,expandRole]=useState<Role|null>(null)
  const [subject,choose]=useState<Subject>('claims')
  const [mounted, mount]=useState(false)
  const t=(pl:string,english:string)=>en?english:pl
  useEffect(()=>{
    if(!mounted)return
    try{sessionStorage.setItem(intakeKey,JSON.stringify(restoreIntake(state)))}catch{ /* no storage */ }
  },[state,mounted])
  useEffect(()=>{
    try{
      const data=JSON.parse(sessionStorage.getItem(intakeKey)??'null')
      if(data)dispatch({type:'restore',data})
    }catch{ /* use the first stage */ }
    mount(true)
    const reveal=(key:string)=>{
      const node=document.getElementById(key)
      if(!node) return
      const panel=node.closest<HTMLDetailsElement>('details.ba-module,details.bcs-extra')
      if (!panel) return
      panel.open=true
      requestAnimationFrame(()=>node.scrollIntoView({block:'start',behavior:'instant'}))
    }
    const route=()=>reveal(window.location.hash.slice(1))
    const reopen=(e:MouseEvent)=>{
      if (!(e.target instanceof Element)) return
      const link=e.target.closest<HTMLAnchorElement>('a[href^="#"]')
      if (link && !e.defaultPrevented && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) reveal(link.hash.slice(1))
    }
    const step=(e:Event)=>{
      const k=(e as CustomEvent<Subject>).detail
      if (['claims','parcels','invoices'].includes(k)) choose(k)
    }
    window.addEventListener('bai:plan',step)
    window.addEventListener('hashchange',route)
    document.addEventListener('click',reopen)
    route()
    return ()=>{
      window.removeEventListener('bai:plan',step)
      window.removeEventListener('hashchange',route)
      document.removeEventListener('click',reopen)
    }
  },[])
  function goToRole(role:Role) {
    // When the user follows an explicit drill-down, keep their card filter
    // and reveal the team exercise it normally hides.
    expandRole(role)
    assign(role)
    requestAnimationFrame(()=>{
      const node=document.getElementById('dzialy')
      if (!node) return
      const accordion=node.closest('details')
      if(accordion) accordion.open=true
      node.focus({preventScroll:true})
      node.scrollIntoView({block:'start',behavior:still?'instant':'smooth'})
    })
  }
  const recordings=project?'#ekrany':en?'/en/case-studies/b-ai#ekrany':'/case-studies/b-ai#ekrany'
  return <Day.Provider value={{en,state,dispatch,job,goToRole,assign,subject,choose,still,recordings,expandedRole,expandRole}}>
    {children}
    <MotionConfig reducedMotion={still?'always':'user'}><Tooltip.Provider>
      <div className="day day-page" data-still={still} data-hydrated={mounted} data-testid="bai-day">
        <TeamExplorer actions={actions}/>
        <Packing inspect={()=>actions.show({example:'packing',focus:'start',tech:false})} ask={actions.ask} busy={actions.busy}/>
        <section className="ba-scenarios" aria-labelledby="team-view-title">
          <span className="ba-eyeline"><Workflow size={17} aria-hidden/>{t('Praca zespołu','Team workflows')}</span>
          <h2 id="team-view-title">{t('Kto przejmuje kolejny krok?', 'Who takes the next step?')}</h2>
          <div className="ba-demonstrations">
            <details className="ba-module">
              <summary>
                <i><ClipboardList aria-hidden/></i>
                <span>{t('Skrzynka i zadania działów','Inbox and team assignments')}<small>{t('Rozdziel wiadomości i sprawdź, kto widzi dokumenty.','Route messages and check who sees each document.')}</small></span>
                <strong>{departments[job][en?1:0]}</strong><ChevronDown aria-hidden/>
              </summary>
              <Board/>
            </details>
            <details className="ba-module">
              <summary>
                <i><PackageCheck aria-hidden/></i>
                <span>{t('Od zgłoszenia do odbioru','From claim to collection')}<small>{t('Prześledź naprawę i zobacz, co zmienia się na karcie klienta.','Follow a repair and see what changes on the customer’s pass.')}</small></span>
                <strong>RMA-024</strong><ChevronDown aria-hidden/>
              </summary>
              <div id="karta"><Hero system={system} pause={pause}/></div>
              <Claim/>
            </details>
            <details className="ba-module">
              <summary>
                <i><Layers3 aria-hidden/></i>
                <span>{t('Co obejmuje wdrożenie?','What does deployment include?')}<small>{t('Zobacz, co dostajesz i gdzie potrzebna jest Twoja decyzja.','See what’s included and which decisions are yours.')}</small></span>
                <strong>{t('Zakres i źródła','Scope and sources')}</strong><ChevronDown aria-hidden/>
              </summary>
              <Scope/>
            </details>
            <details className="ba-module">
              <summary>
                <i><Milestone aria-hidden/></i>
                <span>{t('Jak zacząć?','How do we get started?')}<small>{t('Wybierz proces i pobierz plan dla swojego zespołu.','Choose a workflow and download a plan for your team.')}</small></span>
                <strong>{t('Plan wdrożenia','Deployment plan')}</strong><ChevronDown aria-hidden/>
              </summary>
              <Deployment/>
            </details>
          </div>
        </section>
        <Fallback/>
      </div>
    </Tooltip.Provider></MotionConfig>
  </Day.Provider>
}
