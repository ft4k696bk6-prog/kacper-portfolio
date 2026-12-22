"use client"

import '../fonts.css'
import './landing.css'
import { ArrowUp, Globe2, Menu } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSession } from './session'
import {useEntrance} from './useEntrance'
import { useStill } from './Light'
import Chat from './Chat'
import { Introduction, showcases, type Showcase } from './Introduction'
import { operationDraft } from '@/content/operations'
import { workerDraft } from '@/lib/bai/planner'
import Dashboard from './Dashboard'
import { Factory } from './Factory'
import { actionFromLink,type Jump } from '@/lib/bai/journey'
import type { Example } from '@/lib/bai/factory'
import Capabilities from './Capabilities'
import { Dialog, privacyUrl } from './Dialog'

import Contact from './Contact'
import { Analytics } from './Analytics'
import { baiEvent } from '@/lib/bai/analytics'
import { ProductEnding } from '@/components/bai-day/Ending'
import { BaiDay } from '@/components/bai-day/BaiDay'
import { type Role, roles } from '@/components/bai-day/model'
import './workspace.css'
import { initBotId } from 'botid/client/core'

if (typeof window !== 'undefined' && location.hostname === 'bernecki.dev') {
  initBotId({ protect: [{ path: '/api/b-ai', method: 'POST', advancedOptions: { checkLevel: 'basic' } }] })
}

const sections = ['chat', 'przestrzen', 'panel', 'examples'] as const
type Section = typeof sections[number]

function productPath(key: Showcase) {
  const url = new URL(location.href)
  // Unanchored workflow links go straight to the board on refresh.
  for (const param of ['proces','workflow','view']) url.searchParams.delete(param)
  if (key === 'cases') url.searchParams.delete('example')
  else url.searchParams.set('example', key)
  return url.pathname + url.search
}

export default function App({ en, project = false }: { en: boolean; project?: boolean }) {
  const [job, setJob] = useState<Role>('owner')
  const chooseJob = useCallback((role: Role) => {
    setJob(role)
    try { sessionStorage.setItem('bernecki:bai:team:1', role) } catch { /* ephemeral */ }
  }, [])
  useEffect(() => {
    try {
      const current = sessionStorage.getItem('bernecki:bai:team:1') as Role
      if (roles.includes(current)) setJob(current)
    } catch { /* original layout remains available */ }
  }, [])
  const sectionURL = project ? (en ? '/case-studies/b-ai' : '/en/case-studies/b-ai') : (en ? '/b-ai/' : '/en/b-ai/')
  const [chapter,setChapter]=useState('examples')
  const [chatOpen, setChatOpen] = useState(false)
  const [selection, select] = useState<Showcase>('cases')
  const Page = project ? 'div' : 'main'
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
    const node = document.getElementById(id)
    node?.scrollIntoView({ block: 'start', behavior: still ? 'instant' : 'smooth' })
    if (id !== 'chat' && document.activeElement?.closest('.bi')) node?.focus({preventScroll:true})
  }, [still])
  const goPanel = useCallback(() => go('panel'), [go])
  const canvasPanel = useRef<((id?:number)=>boolean)|null>(null)
  const [target,navigate]=useState<Jump>()
  // A preview choice is not a workspace visit. Keep the heavier canvas
  // asleep until a deliberate jump or a scroll actually reaches it.
  const queuedExample = useRef<Showcase | null>(null)
  const [{workflow,tech},standing]=useState<{workflow:Example|'map';tech:boolean}>({workflow:'cases',tech:false})
  const goCanvas=useCallback((request:Jump)=>{
    queuedExample.current = null
    navigate({...request})
    if(!document.querySelector('.fc[data-wide=true]'))go('przestrzen')
  },[go])
  const session = useSession(en, cardId => {
    if (canvasPanel.current?.(cardId)) return
    const tile = cardId && document.querySelector<HTMLElement>('.ba-slot[data-card="' + cardId + '"]')
    if (tile) tile.scrollIntoView({ block: 'center', behavior: still ? 'instant' : 'smooth' })
    else goPanel()
  }, job,goCanvas)
  const top=useRef<HTMLDivElement>(null)
  useEntrance(top, chatOpen, !!session.current, still)
  // Reading an example never starts a thread or sends a prompt.
  const goChat = () => {
    setMenu(false)
    setChatOpen(true)
    if (location.hash !== '#chat') history.replaceState(history.state, '', '#chat')
    requestAnimationFrame(() => {
      go('chat')
      field.current?.focus({ preventScroll: true })
    })
  }
  function ask() {
    baiEvent('bai_intro_chat', selection)
    if (!chatOpen && location.hash !== '#chat') history.pushState(history.state, '', '#chat')
    goChat()
  }
  function overview() {
    setMenu(false)
    setChatOpen(false)
    const path = productPath(selection)
    if (location.pathname + location.search + location.hash !== path) history.replaceState(history.state, '', path)
    requestAnimationFrame(() => {
      const first = document.getElementById('start')
      first?.scrollIntoView({ block: 'start', behavior: still ? 'instant' : 'smooth' })
      first?.focus({ preventScroll: true })
    })
  }
  function pick(key: Showcase) {
    // Keep links shareable without adding a Back step per preview.
    history.replaceState(history.state, '', productPath(key))
    select(key)
    queuedExample.current = key
  }
  function inspect() {
    baiEvent('bai_intro_explore',selection)
    goCanvas({example:selection,focus:'start',tech:false})
  }
  useEffect(() => {
    const nodes = sections.slice(1).map(id => document.getElementById(id)!)
    function scroll() {
      const current = nodes.filter(node => node.getBoundingClientRect().top <= window.innerHeight * .36).pop()
      setActive(current?.id as Section || 'chat')
      if (current?.id === 'przestrzen' && queuedExample.current) {
        navigate({ example: queuedExample.current, focus: 'start', tech: false })
        queuedExample.current = null
      }
      if(current?.id==='examples'){
        const keys=['examples','paczki','dzialy','karta','sprawa','stan','wdrozenie','zastosowania-bai','ekrany','demo','zastosowania','faq','faq-0','faq-1','faq-2','rozmowa']
        const visible=keys.map(id=>document.getElementById(id)).filter(n=>n&&n.getClientRects().length&&n.getBoundingClientRect().top<=Math.max(120,window.innerHeight*.36))
        setChapter(visible.at(-1)?.id||'examples')
      }
    }
    const hash = location.hash.slice(1) as Section
    const path=actionFromLink(location.search)
    const preview = new URLSearchParams(location.search).get('example')
    const selected = showcases.find(key => key === preview)
    if (selected && !path) {
      select(selected)
      queuedExample.current = selected
    } else if (path?.example) {
      const match = showcases.find(key => key === path.example)
      if (match) select(match)
    }
    const linkedChat = () => {
      const anchor = location.hash
      if (anchor === '#chat' || operationDraft(anchor, en) || workerDraft(anchor, en)) {
        setChatOpen(true)
      } else if (anchor === '#start' || anchor === '') {
        setChatOpen(false)
      }
    }
    linkedChat()
    if (field.current?.value.trim()) setChatOpen(true)
    addEventListener('hashchange', linkedChat)
    if(path&&(!hash||hash==='przestrzen')){
      navigate(path)
      document.getElementById('przestrzen')?.scrollIntoView({block:'start',behavior:'instant'})
    }
    const contactFromLink = () => {
      if (location.hash !== '#contact') return
      baiEvent('bai_contact_open')
      setQuote(true)
      history.replaceState(history.state, '', location.pathname + location.search)
    }
    contactFromLink()
    addEventListener('hashchange',contactFromLink)
    if (sections.includes(hash)) document.getElementById(hash)?.scrollIntoView({ behavior: 'instant' })
    scroll()
    addEventListener('scroll', scroll, { passive: true })
    return () => {
      removeEventListener('scroll', scroll)
      removeEventListener('hashchange', linkedChat)
      removeEventListener('hashchange', contactFromLink)
    }
  }, [en])
  function syncTeam(event:{currentTarget:HTMLAnchorElement}){
    if(active!=='examples'||chapter!=='examples')return
    const id=document.getElementById('examples')?.dataset.currentTeam
    if(id)event.currentTarget.href=sectionURL+'?team='+encodeURIComponent(id)+'#examples'
  }
  const labels = en ? ['Chat', 'Workspace', 'Dashboard', 'What’s possible'] : ['Czat', 'Plansza', 'Panel sterowania', 'Możliwości']
  const nav = <nav aria-label={en ? 'Main navigation' : 'Nawigacja główna'}>
    <button onClick={overview} aria-current={active === 'chat' && !chatOpen ? 'location' : undefined}>{en ? 'Overview' : 'Produkt'}</button>
    {sections.map((id, i) => <button key={id} onClick={() => id === 'chat' ? ask() : go(id)} aria-current={active === id && (id !== 'chat' || chatOpen) ? 'location' : undefined}>
      {labels[i]}
    </button>)}
  </nav>
  // A page visit can cross a section boundary repeatedly when navigating
  // between the board and its controls. Count each section at most once.
  const viewed = useRef(new Set<Section>())
  useEffect(() => {
    if (viewed.current.has(active) || (active !== 'przestrzen' && active !== 'panel')) return
    const event = active === 'przestrzen' ? 'bai_canvas_view' : 'bai_dashboard_view'
    const timer = window.setTimeout(() => {
      if (baiEvent(event)) viewed.current.add(active)
    }, 350)
    return () => window.clearTimeout(timer)
  }, [active])
  function openContact() {
    baiEvent('bai_contact_open')
    setMenu(false)
    setQuote(true)
  }
  function newChat() {
    session.select()
    resetChat(value => value + 1)
    const url=new URL(location.href)
    if(actionFromLink(url.search)){
      for(const name of ['proces','workflow','view'])url.searchParams.delete(name)
      navigate(undefined)
    }
    if(location.hash||url.search!==location.search)history.replaceState(history.state,'',url.pathname+url.search)
    goChat()
  }
  const contact = <a className="ba-light" href="#contact" onClick={event => {
    event.preventDefault()
    openContact()
  }} aria-haspopup="dialog">
    <span>{en ? 'Discuss your project' : 'Omów wdrożenie'}</span><span>{en ? 'Contact' : 'Kontakt'}</span>
  </a>
  const brand = <button className="ba-brand" type="button" onClick={newChat} aria-label={en ? 'B-AI · New chat' : 'B-AI · Nowa rozmowa'}>
    <img width="34" height="34" src="/bai/orbit.svg" alt=""/><span>B-AI</span>
  </button>
  return <Page className="ba-workspace" data-project={project} data-still={still} lang={en ? 'en' : 'pl'}>
    <BaiDay actions={{show:goCanvas,ask:question=>{goChat();void session.askFromPage(question)},busy:session.pending,contact:openContact}} en={en} job={job} assign={chooseJob} still={still} system={reduced} pause={()=>pause(value => !value)} project={project}>
    <div ref={top} className="ba ba-top" data-intro={!chatOpen} data-loaded={session.ready} data-still={still} data-section={active}>
    <header className="ba-header" data-lower={active !== 'chat' || (chatOpen && !!session.current)}>
      <div className="ba-brand-wrap">{brand}
        {project && <a className="ba-back-project" href={en ? '/en/case-studies' : '/case-studies'}>{en ? 'All projects' : 'Wszystkie projekty'}</a>}
      </div>
      {nav}
      <div className="ba-actions">
        <a className="ba-locale" href={sectionURL + (active === 'chat' ? (chatOpen ? '#chat' : selection === 'cases' ? '' : '?example='+selection) : active==='przestrzen'? '?workflow='+workflow+(tech?'&view=engineering':'')+'#przestrzen' : '#' + (active==='examples'?chapter:active))}
          onPointerDown={syncTeam} onFocus={syncTeam} onClick={syncTeam}
          hrefLang={en ? 'pl' : 'en'} aria-label={en ? 'PL · Polski' : 'EN · English'} title={en ? 'Polski' : 'English'}>
          <Globe2/>{en ? 'PL' : 'EN'}</a>
        {contact}
        <button className="ba-icon ba-menu-trigger" onClick={() => setMenu(true)} aria-label="Menu" aria-expanded={menu}><Menu/></button>
      </div>
    </header>
    {!chatOpen && <Introduction project={project} en={en} selection={selection} pick={pick} inspect={inspect} openChat={ask} go={go}
      still={still} pause={reduced ? undefined : () => pause(value => !value)}/>}
    <Chat key={chatId} visible={chatOpen} back={overview} project={project} openContact={openContact} en={en} session={session} still={still} goPanel={goPanel} goChat={goChat} field={field} goSpace={()=>go('przestrzen')}
        toggleMotion={reduced ? undefined : () => pause(value => !value)}/>
      <div id="ba-cookie-slot">{!project && <Analytics en={en}/>}</div>
      <Factory target={target} standing={standing} session={session} goChat={goChat} goPanel={goPanel} canvasPanel={canvasPanel}/>
      <Dashboard en={en} session={session} goChat={goChat} job={job} chooseJob={chooseJob}/>
    </div>
    </BaiDay>
    <div className="ba ba-lower" data-still={still}>
      <Capabilities en={en} ask={question => { goChat(); void session.askFromPage(question) }} pending={session.pending}/>
      {!project && <ProductEnding en={en} contact={openContact}/>}
    {!project && <footer>{brand}
      <nav aria-label={en ? 'More information' : 'Dodatkowe informacje'}>
        <a href={en ? '/en/' : '/'}>bernecki.dev</a>
        <a href={privacyUrl(en)}>{en ? 'Privacy' : 'Prywatność'}</a>
        <button onClick={() => window.dispatchEvent(new Event('portfolio-open-cookie-settings'))}>Cookies</button>
        <button onClick={openContact} aria-haspopup="dialog">{en ? 'Contact' : 'Kontakt'}</button>
      </nav>
      <button className="ba-icon" onClick={overview} aria-label={en ? 'Back to top' : 'Wróć na górę'}><ArrowUp/></button>
    </footer>}
    {quote && <Contact en={en} close={() => setQuote(false)}
      lastQuestion={session.current?.messages.slice().reverse().find(m => m.role === 'user')?.content}/>}
    {menu && <Dialog en={en} title="B-AI" type="ba-menu" close={() => setMenu(false)}>{nav}{contact}</Dialog>}
    </div>
  </Page>
}
