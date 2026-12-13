import { inbound, setStatus } from './leads'
import { useRef, useState } from 'react'
import type { MissionProps } from './types'
import {
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  Coffee,
  FileText,
  Gift,
  Rotate3D,
  ScanLine,
  Smartphone,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import './Wallet.css'

export default function Wallet(props: MissionProps) {
  return props.id === 1 ? <Cardevo {...props} /> : <CRM {...props} />
}

const colors = [
  '#d3ff33',
  '#96dfd9',
  '#dab798',
  '#eee0ad',
  '#86ccff',
  '#edece4',
  '#d2adff',
  '#ffbc90',
  '#f991ac',
]

function Cardevo({ pl, signal, complete }: MissionProps) {
  const t = (en: string, pol: string) => (pl ? pol : en)
  const types = pl
    ? [
        'Pieczątki',
        'Punkty',
        'Karta członkowska',
        'Karta VIP',
        'Karta podarunkowa',
        'Wizytówka',
        'Bilet',
        'Kupon',
        'Karnet',
      ]
    : [
        'Stamps',
        'Loyalty points',
        'Membership',
        'VIP card',
        'Gift card',
        'Business card',
        'Ticket',
        'Coupon',
        'Multi-pass',
      ]
  const rewards = pl ? ['Darmowa kawa', 'Ciastko', 'Rabat 20%'] : ['Free coffee', 'A cookie', '20% off']
  const [kind, setKind] = useState(0)
  const [target, setTarget] = useState(3)
  const [reward, setReward] = useState(0)
  const [stage, setStage] = useState(0)
  const [distance, setDistance] = useState(200)
  const [count, setCount] = useState(0)
  const [angle, setAngle] = useState(-8)
  const [zoom, setZoom] = useState(false)
  const drag = useRef<{ x: number; angle: number } | null>(null)
  const inside = distance <= 50
  const finished = count === target
  const points = kind === 1
  const program = kind <= 1
  const previews = [
    '',
    '',
    t('Club member', 'Klubowicz'),
    'VIP Gold',
    '200 PLN',
    'studio@example.com',
    'A12 / 20:00',
    '−20%',
    '06 / 10',
  ]
  function select(index: number) {
    const next = (index + types.length) % types.length
    setKind(next)
    setAngle(-8)
    signal(0, next)
  }
  function approach(meters: number) {
    setDistance(meters)
    signal(meters <= 50 ? 3 : 2, 1 - meters / 200)
  }
  function scan(n: number) {
    setCount(n)
    setAngle(-8)
    if (n === target) {
      signal(5, 1)
      complete()
    } else signal(4, n / target)
  }
  const cardTitle = program ? 'Coffee Club' : types[kind]
  const current = points ? count * 10 : count
  const goal = points ? target * 10 : target
  const passId = `BW / 0420–0${kind + 1}`
  const prev = t('Previous card', 'Poprzednia karta')
  const next = t('Next card', 'Następna karta')
  const enlargement = zoom ? t('Zoom out', 'Pomniejsz') : t('Zoom in', 'Powiększ')
  const rotate = t('Flip card', 'Odwróć kartę')
  return (
    <div className="bw-wallet stack">
      <h3>{t('Build a loyalty system', 'Stwórz program lojalnościowy')}</h3>
      {stage === 0 && (
        <>
          <p>
            {t(
              'Explore nine passes. Choose stamps or points to build a café loyalty program.',
              'Obejrzyj dziewięć kart. Wybierz pieczątki lub punkty i stwórz program lojalnościowy dla kawiarni.',
            )}
          </p>
          <div className="bw-picker">
            <button aria-label={prev} title={prev} onClick={() => select(kind - 1)}>
              <ChevronLeft size={16} />
            </button>
            <select
              value={kind}
              aria-label={t('Card type', 'Typ karty')}
              onChange={(e) => select(+e.target.value)}
            >
              {types.map((s, i) => (
                <option key={i} value={i}>
                  0{i + 1} · {s}
                </option>
              ))}
            </select>
            <button aria-label={next} title={next} onClick={() => select(kind + 1)}>
              <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}
      <div className="bw-viewer">
        <div
          className={'bw-stage' + (zoom ? ' enlarged' : '')}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return
            e.currentTarget.setPointerCapture(e.pointerId)
            drag.current = { x: e.clientX, angle }
          }}
          onPointerMove={(e) => {
            if (drag.current && e.isPrimary) setAngle(drag.current.angle + e.clientX - drag.current.x)
          }}
          onLostPointerCapture={() => {
            drag.current = null
          }}
        >
          <div
            className="bw-pass"
            style={{ transform: `rotateX(6deg) rotateY(${angle}deg)`, color: colors[kind] }}
          >
            <div
              className="bw-face"
              style={{ backgroundPosition: `${50 + Math.sin((angle * Math.PI) / 180) * 40}% center` }}
            >
              <svg className="bw-rings" aria-hidden="true" viewBox="0 0 220 220">
                {Array.from({ length: 18 }, (_, i) => (
                  <ellipse
                    key={i}
                    cx="110"
                    cy="110"
                    rx={8 + i * 5.7}
                    ry={5 + i * 3.2}
                    stroke="currentColor"
                    fill="none"
                    strokeWidth="1.2"
                  />
                ))}
              </svg>
              <div className="bw-pass-line">
                <img alt="Cardevo" src="/cardevo-lockup.svg" draggable={false} />
                <span>DEMO · 0{kind + 1}</span>
              </div>
              <strong>{cardTitle}</strong>
              {program && (
                <div className="bw-stamps" aria-hidden="true">
                  {Array.from({ length: target }, (_, i) => (
                    <span key={i} data-filled={i < count}>
                      {points ? '10' : <Coffee size="56%" />}
                    </span>
                  ))}
                </div>
              )}
              <div className="bw-pass-line">
                <span>{program ? rewards[reward] : previews[kind]}</span>
                <span>{program ? `${current} / ${goal}` : 'BW · 0420'}</span>
              </div>
            </div>
            <div className="bw-face bw-back">
              <span>DEMO · {types[kind]}</span>
              <div className="bw-barcode" />
              <span>{passId}</span>
            </div>
          </div>
        </div>
        <div className="bw-view-actions">
          <span>
            {stage >= 2 ? (
              <>
                <Smartphone size={14} /> {t('On device', 'W telefonie')}
              </>
            ) : (
              t('Drag to rotate', 'Przeciągnij, aby obrócić')
            )}
          </span>
          <button
            aria-label={rotate}
            title={rotate}
            onClick={() => setAngle(Math.round(angle / 180) * 180 + 172)}
          >
            <Rotate3D size={17} />
          </button>
          <button aria-label={enlargement} title={enlargement} onClick={() => setZoom(!zoom)}>
            {zoom ? <ZoomOut size={17} /> : <ZoomIn size={17} />}
          </button>
        </div>
      </div>
      {stage === 0 &&
        (program ? (
          <>
            <div className="bw-fields">
              <label>
                {t('Target', 'Próg')}
                <select value={target} onChange={(e) => setTarget(+e.target.value)}>
                  {[2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {points ? n * 10 + t(' pts', ' pkt') : n}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t('Reward', 'Nagroda')}
                <select value={reward} onChange={(e) => setReward(+e.target.value)}>
                  {rewards.map((r, i) => (
                    <option key={i} value={i}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <button
              className="primary"
              onClick={() => {
                setStage(1)
                setAngle(-8)
                signal(1, target)
              }}
            >
              {t('Create card', 'Utwórz kartę')}
            </button>
          </>
        ) : (
          <button className="primary" onClick={() => select(0)}>
            {t('Start café program', 'Stwórz program dla kawiarni')}
          </button>
        ))}
      {stage === 1 && (
        <>
          <p>
            {t(
              'Simulate saving the card in Apple Wallet or Google Wallet.',
              'Zasymuluj zapisanie karty w Apple Wallet lub Portfelu Google.',
            )}
          </p>
          <button
            className="primary"
            onClick={() => {
              setStage(2)
              signal(2, 0)
            }}
          >
            <Smartphone size={16} /> {t('Add to phone', 'Dodaj do telefonu')}
          </button>
        </>
      )}
      {stage === 2 && !finished && (
        <>
          <div className="bw-geo">
            <label htmlFor="bw-distance">
              {t('Distance to café', 'Odległość od kawiarni')} <b>{distance} m</b>
            </label>
            <div className="bw-street" aria-hidden="true">
              <div className="bw-zone">
                <Coffee size={18} />
              </div>
              <i style={{ left: `${76 - distance * 0.33}%` }} />
              <span>R = 50 m</span>
            </div>
            <input
              id="bw-distance"
              type="range"
              dir="rtl"
              min="0"
              max="200"
              step="5"
              value={distance}
              onChange={(e) => approach(+e.target.value)}
            />
          </div>
          <div role="status">
            {inside ? (
              <div className="bw-notice">
                <Bell size={16} />
                {t(
                  'Nearby · Coffee Club is 50 m away or closer. Scan your card!',
                  'W pobliżu · Coffee Club w zasięgu 50 m. Zeskanuj kartę!',
                )}
              </div>
            ) : (
              <p>
                {t(
                  'Move inside the 50 m geofence to trigger a location notification.',
                  'Wejdź w strefę 50 m, by wywołać powiadomienie lokalizacyjne.',
                )}
              </p>
            )}
          </div>
          {inside ? (
            <>
              <button className="primary" onClick={() => scan(count + 1)}>
                <ScanLine size={16} /> {t('Scan card', 'Skanuj kartę')} · {current}/{goal}
              </button>
              {count > 0 && count < target - 1 && (
                <button onClick={() => scan(target)}>
                  {t('Simulate remaining visits', 'Symuluj pozostałe wizyty')}
                </button>
              )}
            </>
          ) : (
            <button className="primary" onClick={() => approach(25)}>
              {t('Approach café', 'Podejdź do kawiarni')}
            </button>
          )}
        </>
      )}
      {finished && (
        <div className="bw-notice" role="status">
          <Gift size={18} />
          {t('Reward unlocked', 'Zdobyta nagroda')} · {rewards[reward]}
        </div>
      )}
      {stage > 0 && (
        <button
          onClick={() => {
            setStage(0)
            setCount(0)
            setDistance(200)
            select(kind)
          }}
        >
          {t('Edit program', 'Edytuj program')}
        </button>
      )}
      <a className="bw-external" href="https://cardevo.pl" target="_blank" rel="noopener noreferrer">
        cardevo.pl
      </a>
    </div>
  )
}

type RecordState = { status: number; units: number }
function CRM({ pl, signal, complete }: MissionProps) {
  const t = (en: string, pol: string) => (pl ? pol : en)
  const modules = pl
    ? [
        'Klasyfikacja wiadomości',
        'Tworzenie leadów',
        'Przydział handlowców',
        'Przypomnienia',
        'Kalkulator ofert',
        'Generowanie dokumentów',
        'Szkice e-maili',
      ]
    : [
        'Message classification',
        'Lead creation',
        'Owner assignment',
        'Reminders',
        'Quote calculator',
        'Document generation',
        'Email drafts',
      ]
  const [step, setStep] = useState(0)
  const [leads, setLeads] = useState(inbound)
  const [selected, setSelected] = useState(0)
  const [rows, setRows] = useState<RecordState[]>([3, 1, 2].map((units) => ({ status: 0, units })))
  const labels = pl ? ['Nowy', 'W toku', 'Oferta'] : ['New', 'Active', 'Quoted']
  const services = pl
    ? ['Montaż paneli', 'Montaż ładowarki', 'Magazyn energii']
    : ['Panel installation', 'EV charger', 'Battery storage']
  const messages = pl
    ? [
        'Ile kosztuje montaż trzech paneli?',
        'Poproszę o wycenę jednej ładowarki.',
        'Potrzebuję dwóch magazynów energii.',
      ]
    : ['Can you install three panels?', 'Please quote one EV charger.', 'I need two battery packs.']
  const prices = [900, 2500, 7900]
  const channels = ['Email', 'Chat', 'Web']
  const log = pl
    ? [
        'Trzy wiadomości bez odpowiedzi. Dane są w różnych kanałach. Nikt nie pilnuje terminów, a oferty powstają ręcznie.',
        'Rozpoznano temat każdego zapytania. Połącz trzy źródła w jednym CRM.',
        'Każda wiadomość ma już rekord, ale brakuje opiekunów. Wybierz rekord na tablicy, aby go otworzyć.',
        'Leady trafiły do handlowców. Dodaj termin odpowiedzi, żeby zespół o nich pamiętał.',
        'Każdy handlowiec ma zadanie na jutro. Zastąp ręczne liczenie ofert.',
        'Sprawdź liczbę sztuk w rekordzie. Wygeneruj dokument na podstawie wyliczeń.',
        'Dokumenty są gotowe. Przygotuj odpowiedzi dla każdego zapytania.',
        'Proces działa. Przełączaj rekordy, sprawdź załączniki i podgląd odpowiedzi. Niczego nie wysłano.',
      ]
    : [
        'Three unanswered messages across separate channels. No one owns follow-ups. Quotes are still calculated by hand.',
        'Each request has a topic. Bring the three sources into one CRM.',
        'Each message has a record but no owner. Select a record on the board to inspect it.',
        'Sales reps have their leads. Schedule reminders so no reply is missed.',
        'Each rep has a task due tomorrow. Replace manual quote calculations.',
        'Check the unit count in each record. Generate documents from these figures.',
        'Documents are ready. Draft a reply to each request.',
        'Workflow active. Select records to inspect their attachments and drafts. No emails were sent.',
      ]
  const row = rows[selected]
  const price = prices[selected]
  const money = (n: number) => n.toLocaleString(pl ? 'pl-PL' : 'en-US') + ' PLN'
  const total = money(row.units * price)
  function change(patch: Partial<RecordState>) {
    const updated = { ...row, ...patch }
    setRows(rows.map((item, i) => (i === selected ? updated : item)))
    signal(step, updated.status)
  }
  function activate() {
    const next = step + 1
    setStep(next)
    const status = next === 3 ? 1 : next === 6 ? 2 : 0
    if (status) setRows(rows.map((item) => ({ ...item, status: Math.max(item.status, status) })))
    signal(next, Math.max(row.status, status))
    if (next === 7) complete()
  }
  return (
    <div className="bw-wallet stack">
      <h3>{t('Fix the broken business', 'Uporządkuj proces sprzedaży')}</h3>
      {leads.length > 0 && (
        <details className="transfers">
          <summary>
            {t('From other districts', 'Z innych dzielnic')} · {leads.length}
          </summary>
          {leads.map((entry) => (
            <article key={entry.source}>
              <strong>{entry.source}</strong>
              <p>{entry.facts}</p>
              <label>
                Status
                <select
                  value={entry.status}
                  onChange={(event) => {
                    const n = +event.target.value
                    setLeads(setStatus(entry, n))
                    signal(step, n)
                  }}
                >
                  {labels.map((s, i) => (
                    <option key={s} value={i}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            </article>
          ))}
        </details>
      )}
      <div className="bw-network">
        <svg viewBox="0 0 300 64" aria-hidden="true">
          {[0, 1, 2].map((i) => {
            const chaos = [43, 15, 37, 8, 47, 10, 26, 38, 12]
            return (
              <polyline
                key={i}
                points={Array.from({ length: 9 }, (_, j) => {
                  const y = j === 0 || j === 8 || j <= step ? 12 + i * 20 : chaos[(i * 5 + j) % 9] + i * 3
                  return `${6 + 36 * j},${y}`
                }).join(' ')}
                fill="none"
                stroke={['#cbff4b', '#b6d5f8', '#828d99'][i]}
                strokeWidth="1.25"
              />
            )
          })}
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i}>
              {[0, 1, 2].map((j) => (
                <circle
                  key={j}
                  cx={6 + i * 36}
                  cy={12 + j * 20}
                  r={i <= step || step === 7 ? 3.5 : 2.5}
                  fill={i <= step || step === 7 ? '#ccff36' : '#25313d'}
                />
              ))}
            </g>
          ))}
        </svg>
        <div className="bw-module-row">
          {modules.map((m, i) => (
            <span key={i} title={m} className={i < step ? 'on' : i === step ? 'next' : ''}>
              {i < step ? <Check size={14} /> : `0${i + 1}`}
            </span>
          ))}
        </div>
      </div>
      <p aria-live="polite">{log[step]}</p>
      {step < 7 && (
        <button className="primary" onClick={activate}>
          {t('Enable', 'Włącz')} · {modules[step]}
        </button>
      )}
      {step < 2 ? (
        <div className="bw-inbox">
          {messages.map((m, i) => (
            <div key={i}>
              <span>{channels[i]}</span>
              {step === 0 ? m : services[i]}
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="bw-board">
            <div className="bw-columns">
              {labels.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
            {rows.map((r, i) => (
              <button
                key={i}
                style={{ transform: `translateX(${100 * r.status}%)` }}
                aria-label={`#20${i + 1} · ${labels[r.status]}`}
                aria-pressed={i === selected}
                onClick={() => {
                  setSelected(i)
                  signal(step, r.status)
                }}
              >
                #20{i + 1}
              </button>
            ))}
          </div>
          <div className="bw-record stack">
            <strong>
              #{201 + selected} · {services[selected]}
            </strong>
            <p>
              {channels[selected]} · “{messages[selected]}”
            </p>
            <div className="bw-fields">
              <label>
                {t('Owner', 'Opiekun')}
                <b>{step < 3 ? '—' : `${t('Rep', 'Handlowiec')} ${selected + 1}`}</b>
              </label>
              <label>
                Status
                <select value={row.status} onChange={(e) => change({ status: +e.target.value })}>
                  {labels.map((s, i) => (
                    <option value={i} key={i}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {step >= 4 && (
              <div className="bw-notice">
                <Bell size={15} />
                {t('Follow up tomorrow at', 'Kontakt jutro o')} {10 + selected}:00
              </div>
            )}
            {step >= 5 && (
              <div className="bw-quote">
                <label>
                  {t('Quantity', 'Liczba sztuk')}
                  <select value={row.units} onChange={(e) => change({ units: +e.target.value })}>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
                <output>
                  {row.units} × {money(price)}
                  <strong>{total}</strong>
                </output>
              </div>
            )}
            {step >= 6 && (
              <details className="bw-document">
                <summary>
                  <FileText size={14} /> {t('Quote', 'Oferta')} · BW/{201 + selected}
                </summary>
                <div>
                  DEMO / BW-{201 + selected}
                  <br />
                  {services[selected]}
                  <br />
                  {row.units} × {money(price)} = {total}
                </div>
              </details>
            )}
            {step >= 7 && (
              <div className="bw-draft">
                <span>{t('Email preview', 'Podgląd e-maila')}</span>
                <p>
                  {t(
                    `Hello! Thank you for your inquiry. Our estimate for “${services[selected]}” (${row.units} units) is ${total}. Please see quote BW/${201 + selected} for a breakdown.`,
                    `Dzień dobry! Dziękuję za zapytanie. Szacunkowa wartość pozycji „${services[selected]}” (${row.units} szt.) wynosi ${total}. Szczegóły zawiera oferta BW/${201 + selected}.`,
                  )}
                </p>
              </div>
            )}
          </div>
        </>
      )}
      {step === 7 && (
        <button
          onClick={() => {
            setStep(0)
            setRows([3, 1, 2].map((units) => ({ units, status: 0 })))
            setSelected(0)
            signal(0, 0)
          }}
        >
          {t('Restart simulation', 'Uruchom ponownie')}
        </button>
      )}
      <a
        className="bw-external"
        href="https://bernecki.dev/case-studies/b-crm"
        target="_blank"
        rel="noopener noreferrer"
      >
        B-CRM · {t('Case study', 'Studium przypadku')}
      </a>
    </div>
  )
}
