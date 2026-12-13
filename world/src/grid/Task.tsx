import type { Session } from './session'
import {
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  MousePointer2,
  SlidersHorizontal,
  Plug,
  Minus,
  Plus,
  Power,
  RotateCcw,
  Check,
  Sun,
  Flashlight,
  TriangleAlert,
  Map,
  Settings2,
  LayoutGrid,
  BatteryCharging,
  ShieldCheck,
} from 'lucide-react'
import { clock, kw, number, peak, slots, steps, why, sum } from './campaign'
import { conflicts, shade, devices, day } from './engine'
import { WeatherPicker } from './Panels'
import type { ReactNode } from 'react'

export function Task({ u }: { u: Session }) {
  const {
    m,
    c,
    g,
    t,
    n,
    open,
    move,
    patch,
    ping,
    change,
    camera,
    pick,
    en,
    selected,
    pin,
    frames,
    f,
    setWeather,
  } = u
  let title = steps[m - 1][+en],
    hint: string = '',
    button = '',
    run: () => void = () => move(m + 1),
    controls: ReactNode = null,
    back: ReactNode = null
  const options = (id: string, label?: string) => (
    <button className="eg-adjust" aria-label={label || n(id)} title={label || n(id)} onClick={() => open(id)}>
      <SlidersHorizontal />
    </button>
  )
  const count = c.panels.length
  const current = g.report
  const weatherList = <WeatherPicker en={en} weather={g.weather} set={setWeather} />
  if (u.view === 'industry') {
    title = n('industry')
    hint = t('Przetestuj przesuwanie obciążeń w hali.', 'Shift factory loads to flatten the peak.')
    button = t('Otwórz monitoring', 'Open monitor')
    run = () => open('industry')
    back = <button onClick={() => camera('home')}>{n('home')}</button>
  } else if (m === 1 && !g.read) {
    title = 'The Energy Grid'
    hint = t(
      'Dom korzysta wyłącznie z sieci. Sprawdź, co pobiera najwięcej energii.',
      'This home runs on grid power alone. Find its biggest loads.',
    )
    button = t('Zobacz odbiorniki', 'Explore appliances')
    run = () => pick('house')
  } else if (m === 1) {
    const list = (inc: number) =>
      pin(devices[(devices.indexOf(selected) + inc + devices.length) % devices.length])
    title = steps[0][+en]
    hint = t('Wyłącz urządzenie i obserwuj pobór domu.', 'Switch off a device and watch the load.')
    controls = (
      <div className="eg-picker">
        <button aria-label={t('Poprzednie urządzenie', 'Previous appliance')} onClick={() => list(-1)}>
          <ChevronLeft />
        </button>
        <button className="eg-fill" onClick={() => open(selected)}>
          {n(selected)} · {kw(f.served[selected])}
        </button>
        <button aria-label={t('Następne urządzenie', 'Next appliance')} onClick={() => list(1)}>
          <ChevronRight />
        </button>
        <button
          aria-label={t('Zasilanie', 'Power') + ' ' + n(selected)}
          aria-pressed={c.devices[selected]}
          onClick={() => {
            patch({ devices: { ...c.devices, [selected]: !c.devices[selected] } })
            ping(
              c.devices[selected] ? t('Odłączono obwód', 'Circuit off') : t('Włączono obwód', 'Circuit on'),
            )
          }}
        >
          <Power />
        </button>
      </div>
    )
    button = t('Zaprojektuj instalację', 'Design solar system')
    back = options('loads')
  } else if (m === 2) {
    title = t('Dach', 'Solar') + ' · ' + number(peak(c)) + ' kWp'
    hint = !count
      ? t('Dotknij pól dachu lub dodaj zestaw modułów.', 'Tap roof slots or add a starter array.')
      : peak(c) > c.inverter
        ? t(
            'Moc DC powyżej limitu falownika. Sprawdź ustawienia.',
            'DC rating exceeds inverter limit. Check settings.',
          )
        : c.panels.some((i) => shade(i) > 0)
          ? t('Cień w dwóch skrajnych polach obniża uzysk.', 'Two shaded slots reduce output.')
          : t(
              'Edytuj moduły na dachu lub zmień moc i kierunek.',
              'Edit panels or adjust power and orientation.',
            )
    const add = (n: number) => {
      patch({ panels: slots(c, n) })
      camera('roof')
    }
    controls = (
      <div className="eg-picker">
        <button aria-label={t('Usuń panel', 'Remove panel')} disabled={!count} onClick={() => add(count - 1)}>
          <Minus />
        </button>
        <button className="eg-fill" onClick={() => open('pv')}>
          {count} / 18 · {c.watt} Wp · {c.direction}
        </button>
        <button
          aria-label={t('Dodaj panel', 'Add panel')}
          disabled={count >= 18}
          onClick={() => add(count + 1)}
        >
          <Plus />
        </button>
      </div>
    )
    button = count ? t('Sprawdź produkcję', 'Check generation') : t('Dodaj 12 paneli', 'Add 12 panels')
    if (!count)
      run = () => {
        add(12)
        ping(t('Zamontowano 12 modułów', '12 modules installed'))
      }
    back = options('pv')
  } else if (m === 3) {
    hint =
      t('Dzisiaj', 'Today') +
      ' · ' +
      number(sum(frames, 'pv')) +
      ' kWh PV. ' +
      t('Zmień pogodę lub godzinę.', 'Change weather or time.')
    controls = weatherList
    button = t('Dobierz magazyn', 'Size the battery')
    back = options('timeline', t('Wykres doby', 'Daily chart'))
  } else if (m === 4) {
    title = c.capacity ? t('Magazyn', 'Battery') + ' · ' + number(f.soc, 1) + ' kWh' : title
    hint = c.capacity
      ? t('Świecące moduły pokazują zgromadzoną energię.', 'Lit modules show stored energy.')
      : t(
          'Wybierz pojemność. Widok pokazuje miejsce montażu.',
          'Select capacity. Preview the installation here.',
        )
    controls = (
      <div className="eg-picker">
        {[5, 10, 15].map((capacity) => (
          <button
            key={capacity}
            className="eg-fill"
            aria-pressed={c.capacity === capacity}
            onClick={() => {
              patch({ capacity })
              ping()
            }}
          >
            {capacity} kWh
          </button>
        ))}
      </div>
    )
    button = c.capacity ? t('Ustaw reguły EMS', 'Configure EMS') : t('Zainstaluj 10 kWh', 'Fit 10 kWh')
    if (!c.capacity)
      run = () => {
        patch({ capacity: 10 })
        ping(t('Magazyn podłączony', 'Storage connected'))
      }
    back = options('battery')
  } else if (m === 5) {
    const warn = conflicts(c)
    hint = warn
      ? t(
          'Konflikt. Eksport blokuje ładowanie. Wyłącz jedną regułę.',
          'Conflict. Export blocks charging. Disable one rule.',
        )
      : t('Wybierz, dokąd kierować nadwyżkę z dachu.', 'Route the surplus from your roof.')
    controls = (
      <div className="eg-picker">
        <button className="eg-fill" aria-pressed={c.store} onClick={() => patch({ store: !c.store })}>
          <BatteryCharging />
          {t('Ładuj', 'Store')}
        </button>
        <button
          className="eg-fill"
          aria-pressed={c.exportFirst}
          onClick={() => patch({ exportFirst: !c.exportFirst })}
        >
          {t('Eksportuj', 'Export first')}
        </button>
      </div>
    )
    button = warn ? t('Sprawdź konflikt', 'Review conflict') : t('Przetestuj ładowarkę', 'Test EV charging')
    if (warn) run = () => open('ems')
    back = options('ems')
  } else if (m === 6) {
    title = c.ev ? 'EV · ' + number(f.evPct, 1) + '%' : title
    const end = frames.at(-1)!.evPct
    hint = !c.ev
      ? t('Podłącz auto i sprawdź stan na godzinę wyjazdu.', 'Connect the EV and check departure charge.')
      : clock(c.departure) +
        ' · ' +
        number(end, 1) +
        '% / ' +
        c.evTarget +
        '% · ' +
        (end + 0.001 < c.evTarget ? t('Brakuje energii', 'Target missed') : t('Cel osiągnięty', 'On target'))
    controls = (
      <div className="eg-picker">
        <button aria-pressed={!c.solarEV} className="eg-fill" onClick={() => patch({ solarEV: false })}>
          {t('Od razu', 'Immediate')}
        </button>
        <button aria-pressed={c.solarEV} className="eg-fill" onClick={() => patch({ solarEV: true })}>
          {t('Najpierw PV', 'Solar first')}
        </button>
      </div>
    )
    button = c.ev
      ? t('Przygotuj dom na burzę', 'Prepare for the storm')
      : t('Podłącz auto', 'Plug in vehicle')
    if (!c.ev)
      run = () => {
        patch({ ev: true })
        change({ tick: c.solarEV ? 43 : 2 })
        ping(t('Auto podłączone', 'Vehicle connected'))
      }
    back = options('ev')
  } else if (m === 7) {
    title = !current
      ? 'Blackout · ' + g.hours + ' h'
      : current.ok
        ? t('Dom działa', 'Power secured')
        : t('Brak zasilania', 'Backup failed')
    hint = current
      ? why[current.reason][+en]
      : t(
          'O 20:00 zgaśnie miasto. Utrzymaj światło i lodówkę.',
          'Grid down at 20:00. Keep the lights and fridge on.',
        )
    controls = (
      <div className="eg-picker">
        <button className="eg-fill" onClick={() => open('protect')}>
          <ShieldCheck />
          {t('Zasilanie awaryjne', 'Backup settings')}
        </button>
        <button aria-label={n('battery')} onClick={() => open('battery')}>
          <BatteryCharging />
        </button>
        {current && !current.ok && (
          <button aria-label={t('Zapisz wynik awarii', 'Record failure')} onClick={() => open('outcome')}>
            <ArrowRight />
          </button>
        )}
      </div>
    )
    button = current?.ok
      ? t('Oceń opłacalność', 'Evaluate costs')
      : current
        ? t('Przeanalizuj awarię', 'Analyze outage')
        : t('Wyłącz sieć', 'Cut grid power')
    run = current?.ok ? () => move(8) : current ? () => open('outcome') : u.test
    if (current?.ok)
      back = (
        <button
          aria-label={t('Powtórz test', 'Repeat test')}
          onClick={() => change({ test: false, tick: 79, report: null })}
        >
          <RotateCcw />
        </button>
      )
  } else if (m === 8) {
    hint = t(
      'Porównaj roczny bilans i koszt dwóch wariantów.',
      'Compare annual energy and costs across two designs.',
    )
    button = t('Policz koszty', 'Calculate costs')
    run = () => open('economics')
  } else if (m === 9) {
    hint = t('Zmień projekt w ofertę dla klienta w B-CRM.', 'Turn the design into a customer quote in B-CRM.')
    button = t('Odbierz zapytanie', 'Open enquiry')
    run = () => open('business')
  } else {
    hint =
      number(peak(c)) + ' kWp · ' + c.capacity + ' kWh · ' + t('Symulacja zakończona', 'Simulation complete')
    button = t('Zobacz podsumowanie', 'See results')
    run = () => open('summary')
    back = (
      <button aria-label={n('industry')} onClick={() => camera('industry')}>
        <Map />
      </button>
    )
  }
  const opening = m === 1 && !g.read
  return (
    <section className={'eg-task' + (opening ? ' eg-first' : '')} key={m}>
      <button
        className="eg-steps"
        onClick={() => open('missions')}
        aria-label={t('Lista misji', 'Mission list')}
      >
        <span>{m === 10 ? t('Ukończono', 'Completed') : t('Misja', 'Mission') + ' 0' + m + ' / 09'}</span>
        <i>
          {steps.slice(0, 9).map((_, i) => (
            <b key={i} data-lit={i < m} />
          ))}
        </i>
        <ChevronRight />
      </button>
      <h1>{title}</h1>
      <p>{hint}</p>
      {controls}
      <div className="eg-actions">
        <button className="eg-cta" onClick={run}>
          {button}
          <ArrowRight />
        </button>
        {back}
      </div>
    </section>
  )
}
