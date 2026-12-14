import { ChapterLink } from '../engineering/ChapterLink'
import { useState, useEffect, useRef, lazy, Suspense, type ReactNode } from 'react'
import {
  Activity,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  CircleAlert,
  CircleCheck,
  Volume2,
  VolumeX,
  Settings,
  Map as MapIcon,
  Info,
  CodeXml,
  ListChecks,
  Box,
  Mail,
  CarFront,
  Contact,
  Layers,
  LockKeyhole,
  RotateCcw,
  Workflow,
  ClipboardList,
  Gavel,
  ScanLine,
  Ship,
  Calculator,
  Send,
  KeyRound,
  ExternalLink,
} from 'lucide-react'
import '../fonts.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-ext-500.css'
import '../card/district.css'
import { isAudioEnabled, tone, toggleAudio } from '../sound'
import { travel, experiencePath } from '../routes'
import { read, write } from '../data'
import { resolveQuality } from '../quality'
import {
  createGame,
  reduce,
  lots,
  leads,
  total,
  damageFor,
  type Action,
  type Game,
  type Mission,
  type Part,
} from './engine'
import {
  champagne,
  local,
  tr,
  steps,
  zl,
  num,
  zones,
  defaultView,
  type Task,
  type Area,
  type Context,
  type View,
} from './shared'
import { Sheet } from './Sheet'
import { architecture } from './knowledge'
import Documents, { useDelivery } from './Delivery'
import { useSide } from './Side'
import { PriceNodes, pricing } from './Pricing'
import { Inbox, useIntake } from './Intake'
import { ImportPreview } from './ImportPreview'
import './star.css'
const Garage = lazy(() => import('./Garage')),
  Graph = lazy(() => import('./Graph')),
  Shipping = lazy(() => import('./Shipping'))
const saveKey = 'star.ch03.v1',
  backup = 'star.checkpoint',
  seq = (n: number) => String(n).padStart(2, '0')
function load() {
  const s = read<Game | null>(saveKey, null)
  return s &&
    s.mission >= 1 &&
    s.mission <= 9 &&
    lots[s.lot] &&
    leads[s.lead] &&
    s.last &&
    s.costs &&
    s.shipping &&
    s.auction &&
    Array.isArray(s.logs)
    ? s
    : createGame()
}
function ModelCredit({ en }: { en: boolean }) {
  const t = local(en)
  return (
    <>
      <p>
        {t(
          'BMW X5 G05 przed liftingiem. Miniatura przedstawia ten sam model z 2018 r. Roczniki i konfiguracje aukcyjne są symulowane.',
          'Pre-facelift BMW X5 G05. The thumbnail uses the same 2018 model. Auction years and options are simulated.',
        )}
      </p>
      <small>
        <a
          href="https://github.com/bmwcarit/digital-car-3d/tree/6261f53b5ac63c6686039d106fbbbfb693339d72/G05"
          target="_blank"
          rel="noreferrer"
        >
          BMW Car IT · G05
        </a>
        {' · '}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
          CC BY 4.0
        </a>
        <br />
        {t(
          'Adaptacja do GLB, materiały, cienie i animacje.',
          'Adapted to GLB with new materials, shadows and animation.',
        )}
        <br />
        <a href="https://polyhaven.com/a/studio_small_03" target="_blank" rel="noreferrer">
          Studio Small 03 · Greg Zaal · Poly Haven · CC0
        </a>
      </small>
    </>
  )
}
function App() {
  const [noGl, fallback] = useState(false),
    [still, showPhoto] = useState<Part | 'wheels'>('front')
  const [g, state] = useState(load),
    m = g.mission,
    lot = lots[g.lot],
    lead = leads[g.lead]
  const [en, lang] = useState(!read('pl', true)),
    t = local(en),
    l = tr(en)
  const [quality, level] = useState(read('quality', 'Auto') as string),
    [motion, animate] = useState(!read('still', matchMedia('(prefers-reduced-motion: reduce)').matches)),
    [haptic, vibe] = useState(read('crm.vibrate', false)),
    [sound, audio] = useState(isAudioEnabled)
  const [area, select] = useState<Area>(() =>
      new URLSearchParams(location.search).get('view') === 'g05' ? 'garage' : 'play',
    ),
    [cover, home] = useState(() => !read('star.active', g.last.seq > 0)),
    play = area === 'play',
    intro = cover && play,
    dev = area === 'dev' || area === 'lab',
    garage = area === 'garage'
  const [bay, markBay] = useState(m - 1)
  const [part, focus] = useState<Part>('front'),
    [view, setView] = useState<View>(() => ({ ...defaultView, paint: read('star.paint', '') })),
    [node, point] = useState(0)
  const [sheet, show] = useState<{ id: number; title: string; node: ReactNode } | null>(null),
    counter = useRef(0),
    [notice, flash] = useState(false)
  const close = () => show(null)
  function detail(title: string, node: ReactNode) {
    show({ id: ++counter.current, title, node })
  }
  function send(a: Action) {
    if (a.type === 'back' || a.type === 'retry') write(backup, g)
    if (a.type === 'inspect' || a.type === 'select' || a.type === 'lead') focus('front')
    if ((a.type === 'select' && a.id !== g.lot) || (a.type === 'lead' && a.id !== g.lead))
      setView(defaultView)
    state((old) => reduce(old, a))
  }
  const begin = () => {
    home(false)
    close()
    select('play')
    tone(330, 0.12)
  }
  function go(next: Area) {
    close()
    flash(false)
    tone(285, 0.15)
    if (next === 'about') return project()
    if (next === 'lead') return record()
    if (next === 'map') markBay(m - 1)
    select(next)
  }
  function reset() {
    detail(
      t('Nowy import', 'New import'),
      <>
        <p>
          {t(
            'Wyzerujesz kampanię i zadania dodatkowe StarCars. Pozostałe dzielnice zachowają postęp.',
            'Resets the StarCars campaign and bonus challenges. Other chapters keep their progress.',
          )}
        </p>
        <button
          className="cd-primary"
          onClick={() => {
            write(
              'done',
              read<number[]>('done', []).filter((n) => n !== 3),
            )
            write(saveKey, createGame())
            write(backup, null)
            write('star.side.v1', null)
            write('star.active', false)
            write('star.paint', '')
            travel('')
          }}
        >
          <RotateCcw />
          {t('Rozpocznij od nowa', 'Start over')}
        </button>
        <button onClick={close}>{t('Anuluj', 'Cancel')}</button>
      </>,
    )
  }
  const p: Context = { game: g, en, send, detail, close, reset, go }
  const delivery = useDelivery(p),
    intake = useIntake(p, part, focus),
    side = useSide(p, area === 'crm' || area === 'lab' ? area : 'other')
  const nodes = architecture(en),
    current = nodes[node]
  const station = en
    ? [
        'Customer desk',
        'Auction terminal',
        'Vehicle inspection',
        'Import calculator',
        'Auction room',
        'Logistics center',
        'Document archive',
        'CRM terminal',
        'Delivery bay',
      ]
    : [
        'Obsługa klienta',
        'Terminal aukcyjny',
        'Stanowisko inspekcji',
        'Kalkulator importu',
        'Sala licytacji',
        'Centrum logistyczne',
        'Archiwum dokumentów',
        'Terminal CRM',
        'Odbiór pojazdu',
      ]
  const icons = [Mail, CarFront, ScanLine, Calculator, Gavel, Ship, ClipboardList, Send, KeyRound]
  const labels: Record<Area, string> = {
    map: t('Mapa stanowisk', 'Service bays'),
    dev: 'Developer Vision',
    garage: 'StarCars Automotive Center',
    play: steps[m - 1],
    lab: 'Debug the Import',
    crm: 'Recover the Lost Lead',
    lead: 'CRM',
    about: 'StarCars',
  }
  const title = labels[area],
    fraction = Math.round((100 * m) / steps.length)
  function record() {
    detail(
      g.crm || t('Zapytanie', 'Enquiry'),
      <>
        <h3>
          {lead.name} · {lead.channel}
        </h3>
        <p>{l(lead.text)}</p>
        {g.analyzed && (
          <>
            <p>{l(lead.reply)}</p>
            {g.clarified && (
              <p>
                {zl(g.budget)} · {l(lead.preference)} · {l(lead.damage)} · {lead.deadline} {t('dni', 'days')}
              </p>
            )}
          </>
        )}
        {g.crm && (
          <div className="sc-flow">
            <span>{lead.channel}</span>→<span>CRM · {g.status}</span>→
            <span>{g.approved ? t('Akceptacja', 'Approved') : steps[m - 1]}</span>
          </div>
        )}
        <p>
          {t(
            'Rekord lokalny. B-CRM to osobna demonstracja przepływu danych.',
            'Local record. B-CRM is a separate workflow simulation.',
          )}
        </p>
        <div className="cd-pair">
          <button onClick={() => go('crm')}>Recover the Lost Lead</button>
          <a href="/b-crm/">B-CRM</a>
        </div>
      </>,
    )
  }
  function project() {
    detail(
      t('O projekcie', 'About StarCars'),
      <>
        <img className="sc-logo" src="/star/brand/logo.svg" alt="StarCars" />
        <p>
          {t(
            'Kacper Bernecki połączył prezentację procesu importu z formularzem zapytania i kalkulatorem. Osobny system StarCars CRM porządkuje pracę zespołu od nowego leada do transakcji.',
            'Kacper Bernecki connected the import journey with an enquiry form and cost calculator. A separate StarCars CRM organizes work from enquiry to deal.',
          )}
        </p>
        <div className="cd-pair">
          <a href="https://star-cars.us/" target="_blank" rel="noreferrer">
            StarCars <ExternalLink size={16} />
          </a>
          <a href="https://bernecki.dev/case-studies/starcars" target="_blank" rel="noreferrer">
            Case study
          </a>
        </div>
        <img
          src="/star/brand/hero.webp"
          alt={t('Materiały promocyjne StarCars', 'StarCars promotional material')}
        />
        <img src="/star/brand/calculator.webp" alt={t('Kalkulator StarCars', 'StarCars calculator')} />
        <small>{t('Materiały z bernecki.dev', 'Source: bernecki.dev')}</small>
        <img src="/star/brand/contact.webp" alt="StarCars" />
        <p>
          {t(
            'Scenariusz, klienci, auta, koszty, techniczna mapa połączeń i aukcje to symulacja. Żadne dane nie trafiają do StarCars. Okładka to render modelu 3D.',
            'The scenario, people, vehicles, costs, connections and auctions are simulated. No data is sent to StarCars. The cover is a render of the 3D model.',
          )}
        </p>
        <ModelCredit en={en} />
        <button onClick={() => go('dev')}>Developer Vision</button>
        <a href={en ? '/en' : '/'} className="cd-out">
          Portfolio · Kacper Bernecki
        </a>
      </>,
    )
  }
  function logs() {
    detail(
      t('Dziennik zdarzeń', 'Event log'),
      <>
        <div className="cd-pair">
          <button onClick={record}>{g.crm || lead.channel}</button>
          <button onClick={() => go('lab')}>Debug the Import</button>
        </div>
        <small>
          {t('Scenariusz', 'Scenario')} {g.seed} · {t('Zapis lokalny', 'Local save')}
        </small>
        {g.logs.length ? (
          [...g.logs].reverse().map((e) => (
            <div className="cd-line" key={e.seq}>
              <small>{seq(e.seq)}</small>
              <span className={e.ok ? '' : 'sc-warn'}>{l(e)}</span>
            </div>
          ))
        ) : (
          <p>{l(g.last)}</p>
        )}
      </>,
    )
  }
  function list(map = false) {
    const old = read<Game | null>(backup, null)
    detail(
      map ? t('Centrum StarCars', 'StarCars Center') : 'Deliver the Dream',
      <>
        {map && (
          <>
            <div className="cd-pair">
              <a href={experiencePath}>World</a>
              <a href="/b-crm/">B-CRM</a>
              <a href="/cardevo/">Cardevo</a>
            </div>
            <button onClick={() => go('garage')}>
              <CarFront />
              StarCars Automotive Center
            </button>
          </>
        )}
        <div className="cd-list sc-stations">
          {steps.map((s, i) => {
            const Icon = icons[i]
            return (
              <button
                key={i}
                disabled={i + 1 > m}
                aria-current={i + 1 === m ? 'step' : undefined}
                onClick={() => {
                  if (i + 1 < m) send({ type: 'back', mission: (i + 1) as Mission })
                  begin()
                }}
              >
                <Icon />
                {seq(i + 1)} · {map ? station[i] : s}
                {i + 1 < m || g.delivered ? <Check /> : i + 1 > m ? <LockKeyhole /> : <ChevronRight />}
              </button>
            )
          })}
        </div>
        {old && (
          <>
            <p>
              {t('Poprzedni wariant', 'Last branch')} · {steps[old.mission - 1]} · {lots[old.lot].city} ·{' '}
              {zl(total(old).ready)}
              <br />
              {t('Teraz', 'Current')} · {lot.city} · {zl(total(g).ready)}
            </p>
            <button
              onClick={() => {
                write(backup, g)
                state(old)
                focus('front')
                setView(defaultView)
                begin()
              }}
            >
              <RotateCcw />
              {t('Przywróć poprzedni wariant', 'Restore last branch')}
            </button>
          </>
        )}
        <small>{t('Zadania dodatkowe', 'Bonus challenges')}</small>
        <div className="cd-list">
          <button onClick={() => go('crm')}>
            <Contact />
            Recover the Lost Lead {side.crmSolved && <Check />}
          </button>
          <button onClick={() => go('lab')}>
            <Workflow />
            Debug the Import {side.labSolved && <Check />}
          </button>
        </div>
      </>,
    )
  }
  function settings() {
    detail(
      t('Ustawienia', 'Settings'),
      <>
        <div className="cd-pair">
          {['Polski', 'English'].map((langName, i) => (
            <button
              key={i}
              aria-pressed={i === Number(en)}
              onClick={() => {
                lang(!!i)
                close()
              }}
            >
              {langName}
            </button>
          ))}
        </div>
        <label>
          {t('Jakość grafiki', 'Graphics quality')}
          <select defaultValue={quality} onChange={(e) => level(e.target.value)}>
            {['Auto', 'Ultra', 'Balanced', 'Performance'].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <div className="cd-pair">
          <button
            aria-pressed={motion}
            onClick={() => {
              animate(!motion)
              close()
            }}
          >
            {t('Animacje', 'Motion')} {motion ? 'ON' : 'OFF'}
          </button>
          <button
            aria-pressed={haptic}
            onClick={() => {
              vibe(!haptic)
              close()
            }}
          >
            {t('Wibracje', 'Haptics')} {haptic ? 'ON' : 'OFF'}
          </button>
        </div>
        <button
          onClick={() => {
            close()
            home(true)
            select('play')
          }}
        >
          {t('Ekran startowy', 'Title screen')}
        </button>
        <button onClick={reset}>
          <RotateCcw />
          {t('Resetuj StarCars', 'Reset StarCars')}
        </button>
        <a className="cd-out" href={en ? '/en' : '/'}>
          Portfolio
        </a>
      </>,
    )
  }
  function inspect(i: number) {
    const n = nodes[i]
    point(i)
    detail(
      n.title,
      <>
        <small>{n.status}</small>
        <h3>{n.tech}</h3>
        <p>{n.problem}</p>
        <p>{n.role}</p>
        <div className="cd-wrap">
          {n.links.map((key) => {
            const j = nodes.findIndex((x) => x.id === key)
            return j < 0 ? null : (
              <button key={j} onClick={() => inspect(j)}>
                {nodes[j].title}
              </button>
            )
          })}
        </div>
        <p>{n.flow}</p>
        <details>
          <summary>{t('Przykładowe dane gry', 'Sample game data')}</summary>
          <pre>{JSON.stringify(JSON.parse(n.payload), null, 2)}</pre>
        </details>
        {n.snippet && (
          <details>
            <summary>{t('Kod StarCars · fragment', 'StarCars code · excerpt')}</summary>
            <pre>{n.snippet}</pre>
          </details>
        )}
        <p>
          {t(
            'Mapa ilustruje role systemów. Przepływ w grze jest lokalny. Silnik gry wykorzystuje React, Three.js i TypeScript.',
            'The map illustrates system roles. The simulation runs locally using React, Three.js and TypeScript.',
          )}
        </p>
        <a className="cd-out" href={n.url} target="_blank" rel="noreferrer">
          {new URL(n.url).hostname} <ExternalLink />
        </a>
      </>,
    )
  }
  function vehicleDetails(zone?: Part | 'wheels') {
    const dmg = zone && zone !== 'wheels' ? damageFor(lot, zone) : null
    const note: Record<Part | 'wheels', string> = {
      front: t('Oddzielne soczewki, odbłyśniki i moduły LED umożliwiają zmianę oświetlenia.', 'Separate lenses, reflectors and LED assemblies let you switch the lamps.'),
      rear: t('Klosze i światłowody świecą niezależnie od lakierowanej klapy.', 'Lamp covers and light guides operate independently from the painted tailgate.'),
      left: t('Zawiasy drzwi korzystają z lokalnych osi w oryginalnym modelu.', 'Door hinges use the original model’s local axes.'),
      right: t('Zawiasy drzwi korzystają z lokalnych osi w oryginalnym modelu.', 'Door hinges use the original model’s local axes.'),
      roof: t('Przyciemnione szkło odbija lampy studia i odsłania elementy wnętrza.', 'Tinted glazing reflects the studio lights and reveals parts of the cabin.'),
      interior: t('Tapicerka i tworzywa mają osobne materiały o różnej chropowatości.', 'Upholstery and plastics use separate materials with different roughness.'),
      engine: t('Otwórz maskę, aby zobaczyć osłonę komory. Model obejmuje geometrię osłony.', 'Open the hood to reveal the underhood cover, which is part of the model geometry.'),
      wheels: t('Tryb rozłożenia oddziela koła. Felga, tarcza, zacisk i opona reagują na światło niezależnie.', 'Exploded view separates the wheels. The rim, rotor, caliper and tire react to light independently.'),
    }
    detail(
      zone ? zones(en)[zone] : 'BMW X5 G05',
      <>
        <small>
          {lot.vin} · {lot.city}
        </small>
        <p>
          {lot.year} · {num(lot.km)} km · {l(lot.fuel)} · {lot.equipment.join(' · ')}
        </p>
        {dmg ? (
          <>
            <h3>{l(dmg.label)}</h3>
            <p>
              {t('Naprawa', 'Repair')} {zl(dmg.repair)} · {t('Wymiana', 'Replacement')} {zl(dmg.replace)}
            </p>
          </>
        ) : null}
        <p>{zone ? note[zone] : l(lot.description)}</p>
        {!zone && <ModelCredit en={en} />}
        <button onClick={close}>{t('Wróć do pojazdu', 'Back to vehicle')}</button>
      </>,
    )
  }
  const set = (k: keyof View, v: boolean | string) => {
    setView((prev) => ({
      ...prev,
      [k]: v,
      ...(k === 'inside' && v
        ? { doors: true, explode: false }
        : k === 'explode' && v
          ? { inside: false }
          : {}),
    }))
    tone(245, 0.08)
  }
  const paints = [
    [champagne, t('Szampański', 'Champagne')],
    ['#242933', t('Grafit', 'Graphite')],
    ['#1f406e', t('Granat', 'Navy')],
    ['#912020', t('Burgund', 'Burgundy')],
    ['#e7e7e4', t('Perła', 'Pearl')],
  ] as const
  const planImport = () => detail(t('Zaplanuj import', 'Plan an import'), <ImportPreview game={g} en={en} />)
  const workshop: Task = noGl
    ? {
        title: 'BMW X5 G05',
        hint: t('Zobacz rendery tego modelu i oblicz koszt importu.', 'View renders of this model and estimate the import cost.'),
        controls: (
          <div className="sc-shop">
            <div className="cd-pair sc-photos">
              {(['interior', 'front', 'wheels', 'rear', 'engine'] as const).map((key) => (
                <button key={key} aria-pressed={key === still} onClick={() => showPhoto(key)}>
                  {zones(en)[key]}
                </button>
              ))}
            </div>
            <button type="button" className="sc-plan" onClick={planImport}><Calculator size={16} /> {t('Zaplanuj import', 'Plan an import')}</button>
          </div>
        ),
        action: t('Wróć do kampanii', 'Back to campaign'),
        run: () => go('play'),
      }
    : {
        title: 'BMW X5 G05',
        hint: t('Obróć auto lub wybierz ujęcie.', 'Orbit the car or choose a camera angle.'),
        controls: (
          <div className="sc-shop">
            <div role="group" aria-label={t('Lakier', 'Paint')}>
              {paints.map(([color, name], i) => (
                <button
                  key={color}
                  aria-label={t('Lakier', 'Paint') + ' ' + (i + 1) + ' · ' + name}
                  title={name}
                  aria-pressed={color === (view.paint || champagne)}
                  onClick={() => set('paint', color)}
                >
                  <i style={{ background: color }} />
                </button>
              ))}
              <button aria-label={t('Dane pojazdu', 'Vehicle specs')} onClick={() => vehicleDetails()}>
                <Info />
              </button>
            </div>
            <div>
              {(['lights', 'doors', 'hood', 'inside', 'explode', 'technical'] as const).map((k, i) => (
                <button key={k} aria-pressed={view[k]} onClick={() => set(k, !view[k])}>
                  {
                    (en
                      ? ['Lights', 'Doors', 'Hood', 'Cabin', 'Explode', 'Mesh']
                      : ['Światła', 'Drzwi', 'Maska', 'Kabina', 'Rozłóż', 'Siatka'])[i]
                  }
                </button>
              ))}
            </div>
            <button type="button" className="sc-plan" onClick={planImport}><Calculator size={16} /> {t('Zaplanuj import', 'Plan an import')}</button>
          </div>
        ),
        action: t('Wróć do kampanii', 'Back to campaign'),
        run: () => go('play'),
      }
  const task: Task = intro
    ? {
        title: steps[m - 1],
        hint: !g.last.seq
          ? t('BMW X5 z USA · Budżet 120 000 zł', 'BMW X5 from the US · PLN 120,000')
          : station[m - 1],
        action: g.last.seq ? t('Kontynuuj import', 'Resume import') : t('Odbierz zapytanie', 'Open enquiry'),
        run: begin,
      }
    : area === 'map'
      ? {
          title: station[bay],
          hint: seq(bay + 1) + ' · ' + steps[bay] + (bay + 1 > m ? ' · ' + t('Zablokowane', 'Locked') : ''),
          controls: (
            <div className="cd-pair">
              <button onClick={() => list(true)}>
                <MapIcon />
                {t('Lokalizacje', 'Locations')}
              </button>
              <button onClick={() => go('garage')}>
                <CarFront />
                {t('Garaż', 'Garage')}
              </button>
            </div>
          ),
          action:
            bay + 1 === m
              ? t('Przejdź do zadania', 'Go to task')
              : bay + 1 < m
                ? t('Wróć do tego etapu', 'Revisit stage')
                : t('Kontynuuj bieżącą misję', 'Continue active mission'),
          run: () => {
            if (bay + 1 < m) send({ type: 'back', mission: (bay + 1) as Mission })
            begin()
          },
        }
      : area === 'dev'
        ? {
            title: current.title,
            hint: current.tech,
            controls: (
              <div className="cd-pair">
                <button onClick={() => go('lab')}>
                  <Workflow />
                  Debug the Import
                </button>
                <button
                  onClick={() =>
                    detail(
                      t('Architektura', 'Architecture'),
                      <div className="cd-list">
                        {nodes.map((n, i) => (
                          <button key={i} onClick={() => inspect(i)}>
                            {seq(i + 1)} · {n.title}
                          </button>
                        ))}
                      </div>,
                    )
                  }
                >
                  <Layers />
                  {t('Węzły', 'Nodes')}
                </button>
              </div>
            ),
            action: t('Zbadaj komponent', 'Inspect component'),
            run: () => inspect(node),
          }
        : area === 'lab' || area === 'crm'
          ? side
          : garage
            ? workshop
            : m < 4
              ? intake
              : m < 6
                ? pricing(p)
                : delivery
  const ActionIcon =
    area === 'map' ? MapIcon : dev ? CodeXml : garage ? ChevronLeft : area === 'crm' ? Contact : icons[m - 1]
  const nextQuality = resolveQuality(quality).toLowerCase()
  function scene() {
    if (intro)
      return (
        <>
          <button
            className="sc-hot"
            onClick={() => go('garage')}
            aria-label={t('Obejrzyj auto w 3D', 'Explore car in 3D')}
          />
          <button className="sc-letter" onClick={begin} aria-label={task.action}>
            <Mail />
            <span>{g.last.seq ? 'StarCars CRM' : t('Nowe zapytanie', 'New enquiry')}</span>
            <i />
          </button>
        </>
      )
    if (dev)
      return (
        <Graph
          active={area === 'lab' ? (side.active ?? 0) : node}
          onSelect={inspect}
          en={en}
          quality={nextQuality}
          motion={motion}
          blocked={area === 'lab' ? side.blocked : undefined}
        />
      )
    if (area === 'crm') return side.scene
    if (play && m === 1) return <Inbox {...p} />
    if (play && m === 6)
      return (
        <Shipping
          game={g}
          en={en}
          motion={motion}
          quality={nextQuality}
          preview={delivery.selectedRoute}
          paint={view.paint}
        />
      )
    if (play && m === 7) return <Documents {...p} />
    if (area === 'map' && noGl)
      return (
        <div className="sc-map2">
          {station.map((label, i) => {
            const Icon = icons[i]
            return (
              <button key={i} onClick={() => markBay(i)} aria-pressed={i === bay}>
                <Icon />
                {seq(i + 1)} · {label}
              </button>
            )
          })}
        </div>
      )
    return (
      <>
        <Garage
          en={en}
          map={area === 'map'}
          titles={station}
          selected={bay}
          select={markBay}
          quality={quality}
          motion={motion}
          game={g}
          garage={garage}
          view={view}
          part={part}
          still={still}
          fallback={fallback}
          pick={(zone) => {
            if (play && m === 3 && zone !== 'wheels') focus(zone)
            else vehicleDetails(zone)
          }}
        />
        {play && m === 4 && <PriceNodes p={p} />}
        {play && m === 5 && (
          <button key={g.last.seq} className="sc-bid" onClick={logs}>
            {g.auction.leader} · {num(g.auction.bid)} {lot.currency}
          </button>
        )}
      </>
    )
  }
  const back = () => {
    if (sheet) close()
    else if (!play) go('play')
    else home(true)
  }
  const nav = [
    [MapIcon, t('Mapa', 'Map'), () => go(area === 'map' ? 'play' : 'map'), 'map'],
    [ListChecks, t('Misje', 'Missions'), () => list(), 'play'],
    [CarFront, t('Garaż', 'Garage'), () => go(garage ? 'play' : 'garage'), 'garage'],
    [Contact, 'CRM', () => go(area === 'crm' ? 'play' : 'crm'), 'crm'],
    [Info, t('Projekt', 'Project'), project, 'about'],
  ] as const
  const seen = useRef(g.last)
  useEffect(() => {
    write(saveKey, g)
    if (g.delivered) {
      const done = read<number[]>('done', [])
      if (!done.includes(3)) write('done', [...done, 3])
    }
    if (!g.last.seq || seen.current === g.last) return
    seen.current = g.last
    flash(true)
    tone(g.last.ok ? 480 : 120, 0.15)
    if (haptic) navigator.vibrate?.(16)
    const id = setTimeout(() => flash(false), 1950)
    return () => clearTimeout(id)
  }, [g])
  useEffect(() => {
    write('pl', !en)
    write('still', !motion)
    write('quality', quality)
    write('crm.vibrate', haptic)
    write('star.active', !cover)
    write('star.paint', view.paint)
    document.documentElement.lang = en ? 'en' : 'pl'
  }, [quality, motion, en, haptic, cover, view.paint])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        sheet ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        document.activeElement?.matches('input,textarea,select')
      )
        return
      if (e.key === 'Escape') back()
      if (e.key.toLowerCase() === 'v') go(dev ? 'play' : 'dev')
      if (e.key.toLowerCase() === 'g') go(garage ? 'play' : 'garage')
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  useEffect(() => {
    const vv = window.visualViewport
    function height() {
      const typing =
        document.activeElement?.matches(
          'textarea,input[type="text"],input[type="number"],input:not([type])',
        ) &&
        vv &&
        vv.height < innerHeight * 0.8
      document.body.classList.toggle('cd-typing', !!typing)
      document.documentElement.style.setProperty('--cdH', typing ? vv.height + 'px' : '100dvh')
      document.documentElement.style.setProperty('--cdTop', typing ? vv.offsetTop + 'px' : '0px')
    }
    height()
    vv?.addEventListener('resize', height)
    vv?.addEventListener('scroll', height)
    return () => {
      vv?.removeEventListener('resize', height)
      vv?.removeEventListener('scroll', height)
      document.body.classList.remove('cd-typing')
      document.documentElement.style.removeProperty('--cdH')
      document.documentElement.style.removeProperty('--cdTop')
    }
  }, [])
  const backLabel = t('Wróć', 'Back')
  return (
    <div
      className={'cd star ' + (intro ? 'cd-intro' : 'cd-panel') + (!motion ? ' cd-still' : '')}
      data-area={area}
      data-mission={m}
    >
      <div className="cd-env" />
      <div className="cd-shade" />
      <header className="cd-head">
        <a className="cd-brand" aria-label="Bernecki World" href={experiencePath}>
          <img src="/mark.svg" alt="" />
          <span>
            BERNECKI <b>WORLD</b>
          </span>
        </a>
        <i className="cd-divider" />
        <button className="cd-word" onClick={project}>
          <img src="/star/brand/logo.svg" alt="StarCars" />
        </button>
        <div className="cd-tools">
          <ChapterLink en={en} id="starcars"/>
          <button
            className="cd-dev"
            title="Developer Vision (V)"
            aria-label="Developer Vision"
            aria-pressed={dev}
            onClick={() => go(dev ? 'play' : 'dev')}
          >
            <CodeXml />
            <span>Developer Vision</span>
            <i />
          </button>
          <i className="cd-divider" />
          <button
            className="cd-sound"
            aria-label={t('Dźwięk', 'Sound')}
            aria-pressed={sound}
            onClick={() => {
              audio(!sound)
              toggleAudio(!sound)
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button aria-label={t('Ustawienia', 'Settings')} onClick={settings}>
            <Settings />
          </button>
          <a className="cd-home" href={experiencePath} aria-label="Bernecki World">
            <ArrowLeft />
            {t('Wróć do świata', 'Back to world')}
          </a>
        </div>
      </header>
      <div className="cd-top" style={{ '--progress': fraction + '%' } as React.CSSProperties}>
        <div className="cd-chapter">
          {intro ? (
            <>
              <small>
                <i />
                CHAPTER 03
              </small>
              <h2>The Import Operations</h2>
              <p className="cd-motto">From the auction floor to your driveway.</p>
            </>
          ) : (
            <>
              <button aria-label={backLabel} className="cd-back" onClick={back}>
                <ChevronLeft />
              </button>
              <button className="cd-title" onClick={play ? () => list() : () => go('play')}>
                <small>{play ? t('Misja ', 'Mission ') + seq(m) + ' / 09' : 'StarCars'}</small>
                <strong>
                  {title}
                  {play && <ChevronDown size={16} />}
                </strong>
              </button>
            </>
          )}
        </div>
        <button className="cd-status" onClick={logs} aria-label={t('Dziennik zdarzeń', 'Event log')}>
          <i />
          <span>{t('Symulacja', 'Simulation')}</span>
          <Activity />
        </button>
      </div>
      <main className="cd-scene" aria-label={title}>
        <Suspense
          fallback={
            <div className="cd-loader">
              <span>StarCars</span>
            </div>
          }
        >
          {scene()}
        </Suspense>
      </main>
      <section className="cd-task" aria-label={t('Bieżące zadanie', 'Current task')}>
        <button className="cd-taskline" onClick={play ? () => list() : () => go('play')}>
          <small>{play ? t('Misja ', 'Mission ') + seq(m) + ' / 09' : labels[area]}</small>
          <span
            className="cd-progress"
            aria-label={t('Postęp kampanii', 'Campaign progress')}
            role="progressbar"
            aria-valuenow={fraction}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            {steps.map((_, i) => (
              <i key={i} className={i < m ? 'active' : ''} />
            ))}
          </span>
          {intro && <ChevronDown size={17} />}
        </button>
        <h1>{task.title}</h1>
        <p>{task.hint}</p>
        {task.controls}
        <div className="cd-actrow">
          <button disabled={task.disabled} className="cd-primary cd-cta" onClick={task.run}>
            <ActionIcon />
            {task.action}
          </button>
        </div>
      </section>
      <nav className="cd-nav" aria-label={t('Nawigacja', 'Navigation')}>
        {nav.map(([Icon, label, run, id]) => (
          <button key={id} onClick={run} aria-current={area === id ? 'page' : undefined}>
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      {intro && (
        <button className="cd-mapshot" onClick={() => go('garage')} aria-label={t('Garaż 3D', '3D garage')}>
          <Box />
          3D
        </button>
      )}
      {notice && (
        <div key={g.last.seq} role="status" className={'cd-toast' + (g.last.ok ? '' : ' bad')}>
          {g.last.ok ? <CircleCheck /> : <CircleAlert />}
          {en ? g.last.en : g.last.pl}
        </div>
      )}
      {sheet && <Sheet key={sheet.id} {...sheet} close={close} en={en} />}
    </div>
  )
}

export default function StarCars() {
  return <Suspense><App /></Suspense>
}
