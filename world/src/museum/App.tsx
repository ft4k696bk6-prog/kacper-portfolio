import { engineeringPath } from '../engineering/bridge'
import { experiencePath } from '../routes'
import { SocialLinks } from '../perspective/SocialLinks'
import { useEffect, useRef, useState, lazy, Suspense, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Link2,
  AudioLines,
  Boxes,
  Braces,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  CodeXml,
  Database,
  Eye,
  EyeOff,
  FlaskConical,
  Focus,
  GalleryHorizontalEnd,
  GitFork,
  Globe2,
  History,
  House,
  Info,
  Landmark,
  Layers3,
  LayoutGrid,
  ListFilter,
  Maximize2,
  Microscope,
  Minus,
  Monitor,
  Orbit,
  Pause,
  Play,
  Plus,
  RadioTower,
  RotateCcw,
  Route,
  Search,
  Settings2,
  Smartphone,
  Tablet,
  Volume2,
  VolumeX,
  Waypoints,
  X,
  ZoomIn,
} from 'lucide-react'
import { read, write } from '../data'
import { isAudioEnabled, tone, toggleAudio } from '../sound'
import {
  projects,
  technologies,
  findProject,
  history as milestones,
  techName,
  areas,
  families,
  states,
  norm,
  search,
  tx,
  nameFor,
  type Tech,
  type Project,
} from './registry'
import type { LabFrame } from './Lab.tsx'
import type { Mode } from './Scene'
import '../fonts.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-ext-500.css'
import './museum.css'
const Scene = lazy(() => import('./Scene'))
const Lab = lazy(() => import('./Lab.tsx'))
const gallery = projects.filter((p) => p.images.length)
const lessons = {
  code: ['Code Observatory', CodeXml, 'Uruchom kod rozdziałów~Run chapter code'],
  api: ['API Laboratory', RadioTower, 'Wyślij lokalne żądanie~Run a local request'],
  database: ['Database Laboratory', Database, 'Prześledź relacje~Explore relationships'],
  debug: ['Debugging Arena', Microscope, 'Rozwiąż 3 problemy~Solve three challenges'],
} as const
const nav = [
  ['hall', Landmark, 'Wystawa~Exhibition'],
  ['dna', GitFork, 'Technology DNA'],
  ['galaxy', Orbit, 'Galaktyka~Galaxy'],
  ['labs', FlaskConical, 'Laboratoria~Labs'],
  ['design', GalleryHorizontalEnd, 'Galeria~Gallery'],
] as const
const valid = new Set(['hall', 'layers', 'dna', 'galaxy', 'design', ...Object.keys(lessons)])
const fileMode =
  location.hash.startsWith('#/museum') ||
  (location.pathname.endsWith('.html') && !location.pathname.endsWith('index.html')) ||
  location.protocol === 'file:'
const path = (s: string) => (fileMode ? '#' + s : s)
const query = () => new URLSearchParams(fileMode ? location.hash.split('?')[1] : location.search)
const two = (n: number) => String(n).padStart(2, '0')
function Sheet({
  close,
  title,
  children,
  en,
}: {
  close: () => void
  title: string
  children: ReactNode
  en: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const o = ref.current!
    o.showModal()
    return () => o.close()
  }, [])
  return (
    <dialog
      className="mu-sheet"
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <article>
        <header>
          <h2>{title}</h2>
          <button aria-label={en ? 'Close' : 'Zamknij'} onClick={close}>
            <X />
          </button>
        </header>
        <div className="mu-scroll">{children}</div>
      </article>
    </dialog>
  )
}
function App() {
  const args = query(),
    initial = technologies.find((a) => a.id === args.get('technology'))
  const [id, choose] = useState(findProject(args.get('project') || '').id),
    [mode, room] = useState<Mode>(
      (valid.has(args.get('view') || '') ? args.get('view') : initial ? 'dna' : 'hall') as Mode,
    )
  const [panel, sheet] = useState(''),
    [en, lang] = useState(!read('pl', true)),
    [quality, graphics] = useState(read('quality', 'Auto')),
    [sound, audio] = useState(isAudioEnabled),
    [motion, animate] = useState(!read('still', matchMedia('(prefers-reduced-motion: reduce)').matches))
  const [edge, bridge] = useState(-1)
  const [selected, select] = useState(-1),
    [hidden, hide] = useState<number[]>([]),
    [spread, space] = useState(1),
    [paused, pause] = useState(false),
    [follow, track] = useState(false),
    [frame, show] = useState<LabFrame | null>(null)
  const [tech, focusTech] = useState<string>(initial?.id || ''),
    [category, filter] = useState(''),
    [q, look] = useState(''),
    [searchText, searchFor] = useState(''),
    [zoom, setZoom] = useState(1),
    [reset, aim] = useState(0)
  const [ratio, resize] = useState(0),
    [index, photo] = useState(0),
    [pan, play] = useState(false),
    [stamp, setStamp] = useState(-1)
  const [seen, unlock] = useState<string[]>(read('museum.seen', []))
  const p = findProject(id),
    t = (s: string) => tx(s, en),
    name = nameFor(p, en),
    title = t(p.category),
    pos = projects.indexOf(p)
  const graph = mode === 'dna' || mode === 'galaxy',
    lab = mode in lessons,
    design = mode === 'design',
    detail = mode === 'layers'
  const technology = technologies.find((u) => u.id === tech),
    techList = technologies.filter(
      (u) => (!category || category === u.family) && (!q || norm(t(u.label)).includes(norm(q))),
    )
  const image = p.images[index] || p.images[0] || ''
  const close = () => sheet('')
  function open(x: string) {
    tone(360, 0.07)
    searchFor('')
    sheet(x)
  }
  function resetCam() {
    aim((x) => x + 1)
    setZoom(1)
  }
  function enter(next: Mode, key = id, link = '') {
    if (next === 'design' && !findProject(key).images.length) key = gallery[0].id
    room(next)
    choose(key)
    photo(0)
    play(false)
    resize(0)
    hide([])
    space(1)
    bridge(-1)
    select(-1)
    pause(false)
    track(false)
    focusTech(link)
    filter('')
    look('')
    setStamp(-1)
    close()
    resetCam()
    if (next !== mode) show(null)
    tone(546, 0.14)
  }
  function cycle(d: number) {
    const list = design ? gallery : projects
    const dest = list[(list.indexOf(p) + d + list.length) % list.length]
    enter(mode, dest.id)
  }
  function linkTo(k: string) {
    enter(graph ? mode : 'dna', id, k)
  }
  const connections = p.layers.slice(1).map((l, i) => ({
    label: t(p.layers[i].title) + ' → ' + t(l.title),
    detail:
      id === 'b-crm'
        ? t(
            [
              'Handlowiec wybiera leada. Komponenty interfejsu wiążą wybór ze statusem i terminem kontaktu.~Sales selects a lead. UI components bind that selection to the status and next contact.',
              'Zmiana statusu wymaga przekazania identyfikatora sprawy oraz nowego statusu do logiki serwerowej.~A status change needs to pass the record ID and new state to server logic.',
              'Sama znajomość ID nie daje prawa do zmiany danych. Operacja wymaga kontekstu użytkownika.~Knowing the ID is insufficient. The operation needs a user context.',
              'Dostęp do wiersza zależy od polityki RLS. W tym przykładzie handlowiec aktualizuje tylko przypisaną sprawę.~Row access depends on RLS policies. In this example sales can update only an assigned record.',
            ][i] || l.detail,
          )
        : t(l.detail),
  }))
  const edgeTitle = connections[edge]?.label
  function followEdge(i: number) {
    hide((h) => h.filter((j) => j !== i && j !== i + 1))
    select(-1)
    bridge(i)
    track(true)
    space(1)
    pause(false)
    resetCam()
    close()
  }
  function pick(k: string) {
    if (k.startsWith('edge:')) {
      followEdge(+k.slice(5))
      return
    }
    bridge(-1)

    if (k.startsWith('layer:')) {
      const i = +k.slice(6)
      track(false)
      select(i === selected ? -1 : i)
      resetCam()
    } else if (k === 'exhibit') {
      if (design) open('photo')
      else enter('layers')
    } else if (k.startsWith('p:')) {
      if (!tech && id === k.slice(2)) open('project')
      else enter(mode, k.slice(2))
    } else if (k.startsWith('t:')) {
      if (tech === k.slice(2)) open('links')
      else linkTo(k.slice(2))
    }
  }
  function layer(i: number) {
    bridge(-1)
    hide((a) => a.filter((j) => i !== j))
    select(i)
    resetCam()
    track(false)
    pause(false)
  }
  function advance() {
    let i = selected + 1
    while (hidden.includes(i)) i++
    if (i >= p.layers.length) {
      enter('hall')
      return
    }
    layer(i)
  }
  const technical = fileMode ? '/technical/' : engineeringPath(en, 'technical')
  const detailAddress = path(technical + '?' + (technology ? 'technology=' + technology.id : 'project=' + id))
  useEffect(() => {
    if (!seen.includes(id)) {
      const a = [...seen, id]
      write('museum.seen', a)
      unlock(a)
    }
    const params = new URLSearchParams({ project: id, view: mode })
    if (tech) params.set('technology', tech)
    if (location.search || fileMode || id !== 'b-crm' || mode !== 'hall')
      window.history.replaceState(window.history.state, '', (fileMode ? '#/museum/' : location.pathname) + '?' + params)
    document.title =
      (mode === 'hall' && pos === 0
        ? 'Engineering Museum'
        : (technology ? t(technology.label) : name) + ' · Engineering Museum') + ' — Bernecki World'
  }, [id, tech, mode, en])
  useEffect(() => {
    document.documentElement.lang = en ? 'en' : 'pl'
    write('pl', !en)
    write('quality', quality)
    write('still', !motion)
  }, [en, quality, motion])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        panel ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement ||
        document.querySelector('dialog[open]')
      )
        return
      if (e.key === 'Escape') enter('hall')
      if (e.key.toLowerCase() === 'v') enter(detail ? 'hall' : 'layers')
      if (e.key.toLowerCase() === 'm') open('rooms')
      if (e.key.toLowerCase() === 'r') resetCam()
      if (['ArrowRight', 'ArrowLeft'].includes(e.key) && !lab && !(e.target instanceof HTMLCanvasElement)) {
        const d = e.key === 'ArrowRight' ? 1 : -1
        if (detail) layer((selected + d + p.layers.length) % p.layers.length)
        else cycle(d)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  useEffect(() => {
    const v = window.visualViewport
    const size = () => {
      const el = document.activeElement,
        keyboard = v && v.height < innerHeight * 0.82 && el?.matches('input,textarea,select')
      document.documentElement.style.setProperty('--m-height', keyboard ? v!.height + 'px' : '100dvh')
      document.documentElement.style.setProperty('--m-top', keyboard ? v!.offsetTop + 'px' : '0px')
    }
    size()
    v?.addEventListener('resize', size)
    v?.addEventListener('scroll', size)
    return () => {
      v?.removeEventListener('resize', size)
      v?.removeEventListener('scroll', size)
      document.documentElement.style.removeProperty('--m-height')
      document.documentElement.style.removeProperty('--m-top')
    }
  }, [])
  const headings: Record<string, string> = {
    edges: t('Połączenia~Connections'),
    rooms: t('Plan muzeum~Museum map'),
    projects: t('Katalog projektów~Project registry'),
    settings: t('Ustawienia~Settings'),
    labs: t('Laboratoria~Laboratories'),
    links: technology ? t(technology.label) : name,
    project: name,
    layer: t('Warstwy projektu~Project layers'),
    photo: name,
    timeline: 'Evolution Timeline',
    about: t('O wystawie~About the exhibition'),
    filters: t('Eksploruj graf~Explore the graph'),
  }
  const primary = (f: () => void, title: string, icon: ReactNode = <ArrowRight />) => (
    <button className="mu-cta" onClick={f}>
      {title}
      {icon}
    </button>
  )
  const row = (label: string, f: () => void, info?: string) => (
    <button key={label} className="mu-row" onClick={f}>
      <span>
        {label}
        {info && <small>{info}</small>}
      </span>
      <ChevronRight />
    </button>
  )
  const visit = (a: Project) =>
    row(
      nameFor(a, en),
      () => enter(graph || design ? mode : 'hall', a.id),
      t(states[a.status]) + ' · ' + t(a.category),
    )
  const chips = (tags: Tech[]) => (
    <div className="mu-tags">
      {tags.map((key) => (
        <button key={key} onClick={() => linkTo(key)}>
          {techName(key, en)}
        </button>
      ))}
    </div>
  )
  const controls = (v: boolean, fn: () => void, label: string) => (
    <button className="mu-row" aria-pressed={v} onClick={fn}>
      {label}
      <i className="mu-switch" />
    </button>
  )
  const service = t(
    'Kod i dokumentacja · zakres techniczny, bez potwierdzenia produkcji~Code and docs · technical scope, production unverified',
  )
  function drawer() {
    switch (panel) {
      case 'projects': {
        const list = search(searchText).filter((i) => !design || i.images.length)
        return (
          <>
            <label className="mu-search">
              <Search />
              <input
                placeholder={t('Szukaj nazwy lub technologii~Find a project or technology')}
                value={searchText}
                onChange={(e) => searchFor(e.target.value)}
              />
            </label>
            <div className="mu-kicker">
              {list.length} / {projects.length} · {seen.length} {t('odkrytych~explored')}
            </div>
            {list.map(visit)}
            {!list.length && <p>{t('Brak wyników~No results')}</p>}
          </>
        )
      }
      case 'rooms':
        return (
          <>
            {row(t('Wystawa główna~Grand exhibition'), () => enter('hall'))}
            {row(headings.projects, () => open('projects'))}
            {row('Technology DNA', () => enter('dna'))}
            {row('Technology Galaxy', () => enter('galaxy'))}
            {row(headings.labs, () => open('labs'))}
            {row('Design & Motion', () => enter('design'))}
            {row('Evolution Timeline', () => open('timeline'))}
            {row(headings.about, () => open('about'))}
            <a className="mu-row" href={path(technical)}>
              {t('Engineering · Projekty i kod~Engineering · Projects and code')}
            </a>
            <a className="mu-row" href={path(experiencePath)}>
              Bernecki World
            </a>
          </>
        )
      case 'settings':
        return (
          <>
            <label className="mu-row">
              {t('Język~Language')}
              <select value={en ? 'en' : 'pl'} onChange={(e) => lang(e.target.value === 'en')}>
                <option value="pl">Polski</option>
                <option value="en">English</option>
              </select>
            </label>
            <label className="mu-row">
              {t('Grafika~Graphics')}
              <select value={quality} onChange={(e) => graphics(e.target.value)}>
                {['Auto', 'Performance', 'Balanced', 'Ultra'].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
            {controls(
              motion,
              () => {
                animate(!motion)
                pause(false)
              },
              t('Animacje~Motion'),
            )}
            {controls(
              sound,
              () => {
                toggleAudio(!sound)
                audio(!sound)
              },
              t('Dźwięk~Sound'),
            )}
            <p>
              {t(
                'Przeciągnij, aby obrócić widok. Zbliż dwoma palcami lub kółkiem myszy. Po wybraniu sceny działają też strzałki i + / −.~Drag to orbit. Pinch or scroll to zoom. Focus the scene to use arrows and + / −.',
              )}
            </p>
            <p>
              V · Developer Vision
              <br />M · {headings.rooms}
              <br />R · {t('Reset kamery~Reset camera')}
            </p>
            {row(headings.about, () => open('about'))}
          </>
        )
      case 'about':
        return (
          <>
            <h3>The Engineering Museum</h3>
            <p>Don’t just explore the products. Explore the engineering behind them.</p>
            <p>
              {t(
                'Warstwy pokazują kolejność czytania projektu oraz związki funkcji. Nie odtwarzają prywatnych sieci ani kolejności wywołań produkcyjnych. W laboratoriach używamy wyłącznie danych demonstracyjnych.~Layers explain system functions and reading order. They do not reconstruct private networks or live request traces. The labs use synthetic data.',
              )}
            </p>
            <p>
              {t(
                'Wpisy oznaczone jako wkłady open source dotyczą wyłącznie wskazanych zmian. B-AI wyrasta z B-Code. Brak dowodów na wspólny produkt z A4G lub autorstwo Kacpra w A4G.~Open source contributions cover only the linked changes. B-AI evolved from B-Code. Shared ownership or integration with A4G is unverified.',
              )}
            </p>
            <p>
              {t(
                'A4G opisuje analizy danych ze sprzedaży, ERP i handlu internetowego. W muzeum pozostaje zewnętrznym punktem odniesienia i nie zwiększa liczby realizacji Kacpra.~A4G describes sales, ERP and e-commerce analytics. It is an external reference excluded from the count of Kacper’s projects.',
              )}
            </p>
            <a className="mu-row" href="https://a4g.io/" target="_blank" rel="noreferrer">
              A4G · {t('osobny kontekst~separate context')}
            </a>
            <a className="mu-row" href={path(technical)}>
              {t('Engineering · Projekty i kod~Engineering · Projects and code')}
            </a>
          </>
        )
      case 'labs':
        return (
          <>
            {(Object.keys(lessons) as (keyof typeof lessons)[]).map((k) => {
              const [label, Icon, hint] = lessons[k]
              return (
                <button key={k} className="mu-row" onClick={() => enter(k)}>
                  <Icon />
                  <span>
                    {label}
                    <small>{t(hint)}</small>
                  </span>
                  <ChevronRight />
                </button>
              )
            })}
            <p>{t('Przykłady z publicznych repozytoriów~Examples from public repositories')}</p>
            {['nutri', 'leasing'].map((x) => (
              <a key={x} className="mu-row" href={path(technical + '?code=' + x)}>
                {nameFor(findProject(x), en)}
              </a>
            ))}
          </>
        )
      case 'edges':
        return (
          <>
            <div className="mu-kicker">{name}</div>
            <p>
              {id === 'b-crm'
                ? t(
                    'Prześledź przykładową zmianę statusu leada. To model edukacyjny na podstawie funkcji B-CRM.~Follow an example lead status change. Educational model based on B-CRM features.',
                  )
                : t(
                    'Wybierz parę warstw. Połączenia pokazują kontekst funkcji w kolejności czytania, bez założeń o ruchu w sieci.~Choose adjacent layers to explore their functional context, in reading order. Network calls are not inferred.',
                  )}
            </p>
            {connections.map((x, i) => row(x.label, () => followEdge(i), x.detail))}
            {row(t('Przejdź do warstw~Explore layers'), () => open('layer'))}
          </>
        )
      case 'links':
        return (
          <>
            {progress && (
              <>
                <h3>{t(progress.title)}</h3>
                <p>{t(progress.detail)}</p>
                {progress.ref === 'internal' && <small> {service}</small>}
                {chips(progress.tech)}
                {row(t('Wybierz połączenie~Inspect a link'), () => open('edges'))}
              </>
            )}
            <div className="mu-kicker">{technology ? t(families[technology.family]) : title}</div>
            {technology
              ? technology.projects.map((a) => (
                  <div key={a.id}>
                    <button className="mu-row" onClick={() => enter(mode, a.id)}>
                      <span>
                        {nameFor(a, en)}
                        <small>{t(states[a.status])}</small>
                      </span>
                      <GitFork />
                    </button>
                    {a.layers
                      .filter((l) => l.tech.includes(technology.id))
                      .map((l) => (
                        <p key={l.title}>
                          <strong>{t(l.title)} · </strong>
                          {t(l.detail)}
                          {l.ref === 'internal' && <small> {service}</small>}
                        </p>
                      ))}
                  </div>
                ))
              : p.layers.map((l, i) =>
                  i === selected ? null : (
                    <div key={i}>
                      <strong>{t(l.title)}</strong>
                      <p>{t(l.detail)}</p>
                      {chips(l.tech)}
                    </div>
                  ),
                )}
            <a className="mu-row" href={detailAddress}>
              {t('Engineering · Projekty i kod~Engineering · Projects and code')}
            </a>
          </>
        )
      case 'filters':
        return (
          <>
            <label className="mu-search">
              <Search />
              <input
                value={q}
                onChange={(e) => {
                  focusTech('')
                  look(e.target.value)
                }}
                placeholder={t('Szukaj technologii~Search technologies')}
              />
            </label>
            <select
              aria-label={t('Kategoria~Category')}
              value={category}
              onChange={(e) => {
                filter(e.target.value)
                focusTech('')
              }}
            >
              <option value="">{t('Wszystkie kategorie~All categories')}</option>
              {Object.entries(families).map(([v, n]) => (
                <option key={v} value={v}>
                  {t(n)}
                </option>
              ))}
            </select>
            <button
              className="mu-cta"
              onClick={() => {
                focusTech('')
                close()
              }}
            >
              {t('Pokaż na grafie~Show in graph')} · {techList.length}
              <Waypoints />
            </button>
            {row(headings.projects, () => open('projects'))}
            {techList.map((a) =>
              row(t(a.label), () => linkTo(a.id), t(families[a.family]) + ' · ' + a.projects.length),
            )}
          </>
        )
      case 'timeline':
        return (
          <>
            <p>
              {t(
                'Daty zmian w kodzie i udokumentowanych testów. Wybierz etap, aby obejrzeć aktualny eksponat.~Dates of commits and documented tests. Select a milestone to visit the current exhibit.',
              )}
            </p>
            {milestones.map(({ id, date, label, url }, i) => (
              <div className="mu-time" key={url}>
                <button
                  className="mu-row"
                  onClick={() => {
                    enter('hall', id)
                    setStamp(i)
                  }}
                >
                  <span>
                    {date} · {nameFor(findProject(id), en)}
                    <small>{t(label)}</small>
                  </span>
                </button>
                <a href={url} target="_blank" rel="noreferrer" aria-label={t('Źródło~Source')}>
                  <Link2 />
                </a>
              </div>
            ))}
          </>
        )
      case 'photo':
        return (
          <>
            {image && (
              <a href={image} target="_blank" rel="noreferrer">
                <img className="mu-picture" src={image} alt={name} />
              </a>
            )}
            <p>
              {image.startsWith('/orch/') || p.id === 'world'
                ? t('Render z gry~Game render')
                : t('Materiał z galerii projektu~Project gallery asset')}
            </p>
            <div className="mu-tags">
              {[Monitor, Tablet, Smartphone].map((Icon, i) => (
                <button
                  key={i}
                  onClick={() => {
                    resize(i)
                    close()
                  }}
                  aria-pressed={i === ratio}
                >
                  <Icon />
                  {['Desktop', 'Tablet', 'Mobile'][i]}
                </button>
              ))}
            </div>
            <p>
              {t(
                'Tablet i telefon pokazują wycinek tego samego materiału. Włącz ruch, by przesuwać kadr. Animacja pochodzi z muzeum.~Tablet and phone frames crop the same image. Turn motion on to pan. The animation belongs to the museum.',
              )}
            </p>
            {controls(
              pan,
              () => {
                play(!pan)
                close()
              },
              t('Ruch ekranu~Screen motion'),
            )}
            {row(t('Komponenty~Components'), () => enter('layers'))}
            {row('Evolution Timeline', () => open('timeline'))}
          </>
        )
      case 'layer':
        return (
          <>
            {p.layers.map((l, i) => (
              <div className="mu-time" key={i}>
                <button
                  className="mu-row"
                  aria-pressed={selected === i}
                  onClick={() => {
                    layer(i)
                    close()
                  }}
                >
                  <span>
                    {two(i + 1)} · {t(l.title)}
                    <small>{l.tech.map((a) => techName(a, en)).join(' · ')}</small>
                  </span>
                </button>
                <button
                  aria-pressed={!hidden.includes(i)}
                  aria-label={t('Widoczność~Visibility') + ' ' + t(l.title)}
                  disabled={!hidden.includes(i) && hidden.length === p.layers.length - 1}
                  onClick={() => {
                    hide((h) => (h.includes(i) ? h.filter((v) => v !== i) : [...h, i]))
                    if (i === selected) select(-1)
                    bridge(-1)
                    track(false)
                  }}
                >
                  {hidden.includes(i) ? <EyeOff /> : <Eye />}
                </button>
              </div>
            ))}
            {row(t('Złóż projekt~Reassemble'), () => enter('hall'))}
          </>
        )
      case 'project':
        return (
          <>
            <div className="mu-kicker">
              {t(states[p.status])} · {title}
            </div>
            {image && p.id !== 'b-ai' && p.id !== 'world' && (
              <button className="mu-img" onClick={() => enter('design')}>
                <img className="mu-picture" src={image} alt={name} />
              </button>
            )}
            <h3>{t(p.problem)}</h3>
            <p>{t(p.role)}</p>
            {chips(p.tech)}
            {p.game && (
              <a className="mu-row" href={path(p.game === 'b-ai' ? '/orchestrator/' : '/' + p.game + '/')}>
                {t('Otwórz rozdział~Open chapter')}
              </a>
            )}
            <a className="mu-row" href={path(technical + '?case=' + id)}>
              {t('Engineering · Projekty i kod~Engineering · Projects and code')}
            </a>
            {p.url && (
              <a className="mu-row" href={p.url} target="_blank" rel="noreferrer">
                {t('Zobacz realizację~Visit project')}
              </a>
            )}
            {p.repo && <SocialLinks en={en} githubOnly={p.repo} inline/>}
            {row('Evolution Timeline', () => open('timeline'))}
            {p.sources.map((href, i) => (
              <a key={href} className="mu-row" target="_blank" rel="noreferrer" href={href}>
                {t('Źródło~Source')} {two(i + 1)} · {new URL(href).hostname}
              </a>
            ))}
            {id === 'starcars' && (
              <p>
                <a
                  href="https://github.com/bmwcarit/digital-car-3d/tree/6261f53b5ac63c6686039d106fbbbfb693339d72/G05"
                  target="_blank"
                  rel="noreferrer"
                >
                  BMW X5 2018 (G05) © BMW Car IT
                </a>{' '}
                ·{' '}
                <a target="_blank" rel="noreferrer" href="https://creativecommons.org/licenses/by/4.0/">
                  CC BY 4.0
                </a>{' '}
                · {t('konwersja, kompresja i materiały~conversion, compression & materials')} — Bernecki World
              </p>
            )}
          </>
        )
    }
  }

  const progress = p.layers[selected],
    dnacount = technology
      ? technology.projects.length
      : p.tech.filter((k) => techList.some((a) => a.id === k)).length
  const focusing = !!progress
  const smart = t('Rozłóż na warstwy~Explode layers')
  const intro = pos === 0 && stamp < 0
  return (
    <div
      className={'mu' + (motion ? '' : ' mu-static')}
      data-mode={mode}
      data-entry={id}
      data-kind={graph ? 'graph' : lab ? 'lab' : detail ? 'detail' : 'show'}
    >
      <div className="mu-poster" />
      <Suspense fallback={null}>
        <Scene
          {...{
            p,
            mode,
            edge,
            query: q,
            category,
            tech,
            selected,
            spread,
            hidden,
            follow,
            paused,
            frame,
            image,
            ratio,
            pan,
            zoom,
            motion,
            en,
            quality,
            reset,
            pick,
          }}
        />
      </Suspense>
      <div className="mu-shade" />
      <header className="mu-head">
        <a className="mu-brand" aria-label="Bernecki World" href={path(experiencePath)}>
          <img src="/mark.svg" alt="" />
          <span>
            BERNECKI <b>WORLD</b>
          </span>
        </a>
        <i />
        <button className="mu-name" onClick={() => open('rooms')}>
          <Landmark />
          <span>{t('Muzeum~Museum')}</span>
        </button>
        <div className="mu-top">
          <a className="mu-recruit" href={mode === 'hall' && !location.search ? path(technical) : detailAddress}
            aria-label={t('Engineering · Projekty i kod~Engineering · Projects and code')}>
            <CodeXml />
            <span>Engineering</span>
          </a>
          <i />
          <button
            className="mu-sound"
            aria-pressed={sound}
            aria-label={t('Dźwięk~Sound')}
            onClick={() => {
              toggleAudio(!sound)
              audio(!sound)
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button aria-label={headings.settings} onClick={() => open('settings')}>
            <Settings2 />
          </button>
          <button className="mu-map" aria-label={headings.rooms} onClick={() => open('rooms')}>
            <LayoutGrid />
          </button>
          <a className="mu-home" href={path(experiencePath)}>
            <ArrowLeft />
            {t('Wróć do świata~Back to world')}
          </a>
        </div>
      </header>
      {mode === 'hall' && (
        <>
          <section className={'mu-hero' + (intro ? ' intro' : '')} key={id}>
            <button className="mu-kicker" onClick={() => open(stamp >= 0 ? 'timeline' : 'rooms')}>
              <i />
              {stamp >= 0 ? milestones[stamp].date : t('Rozdział 06~Chapter 06')}
              <em>/</em>
              {stamp >= 0 ? 'Timeline' : t('Wystawa główna~Grand exhibition')}
            </button>
            <h1>
              {intro ? (
                <>
                  Engineering
                  <br /> Museum<span>.</span>
                </>
              ) : (
                name
              )}
            </h1>
            <p className={stamp >= 0 ? 'mu-milestone' : undefined}>
              {stamp >= 0
                ? t(milestones[stamp].label)
                : intro
                  ? t(
                      'Zajrzyj pod obudowę B-CRM. Odkrywaj technologie, zależności i działający kod.~Look inside B-CRM. Explore technologies, dependencies and working code.',
                    )
                  : title}
            </p>
            <div className="mu-pair">
              {primary(() => enter('layers'), t('Rozłóż architekturę~Explore architecture'), <Layers3 />)}
              <button
                className="mu-aux"
                aria-label={t('O projekcie~Project details')}
                onClick={() => open('project')}
              >
                <Info />
              </button>
            </div>
          </section>
          <button className="mu-index" onClick={() => open('projects')}>
            <LayoutGrid />
            <span>{t('Katalog~Registry')}</span>
            <b>{projects.length}</b>
          </button>
        </>
      )}
      {(mode === 'hall' || design) && (
        <div className="mu-carousel">
          <button aria-label={t('Poprzedni eksponat~Previous exhibit')} onClick={() => cycle(-1)}>
            <ChevronLeft />
          </button>
          <button className="mu-project" onClick={() => open('projects')}>
            <small>
              {t('Eksponat~Exhibit')} {two(design ? gallery.indexOf(p) + 1 : pos + 1)} /{' '}
              {two(design ? gallery.length : projects.length)}
            </small>
            <strong>{name}</strong>
          </button>
          <button aria-label={t('Następny eksponat~Next exhibit')} onClick={() => cycle(1)}>
            <ChevronRight />
          </button>
        </div>
      )}
      {design && (
        <section className="mu-tools mu-design">
          <button className="mu-kicker" onClick={() => open('projects')}>
            <LayoutGrid /> Design & Motion
          </button>
          <h1>{name}</h1>
          <div className="mu-strip">
            {[Monitor, Tablet, Smartphone].map((Icon, i) => (
              <button
                key={i}
                aria-label={['Desktop', 'Tablet', 'Mobile'][i]}
                onClick={() => resize(i)}
                aria-pressed={i === ratio}
              >
                <Icon />
              </button>
            ))}
            <button aria-label="Motion" aria-pressed={pan} disabled={!motion} onClick={() => play(!pan)}>
              {pan ? <Pause /> : <Play />}
            </button>
            {p.images.length > 1 && (
              <button
                aria-label={t('Kolejne ujęcie~Next image')}
                onClick={() => photo((index + 1) % p.images.length)}
              >
                {index + 1}/{p.images.length}
                <ChevronRight />
              </button>
            )}
          </div>
          <div className="mu-pair">
            {primary(() => open('photo'), t('Obejrzyj materiał~Inspect image'), <Maximize2 />)}
            <button className="mu-aux" aria-label="Timeline" onClick={() => open('timeline')}>
              <History />
            </button>
          </div>
        </section>
      )}
      {detail && (
        <section className="mu-tools mu-layers">
          <button className="mu-kicker" onClick={() => enter('hall')}>
            <ArrowLeft /> {name} <em>/</em> Developer Vision
          </button>
          <h1>{focusing ? two(selected + 1) + ' · ' + t(progress.title) : t('Architektura~Architecture')}</h1>
          <button className="mu-note" onClick={() => open(edgeTitle ? 'edges' : 'links')}>
            {edgeTitle ||
              (focusing
                ? t(progress.detail)
                : t('Wybierz warstwę lub prześledź połączenia.~Choose a layer or trace the connections.'))}
            <ChevronRight />
          </button>
          <div className="mu-strip">
            {p.layers.map((l, i) => (
              <button
                key={i}
                title={t(l.title)}
                aria-label={t(l.title)}
                data-layer={i}
                data-off={hidden.includes(i)}
                aria-pressed={i === selected}
                onClick={() => layer(i)}
              >
                {two(i + 1)}
              </button>
            ))}
            <button
              title={t('Widoczność~Visibility')}
              aria-label={t('Widoczność~Visibility')}
              onClick={() => open('layer')}
            >
              <Eye />
            </button>
          </div>
          <div className="mu-slide">
            <Layers3 />
            <input
              aria-label={t('Rozsunięcie~Separation')}
              type="range"
              min="0"
              max="1"
              step=".01"
              value={spread}
              onChange={(e) => {
                space(+e.target.value)
                pause(false)
              }}
            />
            <button
              aria-label={headings.edges}
              title={headings.edges}
              aria-pressed={edge >= 0}
              onClick={() => open('edges')}
            >
              <Waypoints />
            </button>
            <button
              title={t('Pauza~Pause')}
              aria-label={t('Pauza~Pause')}
              disabled={!motion}
              aria-pressed={paused}
              onClick={() => pause(!paused)}
            >
              {paused ? <Play /> : <Pause />}
            </button>
            <button
              title={t('Śledź przepływ~Follow flow')}
              aria-label={t('Śledź przepływ~Follow flow')}
              aria-pressed={follow && edge < 0}
              onClick={() => {
                select(-1)
                hide([])
                space(1)
                pause(false)
                bridge(-1)
                track(!follow || edge >= 0)
                if (!motion) open('edges')
              }}
            >
              <Route />
            </button>
          </div>
          {focusing && (
            <div className="mu-related">
              {progress.tech.length ? (
                chips(progress.tech)
              ) : (
                <small>{t('Brak potwierdzonej biblioteki~No verified library')}</small>
              )}
            </div>
          )}
          <div className="mu-pair">
            {primary(
              advance,
              selected < 0
                ? t('Wybierz warstwę~Inspect layer')
                : selected === p.layers.length - 1
                  ? t('Złóż projekt~Reassemble')
                  : t('Następna warstwa~Next layer'),
            )}
            <button
              className="mu-aux"
              aria-label={t('Złóż projekt~Reassemble')}
              onClick={() => enter('hall')}
            >
              <Boxes />
            </button>
          </div>
        </section>
      )}
      {graph && (
        <section className="mu-tools mu-graph">
          <button className="mu-kicker" onClick={() => open('filters')}>
            <ListFilter />{' '}
            {category
              ? t(families[category as keyof typeof families])
              : mode === 'dna'
                ? 'Technology DNA'
                : 'Technology Galaxy'}
          </button>
          <h1>{technology ? t(technology.label) : name}</h1>
          <p>
            {dnacount
              ? (technology
                  ? t('Powiązane projekty~Related projects')
                  : t('Powiązane technologie~Related technologies')) +
                ' · ' +
                dnacount
              : p.tech.length
                ? t('Brak zgodnych powiązań~No matching links')
                : t('Stack niepotwierdzony~Stack not confirmed')}
          </p>
          <div className="mu-related">
            {technology ? (
              <div className="mu-tags">
                {technology.projects.map((a) => (
                  <button key={a.id} onClick={() => enter(mode, a.id)}>
                    {nameFor(a, en)}
                  </button>
                ))}
              </div>
            ) : (
              chips(p.tech.filter((k) => techList.some((a) => a.id === k)))
            )}
          </div>
          <div className="mu-pair">
            {primary(() => open('filters'), t('Przeszukaj graf~Search the graph'), <Search />)}
            <button className="mu-aux" onClick={() => open('links')} aria-label={t('Powiązania~Links')}>
              <Info />
            </button>
          </div>
        </section>
      )}
      {!lab && (
        <div className="mu-cam">
          <button
            aria-label={t('Zbliż~Zoom in')}
            disabled={zoom < 0.61}
            onClick={() => setZoom((x) => x - 0.15)}
          >
            <Plus />
          </button>
          <button
            aria-label={t('Oddal~Zoom out')}
            disabled={zoom > 1.3}
            onClick={() => setZoom((x) => x + 0.15)}
          >
            <Minus />
          </button>
          <button aria-label={t('Wycentruj~Recenter')} onClick={resetCam}>
            <Focus />
          </button>
        </div>
      )}
      {lab && (
        <div className="mu-lab">
          <Suspense fallback={null}>
            <Lab
              mode={mode as keyof typeof lessons}
              en={en}
              close={() => enter('hall')}
              onFrame={show}
              initialCode={
                id === 'cardevo'
                  ? 'wallet'
                  : id === 'energy'
                    ? 'solar'
                    : id === 'b-ai'
                      ? 'ai'
                      : id === 'starcars'
                        ? 'car'
                        : 'crm'
              }
            />
          </Suspense>
        </div>
      )}
      <footer className="mu-foot">
        <button className="mu-dir" onClick={() => open('rooms')}>
          <LayoutGrid />
          {headings.rooms}
        </button>
        <nav>
          {nav.map(([key, Icon, label]) => (
            <button
              data-room={key}
              aria-pressed={key === mode || (key === 'hall' && detail) || (key === 'labs' && lab)}
              key={key}
              onClick={() => (key === 'labs' ? open('labs') : enter(key))}
            >
              <Icon />
              <span>
                {key === 'dna' ? (
                  <>
                    <b>Technology </b>DNA
                  </>
                ) : (
                  t(label)
                )}
              </span>
            </button>
          ))}
        </nav>
        <button className="mu-extra" onClick={() => open('timeline')}>
          <History />
          Timeline
        </button>
      </footer>
      {panel && (
        <Sheet key={panel} title={headings[panel]} en={en} close={close}>
          {drawer()}
        </Sheet>
      )}
    </div>
  )
}

export default App
