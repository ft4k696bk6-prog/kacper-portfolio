import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {ChevronLeft,ChevronRight,RotateCcw} from 'lucide-react'
import type {View} from './product-view'
import {locations,machine,projectPoint,type LocationKey} from '@/lib/bai/appliance'
import {useDay} from '@/components/bai-day/shared'

const wrap=(angle:number)=>((angle+180)%360+360)%360-180
const clamp=(v:number,limit:number)=>Math.max(-limit,Math.min(v,limit))
const label=(s:string)=>({'aria-label':s,title:s})
const start={yaw:18,tilt:15}

type Props={part:LocationKey|null;select:(part:LocationKey)=>void;reset:number}
export function ProductView({part,select,reset}:Props){
  const {t,en}=useDay()
  const viewport=useRef<HTMLDivElement>(null)
  const target=useRef<HTMLCanvasElement>(null)
  const view=useRef<View|null>(null)
  const drag=useRef<{id:number;x:number;y:number;yaw:number;tilt:number}|null>(null)
  const [size,measure]=useState({width:0,height:0})
  const [mode,setMode]=useState<'loading'|'model'|'images'>('loading')
  const [camera,aim]=useState(start)
  const model=mode==='model'
  const angle=model?camera.yaw:Math.round(clamp(camera.yaw,54)/6)*6
  const tilt=model?camera.tilt:17.64
  const [locked,grip]=useState(false)
  const status=model?t('Pełny obrót','Full rotation'):mode==='loading'?t('Wczytuję model','Loading model'):t('Ujęcia modelu','Product views')
  const {width,height}=size

  useEffect(()=>{
    const box=viewport.current!
    const observer=new ResizeObserver(([e])=>{
      const {width,height}=e.contentRect
      measure({width:Math.round(width),height:Math.round(height)})
    })
    observer.observe(box)
    return ()=>observer.disconnect()
  },[])
  useEffect(()=>{
    const canvas=target.current!
    const controller=new AbortController()
    const {signal}=controller
    const fallback=()=>{
      if(signal.aborted)return
      view.current?.dispose()
      view.current=null
      setMode('images')
      controller.abort()
    }
    canvas.addEventListener('webglcontextlost',fallback)
    async function prepare(){
      const saved=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData
      if(saved)return fallback()
      const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
      if(!gl)return fallback()
      const [asset,{makeView}]=await Promise.all([fetch('/bai/studio/espresso.glb',{signal}),import('./product-view')])
      if(signal.aborted)return
      if(!asset.ok)return fallback()
      const bytes=await asset.arrayBuffer()
      if(signal.aborted)return
      const result=await makeView(canvas,gl,bytes,signal)
      if(signal.aborted){result.dispose();return}
      view.current=result
      setMode('model')
    }
    // A user can still select any part while the optional geometry loads.
    const timer=setTimeout(()=>void prepare().catch(fallback),0)
    const timeout=setTimeout(()=>{if(!view.current)fallback()},12000)
    return ()=>{
      clearTimeout(timer)
      clearTimeout(timeout)
      canvas.removeEventListener('webglcontextlost',fallback)
      controller.abort()
      view.current=null
    }
  },[])
  useEffect(()=>{aim(start)},[reset])
  useEffect(()=>{
    if(!view.current||!model||!width||!height)return
    const id=requestAnimationFrame(()=>{
      try{view.current?.draw(width,height,angle,tilt,1)}
      catch{view.current?.dispose();view.current=null;setMode('images')}
    })
    return ()=>cancelAnimationFrame(id)
  },[angle,tilt,width,height,model])
  function begin(e:PointerEvent<HTMLDivElement>){
    if(e.button!==0||!e.isPrimary||(e.target as Element).closest('button'))return
    drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:angle,tilt}
    e.currentTarget.setPointerCapture(e.pointerId)
    grip(true)
  }
  function move(e:PointerEvent<HTMLDivElement>){
    const from=drag.current
    if(!from||e.pointerId!==from.id)return
    const raw=from.yaw+(from.x-e.clientX)*240/Math.max(1,width)
    const up=e.pointerType==='touch'||!model?from.tilt:clamp(from.tilt+(e.clientY-from.y)*.45,62)
    aim({yaw:model?wrap(Math.round(raw)):clamp(raw,54),tilt:up})
  }
  const done=()=>{drag.current=null;grip(false)}
  function step(by:number){aim({yaw:model?wrap(angle+by):clamp(angle+by,54),tilt})}
  const dots=width&&height&&Math.abs(angle)<=31&&tilt>=-10&&tilt<34
  return <div className="srv-visual" data-visual={mode} data-testid="product-view" data-angle={angle}>
    <div className="srv-product" ref={viewport} data-grab={locked} onPointerDown={begin} onPointerMove={move}
      onLostPointerCapture={done} onPointerCancel={done} onPointerUp={done}>
      <canvas ref={target} aria-hidden="true" hidden={!model}/>
      {!model&&<img src={'/bai/angles/espresso-'+(angle||0)+'.webp'} width={360} height={300} draggable={false} alt=""/>}
      <span className="srv-kind">{status}</span>
      <span className="srv-angle" aria-hidden="true">{angle}°</span>
      {dots?locations.map((id,i)=>{
        const [left,top]=projectPoint(id,width,height,angle,tilt,model)
        return <button key={id} type="button" className="srv-spot" tabIndex={-1} aria-pressed={id===part}
          {...label((i+1)+' · '+machine[id].label[en?1:0])} onClick={()=>select(id)}
          data-testid={'spot-'+id} style={{left,top}}><span>{i+1}</span></button>
      }):null}
    </div>
    <div className="srv-rotate">
      <button type="button" onClick={()=>step(-18)} data-testid="rotate-left" disabled={!model&&angle<=-54} {...label(t('Obróć w lewo','Turn left'))}><ChevronLeft/></button>
      <button type="button" onClick={()=>aim(start)} data-testid="reset-model" {...label(t('Przywróć widok początkowy','Reset view'))}><RotateCcw/></button>
      <button type="button" onClick={()=>step(18)} data-testid="rotate-right" disabled={!model&&angle>=54} {...label(t('Obróć w prawo','Turn right'))}><ChevronRight/></button>
    </div>
  </div>
}
