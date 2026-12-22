import { memo, useState } from 'react'
import type { NodeProps } from '@xyflow/react'
import {
  ArrowLeft, ArrowRight, Check, ChevronRight, CircleDashed, TestTube2, Focus, GripHorizontal, LockKeyhole,
  Maximize2, Network, Play, X,
} from 'lucide-react'
import { useDay } from '@/components/bai-day/shared'
import type { Example } from '@/lib/bai/factory'
import { ServiceMark, hue } from './Brands'
import { Client, Team, Workspace, useExample, type Piece } from './StudioObjects'
import { tone } from './Joined'
import { Inspector } from './Simulation'
import './process.css'

// Each source is an interactive endpoint. The paths belong to this module,
// so moving the whole workflow never detaches a wire or its hit target.
function Inputs({line}:{line:boolean}){
  const {t}=useDay()
  const {scene,example,tech,inspect}=useExample()
  const [hot,set]=useState<number>()
  const total=scene.inputs.length
  const trigger=(start:()=>void)=><button className="bm-rule nodrag" data-testid={'rule-'+example}
    title={tech?t('Przetestuj zdarzenie','Test an event'):scene.route}
    aria-label={tech?t('Przetestuj zdarzenie','Test an event')+' · '+scene.title+' · '+scene.trace:scene.route}
    aria-haspopup="dialog" onClick={start}>
    <img className="bm-orbit" draggable={false} src="/bai/orbit.svg" width={26} height={26} alt="B-AI"/>
    {tech?<TestTube2/>:<Network/>}
    <span>{tech?scene.trace:scene.route}</span><ChevronRight/>
  </button>
  return <>
    <div className="bm-inlets" style={{[line?'gridTemplateRows':'gridTemplateColumns']:'repeat('+total+',minmax(0,1fr))'}} role="group"
      aria-label={t('Źródła danych','Data sources')+' · '+scene.title}>
      {scene.inputs.map(([source,name,description,field],i)=>{
        const sub=tech?field:description
        return <button key={i} className="bm-port nodrag" data-testid={'source-'+example+'-'+i}
          data-kind={source} style={{'--ink':hue(source)} as Record<string,string>}
          onPointerEnter={()=>set(i)} onPointerLeave={()=>set(undefined)}
          onFocus={()=>set(i)} onBlur={()=>set(undefined)}
          title={name+' · '+sub} aria-haspopup="dialog" onClick={()=>inspect(i)}>
          <ServiceMark from={source}/><b>{name}</b><small>{sub}</small>
        </button>
      })}
    </div>
    <svg className="bm-branches" viewBox={line?"0 0 48 540":"0 0 540 48"} preserveAspectRatio="none" aria-hidden>
      {scene.inputs.map(([source],i)=>{
        const x=540/total*(i+.5)
        const path=line?`M0 ${x} C33 ${x} 14 270 48 270`:`M${x} 0 C ${x} 33 270 14 270 48`
        return <g key={i} data-hot={hot===i} style={{'--ink':hue(source),'--delay':-i*.74+'s'} as Record<string,string>}>
          <path d={path}/><path d={path} pathLength={100}/><circle cx={line?1:x} cy={line?x:1} r="3"/>
        </g>
      })}
    </svg>
    {tech?<Inspector trigger={trigger}/>:trigger(()=>inspect('hub'))}
    {line?<span className="bm-outlet" aria-hidden><ArrowRight/></span>:<svg className="bm-output" viewBox="0 0 540 38" preserveAspectRatio="none" aria-hidden>
      <g><path d="M270 0 C270 24 159 14 159 38"/><path d="M270 0 C270 24 159 14 159 38" pathLength={100}/></g>
    </svg>}
  </>
}

function Stage({station}:{station:Example}){
  const {t}=useDay()
  const {playback,stories}=useExample()
  const {current,playing,done,steps,index,phase}=playback
  const send=current?.from===station,receive=current?.to===station
  const outbound=steps.findIndex(s=>s.from===station)
  const n=send?index:outbound>=0?outbound:steps.findIndex(s=>s.to===station)
  const hop=steps[n]
  if(!playing&&hop){
    const target=hop.to, start=hop.from
    const name=target===station?start:target
    const caption=name==='mailroom'?t('Skrzynka','Inbox'):name?stories[name].title:'B-AI'
    const title=t('Pokaż przekazanie','Play this hand-off')+' · '+(start?stories[start].title:'B-AI')+' → '+stories[target].title
    return <button className="bm-link-step bm-status nodrag" data-testid={'relay-'+station} aria-label={title} title={title}
      data-link={target===station?'in':'out'} data-current={send||receive}
      onClick={()=>playback.send(n)}>
      {hop.private?<LockKeyhole/>:target===station?<ArrowLeft/>:<Play/>}
      <span>{caption}</span>
    </button>
  }
  const complete=done||steps.slice(0,index).some(step=>step.to===station||step.from===station)
  if(complete&&(done||!send&&!receive))return <span className="bm-status" data-ready><Check/>{t('Gotowe','Done')}</span>
  if(send||receive)return <span className="bm-status" data-current data-running={playing}>
    <i/>{send?(playing&&phase>0?t('Wysłano','Sent'):t('Przekazuje','Sending')):
      (playing&&phase===2?t('Odebrano','Received'):t('Odbiera','Receiving'))}
  </span>
  return <span className="bm-status">
    {station==='hiring'?<LockKeyhole/>:<CircleDashed/>}{t('W kolejce','Waiting')}
  </span>
}

export const Joint=memo(function Joint({data:{station='cases'},width=574}:NodeProps<Piece>){
  const ctx=useExample()
  const {t}=useDay()
  const scene=ctx.stories[station]
  const {current,phase,playing}=ctx.playback
  const send=current?.from===station,receive=current?.to===station
  const zoom=t('Powiększ na planszy','Zoom to workflow')+' · '+scene.title
  const open=t('Otwórz osobno','Open separately')+' · '+scene.title
  const close=t('Usuń z planszy','Remove from workspace')+' · '+scene.title
  const mini=ctx.overviewTarget
  const drag=t('Przeciągnij cały proces','Drag the whole workflow')
  return <Workspace.Provider value={{...ctx,inline:true,scene,example:station,arrangement:'row',
    inspect:id=>ctx.inspect(id,station),jump:()=>ctx.jump(station)}}>
    <div className="bj-card bm-process" data-testid={'joint-'+station} data-slim={width<500} data-wide={width>680} data-line={width===916}
      data-role={send?'send':receive?'receive':'wait'} data-arrived={receive&&playing&&phase===2}
      data-case={station==='cases'} style={{'--tone':tone(station)} as Record<string,string>}>
      <div className="bm-head">
        <span className="bm-handle fc-grip" title={drag} aria-hidden><GripHorizontal/></span>
        <div className="bm-controls" inert={mini}>
          <button className="bm-name nodrag" data-testid={'zoom-'+station} onClick={()=>ctx.locate?.(station)} aria-label={zoom} title={zoom}>
            <img width={50} height={50} draggable={false} src={'/bai/work/'+station+'-0.webp'} alt=""/>
            <strong>{station==='mailroom'?<><span>{scene.title}</span><span>{t('Skrzynka','Inbox')}</span></>:scene.title}</strong>
          </button>
          <Stage station={station}/>
          <button type="button" className="bm-tool bm-zoom nodrag" data-testid={'inspect-'+station}
            onClick={()=>ctx.locate?.(station)} aria-label={zoom} title={zoom}><Focus/></button>
          <button type="button" className="bm-tool nodrag" data-testid={'detail-'+station}
            onClick={()=>ctx.enter(station)} aria-label={open} title={open}><Maximize2/></button>
          <button type="button" className="bm-tool bj-remove nodrag" data-testid={'remove-'+station}
            onClick={()=>ctx.remove(station)} aria-label={close} title={close}><X/></button>
        </div>
      </div>
      <div className="bm-controls" inert={mini}>
        <Inputs line={width===916}/>
        <div className="bm-work">
          <Team/>
          <span className="bm-deliver" aria-hidden><ArrowRight/></span>
          <Client/>
        </div>
      </div>
      {/* At overview scale a workflow is one zoom target for touch,
          keyboard and assistive technology. Keep the drag grip available. */}
      {mini&&<button type="button" className="bm-target nodrag" data-testid={'preview-'+station}
        aria-label={zoom} aria-description={scene.inputs.map(input=>input[1]).join(', ')+' · '+scene.route}
        onClick={e=>{
          const tile=e.currentTarget.parentElement
          ctx.locate?.(station)
          if(!e.detail)requestAnimationFrame(()=>{
            tile?.querySelector<HTMLButtonElement>('.bm-name')?.focus({preventScroll:true})
          })
        }}/>}
    </div>
  </Workspace.Provider>
})
