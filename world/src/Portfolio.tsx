import { SocialLinks } from './perspective/SocialLinks'
import { useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  Box,
  Inbox,
  UserRoundCheck,
  FilePenLine,
  ChevronRight,
} from 'lucide-react'
import { identity, selectedWork } from './work'
import './portfolio.css'

type PortfolioProps = {
  pl: boolean
  contact: boolean
  visit: (id: number) => void
  unavailable?: boolean
}

function Portrait() {
  return (
    <div className="pf-photo">
      <img alt="Kacper Bernecki" src="/work/kacper.webp" width="750" height="938" />
    </div>
  )
}

function Workflow({ pl }: { pl: boolean }) {
  return (
    <div className="pf-workflow">
      <span>
        <Inbox />
        {pl ? 'Skrzynka' : 'Inbox'}
      </span>
      <ChevronRight />
      <span>
        <FilePenLine />
        {pl ? 'Szkic' : 'Draft'}
      </span>
      <ChevronRight />
      <span>
        <UserRoundCheck />
        {pl ? 'Ocena' : 'Review'}
      </span>
    </div>
  )
}

const tab = { target: '_blank', rel: 'noreferrer' }

export default function Portfolio({ pl, contact, visit, unavailable }: PortfolioProps) {
  const [direct, setDirect] = useState(contact)
  const title = useRef<HTMLHeadingElement>(null)
  const workTitle = useRef<HTMLHeadingElement>(null)
  const switchView = () => {
    setDirect(!direct)
    requestAnimationFrame(() => {
      title.current?.focus({ preventScroll: true })
      title.current?.closest('.pf')?.scrollIntoView({ block: 'start' })
    })
  }
  const projects = selectedWork(pl)

  return (
    <section className={'pf' + (direct ? ' pf-direct' : '')} lang={pl ? 'pl' : 'en'}>
      <div className="pf-hero">
        <div className="pf-copy">
          <p className="pf-label">
            {direct ? 'Kacper Bernecki' : pl ? 'Architekt systemów' : 'The Systems Architect'}
          </p>
          <h1 tabIndex={-1} ref={title}>
            {direct ? (pl ? 'Porozmawiajmy' : 'Let’s talk') : 'Kacper Bernecki'}
            <span>.</span>
          </h1>
          {direct ? (
            <>
              <p className="pf-intro">
                {pl
                  ? 'Opowiedz mi o swoim projekcie. Który etap pracy zespołu chcesz usprawnić?'
                  : 'Tell me about your project. Which part of your team’s day would you like to improve?'}
              </p>
              <a className="pf-email" href={'mailto:' + identity.mail}>
                {identity.mail}
              </a>
              <nav className="pf-contacts" aria-label={pl ? 'Kontakt i profile' : 'Contact and profiles'}>
                <a href={identity.site + (pl ? '/kontakt' : '/en/contact')} {...tab}>
                  {pl ? 'Formularz i kalendarz' : 'Contact form & calendar'}
                </a>
                <SocialLinks en={!pl} inline/>
              </nav>
              <div className="pf-ctas">
                <button type="button" className="pf-action" onClick={switchView}>
                  {pl ? 'Zobacz portfolio' : 'View portfolio'}
                  <ArrowRight />
                </button>
                <small>{pl ? 'Polska · Praca zdalna' : 'Poland · Remote'}</small>
              </div>
            </>
          ) : (
            <>
              <p className="pf-intro">
                {pl
                  ? 'Tworzę aplikacje webowe, systemy CRM i automatyzacje AI. Łączę kampanie reklamowe z obsługą zapytań, wyceną i realizacją zamówień.'
                  : 'I build web apps, CRMs and AI automations. I connect advertising campaigns to the work that follows, from handling enquiries to quoting and fulfilling orders.'}
              </p>
              <p className="pf-stack">React · Next.js · TypeScript · Node.js · PostgreSQL</p>
              <div className="pf-ctas">
                <button type="button" className="pf-action" onClick={switchView}>
                  {pl ? 'Kontakt' : 'Contact'}
                  <ArrowRight />
                </button>
                <SocialLinks en={!pl} githubOnly={identity.github} inline/>
                <button
                  type="button"
                  onClick={() => {
                    workTitle.current?.focus({ preventScroll: true })
                    workTitle.current?.scrollIntoView({ block: 'start' })
                  }}
                >
                  {pl ? 'Projekty' : 'Projects'}
                  <ArrowDown />
                </button>
              </div>
            </>
          )}
        </div>
        <Portrait />
      </div>
      {!direct && (
        <>
          <h2 className="pf-title" tabIndex={-1} ref={workTitle}>
            {pl ? 'Wybrane realizacje' : 'Selected work'} <span>/ 0{projects.length}</span>
          </h2>
          {projects.map(({ id, title, summary, image, live, study, tech, role, plOnly }) => (
            <article className="pf-project" key={id}>
              {image ? (
                <img
                  src={'/work/' + image + '.webp'}
                  loading="lazy"
                  alt={title + (pl ? ' — zrzut ekranu' : ' — screenshot')}
                />
              ) : (
                <Workflow pl={pl} />
              )}
              <div>
                <p className="pf-label">
                  0{id} &nbsp; / &nbsp; {role}
                </p>
                <h3>{title}</h3>
                <p className="pf-summary">{summary}</p>
                <p className="pf-stack">{tech}</p>
                <nav aria-label={title}>
                  {!unavailable && (
                    <button
                      type="button"
                      className="pf-world"
                      onClick={() => visit(id)}
                      aria-label={(pl ? 'Otwórz w 3D – ' : 'Explore in 3D – ') + title}
                    >
                      <Box /> {pl ? 'Otwórz w 3D' : 'Explore in 3D'}
                    </button>
                  )}
                  {live && (
                    <a href={live} {...tab}>
                      {id === 2 ? 'Demo' : new URL(live).hostname}
                    </a>
                  )}
                  <a
                    href={study}
                    {...tab}
                    aria-label={
                      (pl ? 'Opis projektu ' : plOnly ? 'Case study (PL) – ' : 'Case study – ') + title
                    }
                  >
                    {pl ? 'Opis projektu' : plOnly ? 'Case study (PL)' : 'Case study'}
                  </a>
                </nav>
              </div>
            </article>
          ))}
          <aside className="pf-bottom">
            <p className="pf-label">Open source</p>
            <nav aria-label="Open source">
              <a href="https://github.com/windmill-labs/windmill/pull/13073" {...tab}>
                Windmill #13073
              </a>
              <a href="https://github.com/shopware/frontends/pull/2949" {...tab}>
                Shopware Frontends #2949
              </a>
            </nav>
          </aside>
          <footer>
            <a href={'mailto:' + identity.mail}>
              {identity.mail}
            </a>
            <a href={identity.site} {...tab}>
              bernecki.dev
            </a>
          </footer>
        </>
      )}
    </section>
  )
}
