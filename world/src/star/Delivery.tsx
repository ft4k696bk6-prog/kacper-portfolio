import { experiencePath } from '../routes'
import { useState, useRef, useEffect } from 'react'
import {
  BadgeCheck,
  Check,
  ChartNoAxesCombined,
  ChevronRight,
  ClipboardCheck,
  Download,
  FileText,
  FolderOpen,
  Mail,
  MapPin,
  Pencil,
  Ship,
  TriangleAlert,
  Undo2,
} from 'lucide-react'
import type { Doc, Fault, Route } from './schema'
import { total, routes, lots, leads, reduce } from './engine'
import { amount, money, days, quotation, value, words } from './deliveryQuote'
import { downloadQuote } from './deliveryPDF'
import './delivery.css'

import type { Context as Props, Task } from './shared'

function Data({ items }: { items: [string, string][] }) {
  return (
    <dl className="sd-data">
      {items.map(([name, v]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}
function EventLog({ p }: { p: Props }) {
  const { game: g, en } = p,
    t = words(en),
    local = value(en),
    s = g.shipping
  return (
    <>
      <Data
        items={[
          [t('Termin klienta', 'Customer deadline'), days(en)(leads[g.lead].deadline)],
          [t('Czas realizacji', 'Delivery time'), days(en)(s.days)],
          [t('Zmiana kosztów transportu', 'Shipping adjustments'), amount(en)(s.extra)],
          [t('Pominięte naprawy', 'Missed repairs'), money(en)(g.surprise)],
        ]}
      />
      {s.resolved.map((e, i) => (
        <div className="sd-note" key={i}>
          <strong>{local(e.message)}</strong>
          <p>{local(e.alternativeChosen ? e.alternative : e.solution)}</p>
          <code>
            {amount(en)(e.alternativeChosen ? e.altCost : e.cost)} ·{' '}
            {days(en)(e.alternativeChosen ? e.altDays : e.days)}
          </code>
        </div>
      ))}
    </>
  )
}
function schedule(
  p: Props,
  routeId: number,
  select: (id: number) => void,
): Task & { selectedRoute?: number } {
  const { game: g, en, detail, send, close } = p
  const t = words(en),
    local = value(en),
    cash = money(en),
    delta = amount(en),
    duration = days(en)
  const all = routes(g),
    s = g.shipping,
    v = lots[g.lot],
    due = leads[g.lead].deadline
  const route =
    all.find((r) => r.id === s.route) ??
    all.find((r) => r.id === routeId && r.available) ??
    all.find((r) => r.available) ??
    all[0]
  if (s.route < 0) {
    const balance = total(g).remaining
    const selectRoute = (r: Route) => {
      select(r.id)
      close()
    }
    const comparison = () =>
      detail(
        t('Warianty transportu', 'Shipping options'),
        <div className="sd-stack">
          <p>
            {v.port} → {t('Polska', 'Poland')} · {t('termin klienta', 'deadline')} {duration(due)}
          </p>
          {all.map((r) => (
            <button
              key={r.id}
              className="sd-choice"
              disabled={!r.available}
              aria-pressed={r.id === route.id}
              onClick={() => selectRoute(r)}
            >
              <b>
                {local(r.name)} · {r.port}
              </b>
              <span>
                {r.available ? duration(r.days) + ' · ' + delta(r.cost) : t('Brak miejsc', 'Fully booked')}
              </span>
              <span>
                {t('Ryzyko opóźnienia', 'Delay risk')} · {r.risk}%
              </span>
              {r.available && (
                <span>
                  {t('Pozostały budżet', 'Budget left')} · {cash(balance - r.cost)}
                </span>
              )}
            </button>
          ))}
          <p>
            {t(
              'Koszty podano względem kalkulacji. Ryzyko opisuje model gry.',
              'Price changes are relative to the estimate. Risk refers to this simulation.',
            )}
          </p>
        </div>,
      )
    return {
      selectedRoute: route.id,
      title: t('Wybierz trasę', 'Choose a route'),
      hint:
        t('Termin', 'Due') +
        ' ' +
        duration(due) +
        ' · ' +
        t('ryzyko', 'risk') +
        ' ' +
        route.risk +
        '% · ' +
        t('saldo', 'left') +
        ' ' +
        cash(balance - route.cost),
      controls: (
        <div className="sd-stack sd-compact">
          <div className="sd-routes">
            {all.map((r) => (
              <button
                key={r.id}
                aria-pressed={r.id === route.id}
                disabled={!r.available}
                onClick={() => select(r.id)}
              >
                <b>{r.port}</b>
                <span>{r.available ? duration(r.days) : t('Pełny', 'Full')}</span>
                <span>{delta(r.cost)}</span>
              </button>
            ))}
          </div>
          <button onClick={comparison}>
            <ChartNoAxesCombined />
            {t('Porównaj warianty', 'Compare options')}
          </button>
        </div>
      ),
      action: t('Zarezerwuj transport', 'Book shipment'),
      disabled: !route.available,
      run: () => send({ type: 'route', id: route.id }),
    }
  }
  const e = s.event
  if (e) {
    const balance = total(g).remaining
    const choices = [
      { name: e.solution, delay: e.days, alt: false },
      { name: e.alternative, delay: e.altDays, alt: true },
    ].map((o) => ({
      ...o,
      cost: total(reduce(g, { type: 'resolve', alternative: o.alt })).ready - total(g).ready,
    }))
    const decide = () =>
      detail(
        t('Jak reagujesz?', 'How will you respond?'),
        <div className="sd-stack">
          <p>{local(e.message)}</p>
          {choices.map((option) => (
            <button
              className="sd-choice"
              key={String(option.alt)}
              onClick={() => {
                send({ type: 'resolve', alternative: option.alt })
                close()
              }}
            >
              <b>{local(option.name)}</b>
              <span>
                {delta(option.cost)} · +{duration(option.delay)}
              </span>
              <span>
                {t('Termin', 'ETA')} · {duration(s.days + option.delay)} / {duration(due)}
              </span>
              <span>
                {t('Pozostały budżet', 'Budget left')} · {cash(balance - option.cost)}
              </span>
            </button>
          ))}
        </div>,
      )
    return {
      title: t('Transport wstrzymany', 'Shipment on hold'),
      hint: local(e.message),
      controls: (
        <div className="sd-metric">
          <span>
            {t('Termin', 'ETA')} · {duration(s.days)}
          </span>
          <b>
            {t('Budżet', 'Balance')} · {cash(total(g).remaining)}
          </b>
        </div>
      ),
      action: t('Wybierz reakcję', 'Choose a response'),
      run: decide,
    }
  }
  const positions = [
    v.city,
    t('Transport lądowy', 'Inland haulage'),
    v.port,
    t('Załadunek', 'Loading'),
    t('Atlantyk', 'Atlantic Ocean'),
    route.port,
    t('Polska', 'Poland'),
  ]
  const moves = en
    ? [
        'Send the truck',
        'Enter the port',
        'Load the container',
        'Depart for Europe',
        'Unload at port',
        'Dispatch to Poland',
        'Check documents',
      ]
    : [
        'Wyślij lawetę',
        'Wjedź do portu',
        'Załaduj kontener',
        'Wypłyń do Europy',
        'Rozładuj w porcie',
        'Wyślij do Polski',
        'Sprawdź dokumenty',
      ]
  const info = () =>
    detail(
      t('Przebieg transportu', 'Shipment progress'),
      <>
        <h3>
          {v.port} → {route.port}
        </h3>
        <div className="sd-stack">
          {positions.map((stop, i) => (
            <div className="sd-stop" key={i}>
              {i < s.stage ? <Check /> : i === s.stage ? <MapPin /> : <ChevronRight />}
              {stop}
            </div>
          ))}
        </div>
        <EventLog p={p} />
      </>,
    )
  return {
    title: positions[s.stage] || route.port,
    hint:
      duration(s.days) +
      ' / ' +
      duration(due) +
      ' · ' +
      t('Saldo', 'Balance') +
      ' ' +
      cash(total(g).remaining),
    controls: (
      <div className="sd-stack sd-compact">
        <div className="sd-bars" aria-hidden>
          {positions.map((_, i) => (
            <i key={i} className={s.stage >= i ? 'on' : ''} />
          ))}
        </div>
        <button onClick={info}>
          <Ship />
          {t('Trasa i koszty', 'Route and costs')} · {delta(s.extra)}
        </button>
      </div>
    ),
    action: moves[s.stage],
    run: () => send({ type: 'move' }),
  }
}

function documentState(item: Doc, en: boolean) {
  const t = words(en)
  return item.status === 'verified'
    ? t('Zweryfikowano', 'Verified')
    : item.status === 'escalated'
      ? t('Do weryfikacji', 'Escalated')
      : t('Sprawdź', 'Review')
}
function inspect(p: Props, item: Doc) {
  const { detail, send, en, close } = p
  const local = value(en),
    t = words(en)
  const fixes: Record<Fault, string> = {
    vin: t('Uzgodnij numer pojazdu', 'Match the vehicle ID'),
    missing: t('Dołącz brakujący dokument', 'Attach missing document'),
    incomplete: t('Uzupełnij niepełną nazwę', 'Complete truncated name'),
    duplicate: t('Usuń drugie naliczenie', 'Remove double charge'),
    client: t('Uzgodnij dane klienta', 'Match customer details'),
  }
  const commit = (fix: Fault | 'verify' | 'escalate') => {
    send({ type: 'check', id: item.id, fix })
    close()
  }
  const diagnosis = (Object.keys(fixes) as Fault[]).filter(
    (f) => f === item.fault || f === 'duplicate' || f === 'vin' || f === 'missing',
  )
  detail(
    local(item.title),
    <div className="sd-stack sd-review">
      <strong>{local(item.field)}</strong>
      <Data
        items={[
          [t('Na dokumencie', 'Document'), item.actual || '—'],
          [t('W systemie', 'System'), item.expected],
        ]}
      />
      {item.status === 'verified' ? (
        <small>{documentState(item, en)}</small>
      ) : (
        <>
          <button onClick={() => commit('verify')}>
            <BadgeCheck />
            {t('Dane zgodne', 'Details match')}
          </button>
          {diagnosis.map((fix) => (
            <button key={fix} onClick={() => commit(fix)}>
              {fixes[fix]}
            </button>
          ))}
          <button onClick={() => commit('escalate')}>
            <TriangleAlert />
            {t('Przekaż do weryfikacji', 'Escalate for review')}
          </button>
        </>
      )}
      <p>
        {t(
          'Próbka edukacyjna. Zasady kontroli obowiązują w grze.',
          'Illustrative records. Checks apply only to this game.',
        )}
      </p>
    </div>,
  )
}

export default function Documents(p: Props) {
  const { game: g, en } = p
  const local = value(en),
    t = words(en),
    docs = g.docs
  const current = docs.find((d) => d.status === 'pending') ?? docs[docs.length - 1]
  if (!current) return null
  const serial = String(current.id + 1).padStart(2, '0')
  return (
    <div className="sd-vault">
      <div className="sd-base" />
      <div className="sd-sheaves">
        <div className="sd-sleeve" />
        <div className="sd-backleaf" />
        <button
          key={current.id}
          className="sd-leaf"
          onClick={() => inspect(p, current)}
          aria-label={t('Otwórz', 'Open') + ' ' + local(current.title)}
        >
          <span className="sd-topline">
            <img src="/star/brand/logo.svg" alt="StarCars" />
            <span>DEMO · {serial}</span>
          </span>
          <strong>{local(current.title)}</strong>
          <span className="sd-stamp-id">{lots[g.lot].vin}</span>
          <span className="sd-strip" />
          <span className="sd-record">
            <span>{local(current.field)}</span>
            <b>{current.actual || '—'}</b>
          </span>
          <span className="sd-print">
            <span />
            <b>{documentState(current, en)}</b>
          </span>
        </button>
      </div>
      <div className="sd-tabs">
        {docs.map((d, i) => (
          <button
            key={d.id}
            aria-label={local(d.title) + ' · ' + documentState(d, en)}
            aria-pressed={current.id === d.id}
            onClick={() => inspect(p, d)}
          >
            {d.status === 'pending' ? (
              String(i + 1).padStart(2, '0')
            ) : d.status === 'verified' ? (
              <Check />
            ) : (
              <TriangleAlert />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
function paperwork(p: Props): Task {
  const { game: g, en, send, detail } = p
  const local = value(en),
    t = words(en),
    docs = g.docs
  const next = docs.find((d) => d.status === 'pending'),
    count = docs.filter((d) => d.status === 'pending').length
  const flagged = docs.filter((d) => d.status === 'escalated').length
  const index = () =>
    detail(
      t('Teczka importu', 'Import file'),
      <div className="sd-stack">
        {docs.map((d) => (
          <button className="sd-choice" key={d.id} onClick={() => inspect(p, d)}>
            <b>{local(d.title)}</b>
            <span>{documentState(d, en)}</span>
          </button>
        ))}
      </div>,
    )
  return {
    title: next ? local(next.title) : t('Kontrola zakończona', 'Checks complete'),
    hint: next
      ? t('Porównaj dokument z danymi w systemie.', 'Check this record against the system.')
      : flagged
        ? t('Przekazano do weryfikacji', 'Sent for review') + ' · ' + flagged
        : t('Dane we wszystkich dokumentach są zgodne.', 'All documents match.'),
    controls: (
      <button onClick={index}>
        <FolderOpen />
        {t('Sprawdzono', 'Checked')} {docs.length - count} / {docs.length}
      </button>
    ),
    action: next ? t('Porównaj dane', 'Compare data') : t('Przygotuj ofertę', 'Prepare offer'),
    run: () => (next ? inspect(p, next) : send({ type: 'documents' })),
  }
}

function EditOffer({ p }: { p: Props }) {
  const { game: g, en, send, close } = p
  const t = words(en),
    cash = money(en)
  const [inputs, setInputs] = useState({
    fee: String(g.costs.fee),
    repairs: String(g.costs.repairs),
    reserve: String(g.costs.reserve),
  })
  const [scope, setScope] = useState(quotation(g, en).scope)
  const fields = [
    ['fee', t('Prowizja', 'Service fee')],
    ['repairs', t('Naprawy', 'Repairs')],
    ['reserve', t('Rezerwa', 'Reserve')],
  ] as const
  const patch = { fee: +inputs.fee, repairs: +inputs.repairs, reserve: +inputs.reserve }
  const action = { type: 'cost' as const, patch }
  const current = reduce(g, action),
    q = total(current)
  const valid =
    current.last.ok &&
    fields.every(([k]) => inputs[k] !== '' && current.costs[k] === patch[k]) &&
    !!scope.trim()
  return (
    <form
      className="sd-stack"
      onSubmit={(e) => {
        e.preventDefault()
        if (!valid) return
        if (scope.trim() !== quotation(g, en).scope) send({ type: 'scope', value: scope.trim() })
        if (fields.some(([k]) => g.costs[k] !== patch[k])) send(action)
        close()
      }}
    >
      <small>{t('Symulacja · kwoty w zł', 'Simulation · values in PLN')}</small>
      <div className="sd-edit">
        {fields.map(([name, tag]) => (
          <label key={name}>
            {tag}
            <input
              type="number"
              step=".01"
              min={0}
              inputMode="decimal"
              value={inputs[name]}
              required
              onChange={(e) => setInputs({ ...inputs, [name]: e.target.value })}
            />
          </label>
        ))}
      </div>
      <label>
        {t('Zakres usługi', 'Scope')}
        <textarea
          maxLength={140}
          rows={3}
          value={scope}
          onChange={(e) => setScope(e.target.value)}
          required
        />
      </label>
      {valid ? (
        <Data
          items={[
            [t('Razem z przygotowaniem', 'Total incl. prep'), cash(q.ready)],
            [t('Pozostały budżet', 'Budget left'), cash(q.remaining)],
          ]}
        />
      ) : (
        <p role="alert">{t('Sprawdź zakres i kwoty.', 'Check scope and amount limits.')}</p>
      )}
      <button className="cd-primary" disabled={!valid}>
        {t('Zapisz ofertę', 'Save changes')}
      </button>
      <p>{t('Po zmianach oferta wymaga ponownego zatwierdzenia.', 'Any change requires fresh approval.')}</p>
    </form>
  )
}

function Quote({ p }: { p: Props }) {
  const { game: g, en, send, close } = p,
    t = words(en)
  const q = quotation(g, en),
    image = useRef<HTMLImageElement>(null)
  const [error, setError] = useState(false)
  const accept = () => {
    send({ type: 'approve' })
    close()
  }
  return (
    <div className="sd-stack sd-quote">
      <small>{q.status} · Demo</small>
      <h3>{q.title}</h3>
      <div className="sd-figure">
        <img
          ref={image}
          alt={t('Centrum StarCars, wizualizacja gry', 'StarCars center, game illustration')}
          src="/star/showroom.jpg"
        />
        <b>{t('Wizualizacja gry', 'Game illustration')}</b>
      </div>
      <Data
        items={[
          [t('Termin', 'ETA'), q.due],
          q.transport,
          q.allIn,
          [t('Pozostały budżet', 'Budget left'), money(en)(total(g).remaining)],
        ]}
      />
      <div className="cd-pair">
        <button
          onClick={() => {
            try {
              downloadQuote(g, en, image.current)
              setError(false)
            } catch {
              setError(true)
            }
          }}
        >
          <Download size={18} />
          {t('Pobierz PDF', 'Save PDF')}
        </button>
        {!g.approved && (
          <button className="cd-primary" onClick={accept}>
            <Check />
            {t('Zatwierdzam', 'Approve')}
          </button>
        )}
      </div>
      {error && (
        <p role="alert">
          {t(
            'Nie udało się zapisać PDF. Otwórz ofertę w innej przeglądarce.',
            'PDF export failed. Try opening the quote in another browser.',
          )}
        </p>
      )}
      <strong>{q.person}</strong>
      <code>{q.vin}</code>
      <p>{q.spec}</p>
      <p>{q.journey}</p>
      <p>{q.scope}</p>
      <h4>{t('Zestawienie kosztów', 'Cost breakdown')}</h4>
      <Data items={[...q.costRows, q.transport, ...q.readiness, q.allIn]} />
      <p>{q.rates}</p>
      <p>{q.risks}</p>
      <p>{q.disclaimer}</p>
    </div>
  )
}

export function previewOffer(p: Props) {
  p.detail(words(p.en)('Oferta dla klienta', 'Customer offer'), <Quote p={p} />)
}
function handover(p: Props): Task {
  const { game: g, en, detail, send } = p
  const q = quotation(g, en),
    t = words(en),
    sum = total(g)
  const edit = () => detail(t('Edytuj ofertę', 'Edit offer'), <EditOffer p={p} />)
  const mail = () =>
    detail(
      t('Szkic wiadomości', 'Draft message'),
      <>
        <small>{q.person}</small>
        <h3>{q.title}</h3>
        <p>{q.message}</p>
        <p>
          {t(
            'Symulacja lokalna. Wiadomość pozostaje w grze.',
            'Local simulation. This draft stays in the game.',
          )}
        </p>
        <button onClick={() => previewOffer(p)}>
          <FileText />
          {t('Otwórz ofertę', 'View offer')}
        </button>
      </>,
    )
  return {
    title: g.approved ? t('Oferta zatwierdzona', 'Offer approved') : t('Sprawdź ofertę', 'Review the offer'),
    hint: q.allIn[1] + ' · ' + q.due + (sum.remaining < 0 ? ' · ' + t('ponad budżet', 'over budget') : ''),
    controls: (
      <div className="sd-stack sd-compact">
        <div className="sd-flow" aria-label="CRM">
          {[
            'CRM',
            t('Koszty', 'Costs'),
            t('Oferta', 'Offer'),
            t('Zgoda', 'Approval'),
            t('Szkic', 'Draft'),
          ].map((x, i) => (
            <span key={x} className={i < 3 || g.approved ? 'done' : ''}>
              {x}
            </span>
          ))}
        </div>
        <div className="cd-pair">
          <button onClick={edit}>
            <Pencil />
            {t('Edytuj', 'Edit')}
          </button>
          {g.approved ? (
            <button onClick={mail}>
              <Mail />
              {t('Wiadomość', 'Message')}
            </button>
          ) : (
            <button onClick={() => previewOffer(p)}>
              <Download />
              {t('Oferta PDF', 'PDF preview')}
            </button>
          )}
        </div>
      </div>
    ),
    action: g.approved
      ? t('Przekaż samochód', 'Deliver the car')
      : t('Przejrzyj i zatwierdź', 'Review and approve'),
    run: () => (g.approved ? send({ type: 'deliver' }) : previewOffer(p)),
  }
}

export function resultSheet(p: Props) {
  const { game: g, en, detail, reset, go } = p
  const local = value(en),
    t = words(en),
    cash = money(en)
  const totalNow = total(g),
    q = quotation(g, en),
    lead = leads[g.lead],
    lot = lots[g.lot],
    plan = g.plan ?? totalNow
  const docs = g.docs.filter((d) => d.status === 'verified').length
  const repairs = lot.damage.filter((d) => g.parts[d.part] && g.parts[d.part] !== 'skip')
  const selected = routes(g).find((r) => r.id === g.shipping.route)
  detail(
    'Deliver the Dream',
    <div className="sd-stack sd-summary">
      <small>{t('Wynik symulacji · dostarczono', 'Simulation results · delivered')}</small>
      <h3>{q.title}</h3>
      <p>
        {q.journey} · {q.due}
      </p>
      <Data
        items={[
          [t('Budżet początkowy', 'Original budget'), cash(lead.budget)],
          ...(g.budget === lead.budget
            ? []
            : [[t('Ustalony limit', 'Adjusted limit'), cash(g.budget)] as [string, string]]),
          [t('Plan przed licytacją', 'Pre-auction plan'), cash(plan.ready)],
          q.transport,
          q.allIn,
          [t('Różnica względem planu', 'Change from plan'), amount(en)(totalNow.ready - plan.ready)],
          [t('Pozostały budżet', 'Budget left'), cash(totalNow.remaining)],
          [t('Zweryfikowane dokumenty', 'Verified documents'), docs + ' / ' + g.docs.length],
          [t('Wariant transportu', 'Route'), selected ? local(selected.name) : '—'],
        ]}
      />
      <p>{q.risks}</p>
      <button onClick={() => previewOffer(p)}>
        <Download />
        {t('Oferta i PDF', 'Offer and PDF')}
      </button>
      <details>
        <summary>{t('Decyzje i problemy', 'Decisions and incidents')}</summary>
        <div className="sd-stack">
          <p>
            {t('Wybór', 'Vehicle')} · {lot.city} · {g.auction.bid} {lot.currency}
          </p>
          <p>
            {t('Kraj zakupu', 'Origin')} · {lot.country} / {lead.country}
          </p>
          <p>
            {t('Życzenie klienta', 'Customer preference')} · {local(lead.preference)}
          </p>
          <p>
            {t('Wyposażenie', 'Equipment')} · {lot.equipment.join(' · ')}
          </p>
          <p>
            {t('Inspekcja', 'Inspection')} · {repairs.length} / {lot.damage.length}
          </p>
          {lot.damage.map((d) => (
            <div key={d.part}>
              {local(d.label)} ·{' '}
              {g.parts[d.part] === 'repair'
                ? t('naprawa', 'repair')
                : g.parts[d.part] === 'replace'
                  ? t('wymiana', 'replacement')
                  : t('pominięto', 'skipped')}
            </div>
          ))}
          <EventLog p={p} />
          {g.docs.map((d) => (
            <div key={d.id}>
              {local(d.title)} · {documentState(d, en)}
            </div>
          ))}
        </div>
      </details>
      <p>
        {t(
          'W symulacji połączono zapytanie z kartą CRM, przeliczono ofertę i sprawdzono dokumenty. Człowiek zatwierdził kalkulację i przygotowany tekst pozostał szkicem.',
          'The simulation linked the enquiry to CRM, recalculated the offer and checked documents. A human approved the quote. The message stayed a draft.',
        )}
      </p>
      <p>
        {t(
          'W projekcie StarCars znajdziesz React i TypeScript w witrynie oraz Next.js i Neon Postgres w CRM. Poznaj zweryfikowane elementy w Developer Vision.',
          'StarCars uses React and TypeScript on its website and Next.js and Neon Postgres for CRM. Explore the verified components in Developer Vision.',
        )}
      </p>
      <div className="sd-stack">
        <a className="cd-primary" href="https://star-cars.us/" target="_blank" rel="noreferrer">
          {t('Zobacz StarCars', 'Visit StarCars')}
        </a>
        <a
          className="cd-out"
          href="https://bernecki.dev/case-studies/starcars"
          target="_blank"
          rel="noreferrer"
        >
          Case study
        </a>
        <button onClick={() => go('dev')}>Developer Vision</button>
        <button onClick={() => go('crm')}>Recover the Lost Lead</button>
        <button onClick={() => go('lab')}>Debug the Import</button>
        <button onClick={reset}>
          <Undo2 />
          {t('Zagraj ponownie', 'Play again')}
        </button>
        <div className="cd-pair">
          <a href="/b-crm/">B-CRM</a>
          <a href="/cardevo/">Cardevo</a>
        </div>
        <a className="cd-out" href={experiencePath}>
          Bernecki World
        </a>
      </div>
    </div>,
  )
}

function finale(p: Props): Task {
  const { game: g, en, go } = p,
    q = quotation(g, en),
    t = words(en)
  return {
    title: t('Auto dostarczone', 'Vehicle delivered'),
    hint: q.title + ' · ' + q.allIn[1],
    controls: (
      <div className="cd-pair">
        <button onClick={() => go('crm')}>
          <Mail />
          {t('Odzyskaj lead', 'Recover lead')}
        </button>
        <button onClick={() => go('lab')}>
          <ClipboardCheck />
          {t('Debuguj', 'Debug')}
        </button>
      </div>
    ),
    action: t('Zobacz podsumowanie', 'View summary'),
    run: () => resultSheet(p),
  }
}
export function useDelivery(p: Props): Task & { selectedRoute?: number } {
  const [routeId, select] = useState(0)
  useEffect(() => {
    if (p.game.mission < 6) select(0)
  }, [p.game.mission])
  switch (p.game.mission) {
    case 6:
      return schedule(p, routeId, select)
    case 7:
      return paperwork(p)
    case 8:
      return handover(p)
    case 9:
      return finale(p)
    default:
      return { title: '', hint: '', action: '', run: () => {}, controls: null }
  }
}
