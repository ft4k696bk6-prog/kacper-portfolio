import '../fonts.css'
import './landing.css'
import { ArrowUp, Globe2, Menu } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSession } from './session'
import { useStill } from './Light'
import Chat from './Chat'
import Dashboard from './Dashboard'
import Capabilities from './Capabilities'
import { Dialog, privacyUrl } from './Dialog'

import Contact from './Contact'
import { Analytics } from './Analytics'
import { baiEvent } from '@/lib/bai/analytics'
import { initBotId } from 'botid/client/core'

if (typeof window !== 'undefined' && location.hostname === 'bernecki.dev') {
  initBotId({ protect: [{ path: '/api/b-ai', method: 'POST', advancedOptions: { checkLevel: 'basic' } }] })
}

const sections = ['chat', 'panel', 'examples'] as const
type Section = typeof sections[number]
export default function App({ en }: { en: boolean }) {
  const field = useRef<HTMLTextAreaElement>(null)
  const [quote, setQuote] = useState(false)
  const [chatId, resetChat] = useState(0)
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
    if (location.hash === '#contact') {
      setQuote(true)
      history.replaceState(history.state, '', location.pathname + location.search)
    }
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
  useEffect(() => {
    if (active === 'panel') baiEvent('bai_dashboard_view')
  }, [active])
  function openContact() {
    baiEvent('bai_contact_open')
    setMenu(false)
    setQuote(true)
  }
  function newChat() {
    session.select()
    resetChat(value => value + 1)
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search)
    go('chat')
    requestAnimationFrame(() => field.current?.focus({ preventScroll: true }))
  }
  const contact = <button className="ba-light" type="button" onClick={openContact} aria-haspopup="dialog">
    <span>{en ? 'Discuss your project' : 'Omów wdrożenie'}</span><span>{en ? 'Contact' : 'Kontakt'}</span>
  </button>
  const brand = <button className="ba-brand" type="button" onClick={newChat} aria-label={en ? 'B-AI · New chat' : 'B-AI · Nowa rozmowa'}>
    <img width="34" height="34" src="/bai/orbit.svg" alt=""/><span>B-AI</span>
  </button>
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
      <Chat key={chatId} openContact={openContact} en={en} session={session} still={still} goPanel={goPanel} goChat={goChat} field={field}
        toggleMotion={reduced ? undefined : () => pause(value => !value)}/>
      <Dashboard en={en} session={session} goChat={goChat}/>
      <Capabilities en={en} ask={question => { goChat(); void session.askFromPage(question) }} pending={session.pending}/>
      <section className="ba-end">
        <img src="/bai/orbit.svg" width="68" height="68" loading="lazy" alt=""/>
        <h2>{en ? 'B-AI, built around your business.' : 'B-AI na zamówienie.'}</h2>
        <p>{en ? 'Tell us which task takes up the most time. Your quote will reflect the tools you use and the volume of work. We’ll show setup, running costs and support separately.'
        : 'Opisz zadanie, które zabiera Ci najwięcej czasu. W wycenie uwzględnimy Twoje narzędzia i liczbę spraw. Osobno podamy koszty wdrożenia, użytkowania i wsparcia.'}</p>
        <button className="ba-light" onClick={openContact} aria-haspopup="dialog">{en ? 'Get a custom quote' : 'Indywidualna wycena'}</button>
        <div className="ba-more">
          <a href={en ? '/en/services/digital-employees' : '/cyfrowi-pracownicy'}>{en ? 'Digital employees and costs' : 'Cyfrowi pracownicy i koszty'}</a>
          <a href={en ? '/en/case-studies/b-ai' : '/case-studies/b-ai'}>{en ? 'Watch B-AI in action' : 'Zobacz B-AI na filmie'}</a>
        </div>
      </section>
    </main>
    <footer>{brand}
      <nav aria-label={en ? 'More information' : 'Dodatkowe informacje'}>
        <a href={en ? '/en/' : '/'}>bernecki.dev</a>
        <a href={privacyUrl(en)}>{en ? 'Privacy' : 'Prywatność'}</a>
        <button onClick={() => window.dispatchEvent(new Event('portfolio-open-cookie-settings'))}>Cookies</button>
        <button onClick={openContact} aria-haspopup="dialog">{en ? 'Contact' : 'Kontakt'}</button>
      </nav>
      <button className="ba-icon" onClick={() => go('chat')} aria-label={en ? 'Back to top' : 'Wróć na górę'}><ArrowUp/></button>
    </footer>
    <Analytics en={en}/>
    {quote && <Contact en={en} close={() => setQuote(false)}
      lastQuestion={session.current?.messages.slice().reverse().find(m => m.role === 'user')?.content}/>}
    {menu && <Dialog en={en} title="B-AI" type="ba-menu" close={() => setMenu(false)}>{nav}{contact}</Dialog>}
  </div>
}
