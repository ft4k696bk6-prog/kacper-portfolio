import { memo, useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { ArrowDown, ArrowRight, BriefcaseBusiness, Check, Plus, CodeXml, GripHorizontal, LayoutDashboard, Maximize2, MessageCircle, Minimize2, PanelsTopLeft, Pause, Play, SlidersHorizontal, X } from 'lucide-react'
import { useDay } from '@/components/bai-day/shared'
import { episodes, type Example, type Scene } from '@/lib/bai/factory'
import { ServiceMark } from './Brands'
import { Sculpture } from './Light'
import type { Signal } from './signals'
import './introduction.css'

import { modules, type Selection } from '@/lib/bai/selection'
const cues: Record<Example, Signal> = {
  cases: 'cup', mailroom: 'mail', packing: 'box', bill: 'contract', campaign: 'chart',
  stock: 'cart', quality: 'torch', quote: 'sales', hiring: 'people', payments: 'card',
}
const keys: Record<Example,string> = {
  cases:'case_id',mailroom:'message_id',bill:'parcel_id',packing:'shipment_id',campaign:'order_id',
  stock:'MOQ',hiring:'job_id',quote:'product_id',quality:'batch_id',payments:'payment_id',
}
export const accents = ['#a6bafa','#80aefe','#f6bc83','#c3acfa','#68dcbb','#78c0f6','#ffac6e','#b59bf7','#e7acf9','#7de6cc']
const asset = (key: Example, angle=0) => '/bai/work/' + key + '-' + angle + '.webp'

export type StartProps = {
  project: boolean
  chatOpen: boolean
  pause?: () => void
  ask: () => void
  goExamples: () => void
  goPanel: () => void
  selection: Selection
  activate: (key: Example | 'map', next?: Selection) => void
}
export type ModeProps = {
  wide: boolean
  tech: boolean
  engineer: (value: boolean) => void
  expand: (value: boolean) => void
}

export function ViewModes({wide,tech,engineer,expand}:ModeProps) {
  const {t}=useDay()
  const caption = wide ? t('Wróć do strony','Back to page') : t('Pełny ekran','Full screen')
  return <div className="fc-modes">
    <div role="group" aria-label={t('Perspektywa','Perspective')}>
      <button data-testid="canvas-business" aria-label={t('Biznes','Business')} title={t('Biznes','Business')} aria-pressed={!tech} onClick={()=>engineer(false)}><BriefcaseBusiness/>{t('Biznes','Business')}</button>
      <button data-testid="canvas-engineering" aria-label="Engineering" title="Engineering" aria-pressed={tech} onClick={()=>engineer(true)}><CodeXml/>Engineering</button>
    </div>
    <button data-testid="canvas-expand" title={caption} aria-label={caption} onClick={()=>expand(!wide)}>{wide?<Minimize2/>:<Maximize2/>}</button>
  </div>
}

export function MapHeading({project,chatOpen,tech,count,restore,clear}:Pick<StartProps,'project'|'chatOpen'> & {
  tech:boolean;count?:number;restore?:()=>void;clear?:()=>void
}){
  const {t}=useDay()
  const Title=chatOpen?'h2':'h1'
  return <div className="bi-title" data-testid={chatOpen?undefined:"product-intro"}>
    <Title id="bi-title">{project?t('Jak działa ','How does '):t('Co może przejąć ','What can ')}<span>B-AI</span>{project?t(' w firmie?',' work in a company?'):t('?',' take on?')}</Title>
    {count?<div className="bj-resume">
      <button onClick={restore} data-testid="resume-group"><PanelsTopLeft/>{t('Pokaż wybrane','Show selection')} · {count}</button>
      <button onClick={clear} data-testid="clear-group"><X/>{t('Wyczyść','Clear')}</button>
    </div>:<p>{tech?t('Wybierz proces i sprawdź reguły na przykładowych danych.','Choose a workflow and check its rules using sample data.'):
      t('Wybierz kilka zadań dla cyfrowego pracownika. Dane przykładowe.','Choose tasks for your digital worker. See them work together on sample data.')}</p>}
  </div>
}

function follow(fn:()=>void){
  return (e:MouseEvent<HTMLAnchorElement>)=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0||e.defaultPrevented)return
    e.preventDefault()
    fn()
  }
}

function MapLinks({ask,goPanel,goExamples}:Pick<StartProps,'ask'|'goPanel'|'goExamples'>){
  const {t}=useDay()
  return <nav className="bi-next" aria-label={t('Odkryj B-AI', 'Explore B-AI')}>
    <a className="bi-panel" href="#panel" onClick={follow(goPanel)}><LayoutDashboard/><span>{t('Panel','Dashboard')}<span>{t(' sterowania','')}</span></span><ArrowDown/></a>
    <a href="#examples" onClick={follow(goExamples)}><PanelsTopLeft/><span>{t('Zastosowania','Use cases')}</span><ArrowDown/></a>
    <a href="#chat" data-testid="open-chat" onClick={follow(ask)}><MessageCircle/><span>{t('Zapytaj B-AI','Ask B-AI')}</span></a>
  </nav>
}

// On small screens prioritise choosing a task. Keep the existing zoom,
// accessibility and perspective controls one tap away.
export function MapBar(props:ModeProps & Pick<StartProps,'ask'|'goPanel'|'goExamples'> & {zoom?:ReactNode}){
  const {t}=useDay()
  const [open,toggle]=useState(false)
  const bar=useRef<HTMLDivElement>(null)
  const trigger=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    if(!open)return
    function outside(e:Event){
      if(e.target instanceof Node&&!bar.current?.contains(e.target))toggle(false)
    }
    function close(e:KeyboardEvent){
      if(e.key==='Escape'){
        e.preventDefault()
        toggle(false)
        trigger.current?.focus({preventScroll:true})
      }
    }
    document.addEventListener('keydown',close)
    document.addEventListener('pointerdown',outside)
    document.addEventListener('focusin',outside)
    return ()=>{
      document.removeEventListener('keydown',close)
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('focusin',outside)
    }
  },[open])
  return <div ref={bar} className="bi-bar" data-open={open}>
    <MapLinks {...props}/>
    <button className="bi-toggle" ref={trigger} data-testid="map-tools" aria-expanded={open} aria-controls="bi-tools"
      aria-label={t('Ustawienia planszy','Workspace controls')} onClick={()=>toggle(!open)}>
      {open?<X/>:<SlidersHorizontal/>}
    </button>
    <div className="bi-tools" id="bi-tools">
      {props.zoom??<span className="bi-sample">{t('Dane przykładowe','Sample data')}</span>}
      <ViewModes {...props} expand={value=>{
        props.expand(value)
        if(open){toggle(false);trigger.current?.focus({preventScroll:true})}
      }}/>
    </div>
  </div>
}

export function MapBrand({cue,pause}:{cue?:Example;pause?:()=>void}){
  const {t,en,still}=useDay()
  const label=still?t('Wznów animacje','Resume motion'):t('Wstrzymaj animacje','Pause motion')
  return <div className="bi-mesh nodrag nopan">
    <Sculpture cue={cue?cues[cue]:'orbit'} en={en} active={false} still={still}/>
    {pause&&<button className="ba-icon bi-pause" type="button" aria-label={label} title={label} onClick={pause}>
      {still?<Play aria-hidden/>:<Pause aria-hidden/>}
    </button>}
  </div>
}

// The same face is rendered in the initial HTML, the movable map and the
// persistent list beside a workflow. Only the two large views rotate.
type FaceProps={
  id:Example;scene:Scene;tech:boolean;active?:boolean;selected?:boolean;dock?:boolean;initial?:boolean;joined?:boolean
  enter:(key:Example)=>void; point?:(id?:Example)=>void
}
export const ModuleTile=memo(function ModuleTile({id,scene,tech,active,selected,dock,enter,point,initial,joined}:FaceProps){
  const {t,still,en}=useDay()
  const hint = selected&&joined?t('Powiększ na planszy','Zoom to workflow'):selected?t('Zobacz szczegóły','View details'):dock?t('Dodaj do planszy','Add to workspace'):''
  const value=scene.measure
  const hints:Record<Example,string>={
    cases:t('Termin jutro','Due tomorrow'),mailroom:t('3 działy','3 teams'),
    packing:t(value+' w 30 dni',value+' in 30 days'),bill:t(value+' do sprawdzenia','Check '+value),
    campaign:t(value+' po kosztach',value+' after costs'),stock:t('Różnica '+value,'Gap of '+value),
    quality:t('3 z 40 szt.','3 of 40 units'),quote:t('Po terminie','Overdue'),hiring:t('Dostęp do CV','CV access'),
    payments:t('Brakuje '+value,value+' short'),
  }
  const short = ({
    packing:t(value+' mniej',value+' less'),bill:t('Dopłata '+value,'Fee '+value),
    stock:t(value+' mniej',value+' less'),campaign:value,
  } as Partial<Record<Example,string>>)[id]??hints[id]
  const [angle,turn]=useState(0)
  const loaded=useRef(false)
  const drag=useRef<{x:number;y:number;rotated:boolean}|null>(null)
  function rotate(e:PointerEvent<HTMLAnchorElement>){
    if(dock||still||e.pointerType==='touch'||e.buttons>1)return
    if(drag.current&&Math.hypot(e.clientX-drag.current.x,e.clientY-drag.current.y)>6)drag.current.rotated=true
    if(!loaded.current&&!(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData){
      loaded.current=true
      for(const value of [-6,6,-12,12,-18,18,-24,24]){
        const preload=new Image()
        preload.src=asset(id,value)
      }
    }
    if(!loaded.current)return
    const rect=e.currentTarget.getBoundingClientRect()
    turn(Math.min(4,Math.max(-4,Math.round(((e.clientX-rect.x)/rect.width-.5)*8)))*6)
  }
  return <div className="fc-place" data-active={active} data-chosen={selected||undefined} data-id={id} style={{['--tone' as string]:accents[modules.indexOf(id)]}}>
    {!dock&&<span className="fc-grip" title={t('Przeciągnij kartę','Drag this card')} aria-hidden><GripHorizontal/></span>}
    <a className="nodrag nopan" data-testid={(dock?'module-':'station-')+id}
      href={'?'+(en?'workflow':'proces')+'='+id+(tech?'&view=engineering':'')+(initial?'#work-'+id:'#przestrzen')}
      aria-current={active?'step':undefined} title={hint||undefined} aria-label={[scene.title,hint,tech?scene.trace:scene.hook].filter(Boolean).join('. ')} draggable={false}
      onFocus={()=>point?.(id)} onBlur={()=>point?.()} onPointerEnter={e=>{if(e.pointerType!=='touch')point?.(id)}}
      onPointerDown={e=>{drag.current={x:e.clientX,y:e.clientY,rotated:false}}}
      onPointerCancel={()=>{drag.current=null;turn(0);point?.()}}
      onClick={event=>{
        if(event.detail&&drag.current?.rotated){event.preventDefault();drag.current=null;return}
        follow(()=>enter(id))(event)
      }} onPointerMove={rotate} onPointerLeave={()=>{turn(0);point?.()}}>
      <img className="fc-model" width="136" height="136" alt="" draggable={false} src={asset(id,still||dock?0:angle)}/>
      <span className="fc-dep">
        <strong>{id==='mailroom'&&dock?t('Skrzynka','Inbox'):id==='mailroom'&&!en?<><span>Wspólna skrzynka</span><span>Skrzynka</span></>:scene.title}</strong>
        {!dock&&(tech?<code>{scene.trace}</code>:<span>{scene.hook}</span>)}
        {!dock&&<small>{tech?keys[id]:short}</small>}
      </span>
      {(dock||selected)&&<span className="bj-indicator" aria-hidden>{selected?<Check/>:<Plus/>}</span>}
      {!dock&&<span className="fc-band">
        <span className="fc-services" aria-hidden>{scene.inputs.slice(0,4).map(([source],i)=><ServiceMark key={source+i} from={source}/>)}</span>
        <small>{tech?keys[id]:hints[id]}</small>
        <ArrowRight/>
      </span>}
    </a>
  </div>
})

// CSS sizes both the no-JavaScript version and the invisible measuring cells.
// Nodes keep those coordinates in the actual zoomable workspace.
export function MapLayout({children,brand}:{children?:(id:Example)=>ReactNode;brand?:ReactNode}){
  return <div className="bi-layout" aria-hidden={!children||undefined}>
    {modules.map(id=><div key={id} data-slot={id}>{children?.(id)}</div>)}
    <div data-slot="core">{brand}</div>
  </div>
}

export function Introduction(props:StartProps & ModeProps){
  const {en,t}=useDay(),stories=episodes(en)
  return <>
    <MapHeading {...props}/>
    <div className="bi-static">
      <MapLayout brand={<MapBrand pause={props.pause}/>}>{id=><ModuleTile initial id={id} scene={stories[id]} tech={props.tech} enter={props.activate}/>}</MapLayout>
    </div>
    <MapBar {...props}/>
    <noscript>
      {modules.map(id=>{
        const story=stories[id]
        return <article className="bi-guide" key={id} id={'work-'+id}>
          <div>
            <a href="#start">{t('Wszystkie procesy','All workflows')}</a>
            <h2>{story.title}</h2>
            <p>{story.hook} {story.lead}</p>
            <h3>{t('Źródła','Sources')}</h3>
            <p>{story.inputs.map(i=>i[1]).join(' · ')}</p>
            <h3>{t('Co robi B-AI','What B-AI does')}</h3>
            <p>{story.rule}</p>
            <h3>{t('Przykładowy wynik','Sample result')}</h3>
            <p><b>{story.measure}</b> · {story.note}</p>
            <p>{story.guard}</p>
            <a href={'mailto:kacper@bernecki.dev?subject='+encodeURIComponent('B-AI · '+story.title)}>{t('Omów wdrożenie','Discuss your project')}</a>
          </div>
        </article>
      })}
      <article id="contact" className="bi-guide">
        <div>
          <a href="#start">{t('Wszystkie procesy','All workflows')}</a>
          <h2>{t('Omów wdrożenie B-AI','Discuss your B-AI project')}</h2>
          <p>{t('Opisz zadanie, które chcesz przekazać, i narzędzia, z których korzysta Twój zespół.',
            'Tell us about the task you want to hand over and the tools your team uses.')}</p>
          <a href="mailto:kacper@bernecki.dev?subject=B-AI">kacper@bernecki.dev</a>
        </div>
      </article>
    </noscript>
  </>
}
