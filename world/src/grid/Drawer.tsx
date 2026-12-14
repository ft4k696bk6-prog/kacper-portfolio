import { experiencePath } from '../routes'
import {
  ArrowRight,
  Check,
  LockKeyhole,
  RotateCcw,
  Workflow,
  Power,
  Activity,
  Factory,
  Home,
  ChevronRight,
  CodeXml,
  Settings2,
  FileText,
} from 'lucide-react'
import { Sheet, Toggle, Select, Panels, Row } from './Panels'
import { softwareNodes, SoftwareDetail, Operations } from './Operations'
import { Economics, Diagnostics, Industry } from './Analytics'
import { audit, steps, views, why, clock, kw, number, sum, peak, pointPower, type View } from './campaign'
import { economics, devices, day } from './engine'
import type { Session } from './session'

export default function Drawer({ u }: { u: Session }) {
  const {
    mode: k,
    t,
    n,
    en,
    g,
    f,
    c,
    weather,
    frames,
    m,
    change,
    patch,
    open,
    close,
    move,
    vision,
    camera,
    ping,
  } = u
  const titles: Record<string, string> = {
    map: t('Mapa świata', 'World map'),
    layers: t('Warstwy i widoki', 'Layers and views'),
    missions: t('Misje', 'Missions'),
    timeline: t('Bilans doby', 'Daily energy'),
    settings: t('Ustawienia', 'Settings'),
    reset: t('Zacznij od nowa', 'Start over'),
    summary: t('Twój projekt', 'Your system'),
    economics: steps[7][+en],
    business: steps[8][+en],
    project: 'Re-Energy System',
    outcome: t('Raport z awarii', 'Outage report'),
    protect: t('Ochrona domu', 'Home backup'),
    diagnostics: 'Debug the Energy System',
    more: t('Centrum sterowania', 'Control centre'),
  }
  const soft = k.startsWith('sw-') ? softwareNodes.find((node) => node.id === k.slice(3)) : null
  const energy = k.startsWith('eg-') ? k.slice(3) : ''
  const title = soft ? (en ? soft.label : soft.pl) : energy ? n(energy) : titles[k] || n(k)
  const dev = () => {
    close()
    vision(true)
  }
  const link = (key: string, label?: string) => (
    <button onClick={() => open(key)}>
      {label || titles[key] || n(key)}
      <ChevronRight />
    </button>
  )
  const access = (
    <div className="eg-gridlinks">
      <a href={experiencePath}>
        Bernecki World
      </a>
      <a href="/b-crm/">
        B-CRM
      </a>
      <a href="/cardevo/">
        Cardevo
      </a>
      <a href="/starcars/">
        StarCars
      </a>
    </div>
  )
  const evidence = (
    <div className="eg-gridlinks">
      <a href="https://bernecki.dev/realizacje/reenergy-crm" target="_blank" rel="noreferrer">
        Case study
      </a>
      <a href="https://re-energysystem.pl/" target="_blank" rel="noreferrer">
        Re-Energy
      </a>
    </div>
  )
  const report = g.report
  const info = {
    en,
    config: c,
    patch,
    done: () => {
      close()
      ping(t('Zadanie wykonane', 'Complete'))
    },
  }
  const retry = (
    <button className="eg-main" onClick={() => open('protect')}>
      <Settings2 />
      {t('Zmień zabezpieczenia', 'Adjust backup')}
    </button>
  )
  function content() {
    if (soft) return <SoftwareDetail en={en} id={soft.id} config={c} />
    if (energy) {
      const links: Record<string, string[]> = {
        pv: ['inverter'],
        battery: ['inverter', 'ems'],
        meter: ['grid', 'panel'],
        grid: ['meter'],
        inverter: ['pv', 'battery', 'panel'],
        loads: ['panel', 'ems'],
        ev: ['panel', 'ems'],
        ems: ['battery', 'loads', 'ev'],
      }
      return (
        <>
          <small>Energy Architecture · {clock(f.hour)}</small>
          <h3>
            {energy === 'ems' ? t('Nadzór', 'Supervising') + ' · ' : ''}
            {kw(Math.abs(pointPower(energy, f)))}
          </h3>
          <p>
            {energy === 'grid' || energy === 'meter'
              ? f.online
                ? f.grid >= 0
                  ? t('Import z sieci', 'Importing')
                  : t('Eksport do sieci', 'Exporting')
                : t('Sieć wyłączona', 'Offline')
              : energy === 'battery'
                ? number(f.soc) +
                  ' / ' +
                  c.capacity +
                  ' kWh · ' +
                  kw(f.charge) +
                  ' in · ' +
                  kw(f.discharge) +
                  ' out'
                : energy === 'pv'
                  ? number(peak(c)) + ' kWp → ' + kw(f.rawPV) + ' DC'
                  : energy === 'inverter'
                    ? kw(f.rawPV) + ' DC → ' + kw(f.pv) + ' AC'
                    : energy === 'ev'
                      ? number(f.evPct) + '% → ' + c.evTarget + '%'
                      : energy === 'loads'
                        ? devices.map(n).join(' · ')
                        : t(
                            'Sygnały sterujące. Wartość pokazuje monitorowane obciążenie.',
                            'Control signals. Value indicates monitored load.',
                          )}
          </p>
          <small>{t('Połączenia', 'Connections')}</small>
          <div className="eg-gridlinks">
            {links[energy]?.map((id) => (
              <button key={id} onClick={() => open('eg-' + id)}>
                {n(id)}
                <ArrowRight />
              </button>
            ))}
          </div>
          <pre>
            {JSON.stringify(
              {
                hour: f.hour,
                tick: g.tick,
                node: energy,
                kW: +pointPower(energy, f).toFixed(4),
                grid: f.online,
                events: f.log,
              },
              null,
              2,
            )}
          </pre>
          <button className="eg-main" onClick={() => open(energy === 'grid' ? 'meter' : energy)}>
            {t('Otwórz dane', 'Open data')}
            <ArrowRight />
          </button>
        </>
      )
    }
    switch (k) {
      case 'diagnostics':
        return <Diagnostics {...info} />
      case 'industry':
        return <Industry {...info} done={() => camera('home')} />
      case 'economics':
        return (
          <Economics
            {...info}
            done={() => {
              const fresh = audit(c, weather, g.hours)
              if (!fresh.ok && !report) {
                move(7, { report: fresh, test: true, tick: fresh.first * 4 })
                open('outcome')
                return
              }
              if (m >= 10) {
                change({ report: fresh })
                open('summary')
              } else move(9, { report: fresh })
            }}
          />
        )
      case 'business':
        if (!c.panels.length)
          return (
            <>
              <p>{t('Oferta PV wymaga modułów na dachu.', 'A solar quote needs panels on the roof.')}</p>
              <button className="eg-main" onClick={() => open('pv')}>
                {t('Skonfiguruj dach', 'Set up solar panels')}
              </button>
            </>
          )
        return (
          <Operations
            {...info}
            done={(client) => {
              move(10, { client })
              open('summary')
            }}
          />
        )
      case 'summary': {
        const stats = economics(c),
          res = report ?? audit(c, weather, g.hours)
        return (
          <>
            <small>09 / 09 · {t('Wynik symulacji', 'Simulation results')}</small>
            <h3>
              {number(peak(c))} kWp + {c.capacity} kWh
            </h3>
            <Row
              label={t('Moduły', 'Modules')}
              v={c.panels.length + ' × ' + c.watt + ' Wp · ' + c.direction + ' ' + c.tilt + '°'}
            />
            <Row label={n('inverter')} v={c.inverter + ' kW'} />
            <Row
              label={t('Priorytet EMS', 'EMS priority')}
              v={c.exportFirst ? t('Eksport', 'Export') : c.store ? n('battery') : n('loads')}
            />
            <Row
              label={t('Produkcja / zużycie doby', 'Generation / usage')}
              v={number(sum(frames, 'pv')) + ' / ' + number(sum(frames, 'load')) + ' kWh'}
            />
            <Row
              label={t('Samowystarczalność roczna', 'Annual autonomy')}
              v={number(stats.autonomy, 1) + '%'}
            />
            <Row
              label={'Blackout · ' + res.duration + ' h'}
              v={res.ok ? t('Priorytety zasilone', 'Essentials powered') : t('Niepowodzenie', 'Failed')}
            />
            <Row label={t('Inwestycja demo', 'Demo investment')} v={number(stats.investment) + ' PLN'} />
            <details>
              <summary>{t('Decyzje i technologie', 'Decisions and technologies')}</summary>
              <Row
                label={t('Chronione obwody', 'Protected circuits')}
                v={
                  c.essential
                    .filter((id) => c.devices[id])
                    .map(n)
                    .join(' · ') || '—'
                }
              />
              <Row label={t('Rezerwa energii', 'Energy reserve')} v={c.reserve + '%'} />
              <Row
                label={t('Ładowanie EV', 'EV charging')}
                v={
                  !c.ev
                    ? '—'
                    : (c.solarEV ? t('Najpierw PV', 'Solar first') : t('Od razu', 'Immediate')) +
                      ' · ' +
                      c.evMax +
                      ' kW'
                }
              />
              <Row label={t('Ograniczanie obciążenia', 'Load shedding')} v={c.shed ? c.limit + ' kW' : '—'} />
              {c.rule.enabled && (
                <Row
                  label={t('Reguła własna', 'Custom rule')}
                  v={
                    (c.rule.source === 'outage'
                      ? n('outage')
                      : c.rule.source.toUpperCase() +
                        ' ' +
                        number(c.rule.threshold) +
                        (c.rule.source === 'soc' ? '%' : ' kW')) +
                    ' → ' +
                    t('pauza', 'pause') +
                    ' · ' +
                    n(c.rule.target)
                  }
                />
              )}
              <Row label={t('Pogoda testowa', 'Test weather')} v={n(weather)} />
              <p>
                {t(
                  'Re-Energy wykorzystuje WordPress i Elementor na stronie oraz B-CRM do obsługi zgłoszeń. W ćwiczeniu sprawdzasz reguły EMS, przydział kontaktu i akceptację oferty.',
                  'Re-Energy uses WordPress and Elementor for its site and B-CRM for enquiries. This exercise covers EMS rules, lead assignment and quote approval.',
                )}
              </p>
              <button onClick={() => move(7, { report: null })}>
                <RotateCcw />
                {t('Powtórz próbę awarii', 'Repeat backup test')}
              </button>
            </details>
            <p>
              {g.client || t('Po zmianach przygotuj nową ofertę.', 'Rebuild the quote for your new design.')}
            </p>
            <p>
              {t(
                'Ćwiczenie Kacpra Berneckiego łączy modelowanie energii z pracą handlowców. W Re-Energy wdrożono B-CRM do obsługi zgłoszeń.',
                'Kacper Bernecki’s exercise connects energy modelling with sales operations. Re-Energy uses B-CRM for enquiries.',
              )}
            </p>
            <div className="eg-gridlinks">
              <button onClick={dev}>
                <CodeXml /> Developer Vision
              </button>
              {link('economics', t('Porównaj', 'Compare'))}
              {link('business')}
              {link('reset')}
            </div>
            <button className="eg-main" onClick={() => camera('industry')}>
              <Factory />
              {n('industry')}
            </button>
            {evidence}
            {access}
          </>
        )
      }
      case 'outcome':
        return (
          report && (
            <>
              <h3>
                {report.ok
                  ? t('Dom chroniony', 'Home protected')
                  : t('Przerwa o ', 'Failure at ') + clock(report.first)}
              </h3>
              <p>{why[report.reason][+en]}</p>
              <Row
                label={t('Magazyn przed i po', 'Storage before / after')}
                v={number(report.begin) + ' → ' + number(report.end) + ' kWh'}
              />
              <Row
                label={t('Niedobór • dom / priorytety', 'Unserved • house / priority')}
                v={number(report.lost) + ' / ' + number(report.missing) + ' kWh'}
              />
              <p>
                {t(
                  'Wybór pogody wpływa na zapas przed burzą. Dla pierwszego testu spróbuj słonecznego dnia z 12 modułami i magazynem 10 kWh.',
                  'Weather affects reserve before the storm. For a first test, try sunshine with 12 panels and 10 kWh.',
                )}
              </p>
              {retry}
              <div className="eg-gridlinks">
                {link('pv')}
                {link('battery')}
                {link('timeline')}
                {link('ems')}
              </div>
              <button onClick={() => move(8)}>
                {t('Zachowaj wynik i przejdź dalej', 'Record result and continue')}
              </button>
            </>
          )
        )
      case 'settings':
        return (
          <>
            <Select
              label={t('Język', 'Language')}
              value={en ? 'en' : 'pl'}
              pick={(v) => u.lang(v === 'en')}
              options={[
                ['pl', 'Polski'],
                ['en', 'English'],
              ]}
            />
            <Select
              label={t('Grafika', 'Graphics')}
              value={u.quality}
              pick={u.graphics}
              options={['Auto', 'Performance', 'Balanced', 'Ultra'].map((a) => [a, a])}
            />
            <Toggle label={t('Animacje', 'Motion')} on={u.motion} run={() => u.animate(!u.motion)} />
            <Toggle
              label={t('Wibracje, jeśli dostępne', 'Haptics if supported')}
              on={u.vibration}
              run={() => u.vibe(!u.vibration)}
            />
            <p>
              {t(
                'Zapis na tym urządzeniu jest automatyczny. Scenę obrócisz przeciągnięciem lub strzałkami. Użyj szczypania, kółka myszy albo + i − do zmiany zbliżenia.',
                'Progress saves on this device. Drag or use arrows to orbit. Pinch, scroll or use + and − to zoom.',
              )}
            </p>
            {link('reset')}
          </>
        )
      case 'reset':
        return (
          <>
            <p>
              {t(
                'Usuniesz lokalny postęp, porównanie i ofertę rozdziału Re-Energy.',
                'This clears local Re-Energy progress, comparison and quote.',
              )}
            </p>
            <button onClick={u.restart} className="eg-main">
              <RotateCcw />
              {t('Resetuj rozdział', 'Reset chapter')}
            </button>
            <button onClick={close}>{t('Anuluj', 'Cancel')}</button>
          </>
        )
      case 'project':
        return (
          <>
            <img className="eg-mark" src="/grid/logo.png" alt="Re-Energy System" />
            <h3>{t('Od zapytania do instalacji', 'From enquiry to installation')}</h3>
            <p>
              {t(
                'Kacper Bernecki połączył stronę i kampanie reklamowe z obsługą leadów w B-CRM. Handlowcy prowadzą kontakt, zmieniają statusy i planują zadania.',
                'Kacper Bernecki linked web and campaign enquiries with B-CRM. Sales staff follow up, manage statuses and schedule tasks.',
              )}
            </p>
            {evidence}
            <img
              src="/work/reenergy-website-live.webp"
              alt={t('Witryna Re-Energy z portfolio', 'Re-Energy website from the portfolio')}
            />
            <small>{t('Witryna · materiał z bernecki.dev', 'Website · bernecki.dev')}</small>
            <img src="/work/bcrm-admin-dashboard.webp" alt="B-CRM demo" />
            <small>B-CRM demo · bernecki.dev</small>
            <p>
              {t(
                'Dom, EMS, przepływy energii, awaria, ceny i oferta to lokalna symulacja edukacyjna. Gra nie łączy się z urządzeniami ani kontami firmy.',
                'The house, EMS, energy flows, outage, prices and quotes are local educational simulations. The game has no access to company accounts or equipment.',
              )}
            </p>
            <button onClick={dev}>
              Developer Vision <CodeXml />
            </button>
            <details>
              <summary>{t('Model i technologie gry', 'Game model and technologies')}</summary>
              <p>React · TypeScript · Three.js · WebGL 2</p>
              <p>
                {t(
                  'Model zastępczy pojazdu EV. Adaptacja GLB, materiały i oświetlenie gry.',
                  'Stand-in EV model. GLB conversion, game lighting and materials.',
                )}
              </p>
              <a
                href="https://github.com/bmwcarit/digital-car-3d/tree/6261f53b5ac63c6686039d106fbbbfb693339d72/G05"
                rel="noreferrer"
                target="_blank"
              >
                BMW Car IT · G05
              </a>{' '}
              ·{' '}
              <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
                CC BY 4.0
              </a>
            </details>
            {access}
          </>
        )
      case 'missions':
        return (
          <>
            <small>Build an Energy Independent Home</small>
            {steps.map((s, i) => (
              <button
                className="eg-mission"
                aria-current={m === i + 1 ? 'step' : undefined}
                disabled={i + 1 > g.reached}
                key={s[0]}
                onClick={() => {
                  if (i === 9) open('summary')
                  else move(i + 1)
                }}
              >
                <span>{i === 9 ? '✓' : String(i + 1).padStart(2, '0')}</span>
                {s[+en]}
                {i + 1 > g.reached ? <LockKeyhole /> : i + 1 < g.reached ? <Check /> : <ArrowRight />}
              </button>
            ))}
          </>
        )
      case 'map':
        return (
          <>
            <button className="eg-main" onClick={() => camera('wide')}>
              <Home />
              {t('Oddal kamerę nad osiedle', 'See the whole district')}
            </button>
            <div className="eg-gridlinks">
              {(['home', 'cut', 'roof', 'battery', 'ev', 'industry'] as View[]).map((v, i) => (
                <button key={v} disabled={g.reached < [1, 1, 2, 4, 6, 10][i]} onClick={() => camera(v)}>
                  {n(v)}
                  {g.reached < [1, 1, 2, 4, 6, 10][i] ? <LockKeyhole /> : <ChevronRight />}
                </button>
              ))}
            </div>
            <small>Bernecki World</small>
            {access}
          </>
        )
      case 'layers':
        return (
          <>
            <Toggle label={t('Przepływ energii', 'Energy flows')} on={u.flow} run={() => u.toggle(!u.flow)} />
            <div className="eg-gridlinks">
              {(['home', 'cut', 'xray', 'wide', 'roof', 'battery', 'ev'] as View[]).map((v, i) => (
                <button
                  disabled={g.reached < [1, 1, 1, 1, 2, 4, 6][i]}
                  key={v}
                  aria-pressed={u.view === v}
                  onClick={() => camera(v)}
                >
                  {n(v)}
                  <ChevronRight />
                </button>
              ))}
            </div>
            <button onClick={() => camera(views[m - 1])}>{t('Kadr misji', 'Mission view')}</button>
          </>
        )
      case 'more':
        return (
          <>
            <small>
              {clock(f.hour)} · {n(g.weather)} · {t('Symulacja', 'Simulation')}
            </small>
            <div className="eg-gridlinks">
              {link('timeline')}
              {link('loads')}
              {link('pv')}
              {link('battery')}
              {link('ems')}
              {link('ev')}
              {link('protect')}
              {link('layers')}
            </div>
            {g.previous && (
              <button
                onClick={() => {
                  const prev = g.previous!
                  patch(prev)
                  ping()
                  close()
                }}
              >
                <RotateCcw />
                {t('Cofnij ostatnią zmianę', 'Undo last change')}
              </button>
            )}
            <button className="eg-main" onClick={() => open('diagnostics')}>
              <Workflow /> Debug the Energy System
            </button>
            {g.reached === 10 && link('summary')}
            <details>
              <summary>{t('Dziennik decyzji', 'Decisions')}</summary>
              <pre>{[...g.log].reverse().join('\n') || '—'}</pre>
            </details>
          </>
        )
    }
    return (
      <Panels
        g={g}
        en={en}
        patch={patch}
        mode={k}
        change={change}
        close={close}
        open={open}
        frames={frames}
        f={f}
      />
    )
  }
  const submit = [
    'loads',
    'panel',
    'pv',
    'battery',
    'ems',
    'protect',
    'inverter',
    'timeline',
    'ev',
    'meter',
    'grid',
    ...devices,
  ].includes(k)
  return (
    <Sheet key={k} en={en} title={title} close={close}>
      {content()}
      {submit && (
        <button className="eg-main eg-stick" onClick={k === 'protect' && m === 7 ? u.test : close}>
          <Check />
          {k === 'protect' && m === 7 ? t('Testuj awarię', 'Test blackout') : t('Gotowe', 'Done')}
        </button>
      )}
    </Sheet>
  )
}
