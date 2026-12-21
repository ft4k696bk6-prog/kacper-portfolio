import { createRoot, hydrateRoot } from 'react-dom/client'
import { Component, Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { load, watchIntent, prepareBackdrop } from './loaders'
import { chapterMeta } from './perspective/chapters'
import { experiencePath, shareImageMeta, shareLocales, titles, type Route } from './routes'
import { route, pageAt, beginVisit, startHistory, visit, fromProjects, panelAt, restorePosition, type View } from './perspective/navigation'
import { read, write } from './data'
import { resumeAmbient, suspendAmbient } from './sound'
import { switchView, interruptSwitch } from './perspective/switch'
import './shell.css'

const root = document.getElementById('root')!
type Screen = Route & { Page: Awaited<ReturnType<typeof load>>; version: number; view?:View; push?:boolean }
const hubTargets: Record<string, number> = {
  card: 1, ops: 2, star: 3, grid: 4, orch: 5, museum: 6, technical: 6, final: 0, express: 0,
}

function updateDocument(screen: Screen) {
  const html = document.documentElement
  html.dataset.scene = screen.scene
  html.lang = screen.scene === 'portfolio' || screen.scene === 'bai' || screen.engineering ? (screen.en ? 'en' : 'pl') : read('pl', true) ? 'pl' : 'en'
  html.toggleAttribute('data-still', screen.scene !== 'portfolio' && read('still', false))
  const view=screen.view
  const meta = view?.page.meta
  if(view)html.lang=view.page.path.startsWith('/uk')?'uk':view.page.en?'en':'pl'
  let robots=document.head.querySelector<HTMLMetaElement>('meta[name=robots]')
  if(meta?.robots) {
    if(!robots){robots=document.createElement('meta');robots.name='robots';document.head.append(robots)}
    robots.content=meta.robots
  }else robots?.remove()
  const chapter = screen.scene === 'portfolio' ? null : chapterMeta(screen.scene, html.lang === 'en')
  const structured = document.head.querySelector<HTMLScriptElement>('script[data-chapter]')
  if (chapter) {
    const script = structured ?? document.createElement('script')
    script.type = 'application/ld+json'
    script.dataset.chapter = ''
    script.textContent = JSON.stringify(chapter.schema)
    if (!structured) document.head.append(script)
  } else structured?.remove()
  // Keep the Back stack mounted without describing an inactive page to crawlers.
  for (const script of document.querySelectorAll<HTMLScriptElement>('.portfolio-detail script:is([type="application/ld+json"],[data-held-schema])')) {
    const hidden = !!script.closest('.portfolio-detail[hidden]')
    script.toggleAttribute('data-held-schema',hidden)
    script.type=hidden?'application/json':'application/ld+json'
  }
  const title = meta?.title ?? chapter!.title
  const description = meta?.description ?? chapter!.description
  const canonical = meta?.canonical ?? chapter!.canonical
  const imageURL = new URL(meta?.image ?? chapter!.image, 'https://bernecki.dev').href
  document.title = title
  for (const [selector, value] of [
    ['name="description"', description],
    ['property="og:description"', meta?.ogDescription || description],
    ['property="og:title"', meta?.ogTitle || title],
    ['property="og:type"', meta?.ogType || 'website'],
    ['property="og:locale"', html.lang==='uk'?'uk_UA':html.lang==='en'?'en_US':'pl_PL'],
    ['property="og:image"', imageURL],
    ['name="twitter:card"',meta?.twitter||'summary_large_image'],
    ['name="twitter:title"',title],
    ['name="twitter:description"',description],
    ['name="twitter:image"',imageURL],
    ['property="og:url"', canonical],
  ]) document.querySelector<HTMLMetaElement>('meta[' + selector + ']')?.setAttribute('content', value)
  document.querySelectorAll('meta[property="og:image:width"],meta[property="og:image:height"],meta[property="og:image:type"]').forEach(el => el.remove())
  for (const [name, content] of Object.entries(shareImageMeta(imageURL))) {
    const tag = document.createElement('meta')
    tag.setAttribute('property', 'og:' + name)
    tag.content = content
    document.head.append(tag)
  }
  document.querySelectorAll('meta[property="og:locale:alternate"]').forEach(el => el.remove())
  for (const locale of shareLocales(html.lang, meta?.languages ?? chapter?.languages)) {
    const tag = document.createElement('meta')
    tag.setAttribute('property', 'og:locale:alternate')
    tag.content = locale
    document.head.append(tag)
  }
  document.querySelectorAll('link[rel=canonical], link[hreflang]').forEach(el => el.remove())
  for (const [hreflang, href] of [['',canonical], ...Object.entries(meta?.languages ?? chapter?.languages ?? {})]) {
    const link = document.createElement('link')
    link.rel = hreflang ? 'alternate' : 'canonical'
    if (hreflang) link.hreflang = hreflang
    link.href = href
    document.head.append(link)
  }
}

function Recovery() {
  const pl = read('pl', true)
  return <div className="bw-recovery" role="alert">
    <strong>{pl ? 'Nie udało się otworzyć widoku.' : 'This view could not load.'}</strong>
    <a href={location.href} data-retry>{pl ? 'Spróbuj ponownie' : 'Try again'}</a>
    <a href={experiencePath}>World Hub</a>
  </div>
}
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <Recovery /> : this.props.children }
}

function ExperienceShell({ initial }: { initial: Screen }) {
  const [screen, setScreen] = useState(initial)
  const [portal, setPortal] = useState<{ label: string; phase: 'in' | 'covered' | 'out' | 'slow' | 'error'; still: boolean; flight: boolean } | null>(null)
  const mounted = useRef(initial)
  const sequence = useRef(0)
  const pending = useRef<AbortController | null>(null)

  useLayoutEffect(() => {
    const prev = mounted.current
    mounted.current = screen
    if(screen===initial && screen.view && location.hash)restorePosition(screen.view,undefined,false)
    if (screen !== initial || screen.scene !== 'portfolio') {
      updateDocument(screen)
      if(screen.view)restorePosition(screen.view,prev.view,!!screen.push)
    }
    if (screen.scene === 'portfolio' || screen.scene === 'bai' || screen.engineering) suspendAmbient()
    else if (prev.scene === 'portfolio' || prev.scene === 'bai' || prev.engineering) resumeAmbient()
    if (prev.scene !== screen.scene && !screen.view) window.scrollTo({ top: 0, behavior: 'instant' })
    if (!pending.current) return
    const signal = pending.current.signal
    let frame = 0, started = false
    const reveal = () => {
      if (started || signal.aborted) return
      started = true
      // Allow the new canvas to reach the compositor before opening the iris.
      frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => {
        setPortal(p => p && { ...p, phase: 'out' })
        const id = setTimeout(() => { setPortal(null); pending.current = null }, 290)
        signal.addEventListener('abort', () => clearTimeout(id))
      }) })
    }
    const waitForWorld = screen.key === 'world' && !location.hash
    if (waitForWorld) window.addEventListener('world:ready', reveal, { once: true, signal })
    const timeout = setTimeout(reveal, waitForWorld ? 2300 : 60)
    return () => { clearTimeout(timeout); cancelAnimationFrame(frame) }
  }, [screen, initial])

  useEffect(() => {
    if (screen.scene !== 'hub' && screen.scene !== 'final' && screen.scene !== 'portfolio') return
    const events = new AbortController()
    watchIntent(events.signal)
    return () => events.abort()
  }, [screen.scene])

  useEffect(() => {
    async function go(url: URL, push: boolean, restart = false) {
      const next = route(url.pathname)
      if (!next) return
      const current = mounted.current
      // The standalone pass preview and the playable district share a
      // bundle, but navigating between them switches the root component.
      const switchPass = current.scene === 'card' && current.key !== next.key
      const switchLocale = (next.scene === 'express' || next.scene === 'technical' || next.scene === 'bai') && current.key !== next.key
      const same = current.scene === next.scene && !switchPass && !switchLocale && !restart
      if (push && !restart && url.href === location.href) {
        if (url.hash) document.querySelectorAll<HTMLElement>('#' + CSS.escape(url.hash.slice(1))).forEach(el => {
          if (!el.closest('[hidden]')) el.scrollIntoView()
        })
        return
      }
      interruptSwitch()
      const panel=panelAt(url)
      const overlay = same && next.scene==='portfolio' && !!panel && !!current.view
      const entry=beginVisit(url,push && !restart,overlay)
      pending.current?.abort()
      pending.current = null
      const version = ++sequence.current
      if (same) {
        setPortal(null)
        if (next.scene === 'hub') window.dispatchEvent(new Event('world:sync'))
        else if (next.scene === 'portfolio') {
          try {
            const view=await visit(url,entry)
            if (version!==sequence.current) return
            if (view.page.redirect) {
              history.replaceState(history.state,'',view.page.redirect)
              return go(new URL(location.href),false)
            }
            switchView(current.view, view, () => {
              if (version===sequence.current) setScreen({ ...current, ...next,engineering:view.page.engineering,en:view.page.en,view,push })
            })
          } catch {
            if(version===sequence.current)setPortal({label:'Bernecki.dev',phase:'error',still:true,flight:false})
          }
        }
        else if (push) window.dispatchEvent(new PopStateEvent('popstate'))
        return
      }
      if (current.scene === 'portfolio') {
        window.dispatchEvent(new Event('homecrew:skip'))
        write('pl', !current.en)
      }
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches || read('still', false)
      const controller = new AbortController()
      const { signal } = controller
      pending.current = controller
      const label = titles[next.scene]
      const show = (phase: 'in' | 'slow' | 'error') => {
        if (!signal.aborted) setPortal({ label, phase, still, flight: current.scene === 'hub' })
      }
      if (current.scene === 'hub') {
        window.dispatchEvent(new CustomEvent('world:depart', {detail: still ? -1 : hubTargets[next.scene]}))
      }
      // Reading views share a header and don't need a World loading transition.
      const reading = (s: Route) => s.engineering || s.scene === 'portfolio' || s.scene === 'bai'
      const instant = reading(current) && reading(next)
      if (instant) setPortal(null)
      else show('in')
      const slow = setTimeout(() => show('slow'), 1250)
      signal.addEventListener('abort', () => clearTimeout(slow))
      try {
        const [Page,view] = await Promise.all([
          load(next.scene, next.key !== 'home'),
          next.scene==='portfolio'?visit(url,entry):undefined,
          prepareBackdrop(next.scene, signal),
          new Promise(resolve => setTimeout(resolve, still || instant ? 0 : current.scene === 'hub' ? 410 : 280)),
        ])
        if (!signal.aborted) {
          setPortal(p => p && { ...p, phase: 'covered' })
          setScreen({ ...next, Page, version,view,push })
        }
      } catch {
        show('error')
      } finally { clearTimeout(slow) }
    }
    const listeners = new AbortController()
    const { signal } = listeners
    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.button || event.metaKey || event.altKey || event.shiftKey || event.ctrlKey) return
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]')
      if (!link || link.target && link.target !== '_self' || link.hasAttribute('download') || link.hasAttribute('data-retry')) return
      const url = new URL(link.href)
      const relatesToProject=url.origin===location.origin && url.hash==='#projects' && !!mounted.current.view?.page.content && !mounted.current.view?.panel
      if((link.hasAttribute('data-return-projects')||relatesToProject) && fromProjects()){
        event.preventDefault()
        history.back()
        return
      }
      if (url.origin==='https://bernecki.dev' && route(url.pathname)) {
        url.protocol=location.protocol
        url.host=location.host
      }
      if (url.origin !== location.origin || !route(url.pathname) || (mounted.current.scene!=='portfolio' && url.pathname === location.pathname && url.hash)) return
      event.preventDefault()
      // Restore the entry that opened this chapter, including any query and scroll state.
      const source = history.state?.bw?.source
      if (source && url.pathname + url.search + url.hash === source) {
        history.back()
        return
      }
      if (mounted.current.scene !== 'portfolio' && url.pathname === experiencePath && !url.search && !url.hash && history.state?.bw?.fromCore) {
        history.back()
        return
      }
      void go(url, true)
    }, { signal })
    window.addEventListener('world:travel', e => {
      const path = (e as CustomEvent<string>).detail
      void go(new URL(path, location.href), true, !path)
    }, { signal })
    window.addEventListener('popstate', () => void go(new URL(location.href), false), { signal })
    return () => { listeners.abort(); pending.current?.abort() }
  }, [])

  const { Page, engineering, en } = screen
  const pl = read('pl', true)
  return <>
    <Boundary key={screen.version}><Suspense><Page engineering={engineering} en={en} transitioned={screen.version !== 0} returning={screen.push === false} portalCovered={!!portal} view={screen.view}/></Suspense></Boundary>
    {portal && <div className="bw-portal" data-phase={portal.phase} data-flight={portal.flight} data-static={portal.still} role="status">
      <div className="bw-ring"><i/><i/><i/></div>
      <span>{portal.label}</span>
      {portal.phase === 'slow' && <button onClick={() => history.back()}>{pl ? 'Ładowanie… Wróć' : 'Loading… Go back'}</button>}
      {portal.phase === 'error' && <Recovery />}
    </div>}
  </>
}

async function start() {
  const first = route(location.pathname) ?? route('/')!
  const initialURL = new URL(location.href)
  const menu = first.scene === 'portfolio' && initialURL.searchParams.get('menu') === '1' ? panelAt(initialURL) : undefined
  if (menu) initialURL.searchParams.delete('menu')
  const [Page,view]=await Promise.all([load(first.scene),first.scene==='portfolio'?pageAt(initialURL).then(page=>({page, panel:menu})):undefined])
  if(view?.page.redirect){location.replace(view.page.redirect);return}
  startHistory(view)
  document.documentElement.dataset.scene = first.scene
  const shell = <ExperienceShell initial={{ ...first, Page, version: 0, view }}/>
  if (root.hasChildNodes() && ((first.scene === 'portfolio' && !location.search) || first.scene === 'bai')) hydrateRoot(root, shell)
  else createRoot(root).render(shell)
}
start().catch(() => createRoot(root).render(<Recovery />))
