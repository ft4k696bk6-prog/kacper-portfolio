import { ChevronRight, Mail } from 'lucide-react'
import { engineeringPath } from '../engineering/bridge'
import { BookingCTA, SocialLinks } from './SocialLinks'
import type { PageData } from './navigation'
import './directory.css'

type DirectoryItem = readonly [href: string, pl: string, en: string]
type DirectoryGroup = { label: string; links: readonly DirectoryItem[] }

export function Directory({ en, engineering, world = false }: Pick<PageData, 'en' | 'engineering'> & { world?: boolean }) {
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
        [en ? '/en/services/business-growth-partner' : '/partner-w-rozwoju-biznesu', 'Partnerstwo', 'Partnership'],
        [home + '#automations', 'Automatyzacje', 'Automation'],
        [en ? '/en/software-development-poland' : '/software-house', 'Oprogramowanie na zamówienie', 'Custom software'],
        [en ? '/en/services' : '/uslugi', 'Katalog usług', 'Service directory'],
        [en ? '/en/services/digital-employees' : '/cyfrowi-pracownicy', 'Cyfrowi pracownicy', 'Digital employees'],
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
        [profile + '#technical-projects', 'Analizy projektów', 'Case studies'],
        [profile + '#architecture', 'Architektura', 'Architecture'],
      ],
    },
    {
      label: en ? 'Skills & experience' : 'Kompetencje',
      links: [
        [profile + '#engineering-map', 'Mapa kompetencji', 'Competence map'],
        [profile + '#playground', 'Playground', 'Playground'],
        [profile + '#experience', 'Doświadczenie', 'Experience'],
        [profile + '#open-source', 'Open source', 'Open source'],
        [profile + '#certifications', 'Certyfikaty', 'Certifications'],
      ],
    },
  ]

  const projects: DirectoryGroup[] = [
    {
      label: en ? 'World chapters' : 'Rozdziały World',
      links: [
        ['/final/', 'Centrala World', 'World hub'],
        ['/b-crm/', 'B-CRM', 'B-CRM'],
        ['/cardevo/', 'Cardevo', 'Cardevo'],
        ['/starcars/', 'StarCars', 'StarCars'],
      ],
    },
    {
      label: en ? 'Systems & exhibits' : 'Systemy i wystawy',
      links: [
        ['/re-energy/', 'Re-Energy', 'Re-Energy'],
        [en ? '/en/b-ai/' : '/b-ai/', 'B-AI', 'B-AI'],
        ['/museum/', 'Muzeum', 'Museum'],
        [profile, 'Profil i CV', 'Profile and CV'],
      ],
    },
  ]

  return (
    <nav className="directory" aria-label={en ? 'Site directory' : 'Menu witryny'}>
      <div className="directory-intro">
        <h2>{world ? 'World' : engineering ? 'Engineering' : 'Business'}</h2>
      </div>
      {(world ? projects : engineering ? technical : business).map(({ label, links }) => (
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
          {en ? 'Contact' : 'Kontakt'}
        </a>
        <BookingCTA en={en} />
        <SocialLinks en={en} />
      </div>
    </nav>
  )
}
