import { useLayoutEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { BookingCTA, SocialLinks } from './SocialLinks'
import ContactPanel from '@/components/ContactPanel'
import { CaseArticle } from '../engineering/Engineering'
import { returnPage, type PageData, type Panel } from './navigation'

function Directory({en,engineering}:PageData){
  const home=en?'/en/':'/'
  const contact=en?'/en/contact':'/kontakt'
  const business=[
    [home+'#projects','Realizacje','Projects'],
    [home+'#services','Oferta','Services'],
    [en?'/en/business':'/partner-w-rozwoju-biznesu','Partnerstwo','Partnership'],
    [home+'#automations','Automatyzacje','Automation'],
    [home+'#opinie','Opinie','Testimonials'],
    [en?'/en/packages':'/pakiety','Pakiety','Packages'],
    [en?'/en/pricing':'/cennik','Cennik','Pricing'],
    [home+'#faq','Pytania i odpowiedzi','FAQ'],
  ]
  const technical=[
    ['cv','Profil i CV','Profile and CV'],
    ['technical-projects','Projekty techniczne','Technical projects'],
    ['architecture','Architektura systemów','Architecture'],
    ['engineering-map','Mapa kompetencji','Competence map'],
    ['playground','Playground','Playground'],
    ['experience','Doświadczenie','Experience'],
    ['open-source','Open source','Open source'],
    ['certifications','Certyfikaty','Certifications'],
  ].map(([id,...copy])=>[home+'engineering/#'+id,...copy])
  const extra=[
    [home+'blog','Blog'],
    [en?'/en/guides':'/poradniki',en?'Guides':'Poradniki'],
    [en?'/en/tools':'/narzedzia',en?'Tools':'Narzędzia'],
  ]
  return <nav className="directory" aria-label="Menu">
    <h2>{engineering ? 'Engineering' : 'Business'}</h2>
    <div className="directory-sections">
      {(engineering?technical:business).map(([href,pl,eng])=>
        <a key={href} href={href}>{en?eng:pl}</a>)}
      <a href={contact}>{engineering ? (en?'Recruiting contact':'Kontakt rekrutacyjny') : en?'Contact':'Kontakt'}</a>
    </div>
    {!engineering && <div className="directory-extra">
      {extra.map(([href,label])=><a href={href} key={href}>{label}</a>)}
    </div>}
    <BookingCTA en={en}/>
    <SocialLinks en={en}/>
  </nav>
}

export function Overlay({page,panel}:{page:PageData;panel:Panel}){
  const ref=useRef<HTMLDialogElement>(null)
  const {kind,url,caseId}=panel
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
    aria-label={kind==='menu'?'Menu':kind==='case'?'Case study':en?'Contact':'Kontakt'}
    onClick={e=>{if(e.target===ref.current)returnPage()}}>
    <div className="panel-content">
      <button type="button" className="panel-close" aria-label={label} onClick={returnPage}><X size={21}/></button>
      {kind==='menu'? <Directory {...page}/> : caseId ?
        <CaseArticle en={en} caseId={caseId} close={returnPage}/> :
        <div className="restored"><ContactPanel recruiting={page.engineering} en={en} url={url} booking={kind==='booking'} close={returnPage}/></div>}
    </div>
  </dialog>
}
