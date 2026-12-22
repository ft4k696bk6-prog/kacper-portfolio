import { PageIdentity } from "./PageIdentity"
import { engineeringPath, projectLinks } from '../engineering/bridge'
import { resourcePath } from '@/content/decision-resources'
import { projectPreview } from '@/lib/project-preview'
import { automationRoutes } from '@/content/automation-routes'
import { EngineeringModes } from '../engineering/EngineeringHeader'
import { Line } from './Line'
import { Activity, useEffect, useState, lazy, Suspense, memo } from 'react'
import '../../business/styles.css'
import { NavigationProvider } from '../../business/registry'
import { LanguageProvider } from '@/contexts/LanguageContext'
import { cvDownload } from '@/lib/cv-download'
import { SiteFooter as Footer } from '@/components/SiteFooter'
import { AnalyticsConsent } from '@/components/AnalyticsConsent'
import OriginalBusiness from '@/components/BusinessHome'
import OriginalEngineering, {CaseArticle, EngineeringIdentity} from '../engineering/Engineering'
import { homeMeta, isContact, returnPage, type PageData, type View } from './navigation'
import { BusinessIdentity } from './BusinessIdentity'
import { RelatedReading } from './RelatedReading'
import { Overlay } from './Overlay'
import { SiteHeader } from './SiteHeader'
import ContactPanel from '@/components/ContactPanel'
import './restoration.css'
export { allPaths, sitemap } from '../../business/registry'
export { pageAt,homeMeta } from './navigation'
const Assistant=lazy(()=>import('@/components/AIMascotAssistant').then(m=>({default:m.AIMascotAssistant})))
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { usePerspectiveDecode } from './decode'
import { ClientMarquee } from './ClientMarquee'
import './portfolio.css'
import './hero.css'
import Projects from './Projects'
import { ProjectOrbit } from './ProjectOrbit'
import { Backdrop } from './Backdrop'
import './themes.css'
import { useFloatingProjects } from './useFloatingProjects'
import './current.css'

const BusinessHome=memo(OriginalBusiness)
const Engineering=memo(OriginalEngineering)
const SiteFooter=memo(Footer)
const StableHome=memo(Home)
type Perspective = { engineering: boolean; en: boolean }

const copy = {
  pl: {
    business: {
      signature: 'Strony WWW / CRM / automatyzacje / reklamy',
      title: ['Od pomysłu', 'do biznesu.'],
      intro: 'Tworzę strony, aplikacje i CRM. Łączę je z reklamami i automatyzuję obsługę klientów.',
    },
    engineering: {
      signature: 'TypeScript / Python / React / PostgreSQL',
      title: ['AI & Systems', 'Implementation Engineer'],
      intro: 'Wdrażam systemy AI, integracje API i automatyzacje procesów — od wymagania do działania na produkcji.',
    },
  },
  en: {
    business: {
      signature: 'Websites / CRM / Advertising / Automation',
      title: ['From idea', 'to business.'],
      intro: 'I build websites, web apps and CRM systems in Poland and automate customer enquiries.',
    },
    engineering: {
      signature: 'TypeScript / Python / React / PostgreSQL',
      title: ['AI & Systems', 'Implementation Engineer'],
      intro: 'I implement AI systems, API integrations and workflow automation — from requirements to production.',
    },
  },
}

const site = ''
const contact = (en: boolean) => site + (en ? '/en/contact' : '/kontakt')

function Portrait({ en, engineering }: Perspective) {
  const scene = useFloatingProjects()
  const tech = en ? '/en/engineering/' : '/engineering/'
  const examples = [
    ['StarCars', 'tileStarCars', 'starcars', 'starcars-live-current', en ? '/en/case-studies/starcars' : '/case-studies/starcars'],
    ['Isto Kebab', 'tileIsto', 'isto', 'isto-live-nov08', en ? '/en/projects/isto-kebab-strona' : '/realizacje/isto-kebab-strona'],
    ['B-CRM', 'tileCrm', 'crm', 'bcrm-admin-dashboard', en ? '/en/case-studies/b-crm' : '/case-studies/b-crm'],
  ]
  return (
    <div className="heroScene" ref={scene}>
      <div className="portrait" data-portfolio-portrait data-build="trace">
        <img srcSet="/images/portrait-480.webp 480w, /images/portrait-768.webp 768w, /images/portrait-1024.webp 1024w"
          sizes="(max-width:767px) min(86vw,410px), (max-width:1023px) 40vw, min(41vw,560px)"
          src="/images/profile-3-cutout.png" alt={en ? 'Portrait of Kacper Bernecki' : 'Portret Kacpra Berneckiego'} width="1024" height="1280" fetchPriority="high"/>
      </div>
      <ProjectOrbit en={en}/>
      {examples.map(([name, tile, slug, image, path]) => (
        <a key={slug} data-build="trace" href={engineering && slug !== 'isto' ? tech + (slug === 'crm' ? 'b-crm/' : 'starcars/') : site + path} className={'heroTile ' + tile} data-portfolio-tile={slug}>
          <div className="tileVisual"><img {...projectPreview('/images/projects/' + image + '.jpg', 'tile')} alt="" width="640" height="400" /></div>
          <div className="tileCaption"><strong>{name}</strong></div>
        </a>
      ))}
      <a data-build="trace" href={engineering ? tech + 'cardevo/' : site + (en ? '/en' : '') + '/case-studies/cardevo'} className="tileCardevo" data-portfolio-tile="cardevo" aria-label="Cardevo">
        <div className="cardevoArtwork" data-portfolio-art="cardevo">
          <div className="cardevoCutout">
            <img {...projectPreview('/images/projects/cardevo-website-r2.jpg', 'tile')} alt="" width="1500" height="913" draggable={false}/>
          </div>
        </div>
      </a>
      <button type="button" className="tile-reset" aria-label={en ? 'Reset project positions' : 'Przywróć układ projektów'}>
        <RotateCcw size={17} aria-hidden />
      </button>
    </div>
  )
}

function Home({ engineering, en }: Perspective) {
  const main = usePerspectiveDecode(engineering, en)
  useEffect(() => {
    const theme = main.current!.closest('.view-theme')!
    // Make room for the bottom action row before revealing the fixed chat
    // launcher. Observe the next section instead of reading layout on scroll.
    const chat = new IntersectionObserver(([entry]) => {
      theme.toggleAttribute('data-hero-busy', !entry.isIntersecting && entry.boundingClientRect.top > 0)
    }, { rootMargin: '0px 0px -64px' })
    chat.observe(main.current!.querySelector('#collaborations')!)
    return () => { chat.disconnect(); theme.removeAttribute('data-hero-busy') }
  }, [main])
  const language = copy[en ? 'en' : 'pl']
  const active = engineering ? language.engineering : language.business
  const alternate = engineering ? language.business : language.engineering
  return (
    <>
      <main ref={main} className="studio">
        <Backdrop engineering={engineering}/>
        {engineering && <EngineeringModes en={en} mode="profile"/>}
        <section id="home" className="hero" aria-labelledby="hero-title">
          <div className="heroCopy">
            <p className="eyebrow" data-build="fade"><Line value={active.signature} other={alternate.signature}/></p>
            <h1 id="hero-title">
              {active.title.map((line, i) => <Line key={i} value={(i ? ' ' : '') + line} other={alternate.title[i]}/>)}
            </h1>
            <p className="intro" data-build="trace"><Line value={active.intro} other={alternate.intro}/></p>
            <div className="actions">
              <a className="primary" href={contact(en)} data-build="trace">
                <span data-decode className="wide-action">{engineering ? (en ? 'Get in touch' : 'Skontaktuj się') : en ? 'Request a quote' : 'Zapytaj o wycenę'}</span>
                <span data-decode className="small-action">{engineering ? (en ? 'Contact' : 'Kontakt') : en ? 'Get a quote' : 'Wycena'}</span>
              </a>
              <a className="secondary" href="#projects" data-build="trace">
                <span data-decode className="wide-action">{en ? 'View projects' : engineering ? 'Zobacz projekty' : 'Zobacz realizacje'}</span>
                <span data-decode className="small-action">{en ? 'Projects' : engineering ? 'Projekty' : 'Realizacje'}</span>
              </a>
              <a className="secondary" {...(engineering ? cvDownload(en) : { href: '#cennik' })} data-build="trace">
                <span data-decode className="wide-action">{engineering ? (en ? 'Download CV' : 'Pobierz CV') : en ? 'See pricing' : 'Sprawdź ceny'}</span>
                <span data-decode className="small-action">{engineering ? (en ? 'Get CV' : 'Pobierz CV') : en ? 'Pricing' : 'Cennik'}</span>
              </a>
            </div>
          </div>
          <Portrait en={en} engineering={engineering}/>
        </section>
        <ClientMarquee en={en} engineering={engineering}/>
        <Projects en={en} engineering={engineering}/>
        <Sections engineering={engineering} en={en}/>
      </main>
    </>
  )
}

// The second section tree is mounted only on its first visit. Returning
// to either view preserves open offers, filters and running examples.
function Sections({engineering,en}:Perspective){
  const [first] = useState(engineering)
  const [both,setBoth]=useState(false)
  useEffect(()=>{ if(first!==engineering)setBoth(true) },[first,engineering])
  return <>
    {(!engineering || !first || both) && <div hidden={engineering} className="restored"><BusinessHome en={en}/></div>}
    {(engineering || first || both) && <div hidden={!engineering}><Engineering en={en}/></div>}
  </>
}

function Detail({page,parent}:{page:PageData;parent?:boolean}){
  const {path,content,caseId,en,search}=page
  const project = projectLinks(path, en)
  const productPage=project?.slug==='b-ai' && !caseId
  const [mounted,setMounted]=useState(false)
  useEffect(()=>setMounted(true),[])
  const home=(en?'/en/':'/')+(page.engineering?'engineering/':'')
  return <>
    <PageIdentity page={page}/>
    {productPage ? null : project ? <nav className="return-line case-navigation" aria-label={en ? 'Project navigation' : 'Nawigacja projektu'}>
      <a href={home + (caseId ? '#technical-projects' : '#projects')} data-return-projects="">
        <ArrowLeft size={16} aria-hidden />{en ? 'All projects' : 'Wszystkie projekty'}
      </a>
      <a href={caseId ? project.business : project.engineering}>
        {caseId ? (en ? 'Business case' : 'Wersja biznesowa') : (en ? 'Engineering case' : 'Wersja techniczna')}
        <ArrowRight size={16} aria-hidden />
      </a>
    </nav> : <nav className="return-line" aria-label={en ? 'Return navigation' : 'Powrót do strony'} data-workers={path === automationRoutes.workers[en ? 'en' : 'pl'] || undefined}>
      <a href={home} onClick={e=>{if(parent && !e.metaKey && !e.ctrlKey && !e.shiftKey){e.preventDefault();returnPage()}}}>
        {parent ? (en?'Back':'Wróć') : (en?'Home':'Strona główna')}
      </a>
    </nav>}
    {caseId?<main className="direct-case"><CaseArticle en={en} caseId={caseId}/></main>:
      <div className="restored">
        {isContact(path)? <main className="direct-contact">
          <h1>{en?'Contact & booking':'Kontakt i rezerwacja'}</h1>
          <ContactPanel key={mounted ? location.href : path} en={en} url={path+search} booking={mounted && /^#(booking|kalendarz)$/.test(location.hash)} close={parent?returnPage:()=>location.assign(home)}/>
        </main> : content}
      </div>}
    {!productPage && <RelatedReading path={path}/>}
  </>
}

export default function Portfolio({engineering,en,view}: Perspective & {view?:View}){
  const base=(en?'/en':'')+(engineering?'/engineering':'') || '/'
  const {page,panel,parent}=view ?? {page:{en,engineering,path:base,search:'',meta:homeMeta(en,engineering)}} as View
  const detail=!!(page.content || page.caseId)
  // Activity keeps an existing conversation across pages. Avoid loading the
  // separate portfolio assistant until the first page that actually uses it.
  const hideAssistant=page.engineering || projectLinks(page.path, page.en)?.slug === 'b-ai' ||
    /^\/(?:programy-dla-firm|en\/business-software)(?:\/|$)/.test(page.path) ||
    page.path === resourcePath('market',page.en) || page.path === automationRoutes.workers[page.en ? 'en' : 'pl']
  const [assistantMounted,mountAssistant]=useState(false)
  useEffect(()=>{ if(!hideAssistant)mountAssistant(true) },[hideAssistant])
  const [lastHome,rememberHome]=useState<PageData|null>(detail?null:page)
  if(!detail && (lastHome?.path!==page.path || lastHome.en!==page.en))rememberHome(page)
  const [stack,setStack]=useState<View[]>([])
  // A bounded stack keeps the last two subpages alive across Back and Forward.
  const keyOf=(p:PageData)=>p.path+p.search
  // Unmount the interactive workspace when navigating away. A hidden copy
  // would keep scroll listeners and duplicate chat, form and anchor IDs.
  const retained=stack.filter(({page:previous})=>keyOf(previous)!==keyOf(page)
    && !/^\/(?:en\/)?case-studies\/b-ai\/?$/.test(previous.path)
    && !/^\/(?:programy-dla-firm|en\/business-software)(?:\/|$)/.test(previous.path)).slice(-2)
  if(detail && view && stack.at(-1)?.page!==page)setStack([...retained,view])
  const entries=detail && view ? [...retained,view] : []
  const menuURL=page.path+(page.search?page.search+'&':'?')+'menu=1'
  return <NavigationProvider pathname={page.path} search={page.search}>
    <LanguageProvider key={en?'en':'pl'} initialLang={en?'en':'pl'}>
      <div className="view-theme" data-mode={page.engineering ? 'engineering' : 'business'}>
      <SiteHeader page={page} menuURL={menuURL} menuOpen={panel?.kind==='menu'}/>
      {!detail && (page.engineering ? <EngineeringIdentity en={page.en}/> : <BusinessIdentity en={page.en}/>)}
      {lastHome && <div hidden={detail} className="portfolio-home">
        <StableHome en={lastHome.en} engineering={lastHome.engineering}/>
      </div>}
      {entries.map(item=><div hidden={item.page!==page} key={keyOf(item.page)} className="portfolio-detail" data-study={projectLinks(item.page.path,item.page.en)?.slug}>
        <Detail page={item.page} parent={item.parent}/>
      </div>)}
      <SiteFooter/>
      <div className="restored">
        <AnalyticsConsent/>
        {assistantMounted && <Activity mode={hideAssistant ? 'hidden' : 'visible'}>
          <Suspense fallback={null}><Assistant/></Suspense>
        </Activity>}
      </div>
      {panel && panel.kind!=='menu' && <Overlay key={panel.url} panel={panel} page={page}/>}
      </div>
    </LanguageProvider>
  </NavigationProvider>
}
