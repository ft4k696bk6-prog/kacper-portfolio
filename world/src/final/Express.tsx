import { chapterMeta } from '../perspective/chapters'
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type CSSProperties } from 'react'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Braces, CarFront, ChevronLeft, ChevronRight, CirclePlay,
  CodeXml, Download, HousePlug, LayoutGrid, Mail, Orbit, Scan, WalletCards, Workflow,
} from 'lucide-react'
import { cvDownload } from '@/lib/cv-download'
import { SocialLinks } from '../perspective/SocialLinks'
import { EngineeringHeader } from '../engineering/EngineeringHeader'
import { casePath, engineeringPath, worldPath } from '../engineering/bridge'
import { read, write } from '../data'
import { identity, selectedWork } from '../work'
import { findProject, nameFor, projectImage, states, techName, tx, type Tech } from '../museum/registry'
import '../fonts.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-ext-500.css'
import './express.css'

// Exhibit links are editorial selections. Descriptions, chapter URLs and evidence stay in the shared catalogues.
const guide = [
  ['b-crm', Workflow, 'Systemy CRM~CRM design', '#87d7ff', ['next', 'ts', 'pg', 'rls']],
  ['cardevo', WalletCards, 'Produkt i UX~Product & UX', '#cbec72', ['next', 'apple', 'google', 'qr']],
  ['starcars', CarFront, 'Integracje API~API integration', '#ffa477', ['react', 'nbp', 'three', 'gsap']],
  ['energy', HousePlug, 'Wdrożenie CRM~CRM rollout', '#ffcf77', ['crm', 'meta']],
  ['b-ai', Orbit, 'Cyfrowi pracownicy~Digital workers', '#a8bdfb', ['gmail', 'react']],
  ['leasing', Braces, 'Full stack', '#7fe1d4', ['react', 'ts', 'vitest', 'hono', 'drizzle']],
] as const
const exhibits = guide.map(([key, Icon, label, color, tools]) => {
  const item = findProject(key)
  return {
    item,
    Icon,
    label,
    color,
    tools: (tools as readonly Tech[]).filter((tool) => item.tech.includes(tool)),
  }
})
const two = (n: number) => String(n).padStart(2, '0')
const target = { target: '_blank', rel: 'noopener noreferrer' }
const positions = new Map<string, number>()

function readScreen(restore: boolean) {
  const offline = location.hash.startsWith('#/express') ||
    location.protocol === 'file:' ||
    (location.pathname.endsWith('.html') && !location.pathname.endsWith('index.html'))
  const legacy = offline || /^\/express\/?$/.test(location.pathname)
  const values = new URLSearchParams(offline ? location.hash.split('?')[1] : location.search)
  const i = exhibits.findIndex(({ item }) => item.id === values.get('project'))
  let id = history.state?.rxEntry as string | undefined
  if (!id) {
    id = crypto.randomUUID?.() || Math.random().toString(36).slice(2)
    history.replaceState({ ...history.state, rxEntry: id }, '')
  }
  return { i, id, offline, legacy, en: location.pathname.startsWith('/en/'), restore, direction: 0 }
}

function Portrait() {
  return (
    <div className="rx-portrait" aria-hidden="true">
      <img width="750" height="938" src="/work/kacper.webp" alt="" fetchPriority="high" />
    </div>
  )
}

function Express() {
  const [legacyEn, language] = useState(() => !read('pl', true))
  const [screen, setScreen] = useState(() => readScreen(true))
  const { i, offline, legacy } = screen
  const en = legacy ? legacyEn : screen.en
  const active = exhibits[i],
    profile = !active
  const p = active?.item
  const t = (s: string) => tx(s, en)
  const stage = useRef<HTMLElement>(null)
  const selected = selectedWork(!en).find((x) => x.title === p?.name)
  const heading = p ? nameFor(p, en) : 'AI & Systems Implementation Engineer'
  const route = (path: string) => offline ? '#' + path : path
  const catalog = legacy ? route('/technical/') : engineeringPath(en, 'technical')
  const tech = (suffix: string) => catalog + '?' + suffix
  const address = (index: number) => {
    const project = exhibits[index]?.item.id
    return legacy
      ? route('/express/' + (project ? '?project=' + project : ''))
      : engineeringPath(en, 'express', project)
  }
  const engineerCase = !offline && p ? casePath(en, p.id) : undefined
  const technicalCase = p && (legacy ? tech('case=' + p.id) : engineeringPath(en, 'technical', p.id))
  const tryBai = p?.id === 'b-ai' && !offline
  const simulation = tryBai ? (en ? '/en/b-ai/' : '/b-ai/') : p?.game
    ? (legacy ? route('/' + p.game + '/') : worldPath(p.id))
    : tech('code=leasing')
  const bg = { '--project': active?.color || '#86adff' } as CSSProperties

  function rememberPosition() {
    positions.set(screen.id, window.scrollY)
    if (positions.size > 80) {
      const oldest = positions.keys().next()
      if (!oldest.done) positions.delete(oldest.value)
    }
  }

  function visit(next: number, event?: MouseEvent<HTMLAnchorElement>) {
    if (event?.metaKey || event?.ctrlKey || event?.shiftKey || event?.altKey) return
    event?.preventDefault()
    if (next === i) return
    rememberPosition()
    const { rxEntry: _old, ...parent } = history.state || {}
    history.pushState(parent, '', address(next))
    const direction = next === -1 ? -1 : i === -1 || next > i ? 1 : -1
    setScreen({ ...readScreen(false), direction })
  }

  useEffect(() => {
    function back() {
      if (!location.hash.startsWith('#/express') && !/^\/(?:express|(?:en\/)?engineering\/express)\/?$/.test(location.pathname)) return
      setScreen(readScreen(true))
    }
    function key(e: KeyboardEvent) {
      if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return
      if (document.querySelector('dialog[open]')) return
      const origin = e.target
      if (origin instanceof HTMLElement && (origin.isContentEditable || origin.closest('header') || /^(INPUT|SELECT|TEXTAREA)$/.test(origin.tagName))) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Escape') {
        if (e.key === 'Escape' && i === -1) return
        e.preventDefault()
        if (e.key === 'ArrowRight') visit(i === exhibits.length - 1 ? -1 : i + 1)
        if (e.key === 'ArrowLeft') visit(i === -1 ? exhibits.length - 1 : i - 1)
        if (e.key === 'Escape') visit(-1)
      }
    }
    function record() { rememberPosition() }
    window.addEventListener('keydown', key)
    window.addEventListener('popstate', back)
    window.addEventListener('scroll', record, { passive: true })
    window.addEventListener('pagehide', record)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('popstate', back)
      window.removeEventListener('scroll', record)
      window.removeEventListener('pagehide', record)
    }
  }, [screen])

  useEffect(() => {
    document.documentElement.lang = en ? 'en' : 'pl'
    document.title = (profile ? '' : heading + ' · ') + chapterMeta('express', en).title
    write('pl', !en)
  }, [en, heading, profile])

  useLayoutEffect(() => {
    window.scrollTo({ top: screen.restore ? (positions.get(screen.id) ?? 0) : 0, behavior: 'instant' })
    if (!screen.restore) stage.current?.querySelector('h1')?.focus({ preventScroll: true })
  }, [screen.id])

  const source = tryBai ? (en ? '/en' : '') + '/case-studies/b-ai' : p && (p.url || p.sources[0])
  return (
    <div className="rx" style={bg} data-view={profile ? 'author' : 'case'} data-direction={screen.direction}>
      <EngineeringHeader mode="express" en={en} onLanguage={legacy ? language : undefined} project={p?.id} />
      <main className="rx-panel" ref={stage} aria-label={heading}>
        {profile ? (
          <section className="rx-author rx-fade">
            <Portrait />
            <div className="rx-bio">
              <p className="rx-kicker"><span />Kacper Bernecki</p>
              <h1 tabIndex={-1}>AI &amp; Systems <span>Implementation Engineer</span></h1>
              <p className="rx-intro">
                {t('Wdrażam systemy AI, integracje API i automatyzacje procesów. Przeprowadzam je od ustalenia wymagań po uruchomienie produkcyjne.~I implement AI systems, API integrations and workflow automation, from requirements through production rollout.')}
              </p>
              <div className="rx-downloads" role="group" aria-label={t('Życiorys w dwóch językach~CV in two languages')}>
                <a className="rx-primary" {...cvDownload(en)}>
                  <Download aria-hidden />
                  {t('Pobierz CV~Download CV')} <span>{en ? 'EN' : 'PL'}</span>
                </a>
                <a className="rx-alt-cv" {...cvDownload(!en)} aria-label={t('Pobierz CV po angielsku~Download CV in Polish')}>
                  CV {en ? 'PL' : 'EN'} <ArrowUpRight aria-hidden />
                </a>
              </div>
              <nav className="rx-contact" aria-label={t('Kontakt~Contact')}>
                <a className="rx-mail" href={'mailto:' + identity.mail} aria-label={identity.mail}>
                  <Mail aria-hidden />
                  <span className="rx-mail-address">{identity.mail}</span>
                  <span className="rx-mail-short">{t('Kontakt~Contact')}</span>
                </a>
                <SocialLinks en={en} inline />
              </nav>
            </div>
          </section>
        ) : (
          <section className="rx-case rx-fade" key={p.id}>
            <div className="rx-case-nav">
              <a href={address(-1)} onClick={(event) => visit(-1, event)}>
                <ArrowLeft aria-hidden /> <span>{t('Wszystkie projekty Express~All Express projects')}</span>
              </a>
              <span className="rx-count" aria-label={t('Pozycja projektu~Project position')}>
                {two(i + 1)} / {two(exhibits.length)}
              </span>
              <a
                href={address(i === 0 ? exhibits.length - 1 : i - 1)}
                onClick={(event) => visit(i === 0 ? exhibits.length - 1 : i - 1, event)}
                aria-label={t('Poprzedni projekt~Previous project')}
              >
                <ChevronLeft aria-hidden />
              </a>
              <a
                href={address((i + 1) % exhibits.length)}
                onClick={(event) => visit((i + 1) % exhibits.length, event)}
                aria-label={t('Następny projekt~Next project')}
              >
                <ChevronRight aria-hidden />
              </a>
            </div>
            <div className="rx-story">
              <p className="rx-kicker">
                <span />
                {t(active.label)}
                <i aria-hidden>/</i>
                {t(states[p.status])}
              </p>
              <h1 tabIndex={-1}>{heading}</h1>
              <p className="rx-intro">{p.id === 'cardevo' || !selected ? t(p.role) : selected.summary}</p>
              <div className="rx-tech">
                {active.tools.map((tool) => (
                  <a href={tech('technology=' + tool)} key={tool}>
                    {techName(tool, en)}
                  </a>
                ))}
              </div>
              <nav className="rx-choices" aria-label={t('Dowody projektu~Project evidence')}>
                <a className="rx-primary" href={simulation}>
                  {p.game ? <CirclePlay aria-hidden /> : <CodeXml aria-hidden />}
                  {tryBai ? t('Wypróbuj B-AI~Try B-AI') : p.game ? t('Uruchom symulację~Launch simulation') : t('Uruchom kod~Run the code')}
                </a>
                {engineerCase && (
                  <a className="rx-secondary" href={engineerCase}>
                    {t('Pełna analiza projektu~Full case study')} <ArrowUpRight aria-hidden />
                  </a>
                )}
                {(!engineerCase || legacy) && technicalCase && (
                  <a className="rx-secondary" href={technicalCase}>
                    {t('Szczegóły techniczne~Technical details')} <ArrowUpRight aria-hidden />
                  </a>
                )}
              </nav>
            </div>
            <div className="rx-visual">
              <a href={source} {...target} className="rx-screen">
                <img
                  src={projectImage(p, en)}
                  alt={p.id === 'b-ai' ? t('Panel B-AI na przykładowych danych~B-AI dashboard with sample data') : heading}
                  width={750}
                  height={422}
                />
              </a>
              <nav aria-label={t('Widoki i źródła~Views and sources')}>
                <a href={source} {...target}>
                  {p.id === 'b-ai'
                    ? t('Czat i panel B-AI~B-AI chat and dashboard')
                    : (source ? new URL(source).hostname : t('Źródło~Source'))}
                </a>
                <a href={route('/museum/?view=layers&project=' + p.id)}>
                  <Scan aria-hidden />
                  {t('Architektura 3D~3D architecture')}
                </a>
              </nav>
            </div>
          </section>
        )}
      </main>
      <footer className="rx-work">
        <div className="rx-title">
          <h2>{t('Wybrane projekty~Selected projects')}</h2>
          <a href={catalog}>
            {t('Katalog techniczny~Technical catalog')} <ArrowRight aria-hidden />
          </a>
        </div>
        <nav aria-label={t('Projekty i kompetencje~Projects and skills')}>
          {exhibits.map(({ item, Icon, color, label }, n) => (
            <a
              key={item.id}
              className="rx-item"
              href={address(n)}
              aria-current={i === n ? 'page' : undefined}
              onClick={(event) => visit(n, event)}
              style={{ '--project': color } as CSSProperties}
            >
              <img src={projectImage(item, en)} width={94} height={59} alt="" loading={n < 3 ? 'eager' : 'lazy'} />
              <div className="rx-item-label">
                <strong>{nameFor(item, en)}</strong>
                <span>{t(label)}</span>
              </div>
              <Icon className="rx-item-icon" aria-hidden />
              <ArrowUpRight className="rx-item-arrow" aria-hidden />
            </a>
          ))}
        </nav>
      </footer>
      {!profile && (
        <div className="rx-mobile-nav">
          <a href={address(-1)} onClick={(event) => visit(-1, event)}>
            <LayoutGrid aria-hidden /> {t('Wróć do profilu~Back to profile')}
          </a>
          <a href={catalog}>{t('Katalog techniczny~Technical catalog')}</a>
        </div>
      )}
    </div>
  )
}

export default Express
