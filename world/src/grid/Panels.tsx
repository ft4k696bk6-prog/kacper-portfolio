import { useEffect, useRef, type ReactNode } from 'react'
import {
  CloudSun,
  Sun,
  CloudRain,
  Cloudy,
  Snowflake,
  X,
  Check,
  ArrowRight,
  Plus,
  Minus,
  Power,
  Shield,
  ShieldCheck,
  ArrowDown,
  TriangleAlert,
} from 'lucide-react'
import {
  devices,
  weatherTypes,
  day,
  shade,
  conflicts,
  type Device,
  type Weather,
  type Frame,
  type Config,
} from './engine'
import { number, kw, peak, clock, name, translation, sum, pointPower, slots, type State } from './campaign'
export function Sheet({
  title,
  en,
  children,
  close,
}: {
  title: string
  en: boolean
  children: ReactNode
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className="eg-sheet"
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
        <div className="eg-scroll">{children}</div>
      </article>
    </dialog>
  )
}
export const weatherIcons = {
  sun: Sun,
  cloud: CloudSun,
  rain: CloudRain,
  overcast: Cloudy,
  winter: Snowflake,
}
export function Select({
  value,
  pick,
  options,
  label,
}: {
  value: string
  pick: (v: string) => void
  options: string[][]
  label: string
}) {
  return (
    <label className="eg-field">
      <span>{label}</span>
      <select value={value} onChange={(e) => pick(e.target.value)}>
        {options.map(([id, n]) => (
          <option key={id} value={id}>
            {n}
          </option>
        ))}
      </select>
    </label>
  )
}
export function Range({
  value,
  set,
  label,
  unit = '',
  min = 0,
  max,
  step = 1,
  format,
}: {
  value: number
  set: (v: number) => void
  label: string
  unit?: string
  min?: number
  max: number
  step?: number
  format?: string
}) {
  return (
    <label className="eg-slider">
      <span>{label}</span>
      <b>{format || number(value) + ' ' + unit}</b>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  )
}
export function Toggle({
  label,
  on,
  run,
  hint,
}: {
  label: string
  on: boolean
  run: () => void
  hint?: string
}) {
  return (
    <button className="eg-switch" aria-pressed={on} onClick={run}>
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
      <i />
    </button>
  )
}
export function Row({ label, v }: { label: string; v: ReactNode }) {
  return (
    <div className="eg-line">
      <span>{label}</span>
      <b>{v}</b>
    </div>
  )
}
export function Chart({
  data,
  index,
  set,
  en,
}: {
  data: Frame[]
  index: number
  set: (i: number) => void
  en: boolean
}) {
  const max = Math.max(1, ...data.map((f) => Math.max(f.load, f.pv)))
  const points = (key: 'load' | 'pv') =>
    data.map((f, i) => i * 4 + ',' + (94 - (88 * f[key]) / max)).join(' ')
  return (
    <div className="eg-chart">
      <svg viewBox="0 0 380 106" preserveAspectRatio="none" aria-hidden="true">
        {[6, 28, 50, 72, 94].map((y) => (
          <path key={y} d={'M0 ' + y + 'h380'} stroke="#ffffff1f" />
        ))}
        {(['load', 'pv'] as const).map((id, i) => (
          <g key={id}>
            <polygon fill={i ? '#62fba81a' : '#83d0ff20'} points={'0,94 ' + points(id) + ' 380,94'} />
            <polyline fill="none" stroke={i ? '#83efa6' : '#85ceff'} strokeWidth={2} points={points(id)} />
          </g>
        ))}
        <path d={'M' + index * 4 + ' 2v98'} stroke="#fff" strokeWidth="1.5" />
      </svg>
      <div>
        <span>00</span>
        <span>06</span>
        <span>12</span>
        <span>18</span>
        <span>24</span>
      </div>
      <Range
        label={en ? 'Time of day' : 'Pora dnia'}
        value={index}
        max={95}
        format={clock(index / 4)}
        set={set}
      />
    </div>
  )
}
export function WeatherPicker({
  weather,
  set,
  en,
}: {
  weather: Weather
  set: (w: Weather) => void
  en: boolean
}) {
  return (
    <div className="eg-clouds">
      {weatherTypes.map((w) => {
        const Icon = weatherIcons[w]
        return (
          <button key={w} aria-label={name(w, en)} aria-pressed={w === weather} onClick={() => set(w)}>
            <Icon />
            <span>
              {w === 'overcast' ? (en ? 'Grey' : 'Szaro') : w === 'cloud' && en ? 'Clouds' : name(w, en)}
            </span>
          </button>
        )
      })}
    </div>
  )
}
type Props = {
  g: State
  en: boolean
  f: Frame
  frames: Frame[]
  patch: (p: Partial<Config>) => void
  change: (p: Partial<State>) => void
  mode: string
  open: (id: string) => void
  close: () => void
}
export function Panels({ en, g, f, patch, mode, change, open, frames, close }: Props) {
  const t = translation(en),
    c = g.c,
    n = (s: string) => name(s, en)
  const warn = conflicts(c)
  const flip = (id: keyof Config, label: string, hint?: string) => (
    <Toggle label={label} hint={hint} on={!!c[id]} run={() => patch({ [id]: !c[id] })} />
  )
  const slide = (id: keyof Config, label: string, min: number, max: number, step: number, unit: string) => (
    <Range
      min={min}
      max={max}
      step={step}
      value={c[id] as number}
      unit={unit}
      label={label}
      set={(v) => patch({ [id]: v })}
    />
  )
  const on = (d: Device) => patch({ devices: { ...c.devices, [d]: !c.devices[d] } })
  const high = (d: Device) =>
    patch({ essential: c.essential.includes(d) ? c.essential.filter((x) => x !== d) : [...c.essential, d] })
  const links = (ids: string[]) => (
    <div className="eg-links">
      {ids.map((k) => (
        <button key={k} onClick={() => open(k)}>
          {n(k)} <ArrowRight />
        </button>
      ))}
    </div>
  )
  const records = (
    <div className="eg-meter">
      <Row label={t('Produkcja po ograniczeniach', 'Net generation')} v={kw(f.pv)} />
      <Row label={t('Zasilone odbiorniki', 'Served load')} v={kw(f.load)} />
      <Row label={t('Magazyn', 'Battery')} v={number(f.soc) + ' / ' + c.capacity + ' kWh'} />
      <Row
        label={t('Ładowanie / rozładowanie', 'Charge / discharge')}
        v={kw(f.charge) + ' / ' + kw(f.discharge)}
      />
      <Row label={t('Sieć (+ zakup, − sprzedaż)', 'Grid (+ buy, − sell)')} v={kw(f.grid)} />
      <Row
        label={t('Limit falownika / redukcja', 'Clipping / curtailment')}
        v={kw(f.clipped) + ' / ' + kw(f.curtailed)}
      />
      <Row label={t('Straty konwersji', 'Conversion loss')} v={kw(f.loss)} />
      <Row label={t('Odłączone przez EMS', 'Shed by EMS')} v={kw(f.shed)} />
      <Row label={t('Brak zasilania', 'Unserved')} v={kw(f.unmet)} />
      <Row label={t('Błąd bilansu', 'Balance residual')} v={kw(Math.abs(f.balance))} />
    </div>
  )
  const loads = (
    <>
      <div className="eg-split">
        <b>
          {t('Pobór', 'Load')} · {kw(f.load)}
        </b>
        <span>{number(sum(frames, 'load'))} kWh / 24 h</span>
      </div>
      <p>
        {t(
          'Tarcza nadaje priorytet. W czasie awarii chroń lodówkę i światło.',
          'The shield gives priority. Protect lights and fridge in a blackout.',
        )}
      </p>
      {devices.map((id) => (
        <div className="eg-device" key={id}>
          <button aria-pressed={c.devices[id]} onClick={() => on(id)}>
            <Power />
            {n(id)}
            <b>{kw(f.served[id])}</b>
          </button>
          <button
            aria-label={t('Priorytet', 'Priority') + ' ' + n(id)}
            aria-pressed={c.essential.includes(id)}
            onClick={() => high(id)}
          >
            {c.essential.includes(id) ? <ShieldCheck /> : <Shield />}
          </button>
        </div>
      ))}
      <Row label={t('Bilans kosztów doby', 'Daily net cost')} v={number(sum(frames, 'cost')) + ' PLN'} />
    </>
  )
  if (devices.includes(mode as Device)) {
    const id = mode as Device
    return (
      <>
        <small>
          {clock(f.hour)} · {n('panel')} → {n(id)}
        </small>
        <h3>{kw(f.served[id])}</h3>
        {f.served[id] < f.demand[id] && (
          <p className="eg-warn">
            {t('Brakuje', 'Missing')} {kw(f.demand[id] - f.served[id])}
          </p>
        )}
        {flipDevice()}
        <Toggle
          label={t('Priorytet podczas awarii', 'Priority during outages')}
          on={c.essential.includes(id)}
          run={() => high(id)}
        />
        <Row
          label={t('W ciągu doby', 'In 24 hours')}
          v={number(frames.reduce((sum, f) => sum + f.served[id] / 4, 0)) + ' kWh'}
        />
        <Row label={t('Obciążenie domu z EV', 'Home load with EV')} v={kw(f.load)} />
        {links(['loads', 'meter'])}
      </>
    )
    function flipDevice() {
      return <Toggle label={n(id)} on={c.devices[id]} run={() => on(id)} />
    }
  }
  if (mode === 'loads' || mode === 'panel') return loads
  if (mode === 'pv' || mode === 'inverter')
    return (
      <>
        <Row label={n('pv')} v={number(peak(c)) + ' kWp · ' + kw(f.pv)} />
        <div className="eg-tiles">
          {Array.from({ length: 18 }, (_, i) => (
            <button
              key={i}
              aria-label={t('Pole', 'Slot') + ' ' + (i + 1)}
              data-shaded={shade(i) > 0}
              aria-pressed={c.panels.includes(i)}
              onClick={() =>
                patch({ panels: c.panels.includes(i) ? c.panels.filter((q) => q !== i) : [...c.panels, i] })
              }
            >
              {c.panels.includes(i) ? <Check /> : i + 1}
            </button>
          ))}
        </div>
        <p>{t('Pola w bursztynowej ramce są zacienione.', 'Amber outlines indicate shade.')}</p>
        <Range
          label={t('Liczba modułów', 'Panel count')}
          value={c.panels.length}
          max={18}
          set={(n) => patch({ panels: slots(c, n) })}
        />
        {slide('watt', t('Moc modułu', 'Module rating'), 350, 550, 25, 'Wp')}
        {slide('inverter', t('Moc falownika', 'Inverter limit'), 2, 10, 0.5, 'kW')}
        {peak(c) > c.inverter && (
          <p className="eg-warn">
            {t(
              'Moc szczytowa przekracza limit AC. Możliwa redukcja.',
              'DC rating exceeds AC limit. Possible clipping.',
            )}
          </p>
        )}
        {slide('tilt', t('Nachylenie', 'Tilt'), 0, 55, 5, '°')}
        <Select
          label={t('Kierunek', 'Orientation')}
          value={c.direction}
          pick={(d) => patch({ direction: d as Config['direction'] })}
          options={[
            ['S', t('Południe', 'South')],
            ['E', t('Wschód', 'East')],
            ['W', t('Zachód', 'West')],
          ]}
        />
        {flip('hybrid', t('Falownik hybrydowy', 'Hybrid inverter'))}
      </>
    )
  if (mode === 'battery')
    return (
      <>
        <Row label={t('Stan magazynu', 'Stored energy')} v={number(f.soc) + ' / ' + c.capacity + ' kWh'} />
        {slide('capacity', t('Pojemność', 'Capacity'), 0, 25, 1, 'kWh')}
        {slide('charge', t('Limit ładowania', 'Charge limit'), 0, 10, 0.5, 'kW')}
        {slide('discharge', t('Limit rozładowania', 'Discharge limit'), 0, 10, 0.5, 'kW')}
        {slide('reserve', t('Nienaruszalna rezerwa', 'Minimum reserve'), 0, 90, 5, '%')}
        {flip('store', t('Ładuj nadwyżką PV', 'Charge from surplus PV'))}
        {flip('useBattery', t('Rozładowuj przy deficycie', 'Discharge to cover deficits'))}
        {flip('connected', t('Łączność z EMS', 'EMS communication'))}
        <p>
          {t(
            'Start doby z 20% pojemności. Sprawność w każdym kierunku wynosi 95%.',
            'Days start at 20% capacity. Efficiency is 95% each way.',
          )}
        </p>
        {links(['ems', 'inverter'])}
      </>
    )
  if (mode === 'ems')
    return (
      <>
        <details className="eg-workflow">
          <summary>
            {t('Własna reguła', 'Custom rule')} ·{' '}
            {c.rule.enabled ? n(c.rule.target) : t('połącz sygnał z akcją', 'connect a trigger')}
          </summary>
          <Select
            label={t('Jeśli', 'When')}
            value={c.rule.source}
            pick={(source) =>
              patch({
                rule: {
                  ...c.rule,
                  source: source as Config['rule']['source'],
                  threshold: source === 'soc' ? 30 : 2,
                },
              })
            }
            options={[
              ['outage', t('Sieć nie działa', 'Grid down')],
              ['pv', t('PV poniżej progu', 'PV below limit')],
              ['soc', t('Naładowanie poniżej progu', 'Storage below limit')],
              ['load', t('Pobór domu przekracza próg', 'Demand above limit')],
            ]}
          />
          {c.rule.source !== 'outage' && (
            <Range
              label={t('Próg', 'Threshold')}
              unit={c.rule.source === 'soc' ? '%' : 'kW'}
              max={c.rule.source === 'soc' ? 100 : 12}
              step={c.rule.source === 'soc' ? 5 : 0.1}
              value={c.rule.threshold}
              set={(threshold) => patch({ rule: { ...c.rule, threshold } })}
            />
          )}
          <ArrowDown />
          <Select
            label={t('Wstrzymaj', 'Pause')}
            value={c.rule.target}
            pick={(target) => patch({ rule: { ...c.rule, target: target as Device } })}
            options={devices.map((id) => [id, n(id)])}
          />
          <Toggle
            label={t('Połączenie aktywne', 'Connection enabled')}
            on={c.rule.enabled}
            run={() => patch({ rule: { ...c.rule, enabled: !c.rule.enabled } })}
          />
          {c.rule.enabled &&
            (c.essential.includes(c.rule.target) ? (
              <p className="eg-warn">
                {t(
                  'Konflikt. Obwód chroniony ma pierwszeństwo. Wybierz inny odbiornik.',
                  'Conflict. Protected loads take priority. Select another device.',
                )}
              </p>
            ) : (
              <Row
                label={t('Czas odłączenia w tej dobie', 'Paused today')}
                v={number(frames.filter((r) => r.log.includes('pause')).length / 4) + ' h'}
              />
            ))}
        </details>
        <p>
          {t(
            'Połącz sygnały z działaniami. Zmiany obowiązują od początku symulowanej doby.',
            'Link signals to actions. Edits apply from the start of the simulated day.',
          )}
        </p>
        {warn && (
          <p className="eg-warn">
            <TriangleAlert />
            {t(
              'Dwie reguły walczą o nadwyżkę. Eksport ma pierwszeństwo. Wyłącz jedną.',
              'Two rules compete for surplus. Export wins. Disable one.',
            )}
          </p>
        )}
        {flip('store', t('PV > zużycie → ładuj magazyn', 'PV > load → charge battery'))}
        {flip('exportFirst', t('PV > zużycie → najpierw eksport', 'PV > load → export first'))}
        {flip(
          'exportSurplus',
          t('Nadwyżka → oddaj do sieci', 'Surplus → export to grid'),
          t('Wyłączenie ogranicza produkcję', 'Off limits production'),
        )}
        {flip('useBattery', t('Deficyt → zasil dom z baterii', 'Deficit → use battery'))}
        {flip('solarEV', t('Nadwyżka → priorytet auta', 'Surplus → EV priority'))}
        {flip('shed', t('Przeciążenie → odłącz mniej ważne obwody', 'Overload → shed optional loads'))}
        {c.shed && slide('limit', t('Limit odbiorników', 'Load limit'), 0.2, 12, 0.2, 'kW')}
        {links(['loads', 'battery'])}
      </>
    )
  if (mode === 'ev') {
    const ready = (solarEV: boolean) => {
      const data = day({ ...c, ev: true, solarEV }, g.weather)
      return (
        number(data.at(-1)!.evPct, 1) +
        '% · ' +
        number(sum(data, 'grid')) +
        ' kWh · ' +
        number(sum(data, 'cost')) +
        ' PLN'
      )
    }
    return (
      <>
        {flip('ev', t('Auto podłączone', 'Vehicle connected'))}
        <Row label={t('Ładowanie', 'Charging')} v={kw(f.ev) + ' · ' + number(f.evPct, 1) + '%'} />
        {slide('evStart', t('Początkowy poziom', 'Initial charge'), 0, 100, 5, '%')}
        {slide('evTarget', t('Cel', 'Target'), 0, 100, 5, '%')}
        {slide('evMax', t('Moc stacji', 'Charger limit'), 1.4, 11, 0.2, 'kW')}
        <Range
          label={t('Wyjazd', 'Departure')}
          min={1}
          max={24}
          set={(departure) => patch({ departure })}
          value={c.departure}
          format={clock(c.departure)}
        />
        {flip('solarEV', t('Najpierw nadwyżka PV', 'Prioritize solar'))}
        {flip('gridEV', t('Dopuść energię z sieci', 'Allow grid power'))}
        <small>{t('Cel · pobór domu z sieci · koszt doby', 'Charge · total grid import · daily cost')}</small>
        <Row label={t('Od razu', 'Now')} v={ready(false)} />
        <Row label="PV" v={ready(true)} />
        <p>
          {t(
            'Podłączenie o północy. Model auta ze StarCars pokazuje pojazd demonstracyjny 60 kWh o sprawności ładowania 92%.',
            'Connected at midnight. The StarCars model represents a fictional 60 kWh EV with 92% charging efficiency.',
          )}
        </p>
      </>
    )
  }
  if (mode === 'protect')
    return (
      <>
        <p>
          {t(
            'Symulowane warunki zasilania wyspowego. Zabezpiecz oświetlenie i lodówkę.',
            'Simulated island conditions. Protect lights and fridge.',
          )}
        </p>
        {flip('hybrid', t('Falownik hybrydowy', 'Hybrid inverter'))}
        {flip('backup', t('Moduł zasilania awaryjnego', 'Backup module'))}
        {flip('isolated', t('Separacja od sieci', 'Grid isolation'))}
        <Range
          label={t('Czas awarii od 20:00', 'Outage from 20:00')}
          min={1}
          max={4}
          unit="h"
          value={g.hours}
          set={(hours) => change({ hours, test: false, report: null })}
        />
        {loads}
        {links(['battery', 'ems'])}
      </>
    )
  if (mode === 'timeline' || mode === 'meter' || mode === 'grid')
    return (
      <>
        <div className="eg-split">
          <b style={{ color: '#85ceff' }}>
            {t('Zużycie', 'Load')} {kw(f.load)}
          </b>
          <b style={{ color: '#83efa6' }}>PV {kw(f.pv)}</b>
        </div>
        <Chart data={frames} index={g.tick} set={(tick) => change({ tick })} en={en} />
        <WeatherPicker
          en={en}
          weather={g.weather}
          set={(weather) => change({ weather, visited: [...new Set([...g.visited, weather])] })}
        />
        <Row
          label={t('Produkcja / zużycie', 'Generation / usage')}
          v={number(sum(frames, 'pv')) + ' / ' + number(sum(frames, 'load')) + ' kWh'}
        />
        <Row
          label={t('Zakup / oddanie', 'Import / export')}
          v={number(sum(frames, 'grid')) + ' / ' + number(sum(frames, 'out')) + ' kWh'}
        />
        <Row label={t('Koszt netto doby', 'Daily net cost')} v={number(sum(frames, 'cost')) + ' PLN'} />
        <details>
          <summary>{t('Bilans kroku i zdarzenia', 'Interval balance and events')}</summary>
          {records}
          {frames
            .slice(0, g.tick + 1)
            .flatMap((x) => (x.log.length ? [clock(x.hour) + ' · ' + x.log.map(n).join(' / ')] : []))
            .slice(-12)
            .reverse()
            .map((l) => (
              <p key={l}>{l}</p>
            ))}
        </details>
        <details>
          <summary>{t('Założenia demonstracyjne', 'Simulation assumptions')}</summary>
          <p>
            {t(
              'Doba obejmuje 96 kroków po 15 min. Profile pracy urządzeń są przykładowe. Słońce 100%, częściowe chmury ok. 65%, silne zachmurzenie 30%, deszcz 15%, zima 68% i krótszy dzień. Kąt, kierunek, cień i falownik ograniczają produkcję.',
              'A day contains 96 fifteen-minute intervals with illustrative load profiles. Sun 100%, partial clouds about 65%, overcast 30%, rain 15%, winter 68% with shorter days. Angle, orientation, shadow and inverter limit generation.',
            )}
          </p>
          <p>
            {t(
              'Zmiana ustawień przelicza całą dobę. To ćwiczenie edukacyjne. Projekt i dobór zabezpieczeń wymagają oceny specjalisty.',
              'Settings recalculate the entire day. Educational model only. Real systems need professional design and assessment.',
            )}
          </p>
        </details>
      </>
    )
  return records
}
