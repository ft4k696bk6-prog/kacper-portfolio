import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import gsap from 'gsap'
import './experiment.css'

export function Experiment({title, en, close, children}:{title:string; en:boolean; close:()=>void; children:ReactNode}) {
  const panel=useRef<HTMLDialogElement>(null)
  useLayoutEffect(()=>{
    const dialog=panel.current!
    dialog.showModal()
    const still=dialog.closest('.cd-still') || matchMedia('(prefers-reduced-motion: reduce)').matches
    const entrance=still ? null : gsap.from(dialog,{opacity:0,y:20,duration:.36,ease:'power3.out'})
    return ()=>{entrance?.kill();dialog.close()}
  },[])
  return <dialog ref={panel} className="bw-experiment" aria-labelledby="experiment-title" onCancel={e=>{e.preventDefault();close()}}>
    <header>
      <div>
        <small>{en?'Local simulation':'Symulacja lokalna'}</small>
        <h2 id="experiment-title">{title}</h2>
      </div>
      <button onClick={close} aria-label={en?'Close experiment':'Zamknij eksperyment'}><X/></button>
    </header>
    {children}
  </dialog>
}
