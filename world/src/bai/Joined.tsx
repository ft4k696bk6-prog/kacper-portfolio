import { useEffect, useMemo, useState } from 'react'
import { ViewportPortal } from '@xyflow/react'
import {
  ArrowRight, ChevronLeft, ChevronRight, CircleCheck, LockKeyhole,
  Pause, Play, RotateCcw,
} from 'lucide-react'
import { useDay } from '@/components/bai-day/shared'
import { baiEvent } from '@/lib/bai/analytics'
import type { Example, Scene } from '@/lib/bai/factory'
import { handoffs } from '@/lib/bai/handoffs'
import { modules } from '@/lib/bai/selection'
import { accents } from './Introduction'
import { useExample, type Piece } from './StudioObjects'
import './joined.css'

type Size = {w:number;h:number}
type Stories = Record<Example,Scene>
export const tone=(key:Example)=>accents[modules.indexOf(key)]
// The workspace grows with each process. World coordinates stay
// independent of zoom, so a chart and an entire process can be dragged
// together and inspected at any scale.
function routeHeight(width:number){return width===444?173:width===916?143:205}
export function groupLayout({w,h}:Size,ids:Example[],stories:Stories,overview=false):Piece[]{
  if(!w||!h||ids.length<2)return []
  const count=ids.length
  const frame=w+'/'+h+'/'+Number(overview)
  if(overview&&count===2){
    // Use the full portrait area when fitting two workflows together.
    // Zooming in restores the touch-sized controls and port descriptions.
    const width=940,height=595,gap=176
    const board:Piece[]=ids.map((station,i)=>({
      id:'group-'+station,type:'joint',data:{station,index:i},width,height,
      position:{x:0,y:i*(height+gap)},dragHandle:'.bm-handle',
      ariaLabel:stories[station].title,ariaRole:'group',
    }))
    board.push({id:'group-core',type:'centre',data:{bridge:true,frame},
      width:148,height:148,position:{x:width/2-74,y:height+gap/2-74},
      ariaLabel:'B-AI',ariaRole:'group',focusable:false,draggable:false,selectable:false})
    return board
  }
  if(h<287&&w>510){
    // A rotated phone has space for a single horizontal flow. When
    // fitted, keep all the workflows on the two sides of the common hub.
    const columns=count<=4?2:4
    const width=916,height=242,gap=165
    const board:Piece[]=ids.map((station,i)=>({
      id:'group-'+station,type:'joint',data:{station,index:i},width,height,
      position:{x:(width+gap)*(i%columns),y:Math.floor(i/columns)*(height+68)},
      dragHandle:'.bm-handle',ariaLabel:stories[station].title,ariaRole:'group',
    }))
    board.push({id:'group-core',type:'centre',data:{frame},
      width:122,height:122,position:{x:(width+gap)*columns/2-gap/2-61,y:(Math.ceil(count/columns)-1)*155+82},
      ariaLabel:'B-AI',ariaRole:'group',focusable:false,draggable:false,selectable:false})
    return board
  }
  const portrait=overview||w/h<1.38
  const columns=portrait||count===2||count===4?2:count<7?3:4
  const slim=w<570&&!overview
  const width=overview?(count>=5?742:574):slim?444:columns===2&&count===4&&!portrait?810:columns===3&&count>3?742:574
  const height=slim?541:595
  // Leave a real route for the connector in the gaps. A half-filled
  // final row can use its spare space for the common B-AI node.
  const pad=overview?166:columns===2?(slim?108:count===2?183:247):columns===4?192:80
  const space=columns===2?pad:68
  const leading=columns===3&&count===3, middle=columns===3&&count===6
  const top=leading?158:0, stride=height+(middle?226:68)
  const span=width*columns+space*(columns-1)+(columns===4?pad-space:0)
  const board:Piece[]=ids.map((station,i)=>{
    const col=i%columns,row=Math.floor(i/columns)
    const last=count===5&&i>=3&&columns===3
    const x=overview&&count%2&&i===count-1?(span-width)/2:last?col*(span-width):col*(width+space)+(columns===4&&col>=2?pad-space:0)
    return {
      id:'group-'+station,type:'joint',data:{station,index:i},width,height,
      position:{x,y:top+row*stride},dragHandle:'.bm-handle',
      ariaLabel:stories[station].title,ariaRole:'group',
    }
  })
  const size=leading?140:middle?187:columns===3?264:pad-40
  const y=leading?size/2:middle?height+113:columns===3?stride+routeHeight(width)+24:
    routeHeight(width)+(Math.ceil(count/columns)-1)*stride/2
  board.push({id:'group-core',type:'centre',data:{bridge:leading||middle,frame},
    position:{x:(span-size)/2,y:y-size/2},width:size,height:size,
    ariaLabel:'B-AI',ariaRole:'group',focusable:false,draggable:false,selectable:false})
  return board
}

// Trace a signal along the free edge of its own tile. In a three-column
// layout it turns at the aisle, instead of passing through another queue.
function signalPath(node:Piece,hub:Piece,send:boolean){
  const {width=0,height=0,position}=node
  const a=position.x+(width===916?284:width/2),b=position.y+routeHeight(width)
  const x=hub.position.x+hub.width!/2,y=hub.position.y+hub.height!/2
  const dir=x>a?1:-1, distance=Math.abs(a-x)
  const bend=distance<=width/2+15
  const reach=distance>width*1.35&&Math.abs(y-b)<height/2
  const odd=hub.data.bridge||hub.width===264
  if((odd&&!node.data.moved&&(hub.data.bridge||Math.abs(y-b)>height/2))||bend||reach){
    const seam=reach?position.y-34:y<b?position.y-34:position.y+height+34
    const along=width===940?(b<y?-1:1):dir
    const side=position.x+width/2+along*(width/2+(bend?18:43))
    const xs=reach?x-28*dir:x,ys=hub.data.bridge?y:seam
    const points=[[a,b],[side,b],[side,ys],[xs,ys],[xs,y],[x,y]]
    const path=(send?points:points.reverse()).filter(([px,py],i,v)=>!i||px!==v[i-1][0]||py!==v[i-1][1])
    return path.map(([px,py],i)=>{
      if(!i)return 'M'+px+' '+py
      if(i===path.length-1)return 'L'+px+' '+py
      const towards=([u,v]:number[])=>{
        const k=Math.min(.48,32/Math.hypot(u-px,v-py))
        return (px+(u-px)*k)+' '+(py+(v-py)*k)
      }
      return 'L'+towards(path[i-1])+' Q'+px+' '+py+' '+towards(path[i+1])
    }).join(' ')
  }
  const f=`${a+(x-a)*.92} ${b}`
  const s=`${x} ${y+(b-y)*.68}`
  return send?`M${a} ${b} C${f}, ${s}, ${x} ${y}`:`M${x} ${y} C${s}, ${f}, ${a} ${b}`
}

type Run={key:string;index:number;playing:boolean;done:boolean;preview?:boolean;once?:boolean}
function stepFor(steps:ReturnType<typeof handoffs>,station?:Example){
  if(!station)return 0
  const destination=steps.findIndex(s=>s.to===station)
  return destination>=0?destination:Math.max(0,steps.findIndex(s=>s.from===station))
}
// A hand-off arrives on a specific record. Let the visitor inspect a
// different row on any tile without changing the others.
export function linkedRow(id:Example,current?:ReturnType<typeof handoffs>[number]){
  if(id==='mailroom')return current?.to==='hiring'?1:current?.from==='mailroom'&&current.to==='bill'?0:2
  if(id==='hiring')return 1
  if(id==='cases'||id==='payments')return 0
  return 1
}

export function usePlayback(ids:Example[],en:boolean,active:boolean,added?:Example){
  const key=ids.join(',')
  const steps=useMemo(()=>handoffs(ids,en),[ids,en])
  const [run,setRun]=useState<Run>({key,index:0,playing:false,done:false})
  const first=stepFor(steps,added)
  const {index,done}=run.key===key?run:{index:first,done:false}
  const playing=run.key===key&&active&&run.playing
  const current=steps[index]
  const [phase,setPhase]=useState(0)
  useEffect(()=>{
    if(!playing)return
    const inspect=setTimeout(()=>setPhase(1),1560)
    const receive=setTimeout(()=>setPhase(2),3180)
    return ()=>{clearTimeout(inspect);clearTimeout(receive)}
  },[key,index,playing])
  useEffect(()=>{
    if(!active||run.key!==key)setRun(old=>old.key===key?{...old,playing:false}:{key,index:first,playing:false,done:false,preview:true})
  },[active,key,run.key,first])
  useEffect(()=>{
    if(!playing||!current)return
    const timer=setTimeout(()=>{
      setPhase(0)
      if(run.once)setRun({key,index,playing:false,done:false,preview:true})
      else if(index+1<steps.length)setRun({key,index:index+1,playing:true,done:false})
      else setRun({key,index,playing:false,done:true})
    },5200)
    return ()=>clearTimeout(timer)
  },[key,index,current,playing,steps.length,run.once])
  useEffect(()=>{
    const stop=()=>{if(document.hidden)setRun(old=>old.playing?{...old,playing:false}:old)}
    document.addEventListener('visibilitychange',stop)
    return ()=>document.removeEventListener('visibilitychange',stop)
  },[])
  const pause=()=>setRun(old=>old.playing?{...old,playing:false}:old)
  const seek=(i:number)=>setRun({key,index:(i+steps.length)%steps.length,playing:false,done:false})
  const play=()=>{
    if(!playing)baiEvent('bai_group_play')
    setPhase(0)
    setRun({key,index:done||run.preview?0:index,playing:!playing,done:false})
  }
  const send=(n:number)=>{
    if(!steps[n])return
    baiEvent('bai_group_play')
    setPhase(0)
    setRun({key,index:n,playing:true,done:false,once:true})
  }
  const showStep=(station:Example)=>{
    if(!current||current.from===station||current.to===station)pause()
    else seek(stepFor(steps,station))
  }
  return {steps,current,index,done,playing,seek,play,pause,send,showStep,phase:playing?phase:0}
}
export type Playback=ReturnType<typeof usePlayback>

export function Controls(){
  const {t}=useDay(),{playback:{index,steps,playing,seek,play,done}}=useExample()
  const back=t('Poprzedni krok','Previous step'),next=t('Następny krok','Next step')
  const label=playing?t('Wstrzymaj','Pause'):done?t('Powtórz','Replay'):t('Odtwórz','Play')
  const Icon=playing?Pause:done?RotateCcw:Play
  return <div className="bj-player">
    {steps.length>1&&<button data-testid="flow-back" onClick={()=>seek(index-1)} title={back} aria-label={back}><ChevronLeft/></button>}
    <button data-testid="flow-play" className="bj-play" onClick={play} aria-pressed={playing} aria-label={label}>
      <Icon/><span>{label}</span>{steps.length>1&&<small>{index+1}/{steps.length}</small>}
    </button>
    {steps.length>1&&<button data-testid="flow-next" onClick={()=>seek(index+1)} title={next} aria-label={next}><ChevronRight/></button>}
  </div>
}

export function Transfer({chatOpen}:{chatOpen:boolean}){
  const {t,en}=useDay()
  const {playback:{current,playing,done,index,steps,seek},stories,tech,locate,activeModule}=useExample()
  const Title=chatOpen?'h2':'h1'
  if(!current)return null
  const name=(key:Example)=>!en&&key==='mailroom'?'Skrzynka':stories[key].title
  const endpoint=(id:Example|undefined,side:string)=>id?<button type="button" className="bm-link"
    data-testid={'flow-'+side} data-target={activeModule===id} style={{'--tone':tone(id)} as Record<string,string>}
    title={t('Przybliż','Zoom to')+' · '+name(id)} onClick={()=>locate?.(id)}>
    <img alt="" width={32} height={32} src={'/bai/work/'+id+'-0.webp'} draggable={false}/>{name(id)}
  </button>:'B-AI'
  return <div className="fc-question bj-transfer" data-testid="flow-step" data-from={current.from} data-to={current.to}
    data-playing={playing} data-step={index} data-end={done} aria-live="polite" aria-atomic="true">
    <Title>{done?<CircleCheck/>:current.private?<LockKeyhole/>:null}{endpoint(current.from,'from')}<ArrowRight aria-label={t('do','to')}/>{endpoint(current.to,'to')}</Title>
    <p>{steps.map((step,n)=><span key={step.to} aria-hidden={index!==n}>
      {tech?<><code>{step.field}</code><span> · </span></>:null}{step.message}
    </span>)}</p>
    <div className="bj-track" role="group" aria-label={t('Kroki procesu','Workflow steps')}>{steps.map(({from,to},n)=>{
      const label=(n+1)+'. '+(from?name(from):'B-AI')+' → '+name(to)
      return <button key={to} data-testid={'flow-step-'+n} aria-label={label} title={label} aria-current={index===n?'step':undefined}
        onClick={()=>seek(n)}><i data-active={index===n} data-complete={n<index||done}/></button>
    })}</div>
  </div>
}

export function Signals({nodes}:{nodes:Piece[]}){
  const {playback:{current,playing,done}}=useExample()
  const hub=nodes.find(node=>node.type==='centre')
  if(!hub||!current)return null
  return <ViewportPortal>
    <svg aria-hidden className="bi-wires bj-signals" data-playing={playing} data-done={done}>
      {nodes.map(node=>{
        const {id,data}=node
        if(!data.station)return null
        const send=current.from===data.station,receive=current.to===data.station
        const line=signalPath(node,hub,send)
        return <g key={id} style={{'--tone':tone(data.station)} as Record<string,string>}
          data-lit={send||receive} data-incoming={receive&&!!current.from}>
          <path d={line}/><path d={line} pathLength="100"/><path d={line} pathLength="100"/>
        </g>
      })}
    </svg>
  </ViewportPortal>
}
