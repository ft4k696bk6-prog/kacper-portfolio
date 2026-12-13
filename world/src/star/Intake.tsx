import { useState } from 'react'
import {
  Camera,
  ChartNoAxesColumn,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Globe,
  Mail,
  MessageCircle,
  Phone,
  Reply,
  ScanLine,
  SlidersHorizontal,
  UserRoundCheck,
} from 'lucide-react'
import type { Context, Task } from './shared'
import { local, num, tr, zl, zones } from './shared'
import { parts, lots, leads, defaults, damageFor, repairs, total } from './engine'
import type { Game, Lead, Lot, Part, Treatment } from './schema'
import './intake.css'

const channels = [Globe, Mail, MessageCircle, Camera, Phone]
const source = (lead: Lead, en: boolean) => (lead.id === 4 && en ? 'Phone' : lead.channel)
const country = (name: string, en: boolean) => (name === 'Canada' && !en ? 'Kanada' : name)
const days = (n: number, en: boolean) => n + (en ? ' days' : ' dni')
const brief = (lead: Lead, en: boolean) =>
  [lead.make + ' ' + lead.model, country(lead.country, en), zl(lead.budget), days(lead.deadline, en)].join(
    ' · ',
  )

export function Inbox({ game: g, en, send }: Context) {
  const t = local(en),
    v = tr(en)
  const l = leads[g.lead]
  const ask = g.analyzed && !g.clarified
  const returning = g.clarified && l.missing.length > 0
  const text = !g.analyzed ? v(l.text) : ask ? v(l.reply) : brief(l, en)
  const caption = ask
    ? t('Szkic odpowiedzi', 'Suggested reply')
    : g.clarified
      ? t('Profil klienta', 'Customer brief')
      : t('Zapytanie', 'Enquiry')
  const Icon = ask ? Reply : g.clarified ? UserRoundCheck : channels[g.lead]
  return (
    <section className="si-inbox" aria-label={t('Skrzynka zapytań · symulacja', 'Enquiries · simulation')}>
      <div className="si-packet">
        <div className="si-stack">
          <div className="si-ghost" aria-hidden />
          <div className="si-ghost" aria-hidden />
          <div className="si-letter" key={g.lead + '-' + caption} aria-live="polite">
            <div className="si-address">
              <div className="si-icon">
                <Icon />
              </div>
              <div>
                <small>
                  {source(l, en)} · {caption}
                </small>
                <strong>
                  {ask ? t('Do ', 'To ') : ''}
                  {l.name}
                </strong>
              </div>
              <span>0{g.lead + 1} / 05</span>
            </div>
            <div className="si-message">
              <p>{text}</p>
              {g.clarified && (
                <span>
                  {v(l.preference)} · {v(l.damage)}
                </span>
              )}
            </div>
            <div className="si-status">
              {g.clarified ? <Check /> : <i />}
              {returning
                ? t('Uzupełniono dane', 'Details confirmed')
                : g.clarified
                  ? t('Dane kompletne', 'Details complete')
                  : ask
                    ? t('Symulacja rozmowy', 'Simulated conversation')
                    : t('Nowa wiadomość', 'New message')}
            </div>
          </div>
        </div>
        <div className="si-channels" role="group" aria-label={t('Kanały', 'Channels')}>
          {leads.map((lead, i) => {
            const Channel = channels[i]
            return (
              <button
                key={i}
                title={source(lead, en) + ' · ' + lead.name}
                aria-label={source(lead, en) + ' · ' + lead.name}
                aria-pressed={i === g.lead}
                onClick={() => send({ type: 'lead', id: i })}
              >
                <Channel />
                <span>{source(lead, en)}</span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function enquiry(p: Context): Task {
  const { game: g, en, send, detail } = p,
    t = local(en),
    v = tr(en),
    l = leads[g.lead]
  const known = (field: string, value: string) =>
    !g.clarified && l.missing.some((f) => f.pl === field) ? t('Brak', 'Missing') : value
  const data = [
    ['Model', 'Model', l.make + ' ' + l.model],
    ['Kraj', 'Country', country(l.country, en)],
    ['Budżet', 'Budget', zl(l.budget)],
    ['Wyposażenie', 'Equipment', v(l.preference)],
    ['Dopuszczalne szkody', 'Acceptable damage', v(l.damage)],
    ['Termin', 'Deadline', days(l.deadline, en)],
    ['Priorytet', 'Priority', v(l.notes)],
  ]
  const profile = () =>
    detail(
      l.name + ' · ' + source(l, en),
      <>
        <p>{v(l.text)}</p>
        <dl className="si-profile">
          {data.map(([pl, eng, value]) => (
            <div key={pl}>
              <dt>{t(pl, eng)}</dt>
              <dd>{known(pl, value)}</dd>
            </div>
          ))}
        </dl>
        <small>{t('Szkic odpowiedzi · symulacja', 'Suggested reply · simulation')}</small>
        <p>{v(l.reply)}</p>
      </>,
    )
  const save = () => send({ type: 'crm' })
  if (!g.analyzed)
    return {
      title: t('Nowe zapytanie', 'New enquiry'),
      hint: t('Sprawdź, czego szuka klient.', 'Find out what the customer needs.'),
      action: t('Przeanalizuj zapytanie', 'Analyze enquiry'),
      run: () => send({ type: 'analyze' }),
    }
  return {
    title: g.clarified ? t('Wymagania kompletne', 'Brief complete') : t('Uzupełnij dane', 'Fill in the gaps'),
    hint: g.clarified
      ? t('Zapisz kontakt i porównaj auta.', 'Save the lead to compare vehicles.')
      : t('Braki · ', 'Missing · ') + l.missing.map(v).join(', '),
    controls: (
      <div className="cd-pair si-row">
        <button onClick={profile}>
          <ClipboardList />
          {t('Profil i odpowiedź', 'Brief & reply')}
        </button>
        {!g.clarified && <button onClick={save}>{t('Zapisz w CRM', 'Save to CRM')}</button>}
      </div>
    ),
    action: g.clarified ? t('Zapisz w CRM', 'Save to CRM') : t('Dopytaj klienta', 'Ask customer'),
    run: g.clarified ? save : () => send({ type: 'clarify' }),
  }
}

type Criteria = Partial<
  Record<
    'make' | 'model' | 'year' | 'km' | 'price' | 'location' | 'fuel' | 'equipment' | 'damage' | 'docs',
    string
  >
>
type Criterion = keyof Criteria
const purchase = (car: Lot) => Math.round(car.price * defaults(car.id).fx)
const convert = (car: Lot, k: Criterion): string[] => {
  switch (k) {
    case 'make':
      return [car.make]
    case 'model':
      return [car.model]
    case 'year':
      return [String(car.year)]
    case 'location':
      return [car.city]
    case 'fuel':
      return [car.fuel.pl]
    case 'equipment':
      return car.equipment
    case 'damage':
      return car.damage.map((d) => d.part)
    case 'docs':
      return [car.title.pl]
    case 'km':
      return [String(car.km)]
    case 'price':
      return [String(purchase(car))]
  }
}
function filterLots(filter: Criteria) {
  return lots.filter((car) =>
    (Object.keys(filter) as Criterion[]).every((k) => {
      const value = filter[k]
      if (!value) return true
      if (k === 'price') return purchase(car) <= Number(value)
      if (k === 'km') return car.km <= Number(value)
      return convert(car, k).includes(value)
    }),
  )
}

function Filters({
  en,
  initial,
  apply,
}: {
  en: boolean
  initial: Criteria
  apply: (filter: Criteria) => void
}) {
  const [filter, set] = useState(initial)
  const t = local(en),
    v = tr(en),
    count = filterLots(filter).length
  const fields: Record<Criterion, string> = {
    make: t('Marka', 'Make'),
    model: 'Model',
    year: t('Rocznik', 'Year'),
    location: t('Lokalizacja', 'Location'),
    km: t('Do · km', 'Max · km'),
    price: t('Cena do · zł', 'Price cap · PLN'),
    fuel: t('Paliwo', 'Fuel'),
    equipment: t('Wyposażenie', 'Equipment'),
    damage: t('Miejsce szkody', 'Damage area'),
    docs: t('Dokumenty', 'Documents'),
  }
  const label = (k: Criterion, value: string) => {
    const car = lots.find((lot) => convert(lot, k).includes(value))!
    if (k === 'damage') return zones(en)[value as Part]
    if (k === 'docs') return v(car.title)
    if (k === 'fuel') return v(car.fuel)
    if (k === 'location') return car.city + ' · ' + country(car.country, en)
    return value
  }
  return (
    <form
      className="si-filters"
      onSubmit={(e) => {
        e.preventDefault()
        if (count) apply(filter)
      }}
    >
      {(Object.keys(fields) as Criterion[]).map((k) => {
        const update = (value: string) => set({ ...filter, [k]: value })
        return (
          <label key={k}>
            {fields[k]}
            {k === 'km' || k === 'price' ? (
              <input
                type="number"
                inputMode="numeric"
                min={0}
                placeholder={t('Bez limitu', 'No limit')}
                value={filter[k] ?? ''}
                onChange={(e) => update(e.target.value)}
              />
            ) : (
              <select value={filter[k] ?? ''} onChange={(e) => update(e.target.value)}>
                <option value="">{t('Dowolne', 'Any')}</option>
                {[...new Set(lots.flatMap((car) => convert(car, k)))].map((value) => (
                  <option key={value} value={value}>
                    {label(k, value)}
                  </option>
                ))}
              </select>
            )}
          </label>
        )
      })}
      <p>
        {t('Cena zakupu przed opłatami. Kursy symulacji', 'Purchase price before fees. Simulated FX')} · USD{' '}
        {defaults(0).fx} zł · CAD {defaults(2).fx} zł
      </p>
      <div className="cd-pair">
        <button type="button" onClick={() => set({})}>
          {t('Wyczyść', 'Clear')}
        </button>
        <button disabled={!count} className="cd-primary">
          {count ? t('Pokaż auta', 'Show lots') + ' · ' + count : t('Brak wyników', 'No matches')}
        </button>
      </div>
    </form>
  )
}

function estimate(g: Game, car: Lot) {
  // Use the same price basis for every lot, including after navigating back from the calculator.
  const snapshot = { ...g, lot: car.id, parts: {}, costs: defaults(car.id) }
  snapshot.costs.repairs = repairs(snapshot, true)
  return total(snapshot)
}
const price = (car: Lot) => num(car.price) + ' ' + car.currency
function compare(p: Context, options: Lot[]) {
  const { game: g, en, send, detail, close } = p
  const t = local(en),
    v = tr(en),
    l = leads[g.lead]
  detail(
    t('Porównaj auta', 'Compare lots'),
    <>
      <div className="si-client">
        <b>
          {l.name} · {brief(l, en)}
        </b>
        <p>
          {v(l.preference)} · {v(l.damage)} · {v(l.notes)}
        </p>
      </div>
      {options.map((car) => {
        const quote = estimate(g, car)
        return (
          <button
            key={car.id}
            className="si-candidate"
            aria-pressed={g.lot === car.id}
            onClick={() => {
              send({ type: 'select', id: car.id })
              close()
            }}
          >
            <div>
              <strong>
                {car.city} · {car.year}
              </strong>
              <b>{price(car)}</b>
            </div>
            <span>
              {car.make} {car.model} · {v(car.fuel)} · {num(car.km)} km
            </span>
            <span>{car.equipment.join(' · ')}</span>
            <span>
              {t('Dokumenty', 'Documents')} · {v(car.title)} · {t('Port', 'Port')} {car.port}
            </span>
            <span>{v(car.description)}</span>
            <div>
              <b>{zl(quote.ready)}</b>
              <span>
                {t('Ryzyko', 'Risk')} {quote.risk}/100
              </span>
            </div>
          </button>
        )
      })}
      <p>
        {t(
          'Szacunek w grze obejmuje domyślne opłaty, rezerwę i pełną naprawę szkód. Wybór innego auta zaczyna nową wycenę.',
          'Game estimate includes default fees, contingency and full damage repair. Selecting a different lot starts a new estimate.',
        )}
      </p>
    </>,
  )
}

function Switch({
  en,
  prev,
  next,
  children,
  locked,
}: {
  en: boolean
  prev: () => void
  next: () => void
  children: React.ReactNode
  locked?: boolean
}) {
  return (
    <div className="si-switch">
      <button aria-label={en ? 'Previous' : 'Poprzedni'} onClick={prev} disabled={locked}>
        <ChevronLeft />
      </button>
      {children}
      <button aria-label={en ? 'Next' : 'Następny'} onClick={next} disabled={locked}>
        <ChevronRight />
      </button>
    </div>
  )
}

function choose(
  p: Context,
  criteria: Criteria,
  set: (c: Criteria) => void,
  focus: (part: Part) => void,
): Task {
  const { game: g, en, detail, send, close } = p
  const t = local(en),
    v = tr(en),
    car = lots[g.lot],
    subset = filterLots(criteria)
  const filtered = subset.some((lot) => lot.id === car.id)
  const options = filtered ? subset : lots
  const current = options.indexOf(car)
  const step = (delta: number) =>
    send({ type: 'select', id: options[(current + delta + options.length) % options.length].id })
  const filter = () =>
    detail(
      t('Filtry aukcji', 'Auction filters'),
      <Filters
        en={en}
        initial={filtered ? criteria : {}}
        apply={(c) => {
          const cars = filterLots(c)
          if (!cars.includes(car)) send({ type: 'select', id: cars[0].id })
          set(c)
          close()
        }}
      />,
    )
  return {
    title: car.make + ' ' + car.model + ' · ' + car.year,
    hint: num(car.km) + ' km · ' + v(car.fuel) + ' · ' + country(car.country, en),
    controls: (
      <div className="si-controls">
        <Switch en={en} prev={() => step(-1)} next={() => step(1)} locked={options.length < 2}>
          <button className="si-center" onClick={() => compare(p, options)}>
            <span>
              {current + 1}/{options.length} · {car.city}
            </span>
            <b>{price(car)}</b>
          </button>
        </Switch>
        <div className="cd-pair si-row">
          <button onClick={filter}>
            <SlidersHorizontal />
            {t('Filtry', 'Filters')}
            {options.length !== lots.length ? ' · ' + options.length : ''}
          </button>
          <button onClick={() => compare(p, options)}>
            <ChartNoAxesColumn />
            {options.length > 1 ? t('Porównaj', 'Compare') : t('Szczegóły', 'Details')}
          </button>
        </div>
      </div>
    ),
    action: t('Rozpocznij inspekcję', 'Inspect vehicle'),
    run: () => {
      send({ type: 'inspect' })
      focus(car.damage.find((d) => !g.parts[d.part])?.part ?? car.damage[0].part)
    },
  }
}

function inspect(p: Context, part: Part, focus: (part: Part) => void): Task {
  const { game: g, en, detail, close, send } = p
  const t = local(en),
    v = tr(en),
    car = lots[g.lot],
    names = zones(en)
  const d = damageFor(car, part),
    current = parts.indexOf(part)
  const assigned = g.parts[part],
    pending = car.damage.find((zone) => !g.parts[zone.part])
  const step = (delta: number) => focus(parts[(current + delta + parts.length) % parts.length])
  const labels: Record<Treatment, string> = {
    skip: t('Pomiń', 'Skip'),
    repair: t('Napraw', 'Repair'),
    replace: t('Wymień', 'Replace'),
  }
  const choose = (choice: Treatment) => send({ type: 'mark', part, choice })
  const report = () =>
    detail(
      t('Raport inspekcji', 'Inspection report'),
      <>
        <p>
          {t(
            'Symulacja szkód. Pominięte koszty mogą wrócić po zakupie.',
            'Simulated damage. Skipped costs may resurface after purchase.',
          )}
        </p>
        <div className="cd-list si-report">
          {parts.map((key) => {
            const item = damageFor(car, key),
              choice = g.parts[key]
            return (
              <button
                key={key}
                aria-pressed={part === key}
                onClick={() => {
                  focus(key)
                  close()
                }}
              >
                <span>
                  <b>{names[key]}</b>
                  {item.required !== 'skip' && <span>{v(item.label)}</span>}
                </span>
                <span>
                  {choice ? labels[choice] : t('Brak decyzji', 'Undecided')}
                  {choice && choice !== 'skip' && <span>{zl(item[choice])}</span>}
                </span>
              </button>
            )
          })}
        </div>
        <p>
          {t('Plan napraw', 'Repair plan')} · {zl(repairs(g))}
        </p>
        <button
          className="cd-primary"
          disabled={!Object.keys(g.parts).length}
          onClick={() => {
            send({ type: 'calculate' })
            close()
          }}
        >
          {t('Wyceń obecny plan', 'Price current plan')}
        </button>
      </>,
    )
  const recommend = !assigned && d.required !== 'skip' ? d.required : null
  return {
    title: names[part] + ' · ' + zl(repairs(g)),
    hint: d.required === 'skip' ? t('Brak widocznych szkód', 'No visible damage') : v(d.label),
    controls: (
      <div className="si-controls">
        <Switch en={en} prev={() => step(-1)} next={() => step(1)}>
          <button className="si-center" onClick={report}>
            <ScanLine />
            {t('Raport', 'Report')} · {Object.keys(g.parts).length}/{parts.length}
          </button>
        </Switch>
        <div className="si-repairs">
          {(Object.keys(labels) as Treatment[]).map((choice) => (
            <button key={choice} aria-pressed={assigned === choice} onClick={() => choose(choice)}>
              <span>{labels[choice]}</span>
              <b>{choice === 'skip' ? '0 zł' : zl(d[choice])}</b>
            </button>
          ))}
        </div>
      </div>
    ),
    action: recommend
      ? labels[recommend] + ' · ' + zl(d[recommend])
      : pending
        ? t('Następna szkoda', 'Next damage')
        : t('Oblicz koszt importu', 'Calculate import cost'),
    run: () => (recommend ? choose(recommend) : pending ? focus(pending.part) : send({ type: 'calculate' })),
  }
}

export function useIntake(p: Context, part: Part, focus: (part: Part) => void): Task {
  const [search, update] = useState<{ lead: number; criteria: Criteria }>({ lead: -1, criteria: {} })
  if (p.game.mission === 1) return enquiry(p)
  if (p.game.mission === 2)
    return choose(
      p,
      search.lead === p.game.lead ? search.criteria : {},
      (criteria) => update({ lead: p.game.lead, criteria }),
      focus,
    )
  return inspect(p, part, focus)
}
