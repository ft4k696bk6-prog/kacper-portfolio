import { handoff } from './leads'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, CarFront, Check, FileCheck2, Moon, RotateCcw, Sun } from 'lucide-react'
import type { MissionProps } from './types'
import { energyCycle, importQuote, vehicles } from './engineeringModel'
import './Engineering.css'

function format(pl: boolean) {
  const number = new Intl.NumberFormat(pl ? 'pl-PL' : 'en-GB')
  return {
    t: (en: string, pol: string) => (pl ? pol : en),
    money: (n: number) => number.format(n) + (pl ? ' zł' : ' PLN'),
    energy: (n: number) => number.format(n) + ' kWh',
  }
}

function Ledger({ entries }: { entries: [string, string][] }) {
  return (
    <dl className="eng-ledger">
      {entries.map(([key, value]) => (
        <div key={key}>
          <dt>{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Route({ pl, stage }: { pl: boolean; stage: number }) {
  const { t } = format(pl)
  return (
    <figure className={'eng-route' + (stage === 3 ? ' eng-moving' : '')}>
      <svg viewBox="0 0 320 107" role="img" aria-label="Detroit → Newark → Bremerhaven → Rzeszów">
        <defs>
          <pattern id="eng-ocean" patternUnits="userSpaceOnUse" width="9" height="9">
            <circle cx="4.5" cy="4.5" r=".7" fill="#ffffff38" />
          </pattern>
        </defs>
        <rect width="320" height="107" fill="url(#eng-ocean)" />
        <g fill="#28323b" stroke="#394852" strokeWidth=".8">
          <path d="M-1 -1 H65 L60 11 67 23 73 19 75 13 91 18 98 27 81 29 73 36 83 35 71 42 70 53 61 57 59 68 47 76 41 86 43 102 31 90 18 92 8 103 -1 94Z" />
          <path d="M106 -1 H199 L181 9 166 10 151 20 138 19 132 28 120 19Z M168 26 L174 23 183 27 178 31 166 29Z" />
          <path d="M321 -1 H256 L226 25 223 35 232 37 248 18 244 29 248 36 231 43 226 41 216 50 204 55 215 58 211 69 196 70 193 82 206 83 223 65 235 67 249 83 256 79 242 64 262 73 272 91 283 82 280 72 298 67 303 73 321 75Z" />
          <path d="M201 32 L193 39 199 44 194 51 208 48 202 40Z M185 40 L191 38 187 47 182 46Z M190 99 L211 91 250 95 256 108 H180Z" />
        </g>
        <path
          d="M32 54 L66 56 Q154 -11 234 49 L286 58"
          fill="none"
          stroke="#ccff36"
          strokeWidth="1.5"
          strokeDasharray="3 4"
        />
        {[
          [32, 54],
          [66, 56],
          [234, 49],
          [286, 58],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r={3.3} fill="#11161a" stroke="var(--lime)" strokeWidth="1.5" />
        ))}
        <g fill="#fff" fontFamily="IBM Plex Mono, monospace" fontSize="10">
          <text x="8" y="35">
            DETROIT
          </text>
          <text x="47" y="78">
            NEWARK
          </text>
          <text x="200" y="28">
            BREMERHAVEN
          </text>
          <text x="259" y="82">
            RZESZÓW
          </text>
        </g>
        <g className="eng-car">
          <circle r="13" fill="var(--lime)" />
          <CarFront x="-8" y="-8" width="16" height="16" color="#0b0e11" />
        </g>
      </svg>
      <figcaption>
        {stage === 3
          ? t('Auction → Port → Customs → Delivery', 'Aukcja → Port → Odprawa → Dostawa')
          : t('Import corridor · USA to Poland', 'Trasa importu · USA do Polski')}
      </figcaption>
    </figure>
  )
}

function StarCars({ pl, signal, complete }: MissionProps) {
  const { t, money } = format(pl)
  const top = useRef<HTMLHeadingElement>(null)
  const [stage, setStage] = useState(0)
  const [model, setModel] = useState(0)
  const [price, setPrice] = useState(String(vehicles[0].price))
  const [budget, setBudget] = useState('120000')
  const car = vehicles[model]
  const quote = importQuote(model, Number(price), Number(budget))
  const valid = [price, budget].every((v) => Number.isInteger(Number(v)) && +v > 0 && +v <= 10000000)
  const within = quote.balance >= 0
  function go(step: number) {
    setStage(step)
    signal(step, model)
    if (step === 1) handoff('StarCars', car.name + ' · ' + t('Budget', 'Budżet') + ' ' + money(+budget))
    if (step === 2) handoff('StarCars', car.name + ' · ' + t('Quote', 'Oferta') + ' ' + money(quote.total))
    if (step === 3) {
      top.current?.scrollIntoView({ block: 'start' })
      complete()
    }
  }
  return (
    <section className="eng stack">
      <h3 ref={top}>{t('Import a car', 'Sprowadź samochód')}</h3>
      <Route stage={stage} pl={pl} />
      {stage === 0 ? (
        <>
          <label>
            {t('Vehicle', 'Samochód')}
            <select
              value={model}
              onChange={(event) => {
                const index = Number(event.target.value)
                setModel(index)
                setPrice(String(vehicles[index].price))
                signal(0, index)
              }}
            >
              {vehicles.map((v, i) => (
                <option key={v.name} value={i}>
                  {v.name} · {v.year}
                </option>
              ))}
            </select>
          </label>
          <div className="eng-pair">
            <label>
              {t('Purchase (PLN)', 'Zakup (zł)')}
              <input
                type="number"
                inputMode="numeric"
                min="1"
                max="10000000"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </label>
            <label>
              {t('Budget (PLN)', 'Budżet (zł)')}
              <input
                type="number"
                inputMode="numeric"
                min="1"
                max="10000000"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              />
            </label>
          </div>
        </>
      ) : (
        <div className="eng-receipt" role="status">
          <span className="eng-code">
            <Check size={14} />
            {
              [
                '',
                t('Form → CRM · Lead saved', 'Formularz → CRM · Zapisano lead'),
                t('CRM → Draft offer', 'CRM → Projekt oferty'),
                t('Import simulated', 'Symulacja importu'),
              ][stage]
            }
          </span>
          <strong>
            {car.name} · {car.year}
          </strong>
          <p>
            {t('Budget', 'Budżet')} {money(+budget)} ·{' '}
            {stage === 1
              ? t('Assigned to an import advisor', 'Przydzielono doradcy ds. importu')
              : t('Delivery to Rzeszów', 'Z dostawą do Rzeszowa')}
          </p>
          {stage === 1 && (
            <details>
              <summary>{t('Inspect simulated API call', 'Zobacz symulację API')}</summary>
              <pre>
                POST /demo/crm/leads{'\n'}
                {JSON.stringify(
                  { vehicle: car.name, year: car.year, budgetPLN: +budget, totalPLN: quote.total },
                  null,
                  2,
                )}
                {'\n'}201 Created
              </pre>
            </details>
          )}
          {stage === 3 && (
            <p>
              <FileCheck2 size={16} />{' '}
              {t('Invoice, title & customs forms ready', 'Faktura, tytuł własności i odprawa gotowe')}
            </p>
          )}
        </div>
      )}
      {valid ? (
        <>
          <Ledger
            entries={[
              [t('Purchase price', 'Cena zakupu'), money(+price)],
              [t('Auction fee · 5%', 'Opłata aukcyjna · 5%'), money(quote.auction)],
              [t('Freight', 'Transport'), money(quote.freight)],
              [t('Taxes & duties · 30%', 'Cło i podatki · 30%'), money(quote.tax)],
              [t('Handling', 'Obsługa'), money(quote.service)],
              [t('Import total', 'Łącznie za import'), money(quote.total)],
            ]}
          />
          <div role="status" className={within ? 'eng-good' : 'eng-warn'}>
            {within ? t('Budget left', 'Zostaje w budżecie') : t('Over budget', 'Brakuje w budżecie')} ·{' '}
            {money(Math.abs(quote.balance))}
          </div>
        </>
      ) : (
        <p role="status">
          {t('Enter whole amounts from 1 to 10,000,000 PLN.', 'Wpisz pełne kwoty od 1 do 10 000 000 zł.')}
        </p>
      )}
      {stage === 0 &&
        valid &&
        !within &&
        (quote.total <= 10000000 ? (
          <button onClick={() => setBudget(String(quote.total))}>
            {t('Match budget to total', 'Dopasuj budżet do kosztu')}
          </button>
        ) : (
          <p>
            {t(
              'Reduce the purchase price to fit the budget limit.',
              'Obniż cenę zakupu, by zmieścić się w limicie budżetu.',
            )}
          </p>
        ))}
      {stage < 3 && (
        <button className="primary" disabled={!valid || !within} onClick={() => go(stage + 1)}>
          {
            [
              t('Send inquiry to CRM', 'Przekaż zapytanie do CRM'),
              t('Generate offer', 'Generuj ofertę'),
              t('Start import', 'Rozpocznij import'),
            ][stage]
          }{' '}
          <ArrowRight size={16} />
        </button>
      )}
      {stage > 0 && (
        <button onClick={() => go(0)}>
          <RotateCcw size={14} /> {t('Edit calculation', 'Zmień parametry')}
        </button>
      )}
      <p className="eng-note">
        {t(
          'Illustrative rates only. Tax applies to purchase, fee and freight. Excludes repairs. No binding quote.',
          'Przykładowe stawki. Podatki od zakupu, opłaty i transportu. Bez napraw. Wycena niewiążąca.',
        )}
      </p>
      <a className="eng-link" href="https://star-cars.us" target="_blank" rel="noopener noreferrer">
        {t('Real project', 'Realizacja')} · star-cars.us
      </a>
    </section>
  )
}

function ReEnergy({ pl, signal, complete }: MissionProps) {
  const { t, money, energy } = format(pl)
  const [night, setNight] = useState(false)
  const [demand, setDemand] = useState(20)
  const [pv, setPv] = useState(6)
  const [capacity, setCapacity] = useState(4)
  const [stage, setStage] = useState(0)
  const [flat, setFlat] = useState(false)
  const cycle = energyCycle(demand, pv, capacity)
  const mounting = flat ? 3000 : 2000
  const flow = night ? cycle.nightFlow : cycle.dayFlow
  useEffect(() => {
    signal(night ? 1 : 0, flow)
  }, [night, flow])
  function adjust() {
    setPv(cycle.targetPv)
    setCapacity(cycle.targetBattery)
  }
  function range(
    name: string,
    value: number,
    set: (n: number) => void,
    min: number,
    max: number,
    unit: string,
  ) {
    return (
      <label className="eng-slider">
        <span>
          {name}
          <span aria-hidden="true">
            {value} {unit}
          </span>
        </span>
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          aria-valuetext={value + ' ' + unit}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
    )
  }
  return (
    <section className="eng stack">
      <h3>{t('Optimize the energy system', 'Zoptymalizuj instalację')}</h3>
      <div className="eng-pair">
        <button aria-pressed={!night} onClick={() => setNight(false)}>
          <Sun size={16} /> {t('Day', 'Dzień')}
        </button>
        <button aria-pressed={night} onClick={() => setNight(true)}>
          <Moon size={16} /> {t('Night', 'Noc')}
        </button>
      </div>
      <div className="eng-energy">
        <div className="eng-code">
          {night ? t('Battery → Home', 'Magazyn → Dom') : t('PV → Home + Battery', 'PV → Dom + Magazyn')}
        </div>
        <Ledger
          entries={
            night
              ? [
                  [t('Night demand', 'Pobór w nocy'), energy(cycle.nightUse)],
                  [t('Battery discharge', 'Z magazynu'), energy(cycle.delivered)],
                  [t('Grid draw', 'Z sieci'), energy(cycle.nightGrid)],
                  [t('Battery at dawn', 'Magazyn o świcie'), energy(cycle.remainder)],
                ]
              : [
                  [t('PV output', 'Produkcja PV'), energy(cycle.generated)],
                  [t('Day demand', 'Pobór w dzień'), energy(cycle.dayUse)],
                  [
                    cycle.dayGrid ? t('Grid draw', 'Z sieci') : t('Grid export', 'Do sieci'),
                    energy(cycle.dayGrid || cycle.excess),
                  ],
                  [t('Stored at dusk', 'Magazyn o zmroku'), energy(cycle.stored)],
                ]
          }
        />
        <div className="eng-coverage" role="status">
          {t('Daily needs covered', 'Pokrycie zużycia dobowego')} <strong>{cycle.coverage}%</strong>
        </div>
        <div className="eng-meter">
          <i style={{ width: cycle.coverage + '%' }} />
        </div>
      </div>
      {stage === 0 ? (
        <>
          <div>
            {range(t('Daily use', 'Zużycie dobowe'), demand, setDemand, 6, 40, 'kWh')}
            {range(t('Solar array', 'Moc instalacji'), pv, setPv, 2, 15, 'kWp')}
            {range(t('Battery', 'Pojemność magazynu'), capacity, setCapacity, 0, 20, 'kWh')}
          </div>
          {cycle.fromGrid > 0 ? (
            <>
              <p>
                {t('Cut daily grid draw from ', 'Zmniejsz dobowy pobór z sieci z ')}
                {energy(cycle.fromGrid)}
                {t(' to zero. Aim for ', ' do zera. Celuj w ')}
                {cycle.targetPv} kWp + {energy(cycle.targetBattery)}.
              </p>
              <button onClick={adjust}>{t('Apply suggested sizing', 'Zastosuj proponowany zestaw')}</button>
            </>
          ) : (
            <div className="eng-good" role="status">
              {t('Target met · no grid draw', 'Cel osiągnięty · bez poboru z sieci')}
            </div>
          )}
          <label>
            {t('Inquiry · roof type', 'Zapytanie · rodzaj dachu')}
            <select value={Number(flat)} onChange={(e) => setFlat(e.target.value === '1')}>
              <option value="0">{t('Pitched roof', 'Dach skośny')}</option>
              <option value="1">{t('Flat roof', 'Dach płaski')}</option>
            </select>
          </label>
          <button
            className="primary"
            onClick={() => {
              handoff(
                'Re-Energy',
                pv + ' kWp · ' + energy(capacity) + ' · ' + energy(demand) + t('/day', '/dobę'),
              )
              setStage(1)
            }}
            disabled={cycle.fromGrid > 0}
          >
            {t('Send inquiry to CRM', 'Przekaż zapytanie do CRM')} <ArrowRight size={16} />
          </button>
        </>
      ) : (
        <>
          <div className="eng-receipt" role="status">
            <span className="eng-code">
              <Check size={14} />
              {stage === 1
                ? t('Form → CRM · Lead saved', 'Formularz → CRM · Zapisano lead')
                : t('CRM → Draft offer', 'CRM → Projekt oferty')}
            </span>
            <strong>
              {pv} kWp + {energy(capacity)} ·{' '}
              {flat ? t('Flat roof', 'Dach płaski') : t('Pitched roof', 'Dach skośny')}
            </strong>
            <p>
              {energy(demand)}{' '}
              {t('per day · assigned to a solar advisor', 'na dobę · przydzielono doradcy OZE')}
            </p>
          </div>
          {stage === 1 ? (
            <button
              className="primary"
              onClick={() => {
                setStage(2)
                complete()
              }}
            >
              {t('Generate offer', 'Generuj ofertę')} <ArrowRight size={16} />
            </button>
          ) : (
            <Ledger
              entries={[
                [t('Solar array', 'Instalacja PV'), money(pv * 3200)],
                [t('Battery', 'Magazyn'), money(capacity * 1500)],
                [t('Mounting', 'Montaż'), money(mounting)],
                [t('Simulated total', 'Wycena demo'), money(pv * 3200 + capacity * 1500 + mounting)],
              ]}
            />
          )}
          <button onClick={() => setStage(0)}>
            <RotateCcw size={14} />
            {t('Edit system', 'Zmień instalację')}
          </button>
        </>
      )}
      <p className="eng-note">
        {t(
          'Model of one day. 3.5 kWh/kWp, 60% daytime use, empty battery at start, no losses. Illustrative pricing.',
          'Model jednej doby. 3,5 kWh/kWp, 60% zużycia w dzień, magazyn początkowo pusty, brak strat. Ceny przykładowe.',
        )}
      </p>
      <a
        className="eng-link"
        href="https://bernecki.dev/realizacje/reenergy-crm"
        target="_blank"
        rel="noopener noreferrer"
      >
        {t('Real project', 'Realizacja')} · Re-Energy CRM
      </a>
    </section>
  )
}

export default function Engineering(props: MissionProps) {
  return props.id === 3 ? <StarCars {...props} /> : <ReEnergy {...props} />
}
