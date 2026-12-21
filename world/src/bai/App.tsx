import '../fonts.css'
import './landing.css'
import { ArrowUp, ArrowUpRight, Globe2, Menu } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSession } from './session'
import { useStill } from './Light'
import Chat from './Chat'
import Dashboard from './Dashboard'
import Capabilities from './Capabilities'
import { Dialog, contactUrl, privacyUrl } from './Dialog'

const sections = ['chat', 'panel', 'examples'] as const
type Section = typeof sections[number]
export default function App({ en }: { en: boolean }) {
  const field = useRef<HTMLTextAreaElement>(null)
  const [menu, setMenu] = useState(false)
  const [active, setActive] = useState<Section>('chat')
  const reduced = useStill()
  const [paused, pause] = useState(false)
  const still = reduced || paused
  const go = useCallback((id: Section) => {
    setMenu(false)
    document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: still ? 'instant' : 'smooth' })
  }, [still])
  const goPanel = useCallback(() => go('panel'), [go])
  const session = useSession(en, cardId => {
    const tile = cardId && document.querySelector<HTMLElement>('.ba-slot[data-card="' + cardId + '"]')
    if (tile) tile.scrollIntoView({ block: 'center', behavior: still ? 'instant' : 'smooth' })
    else goPanel()
  })
  const goChat = () => {
    go('chat')
    field.current?.focus({ preventScroll: true })
  }
  useEffect(() => {
    const nodes = sections.map(id => document.getElementById(id)!)
    function scroll() {
      const current = nodes.filter(node => node.getBoundingClientRect().top <= window.innerHeight * .36).pop()
      setActive(current?.id as Section || 'chat')
    }
    const hash = location.hash.slice(1) as Section
    if (sections.includes(hash)) document.getElementById(hash)?.scrollIntoView({ behavior: 'instant' })
    scroll()
    addEventListener('scroll', scroll, { passive: true })
    return () => removeEventListener('scroll', scroll)
  }, [en])
  const labels = en ? ['Chat', 'Dashboard', 'What’s possible'] : ['Czat', 'Panel sterowania', 'Możliwości']
  const nav = <nav aria-label={en ? 'Main navigation' : 'Nawigacja główna'}>
    {sections.map((id, i) => <button key={id} onClick={() => go(id)} aria-current={active === id ? 'location' : undefined}>
      {labels[i]}
    </button>)}
  </nav>
  const contact = <a className="ba-light" href={contactUrl(en)}><span>{en ? 'Discuss your project' : 'Omów wdrożenie'}</span>
    <span>{en ? 'Contact' : 'Kontakt'}</span><ArrowUpRight/></a>
  const brand = <a className="ba-brand" href={en ? '/en/' : '/'} aria-label={en ? 'B-AI · Kacper Bernecki home' : 'B-AI · Strona Kacpra Berneckiego'}>
    <img width="34" height="34" src="/bai/orbit.svg" alt=""/><span>B-AI</span>
  </a>
  return <div className="ba" data-still={still} data-section={active}>
    <header className="ba-header" data-lower={active !== 'chat' || !!session.current}>
      {brand}
      {nav}
      <div className="ba-actions">
        <a className="ba-locale" href={(en ? '/b-ai/' : '/en/b-ai/') + (active === 'chat' ? '' : '#' + active)}
          hrefLang={en ? 'pl' : 'en'} aria-label={en ? 'PL · Polski' : 'EN · English'} title={en ? 'Polski' : 'English'}>
          <Globe2/>{en ? 'PL' : 'EN'}</a>
        {contact}
        <button className="ba-icon ba-menu-trigger" onClick={() => setMenu(true)} aria-label="Menu" aria-expanded={menu}><Menu/></button>
      </div>
    </header>
    <main>
      <Chat en={en} session={session} still={still} goPanel={goPanel} goChat={goChat} field={field}
        toggleMotion={reduced ? undefined : () => pause(value => !value)}/>
      <Dashboard en={en} session={session} goChat={goChat}/>
      <Capabilities en={en} ask={question => { goChat(); void session.askFromPage(question) }} pending={session.pending}/>
      <section className="ba-end">
        <img src="/bai/orbit.svg" width="68" height="68" loading="lazy" alt=""/>
        <h2>{en ? 'B-AI, built around your business.' : 'B-AI na zamówienie.'}</h2>
        <p>{en ? 'Start with one task. Kacper Bernecki will plan the rollout and quote for your tools, workload and the decisions you want to keep. Setup, running costs and support are priced separately.'
        : 'Zacznij od jednego zadania. Kacper Bernecki dobierze zakres i wycenę do Twoich narzędzi, liczby spraw i decyzji, które chcesz zachować dla siebie. Uruchomienie, bieżące opłaty i wsparcie wycenimy osobno.'}</p>
        <a className="ba-light" href={contactUrl(en)}>{en ? 'Talk to Kacper' : 'Porozmawiaj z Kacprem'}<ArrowUpRight/></a>
      </section>
    </main>
    <footer>{brand}
      <nav aria-label={en ? 'More information' : 'Dodatkowe informacje'}>
        <a href={en ? '/en/' : '/'}>bernecki.dev</a>
        <a href={privacyUrl(en)}>{en ? 'Privacy' : 'Prywatność'}</a>
        <a href={contactUrl(en)}>{en ? 'Contact' : 'Kontakt'}</a>
      </nav>
      <button className="ba-icon" onClick={() => go('chat')} aria-label={en ? 'Back to top' : 'Wróć na górę'}><ArrowUp/></button>
    </footer>
    {menu && <Dialog en={en} title="B-AI" type="ba-menu" close={() => setMenu(false)}>{nav}{contact}</Dialog>}
  </div>
}
