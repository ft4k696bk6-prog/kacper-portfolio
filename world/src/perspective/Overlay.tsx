import { useLayoutEffect, useRef } from 'react'
import { ChevronRight, Mail, X } from 'lucide-react'
import { engineeringPath } from '../engineering/bridge'
import './directory.css'
import { BookingCTA, SocialLinks } from './SocialLinks'
import ContactPanel from '@/components/ContactPanel'
import { returnPage, type PageData, type Panel } from './navigation'

type DirectoryItem = readonly [href: string, pl: string, en: string]
type DirectoryGroup = { label: string; links: readonly DirectoryItem[] }

export function Directory({ en, engineering }: Pick<PageData, 'en' | 'engineering'>) {
  const home = en ? '/en/' : '/'
  const profile = engineeringPath(en)
  const contact = en ? '/en/contact' : '/kontakt'
  const business: DirectoryGroup[] = [
    {
      label: en ? 'Services and pricing' : 'Oferta i ceny',
      links: [
        [home + '#services', 'Oferta usług', 'Services'],
        [en ? '/en/packages' : '/pakiety', 'Pakiety', 'Packages'],
        [en ? '/en/pricing' : '/cennik', 'Cennik', 'Pricing'],
        [en ? '/en/business' : '/partner-w-rozwoju-biznesu', 'Partnerstwo', 'Partnership'],
        [home + '#automations', 'Automatyzacje', 'Automation'],
      ],
    },
    {
      label: en ? 'Work and resources' : 'Prace i materiały',
      links: [
        [home + '#projects', 'Realizacje', 'Projects'],
        [home + '#opinie', 'Opinie', 'Testimonials'],
        [home + '#faq', 'Pytania i odpowiedzi', 'FAQ'],
        [home + 'blog', 'Blog', 'Blog'],
        [en ? '/en/guides' : '/poradniki', 'Poradniki', 'Guides'],
        [en ? '/en/tools' : '/narzedzia', 'Narzędzia', 'Tools'],
      ],
    },
  ]
  const technical: DirectoryGroup[] = [
    {
      label: en ? 'Portfolio views' : 'Widoki portfolio',
      links: [
        [profile + '#cv', 'Profil i CV', 'Profile and CV'],
        [engineeringPath(en, 'express'), 'W skrócie', 'Recruiter Express'],
        [engineeringPath(en, 'technical'), 'Projekty i kod', 'Projects & code'],
        [profile + '#technical-projects', 'Projekty techniczne', 'Technical projects'],
        [profile + '#architecture', 'Architektura systemów', 'Architecture'],
      ],
    },
    {
      label: en ? 'Skills and experience' : 'Kompetencje i doświadczenie',
      links: [
        [profile + '#engineering-map', 'Mapa kompetencji', 'Competence map'],
        [profile + '#playground', 'Playground', 'Playground'],
        [profile + '#experience', 'Doświadczenie', 'Experience'],
        [profile + '#open-source', 'Open source', 'Open source'],
        [profile + '#certifications', 'Certyfikaty', 'Certifications'],
      ],
    },
  ]

  return (
    <nav className="directory" aria-label={en ? 'Site directory' : 'Menu witryny'}>
      <div className="directory-intro">
        <h2>{engineering ? 'Engineering' : 'Business'}</h2>
      </div>
      {(engineering ? technical : business).map(({ label, links }) => (
        <div className="directory-group" key={label}>
          <h3>{label}</h3>
          <ul>
            {links.map(([href, pl, english]) => (
              <li key={href}>
                <a href={href}>{en ? english : pl}<ChevronRight aria-hidden size={14} /></a>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="directory-contact">
        <a className="directory-mail" href={contact}>
          <Mail aria-hidden size={16} />
          {engineering ? (en ? 'Recruitment contact' : 'Kontakt rekrutacyjny') : (en ? 'Contact' : 'Kontakt')}
        </a>
        <BookingCTA en={en} />
        <SocialLinks en={en} />
      </div>
    </nav>
  )
}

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
