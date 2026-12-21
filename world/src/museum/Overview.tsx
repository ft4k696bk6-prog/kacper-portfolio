import { chapterMeta } from '../perspective/chapters'
import { SocialLinks } from '../perspective/SocialLinks'
import { lazy, Suspense, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Braces,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  ExternalLink,
  FileText,
  Layers,
  Link2,
  Network,
  Search,
  X,
  ZoomIn,
} from 'lucide-react'
import { read, write } from '../data'
import { EngineeringHeader } from '../engineering/EngineeringHeader'
import { casePath, engineeringPath, worldPath } from '../engineering/bridge'
import { identity } from '../work'
import {
  areas,
  states,
  families,
  technologies,
  projects,
  techName,
  nameFor,
  history as changes,
  search,
  projectImage,
  projectSource,
  tx,
  norm,
  type Project,
  type Tech,
  type Layer,
} from './registry'
import { arcade, toolbox } from './toolbox'
import './overview.css'

const Snippets = lazy(() => import('./Snippets'))
const codeIds = ['leasing', 'nutri']
const offline = () => typeof location !== 'undefined' && (
  location.hash.startsWith('#/technical') ||
  location.protocol === 'file:' ||
  (location.pathname.endsWith('.html') && !location.pathname.endsWith('index.html'))
)
const engineeringCatalogue = () => typeof location !== 'undefined' && /^\/(en\/)?engineering\/technical\/?$/.test(location.pathname)
const locale = () => engineeringCatalogue() ? location.pathname.startsWith('/en/') : !read('pl', true)
const route = (path: string) => (offline() ? '#' + path : path)
type Mode = 'project' | 'technology' | 'case' | 'code'
type View = { mode: Mode; id: string }
type IndexMode = Exclude<Mode, 'case'>
type Filters = { query: string; area: string; status: string }
type FilterMemory = Partial<Record<IndexMode, Filters>>
const indexMode = (mode: Mode): IndexMode => mode === 'case' ? 'project' : mode
const filterKey = 'bw:technical.filters'
const noFilters: Filters = { query: '', area: '', status: '' }
function recallFilters(): FilterMemory {
  try {
    const stored = JSON.parse(sessionStorage.getItem(filterKey) ?? '{}')
    return Object.fromEntries((['project', 'technology', 'code'] as const).flatMap((mode) => {
      const saved = stored?.[mode]
      return saved && typeof saved.query === 'string' && typeof saved.area === 'string' && typeof saved.status === 'string'
        ? [[mode, { query: saved.query, area: saved.area, status: saved.status }]]
        : []
    }))
  } catch {
    return {}
  }
}
function link(view: View) {
  const modern = engineeringCatalogue()
  if (modern && view.mode === 'project') return engineeringPath(locale(), 'technical', view.id || undefined)
  const base = modern ? engineeringPath(locale(), 'technical') : route('/technical/')
  return view.mode !== 'project' || view.id ? base + '?' + view.mode + '=' + encodeURIComponent(view.id) : base
}
const techById = (id: string) => technologies.find((a) => a.id === id)
const two = (n: number) => String(n).padStart(2, '0')
function current(): View {
  if (typeof location === 'undefined') return { mode: 'project', id: '' }
  const query = new URLSearchParams(offline() ? location.hash.split('?')[1] : location.search)
  for (const mode of ['technology', 'case', 'code', 'project'] as Mode[]) {
    if (!query.has(mode)) continue
    const id = query.get(mode) || ''
    if (mode === 'technology') {
      const key = technologies.find((a) => a.id === id || norm(tx(a.label)) === norm(id))
      return { mode, id: key?.id || '' }
    }
    if (mode === 'code') return { mode, id: codeIds.includes(id) ? id : '' }
    if (projects.some((p) => p.id === id)) return { mode, id }
  }
  return { mode: 'project', id: '' }
}
type Navigate = (view: View) => void
function Jump({
  children,
  to,
  go,
  active = false,
  cls = '',
}: {
  children: ReactNode
  to: View
  go: Navigate
  active?: boolean
  cls?: string
}) {
  function handle(e: MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    go(to)
  }
  return (
    <a className={cls} aria-current={active ? 'page' : undefined} href={link(to)} onClick={handle}>
      {children}
    </a>
  )
}
function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}
const translate = (en: boolean) => (pl: string, eng: string) => (en ? eng : pl)
type Context = { en: boolean; go: Navigate }

function Share({ view, en }: { view: View; en: boolean }) {
  const [state, set] = useState(''),
    t = translate(en)
  const url = new URL(link(view), location.href).href
  useEffect(() => {
    if (!state) return
    const id = setTimeout(() => set(''), 4500)
    return () => clearTimeout(id)
  }, [state])
  if (offline()) return null
  return (
    <>
      <button
        type="button"
        className="tm-btn tm-copy"
        title={t('Kopiuj link', 'Copy link')}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url)
            set('ok')
          } catch {
            set('manual')
          }
        }}
      >
        {state === 'ok' ? <Check /> : <Link2 />}
        <span aria-live="polite">
          {state === 'ok' ? t('Skopiowano', 'Copied') : t('Kopiuj link', 'Copy link')}
        </span>
      </button>
      {state === 'manual' && (
        <input
          autoFocus
          aria-label={t('Adres do skopiowania', 'Copy URL')}
          readOnly
          value={url}
          onFocus={(e) => e.target.select()}
        />
      )}
    </>
  )
}

function Images({ p, en }: { p: Project; en: boolean }) {
  const [i, show] = useState(0),
    dlg = useRef<HTMLDialogElement>(null)
  if (!p.images.length) return null
  const t = translate(en),
    project = nameFor(p, en),
    src = projectImage(p, en, i)
  const frame = p.id === 'world'
  const title = p.id === 'b-ai'
    ? i === 0 ? t('Panel z danymi przykładowymi', 'Dashboard with sample data') : t('Czat', 'Chat')
    : frame
    ? t('Render z gry Bernecki World', 'Bernecki World game render')
    : t('Materiał projektu', 'Project visual')
  const alt = project + ' · ' + title + ' ' + (i + 1)
  const controls = (
    <div className="tm-counter">
      {p.images.length > 1 && (
        <>
          <button
            aria-label={t('Poprzednie ujęcie', 'Previous image')}
            onClick={() => show((i + p.images.length - 1) % p.images.length)}
          >
            <ChevronLeft />
          </button>
          <span aria-live="polite">
            {two(i + 1)} / {two(p.images.length)}
          </span>
          <button
            aria-label={t('Kolejne ujęcie', 'Next image')}
            onClick={() => show((i + 1) % p.images.length)}
          >
            <ChevronRight />
          </button>
        </>
      )}
    </div>
  )
  const attribution = p.id === 'world' && i === 2 && (
    <div className="tm-caption">
      <External href="https://github.com/bmwcarit/digital-car-3d/tree/6261f53b5ac63c6686039d106fbbbfb693339d72/G05">
        BMW X5 G05 · BMW Car IT
      </External>{' '}
      <External href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</External>{' '}
      {t(
        'Konwersja geometrii, kompresja i zmiana materiałów.',
        'Geometry conversion, compression and material adjustments.',
      )}
    </div>
  )
  return (
    <figure className="tm-media">
      <button
        type="button"
        className="tm-poster"
        onClick={() => dlg.current?.showModal()}
        aria-label={t('Powiększ', 'Enlarge') + ' · ' + alt}
      >
        <img src={src} alt={alt} />
        <ZoomIn />
      </button>
      <figcaption>
        {title}
        {controls}
      </figcaption>
      {attribution}
      <dialog
        className="tm-lightbox"
        ref={dlg}
        aria-label={alt}
        onClick={(e) => {
          if (e.target === dlg.current) dlg.current?.close()
        }}
      >
        <div>
          <span>{alt}</span>
          {controls}
          <button onClick={() => dlg.current?.close()} aria-label={t('Zamknij', 'Close')}>
            <X />
          </button>
        </div>
        <img src={src} alt={alt} />
        {attribution}
      </dialog>
    </figure>
  )
}
function Collection({ p, en }: { p: Project; en: boolean }) {
  const [q, set] = useState(''),
    t = translate(en),
    items = p.id === 'tools' ? toolbox : arcade
  const found = items.filter((a) => norm(a.name).includes(norm(q)))
  return (
    <div className="tm-collection">
      <h3>
        {p.id === 'tools' ? t('Narzędzia', 'Tools') : t('Minigry', 'Mini games')} · {items.length}
      </h3>
      <label className="tm-search">
        <Search />
        <input
          placeholder={t('Szukaj w kolekcji', 'Search collection')}
          aria-label={t('Szukaj w kolekcji', 'Search collection')}
          type="search"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      {!found.length && <p>{t('Brak wyników', 'No matches')}</p>}
      {found.map((a) => (
        <External key={a.url} href={a.url}>
          {a.name}
        </External>
      ))}
    </div>
  )
}
function Tags({ ids, en, go }: { ids: Tech[] } & Context) {
  return ids.length ? (
    <div className="tm-tags">
      {ids.map((id) => (
        <Jump go={go} key={id} to={{ mode: 'technology', id }}>
          {techName(id, en)}
        </Jump>
      ))}
    </div>
  ) : null
}
function LayerInfo({ layer, en, go }: { layer: Layer } & Context) {
  const t = translate(en)
  return (
    <>
      <h4>{tx(layer.title, en)}</h4>
      <p>{tx(layer.detail, en)}</p>
      {layer.ref === 'internal' ? (
        <small className="tm-qualified">
          {t(
            'Źródło prywatne. Potwierdzone w materiałach projektu. Nie weryfikowano działania na produkcji.',
            'Private source. Verified in project materials. Operation in production has not been tested.',
          )}
        </small>
      ) : layer.ref ? (
        <External href={layer.ref}>{t('Źródło implementacji', 'Implementation source')}</External>
      ) : null}
      <Tags ids={layer.tech} en={en} go={go} />
    </>
  )
}
function ProjectDetail({ p, en, go, mode }: { p: Project; mode: Mode } & Context) {
  const t = translate(en),
    name = nameFor(p, en),
    isCase = mode === 'case',
    isCode = mode === 'code'
  const milestones = changes.filter((a) => a.id === p.id)
  const frame = route('/museum/?project=' + p.id + '&view=')
  const renderable = p.id === 'world'
  const fullCase = !offline() ? casePath(en, p.id) : undefined
  const demo = p.status === 'demo' ? t('Zobacz demo', 'View demo') : t('Otwórz stronę', 'View site')
  return (
    <>
      <div className="tm-id">
        <span>
          {two(projects.indexOf(p) + 1)} / {two(projects.length)} &nbsp; · &nbsp; {tx(p.category, en)}
        </span>
        <b>
          <CircleDot size={13} />
          {tx(states[p.status], en)}
        </b>
      </div>
      <h2>{name}</h2>
      <div className="tm-leading">{tx(p.problem, en)}</div>
      <nav className="tm-actions" aria-label={t('Opcje projektu', 'Project actions')}>
        {fullCase ? (
          <a className="tm-primary" href={fullCase}><FileText /> {t('Pełne case study', 'Full case study')}</a>
        ) : p.url ? <External href={projectSource(p.url, en)}>{demo} <ExternalLink /></External> : null}
        {p.id === 'b-ai' && !offline() ? (
          <a href={en ? '/en/b-ai/' : '/b-ai/'}>{t('Wypróbuj B-AI', 'Try B-AI')}</a>
        ) : p.game ? (
          <a href={route(worldPath(p.id))}><Box /> {t('Rozdział w World', 'World chapter')}</a>
        ) : (
          <a href={frame + (isCode ? 'code' : 'layers')}>
            <Box /> {isCode ? t('Laboratorium 3D', '3D lab') : t('Architektura 3D', '3D architecture')}
          </a>
        )}
        <Share view={{ id: p.id, mode }} en={en} />
      </nav>
      {(p.repo || (p.url && fullCase) || p.game) && (
        <details className="tm-related">
          <summary>{t('Dema i materiały projektu', 'Demos and project resources')} <ChevronDown size={16} /></summary>
          <div>
            {p.id === 'b-ai' && fullCase
              ? <a href={(en ? '/en' : '') + '/case-studies/b-ai'}>{t('Czat i panel na filmie', 'Chat and dashboard videos')}</a>
              : p.url && fullCase && <External href={projectSource(p.url, en)}>{demo} <ExternalLink size={16} /></External>}
            {p.repo && <External href={p.repo}>{t('Kod na GitHubie', 'Source on GitHub')} <ExternalLink size={16} /></External>}
            {p.game && (
              <a href={frame + (isCode ? 'code' : 'layers')}>
                <Box size={16} /> {isCode ? t('Laboratorium 3D', '3D lab') : t('Architektura 3D', '3D architecture')}
              </a>
            )}
          </div>
        </details>
      )}
      <nav className="tm-panes" aria-label={t('Widoki projektu', 'Project views')}>
        <Jump go={go} to={{ mode: 'project', id: p.id }} active={!isCase && !isCode}>
          {t('Przegląd', 'Overview')}
        </Jump>
        <Jump go={go} to={{ mode: 'case', id: p.id }} active={isCase}>
          Case study
        </Jump>
        {codeIds.includes(p.id) && (
          <Jump go={go} to={{ mode: 'code', id: p.id }} active={isCode}>
            <Braces />
            {t('Kod', 'Code')}
          </Jump>
        )}
      </nav>
      {isCode ? (
        <Suspense fallback={<p>TypeScript…</p>}>
          <Snippets id={p.id} en={en} />
        </Suspense>
      ) : (
        <>
          <h3>{t('Zakres pracy', 'Contribution')}</h3>
          <p>{tx(p.role, en)}</p>
          {!isCase && (
            <>
              <Images p={p} en={en} />
              {p.tech.length > 0 && (
                <>
                  <h3>
                    {renderable
                      ? t('Technologie gry', 'Game technologies')
                      : t('Technologie i narzędzia', 'Technology and tools')}
                  </h3>
                  <Tags ids={p.tech} en={en} go={go} />
                </>
              )}
            </>
          )}
          <h3>
            {t('Rozwiązanie', 'Solution')} · {p.layers.length}
          </h3>
          <ol className="tm-layers">
            {p.layers.map((l, i) => (
              <li key={i}>
                <span>{two(i + 1)}</span>
                <div>
                  <LayerInfo layer={l} en={en} go={go} />
                </div>
              </li>
            ))}
          </ol>
          {isCase && <Images p={p} en={en} />}
          {['tools', 'games'].includes(p.id) && <Collection p={p} en={en} />}
        </>
      )}
      {!!milestones.length && (
        <>
          <h3>{t('Udokumentowane zmiany', 'Recorded milestones')}</h3>
          <div className="tm-sources">
            {milestones.map((a) => (
              <External href={a.url} key={a.date}>
                <time dateTime={a.date}>{a.date}</time>
                <span>{tx(a.label, en)}</span>
              </External>
            ))}
          </div>
        </>
      )}
      {p.sources.length > 0 && (
        <>
          <h3>{t('Źródła i dowody', 'Sources and evidence')}</h3>
          <div className="tm-sources">
            {p.sources.map(url => projectSource(url, en)).map((href) => {
              const url = new URL(href)
              return (
                <External key={href} href={href}>
                  <span>
                    {url.hostname}
                    {url.pathname}
                  </span>
                </External>
              )
            })}
          </div>
        </>
      )}
      {p.game && (
        <a className="tm-play" href={route(worldPath(p.id))}>
          <Box />
          {renderable
            ? t('Wróć do świata', 'Return to world')
            : t('Rozdział gry', 'Game chapter') + ' · ' + name}
          <ArrowRight />
        </a>
      )}
    </>
  )
}
function linkCount(n: number, en: boolean) {
  const word = en
    ? n === 1
      ? 'project'
      : 'projects'
    : n === 1
      ? 'projekt'
      : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14)
        ? 'projekty'
        : 'projektów'
  return n + ' ' + word
}

function TechnologyDetail({ id, en, go }: { id: Tech } & Context) {
  const t = translate(en),
    tech = techById(id)!
  return (
    <>
      <div className="tm-id">
        <span>{tx(families[tech.family], en)}</span>
        <b>
          <Network size={13} />
          {linkCount(tech.projects.length, en)}
        </b>
      </div>
      <h2>{techName(id, en)}</h2>
      <div className="tm-leading">
        {t(
          'Sprawdź, gdzie i w jakiej roli użyto tej technologii.',
          'Explore each use of this technology and its role.',
        )}
      </div>
      <nav className="tm-actions" aria-label={t('Opcje technologii', 'Technology actions')}>
        <a href={route('/museum/?view=dna&technology=' + id)}>
          <Network />
          Technology DNA
        </a>
        <Share view={{ id, mode: 'technology' }} en={en} />
      </nav>
      {tech.projects.map((p) => (
        <section key={p.id} className="tm-evidence">
          <span>{tx(states[p.status], en)}</span>
          <Jump go={go} to={{ mode: 'project', id: p.id }}>
            <strong>{nameFor(p, en)}</strong>
            <ArrowRight />
          </Jump>
          {p.layers
            .filter((l) => l.tech.includes(id))
            .map((l, i) => (
              <div key={i}>
                <LayerInfo layer={l} en={en} go={go} />
              </div>
            ))}
          {p.sources[0] && (
            <External href={projectSource(p.sources[0], en)}>
              {t('O projekcie', 'Project reference')} · {new URL(p.sources[0]).hostname}
            </External>
          )}
        </section>
      ))}
    </>
  )
}

type Item = { id: string; name: string; tag: string }
const projectItem = (p: Project, en: boolean): Item => ({
  id: p.id,
  name: nameFor(p, en),
  tag: tx(p.category, en),
})
const labels = (list: Record<string, string>, en: boolean) =>
  Object.entries(list).map(([v, label]) => (
    <option value={v} key={v}>
      {tx(label, en)}
    </option>
  ))

export default function Overview() {
  const [view, setView] = useState(current),
    [en, english] = useState(locale)
  const [filterMemory, remember] = useState(recallFilters)
  const panel = useRef<HTMLElement>(null),
    index = useRef<HTMLDivElement>(null),
    menu = useRef<HTMLElement>(null)
  const mode = indexMode(view.mode)
  const activeFilters = filterMemory[mode] ?? noFilters
  const { query, area, status } = activeFilters
  const t = translate(en)
  const sections = [
    { mode: 'project', icon: Layers, name: t('Projekty', 'Projects') },
    { mode: 'technology', icon: Network, name: t('Technologie', 'Technologies') },
    { mode: 'code', icon: Braces, name: t('Kod', 'Code') },
  ] as const
  const needle = norm(query)
  const items: Item[] =
    mode === 'technology'
      ? technologies
          .filter(
            (a) =>
              (!area || a.family === area) &&
              norm(
                [
                  a.id,
                  a.label,
                  families[a.family],
                  ...a.projects.flatMap((p) => [p.name, nameFor(p, true)]),
                ].join(' '),
              ).includes(needle),
          )
          .map((a) => ({
            id: a.id,
            name: tx(a.label, en),
            tag: tx(families[a.family], en) + ' · ' + linkCount(a.projects.length, en),
          }))
      : mode === 'code'
        ? projects
            .filter((p) => codeIds.includes(p.id))
            .map((p) => ({ ...projectItem(p, en), tag: p.id === 'nutri' ? 'macroPercent()' : 'formatPLN()' }))
            .filter((a) => norm(a.name + ' ' + a.tag + ' TypeScript').includes(needle))
        : search(query, area, '', status).map((p) => projectItem(p, en))
  const selected = view.id || items[0]?.id
  const p = mode === 'technology' ? undefined : projects.find((a) => a.id === selected)
  const key = view.mode + '/' + selected
  const heading = mode === 'technology' && selected ? techName(selected as Tech, en) : p ? nameFor(p, en) : ''
  const empty = t('Brak wyników', 'No matches')
  function updateFilters(patch: Partial<Filters>) {
    const saved = { ...filterMemory, [mode]: { ...activeFilters, ...patch } }
    remember(saved)
    try {
      sessionStorage.setItem(filterKey, JSON.stringify(saved))
    } catch {
      // The filters still work when storage is disabled.
    }
  }
  const clear = () => updateFilters(noFilters)
  function go(next: View, replace = false) {
    if (next.mode !== view.mode || next.id !== view.id) {
      history[replace ? 'replaceState' : 'pushState'](history.state, '', link(next))
    }
    setView(next)
    if (!replace) {
      requestAnimationFrame(() => {
        const el = next.id ? panel.current : menu.current
        el?.focus({ preventScroll: true })
      })
    }
  }
  const browse = () => go({ mode, id: '' }, true)
  useEffect(() => {
    function sync() {
      setView(current())
      english(locale())
    }
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [])
  useEffect(() => {
    write('pl', !en)
    document.documentElement.lang = en ? 'en' : 'pl'
    document.title = (view.id ? heading + ' · ' : '') + chapterMeta('technical', en).title
  }, [en, heading, view.id])
  useEffect(() => {
    if (panel.current) panel.current.scrollTop = 0
  }, [key, view.id])
  useEffect(() => {
    if (index.current) index.current.scrollTop = 0
  }, [query, area, status, mode])
  useEffect(() => {
    if (!view.id || !index.current) return
    const row = index.current.querySelector<HTMLElement>('[aria-current=page]')
    if (row) row.scrollIntoView({ block: 'nearest' })
  }, [view.id])
  const projectsLabel = t('Projekty', 'Projects')
  const headingLabel =
    mode === 'project'
      ? projectsLabel
      : mode === 'technology'
        ? t('Technologie', 'Technologies')
        : t('Przykłady kodu', 'Code samples')
  return (
    <div className="tm-root" data-show={!!view.id}>
      <EngineeringHeader mode="technical" en={en} onLanguage={engineeringCatalogue() ? undefined : english} project={view.id && p ? p.id : undefined} />
      <main className="tm-layout">
        <aside
          className="tm-sidebar"
          tabIndex={-1}
          ref={menu}
          aria-label={t('Katalog projektów i technologii', 'Project and technology index')}
        >
          <section className="tm-person">
            <h1>{t('Katalog projektów', 'Project catalogue')}</h1>
            <p>AI &amp; Systems Implementation Engineer</p>
            <details className="tm-profile">
              <summary>{t('Profile i kontakt', 'Profiles and contact')} <ChevronDown size={14} /></summary>
              <nav aria-label={t('Kontakt', 'Contact')}>
                <a href={'mailto:' + identity.mail}>{identity.mail}</a>
                <SocialLinks en={en} inline/>
              </nav>
            </details>
          </section>
          <div className="tm-tools">
            <nav aria-label={t('Sekcje', 'Sections')} className="tm-tabs">
              {sections.map((a) => (
                <Jump key={a.mode} go={go} to={{ mode: a.mode, id: '' }} active={mode === a.mode}>
                  <a.icon />
                  {a.name}
                </Jump>
              ))}
            </nav>
            <label className="tm-search">
              <Search />
              <input
                placeholder={
                  mode === 'technology'
                    ? t('Szukaj technologii lub projektu', 'Search technology or project')
                    : mode === 'code'
                      ? t('Szukaj funkcji', 'Search functions')
                      : t('Szukaj projektu, technologii…', 'Search project, technology…')
                }
                aria-label={t('Szukaj', 'Search')}
                type="search"
                value={query}
                onChange={(e) => {
                  updateFilters({ query: e.target.value })
                  browse()
                }}
              />
            </label>
            {mode !== 'code' && (
              <div className="tm-filters">
                <select
                  aria-label={t('Obszar', 'Area')}
                  value={area}
                  onChange={(e) => {
                    updateFilters({ area: e.target.value })
                    browse()
                  }}
                >
                  <option value="">{t('Wszystkie obszary', 'All areas')}</option>
                  {labels(mode === 'technology' ? families : areas, en)}
                </select>
                {mode === 'project' && (
                  <select
                    aria-label="Status"
                    value={status}
                    onChange={(e) => {
                      updateFilters({ status: e.target.value })
                      browse()
                    }}
                  >
                    <option value="">{t('Każdy status', 'Any status')}</option>
                    {labels(states, en)}
                  </select>
                )}
              </div>
            )}
            <div className="tm-count">
              <span aria-live="polite">
                {headingLabel} / {two(items.length)}
              </span>
              {(query || status || area) && (
                <button
                  type="button"
                  onClick={() => {
                    clear()
                    browse()
                  }}
                >
                  <X size={14} />
                  {t('Wyczyść', 'Clear')}
                </button>
              )}
            </div>
          </div>
          <div className="tm-list" ref={index}>
            {!items.length && <p className="tm-empty">{empty}</p>}
            {items.map((a, i) => (
              <Jump key={a.id} go={go} active={a.id === selected} cls="tm-entry" to={{ mode, id: a.id }}>
                <span>{two(i + 1)}</span>
                <div>
                  <strong>{a.name}</strong>
                  <small>{a.tag}</small>
                </div>
                <ArrowRight size={18} />
              </Jump>
            ))}
          </div>
        </aside>
        <article className="tm-panel" tabIndex={-1} ref={panel} aria-label={heading || empty}>
          <Jump go={go} cls="tm-back" to={{ mode, id: '' }}>
            <ArrowLeft size={17} />
            {t('Wróć do katalogu', 'Back to index')}
          </Jump>
          <div className="tm-page" key={key}>
            {mode === 'technology' && selected ? (
              <TechnologyDetail id={selected as Tech} en={en} go={go} />
            ) : p ? (
              <ProjectDetail p={p} en={en} go={go} mode={view.mode} />
            ) : (
              <>
                <h2>{empty}</h2>
                <button
                  className="tm-btn"
                  type="button"
                  onClick={() => {
                    clear()
                    browse()
                  }}
                >
                  {t('Wyczyść filtry', 'Clear filters')}
                </button>
              </>
            )}
          </div>
        </article>
      </main>
    </div>
  )
}
