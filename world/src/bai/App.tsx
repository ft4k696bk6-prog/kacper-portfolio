"use client"

import '../fonts.css'
import './landing.css'
import { ArrowUp, Globe2, Menu } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useSession } from './session'
import {useEntrance} from './useEntrance'
import { useStill } from './Light'
import Chat from './Chat'
import { include, isModule, readSelection, selectionParams, type Selection, type View } from '@/lib/bai/selection'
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

function productPath(key: View, tech: boolean, selection: Selection) {
  const url = new URL(location.href)
  for (const param of ['proces','workflow','view','example','modules','mode']) url.searchParams.delete(param)
  selectionParams(key,selection,tech).forEach((value,name)=>url.searchParams.set(name,value))
  return url.pathname + url.search
}

function linkedWorkflow(): Jump | undefined {
  const params=new URLSearchParams(location.search)
  const id=params.get('example')
  return actionFromLink(location.search) ?? (isModule(id)
    ? {example:id,focus:'start',tech:params.get('view')==='engineering'} : undefined)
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
  const Page = project ? 'div' : 'main'
  const field = useRef<HTMLTextAreaElement>(null)
  const [quote, setQuote] = useState(false)
  const [chatId, resetChat] = useState(0)
  const [menu, setMenu] = useState(false)
  const [active, setActive] = useState<Section>('przestrzen')
  const reduced = useStill()
  const [paused, pause] = useState(false)
  const still = reduced || paused
  const go = useCallback((id: Section) => {
    setMenu(false)
    const node = document.getElementById(id)
    node?.scrollIntoView({ block: 'start', behavior: still ? 'instant' : 'smooth' })
    if (id !== 'chat' && document.activeElement?.closest('.bi-next')) node?.focus({preventScroll:true})
  }, [still])
  const goPanel = useCallback(() => go('panel'), [go])
  const canvasPanel = useRef<((id?:number)=>boolean)|null>(null)
  const [selection,select]=useState<Selection>({ids:[]})
  const [target,navigate]=useState<Jump>()
  const [{workflow,tech},standing]=useState<{workflow:Example|'map';tech:boolean}>({workflow:'map',tech:false})
  const goCanvas=useCallback((request:Jump)=>{
    const key=request.map?'map':request.example
    if(key){
      if(key==='map')baiEvent('bai_map_open')
      else baiEvent('bai_workflow_open',key)
      const next = key==='map' ? selection : request.group ? {ids:request.group} : include(selection,key,true)
      if(request.group&&key!=='map')baiEvent('bai_group_open',key)
      select(next)
      const path=productPath(key,request.tech??tech,next)
      if(path!==location.pathname+location.search+location.hash){
        const method=location.hash==='#chat'||(workflow==='map'&&key!=='map')?'pushState':'replaceState'
        history[method](history.state,'',path)
      }
    }
    navigate({...request})
    if(!document.querySelector('.fc[data-wide=true]'))go('przestrzen')
  },[go,workflow,tech,selection])
  const session = useSession(en, cardId => {
    if (canvasPanel.current?.(cardId)) return
    const tile = cardId && document.querySelector<HTMLElement>('.ba-slot[data-card="' + cardId + '"]')
    if (tile) tile.scrollIntoView({ block: 'center', behavior: still ? 'instant' : 'smooth' })
    else goPanel()
  }, job,goCanvas)
  const top=useRef<HTMLDivElement>(null)
  useEntrance(top, chatOpen, !!session.current, still)
  // A chat link should not summon the keyboard on arrival. Only move focus
  // on an explicit request, once the previously hidden composer is mounted.
  const [chatRequest, requestChat] = useState(0)
  const focusedRequest = useRef(0)
  useLayoutEffect(() => {
    if (!chatOpen || focusedRequest.current === chatRequest) return
    focusedRequest.current = chatRequest
    go('chat')
    field.current?.focus({ preventScroll: true })
  }, [chatOpen, chatRequest, go])
  // Reading an example never starts a thread or sends a prompt.
  const goChat = () => {
    setMenu(false)
    setChatOpen(true)
    if (location.hash !== '#chat') history.replaceState(history.state, '', '#chat')
    requestChat(id => id + 1)
  }
  function ask() {
    baiEvent('bai_intro_chat', workflow==='map'?'hero':workflow)
    if (!chatOpen && location.hash !== '#chat') history.pushState(history.state, '', '#chat')
    goChat()
  }
  function fromChat(){
    history.replaceState(history.state,'',productPath(workflow,tech,selection)+'#przestrzen')
    go('przestrzen')
  }
  function changePerspective(value:boolean){
    const path=productPath(workflow,value,selection)
    if(location.pathname+location.search+location.hash!==path)history.replaceState(history.state,'',path)
  }
  function overview() {
    setMenu(false)
    setChatOpen(false)
    if(workflow!=='map')baiEvent('bai_map_open')
    const path = productPath('map',tech,selection)
    if (location.pathname + location.search + location.hash !== path) history.replaceState(history.state, '', path)
    navigate({map:true,tech})
    requestAnimationFrame(() => {
      go('przestrzen')
      document.getElementById('przestrzen')?.focus({preventScroll:true})
    })
  }
  function activate(key: View, next=key==='map'?selection:include(selection,key)) {
    select(next)
    const path = productPath(key,tech,next)
    if(key==='map'){if(workflow!=='map')baiEvent('bai_map_open')}
    else baiEvent(workflow==='map'?'bai_intro_explore':'bai_intro_select',key)
    const change=workflow==='map'&&key!=='map'?'pushState':'replaceState'
    history[change](history.state,'',path)
    const top=document.getElementById('przestrzen')?.getBoundingClientRect().top??0
    if(Math.abs(top)>1&&!document.querySelector('.fc[data-wide=true]'))go('przestrzen')
  }
  useEffect(() => {
    const nodes = sections.slice(1).map(id => document.getElementById(id)!)
    function scroll() {
      const current = nodes.filter(node => node.getBoundingClientRect().top <= window.innerHeight * .36).pop()
      setActive(current?.id as Section || 'chat')
      if(current?.id==='examples'){
        const keys=['examples','paczki','dzialy','karta','sprawa','stan','wdrozenie','zastosowania-bai','ekrany','demo','zastosowania','faq','faq-0','faq-1','faq-2','rozmowa']
        const visible=keys.map(id=>document.getElementById(id)).filter(n=>n&&n.getClientRects().length&&n.getBoundingClientRect().top<=Math.max(120,window.innerHeight*.36))
        setChapter(visible.at(-1)?.id||'examples')
      }
    }
    // Inserting the chat above a map at scrollY=0 moves the sections
    // without a scroll event. Keep the header and the locale link in sync.
    scroll()
    addEventListener('scroll', scroll, { passive: true })
    addEventListener('resize', scroll)
    return () => {
      removeEventListener('scroll', scroll)
      removeEventListener('resize', scroll)
    }
  }, [chatOpen])
  useEffect(() => {
    const hash = location.hash.slice(1)
    const path=linkedWorkflow()
    const linkedChat = () => {
      const anchor = location.hash
      if (anchor === '#chat' || operationDraft(anchor, en) || workerDraft(anchor, en)) {
        setChatOpen(true)
      } else if (anchor === '#start' || anchor === '') {
        setChatOpen(false)
      }
    }
    const restorePage=()=>{
      linkedChat()
      const hash=location.hash
      if(!hash||hash==='#przestrzen'||hash==='#start'){
        const request=linkedWorkflow()
        select(readSelection(location.search,request?.example??'map'))
        navigate(request?{tech:false,...request}:{map:true,tech:false})
        if(hash==='#przestrzen'||!hash)setChatOpen(false)
      }
    }
    addEventListener('popstate',restorePage)
    linkedChat()
    if (field.current?.value.trim()) setChatOpen(true)
    addEventListener('hashchange', linkedChat)
    const showWorkspace=path&&(!hash||hash==='przestrzen'||hash==='start'||hash==='work-'+path.example)
    const linkedGroup=(hash==='chat'||hash==='panel')&&new URLSearchParams(location.search).has('modules')
    if(path&&(showWorkspace||linkedGroup)){
      select(readSelection(location.search,path.example??'map'))
      navigate(path)
      if(showWorkspace)document.getElementById('przestrzen')?.scrollIntoView({block:'start',behavior:'instant'})
    }
    const contactFromLink = () => {
      if (location.hash !== '#contact') return
      baiEvent('bai_contact_open')
      setQuote(true)
      history.replaceState(history.state, '', location.pathname + location.search)
    }
    contactFromLink()
    addEventListener('hashchange',contactFromLink)
    if (sections.some(id=>id===hash)) document.getElementById(hash)?.scrollIntoView({ behavior: 'instant' })
    return () => {
      removeEventListener('popstate',restorePage)
      removeEventListener('hashchange', linkedChat)
      removeEventListener('hashchange', contactFromLink)
    }
  }, [en])
  function syncTeam(event:{currentTarget:HTMLAnchorElement}){
    if(active!=='examples'||chapter!=='examples')return
    const id=document.getElementById('examples')?.dataset.currentTeam
    if(id)event.currentTarget.href=sectionURL+'?team='+encodeURIComponent(id)+'#examples'
  }
  const viewParams=selectionParams(workflow,selection,tech,true).toString()
  const carryGroup=selection.ids.length>1&&(active==='chat'||active==='panel')
  const localeQuery=viewParams&&(active==='przestrzen'||carryGroup)?'?'+viewParams:''
  const localeSection=active==='examples'?chapter:active
  const localeHash=active==='przestrzen'&&!localeQuery?'':'#'+localeSection
  const nav = <nav aria-label={en ? 'Main navigation' : 'Nawigacja główna'}>
    <button onClick={overview} aria-current={active === 'przestrzen' ? 'location' : undefined}>{en ? 'Workflows' : 'Procesy'}</button>
    <button onClick={ask} aria-current={active === 'chat' ? 'location' : undefined}>{en ? 'Chat' : 'Czat'}</button>
    <button onClick={goPanel} aria-current={active === 'panel' ? 'location' : undefined}>{en ? 'Dashboard' : 'Panel sterowania'}</button>
    <button onClick={()=>go('examples')} aria-current={active === 'examples' ? 'location' : undefined}>{en ? 'Use cases' : 'Zastosowania'}</button>
  </nav>
  // A page visit can cross a section boundary repeatedly when navigating
  // between the board and its controls. Count each section at most once.
  const viewed = useRef(new Set<Section>())
  useEffect(() => {
    if ((active==='przestrzen'&&workflow==='map') || viewed.current.has(active) || (active !== 'przestrzen' && active !== 'panel')) return
    const event = active === 'przestrzen' ? 'bai_canvas_view' : 'bai_dashboard_view'
    const timer = window.setTimeout(() => {
      if (baiEvent(event)) viewed.current.add(active)
    }, 350)
    return () => window.clearTimeout(timer)
  }, [active,workflow])
  function openContact() {
    baiEvent('bai_contact_open')
    setMenu(false)
    setQuote(true)
  }
  function newChat() {
    session.select()
    resetChat(value => value + 1)
    const url=new URL(location.href)
    if(linkedWorkflow()){
      for(const name of ['proces','workflow','view','example','modules','mode'])url.searchParams.delete(name)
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
        <a className="ba-locale" href={sectionURL+localeQuery+localeHash}
          onPointerDown={syncTeam} onFocus={syncTeam} onClick={syncTeam}
          hrefLang={en ? 'pl' : 'en'} aria-label={en ? 'PL · Polski' : 'EN · English'} title={en ? 'Polski' : 'English'}>
          <Globe2/>{en ? 'PL' : 'EN'}</a>
        {contact}
        <button className="ba-icon ba-menu-trigger" onClick={() => setMenu(true)} aria-label="Menu" aria-expanded={menu}><Menu/></button>
      </div>
    </header>
    <Chat key={chatId} visible={chatOpen} back={overview} project={project} openContact={openContact} en={en} session={session} still={still} goPanel={goPanel} goChat={goChat} field={field} goSpace={fromChat}
        toggleMotion={reduced ? undefined : () => pause(value => !value)}/>
      <Factory selection={selection} setPerspective={changePerspective} target={target} standing={standing} session={session} goChat={goChat} goPanel={goPanel} canvasPanel={canvasPanel}
        project={project} chatOpen={chatOpen} ask={ask} goExamples={()=>go('examples')} activate={activate}
        pause={reduced?undefined:()=>pause(value=>!value)}/>
      <div id="ba-cookie-slot">{!project && <Analytics en={en}/>}</div>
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
