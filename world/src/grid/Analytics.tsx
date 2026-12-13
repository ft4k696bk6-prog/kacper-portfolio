import { useMemo, useState, type ReactNode } from 'react'
import { Activity, ArrowRight, Check, ChevronDown, CircleAlert, RotateCcw, Save, Trash2 } from 'lucide-react'
import { economics, shade, type Config, type Economy, type Weather } from './engine'
import { slots, clock, translation as local } from './campaign'
import {
  factory,
  plantDefaults,
  interventions,
  storageTest,
  type Intervention,
  type PlantConfig,
} from './analytics-model'
import './analytics.css'

type Props = { en: boolean; config: Config; patch: (p: Partial<Config>) => void; done: () => void }
const key = 'bw:grid.compare.v1'
const number =
  (en: boolean) =>
  (v: number, precision = 0) =>
    v.toLocaleString(en ? 'en-GB' : 'pl-PL', { maximumFractionDigits: precision })
type Pair = [string, ReactNode]
function Table({ rows }: { rows: Pair[] }) {
  return (
    <dl className="ga-table">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}
function Details({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="ga-detail">
      <summary>
        {title}
        <ChevronDown size={16} />
      </summary>
      <div>{children}</div>
    </details>
  )
}
function Slider({
  en,
  label,
  value,
  onChange,
  unit,
  min,
  max,
  step = 1,
}: {
  en: boolean
  label: string
  value: number
  onChange: (n: number) => void
  unit: string
  min: number
  max: number
  step?: number
}) {
  const text = number(en)(value, 2) + ' ' + unit
  return (
    <label className="ga-slider">
      <span>{label}</span>
      <b>{text}</b>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        aria-valuetext={text}
        onChange={(e) => onChange(e.currentTarget.valueAsNumber)}
      />
    </label>
  )
}
type Snapshot = { kwp: number; capacity: number; result: Economy }
function savedA(): Snapshot | null {
  try {
    const a = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (!a || !Number.isFinite(a.kwp) || !Number.isFinite(a.capacity) || !a.result) return null
    for (const field of ['investment', 'imported', 'cost', 'savings', 'autonomy', 'selfUse', 'demand'])
      if (!Number.isFinite(a.result[field])) return null
    return a.result.payback === null || Number.isFinite(a.result.payback) ? a : null
  } catch {
    return null
  }
}
function Compare({ a, b, en }: { a: Snapshot; b: Snapshot; en: boolean }) {
  const t = local(en),
    n = number(en)
  const cells = (s: Snapshot) => [
    n(s.kwp, 2),
    n(s.capacity, 1),
    n(s.result.investment),
    n(s.result.imported),
    n(s.result.savings),
    s.result.payback === null ? '—' : n(s.result.payback, 1),
  ]
  const first = cells(a),
    second = cells(b)
  const delta = b.result.savings - a.result.savings
  return (
    <>
      <dl className="ga-vs">
        <div>
          <dt>{t('Porównanie', 'Compare')}</dt>
          <dd>{t('A · zapis', 'A · saved')}</dd>
          <dd>{t('B · teraz', 'B · live')}</dd>
        </div>
        {[
          'PV · kWp',
          t('Magazyn · kWh', 'Storage · kWh'),
          t('Zakup · zł', 'Upfront · PLN'),
          t('Z sieci · kWh', 'Import · kWh'),
          t('Bilans · zł/rok', 'Saving · PLN/y'),
          t('Zwrot · lata', 'Payback · yr'),
        ].map((s, i) => (
          <div key={s}>
            <dt>{s}</dt>
            <dd>{first[i]}</dd>
            <dd>{second[i]}</dd>
          </div>
        ))}
      </dl>
      <p className="ga-note">
        {t('B względem A', 'B versus A')} ·{' '}
        <strong>
          {delta > 0 ? '+' : ''}
          {n(delta, 2)} {t('zł rocznie', 'PLN/year')}
        </strong>
      </p>
    </>
  )
}

type MoneyField = 'buy' | 'sell' | 'pvPrice' | 'batteryPrice' | 'extras' | 'upkeep' | 'annual' | 'sunProfile'
function MoneyFields({ en, config: c, patch }: Pick<Props, 'en' | 'config' | 'patch'>) {
  const t = local(en)
  const groups: [string, [MoneyField, string, string, number, number, number][]][] = [
    [
      t('Ceny energii', 'Energy prices'),
      [
        ['buy', t('Zakup', 'Buy'), t('zł/kWh', 'PLN/kWh'), 0, 3, 0.01],
        ['sell', t('Sprzedaż', 'Sell'), t('zł/kWh', 'PLN/kWh'), 0, 2, 0.01],
      ],
    ],
    [
      t('Inwestycja i serwis', 'Equipment and upkeep'),
      [
        ['pvPrice', t('Instalacja PV', 'PV array'), t('zł/kWp', 'PLN/kWp'), 0, 9000, 50],
        ['batteryPrice', t('Magazyn', 'Battery'), t('zł/kWh', 'PLN/kWh'), 0, 4000, 50],
        ['extras', t('Pozostały sprzęt', 'Other equipment'), t('zł', 'PLN'), 0, 30000, 100],
        ['upkeep', t('Eksploatacja', 'Upkeep'), t('zł/rok', 'PLN/y'), 0, 5000, 10],
      ],
    ],
    [
      t('Profil roku', 'Annual profile'),
      [
        [
          'annual',
          t('Dom bez EV', 'Home excl. EV'),
          t('kWh/rok', 'kWh/y'),
          300,
          Math.max(25000, c.annual),
          50,
        ],
        ['sunProfile', t('Nasłonecznienie', 'Sun exposure'), '%', 50, 150, 1],
      ],
    ],
  ]
  const [group, pick] = useState(0)
  return (
    <>
      <select
        value={group}
        aria-label={t('Grupa parametrów', 'Parameter group')}
        onChange={(e) => pick(+e.currentTarget.value)}
      >
        {groups.map(([name], i) => (
          <option key={i} value={i}>
            {name}
          </option>
        ))}
      </select>
      {groups[group][1].map(([id, label, unit, min, max, step]) => (
        <Slider
          key={id}
          en={en}
          {...{ label, unit, min, max, step }}
          value={c[id]}
          onChange={(value) => patch({ [id]: value })}
        />
      ))}
      {group === 2 && (
        <p className="ga-note">
          {t(
            'Zużycie bazowe obejmuje wszystkie urządzenia domu. W bilansie liczą się tylko aktywne obwody oraz ładowanie auta.',
            'The base profile covers all home appliances. Only active loads and vehicle charging count in the results.',
          )}
        </p>
      )}
    </>
  )
}

export function Economics({ en, config: c, patch, done }: Props) {
  const t = local(en),
    n = number(en)
  const [panel, setPanel] = useState(0)
  const [reference, setReference] = useState<Snapshot | null>(savedA)
  const [localOnly, warn] = useState(false)
  const b = useMemo<Snapshot>(
    () => ({ kwp: (c.watt * c.panels.length) / 1000, capacity: c.capacity, result: economics(c) }),
    [c],
  )
  const e = b.result
  const cash = (v: number) => n(v) + t(' zł', ' PLN')
  function keep(snapshot: Snapshot | null) {
    setReference(snapshot)
    try {
      if (snapshot) localStorage.setItem(key, JSON.stringify(snapshot))
      else localStorage.removeItem(key)
      warn(false)
    } catch {
      warn(true)
    }
  }
  const shadeCount = c.panels.filter((i) => shade(i) > 0).length
  const graph = (name: string, value: number) => (
    <div className="ga-meter">
      <div>
        {name}
        <strong>{n(value, 1)}%</strong>
      </div>
      <div>
        <i style={{ width: value + '%' }} />
      </div>
    </div>
  )
  return (
    <div className="ga">
      <div className="ga-kpis" aria-live="polite">
        <div>
          <small>{t('Bilans roczny · demo', 'Annual saving · demo')}</small>
          <strong className={e.savings < 0 ? 'ga-warn' : 'ga-good'}>{cash(e.savings)}</strong>
        </div>
        <div>
          <small>{t('Zwrot · lata', 'Payback · years')}</small>
          <strong>{e.payback === null ? t('Brak', 'None') : n(e.payback, 1)}</strong>
        </div>
      </div>
      <div className="ga-tabs" role="group" aria-label={t('Analiza', 'Analysis')}>
        {[t('Projekt', 'Design'), t('Stawki', 'Prices'), t('Bilans', 'Results')].map((s, i) => (
          <button type="button" aria-pressed={i === panel} onClick={() => setPanel(i)} key={s}>
            {s}
          </button>
        ))}
      </div>
      {panel === 0 && (
        <>
          <Slider
            en={en}
            label={t('Panele', 'Panels')}
            value={c.panels.length}
            min={1}
            max={18}
            unit={'· ' + n(b.kwp, 2) + ' kWp'}
            onChange={(v) => patch({ panels: slots(c, v) })}
          />
          <Slider
            en={en}
            label={t('Magazyn', 'Battery')}
            value={c.capacity}
            min={1}
            max={Math.max(30, c.capacity)}
            unit="kWh"
            onChange={(v) => patch({ capacity: v })}
          />
          <div className="ga-line">
            <span>{t('Nakład łącznie', 'Investment')}</span>
            <strong>{cash(e.investment)}</strong>
          </div>
          {(b.kwp > c.inverter || shadeCount > 0) && (
            <p className="ga-note">
              {[
                b.kwp > c.inverter
                  ? t('Limit falownika · ', 'Inverter limit · ') + n(c.inverter, 1) + ' kW'
                  : '',
                shadeCount ? t('Zacienione pola', 'Shaded slots') + ' · ' + shadeCount : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          )}
        </>
      )}
      {panel === 1 && <MoneyFields en={en} config={c} patch={patch} />}
      {panel === 2 && (
        <>
          {graph(t('Samowystarczalność', 'Self-sufficiency'), e.autonomy)}
          {graph(t('Autokonsumpcja', 'Self-consumption'), e.selfUse)}
          <Table
            rows={[
              [t('Zużycie w roku', 'Annual demand'), n(e.demand) + ' kWh'],
              [t('Produkcja PV', 'PV output'), n(e.pv) + ' kWh'],
              [t('Pobór z sieci', 'Grid import'), n(e.imported) + ' kWh'],
              [t('Oddano do sieci', 'Grid export'), n(e.exported) + ' kWh'],
              [t('Koszt bez instalacji', 'Without installation'), cash(e.baseline)],
              [t('Serwis roczny', 'Annual upkeep'), cash(c.upkeep)],
              [t('Koszt po zmianach z serwisem', 'New cost incl. upkeep'), cash(e.cost)],
              [t('Koszt inwestycji', 'Installation cost'), cash(e.investment)],
            ]}
          />
        </>
      )}
      {reference && <Compare a={reference} b={b} en={en} />}
      <div className="ga-line">
        <button type="button" onClick={() => keep(b)}>
          <Save size={16} />
          {reference ? t('Zastąp A bieżącym', 'Overwrite A') : t('Zapisz A i porównaj', 'Save A and compare')}
        </button>
        {reference && (
          <button type="button" aria-label={t('Usuń zapis A', 'Remove saved A')} onClick={() => keep(null)}>
            <Trash2 size={16} />
          </button>
        )}
      </div>
      {localOnly && (
        <p role="status" className="ga-note">
          {t(
            'Pamięć lokalna niedostępna. Porównanie działa do zamknięcia panelu.',
            'Storage unavailable. Comparison lasts until the panel closes.',
          )}
        </p>
      )}
      <button type="button" className="ga-primary" onClick={done}>
        {t('Zatwierdź wariant', 'Confirm design')}
        <ArrowRight size={18} />
      </button>
      <Details title={t('Założenia symulacji', 'Simulation assumptions')}>
        <p>
          {t(
            'Model powtarza pięć dni pogodowych po 73 razy. Zachowuje energię w magazynie między dniami. Jeśli włączysz EV, auto wraca codziennie z ustawionym poziomem energii.',
            'Five weather profiles repeat 73 times each. Stored energy carries over between days. If enabled, the vehicle returns daily with the selected starting charge.',
          )}
        </p>
        <p>
          {t(
            'Bilans roczny to różnica między zakupem całej zużytej energii a kosztem po zmianach z serwisem i sprzedażą nadwyżek. Zwrot to nakład podzielony przez dodatni bilans roczny. Pomijamy finansowanie, degradację i zmianę cen. To wynik edukacyjny, bez gwarancji oszczędności.',
            'Annual saving compares buying all served energy against net costs including upkeep and export credits. Payback divides investment by positive annual savings. The estimate excludes financing, degradation and price changes. Savings are illustrative and carry no guarantee.',
          )}
        </p>
      </Details>
    </div>
  )
}

export function Diagnostics({ en, done }: Props) {
  const t = local(en),
    n = number(en)
  const [scenario, setCase] = useState(0)
  const [selection, choose] = useState<Intervention | ''>('')
  const [tried, test] = useState<Intervention | undefined>()
  const [resolved, mark] = useState<number[]>([])
  const run = useMemo(() => storageTest(scenario, tried), [scenario, tried])
  const { config: c, frame: f, passed } = run
  const kw = (v: number) => n(v, 2) + ' kW'
  const yes = (flag: boolean) => (flag ? t('Wł.', 'On') : t('Wył.', 'Off'))
  const actions: Record<Intervention, string> = {
    rule: t('Włącz ładowanie nadwyżką', 'Enable charging from surplus'),
    array: t('Zwiększ liczbę paneli do 18', 'Expand the array to 18 panels'),
    power: t('Ustaw limit 4 kW', 'Set charge limit to 4 kW'),
    storage: t('Zwiększ pojemność do 32 kWh', 'Increase capacity to 32 kWh'),
    link: t('Przywróć komunikację', 'Reconnect the controller'),
  }
  const messages: Record<string, string> = {
    shade: t('Zacienienie paneli', 'Shaded modules'),
    clipped: t('Limit falownika', 'Inverter limit'),
    offline: t('Brak danych z baterii', 'Battery link down'),
    full: t('Pełna bateria', 'Battery full'),
    store: t('Trwa ładowanie', 'Charging'),
    export: t('Eksport do sieci', 'Export to grid'),
  }
  const next = (s: number) => {
    choose('')
    test(undefined)
    setCase(s)
  }
  const attempt = () => {
    if (!selection) return
    const response = storageTest(scenario, selection)
    test(selection)
    if (response.passed && !resolved.includes(scenario)) mark([...resolved, scenario])
  }
  const remaining = interventions.map((_, i) => i).find((i) => !resolved.includes(i))
  const prompt = passed ? t('Ładowanie działa', 'Charging restored') : t('Brak ładowania', 'Charging stalled')
  return (
    <div className="ga">
      <div className="ga-line">
        <small>{t('Stanowisko testowe', 'Test rig')} · 12:00</small>
        <small>
          {t('Naprawiono', 'Solved')} {resolved.length}/5
        </small>
      </div>
      <div className="ga-tabs" role="group" aria-label={t('Przypadek testowy', 'Test case')}>
        {interventions.map((_, i) => (
          <button
            type="button"
            aria-label={
              t('Przypadek ', 'Case ') + (i + 1) + (resolved.includes(i) ? t(' rozwiązany', ' solved') : '')
            }
            key={i}
            aria-pressed={i === scenario}
            onClick={() => next(i)}
          >
            {resolved.includes(i) ? <Check size={16} /> : '0' + (i + 1)}
          </button>
        ))}
      </div>
      <div className="ga-line" role="status">
        <strong>{prompt}</strong>
        <strong className={passed ? 'ga-good' : 'ga-warn'}>{kw(f.charge)}</strong>
      </div>
      <div className="ga-telemetry">
        <div>
          <small>PV</small>
          <b>{kw(f.pv)}</b>
        </div>
        <div>
          <small>{t('Pobór', 'Load')}</small>
          <b>{kw(f.load)}</b>
        </div>
        <div>
          <small>{t('Limit', 'Limit')}</small>
          <b>{kw(c.charge)}</b>
        </div>
      </div>
      <Table
        rows={[
          [t('Energia o 12:00', 'Energy at noon'), n(f.startSoc, 2) + ' / ' + c.capacity + ' kWh'],
          [t('Ładuj nadwyżką', 'Store surplus'), yes(c.store)],
          [t('Połączenie', 'Connection'), c.connected ? 'Online' : <span className="ga-warn">Offline</span>],
        ]}
      />
      {passed ? (
        <p role="status" className="ga-note ga-good">
          {t('O 12:15 magazyn ma ', 'Stored at 12:15 · ')}
          {n(f.soc, 2)} kWh · +{n(f.soc - f.startSoc, 2)} kWh.
        </p>
      ) : (
        <>
          <select
            value={selection}
            aria-label={t('Korekta', 'Change')}
            onChange={(e) => choose(e.currentTarget.value as Intervention)}
          >
            <option value="" disabled>
              {t('Wybierz zmianę', 'Choose a fix')}
            </option>
            {interventions.map((id) => (
              <option value={id} key={id}>
                {actions[id]}
              </option>
            ))}
          </select>
          {tried && (
            <p role="status" className="ga-note ga-warn">
              {t(
                'Zmiana nie przywróciła ładowania. Sprawdź dziennik i spróbuj ponownie.',
                'Still at zero. Inspect the event log and try again.',
              )}
            </p>
          )}
        </>
      )}
      {passed ? (
        <button
          type="button"
          className="ga-primary"
          onClick={() => (remaining === undefined ? done() : next(remaining))}
        >
          {remaining === undefined
            ? t('Zakończ diagnostykę', 'Finish diagnostics')
            : t('Kolejny przypadek', 'Next case')}
          <ArrowRight size={17} />
        </button>
      ) : (
        <button type="button" className="ga-primary" disabled={!selection} onClick={attempt}>
          {t('Zastosuj i przetestuj', 'Apply and test')}
          <RotateCcw size={17} />
        </button>
      )}
      <Details title={t('Dziennik zdarzeń', 'Event log')}>
        <p>
          {t(
            'Każda próba uruchamia dzień od północy z jedną zmianą. Projekt domu pozostaje bez zmian.',
            'Each trial replays a day from midnight with one change. Your home design stays intact.',
          )}
        </p>
        <p className="ga-log">
          00:00 · {c.panels.length} × {c.watt} W · {n(c.capacity * 0.2, 1)} kWh
        </p>
        {tried && <p className="ga-log">00:00 · {actions[tried]}</p>}
        {f.log.map((code) => (
          <p className="ga-log" key={code}>
            12:00 · {messages[code] ?? code}
          </p>
        ))}
        {!c.store && <p className="ga-log">12:00 · {t('Reguła wyłączona', 'Rule disabled')}</p>}
        {c.charge === 0 && (
          <p className="ga-log">12:00 · {t('Ograniczenie mocy do zera', 'Zero power limit')}</p>
        )}
        <p className="ga-log">
          12:00 · {t('Nadwyżka', 'Surplus')} {kw(Math.max(0, f.pv - f.load))}
        </p>
        <p className="ga-log">12:15 · {n(f.soc, 3)} kWh</p>
        <button type="button" onClick={() => next(scenario)}>
          {t('Odtwórz stan początkowy', 'Replay initial state')}
        </button>
      </Details>
    </div>
  )
}

export function Industry({ en, done }: Props) {
  const t = local(en),
    n = number(en)
  const [settings, set] = useState({ ...plantDefaults })
  const change = (p: Partial<PlantConfig>) => set({ ...settings, ...p })
  const { peak, maxKVA, rows, alert, imported } = useMemo(() => factory(settings), [settings])
  const baseline = useMemo(() => factory({ ...plantDefaults, weather: settings.weather }), [settings.weather])
  const scale = (value: number) => 90 - (value * 85) / 240
  const line = (values: typeof rows) => values.map((r, i) => i * 3 + ',' + scale(r.imported)).join(' ')

  const [cursor, at] = useState<number | null>(null)
  const row = cursor === null ? null : rows[cursor]
  const meter = (v: number) => n(v, 1) + ' kW'
  const sample = row ? clock(row.hour) + ' · ' + meter(row.imported) : ''
  const under = peak.imported <= settings.limit + 0.0001
  const toggle = (id: 'shift' | 'battery' | 'stopLeak' | 'compensate', label: string) => (
    <button
      key={id}
      type="button"
      aria-pressed={settings[id]}
      onClick={() => change({ [id]: !settings[id] })}
    >
      <i aria-hidden>{settings[id] && <Check size={13} />}</i>
      {label}
    </button>
  )
  return (
    <div className="ga">
      <div className="ga-kpis" aria-live="polite">
        <div>
          <small>
            {t('Szczyt poboru', 'Peak draw')} · {clock(peak.hour)}
          </small>
          <strong className={under ? 'ga-good' : 'ga-warn'}>{n(peak.imported, 1)} kW</strong>
        </div>
        <div>
          <small>{t('Moc pozorna', 'Apparent peak')} · demo</small>
          <strong>{n(maxKVA.apparent, 1)} kVA</strong>
        </div>
      </div>
      <div className="ga-chart">
        <div className="ga-line">
          <small>
            <Activity size={14} />
            {t('Pobór z sieci', 'Grid import')}
          </small>
          <small>{row ? sample : t('Przed', 'Before') + ' · ' + meter(baseline.peak.imported)}</small>
        </div>
        <div className="ga-plot">
          <svg
            viewBox="0 0 285 95"
            role="img"
            aria-label={t('Przerywana linia to próg szczytu', 'Dashed line is the peak threshold')}
          >
            {[0, 60, 120, 180, 240].map((v) => (
              <path key={v} d={'M0 ' + scale(v) + 'h285'} stroke="#ffffff18" />
            ))}
            <polygon points={'0,90 ' + line(rows) + ' 285,90'} fill="var(--accent)" opacity=".09" />
            <polyline points={line(baseline.rows)} stroke="#7b8892" strokeWidth="1.5" fill="none" />
            <path d={'M0 ' + scale(settings.limit) + 'h285'} stroke="#ffbf8f" strokeDasharray="4 4" />
            <polyline
              points={line(rows)}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {alert && <circle cx={alert.hour * 12} cy={scale(alert.imported)} r={4} fill="#ffbf8f" />}
            {row && (
              <>
                <path d={'M' + row.hour * 12 + ' 4v86'} stroke="#ffffff99" strokeWidth="1" />
                <circle
                  cx={row.hour * 12}
                  cy={scale(row.imported)}
                  r={3.25}
                  fill="white"
                  stroke="#1c3229"
                  strokeWidth={1.5}
                />
              </>
            )}
          </svg>
          <input
            type="range"
            min={0}
            max={95}
            step={1}
            value={cursor ?? peak.hour * 4}
            aria-label={t('Godzina odczytu', 'Monitor time')}
            aria-valuetext={sample || clock(peak.hour)}
            title={t('Dotknij wykresu, by odczytać moc', 'Touch the chart to inspect power')}
            onFocus={() => at((previous) => previous ?? peak.hour * 4)}
            onChange={(e) => at(e.currentTarget.valueAsNumber)}
          />
        </div>
        <div className="ga-time">
          {['00', '06', '12', '18', '24'].map((h) => (
            <span key={h}>{h}</span>
          ))}
        </div>
        {row && (
          <div className="ga-trace">
            <small>
              PV · {meter(row.pv)}
              <br />
              {t('Odbiory', 'Loads')} · {meter(row.gross)}
            </small>
            <small>
              {t('Magazyn', 'Battery')}
              <br />
              {n(row.soc, 1)} kWh
            </small>
            <button
              type="button"
              aria-label={t('Wróć do wykresu doby', 'Return to daily chart')}
              onClick={() => at(null)}
            >
              <RotateCcw size={16} />
            </button>
          </div>
        )}
      </div>
      <Slider
        en={en}
        label={t('Próg szczytu', 'Peak threshold')}
        unit="kW"
        value={settings.limit}
        min={80}
        max={230}
        step={5}
        onChange={(v) => change({ limit: v })}
      />
      <div className="ga-options">
        {toggle('battery', t('Magazyn', 'Battery'))}
        {toggle('shift', t('Przenieś cykl na 11:00', 'Run batch at 11:00'))}
        {toggle('compensate', t('Kompensuj kvar', 'Offset kvar'))}
        {toggle('stopLeak', t('Wyłącz nocny bieg', 'Stop night idle'))}
      </div>
      <p className={'ga-note ' + (alert ? 'ga-warn' : 'ga-good')}>
        {alert ? (
          <>
            <CircleAlert size={16} /> {clock(alert.hour)} ·{' '}
            {t('Sprężarka poza zmianą', 'Compressor outside shift')} · {n(alert.gross)} kW
          </>
        ) : (
          t('Brak alarmów nocnych', 'No night alarms')
        )}
      </p>
      <button type="button" className="ga-primary" onClick={done}>
        {t('Wróć do osiedla', 'Back to district')}
        <ArrowRight size={17} />
      </button>
      <Details title={t('Pogoda i monitoring', 'Weather and monitoring')}>
        <select
          value={settings.weather}
          aria-label={t('Pogoda', 'Weather')}
          onChange={(e) => change({ weather: e.currentTarget.value as Weather })}
        >
          {['sun', 'cloud', 'overcast', 'rain', 'winter'].map((w, i) => (
            <option value={w} key={w}>
              {
                (en
                  ? ['Sunny', 'Partly cloudy', 'Overcast', 'Rain', 'Winter']
                  : ['Słońce', 'Chmury', 'Zachmurzenie', 'Deszcz', 'Zima'])[i]
              }
            </option>
          ))}
        </select>
        <Table
          rows={[
            [t('Pobór w ciągu doby', 'Daily import'), n(imported) + ' kWh'],
            [t('Produkcja PV', 'PV output'), n(rows.reduce((sum, r) => sum + r.pv * 0.25, 0)) + ' kWh'],
            [
              t('Przekroczenie limitu', 'Over peak threshold'),
              n(Math.max(0, peak.imported - settings.limit), 1) + ' kW',
            ],
            [t('Energia o północy po zmianie', 'Stored at end of day'), n(rows.at(-1)!.soc, 1) + ' kWh'],
            [
              t('Szczyt mocy biernej', 'Peak reactive demand'),
              n(Math.max(...rows.map((r) => r.kvar)), 1) + ' kvar',
            ],
          ]}
        />
        <p>
          {t(
            'Dotknij wykresu, żeby sprawdzić wybrany kwadrans. Przerywana linia to próg szczytu.',
            'Touch the chart to inspect a 15-minute interval. The dashed line marks the peak threshold.',
          )}
        </p>
        <p>
          {t(
            'Hala ma 178,2 kWp PV i dwugodzinny cykl 110 kW o 17:00. Magazyn 250 kWh zaczyna z 50 kWh. Ładuje się nadwyżką do 75 kW i tnie szczyt do rezerwy 25 kWh.',
            'The 178.2 kWp array serves a factory with a two-hour 110 kW batch starting at 17:00. Storage starts at 50 of 250 kWh. Up to 75 kW of excess solar charges the battery. Peak support stops at 25 kWh.',
          )}
        </p>
        <p>
          {t(
            'Dla odbiorników przyjmujemy Q = 0,55 × P. Kompensator do 100 kvar obniża moc bierną i pozorną, bez zmiany zużycia kWh. Alarm nocny wykrywa pobór powyżej 40 kW.',
            'The load model uses Q = 0.55 × P. Up to 100 kvar compensation reduces reactive and apparent power without changing kWh consumption. The night alarm trips above 40 kW.',
          )}
        </p>
        <button
          type="button"
          onClick={() => {
            at(null)
            set({ ...plantDefaults })
          }}
        >
          <RotateCcw size={16} />
          {t('Resetuj halę', 'Reset factory')}
        </button>
      </Details>
    </div>
  )
}
