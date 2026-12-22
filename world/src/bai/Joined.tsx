import { memo, useEffect, useMemo, useState } from 'react'
import { ViewportPortal, type NodeProps } from '@xyflow/react'
import {
  ArrowRight, Check, ChevronLeft, ChevronRight, CircleCheck, GripHorizontal, LockKeyhole,
  Maximize2, Pause, Play, RotateCcw, X,
} from 'lucide-react'
import { useDay } from '@/components/bai-day/shared'
import { steps as claimSteps } from '@/components/bai-day/model'
import { baiEvent } from '@/lib/bai/analytics'
import type { Example, Scene } from '@/lib/bai/factory'
import { handoffs } from '@/lib/bai/handoffs'
import { modules } from '@/lib/bai/selection'
import { ServiceMark } from './Brands'
import { accents } from './Introduction'
import { useExample, type Piece } from './StudioObjects'
import './joined.css'

type Size = {w:number;h:number}
type Stories = Record<Example,Scene>
const tone=(key:Example)=>accents[modules.indexOf(key)]
const cap=(lo:number,v:number,hi:number)=>Math.max(lo,Math.min(v,hi))

// Same physical canvas as the company map. The nodes are measured in
// screen pixels at zoom 1, each with its own drag handle and focus target.
export function groupLayout({w,h}:Size,ids:Example[],stories:Stories):Piece[]{
  if(!w||!h||ids.length<2)return []
  const vertical=w<480||w<600&&h>w*.72||w<=830&&h>w*1.03
  const pad=cap(7,Math.min(w,h)*.029,27)
  const gap=cap(5,h*.023,19)
  const count=ids.length
  const rows=Math.ceil(count/2)
  const result:Piece[]=[]
  function card(key:Example,x:number,y:number,width:number,height:number){
    result.push({id:'group-'+key,type:'joint',data:{station:key},position:{x,y},width,height,
      dragHandle:'.fc-grip',ariaLabel:stories[key].title,ariaRole:'group'})
  }
  let cx=w/2,cy=h/2,size:number
  if(vertical){
    const paired=count>2
    const above=paired?Math.floor(rows/2):1
    const below=paired?rows-above:1
    const middle=cap(46,h*(count>6?.17:.225),171)
    const rh=Math.min(224,(h-2*pad-middle-gap*(above+below))/(above+below))
    const rw=Math.min(paired?(w-2*pad-gap)/2:w-2*pad,416)
    size=middle
    cy=(h+(above-below)*(rh+gap))/2
    ids.forEach((key,i)=>{
      const r=paired?Math.floor(i/2):i
      const top=r<above
      const last=paired&&i===count-1&&count%2===1
      const width=last?Math.min(rw*1.52,w-2*pad):rw
      const x=paired&&!last?cx+(i%2?gap/2:-rw-gap/2):cx-width/2
      const y=top?cy-size/2-(above-r)*(rh+gap):cy+size/2+gap+(r-above)*(rh+gap)
      card(key,x,y,width,rh)
    })
  }else if(count>6&&h<236&&w>=500){
    // On a landscape phone, give each area two columns and leave a
    // corridor for the signals. Never shrink ten rows into tap slivers.
    const n=Math.ceil(count/4)
    size=cap(50,w*.107,112)
    const rh=(h-2*pad-gap*(n-1))/n
    const rw=(w-2*pad-2*gap-size-40)/4
    ids.forEach((key,i)=>{
      const right=i%2===1, pair=Math.floor(i/2)%2
      const x=right?cx+size/2+20+pair*(rw+gap):cx-size/2-20-rw-pair*(rw+gap)
      card(key,x,pad+Math.floor(i/4)*(rh+gap),rw,rh)
    })
  }else{
    // Leave room for the workflow picker on desktop. A shorter second
    // column is centred on the same core instead of leaving a gap below it.
    cx=w*(w>900?.445:.475)
    const rh=Math.min(300,(h-2*pad-gap*(rows-1))/rows)
    size=Math.min(cap(84,w*.151,240),h*.7)
    const free=cap(36,w*.076,140)
    const rw=Math.min(cx-pad-free-size/2,407)
    const end=Math.min(w-pad-cx-size/2-free,438)
    ids.forEach((key,i)=>{
      const right=i%2===1
      const n=right?Math.floor(count/2):rows
      const width=right?end:rw
      const y=cy+(Math.floor(i/2)-(n-1)/2)*(rh+gap)-rh/2
      card(key,right?cx+size/2+free:cx-size/2-free-width,y,width,rh)
    })
  }
  result.push({id:'group-core',type:'centre',data:{},position:{x:cx-size/2,y:cy-size/2},width:size,height:size,
    ariaLabel:'B-AI',ariaRole:'group',focusable:false,draggable:false,selectable:false})
  return result
}

type Run={key:string;index:number;playing:boolean;done:boolean}
export function usePlayback(ids:Example[],en:boolean,active:boolean){
  const key=ids.join(',')
  const steps=useMemo(()=>handoffs(ids,en),[ids,en])
  const [run,setRun]=useState<Run>({key,index:0,playing:false,done:false})
  const {index,done}=run.key===key?run:{index:0,done:false}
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
    if(!active||run.key!==key)setRun(old=>old.key===key?{...old,playing:false}:{key,index:0,playing:false,done:false})
  },[active,key,run.key])
  useEffect(()=>{
    if(!playing||!current)return
    const timer=setTimeout(()=>{
      setPhase(0)
      if(index+1<steps.length)setRun({key,index:index+1,playing:true,done:false})
      else setRun({key,index,playing:false,done:true})
    },5200)
    return ()=>clearTimeout(timer)
  },[key,index,current,playing,steps.length])
  useEffect(()=>{
    const stop=()=>{if(document.hidden)setRun(old=>old.playing?{...old,playing:false}:old)}
    document.addEventListener('visibilitychange',stop)
    return ()=>document.removeEventListener('visibilitychange',stop)
  },[])
  const seek=(i:number)=>setRun({key,index:(i+steps.length)%steps.length,playing:false,done:false})
  const play=()=>{
    if(!playing)baiEvent('bai_group_play')
    setPhase(0)
    setRun({key,index:done?0:index,playing:!playing,done:false})
  }
  return {steps,current,index,done,playing,seek,play,phase:playing?phase:0}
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
  const {playback:{current,playing,done,index,steps},stories,tech}=useExample()
  const Title=chatOpen?'h2':'h1'
  if(!current)return null
  const name=(key:Example)=>!en&&key==='mailroom'?'Skrzynka':stories[key].title
  const left=current.from?name(current.from):'B-AI'
  return <div className="fc-question bj-transfer" data-testid="flow-step" data-from={current.from} data-to={current.to}
    data-playing={playing} data-step={index} data-end={done} aria-live="polite" aria-atomic="true">
    <Title>{done?<CircleCheck/>:current.private?<LockKeyhole/>:null}{left}<ArrowRight aria-label={t('do','to')}/>{name(current.to)}</Title>
    <p>{steps.map((step,n)=><span key={step.to} aria-hidden={index!==n}>
      {tech?<><code>{step.field}</code><span> · </span></>:null}{step.message}
    </span>)}</p>
    <div className="bj-track" aria-hidden>{steps.map(({to},n)=><i key={to} data-active={index===n} data-complete={n<index||done}/>)}</div>
  </div>
}

const summary:Record<Example,[string,string,string,string]>={
  cases:['Termin odpowiedzi','Reply due','Jutro, 16:00','Tomorrow, 4 pm'],
  mailroom:['Odbiorcy wiadomości','Message recipients','3 działy','3 teams'],
  packing:['Mniejszy karton dla 240 paczek','Smaller box for 240 parcels','w 30 dni','in 30 days'],
  bill:['Dopłata za P-319','Fee on P-319','do sprawdzenia','to review'],
  campaign:['Po zwrotach i kosztach','After returns and costs','dla K-02','for K-02'],
  stock:['Zakup 12 zamiast 20 sztuk','Buying 12 instead of 20','mniej','less'],
  quality:['Zgłoszenia z partii E7-B','Service reports for E7-B','3 z 40 sztuk','3 of 40 units'],
  quote:['Oferta Z-702','Quote Z-702','Po terminie','Overdue'],
  hiring:['Dostęp do CV','CV access','Tylko kadry','HR only'],
  payments:['Różnica w kasie','Till variance','do wyjaśnienia','to check'],
}
export const Joint=memo(function Joint({data:{station='cases'}}:NodeProps<Piece>){
  const {t,en,copy,state}=useDay()
  const {stories,playback,enter,remove,tech}=useExample()
  const scene=stories[station]
  const {current,playing,index,steps,done,phase}=playback
  const [pl,uk,total,amount]=summary[station]
  const cash=['packing','bill','campaign','stock','payments'].includes(station)
  const sender=current?.from===station,recipient=current?.to===station
  const completed=done||steps.slice(0,index).some(step=>step.to===station||step.from===station)
  const title=station==='mailroom'&&!en?'Skrzynka':scene.title
  const open=t('Zobacz szczegóły','View details')+' · '+title
  const close=t('Usuń z planszy','Remove from workspace')+' · '+title
  const ref:Record<Example,string>={
    cases:'RMA-024',mailroom:'FV-78',packing:'46 cm',bill:'P-319',campaign:'K-02',stock:t('12 szt.','12 units'),
    quality:'E7-B',quote:'Z-702',hiring:'HR-03',payments:'POS'
  }
  const short:Partial<Record<Example,string>>={
    packing:t('mniej','less'),bill:t('dopłaty','extra'),stock:t('mniej','less'),payments:t('brakuje','short'),
  }
  const small=station==='cases'&&state.step?copy(claimSteps[state.step].label):t(pl,uk)
  return <div className="bj-card" data-testid={'joint-'+station} style={{'--tone':tone(station)} as Record<string,string>}
    data-role={sender?'send':recipient?'receive':'wait'} data-playing={playing} data-complete={completed}
    data-arrived={recipient&&playing&&phase===2}>
    <span className="fc-grip" title={t('Przeciągnij kartę','Drag this card')} aria-hidden><GripHorizontal/></span>
    <button type="button" className="bj-remove nodrag nopan" data-testid={'remove-'+station} onClick={()=>remove(station)} aria-label={close} title={close}><X/></button>
    <button type="button" className="bj-main nodrag nopan" data-testid={'detail-'+station} onClick={()=>enter(station)} title={open} aria-label={open}>
      <span className="bj-name">
        <img alt="" width="68" height="68" draggable={false} src={'/bai/work/'+station+'-0.webp'}/>
        <strong>{title}</strong>
      </span>
      <span className="bj-action">{tech?scene.trace:scene.route}</span>
      <span className="bj-figure"><span>{small}</span>
        <b>{cash?scene.measure:t(total,amount)}{cash&&<><small>{t(total,amount)}</small><small>{short[station]}</small></>}</b>
      </span>
      <span className="bj-bottom">
        <span className="fc-services" aria-hidden>{scene.inputs.slice(0,4).map(([source],i)=><ServiceMark key={source+i} from={source}/>)}</span>
        <span className="bj-status">{completed?<Check/>:station==='hiring'?<LockKeyhole/>:null}
          {completed&&done?t('Gotowe','Done'):sender?
            (playing&&phase>0?t('Wysłano','Sent'):t('Przekazuje','Sending')):recipient?
              (playing&&phase===2?t('Odebrano','Received'):t('Odbiera','Receiving')):completed?t('Gotowe','Done'):ref[station]}</span>
        <Maximize2/>
      </span>
    </button>
  </div>
})

export function Signals({nodes}:{nodes:Piece[]}){
  const {playback:{current,playing,done}}=useExample()
  const hub=nodes.find(node=>node.type==='centre')
  if(!hub||!current)return null
  const x=hub.position.x+hub.width!/2, y=hub.position.y+hub.height!/2
  return <ViewportPortal>
    <svg aria-hidden className="bi-wires bj-signals" data-playing={playing} data-done={done}>
      {nodes.map(({id,data,position,width=0,height=0})=>{
        if(!data.station)return null
        const send=current.from===data.station,receive=current.to===data.station
        const a=position.x+width/2,b=position.y+height/2
        const vertical=Math.abs(y-b)-height/2>Math.abs(x-a)-width/2
        const f=vertical?`${a} ${(b+y)/2}`:`${(a+x)/2} ${b}`
        const s=vertical?`${x} ${(b+y)/2}`:`${(a+x)/2} ${y}`
        const line=send?`M${a} ${b} C${f}, ${s}, ${x} ${y}`:`M${x} ${y} C${s}, ${f}, ${a} ${b}`
        return <g key={id} style={{'--tone':tone(data.station)} as Record<string,string>}
          data-lit={send||receive} data-incoming={receive&&!!current.from}>
          <path d={line}/><path d={line} pathLength="100"/><path d={line} pathLength="100"/>
        </g>
      })}
    </svg>
  </ViewportPortal>
}
