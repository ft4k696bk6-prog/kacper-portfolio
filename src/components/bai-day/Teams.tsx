"use client"

import {useEffect,useMemo,useRef,useState} from 'react'
import {ArrowRight,ChevronLeft,ChevronRight,ChevronDown,Check,ChartNoAxesCombined,Layers,MessageCircle,Search,X} from 'lucide-react'
import {teams,toolCount,toolMarks} from '@/content/bai-teams'
import {areaKeys,operationPath} from '@/content/operations'
import {findTeams,questionFor} from '@/lib/bai/explorer'
import {baiEvent} from '@/lib/bai/analytics'
import type {ProductActions} from './BaiDay'
import {useDay} from './shared'
import './teams.css'

function Brand({name,near}:{name:string;near:boolean}){
  const k=toolMarks[name]
  return k?<svg aria-hidden="true" fill="currentColor" width="17" height="17">{near?<use href={'/bai/systems.svg#'+k}/>:<text x="8.5" y="14" textAnchor="middle">{name[0]}</text>}</svg>:
    <span className="te-letter" aria-hidden="true">{name[0]}</span>
}
const pick=(i:number,n:number)=>(i+n)%n
export function TeamExplorer({actions}:{actions:ProductActions}){
  const {t,en}=useDay(),index=en?1:0
  const [query,search]=useState('')
  const [selected,select]=useState(teams[0].id)
  const [tool,setTool]=useState<string>()
  const [expanded,expand]=useState(false)
  const row=useRef<HTMLDivElement>(null)
  const section=useRef<HTMLElement>(null)
  const [near,loadArtwork]=useState(false)
  useEffect(()=>{
    // Native lazy loading may fetch the catalogue several screens early.
    // Keep its text, links and layout available from the first HTML response.
    if(!section.current || !window.IntersectionObserver){loadArtwork(true);return}
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return
      loadArtwork(true)
      observer.disconnect()
    }, {rootMargin:'480px 0px'})
    observer.observe(section.current)
    return ()=>observer.disconnect()
  },[])
  const results=useMemo(()=>findTeams(query),[query])
  const position=Math.max(0,results.findIndex(r=>r.team.id===selected))
  const item=results[position]
  const active=item?.team
  const chosen=tool&&active?.tools.includes(tool)?tool:undefined
  const act=(id:string,v?:string)=>{
    select(id)
    setTool(v)
    expand(false)
    baiEvent('bai_example_select')
  }
  useEffect(()=>{
    // A shared link may name a published example, never a private search.
    const readLink=()=>{
      const id=new URLSearchParams(location.search).get('team')
      if(location.hash==='#examples'&&id&&teams.some(d=>d.id===id))select(id)
    }
    readLink()
    addEventListener('hashchange',readLink)
    return ()=>removeEventListener('hashchange',readLink)
  },[])
  useEffect(()=>{
    const list=row.current
    if(!list||expanded)return
    const option=list.querySelector<HTMLElement>('[aria-pressed=true]')
    if(!option)return
    const left=option.offsetLeft-list.offsetLeft
    if(left<list.scrollLeft||left+option.offsetWidth>list.scrollLeft+list.clientWidth){
      list.scrollTo({left:Math.max(0,left-(list.clientWidth-option.offsetWidth)/2),behavior:'instant'})
    }
  },[active,expanded])
  function adjust(q:string){
    search(q)
    const result=findTeams(q)[0]
    select(result?.team.id??teams[0].id)
    setTool(result?.tool)
    expand(false)
  }
  function shift(n:number){
    const target=results[pick(position+n,results.length)]
    act(target.team.id,target.tool)
  }
  const lang=en?'en':'pl'
  return <section id="examples" ref={section} data-current-team={active?.id} className="te" aria-labelledby="team-explorer-title" tabIndex={-1}>
    <div className="te-intro">
      <div>
        <span className="ba-eyeline"><Layers size={17}/>{t('B-AI gotowy do wdrożenia','B-AI is ready to deploy')}</span>
        <h2 id="team-explorer-title">{t('Cyfrowi pracownicy dla Twojej firmy','Digital employees for your business')}</h2>
      </div>
      <p>{t('Wybierz zadanie albo wpisz nazwę programu. Zobacz, co B-AI może przejąć, z jakich danych skorzysta i jaką decyzję zostawi Twojemu zespołowi.','Pick a task or search for a tool. See what B-AI can handle, which data it needs and what your team gets to decide.')}</p>
    </div>
    <div className="te-finder">
      <div className="te-search">
        <Search aria-hidden="true" size={19}/>
        <input type="search" value={query} data-testid="team-search" onChange={e=>adjust(e.target.value)}
          placeholder={t('Szukaj, np. spedycja, CRM, InPost…','Search freight, CRM, Shopify…')} maxLength={70} onKeyDown={e=>{if(e.key==='Escape')adjust('')}}
          aria-label={t('Znajdź proces lub narzędzie','Find a task or a tool')} autoComplete="off"/>
        {query&&<button onClick={()=>adjust('')} type="button" aria-label={t('Wyczyść','Clear search')}><X size={19}/></button>}
      </div>
      <span className="te-count" role="status">{query?t('Pasujące obszary','Matching areas')+' · '+results.length:t(teams.length+' obszarów · '+toolCount+' narzędzi i formatów',teams.length+' areas · '+toolCount+' tools and formats')}</span>
      <div className="te-pager">
        <button type="button" aria-label={t('Poprzedni przykład','Previous example')} disabled={results.length<2} onClick={()=>shift(-1)}><ChevronLeft size={17}/></button>
        <button type="button" aria-label={t('Następny przykład','Next example')} disabled={results.length<2} onClick={()=>shift(1)}><ChevronRight size={17}/></button>
      </div>
    </div>
    {active?<div className="te-library">
      <div className="te-filter" data-expanded={expanded}>
        <div className="te-areas" role="group" id="te-areas" ref={row} aria-label={t('Obszar pracy','Business area')}>
          {results.map(({team,tool:match})=><button type="button" key={team.id} data-team={team.id} aria-pressed={team.id===active.id}
            onClick={()=>act(team.id,match)}>{team.title[index]}</button>)}
        </div>
        {results.length>1&&<button type="button" className="te-expand" aria-expanded={expanded} aria-controls="te-areas"
          onClick={()=>expand(v=>!v)} aria-label={t('Pokaż lub zwiń listę działów','Expand or collapse the list of departments')}><ChevronDown size={18}/></button>}
      </div>
      <div className="te-decision" data-testid="team-brief" data-active={active.id}>
        <div className="te-work">
          <div className="te-pitch" aria-live="polite">
            <h3>{active.question[index]}</h3>
            <p>{active.scope[index]}</p>
          </div>
          <div className="te-links">
            <button type="button" data-testid="team-ask" className="day-light" disabled={actions.busy}
              onClick={()=>actions.ask(questionFor(active,en,chosen))}>
              <MessageCircle size={16}/>{chosen?t('Zapytaj o ','Ask about ')+chosen:t('Zapytaj w czacie','Ask in chat')}
            </button>
            <a className="day-link" data-testid="team-learn" href={operationPath(lang,active.guide)}>
              {t('Zobacz przebieg','See the workflow')}<ArrowRight size={16}/>
            </a>
          </div>
        </div>
        <div className="te-signal" key={active.id}>
          <div className="te-stack" aria-hidden="true">
            <span className="te-ring"/><span className="te-ring"/>
            {/* A local, pre-sized WebP file, also served by the standalone Vite build. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img width="156" height="123" alt="" loading="lazy" decoding="async" src={near?'/bai/work/'+active.scene+'-0.webp':'/bai/orbit.svg'}/>
          </div>
          <div className="te-ticket">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <span><img src="/bai/orbit.svg" width="22" height="22" alt="" loading="lazy"/>{t('Wiadomość od B-AI','From B-AI')}<i>{t('Przykład','Example')}</i></span>
            <strong>{active.event[index]}</strong>
            <p>{active.insight[index]}</p>
          </div>
        </div>
        <div className="te-platforms">
          <p>{t('Z jakich narzędzi korzystasz?','Which tools do you use?')}</p>
          <div className="te-tags" role="group" aria-label={t('Wybierz narzędzie do rozmowy','Choose a tool to discuss')}>
            {active.tools.map(name=><button type="button" key={name}
              onClick={()=>{setTool(chosen===name?undefined:name);if(name!==chosen)baiEvent('bai_tool_select')}} aria-pressed={chosen===name}>
              <Brand name={name} near={near}/>{name}{chosen===name&&<Check size={15}/>}</button>)}
          </div>
          <div className="te-note">
            <small>{t('To przykładowe połączenia. Zakres ustalamy według wersji programu, dostępu do danych i zasad dostawcy.','These are possible connections. Features depend on your software version, data access and provider terms.')}</small>
            {chosen&&<button type="button" className="day-link" disabled={actions.busy} onClick={()=>actions.ask(questionFor(active,en,chosen))}>
              {t('Omów połączenie z ','Discuss connecting ')+chosen}<ArrowRight size={16}/></button>}
          </div>
        </div>
      </div>
    </div>:<div className="te-missing">
      <h3>{t('Pracujesz na własnym programie?','Using a custom tool?')}</h3>
      <p>{t('Napisz, co do niego trafia i jaki wynik chcesz dostać. Sprawdzimy, czy wystarczy wymiana plików, czy potrzebne będzie stałe połączenie.','Tell us what goes in and what you want out. We will check whether file exchange is enough or a live connection would help.')}</p>
      <button type="button" className="day-light" disabled={actions.busy} onClick={()=>actions.ask(t('Chcę połączyć własny system z B-AI. Jakie informacje będą potrzebne?','I want to connect my own software to B-AI. What do you need to know?'))}>{t('Porozmawiaj o swoim systemie','Discuss your system')}</button>
      <button type="button" className="day-link" onClick={()=>adjust('')}>{t('Wróć do przykładów','Back to examples')}</button>
    </div>}
    <div className="te-more">
      <a href={operationPath(lang)}><ChartNoAxesCombined size={17}/>{t('Programy dla firm','Business software')} · {areaKeys.length} {t('procesów','workflows')} <ArrowRight size={16}/></a>
      <button type="button" onClick={()=>actions.show({map:true})}>{t('Pokaż mapę firmy','Open the company map')}<ArrowRight size={16}/></button>
    </div>
  </section>
}
