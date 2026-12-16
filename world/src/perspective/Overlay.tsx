import { useLayoutEffect, useRef } from 'react'
import { X } from 'lucide-react'
import ContactPanel from '@/components/ContactPanel'
import { returnPage, type PageData, type Panel } from './navigation'

export function Overlay({page,panel}:{page:PageData;panel:Panel}){
  const ref=useRef<HTMLDialogElement>(null)
  const {kind,url}=panel
  const {en}=page
  useLayoutEffect(()=>{
    const dialog=ref.current!, root=document.documentElement
    const focus=document.activeElement
    root.setAttribute('data-overlay',kind)
    dialog.showModal()
    const dismiss=(e:Event)=>{if(e.target===dialog){ e.preventDefault();returnPage() }}
    dialog.addEventListener('cancel',dismiss)
    return ()=>{
      dialog.removeEventListener('cancel',dismiss)
      dialog.close()
      root.removeAttribute('data-overlay')
      if(focus instanceof HTMLElement && focus.isConnected) focus.focus({preventScroll:true})
    }
  },[kind])
  const label=en?'Close':'Zamknij'
  return <dialog className="portfolio-panel" data-kind={kind} ref={ref}
    aria-label={en?'Contact':'Kontakt'}
    onClick={e=>{if(e.target===ref.current)returnPage()}}>
    <div className="panel-content">
      <button type="button" className="panel-close" aria-label={label} onClick={returnPage}><X size={21}/></button>
      <div className="restored"><ContactPanel recruiting={page.engineering} en={en} url={url} booking={kind==='booking'} close={returnPage}/></div>
    </div>
  </dialog>
}
