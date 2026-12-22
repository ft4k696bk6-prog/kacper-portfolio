import {useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState,type RefObject} from 'react'
import {ReactFlow,Background,BackgroundVariant,applyNodeChanges,type ReactFlowInstance,type Edge, type Viewport} from '@xyflow/react'
import '@xyflow/react/dist/base.css'
import {
  Activity,ArrowDown,ArrowRight,ArrowUp,Box,BriefcaseBusiness,ChartNoAxesCombined,Check,ChevronDown,ChevronLeft,
  ChevronRight,CodeXml,Copy,Expand,Focus,Grid2x2,Hand,History,Inbox,Layers3,LayoutDashboard,Maximize2,MessagesSquare,
  Minimize2,Minus,Map as MapIcon,MousePointer2,PanelTop,Plus,RotateCcw,Scan,ShieldCheck,SlidersHorizontal,Sparkles,Square,Undo2,
  UserRound,UsersRound,Workflow,X,
} from 'lucide-react'
import {useDay} from '@/components/bai-day/shared'
import {cardStage,departments,steps} from '@/components/bai-day/model'
import {baiEvent} from '@/lib/bai/analytics'
import {episodes,type Example,type Scene} from '@/lib/bai/factory'
import {titleOf,type Card} from '@/lib/bai/board'
import {choicesOf,proposalOf} from '@/lib/bai/guide'
import {checkContext} from '@/lib/bai/journey'
import {questionLimit} from '@/lib/bai/intent'
import {hue,ServiceMark} from './Brands'
import {overview,Station} from './Overview'
import {Workspace,useExample,nodeTypes,edgeTypes,type Piece,type Inspect} from './StudioObjects'
import {Inspector,Verify} from './Simulation'
import {Dialog} from './Dialog'
import {ServiceSheet,ServiceNote} from './ServiceSheet'
import {Editor} from './Dashboard'
import {OriginFlow} from './OriginFlow'
import type {FactoryProps} from './Factory'
import './canvas.css'

type Props=FactoryProps & {wide:boolean;expand:(on:boolean)=>void;tech:boolean;engineer:(on:boolean)=>void}
type Focus='all'|'sources'|'hub'|'team'|'client'|`plot-${number}`
type Flow=ReactFlowInstance<Piece,Edge>
const types={...nodeTypes,station:Station}
const targets=['sources','hub','team','client'] as const
const icons=[Inbox,Workflow,UsersRound,ChartNoAxesCombined]
const limit=(v:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,v))
const height=520
function object(id:string,type:Piece['type'],x:number,mid:number,w:number,h:number,text:string,data:Piece['data']={}):Piece{
  return {id,type,position:{x,y:mid-h/2},data,width:w,height:h,ariaLabel:text,dragHandle:'.fc-grip',ariaRole:'group'}
}
function pinWidth(card:Card){return card.size==='large'?640:card.size==='small'?338:428}
type Place={x:number;y:number}
function vacant(list:Piece[],p:Place,w:number){
  return !list.some(n=>p.x<n.position.x+n.width!+16&&p.x+w+16>n.position.x&&p.y<n.position.y+n.height!+16&&p.y+424>n.position.y)
}
function newPin(list:Piece[],card:Card,en:boolean,old?:Place){
  const w=pinWidth(card)
  let position=old
  for(let k=0;!position||!vacant(list,position,w);k++){
    position={x:k%3*680+8,y:586+Math.floor(k/3)*452}
  }
  return object('plot-'+card.id,'plot',position.x,position.y+204,w,408,titleOf(card,en),{cardId:card.id})
}
function readPins(key:string,base:Piece[],cards:Card[],en:boolean){
  const stack=base.slice()
  try{
    const cache:unknown=JSON.parse(sessionStorage.getItem(key)??'[]')
    if(Array.isArray(cache)&&cache.length<=cards.length)for(const item of cache){
      const card=cards.find(c=>c.id===item?.id)
      if(!card||stack.some(n=>n.data.cardId===card.id))continue
      const {x,y}=item
      if([x,y].every(v=>Number.isFinite(v)&&Math.abs(v)<12000))stack.push(newPin(stack,card,en,{x,y}))
    }
  }catch{ /* The board still works with storage disabled. */ }
  return stack
}
function layout(scene:Scene,en:boolean){
  const n=scene.inputs.length,gap=n>4?101:114
  return [
    ...scene.inputs.map((feed,index)=>object('source-'+index,'port',0,height/2+(index-(n-1)/2)*gap,236,78,feed[1],{index})),
    object('hub','hub',344,height/2,182,182,'B-AI'),
    object('team','team',643,height/2,358,446,en?'Team':'Zespół'),
    object('client','client',1103,height/2,246,!scene.rows.length?492:346,!scene.rows.length?(en?'Customer':'Klient'):scene.result)
  ]
}
function graph(scene:Scene):Edge[]{
  const thread=(source:string,target:string,i:number,color:string,end='#97afff'):Edge=>({
    source,target,id:source+'-'+target,type:'thread',selectable:false,focusable:false,data:{color,end,i}
  })
  return [...scene.inputs.map(([source],i)=>thread('source-'+i,'hub',i,hue(source))),
    thread('hub','team',.25,'#98c4ff','#c6a5ff'),thread('team','client',1.8,'#bca9ff','#71e6c6')]
}
function view(list:Piece[],width:number,height:number,focus:Focus,phone:boolean){
  let visible=list.filter(n=>focus==='all'||(focus==='sources'?n.type==='port':n.id===focus))
  if(!visible.length)visible=list
  if(!visible.length)return {x:0,y:0,zoom:1}
  const minX=Math.min(...visible.map(n=>n.position.x))
  const maxX=Math.max(...visible.map(n=>n.position.x+n.width!))
  const minY=Math.min(...visible.map(n=>n.position.y))-(focus==='hub'?45:0)
  const maxY=Math.max(...visible.map(n=>n.position.y+n.height!))+(focus==='hub'?108:0)
  const isMap=list[0]?.type==='station'
  const gap=phone?(isMap?18:24):Math.min(124,width*.075)
  const scale=limit(Math.min((width-gap)/(maxX-minX),(height-(phone?18:32))/(maxY-minY)),.075,focus==='all'?1.3:phone?1.14:1.55)
  return {x:(width-(minX+maxX)*scale)/2,y:(height-(minY+maxY)*scale)/2,zoom:scale}
}
function move(id:string,wide:boolean,expand:(state:boolean)=>void,fn:()=>void){
  if(wide)expand(false)
  requestAnimationFrame(()=>{
    const target=document.getElementById(id)
    const details=target?.closest('details')
    if(details)details.open=true
    fn()
  })
}
function micro(tip:string){
  return {title:tip,'aria-label':tip}
}
function Detail({close,ask}:{close:()=>void;ask:(text:string)=>void}){
  const {t,copy,state,en}=useDay(),{scene,example,open,tech,jump,inspect}=useExample()
  const note=state.note
  const source=typeof open==='number'?scene.inputs[open]:null
  const support=example==='cases',matched=support&&source?.[0]==='instagram'
  const title=source?.[1]||(open==='hub'?scene.route:open==='client'?scene.result:open==='mark'?'Marek N. · RMA-041':support?'Zbigniew K. · RMA-024':scene.title)
  const explanation=source?.[4]||(open==='mark'?t('5 maili, 3 wiadomości do strony na Facebooku i 2 wpisy dopisane przez pracownika. Termin odpowiedzi przypada za sześć dni, 13 grudnia.','5 emails, 3 Facebook messages and 2 notes entered by staff. A reply is due in six days, on 13 December.'):
    open==='team'&&support?t('Jutro o 16:00 mija termin odpowiedzi dla Zbigniewa. Pracownik ma już zgłoszenie, zamówienie Z-714 i historię kontaktu. Może sprawdzić szkic odpowiedzi i poprosić serwis o potwierdzenie.','Zbigniew needs a reply tomorrow by 16:00. Staff have the original claim, order Z-714 and conversation history. They can check the draft and ask the repair centre to confirm.'):
    open==='client'?scene.note:scene.lead)
  return <Dialog en={en} title={title} close={close} type="fc-sheet">
    <div className="fc-story">
      <div className="fc-story-type">{source?<ServiceMark from={source[0]}/>:<img width={42} height={42} src="/bai/orbit.svg" alt=""/>}
        <span>{copy(departments[scene.owner])} · {t('Przykład','Example')}</span></div>
      <p>{explanation}</p>
      {note&&open==='team'&&support&&<div className="srv-copy" data-testid="service-note">
        <ServiceNote tech={tech} note={note}/>
        <button type="button" className="srv-link" data-testid="service-edit" onClick={()=>inspect('machine')}>
          {t('Zmień notatkę na modelu','Edit note on the model')}<ChevronRight/>
        </button>
      </div>}
      {tech&&<code>{source?.[3]||scene.trace}</code>}
      <h3>{t('Co robi B-AI','What B-AI does')}</h3>
      <p>{scene.rule}</p>
      {tech&&<code>{support?'dedupe(channel, event_id) → verified_link → case_id → due_at':scene.check}</code>}
      <h3><ShieldCheck/>{t('Co sprawdza człowiek','Where a person checks')}</h3>
      <p>{scene.guard}</p>
      {support&&open==='client'&&<div className="fc-log">
        <span>{t('W rejestrze','On record')} <b>{copy(steps[state.step].label)}</b></span>
        <span>{t('Na karcie','On the pass')} <b>{steps[cardStage(state)]?copy(steps[cardStage(state)].label):t('Brak potwierdzenia','Not confirmed')}</b></span>
        {state.delayed&&<p>{t('Aktualizacja czeka na ponowienie. Karta zachowuje ostatni potwierdzony wpis.','An update is pending. The pass retains the last confirmed state.')}</p>}
      </div>}
      <div className="fc-story-actions">
        <button className="ba-light" onClick={()=>{if(matched)inspect('access');else{close();jump()}}}>{matched?t('Sprawdź dostęp','Check access'):scene.action}<ArrowRight/></button>
        <button className="ba-outline" onClick={()=>{close();ask(scene.ask)}}><MessagesSquare/>{t('Zapytaj B-AI','Ask B-AI')}</button>
      </div>
    </div>
  </Dialog>
}

export default function Studio({session,goPanel,goChat,canvasPanel,wide,expand,tech,engineer,target:request,standing}:Props){
  const {en,t,still,job,goToRole,assign}=useDay()
  const stories=useMemo(()=>episodes(en),[en])
  const [example,story]=useState<Example>('cases')
  const scene=stories[example]
  const [prioritise,sort]=useState(true)
  const [open,inspect]=useState<Inspect|null>(null)
  const [card,edit]=useState<Card|'add'|null>(null)
  const [origins,sources]=useState<Card|null>(null)
  const [list,listing]=useState(false)
  const [chat,talk]=useState(false)
  const [draft,type]=useState('')
  const [now]=useState(()=>Date.now())
  const [fine,setFine]=useState(typeof matchMedia==='function'&&matchMedia('(pointer: fine)').matches)
  const [size,measure]=useState({w:0,h:0})
  const [instance,setInstance]=useState<Flow>()
  const [scale,zoom]=useState(1)
  const [nodes,update]=useState<Piece[]>(()=>layout(scene,en))
  const edges=useMemo(()=>graph(scene),[scene])
  const [focus,show]=useState<Focus>('all')
  const area=useRef<HTMLDivElement>(null),message=useRef<HTMLInputElement>(null),tray=useRef<HTMLDivElement>(null)
  const pinTrigger=useRef<HTMLButtonElement>(null)
  const narrow=size.w<=760,phone=narrow||!fine
  const instant=still?0:340
  const [map,showMap]=useState(false)
  useEffect(()=>{if(open==='machine')baiEvent('bai_service_view')},[open])
  useEffect(()=>{if(map)baiEvent('bai_map_open')},[map])
  useEffect(()=>{if(tech)baiEvent('bai_technical_view')},[tech])
  const [stations,arrange]=useState(()=>overview(stories,narrow))
  useLayoutEffect(()=>{arrange(overview(stories,narrow))},[stories,narrow])
  const displayed=map?stations:nodes
  const fit=useCallback((target:Focus,ms=instant,using=nodes)=>{
    show(target)
    if(instance&&size.w&&size.h)void instance.setViewport(view(using,size.w,size.h,target,narrow),{duration:ms})
  },[instance,size,instant,nodes,narrow])
  useLayoutEffect(()=>{
    const node=area.current
    if(!node)return
    const resize=()=>{
      const w=node.clientWidth,h=node.clientHeight
      setFine(matchMedia('(pointer:fine)').matches)
      measure(current=>current.w===w&&current.h===h?current:{w,h})
    }
    const observer=new ResizeObserver(resize)
    observer.observe(node)
    resize()
    return ()=>observer.disconnect()
  },[])
  // A horizontal trackpad gesture can move freely across the workspace
  // without capturing vertical scrolling of the rest of the landing page.
  useEffect(()=>{
    const target=area.current
    if(!target||!instance||wide)return
    function pan(e:WheelEvent){
      if(!instance||e.ctrlKey||e.metaKey||!e.cancelable||e.defaultPrevented)return
      const x=e.deltaX|| (e.shiftKey?e.deltaY:0)
      if(!x||!e.shiftKey&&Math.abs(x)<=Math.abs(e.deltaY))return
      if(e.target instanceof Element&&e.target.closest('input,textarea,.nowheel,.fc-help'))return
      e.preventDefault()
      const v=instance.getViewport()
      void instance.setViewport({...v,x:v.x-x*(e.deltaMode===1?16:e.deltaMode===2?size.w:1)})
    }
    target.addEventListener('wheel',pan,{passive:false})
    return ()=>target.removeEventListener('wheel',pan)
  },[instance,wide,size.w])
  const lastSize=useRef('')
  useLayoutEffect(()=>{
    if(!instance||!size.w||!size.h)return
    if(map&&stations[0]?.data.mini!==narrow)return
    const name=map?'map':example,signature=size.w+'/'+size.h+'/'+name
    if(lastSize.current===signature)return
    const restart=!lastSize.current||lastSize.current.split('/')[2]!==name
    lastSize.current=signature
    if(map)fit('all',0,stations)
    else fit(restart?(narrow?'team':'all'):focus,0)
  },[size,example,narrow,fit,focus,instance,map,stations])
  const positions=useRef<Partial<Record<Example,Piece[]>>>({})
  const toggleMap=()=>{
    listing(false);talk(false);inspect(null);showMap(v=>!v)
  }
  const applyScene=(key:Example)=>{
    baiEvent('bai_workflow_open',key)
    showMap(false)
    if(key===example)return
    positions.current[example]=nodes.filter(n=>n.type!=='plot')
    update([...(positions.current[key]||layout(stories[key],en)),...nodes.filter(n=>n.type==='plot')])
    inspect(null);story(key)
  }
  const switchScene=(key:Example)=>{
    listing(false);talk(false)
    applyScene(key)
  }
  const jump=()=>{
    if(scene.href){
      const id=open!==null&&example==='cases'&&open==='client'?'karta':scene.href
      move(id,wide,expand,()=>{
        const section=document.getElementById(id)
        section?.scrollIntoView({block:'start',behavior:still?'instant':'smooth'})
        section?.focus({preventScroll:true})
      })
    }else move('dzialy',wide,expand,()=>goToRole(scene.owner))
  }
  const placePin=(entry:Card)=>{
    const placed=nodes
    showMap(false)
    const dest:Focus=`plot-${entry.id}`
    let stack=placed
    if(!placed.some(n=>n.id===dest)){
      baiEvent('bai_chart_pin',example)
      stack=[...placed,newPin(placed,entry,en)]
      update(stack)
    }
    requestAnimationFrame(()=>fit(dest,instant,stack))
  }
  const pin=(entry:Card)=>{
    listing(false);talk(false)
    placePin(entry)
  }
  const unpin=(id:number)=>{
    const remaining=nodes.filter(n=>n.id!=='plot-'+id)
    update(remaining);fit(narrow?'team':'all',instant,remaining)
  }
  // The desk and its cards change together. Never write the old team's
  // positions under the incoming key. No chat, titles or values are cached.
  const key='bernecki:bai:pins:1:'+job
  const [pinKey,bind]=useState('')
  useLayoutEffect(()=>{
    if(!session.ready||session.bound!==job)return
    if(pinKey!==key){
      const stack=readPins(key,nodes.filter(n=>n.type!=='plot'),session.board.cards,en)
      bind(key)
      edit(null);sources(null)
      if(nodes.length!==stack.length||stack.some(n=>n.type==='plot')||nodes.some(n=>n.type==='plot')){
        update(stack)
        fit(narrow?'team':'all',0,stack)
      }
      return
    }
    const placed=nodes.filter(n=>n.type!=='plot')
    const resized:Piece[]=[]
    for(const node of nodes){
      if(node.type!=='plot')continue
      const card=session.board.cards.find(c=>c.id===node.data.cardId)
      if(!card)continue
      if(pinWidth(card)!==node.width)resized.push(node)
      else{
        const ariaLabel=titleOf(card,en)
        placed.push(node.ariaLabel===ariaLabel?node:{...node,ariaLabel})
      }
    }
    for(const pin of resized){
      const card=session.board.cards.find(c=>c.id===pin.data.cardId)!
      placed.push(newPin(placed,card,en,pin.position))
    }
    if(placed.length!==nodes.length||placed.some((n,i)=>n!==nodes[i])){
      update(placed)
      if(focus.startsWith('plot-')&&!placed.some(n=>n.id===focus))fit(narrow?'team':'all',instant,placed)
      else if(resized.some(n=>n.id===focus))fit(focus,instant,placed)
      return
    }
    if(placed.some(n=>n.dragging))return
    const pins=placed.filter(n=>n.type==='plot').map(n=>({id:n.data.cardId,...n.position}))
    try{
      if(pins.length)sessionStorage.setItem(key,JSON.stringify(pins))
      else sessionStorage.removeItem(key)
    }catch{ /* Session storage is optional. */ }
  },[key,pinKey,session.ready,session.bound,session.board,job,nodes,en,fit,instant,narrow,focus])
  const here=useRef(false)
  const liveBoard=useRef(session.board)
  useLayoutEffect(()=>{liveBoard.current=session.board},[session.board])
  useEffect(()=>{
    canvasPanel.current=(id?:number)=>{
      if(!here.current)return false
      here.current=false
      const entry=liveBoard.current.cards.find(c=>c.id===id)
      if(entry)pin(entry)
      else listing(true)
      return true
    }
    return ()=>{canvasPanel.current=null}
  })
  useEffect(()=>{
    const clear=()=>{here.current=false}
    const isAway=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)clear()})
    if(area.current)isAway.observe(area.current)
    return ()=>isAway.disconnect()
  },[])
  const input=(q:string)=>{
    type(q)
    talk(true);listing(false)
    requestAnimationFrame(()=>message.current?.focus({preventScroll:true}))
  }
  const choose=(target:Focus)=>{listing(false);talk(false);fit(target,instant,displayed)}
  function reset(){
    if(map){
      const initial=overview(stories,narrow)
      arrange(initial);fit('all',instant,initial);return
    }
    const stack=layout(scene,en)
    for(const pin of nodes.filter(n=>n.type==='plot')){
      const entry=session.board.cards.find(c=>c.id===pin.data.cardId)
      if(entry)stack.push(newPin(stack,entry,en))
    }
    update(stack)
    fit(narrow?'team':'all',instant,stack)
  }
  useEffect(()=>{
    if(!list&&!chat)return
    function outside(e:Event){if(e.target instanceof Node&&!tray.current?.contains(e.target)){listing(false);talk(false)}}
    function back(e:KeyboardEvent){
      if(e.key==='Escape'&&!document.querySelector('dialog[open]')){
        e.preventDefault();e.stopPropagation()
        listing(false);talk(false)
        if(list)pinTrigger.current?.focus({preventScroll:true})
      }
    }
    document.addEventListener('keydown',back)
    document.addEventListener('pointerdown',outside)
    return ()=>{document.removeEventListener('keydown',back);document.removeEventListener('pointerdown',outside)}
  },[list,chat])
  const latest=session.current?.messages.at(-1)
  const last=latest?.role==='assistant'?latest:undefined
  const suggested=checkContext(last?.context)?.example
  const [drag,hand]=useState(false)
  const canPan=wide||!phone||drag
  const tool=(next:boolean)=>{expand(next);hand(false)}
  const stepsNames=[t('Źródła','Sources'),'B-AI',t('Zespół','Team'),example==='cases'?t('Klient','Customer'):t('Wynik','Result')]
  const [guide,help]=useState(false)
  const previousRequest=useRef<typeof request>(undefined)
  useEffect(()=>standing({workflow:map?'map':example,tech}),[standing,example,map,tech])
  // Close the previous tray when the command arrives. The reader can open
  // a new conversation before the lazy canvas has finished measuring.
  useLayoutEffect(()=>{
    if(!request)return
    talk(false);listing(false);here.current=false
  },[request])
  // A command may arrive before the lazy canvas or its measured nodes.
  // Wait for the selected scene, then apply the camera exactly once.
  useLayoutEffect(()=>{
    if(pinKey!==key||!request||request===previousRequest.current||!instance||!size.w||!size.h)return
    if(request.map){
      previousRequest.current=request
      if(map)fit('all',instant,stations)
      else showMap(true)
      return
    }
    if(map){showMap(false);return}
    if(request.example&&request.example!==example){applyScene(request.example);return}
    previousRequest.current=request
    const entry=session.board.cards.find(c=>c.id===request.card)
    if(entry){placePin(entry);return}
    if(request.appliance&&example==='cases'){
      fit(narrow?'client':'all',0)
      inspect('machine')
      return
    }
    fit(!request.focus||request.focus==='start'?(narrow?'team':'all'):request.focus)
  })
  const star=focus.startsWith('plot-')
  const [gridmode,grid]=useState(false)
  return <Workspace.Provider value={{stories,enter:switchScene,scene,example,tech,prioritise,sort:()=>sort(v=>!v),inspect,jump,open,session,today:now,unpin,edit,sources}}>
    <div className="fc-title fc-company">
      <div className="fc-picker">
        <div className="fc-select">
          <Layers3/><b>{map?t('Procesy','Processes'):scene.title}</b><ChevronDown/>
          <select aria-label={t('Wybierz proces','Choose a workflow')} value={map?'':example} data-testid="choose-workflow"
            onChange={e=>switchScene(e.target.value as Example)}>
            {map&&<option value="" disabled>{t('Wybierz proces','Choose a workflow')}</option>}
            {Object.entries(stories).map(([id,obj])=><option key={id} value={id}>{obj.title}</option>)}
          </select>
        </div>
        <div className="fc-cycle">
          {([-1,1]).map(delta=>{
            const keys=Object.keys(stories) as Example[],key=keys[(keys.indexOf(example)+keys.length+delta)%keys.length]
            const Icon=delta<0?ChevronLeft:ChevronRight
            return <button key={key} onClick={()=>switchScene(key)} {...micro(stories[key].title)}><Icon/></button>
          })}
        </div>
        <button className="fcmap" data-testid="company-map" aria-pressed={map} onClick={toggleMap}
          {...micro(map?t('Wróć do procesu','Back to workflow'):t('Mapa firmy','Company map'))}>
          {map?<ChevronLeft/>:<MapIcon/>}<span>{map?t('Wróć','Back'):t('Mapa','Map')}</span>{!map&&<i>{Object.keys(stories).length}</i>}
        </button>
      </div>
      <div className="fc-question">
        <h2>{map?tech?t('Prześledź zdarzenie','Trace an event'):t('Gdzie ucieka czas i marża?','Where do time and profit slip away?'):scene.hook}</h2>
        <div hidden={!tech||map}><Inspector/></div>
        {map?<p>{tech?t('Otwórz proces i sprawdź reguły na przykładowych danych.','Open a workflow to test its rules against sample data.'):
          t('Wybierz jedną z 10 sytuacji. Przykładowe dane.','Explore 10 business scenarios with sample data.')}</p>:
          !tech&&<p>{scene.lead}</p>}
      </div>
      <div className="fc-modes">
        <div role="group" aria-label={t('Perspektywa','Perspective')}>
          <button data-testid="canvas-business" aria-pressed={!tech} onClick={()=>engineer(false)}><BriefcaseBusiness/>{t('Biznes','Business')}</button>
          <button data-testid="canvas-engineering" aria-pressed={tech} onClick={()=>engineer(true)}><CodeXml/>Engineering</button>
        </div>
        <button data-testid="canvas-expand" {...micro(wide?t('Wróć do strony','Back to page'):t('Pełny ekran','Full screen'))} onClick={()=>tool(!wide)}>{wide?<Minimize2/>:<Maximize2/>}</button>
      </div>
    </div>
    <div className="fc-frame" ref={area} data-pan={canPan} data-grid={gridmode}>
      {size.w>0&&<ReactFlow<Piece,Edge> colorMode="dark" nodeTypes={types} edgeTypes={edgeTypes}
        nodes={displayed} edges={map?[]:edges} onNodesChange={changes=>(map?arrange:update)(old=>applyNodeChanges(changes,old))}
        defaultViewport={view(displayed,size.w,size.h,!map&&narrow?'team':'all',narrow)}
        onInit={flow=>{setInstance(flow);zoom(flow.getZoom())}} onMove={(_,v:Viewport)=>zoom(v.zoom)}
        onPaneClick={()=>{talk(false);listing(false)}} nodesConnectable={false} edgesReconnectable={false} deleteKeyCode={null}
        elementsSelectable nodesFocusable autoPanOnNodeFocus autoPanOnNodeDrag nodeDragThreshold={4}
        panOnDrag={canPan} zoomOnScroll={false} panOnScroll={wide} zoomActivationKeyCode={['Meta','Control']}
        zoomOnDoubleClick={canPan} zoomOnPinch={canPan} preventScrolling={wide} minZoom={.075} maxZoom={2.25}
        snapToGrid={gridmode} snapGrid={[16,16]} proOptions={{hideAttribution:true}}
        ariaLabelConfig={{
          'node.a11yDescription.default':t('Naciśnij Enter, żeby zaznaczyć obiekt. Strzałkami zmienisz położenie. Escape odznacza obiekt.',
            'Press Enter to select a card. Use the arrow keys to move it. Escape clears the selection.'),
          'node.a11yDescription.ariaLiveMessage':({x,y})=>t(`Nowe położenie obiektu. X ${x}, Y ${y}.`,`New card position. X ${x}, Y ${y}.`),
        }}
        aria-label={t('Przesuwaj obiekty uchwytem lub klawiszami strzałek.','Move objects with a grip or the arrow keys.')}>
          <Background variant={BackgroundVariant.Dots} gap={gridmode?16:21} size={gridmode?1.55:1} color={gridmode?'#484f70':'#343543'}/>
      </ReactFlow>}
      {guide&&<div className="fc-help">
        <button {...micro(t('Zamknij','Close'))} onClick={()=>help(false)}><X/></button>
        <b>{t('Swobodna plansza','Free canvas')}</b>
        <p>{t('Przeciągnij kartę za uchwyt z kropkami. Klawiaturą wybierz kartę klawiszem Enter i przesuń strzałkami.','Drag a card by its grip. With a keyboard, select a card with Enter and move it with the arrow keys.')}</p>
        <p>{t('Przeciągnij tło w dowolnym kierunku. Powiększaj z Ctrl lub ⌘ i rolką. Na telefonie włącz pełny ekran i rozsuń dwa palce.','Drag the background in any direction. Zoom with Ctrl or ⌘ and the wheel. On mobile, enter full screen and pinch to zoom.')}</p>
        <button onClick={()=>grid(v=>!v)} aria-pressed={gridmode}><Grid2x2/>{t('Przyciągaj do siatki','Snap to grid')}{gridmode&&<Check/>}</button>
      </div>}
    </div>
    <div className="fc-footer" ref={tray}>
      {map?<button className="fc-map-close" onClick={toggleMap}><ChevronLeft/>{scene.title}</button>:<div className="fc-targets" role="group" aria-label={t('Przejdź do elementu','Focus object')}>
        {targets.map((id,i)=>{const Icon=id==='client'&&example==='cases'?UserRound:icons[i];return <button key={id} onClick={()=>choose(id)} aria-pressed={focus===id} data-testid={'focus-'+id}>
          <Icon/>{stepsNames[i]}</button>})}
      </div>}
      <div className="fc-tools">
        <div className="fc-zoom">
          <button onClick={()=>instance?.zoomOut({duration:instant/2})} disabled={scale<=.076} data-testid="canvas-out" {...micro(t('Oddal','Zoom out'))}><Minus/></button>
          <button onClick={()=>choose('all')} {...micro(t('Pokaż całość','Fit all'))} data-testid="canvas-fit">{Math.round(scale*100)}%</button>
          <button onClick={()=>instance?.zoomIn({duration:instant/2})} disabled={scale>=2.249} {...micro(t('Przybliż','Zoom in'))} data-testid="canvas-in"><Plus/></button>
          <i/>
          <button onClick={()=>choose('all')} {...micro(t('Dopasuj do ekranu','Fit to screen'))}><Scan/></button>
          <button onClick={reset} data-testid="canvas-reset" {...micro(t('Przywróć położenie kart','Reset card positions'))}><RotateCcw/></button>
          {!wide&&phone&&<button aria-pressed={drag} onClick={()=>hand(v=>!v)} {...micro(t('Przesuwaj tło palcem','Drag background by touch'))}><Hand/></button>}
          <button className="fc-instructions" onClick={()=>help(v=>!v)} aria-expanded={guide} {...micro(t('Jak przesuwać obiekty','Moving objects'))}>?</button>
        </div>
        <div className="fc-chat-slot">
          {chat&&<div className="fc-mini" data-testid="mini-chat">
            <div className="fc-mini-top"><button onClick={()=>move('chat',wide,expand,goChat)}><MessagesSquare/>{t('Cała rozmowa','Full chat')}<ArrowUp/></button>
              <button onClick={()=>talk(false)} {...micro(t('Schowaj rozmowę','Hide chat'))}><X/></button></div>
            <div className="fc-last" role="status">{session.pending?t('Chwileczkę…','One moment…'):
              last?last.content.replaceAll('**',''):t('Zapytaj o ten proces albo opisz wykres, jaki chcesz dodać do panelu.','Ask about this workflow or describe a chart for your dashboard.')}</div>
            <div className="fc-prompts">
              {suggested&&<button data-testid="mini-example" onClick={()=>session.goCanvas({example:suggested})}><Workflow/>{stories[suggested].title}</button>}
              {proposalOf(last?.proposal)&&<button onClick={()=>move('chat',wide,expand,goChat)}>{t('Otwórz szkic','Open draft')}<ArrowUp/></button>}
              {choicesOf(last?.choices)?.slice(0,3).map(choice=><button key={choice} onClick={()=>{here.current=true;type('');void session.send(choice)}}>{choice}</button>)}
              <button onClick={()=>input(scene.ask)}>{scene.ask}</button>
              <button onClick={()=>input(t('Zmień wykres wiadomości na diagram Sankeya','Change messages to a Sankey chart'))}>{t('Pokaż przepływ wiadomości','Plot message flow')}</button>
            </div>
          </div>}
          <form data-local="true" className="fc-composer" onSubmit={e=>{
            e.preventDefault()
            if(!draft.trim()||session.pending||!session.ready)return
            here.current=true
            talk(true)
            void session.askFromPage(draft.trim())
            message.current?.blur()
            type('')
          }}>
            <button type="button" onClick={()=>move('chat',wide,expand,goChat)} {...micro(t('Wróć do pełnej rozmowy','Return to full conversation'))}>
              <img src="/bai/orbit.svg" width={34} height={34} alt="B-AI"/>
            </button>
            <input ref={message} type="text" maxLength={questionLimit} value={draft} data-testid="ask-canvas" autoComplete="off"
              aria-label={t('Napisz do B-AI na planszy','Ask B-AI on the canvas')} placeholder={t('Zapytaj o proces lub zmień wykres…','Ask about a process or edit a chart…')}
              onFocus={()=>{talk(true);listing(false)}} onClick={()=>talk(true)} onChange={e=>type(e.target.value)}/>
            {session.pending?<button type="button" aria-label={t('Zatrzymaj','Stop')} onClick={session.stop}><Square/></button>:
              <button type="submit" disabled={!draft.trim()||!session.ready} aria-label={t('Wyślij','Send')}><ArrowUp/></button>}
          </form>
        </div>
        <div className="fc-right">
          <div className="fc-add-slot">
            <button className="fc-plus" ref={pinTrigger} onClick={()=>{listing(v=>!v);talk(false)}} aria-expanded={list} data-testid="pin-menu">
              <Plus/><span>{t('Wykres','Chart')}</span></button>
            {list&&<div className="fc-pop">
              <div>{t('Przypnij z panelu','Pin from dashboard')}<button onClick={()=>listing(false)} {...micro(t('Zamknij','Close'))}><X/></button></div>
              {session.board.cards.map(c=>{
                const visible=nodes.some(n=>n.data.cardId===c.id)
                const Icon=visible?Focus:Plus
                return <button key={c.id} data-testid={'pin-'+c.id} onClick={()=>pin(c)}><Icon/>{titleOf(c,en)}</button>
              })}
              <button onClick={()=>{listing(false);move('chat',wide,expand,()=>{session.startGuide();goChat()})}} disabled={session.pending}><Sparkles/>{t('Stwórz z B-AI','Create with B-AI')}</button>
              <button disabled={!session.canUndo} onClick={()=>session.undo()}><Undo2/>{t('Cofnij zmianę','Undo edit')}</button>
            </div>}
          </div>
          <button className="fc-open-dash" data-testid="to-dashboard" onClick={()=>move('panel',wide,expand,goPanel)}>
            <LayoutDashboard/><span>{t('Panel','Dashboard')}</span><ArrowDown/>
          </button>
        </div>
      </div>
      <p className="fc-instruction">
        <button onClick={()=>help(v=>!v)} aria-expanded={guide}><Hand/>{wide?t('Przewijaj w dowolnym kierunku','Pan in any direction'):t('Przeciągnij tło lub uchwyt karty','Drag the background or a card grip')}</button>
        <span aria-hidden="true">·</span><button onClick={()=>map?toggleMap():star?choose('all'):jump()}>{map?scene.title:star?t('Wszystkie obiekty','All objects'):scene.action}<ChevronRight/></button>
      </p>
    </div>
    {open==='machine'?<ServiceSheet tech={tech} close={()=>inspect(null)}/>:open==='access'?<Verify close={()=>inspect(null)}/>:open!==null&&<Detail close={()=>inspect(null)} ask={input}/>}
    {card&&<Editor job={job} en={en} current={card} session={session} today={now} close={()=>edit(null)}/>}
    {origins&&<OriginFlow en={en} board={session.board} start={origins.id} close={()=>sources(null)}/>}
  </Workspace.Provider>
}