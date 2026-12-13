import type { Props } from './Scene'
import { devices, shade } from './engine'
import { name, number, kw, peak, translation } from './campaign'
import {
  AirVent,
  BatteryCharging,
  CloudSun,
  Factory,
  Heater,
  Lightbulb,
  Monitor,
  PlugZap,
  Plus,
  Refrigerator,
  ScanLine,
  ShieldCheck,
  ShieldAlert,
  ThermometerSun,
  WashingMachine,
  Zap,
} from 'lucide-react'
import './flat.css'

const pictograms = {
  lights: Lightbulb,
  fridge: Refrigerator,
  heat: ThermometerSun,
  oven: Heater,
  ac: AirVent,
  washer: WashingMachine,
  pc: Monitor,
}
const flatTag = <small className="ef-mode">2D</small>

export default function Flat({ c, frame: f, en, view, select, pick, mission }: Props) {
  const t = translation(en)
  const n = (id: string) => name(id, en)
  const tag = (label: string) => (
    <div className="ef-title">
      {label}
      {flatTag}
    </div>
  )
  const badge = (id: string, label: string, Icon: typeof Zap) => (
    <button type="button" className="eg-target ef-badge" onClick={() => pick(id)}>
      <Icon />
      <span>{label}</span>
      {flatTag}
    </button>
  )
  if (view === 'home') return badge('house', t('Zajrzyj do domu', 'Explore inside'), ScanLine)
  if (view === 'industry') return badge('industry', n('industry'), Factory)

  if (view === 'roof') {
    return (
      <div className="ef-unit ef-roof">
        {tag(n('roof') + ' · ' + c.panels.length + '/18 · ' + number(peak(c)) + ' kWp')}
        <div className="ef-slots">
          {Array.from({ length: 18 }, (_, i) => {
            const on = c.panels.includes(i),
              loss = shade(i, f.hour)
            const label =
              t('Pole ', 'Slot ') +
              (i + 1) +
              (loss ? ' · ' + t('cień ', 'shade ') + number(loss * 100, 0) + '%' : '')
            return (
              <button
                type="button"
                key={i}
                title={label}
                aria-label={label}
                aria-pressed={on}
                data-shade={loss > 0}
                onClick={() => pick('pv', i)}
              >
                {loss > 0 ? <CloudSun /> : !on ? <Plus /> : null}
              </button>
            )
          })}
        </div>
      </div>
    )
  }
  if (view === 'cut')
    return (
      <div className="ef-unit">
        {tag(n(select) + ' · ' + kw(f.served[select as keyof typeof f.served] || 0))}
        <div className="ef-loads">
          {devices.map((id) => {
            const Icon = pictograms[id]
            return (
              <button
                type="button"
                key={id}
                onClick={() => pick(id)}
                title={n(id)}
                aria-label={n(id) + ' · ' + kw(f.served[id])}
                aria-pressed={select === id}
                data-on={f.served[id] > 0}
              >
                <Icon />
                {kw(f.served[id])}
              </button>
            )
          })}
          <button type="button" onClick={() => pick('house')} aria-label={n('home')}>
            <ScanLine />
            {n('home')}
          </button>
        </div>
      </div>
    )
  if (view === 'ev' || view === 'battery') {
    const ev = view === 'ev',
      pct = ev ? f.evPct : c.capacity ? (100 * f.soc) / c.capacity : 0
    const limit = ev ? c.evTarget : c.reserve
    const Icon = ev ? PlugZap : BatteryCharging
    return (
      <button type="button" className="ef-unit ef-meter" onClick={() => pick(view)}>
        <span className="ef-title">
          <Icon />
          {n(view)}
          {flatTag}
        </span>
        <span className="ef-val">
          <strong>{number(pct, 0)}%</strong>
          {ev ? kw(f.ev) : number(f.soc) + ' / ' + number(c.capacity) + ' kWh'}
        </span>
        <span className="ef-gauge">
          <span style={{ width: pct + '%' }} />
          <i style={{ left: limit + '%' }} />
        </span>
        <span className="ef-cap">
          {ev ? t('Cel', 'Target') : t('Rezerwa', 'Reserve')} {limit}% ·{' '}
          {ev
            ? c.ev
              ? t('Podłączony', 'Plugged in')
              : t('Odłączony', 'Unplugged')
            : kw(Math.abs(f.charge - f.discharge))}
        </span>
      </button>
    )
  }
  if (view === 'wide' && (mission === 7 || !f.online)) {
    const missing = c.essential.filter((id) => !c.devices[id] || f.demand[id] - f.served[id] > 0.0001)
    const ready =
      c.hybrid &&
      c.isolated &&
      c.backup &&
      c.capacity > 0 &&
      c.connected &&
      c.essential.includes('lights') &&
      c.essential.includes('fridge') &&
      missing.length === 0
    return (
      <button type="button" className="ef-unit ef-meter" data-alert={!ready} onClick={() => pick('protect')}>
        <span className="ef-title">
          {ready ? <ShieldCheck /> : <ShieldAlert />}
          {f.online ? t('Test zasilania', 'Backup test') : 'Blackout'}
          {flatTag}
        </span>
        <span className="ef-val">
          <strong>
            {c.essential.length - missing.length}/{c.essential.length}
          </strong>
          {t('Obwody priorytetowe', 'Priority circuits')}
        </span>
        <span className="ef-cap">
          {f.online
            ? t('Sprawdź konfigurację', 'Review configuration')
            : t('Brak zasilania', 'Unmet load') + ' · ' + kw(f.unmet)}
        </span>
      </button>
    )
  }
  return view === 'xray'
    ? badge('ems', n('ems') + ' · ' + kw(f.load), Zap)
    : badge('grid', n('grid') + ' · ' + kw(Math.abs(f.grid)), Zap)
}
