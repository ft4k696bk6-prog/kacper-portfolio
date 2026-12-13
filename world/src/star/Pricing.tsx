import { useState } from 'react'
import { History, SlidersHorizontal, Scale, Undo2 } from 'lucide-react'
import { lots, total, leads, type Costs, type Game } from './engine'
import { validCosts } from './cost'
import { local, num, tr, zl, type Context, type Task } from './shared'
type Key = keyof Costs | 'budget'
const groups: Key[][] = [
  ['price', 'auction', 'fx', 'budget'],
  ['inland', 'ocean', 'road'],
  ['duty', 'excise', 'vat'],
  ['port', 'broker', 'euro', 'fee', 'documents'],
  ['repairs', 'reserve'],
]
function values(g: Game, en: boolean) {
  const t = local(en),
    r = total(g),
    currency = lots[g.lot].currency
  const titles = [
    t('Zakup', 'Purchase'),
    t('Transport', 'Shipping'),
    t('Podatki i cło', 'Taxes & duty'),
    t('Obsługa', 'Services'),
    t('Przygotowanie', 'Preparation'),
  ]
  const sums = [
    r.purchase + r.auction,
    r.inland + r.ocean + r.road,
    r.duty + r.excise + r.vat,
    r.port + r.broker + r.fee + r.documents,
    r.repairs + r.reserve,
  ]
  return { r, titles, sums, currency, money: (x: number) => num(x) + ' ' + currency }
}
function CostEditor({ p, group }: { p: Context; group: number }) {
  const { game: g, en } = p,
    t = local(en),
    [open, change] = useState(group)
  const [draft, set] = useState<Record<Key, string>>(
    () =>
      Object.fromEntries(
        Object.entries({ ...g.costs, budget: g.budget }).map(([k, v]) => [k, String(v)]),
      ) as Record<Key, string>,
  )
  const { budget, ...costs } = Object.fromEntries(
    Object.entries(draft).map(([k, v]) => [k, v.trim() ? Number(v.replace(',', '.')) : NaN]),
  ) as Record<Key, number>
  const valid = validCosts(costs) && budget >= 1 && budget <= 1e7
  const { r, currency, titles, sums, money } = values(valid ? { ...g, budget, costs } : g, en)
  const names: Record<Key, string> = {
    budget: t('Budżet', 'Budget'),
    price: t('Cena auta', 'Car price'),
    auction: t('Opłaty aukcyjne', 'Auction fees'),
    fx: currency + ' → PLN',
    euro: 'EUR → PLN',
    inland: t('Do portu', 'To port'),
    ocean: t('Fracht morski', 'Ocean freight'),
    road: t('Do Polski', 'To Poland'),
    port: t('Port', 'Port'),
    broker: 'Broker',
    fee: t('Prowizja', 'Commission'),
    documents: t('Dokumenty', 'Documents'),
    duty: t('Cło', 'Duty'),
    vat: 'VAT',
    excise: t('Akcyza', 'Excise'),
    repairs: t('Naprawy', 'Repairs'),
    reserve: t('Rezerwa', 'Contingency'),
  }
  const unit = (k: Key) =>
    ['price', 'inland', 'ocean', 'auction'].includes(k)
      ? currency
      : ['broker', 'port'].includes(k)
        ? 'EUR'
        : groups[2].includes(k)
          ? '%'
          : 'PLN'
  return (
    <>
      <div className="sc-sum">
        {valid ? (
          <>
            <b>{zl(r.ready)}</b>
            <span className={r.remaining < 0 ? 'sc-warn' : ''}>
              {t('Saldo', 'Balance')} {zl(r.remaining)}
            </span>
            <span>
              {t('Dostawa z autem', 'Delivered')} · {zl(r.delivered)}
            </span>
            <span>Max. {money(r.maxBid)}</span>
            <span>
              {t('Ryzyko', 'Risk')} {r.risk}/100
            </span>
            <span>{tr(en)(r.cause)}</span>
          </>
        ) : (
          <span role="alert">
            {t(
              'Błędna kwota. Kurs 0,1–50, podatek 0–100%, auto od 100, budżet od 1.',
              'Invalid value. FX 0.1–50, tax 0–100%, vehicle from 100, budget from 1.',
            )}
          </span>
        )}
      </div>
      <div className="sc-group">
        {titles.map((title, i) => (
          <div key={i}>
            <button aria-expanded={open === i} onClick={() => change(i === open ? -1 : i)}>
              {title}
              <b>
                {valid ? zl(sums[i]) : '—'} {open === i ? '−' : '+'}
              </b>
            </button>
            {open === i &&
              groups[i].map((k) => (
                <label key={k}>
                  {names[k]}
                  <input
                    inputMode="decimal"
                    maxLength={13}
                    aria-label={names[k]}
                    value={draft[k]}
                    onChange={(e) => set({ ...draft, [k]: e.target.value })}
                  />
                  <small>{unit(k)}</small>
                </label>
              ))}
          </div>
        ))}
      </div>
      <details>
        <summary>{t('Założenia symulacji', 'Simulation assumptions')}</summary>
        <p>
          {t(
            'Kursy i stawki są fikcyjne. Podstawa cła obejmuje zakup, aukcję i transport do portu europejskiego. Akcyzę liczymy od podstawy z cłem, VAT od sumy z akcyzą. Limit to największa pełna kwota, która mieści się w budżecie po doliczeniu napraw i rezerwy. To nie jest porada celna.',
            'Fictional rates. Duty is applied to purchase, fees and shipping to Europe, excise on top of duty, VAT on top of excise. The cap allows for repairs and contingency. This is not customs advice.',
          )}
        </p>
      </details>
      <button
        className="cd-primary sc-apply"
        disabled={!valid}
        onClick={() => {
          if (budget !== g.budget) p.send({ type: 'budget', value: budget })
          p.send({ type: 'cost', patch: costs })
          p.close()
        }}
      >
        {t('Zastosuj wycenę', 'Apply costs')}
      </button>
    </>
  )
}
const edit = (p: Context, i = 0) =>
  p.detail(local(p.en)('Koszty symulacji', 'Simulated costs'), <CostEditor p={p} group={i} />)
export function PriceNodes({ p }: { p: Context }) {
  const { sums, titles, r } = values(p.game, p.en)
  return (
    <div className="sc-orbit">
      {sums.map((s, i) => (
        <button key={i} onClick={() => edit(p, i)}>
          <span>{titles[i]}</span>
          <b>{zl(s)}</b>
          <i style={{ width: (100 * s) / r.ready + '%' }} />
        </button>
      ))}
    </div>
  )
}
function Limit({ p }: { p: Context }) {
  const { game: g, en } = p,
    { r, currency } = values(g, en),
    a = g.auction,
    t = local(en)
  const [v, set] = useState(String(Math.max(a.limit, a.bid + a.step))),
    value = Number(v),
    bad = !v || !Number.isInteger(value) || value < 0 || value > 1e6
  const cash = total({ ...g, costs: { ...g.costs, price: value } }).remaining
  return (
    <>
      <label>
        {t('Twój limit', 'Your cap')} · {currency}
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={1e6}
          value={v}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      <div className="cd-pair">
        <button onClick={() => set(String(r.maxBid))}>
          {t('Bezpieczny', 'Safe')} · {num(r.maxBid)}
        </button>
        <button onClick={() => set(String(a.bid + a.step))}>{t('Kolejne podbicie', 'Next bid')}</button>
      </div>
      {!bad ? (
        <p className={cash < 0 ? 'sc-warn' : ''}>
          {t('Saldo przy tej cenie', 'Balance at cap')} · {zl(cash)}
        </p>
      ) : (
        <p>0 – 1 000 000</p>
      )}
      <button
        className="cd-primary"
        disabled={bad}
        onClick={() => {
          p.send({ type: 'limit', value })
          p.close()
        }}
      >
        {cash < 0 ? t('Akceptuję ryzyko', 'Accept risk') : t('Zapisz limit', 'Save cap')}
      </button>
    </>
  )
}
export function pricing(p: Context): Task {
  const { game: g, en, send, detail, close } = p,
    t = local(en),
    lot = lots[g.lot],
    lead = leads[g.lead],
    a = g.auction
  const { r, money, sums, titles } = values(g, en)
  const balance = (
    <span className={r.remaining < 0 ? 'sc-warn' : ''}>
      {t('Saldo', 'Balance')} {zl(r.remaining)}
    </span>
  )
  const compare = () =>
    detail(
      t('Oferta wstępna', 'Preliminary offer'),
      <>
        <h3>
          {lead.name} · BMW X5 {lot.year}
        </h3>
        <p>
          {lot.city} → {lot.port} → PL · {money(g.costs.price)}
        </p>
        {sums.map((s, i) => (
          <div className="cd-line" key={i}>
            {titles[i]}
            <strong>{zl(s)}</strong>
          </div>
        ))}
        <div className="cd-line">
          {t('Auto z dostawą', 'Delivered')}
          <strong>{zl(r.delivered)}</strong>
        </div>
        <div className="cd-line">
          {t('Z przygotowaniem', 'Road ready')}
          <strong>{zl(r.ready)}</strong>
        </div>
        {balance}
        <p>
          {tr(en)(r.cause)} · {t('Bezpieczny pułap', 'Safe ceiling')} {money(r.maxBid)}.{' '}
          {t('Kwoty demonstracyjne. Licytujesz w grze.', 'Illustrative amounts. In-game bidding only.')}
        </p>
        <button
          className="cd-primary"
          onClick={() => {
            send({ type: 'offer' })
            close()
          }}
        >
          {t('Zapisz i przejdź do aukcji', 'Save and enter auction')}
        </button>
        <button onClick={() => edit(p)}>{t('Zmień koszty', 'Edit costs')}</button>
      </>,
    )
  if (g.mission === 4)
    return {
      title: zl(r.ready),
      hint:
        r.remaining < 0
          ? tr(en)(r.cause)
          : t('Auto z dostawą', 'Delivered') +
            ' ' +
            zl(r.delivered) +
            ' · ' +
            t('Ryzyko ', 'Risk ') +
            r.risk +
            '/100',
      controls: (
        <>
          <div className="sc-stats">
            {balance}
            <span>Max. {money(r.maxBid)}</span>
          </div>
          <div className="cd-pair">
            <button onClick={() => edit(p)}>
              <SlidersHorizontal />
              {t('Koszty', 'Costs')}
            </button>
            <button onClick={() => send({ type: 'back', mission: 3 })}>
              <Undo2 />
              {t('Inspekcja', 'Inspect')}
            </button>
          </div>
        </>
      ),
      action: t('Sprawdź ofertę', 'Review offer'),
      run: compare,
    }
  const limit = () => detail(t('Limit licytacji', 'Bidding cap'), <Limit p={p} />)
  const history = () =>
    detail(
      t('Historia aukcji', 'Bid log'),
      <>
        <p>
          {t(
            'Cena startowa i oferty rywali zależą od auta i numeru scenariusza. Dwa pasy kończą aukcję.',
            'Starting bid and rival limits depend on lot and seed. Two passes close the auction.',
          )}
        </p>
        {a.history
          .slice()
          .reverse()
          .map((h, i) => (
            <div key={i} className="cd-line">
              {h.name}
              <strong>{money(h.bid)}</strong>
            </div>
          ))}
      </>,
    )
  const cap = a.limit < a.bid + a.step,
    won = a.status === 'won',
    open = a.status === 'open'
  return {
    title: open
      ? money(a.bid)
      : won
        ? t('Wygrana', 'You won')
        : a.status === 'lost'
          ? t('Aukcja przegrana', 'Outbid')
          : t('Bez zakupu', 'Walked away'),
    hint: open
      ? t('Prowadzi ', 'Leader ') + a.leader + ' · Max. ' + money(r.maxBid)
      : money(a.bid) + ' · ' + zl(r.ready),
    controls: (
      <div className="sc-bids">
        <div className="sc-stats">
          {balance}
          <button onClick={history}>
            <History size={16} />
            {t('Oferty', 'Bids')}
          </button>
        </div>
        {open ? (
          <div className="cd-pair">
            <button onClick={limit} title={t('Zmień limit', 'Change cap')}>
              <span>
                Limit
                <br />
                {num(a.limit)}
              </span>
            </button>
            <button onClick={() => send({ type: 'hold' })}>{t('Pas', 'Pass')}</button>
            <button onClick={() => send({ type: 'withdraw' })}>{t('Wycofaj', 'Withdraw')}</button>
          </div>
        ) : (
          <button onClick={() => send({ type: 'back', mission: 2 })}>
            <Scale />
            {t('Wybierz inny pojazd', 'Pick another vehicle')}
          </button>
        )}
      </div>
    ),
    action: open
      ? cap
        ? t('Zmień limit', 'Change cap')
        : t('Podbij do ', 'Bid ') + money(a.bid + a.step)
      : won
        ? t('Zaplanuj transport', 'Plan shipment')
        : t('Nowa licytacja', 'New auction'),
    run: () => (open ? (cap ? limit() : send({ type: 'bid' })) : send({ type: won ? 'buy' : 'retry' })),
  }
}
