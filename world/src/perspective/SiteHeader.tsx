import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Globe2, Mail } from 'lucide-react'
import { engineeringPath, projectLinks } from '../engineering/bridge'
import { experiencePath } from '../routes'
import { closeMenu, type PageData } from './navigation'
import { Directory } from './Directory'
import './site-header.css'

const contact = (en: boolean) => en ? '/en/contact' : '/kontakt'

type WorldControls = { ready: boolean; reflow: (height: number) => void; language: (en: boolean) => void }
type Props = { page: PageData; menuURL?: string; menuOpen?: boolean; world?: WorldControls }

export function SiteHeader({ page, menuURL, menuOpen: urlMenuOpen = false, world }: Props) {
  const {en,engineering,meta}=page
  const [worldMenuOpen, setWorldMenuOpen] = useState(false)
  const menuOpen = world ? worldMenuOpen : urlMenuOpen
  const head = useRef<HTMLElement>(null)
  const onReflow = world?.reflow
  const inWorld = !!world
  useLayoutEffect(() => {
    if (!onReflow || !head.current) return
    const node = head.current
    const measure = () => onReflow(node.offsetHeight)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [onReflow])
  const project = projectLinks(page.path, en)
  const destination = project?.world ?? experiencePath
  // Preserve the locale even if the native link is activated before React hydrates.
  const worldHref = destination === experiencePath ? destination + (en ? '?lang=en' : '?lang=pl') : destination
  const base = en ? '/en/' : '/'
  const suffix = engineering ? 'engineering/' : ''
  const local=(url:string|undefined, fallback:string)=>url ? url.replace(/^https:\/\/bernecki\.dev/,'') || '/' : fallback
  const polish=local(meta.languages['pl-PL']||meta.languages.pl, '/'+suffix)
  const english=local(meta.languages.en||meta.languages['en-US'], page.path.startsWith('/poradniki')?'/en/guides':'/en/'+suffix)
  const toggle = useRef<HTMLAnchorElement>(null)
  const restoreFocus = useRef(false)
  const inside = useRef(false)
  const closing = useRef(false)
  const query = new URLSearchParams(page.search)
  query.delete('menu')
  const cleanURL = page.path + (query.size ? '?' + query.toString() : '')

  const dismiss = useCallback((restore = true) => {
    if (closing.current) return
    closing.current = true
    restoreFocus.current = restore
    if (inWorld) setWorldMenuOpen(false)
    else closeMenu()
  }, [inWorld])

  useEffect(() => {
    if (!menuOpen) {
      closing.current = false
      if (restoreFocus.current || inside.current) toggle.current?.focus({ preventScroll: true })
      restoreFocus.current = false
      inside.current = false
      return
    }
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault()
        dismiss()
      }
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [menuOpen, dismiss])

  return (
    <header
      ref={head}
      className="site-nav"
      data-world-header={inWorld ? '' : undefined}
      data-world-ready={world?.ready}
      inert={world && !world.ready}
      aria-hidden={world ? !world.ready : undefined}
      data-directory-open={menuOpen}
      onBlur={event => {
        if (menuOpen && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          inside.current = false
          dismiss(false)
        }
      }}
    >
      <div className="site-nav-row">
        <a className="signature" href={base+suffix+"#home"}>
          <span className="brand-mark">KB</span>
          <span>Kacper Bernecki</span>
        </a>
        <nav className="perspectives" aria-label={en ? 'Perspective' : 'Perspektywa'}>
          <a href={project?.business ?? base} aria-current={world || engineering ? undefined : 'page'}>Business</a>
          <a href={project?.engineering ?? engineeringPath(en)} aria-current={!world && engineering ? 'page' : undefined}>Engineering</a>
          <a href={worldHref} data-destination={destination} title="Bernecki World" aria-current={world ? 'page' : undefined} onClick={world ? event => {
            if (!(event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)) {
              event.preventDefault()
              if (menuOpen) dismiss(false)
            }
          } : undefined}><Globe2 size={16} aria-hidden />World</a>
        </nav>
        <div className="site-tools">
          <nav className="nav-language" aria-label={en ? 'Language' : 'Język'}>
            {world ? <>
              <button type="button" lang="pl" aria-current={!en} onClick={() => world.language(false)}>PL</button>
              <button type="button" lang="en" aria-current={en} onClick={() => world.language(true)}>ENG</button>
            </> : <>
              <a href={polish} lang="pl" aria-current={!en && !page.path.startsWith('/uk')}>PL</a>
              <a href={english} lang="en" aria-current={en}>ENG</a>
            </>}
          </nav>
          <a className="header-mail" href={contact(en)}><Mail size={16} aria-hidden/>{en ? 'Contact' : 'Kontakt'}</a>
          <a
            ref={toggle}
            className="menu-toggle"
            role="button"
            aria-label={menuOpen ? (en ? 'Close menu' : 'Zamknij menu') : 'Menu'}
            aria-expanded={menuOpen}
            aria-controls="site-directory"
            href={world ? '#site-directory' : menuOpen ? cleanURL : menuURL}
            onClick={event => {
              if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
              if (menuOpen) {
                event.preventDefault()
                dismiss()
              } else if (world) {
                event.preventDefault()
                setWorldMenuOpen(true)
              }
            }}
            onKeyDown={event => {
              if (event.key === ' ') {
                event.preventDefault()
                event.currentTarget.click()
              }
            }}
          >
            <span className="directory-toggle-icon" aria-hidden="true"><i /><i /><i /></span>
          </a>
        </div>
      </div>
      <button className="directory-scrim" type="button" aria-hidden="true" tabIndex={-1} onClick={() => dismiss()} />
      <div
        id="site-directory"
        className="directory-panel"
        inert={!menuOpen}
        aria-hidden={!menuOpen}
        onFocusCapture={() => { inside.current = true }}
        onBlur={event => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) inside.current = false
        }}
        onClickCapture={event => {
          const link = event.target instanceof Element && event.target.closest('a[href]')
          if (link && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) {
            inside.current = false
            if (world) setWorldMenuOpen(false)
          }
        }}
      >
        <div className="directory-overflow">
          <Directory en={en} engineering={engineering} world={inWorld} />
        </div>
      </div>
    </header>
  )
}
