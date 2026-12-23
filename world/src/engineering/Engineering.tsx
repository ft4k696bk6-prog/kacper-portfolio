import { experiencePath } from '../routes'
import { useLayoutEffect, useRef, useState } from 'react'
import { Box, CodeXml, FileText, FlaskConical, Mail, MapPin, ShieldCheck } from 'lucide-react'
import { projectPreview } from '@/lib/project-preview'
import { cvDownload } from '@/lib/cv-download'
import { SocialLinks, BookingCTA, profileURLs } from '../perspective/SocialLinks'
import { engineeringPath, projectForCase, worldPath } from './bridge'
import { caseStudies, type Case } from './projects'
import { evidenceFor } from './evidence'
import { competenceMap, contributions, credentials, topics } from './profile'
import Playground from './Playground'
import './engineering.css'
import './reading.css'

type Props = { en: boolean }
type Listing = Props & { list: Case[] }
const person = (en: boolean) => ({
  '@type': 'Person',
  '@id': 'https://bernecki.dev/#person',
  name: 'Kacper Bernecki',
  jobTitle: 'AI & Systems Implementation Engineer',
  knowsAbout: competenceMap(en).flatMap((group) => group.items.map((item) => item.name)),
  url: 'https://bernecki.dev' + (en ? '/en' : '') + '/engineering/',
  sameAs: profileURLs,
  image: 'https://bernecki.dev/images/profile-3-cutout.png',
})
function Profile({ en }: Props) {
  return (
    <div id="cv" className="eng-wrap eng-profile">
      <div>
        <p className="eng-label">
          <span />
          {en ? 'Engineering profile' : 'Profil techniczny'}
        </p>
        <h2 className="eng-role">AI &amp; Systems Implementation Engineer</h2>
        <p className="eng-intro">
          {en
            ? 'I translate operational problems into working systems: AI-assisted workflows, API integrations, reliable data processing and human approval. B-CRM provides a production example, with 4,494 lead records and 51,697 history entries at the December 2026 snapshot.'
            : 'Przekładam problemy operacyjne na działające systemy: procesy z AI, integracje API, niezawodne przetwarzanie danych i akceptację przez człowieka. Przykład produkcyjny to B-CRM z 4 494 rekordami leadów i 51 697 wpisami historii w zestawieniu z grudnia 2026.'}
        </p>
      </div>
      <div className="eng-recruit">
        <div className="eng-actions">
          <a
            className="eng-button eng-primary"
            data-track="contact"
            href={en ? '/en/contact' : '/kontakt'}
            aria-haspopup="dialog"
          >
            <Mail size={17} aria-hidden />
            {en ? 'Recruitment contact' : 'Kontakt rekrutacyjny'}
          </a>
          <a
            className="eng-button"
            data-track="cv"
            {...cvDownload(en)}
          >
            <FileText size={17} aria-hidden />
            {en ? 'Download CV' : 'Pobierz CV'}
          </a>
        </div>
        <BookingCTA en={en} />
        <div className="eng-contact-links">
          <SocialLinks en={en} />
          <span className="eng-place">
            <MapPin size={16} aria-hidden />
            Rzeszów, {en ? 'Poland' : 'Polska'}
          </span>
        </div>
      </div>
    </div>
  )
}

function Scenario({ project, en }: { project: Case; en: boolean }) {
  const [active, select] = useState(0)
  const panels = [
    [en ? 'Example' : 'Przykład', project.sample],
    [en ? 'Decision' : 'Decyzja', project.decision],
    [en ? 'Limits' : 'Ograniczenia', project.limit],
  ]
  return (
    <div className="eng-scenario">
      <div role="group" aria-label={project.scenario}>
        {panels.map(([label], index) => (
          <button type="button" key={label} aria-pressed={index === active} onClick={() => select(index)}>
            {label}
          </button>
        ))}
      </div>
      <strong>{project.scenario}</strong>
      <div aria-live="polite">
        {panels.map(([label, description], index) => (
          <p key={label} hidden={index !== active}>{description}</p>
        ))}
      </div>
    </div>
  )
}

function Diagram({ project, en }: { project: Case; en: boolean }) {
  const streams = project.parallel
    ? [
        { title: en ? 'Website estimate' : 'Wycena na stronie', steps: project.flow },
        { title: en ? 'Ad lead intake' : 'Zgłoszenie z reklamy', steps: project.parallel },
      ]
    : [{ title: '', steps: project.flow }]
  return (
    <div className="eng-process">
      <p>{project.architecture}</p>
      <Scenario key={project.slug} project={project} en={en} />
      {streams.map(({ title, steps }) => (
        <div key={title} className="eng-stream">
          {title && <h3>{title}</h3>}
          <ol className="eng-flow" role="list" aria-label={title || project.name}>
            {steps.map(({ title, detail }, index) => (
              <li key={index}>
                <div className="eng-flow-node" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </div>
                <div>
                  <strong>{title}</strong>
                  <p>{detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  )
}

function Architecture({ en, list }: Listing) {
  const [index, select] = useState(0)
  const current = list[index]
  return (
    <div id="architecture" className="eng-faq eng-diagrams">
      <details>
        <summary>{en ? 'Architecture diagrams' : 'Diagramy architektury'}</summary>
        <div className="eng-select" role="group" aria-label={en ? 'System to inspect' : 'Wybierz system'}>
          {list.map((p, i) => (
            <button type="button" key={p.slug} aria-pressed={i === index} onClick={() => select(i)}>
              {p.name}
            </button>
          ))}
        </div>
        <div className="eng-diagram">
          <h3>{current.name}</h3>
          <Diagram project={current} en={en} />
          <a className="eng-link" href={current.url} data-track="project" data-project={current.slug}>
            {en ? 'Read case study' : 'Zobacz analizę projektu'}
          </a>
        </div>
      </details>
    </div>
  )
}

function ProductionHighlights({ en }: Props) {
  const bcrm = evidenceFor('b-crm', en)?.snapshot
  if (!bcrm) return null
  return (
    <section className="eng-section eng-impact" id="production-evidence" aria-labelledby="production-evidence-title">
      <h2 id="production-evidence-title">{en ? 'Production systems. Measured scale.' : 'Systemy produkcyjne. Zmierzona skala.'}</h2>
      <p>{en ? 'B-CRM / Re-Energy System — production database snapshot, not demonstration data.' : 'B-CRM / Re-Energy System — stan bazy produkcyjnej, nie dane demonstracyjne.'}</p>
      <dl className="eng-impact-grid">
        {bcrm.metrics.slice(0, 4).map(metric => (
          <div key={metric.label}>
            <dt>{metric.label}</dt>
            <dd>{en ? metric.value : metric.value.replaceAll(',', ' ')}</dd>
          </div>
        ))}
      </dl>
      <p className="eng-impact-note">{bcrm.source} {en ? 'Counts include repeated events.' : 'Zliczenia obejmują powtarzające się zdarzenia.'}</p>
      <a className="eng-link" href={(en ? '/en' : '') + '/engineering/b-crm/'}>{en ? 'See architecture, results and methodology' : 'Zobacz architekturę, wyniki i metodę pomiaru'}</a>
    </section>
  )
}

function ProjectEvidence({ project, en }: { project: Case; en: boolean }) {
  const evidence = evidenceFor(project.slug, en)
  if (!evidence) return null
  return (
    <section className="eng-impact eng-case-impact" aria-label={en ? 'Evidence and measurement' : 'Dowody i pomiary'}>
      <h2>{en ? 'Evidence and measurement' : 'Dowody i pomiary'}</h2>
      {evidence.snapshot && <>
        <h3>{en ? 'Observed records — 14 December 2026' : 'Zarejestrowane dane — 14 grudnia 2026'}</h3>
        <dl className="eng-impact-grid">
          {evidence.snapshot.metrics.map(metric => (
            <div key={metric.label}>
              <dt>{metric.label}</dt>
              <dd>{en ? metric.value : metric.value.replaceAll(',', ' ')}</dd>
            </div>
          ))}
        </dl>
        <p className="eng-impact-note">{evidence.snapshot.source}</p>
        <p className="eng-impact-note">{evidence.snapshot.scope}</p>
      </>}
      <h3>{en ? 'Implementation and test evidence' : 'Parametry implementacji i dowody testowe'}</h3>
      <div className="eng-impact-spec">
        <strong>{evidence.value}</strong>
        <span>{evidence.title}</span>
      </div>
      <p>{evidence.detail}</p>
      <p className="eng-impact-note">{evidence.limitation}</p>
      <details className="eng-impact-method">
        <summary>{en ? 'Further measurements' : 'Dalsze pomiary'}</summary>
        <p>{evidence.measure}</p>
      </details>
    </section>
  )
}

function Studies({ en, list }: Listing) {
  return (
    <section id="technical-projects" className="eng-studies">
      <h2 className="eng-projects-heading">{en ? 'Engineering case studies' : 'Projekty techniczne'}</h2>
      <div className="eng-grid">
        {list.map((p) => (
          <a key={p.slug} href={p.url} className="eng-card" data-track="project" data-project={p.slug}>
            <div className="eng-cover">
              <img {...projectPreview(p.image.src, 'comparison')} alt={p.image.alt} width="1600" height="900" loading="lazy" decoding="async" />
            </div>
            <div>
              <h3>{p.name}</h3>
              <p>{p.intro}</p>
              <small>{p.status}</small>
              {p.slug === 'b-crm' && <p className="eng-card-proof">{en ? '4,494 production leads · 51,697 history entries' : '4 494 leady produkcyjne · 51 697 wpisów historii'}</p>}
              {p.slug === 'cardevo' && <p className="eng-card-proof">{en ? '175 accessible programs, including demos' : '175 dostępnych programów, w tym dema'}</p>}
              {p.slug === 'starcars' && <p className="eng-card-proof">{en ? '15-minute reconciliation · 4 delivery records' : 'Uzgadnianie co 15 min · 4 rekordy dostawy'}</p>}
              {p.slug === 'b-ai' && <p className="eng-card-proof">{en ? 'Shared inbox · Approval rules · Dashboard' : 'Skrzynka · Reguły akceptacji · Panel'}</p>}
            </div>
          </a>
        ))}
      </div>
      <p className="eng-explore">
        <a className="eng-link" href={experiencePath}>{en ? 'Explore Bernecki World' : 'Mapa Bernecki World'}</a>
        <a className="eng-link" href={engineeringPath(en,'technical')}>{en ? 'All projects and code' : 'Wszystkie projekty i kod'}</a>
      </p>
      <Architecture en={en} list={list} />
    </section>
  )
}

function proofLabel(p: Case, en: boolean, short = false) {
  if (p.slug === 'interactive-portfolio') return en ? 'Play The Final Core' : 'Zagraj w The Final Core'
  if (p.slug === 'b-ai') return en ? 'Try B-AI' : 'Wypróbuj B-AI'
  if (p.slug === 'starcars')
    return short ? (en ? 'Calculator' : 'Kalkulator') : en ? 'Open calculator' : 'Otwórz kalkulator'
  return short ? (en ? 'Product demo' : 'Demo produktu') : en ? 'Open demo' : 'Otwórz demo'
}
function Evidence({ p, en, short = false }: { p: Case; en: boolean; short?: boolean }) {
  if (p.publicCode) return <SocialLinks en={en} githubOnly={p.proof} />
  return (
    <a
      className={short ? undefined : 'eng-button eng-primary'}
      data-track="evidence"
      data-project={p.slug}
      href={p.proof}
      target={p.proof.startsWith('https:') ? '_blank' : undefined}
      rel="noopener noreferrer"
    >
      {proofLabel(p, en, short)}
    </a>
  )
}

function FinalCoreGallery({ en, cover }: Props & { cover: NonNullable<Case['image']> }) {
  const [active, select] = useState(0)
  const screens = [
    { ...cover, title: 'The Final Core' },
    {
      src: '/images/projects/final-core-mission.jpg',
      title: en ? 'Wallet outage' : 'Awaria Wallet',
      alt: en
        ? 'Phase 03/06. Simulated Wallet HTTP 503 outage, red core and highlighted Cardevo route'
        : 'Faza 03/06. Symulowana awaria Wallet HTTP 503, czerwony rdzeń i wyróżniona trasa Cardevo',
    },
    {
      src: '/images/projects/final-core-vision.jpg',
      title: 'Developer Vision',
      alt: en
        ? 'Developer Vision from above with colour-coded connections and layer labels for six projects'
        : 'Developer Vision z góry z kolorowymi połączeniami i podpisami warstw sześciu projektów',
    },
  ]
  const screen = screens[active]
  return (
    <figure className="eng-world-gallery">
      <img src={screen.src} alt={screen.alt} width="1600" height="900" />
      <figcaption className="eng-select" aria-label={en ? 'The Final Core screenshots' : 'Zrzuty z The Final Core'}>
        {screens.map((item, i) => (
          <button key={item.src} type="button" aria-pressed={active === i} onClick={() => select(i)}>
            {item.title}
          </button>
        ))}
      </figcaption>
    </figure>
  )
}

function CompetenceMap({ en, list }: Listing) {
  const rows = competenceMap(en)
  const [key, setKey] = useState(rows[0].items[0].id)
  const selected = rows.flatMap((row) => row.items).find((item) => item.id === key)!
  const project = list.find((p) => p.slug === selected.slug)!
  // On mobile the active panel moves beneath the selected row. Anchor the
  // tapped control, including when a taller panel above it disappears.
  const anchor = useRef<{ button: HTMLButtonElement; top: number } | null>(null)
  useLayoutEffect(() => {
    if (!anchor.current) return
    const { button, top } = anchor.current
    anchor.current = null
    if (matchMedia('(max-width: 700px)').matches) {
      window.scrollBy({ top: button.getBoundingClientRect().top - top, behavior: 'instant' })
    }
  }, [key])
  const evidence = (
    <div className="eng-evidence" aria-live="polite">
      <small>
        {project.name} · {project.status}
      </small>
      <h3>{selected.name}</h3>
      <p>{selected.text}</p>
      <a href={project.url} data-track="project" data-project={project.slug}>
        {en ? 'Case study' : 'Analiza projektu'}
      </a>
      <Evidence p={project} en={en} short />
      {!project.publicCode && project.slug !== 'interactive-portfolio' && (
        <p className="eng-note">
          {en
            ? 'Private code. The public demo illustrates part of the workflow.'
            : 'Kod prywatny. Publiczne demo ilustruje część procesu.'}
        </p>
      )}
    </div>
  )
  return (
    <section className="eng-section" id="engineering-map">
      <h2 id="map">{en ? 'Engineering map' : 'Mapa kompetencji'}</h2>
      <p>
        {en
          ? 'Select a technology to see the problem it solved and inspect the project.'
          : 'Wybierz technologię i sprawdź, jaki problem rozwiązała w projekcie.'}
      </p>
      <div className="eng-map">
        <div>
          {rows.map(({ label, items }, index) => (
            <div className="eng-row" key={index}>
              <h3>{label}</h3>
              <div>
                {items.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    aria-pressed={item === selected}
                    onClick={(e) => {
                      if (item.id === key) return
                      anchor.current = {
                        button: e.currentTarget,
                        top: e.currentTarget.getBoundingClientRect().top,
                      }
                      setKey(item.id)
                    }}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
              {items.includes(selected) && <div className="eng-mobile-detail">{evidence}</div>}
            </div>
          ))}
        </div>
        <div className="eng-desktop-detail">{evidence}</div>
      </div>
    </section>
  )
}

function Experience({ en }: Props) {
  const lang = en ? 'en' : 'pl'
  return (
    <section className="eng-section" id="experience">
      <h2>{en ? 'Experience & knowledge' : 'Doświadczenie i wiedza'}</h2>
      <div className="eng-history">
        <div>
          <small>2023 – {en ? 'present' : 'obecnie'}</small>
          <h3>{en ? 'Independent full-stack developer' : 'Niezależny programista full-stack'} · bernecki.dev</h3>
          <p>
            {en
              ? 'Since June 2024 I have been building B-CRM for Re-Energy System. I translated sales rules into weighted lead assignment, scoped access and quote generation.'
              : 'Od czerwca 2024 r. rozwijam B-CRM dla Re-Energy System. Przełożyłem zasady pracy zespołu sprzedaży na ważony przydział kontaktów, dostęp według ról i generowanie ofert.'}
          </p>
        </div>
        <div>
          <small>{en ? 'Roles of interest' : 'Kierunki zawodowe'}</small>
          <p>
            AI Implementation Engineer · Systems &amp; Integration Engineer · Automation Engineer
          </p>
        </div>
      </div>
      <div className="eng-faq">
        {topics(en).map(([title, body], index) => (
          <details key={index}>
            <summary>{title}</summary>
            <p>{body}</p>
          </details>
        ))}
      </div>
      <div id="tech-stack">
        <h3>{en ? 'Technologies & tools' : 'Technologie i narzędzia'}</h3>
        <dl>
          <div>
            <dt>Full-stack</dt>
            <dd>TypeScript · React · Next.js · Node.js · Python · FastAPI · C# · .NET</dd>
          </div>
          <div>
            <dt>{en ? 'AI & agents' : 'AI i agenci'}</dt>
            <dd>OpenAI GPT · Anthropic Claude · Gemini · OpenRouter · MCP · Codex</dd>
          </div>
          <div>
            <dt>{en ? 'Data & testing' : 'Dane i testy'}</dt>
            <dd>PostgreSQL · Supabase · SQLite · Vitest · Playwright · GitHub Actions</dd>
          </div>
        </dl>
        <a href="#map" className="eng-link">{en ? 'Explore tools by project' : 'Zobacz zastosowania w projektach'}</a>
      </div>
      <div className="eng-credentials">
        <h3 id="open-source">{en ? 'Open-source contributions' : 'Wkład w open source'} ({contributions.length})</h3>
        <ul className="eng-contributions" aria-labelledby="open-source">
          {contributions.map((c) => (
            <li key={c.href}>
              <a href={c.href} target="_blank" rel="noopener noreferrer">
                {c.name} #{c.number}
              </a>
              <p>{c.summary[lang]}</p>
            </li>
          ))}
        </ul>
        <h3 id="certifications">{en ? 'Certifications' : 'Certyfikaty'}</h3>
        <ul className="eng-certificates" aria-labelledby="certifications">
          {credentials.map((c) => (
            <li key={c.title}>
              <a href={c.verification} target="_blank" rel="noopener noreferrer">
                <img src={c.image} width={c.width} height={c.height} alt="" loading="lazy" />
                <div>
                  <h4>{c.title}</h4>
                  <p>
                    {c.issuer} · <time dateTime={c.date}>{c.dateLabel[lang]}</time>
                  </p>
                  <span>
                    <ShieldCheck size={18} aria-hidden />
                    {en ? 'Verify certificate' : 'Zweryfikuj certyfikat'}
                  </span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <a className="eng-external" href="/final/" data-track="experience">
        <Box aria-hidden />
        {en ? 'Play The Final Core' : 'Zagraj w The Final Core'} · Systems United
      </a>
    </section>
  )
}

export function EngineeringIdentity({ en }: Props) {
  return (
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ProfilePage',
            url: 'https://bernecki.dev' + (en ? '/en' : '') + '/engineering/',
            name: 'Kacper Bernecki — AI & Systems Implementation Engineer',
            inLanguage: en ? 'en' : 'pl',
            mainEntity: person(en),
          }),
        }}
      />
  )
}

export default function Engineering({ en }: Props) {
  const list = caseStudies(en)
  return (
    <div className="eng-root">
      <Profile en={en} />
      <div className="eng-wrap">
        <ProductionHighlights en={en} />
        <Studies en={en} list={list} />
        <CompetenceMap en={en} list={list} />
        <section className="eng-section" id="playground">
          <h2>Engineering Playground</h2>
          <Playground en={en} />
        </section>
        <Experience en={en} />
      </div>
    </div>
  )
}

type CaseProps = Props & { caseId: string }
export function CaseArticle({ caseId, en }: CaseProps) {
  const list = caseStudies(en)
  const p = list.find((item) => item.slug === caseId)
  if (!p) return null
  const project = projectForCase(caseId)
  const finale = caseId === 'interactive-portfolio'
  const next = list[(list.indexOf(p) + 1) % list.length]
  const tech = competenceMap(en)
    .flatMap((row) => row.items)
    .filter((item) => item.slug === p.slug)
  return (
    <div key={p.slug} className="eng-root" data-case={p.slug}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Article',
            inLanguage: en ? 'en' : 'pl',
            headline: p.name,
            mainEntityOfPage: 'https://bernecki.dev' + p.url,
            ...(p.image && { image: new URL(p.image.src,'https://bernecki.dev').href }),
            description: p.intro,
            author: person(en),
            url: 'https://bernecki.dev' + p.url,
          }),
        }}
      />
      <article className="eng-study eng-wrap">
        <div className="eng-lead">
          <div>
            <small>{p.status}</small>
            <h1>{p.name}</h1>
            <p>{p.intro}</p>
            <div className="eng-actions">
              <Evidence p={p} en={en} />
              {p.slug === 'b-ai' ? (
                <a className="eng-button" href="#playground">
                  <FlaskConical size={16} aria-hidden />
                  {en ? 'Test a refund request' : 'Sprawdź obsługę zwrotu'}
                </a>
              ) : finale ? null : p.publicCode ? (
                <a
                  className="eng-button"
                  href={p.demo}
                  data-track="demo"
                  data-project={p.slug}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {en ? 'Open site' : 'Otwórz stronę'}
                </a>
              ) : (
                <a className="eng-button" href="#playground">
                  <FlaskConical size={16} aria-hidden />
                  {en ? 'Simulation' : 'Symulacja'}
                </a>
              )}
            </div>
            <nav className="eng-related" aria-label={en ? 'Explore this project' : 'Poznaj projekt'}>
              <a href={engineeringPath(en, 'technical', project)}><CodeXml size={17} aria-hidden />
                {en ? 'Architecture and code' : 'Architektura i kod'}
              </a>
              {p.slug === 'b-ai' ? (
                <a href={(en ? '/en' : '') + '/case-studies/b-ai'}>
                  {en ? 'See the chat and dashboard' : 'Zobacz czat i panel'}
                </a>
              ) : !finale && <a href={worldPath(project)}><Box size={17} aria-hidden />
                {en ? 'Explore in World' : 'Otwórz w World'}
              </a>}
            </nav>
            {p.extra && (
              <a
                href={p.extra}
                target="_blank"
                rel="noopener noreferrer"
                data-track="demo"
                data-project={p.slug}
                className="eng-link"
              >
                {en ? 'Dashboard prototype' : 'Prototyp panelu'}
              </a>
            )}
          </div>
          {finale ? (
            <FinalCoreGallery en={en} cover={p.image} />
          ) : p.slug === 'b-ai' ? (
            <a className="eng-bai-view" href={p.proof + '#panel'}>
              <img src={p.image.src} alt={p.image.alt} width={1600} height={900} fetchPriority="high"/>
              <span>{en ? 'Explore the dashboard with sample data' : 'Otwórz panel z przykładowymi danymi'}</span>
            </a>
          ) : p.slug === 'cardevo' ? (
            <div className="restored eng-wallet">
              <div className="cardevo-coffee-crop">
                <img className="cardevo-coffee-image" src={p.image.src} alt={p.image.alt} width={1146} height={1373}/>
              </div>
            </div>
          ) : (
            <figure className="eng-lead-view">
              <img src={p.image.src} alt={p.image.alt} width={1600} height={900} />
            </figure>
          )}
        </div>
        <div className="eng-columns">
          <div>
            <h2>Problem</h2>
            <p>{p.problem}</p>
          </div>
          <div>
            <h2>{en ? 'My contribution' : 'Mój udział'}</h2>
            <p>{p.role}</p>
          </div>
        </div>
        <h2>{en ? 'Data flow and failure handling' : 'Przepływ danych i obsługa błędów'}</h2>
        <Diagram en={en} project={p} />
        <div className="eng-stack">
          {tech.map((t) => (
            <a key={t.id} href={'#' + t.id}>
              {t.name}
            </a>
          ))}
        </div>
        <h2>{en ? 'Outcome' : 'Efekt'}</h2>
        <p>{p.effect}</p>
        <ProjectEvidence project={p} en={en} />
        <div className="eng-faq">
          <details>
            <summary>{en ? 'How the technologies fit together' : 'Zastosowanie technologii'}</summary>
            <dl className="eng-uses">
              {tech.map((t) => (
                <div id={t.id} tabIndex={-1} key={t.id}>
                  <dt>{t.name}</dt>
                  <dd>{t.text}</dd>
                </div>
              ))}
            </dl>
          </details>
        </div>
        {!finale && !p.publicCode && (
          <section id="playground" className="eng-section" tabIndex={-1}>
            <h2>{p.slug === 'b-ai' ? p.scenario : 'Playground'}</h2>
            <Playground en={en} initial={p.slug} />
          </section>
        )}
        <a className="eng-external" href={next.url} data-track="project" data-project={next.slug}>
          {en ? 'Next project' : 'Następny projekt'} · {next.name}
        </a>
      </article>
    </div>
  )
}
