import { experiencePath } from '../routes'
import { SocialLinks } from '../perspective/SocialLinks'
import { useEffect, useRef, useState, type MouseEvent, type CSSProperties } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Braces,
  CarFront,
  CodeXml,
  HousePlug,
  Mail,
  Orbit,
  WalletCards,
  Workflow,
  LayoutGrid,
  CirclePlay,
  Scan,
  Globe,
} from 'lucide-react'
import { read, write } from '../data'
import { identity, selectedWork } from '../work'
import { findProject, nameFor, projects, states, techName, tx, type Tech } from '../museum/registry'
import '../fonts.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-ext-500.css'
import './express.css'

// Exhibit links are editorial selections. Descriptions, chapter URLs and evidence stay in the shared catalogues.
const guide = [
  ['b-crm', Workflow, 'Systemy CRM~CRM design', '#87e0ff', ['next', 'ts', 'pg', 'rls']],
  ['cardevo', WalletCards, 'Produkt i UX~Product & UX', '#cbec72', ['next', 'apple', 'google', 'qr']],
  ['starcars', CarFront, 'Integracje API~API integration', '#ffa477', ['react', 'nbp', 'three', 'gsap']],
  ['energy', HousePlug, 'Wdrożenie CRM~CRM rollout', '#ffcf77', ['crm', 'meta']],
  ['b-ai', Orbit, 'AI i automatyzacje~AI & automation', '#bca3fd', ['gmail', 'docker']],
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
const offline =
  location.hash.startsWith('#/express') ||
  location.protocol === 'file:' ||
  (location.pathname.endsWith('.html') && !location.pathname.endsWith('index.html'))
const route = (path: string) => (offline ? '#' + path : path)
const address = (i: number) => route('/express/' + (exhibits[i] ? '?project=' + exhibits[i].item.id : ''))
const current = () => {
  const values = new URLSearchParams(offline ? location.hash.split('?')[1] : location.search)
  return exhibits.findIndex((a) => a.item.id === values.get('project'))
}
const two = (n: number) => String(n).padStart(2, '0')
const target = { target: '_blank', rel: 'noopener noreferrer' }
function Portrait() {
  return (
    <div className="rx-portrait" aria-hidden="true">
      <div className="rx-orbits">
        <svg viewBox="-270 -270 540 540" fill="none" stroke="currentColor">
          <circle r={258} strokeDasharray="1 9" opacity=".42" />
          <circle r={241} opacity=".23" />
          <circle r={208} opacity=".47" />
          <circle r={182} opacity=".15" strokeWidth="16" />
          <circle r={182} strokeDasharray="1 6" opacity=".5" strokeWidth="5" />
          <path d="M-257 0H257 M0 -257V257" opacity=".12" />
          <g className="rx-measure">
            <circle r={241} strokeDasharray="84 510 22 343 160 800" strokeWidth="2" opacity=".82" />
            <circle r={208} strokeDasharray="18 554 122 668" strokeWidth="4" opacity=".9" />
            {[0, 45, 135, 180, 254, 325].map((angle) => (
              <g key={angle} transform={'rotate(' + angle + ')'}>
                <circle cx="241" r="4" fill="currentColor" />
                <path d="M225 0H261M241 -20V20" opacity=".6" />
              </g>
            ))}
          </g>
        </svg>
      </div>
      <img width="750" height="938" src="/work/kacper.webp" alt="" fetchPriority="high" />
    </div>
  )
}
function Express() {
  const [en, language] = useState(() => !read('pl', true)),
    [i, choose] = useState(current)
  const active = exhibits[i],
    profile = !active
  const p = active?.item
  const t = (s: string) => tx(s, en)
  const stage = useRef<HTMLElement>(null)
  const selected = selectedWork(!en).find((x) => x.title === p?.name)
  const heading = p ? nameFor(p, en) : 'Kacper Bernecki'
  const simulation = p && p.game ? route('/' + p.game + '/') : route('/technical/?code=leasing')
  const catalog = route('/technical/')
  const bg = { '--project': active?.color || '#8bdffe' } as CSSProperties
  function visit(n: number, e?: MouseEvent<HTMLAnchorElement>) {
    if (e?.metaKey || e?.ctrlKey || e?.shiftKey || e?.altKey) return
    e?.preventDefault()
    if (n !== i) {
      history.pushState(null, '', address(n))
      choose(n)
    }
  }
  useEffect(() => {
    function back() {
      choose(current())
    }
    function key(e: KeyboardEvent) {
      if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return
      if (e.key === 'ArrowRight') visit(i === exhibits.length - 1 ? -1 : i + 1)
      if (e.key === 'ArrowLeft') visit(i === -1 ? exhibits.length - 1 : i - 1)
      if (e.key === 'Escape') visit(-1)
    }
    window.addEventListener('keydown', key)
    window.addEventListener('popstate', back)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('popstate', back)
    }
  }, [i])
  useEffect(() => {
    document.documentElement.lang = en ? 'en' : 'pl'
    document.title = heading + ' · Recruiter Express — Bernecki World'
    write('pl', !en)
  }, [en, heading])
  useEffect(() => {
    window.scrollTo(0, 0)
    stage.current?.scrollTo(0, 0)
  }, [i])
  return (
    <div className="rx" style={bg} data-view={profile ? 'author' : 'case'}>
      <header className="rx-head">
        <a className="rx-brand" href={route(experiencePath)} aria-label="Bernecki World">
          <img width={36} height={28} src="/mark.svg" alt="" />
          <span>
            BERNECKI <b>WORLD</b>
          </span>
        </a>
        <i />
        <a className="rx-route" href={address(-1)} onClick={(e) => visit(-1, e)}>
          Recruiter Express
        </a>
        <nav>
          <a className="rx-catalog" href={catalog} aria-label="Technical Overview">
            <CodeXml />
            <span>Technical Overview</span>
          </a>
          <button
            className="rx-locale"
            type="button"
            aria-label={t('Przełącz na angielski~Switch to Polish')}
            onClick={() => language(!en)}
          >
            <Globe />
            {en ? 'PL' : 'EN'}
          </button>
          <a className="rx-final" href={route('/final/')}>
            <ArrowLeft /> <span>The Final Core</span>
            <b>{t('Finał~Finale')}</b>
          </a>
        </nav>
      </header>
      <main className="rx-panel" ref={stage} aria-label={heading} aria-live="polite">
        {profile ? (
          <section className="rx-author rx-fade">
            <Portrait />
            <div className="rx-bio">
              <div className="rx-kicker">
                <span />
                The Architect
              </div>
              <h1>
                Kacper
                <br />
                Bernecki<span>.</span>
              </h1>
              <p>
                {t(
                  'Tworzę aplikacje webowe, systemy CRM i automatyzacje. Łączę interfejsy z API i danymi, z których zespoły korzystają na co dzień.~I build web applications, CRM systems and automations. I connect interfaces to the APIs and data that teams use every day.',
                )}
              </p>
              <nav className="rx-contact" aria-label={t('Kontakt~Contact')}>
                <a className="rx-primary" href={'mailto:' + identity.mail}>
                  <Mail />
                  {identity.mail}
                </a>
                <SocialLinks en={en} inline/>
              </nav>
            </div>
          </section>
        ) : (
          <section className="rx-case rx-fade" key={p.id}>
            <div className="rx-case-nav">
              <a href={address(-1)} onClick={(e) => visit(-1, e)}>
                <ArrowLeft /> <span>Kacper Bernecki</span>
              </a>
              <span className="rx-count">
                {two(i + 1)} / {two(exhibits.length)}
              </span>
              <a
                href={address(i === 0 ? exhibits.length - 1 : i - 1)}
                onClick={(e) => visit(i === 0 ? exhibits.length - 1 : i - 1, e)}
                aria-label={t('Poprzedni projekt~Previous project')}
              >
                <ChevronLeft />
              </a>
              <a
                href={address((i + 1) % exhibits.length)}
                onClick={(e) => visit((i + 1) % exhibits.length, e)}
                aria-label={t('Następny projekt~Next project')}
              >
                <ChevronRight />
              </a>
            </div>
            <div className="rx-story">
              <div className="rx-kicker">
                <span />
                {t(active.label)}
                <i>/</i>
                {t(states[p.status])}
              </div>
              <h1>{heading}</h1>
              <p>{p.id === 'cardevo' || !selected ? t(p.role) : selected.summary}</p>
              <div className="rx-tech">
                {active.tools.map((tool) => (
                  <a href={route('/technical/?technology=' + tool)} key={tool}>
                    {techName(tool, en)}
                  </a>
                ))}
              </div>
              <nav className="rx-choices">
                <a className="rx-primary" href={simulation}>
                  {p.game ? <CirclePlay /> : <CodeXml />}
                  {p.game ? t('Uruchom symulację~Launch simulation') : t('Uruchom kod~Run the code')}
                </a>
                <a href={route('/technical/?case=' + p.id)}>
                  Case study
                </a>
              </nav>
            </div>
            <div className="rx-visual">
              <a href={p.url || p.sources[0]} {...target} className="rx-screen">
                <img
                  src={p.images[0]}
                  alt={
                    p.id === 'b-ai'
                      ? t('Rdzeń symulacji B-AI w grze~B-AI simulation core from the game')
                      : heading
                  }
                  width={750}
                  height={422}
                />
              </a>
              <nav>
                <a href={p.url || p.sources[0]} {...target}>
                  {p.id === 'b-ai'
                    ? t('Kadr z gry · źródło opisu~Game render · reference')
                    : new URL(p.url!).hostname}
                </a>
                <a href={route('/museum/?view=layers&project=' + p.id)}>
                  <Scan />
                  {t('Architektura 3D~3D architecture')}
                </a>
              </nav>
            </div>
          </section>
        )}
      </main>
      <footer className="rx-work">
        <div className="rx-title">
          <h2>{t('Wybrane realizacje~Selected work')}</h2>
          <a href={catalog}>
            <LayoutGrid />
            {t('Wszystkie projekty~All projects')} <span>({projects.length})</span>
            <ArrowRight />
          </a>
        </div>
        <nav aria-label={t('Projekty i kompetencje~Projects and skills')}>
          {exhibits.map(({ item, Icon, color, label }, n) => (
            <a
              key={item.id}
              className="rx-item"
              href={address(n)}
              aria-current={i === n ? 'page' : undefined}
              onClick={(e) => visit(n, e)}
              style={{ '--project': color } as CSSProperties}
            >
              <div>
                <Icon />
              </div>
              <strong>{nameFor(item, en)}</strong>
              <span>{t(label)}</span>
            </a>
          ))}
        </nav>
      </footer>
      {!profile && (
        <div className="rx-mobile-nav">
          <a href={address(-1)} onClick={(e) => visit(-1, e)}>
            <LayoutGrid />
            {t('Wróć do profilu~Back to profile')}
          </a>
          <a href={catalog}>
            Technical Overview
          </a>
        </div>
      )}
    </div>
  )
}

export default Express
