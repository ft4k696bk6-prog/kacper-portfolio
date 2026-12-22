import type { Selection } from '@/lib/bai/selection'
import type { Playback } from './Joined'
import {rowDetail} from '@/lib/bai/event'
import {createContext, memo, useContext, useId, useRef, type PointerEvent} from 'react'
import {Handle, Position, getBezierPath, type EdgeProps, type Node, type NodeProps} from '@xyflow/react'
import {
  ArrowDownWideNarrow,ArrowRight,BatteryFull,Check,ChevronRight,Clock3,CodeXml,FileCheck2,GripHorizontal,
  GripVertical,Inbox,Network,PackageCheck,Pause,RefreshCw,Rotate3d,ShieldCheck,
  Signal,SlidersHorizontal,SquareChartGantt,Truck,UserRound,UsersRound,Wifi,Wrench,X,
} from 'lucide-react'
import {caseId,queue,steps,cardStage,departments} from '@/components/bai-day/model'
import {useDay} from '@/components/bai-day/shared'
import type {Card} from '@/lib/bai/board'
import type {Scene,Example} from '@/lib/bai/factory'
import {Chart} from './Charts'
import {Sculpture} from './Light'
import {SourceBar} from './OriginFlow'
import {ServiceMark,hue} from './Brands'
import type {Session} from './session'

export type Piece=Node<{station?:Example;index?:number;cardId?:number;arrangement?:Arrangement;moved?:boolean;bridge?:boolean;frame?:string},'joint'|'station'|'centre'|'port'|'hub'|'team'|'client'|'plot'>
export type Inspect='access'|'hub'|'team'|'client'|'mark'|'process'|'machine'|number
export type Arrangement='row'|'stacked'|'compact'
type BoardContext={
  selection:Selection; remove:(id:Example)=>void; playback:Playback
  arrangement:Arrangement
  cue?:Example;point:(key?:Example)=>void;pause?:()=>void
  stories:Record<Example,Scene>;enter:(id:Example)=>void
  scene:Scene;example:Example;tech:boolean;prioritise:boolean;sort:()=>void
  inspect:(id:Inspect,station?:Example)=>void;jump:(station?:Example)=>void;open:Inspect|null;session:Session;today:number
  inline?:boolean;inspectStation?:Example
  rows:Partial<Record<Example,number>>;selectRow:(station:Example,row:number)=>void
  locate?:(station:Example)=>void; activeModule?:Example; overviewTarget?:boolean
  unpin:(id:number)=>void;edit:(card:Card)=>void;sources:(card:Card)=>void
}
export const Workspace = createContext<BoardContext|null>(null)
export function useExample(){
  const v=useContext(Workspace)
  if(!v)throw new Error('Missing canvas context')
  return v
}
const inlet=<Handle position={Position.Left} type="target" isConnectable={false}/>
const top=<Handle position={Position.Top} type="target" isConnectable={false}/>
const bottom=<Handle position={Position.Bottom} type="source" isConnectable={false}/>
const outlet=<Handle position={Position.Right} type="source" isConnectable={false}/>
function Grip({tall=false}:{tall?:boolean}){
  const {t}=useDay(),Icon=tall?GripVertical:GripHorizontal
  return <span className="fc-grip" title={t('Przeciągnij kartę','Drag this card')} aria-hidden><Icon/></span>
}
const Port=memo(function Port({data:{index=0}}:NodeProps<Piece>){
  const {scene,tech,open,inspect,arrangement}=useExample()
  const item=scene.inputs[index]
  if(!item)return null
  const [from,label,sub,ref]=item
  return <div className="fc-port fc-surface" style={{'--ink':hue(from)} as Record<string,string>} data-active={open===index}>
    <Grip tall/>
    <button className="nodrag" onClick={()=>inspect(index)} data-testid={'port-'+index} aria-haspopup="dialog">
      <ServiceMark from={from}/><span><b>{label}</b><small>{tech?ref:sub}</small></span><ChevronRight/>
    </button>{arrangement==='stacked'?bottom:outlet}
  </div>
})
const Hub=memo(function Hub(){
  const {t,en,still}=useDay(),{tech,inspect,scene,arrangement}=useExample()
  return <div className="fc-hub">
    {arrangement==='stacked'?top:inlet}<Grip/>
    <div className="fc-core nodrag nopan"><span/>
      <Sculpture active cue="orbit" still={still} en={en}/>
    </div>
    <button className="nodrag fc-core-caption" onClick={()=>inspect('hub')} aria-haspopup="dialog" data-testid="routing">
      <b>B-AI</b>
      <span><i/>{tech?'event.router':scene.route}</span>
      <small>{tech?<CodeXml/>:<Network/>}{tech?t('Zobacz regułę','Inspect rule'):t('Jak to działa?','How does it work?')}</small>
    </button>{arrangement==='stacked'?bottom:outlet}
  </div>
})
const statuses=[Inbox,Truck,Wrench,PackageCheck,Check]
function CaseTeam(){
  const {state,dispatch,t,copy}=useDay()
  const {prioritise,sort,tech,inspect}=useExample()
  const note=state.note
  const index=state.step,Stage=statuses[index],next=(index+1)%steps.length
  return <div className="fc-team fc-surface" data-testid="sample-team" data-stage={index}>
    <div className="fc-heading"><Grip/><span><UsersRound/>{tech?'case.queue':t('Zespół obsługi','Support team')}</span>
      <button className="nodrag" onClick={sort} data-testid="sort-queue" aria-pressed={prioritise}>
        <ArrowDownWideNarrow/>{tech?(prioritise?'due_at ↑':'last_at ↓'):prioritise?t('Termin','Deadline'):t('Ostatni wpis','Latest')}
      </button></div>
    <div className="fc-orders">
      {queue(prioritise).map((r,i)=>{
        const quiet=r.id===caseId
        return <button className="nodrag fc-item" data-first={!i} data-urgent={quiet} key={r.id} onClick={()=>inspect(quiet?'team':'mark')} aria-haspopup="dialog">
          <span className="fc-person">
            <span className="fc-avatar">{quiet?'ZK':'MN'}</span>
            <span><strong>{tech?r.id:quiet?'Zbigniew K.':'Marek N.'}</strong><small>{tech?(quiet?'order · Z-714':'verified · 2'):(r.id+' · '+copy(r.label))}</small></span>
          </span>
          <span className="fc-due"><span><Clock3/>{quiet?t('Jutro, 16:00','Tomorrow, 16:00'):t('Za 6 dni','In 6 days')}</span>
            {quiet&&note?<span>{tech?'part.'+note.part:t('Notatka 3D','3D note')}</span>:tech?<code>{quiet?'age = 13d':'5 + 3 + 2'}</code>:<span>{quiet?t('Bez ponagleń','No reminders'):t('10 wpisów','10 entries')}</span>}
          </span>
          {tech&&<span className="fc-mono">{quiet?'due_at = 08 Dec · 16:00':'5 mail · 3 fb · 2 manual'}</span>}
        </button>
      })}
    </div>
    <div className="fc-stage" aria-live="polite">
      <span><Stage/>{caseId} · {steps[index].time}</span>
      <strong>{tech?('case.'+['received','in_transit','estimated','ready','collected'][index]):copy(steps[index].label)}</strong>
    </div>
    <button className="nodrag fc-forward" onClick={()=>dispatch(next===0?{type:'reset'}:{type:'show',step:next})} data-testid="advance-case">
      {tech?(next?t('Odtwórz zdarzenie','Replay event'):t('Powtórz pokaz','Restart demo')):[t('Pokaż wysyłkę do serwisu','Show dispatch for service'),t('Sprawdź prognozę','Check the estimate'),t('Potwierdź gotowość','Confirm readiness'),t('Pokaż odbiór','Show collection'),t('Powtórz pokaz','Restart demo')][index]}
      {next?<ArrowRight/>:<RefreshCw/>}
    </button>
  </div>
}
export function Team(){
  const {t,copy,en}=useDay()
  const {tech,scene,example,inspect,jump,arrangement,rows,selectRow,inline}=useExample()
  const index=rows[example]??0
  const reason=rowDetail(example,index,en)
  if(arrangement==='compact')return <>{inlet}
    <div className="fc-brief fc-surface">
      <Grip/>
      <button className="nodrag" onClick={()=>inspect('team')} aria-haspopup="dialog">
        <b><UsersRound/>{copy(departments[scene.owner])}<ChevronRight/></b>
        {example==='cases'?<>
          <span>Zbigniew K. <strong>{t('Jutro, 16:00','Tomorrow, 16:00')}</strong></span>
          <span>Marek N. <strong>{t('Za 6 dni','In 6 days')}</strong></span>
        </>:scene.rows.map(([id,label,value])=><span key={id}><i>{tech?id:label}</i><strong>{value}</strong></span>)}
      </button>
    </div>{outlet}</>
  return <>
    {!inline&&(arrangement==='stacked'?top:inlet)}
    {example==='cases'?<CaseTeam/>:
    <div className="fc-team fc-surface fc-records">
      <div className="fc-heading"><Grip/><span><UsersRound/>{copy(departments[scene.owner])}</span>
        <button className="nodrag" onClick={()=>inspect('team')} aria-haspopup="dialog"><CodeXml/>{t('Reguła','Rule')}</button></div>
      <div className="fc-rows">
        {scene.rows.map(([id,label,value],i)=><button className="nodrag" key={i} onClick={()=>selectRow(example,i)} aria-pressed={i===index}>
          <span><i>{i===index?<Check/>:'0'+(i+1)}</i><small>{id}</small></span>
          <span>{label}</span><b>{value}</b>
        </button>)}
      </div>
      <p className="fc-detail" data-testid="row-reason" aria-live="polite">{tech?reason[1]:reason[0]}</p>
      <button className="nodrag fc-forward" data-testid="scene-action" onClick={()=>jump()}>{scene.action}<ArrowRight/></button>
    </div>}
    {!inline&&outlet}
  </>
}
function Appliance(){
  const {inspect}=useExample()
  const image=useRef<HTMLImageElement>(null)
  const {t,still,state:{note}}=useDay()
  function rotate(e:PointerEvent<HTMLDivElement>){
    if(!image.current||still)return
    const box=e.currentTarget.getBoundingClientRect()
    const frame=Math.min(9,Math.max(-9,Math.round((e.clientX-box.x)/box.width*18-9)))
    const path='/bai/studio/espresso-'+frame*6+'.webp'
    if(image.current.getAttribute('src')!==path)image.current.src=path
  }
  return <div className="fc-machine nodrag nopan" onPointerMove={rotate} onPointerLeave={()=>{if(image.current)image.current.src='/bai/studio/espresso-27.webp'}}>
    <span><b>B-AI</b>{t('Serwis','Service')}</span>
    <img alt={t('Ekspres do kawy','Coffee machine')} ref={image} draggable="false" width={164} height={138} src="/bai/studio/espresso-27.webp"/>
    <button type="button" className="srv-open nodrag nopan" data-testid="service-open" aria-haspopup="dialog"
      aria-label={t('Wskaż miejsce usterki na ekspresie','Point to the problem on the coffee machine')}
      onClick={()=>inspect('machine')}>
      <span>{note?<Check/>:<Rotate3d/>}3D</span>
    </button>
  </div>
}
function Pass(){
  const {t,copy,dispatch,state}=useDay()
  const {tech,inspect}=useExample()
  const i=cardStage(state),status=steps[i]
  return <div className="fc-client" data-testid="sample-pass" data-stage={i}>
    <div className="fc-device">
      <div className="fc-screen">
        <div className="fc-signal"><time>{steps[state.step].time}</time><Grip/><span><Signal/><Wifi/><BatteryFull/></span></div>
        <div className="fc-wallet"><UserRound aria-hidden/>{t('Klient','Customer')}<span>{tech?'pass_id · 24':'Zbigniew K.'}</span></div>
        <div className="fc-ticket">
          <Appliance/>
          <button className="fc-pass-body nodrag" onClick={()=>inspect('client')} data-testid="show-ticket" aria-haspopup="dialog">
            <small>{tech?'case_id':t('Bilet serwisowy','Service pass')} · {caseId}</small>
            <strong key={i}>{status?copy(status.label):t('Czekam na dane','Awaiting data')}</strong>
            <span className="fc-step-line" aria-hidden>{steps.map((s,k)=><i key={s.time} data-done={k<=i}/>)}</span>
            <span><Clock3/>{tech?'revision · '+(i+1):status?t('7 grudnia','7 December')+' · '+status.time:t('Brak aktualizacji','No update')}</span>
          </button>
        </div>
        <button className="fc-sync nodrag" onClick={()=>dispatch({type:state.delayed?'sync':'delay'})} data-testid="hold-pass" aria-pressed={state.delayed}>
          {state.delayed?<><RefreshCw/>{tech?'GET · latest':t('Odśwież kartę','Refresh pass')}</>:<><Pause/>{tech?'retry · simulate':t('Symuluj opóźnienie','Simulate delay')}</>}
        </button>
        <div className="fc-home-indicator"/>
      </div>
    </div>
  </div>
}
export function Client(){
  const {t,copy,state,en}=useDay()
  const {example,scene,tech,inspect,arrangement,inline,rows,playback}=useExample()
  if(arrangement==='compact'){
    const status=steps[cardStage(state)]
    const claim=example==='cases'
    return <>{inlet}
      <div className="fc-brief fc-effect fc-surface">
        <Grip/>
        <button className="nodrag" onClick={()=>inspect('client')} aria-haspopup="dialog">
          <b><FileCheck2/>{claim?t('Klient','Customer'):t('Wynik','Result')}<ChevronRight/></b>
          <strong>{scene.measure}</strong>
          <small>{claim?status?copy(status.label):t('Czekam na dane','Awaiting data'):scene.result}</small>
        </button>
      </div></>
  }
  if(inline&&example==='mailroom'){
    const i=rows.mailroom??2
    const [ref,,owner]=scene.rows[i]
    const destination=scene.inputs[i][5]?.destination
    const link=playback.steps.findIndex(s=>s.from==='mailroom'&&s.to===destination)
    const description=[
      t('Trzy przesyłki do rozliczenia','Three shipments to check'),
      t('Załącznik tylko dla kadr','Only HR can open the file'),
      t('Termin jutro o 16:00','Reply by 4 pm tomorrow'),
    ][i]
    return <div className="fc-receipt fc-surface" data-testid="inbox-result">
      <Grip/>
      <span><Inbox/>{owner}</span>
      <strong>{ref}</strong>
      <b>{description}</b>
      <p>{tech?rowDetail(example,i,en)[1]:scene.inputs[i][4]}</p>
      {link<0?<button className="nodrag" onClick={()=>inspect(i)}><ShieldCheck/>{t('Źródło','Source')}</button>:
        <button className="nodrag" data-testid="inbox-follow" onClick={()=>playback.send(link)}>
          <ArrowRight/>{t('Prześledź','Follow')}
        </button>}
    </div>
  }
  return <>{!inline&&inlet}
    {example==='cases'?<Pass/>:
      <div className="fc-receipt fc-surface">
        <Grip/>
        <span><FileCheck2/>{tech?t('Wynik reguły','Rule output'):t('Do decyzji','For review')}</span>
        <strong>{scene.measure}</strong>
        <b>{scene.result}</b>
        <p>{tech?scene.check:scene.note}</p>
        <button className="nodrag" onClick={()=>inspect('client')}><ShieldCheck/>{t('Co dalej?','What’s next?')}</button>
      </div>}
  </>
}
function Plot({data}:NodeProps<Piece>){
  const {en,t}=useDay(),{session,today,unpin,edit,sources}=useExample()
  const {days,cards}=session.board,card=cards.find(c=>c.id===data.cardId)
  if(!card)return null
  return <div className="fc-plot fc-surface">
    <div className="fc-plot-head"><Grip/><span><SquareChartGantt/>{t('Panel','Dashboard')} · {days} {t('dni','days')}</span>
    <button className="nodrag" aria-label={t('Edytuj wykres','Edit chart')} onClick={()=>edit(card)}><SlidersHorizontal/></button>
    <button className="nodrag" aria-label={t('Odepnij od planszy','Unpin from canvas')} onClick={()=>unpin(card.id)}><X/></button></div>
    <div className="ba-slot nodrag" data-size="medium" data-canvas-card={card.id}>
      <Chart key={[card.metric,card.style,card.part,days].join('-')} card={card} days={days} today={today} en={en} edit={()=>edit(card)}/>
      <SourceBar card={card} days={days} en={en} open={()=>sources(card)}/>
    </div>
  </div>
}

export const nodeTypes={port:Port,hub:Hub,team:Team,client:Client,plot:Plot}
const Thread=memo(function Thread({sourceX,sourceY,targetX,targetY,sourcePosition,targetPosition,data}:EdgeProps){
  const id='fc-wire'+useId().replace(/[^a-zA-Z0-9]/g,'')
  const [path]=getBezierPath({sourceX,sourceY,targetX,targetY,sourcePosition,targetPosition,curvature:.52})
  const colour=String(data?.color||'#b9abff')
  return <g className="fc-thread" style={{'--ink':colour,'--lag':(Number(data?.i||0)*-.77)+'s'} as Record<string,string>}>
    <defs>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={sourceX} x2={targetX} y1={sourceY} y2={targetY}>
        <stop stopColor={colour}/><stop offset="1" stopColor={String(data?.end||'#8a9bff')}/>
      </linearGradient>
    </defs>
    <path d={path} fill="none" stroke={'url(#'+id+')'} strokeWidth={8} strokeOpacity={.13} style={{filter:'blur(6px)'}}/>
    <path d={path} fill="none" stroke={'url(#'+id+')'} strokeOpacity={.84} strokeWidth={1.6}/>
    <path d={path} fill="none" stroke={colour} strokeWidth={2.75} strokeLinecap="round" pathLength={100} className="fc-shuttle"/>
    <path d={path} fill="none" stroke="#fefeff" strokeWidth={3.5} strokeLinecap="round" pathLength={100} className="fc-dash"/>
    <circle cx={sourceX} cy={sourceY} r={3.5} fill={colour}/><circle cx={targetX} cy={targetY} r={3} fill={String(data?.end||'#8a9bff')}/>
  </g>
})
export const edgeTypes={thread:Thread}
