import { lazy, Suspense, useState } from 'react'
import {
  Check,
  ChartNoAxesCombined,
  FileJson2,
  MapPin,
  MessageSquare,
  Minus,
  Plus,
  Route,
  SlidersHorizontal,
} from 'lucide-react'
import type { Fault, Fix, Rules, Wallet } from './schema'
import type { Context, Task } from './Early'
import './later.css'

const WalletPreview = lazy(() => import('./Product'))

type Props = Context & { motion?: boolean; quality?: string | number }
const label = (en: boolean) => (pl: string, english: string) => (en ? english : pl)
const cash = (en: boolean, value: number) =>
  value.toLocaleString(en ? 'en-GB' : 'pl-PL', { maximumFractionDigits: 2 }) + (en ? ' PLN' : ' zł')
const promo = (en: boolean, key: Rules['promo']) =>
  (en
    ? { none: 'Standard', double: '×2', discount: '−10%' }
    : { none: 'Zwykła', double: '×2', discount: '−10%' })[key]
const preview = (value: string) =>
  value.length > 48 ? [...value].slice(0, 47).join('').trimEnd() + '…' : value
const goalText = (en: boolean) => label(en)('Próg nagrody', 'Reward target')
const goalLabel = (en: boolean, n: number) => n + label(en)(n < 5 ? ' zakupy' : ' zakupów', ' purchases')

function Goal({ en, n, change }: { en: boolean; n: number; change: (n: number) => void }) {
  const t = label(en)
  return (
    <div className="ce-goal" role="group" aria-label={goalText(en)}>
      <button
        type="button"
        aria-label={t('Zmniejsz próg', 'Lower target')}
        disabled={n <= 2}
        onClick={() => change(n - 1)}
      >
        <Minus size={17} />
      </button>
      <strong>{goalLabel(en, n)}</strong>
      <button
        type="button"
        aria-label={t('Zwiększ próg', 'Raise target')}
        disabled={n >= 12}
        onClick={() => change(n + 1)}
      >
        <Plus size={17} />
      </button>
    </div>
  )
}

function EditRules({ p, slot }: { p: Props; slot?: 0 | 1 }) {
  const { game, en, send, close } = p
  const t = label(en)
  const [r, set] = useState(slot === undefined ? game.rules : game.trials[slot].rules)
  const fields = [
    ['price', t('Cena kawy', 'Coffee price')],
    ['cost', t('Koszt kawy', 'Coffee cost')],
    ['rewardCost', t('Nagroda', 'Prize cost')],
  ] as const
  return (
    <form
      className="ce-sheet"
      onSubmit={(event) => {
        event.preventDefault()
        const fd = new FormData(event.currentTarget)
        send({
          type: 'rules',
          patch: {
            ...r,
            price: Number(fd.get('price')),
            cost: Number(fd.get('cost')),
            rewardCost: Number(fd.get('rewardCost')),
          },
        })
        if (slot !== undefined) send({ type: 'simulate', slot })
        close()
      }}
    >
      <div className="ce-line">
        <span>{goalText(en)}</span>
        <Goal en={en} n={r.goal} change={(goal) => set({ ...r, goal })} />
      </div>
      <div className="ce-fields">
        {fields.map(([name, tag]) => (
          <label key={name}>
            {tag}
            <input
              inputMode="decimal"
              type="number"
              step=".01"
              min={name === 'price' ? 1 : 0}
              max={100}
              defaultValue={r[name]}
              name={name}
              required
            />
          </label>
        ))}
      </div>
      <p>
        {t(
          'Kwoty w zł. Przy nagrodzie wpisz koszt dla kawiarni.',
          'PLN. For the prize enter the cost to the café.',
        )}
      </p>
      <span>{t('Promocja w weekendy', 'Weekend promotion')}</span>
      <div className="ce-row">
        {(['none', 'double', 'discount'] as const).map((rule) => (
          <button
            type="button"
            key={rule}
            aria-pressed={r.promo === rule}
            onClick={() => set({ ...r, promo: rule })}
          >
            {promo(en, rule)}
          </button>
        ))}
      </div>
      <p>
        {r.promo === 'double'
          ? t('Podwójne naliczanie za zakup.', 'Double credit for each purchase.')
          : r.promo === 'discount'
            ? t('Kawa tańsza o 10%.', '10% off coffee.')
            : t('Pełna cena i jedno naliczenie za zakup.', 'Full price and one credit per purchase.')}
      </p>
      <button className="ce-save">
        {slot === undefined ? t('Zapisz zasady', 'Apply rules') : t('Powtórz symulację', 'Run again')}
      </button>
      <Assumptions en={en} />
    </form>
  )
}

function Assumptions({ en }: { en: boolean }) {
  const t = label(en)
  return (
    <details>
      <summary>{t('Jak działa model?', 'How does the model work?')}</summary>
      <p>
        {t(
          'Warianty mają te same losowania dla 100 osób przez 14 dni. Bazowe dzienne szanse wizyty to 10% dla okazjonalnych, 45% dla stałych, 16% dla nowych od dnia 4, 18% dla fanów nagród i 15% dla łowców promocji.',
          'Both variants use identical random draws for 100 visitors over 14 days. Base daily chances are 10% for occasional guests, 45% for regulars, 16% for newcomers from day 4, 18% for reward seekers and 15% for deal seekers.',
        )}
      </p>
      <p>
        {t(
          'Cena względem 16 zł, promocje, próg i postęp na karcie modyfikują szanse wizyty. Powrót to co najmniej dwie wizyty. Marża to przychód po rabatach pomniejszony o koszt kaw i nagród. Model pomija koszty stałe.',
          'Price relative to PLN 16, offers, target and progress affect visits. A returning customer visits at least twice. Margin equals revenue after discounts less coffee and reward costs. Fixed costs are excluded.',
        )}
      </p>
      <p>
        {t(
          'Każda grupa ma 20 osób. Szansa wizyty rośnie u uczestnika o 36 pkt proc. podzielone przez próg i do 12 pkt proc. za postęp. Fani nagród dostają 1,8 razy większą premię. Aktywni to osoby korzystające z karty w wybranym okresie.',
          'Each group has 20 people. Membership adds 36 percentage points divided by the target, plus up to 12 points for progress. Reward seekers receive 1.8 times this lift. Active members used a pass during the chosen period.',
        )}
      </p>
      <p>
        {t(
          'Promocja zwiększa szanse wizyty o 35 pkt proc. dla łowców promocji i 6 dla pozostałych. Każda złotówka powyżej 16 zł zmniejsza wynik o 1/24 jego wartości, każda poniżej odpowiednio go zwiększa. Mnożnik nie spada poniżej 0,25. Końcowa szansa wizyty nie przekracza 95%.',
          'Weekend deals add 35 percentage points for deal seekers and 6 for others. Each PLN above 16 cuts the result by 1/24 of its value, each PLN below adds the same share. The price multiplier is at least 0.25. Visit chance is capped at 95%.',
        )}
      </p>
      <p>
        {t(
          'To model gry. Wyniki nie opisują skuteczności Cardevo.',
          'Game model only. These figures do not measure Cardevo performance.',
        )}
      </p>
    </details>
  )
}

function Stats({ p }: { p: Props }) {
  const { game, en, detail } = p
  const t = label(en)
  const [day, changeDay] = useState(0)
  const rows = [
    ['visits', t('Wizyty', 'Visits')],
    ['issued', t('Nowe karty', 'New cards')],
    ['active', t('Aktywni', 'Active users')],
    ['returning', t('Powracający', 'Returning')],
    ['rewards', t('Nagrody', 'Rewards')],
    ['revenue', t('Przychód', 'Revenue')],
    ['rewardCost', t('Koszt nagród', 'Prize cost')],
    ['margin', t('Marża', 'Margin')],
  ] as const
  const trials = game.trials
  const peak = Math.max(1, ...trials.flatMap((t) => t.daily.map((d) => d.visits)))
  return (
    <div className="ce-sheet">
      <div className="ce-line">
        <strong>{t('Symulacja • PLN', 'Simulation • PLN')}</strong>
        <select value={day} aria-label={t('Okres', 'Period')} onChange={(e) => changeDay(+e.target.value)}>
          <option value="0">{t('Całe 14 dni', 'All 14 days')}</option>
          {trials[0].daily.map((_, i) => (
            <option key={i} value={i + 1}>
              {t('Dzień ', 'Day ')}
              {i + 1}
            </option>
          ))}
        </select>
      </div>
      <div>
        <p>
          {t('Wizyty każdego dnia', 'Visits by day')} · <b>A</b> <b className="ce-key">B</b>
        </p>
        <div className="ce-days">
          {trials[0].daily.map((_, i) => (
            <span key={i} className={i === day - 1 ? 'ce-day' : ''} aria-hidden="true">
              {trials.map(({ daily }, j) => (
                <i key={j} style={{ height: (100 * daily[i].visits) / peak + '%' }} />
              ))}
            </span>
          ))}
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th>{goalText(en)}</th>
            {trials.map(({ rules }, i) => (
              <th key={i}>
                {i ? 'B' : 'A'} · {rules.goal}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([key, title]) => (
            <tr key={key}>
              <th>{title}</th>
              {trials.map(({ stats, daily }, i) => (
                <td key={i}>
                  {(day ? daily[day - 1] : stats)[key].toLocaleString(en ? 'en-GB' : 'pl-PL', {
                    maximumFractionDigits: 2,
                  })}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {game.mission === 4 && (
        <div className="ce-row">
          {trials.map((_, i) => {
            const title = t('Zmień ', 'Edit ') + (i ? 'B' : 'A')
            return (
              <button key={i} onClick={() => detail(title, <EditRules p={p} slot={i === 0 ? 0 : 1} />)}>
                {title}
              </button>
            )
          })}
        </div>
      )}
      <Assumptions en={en} />
      {trials.map(({ rules }, i) => (
        <p key={i}>
          <b>{i ? 'B' : 'A'}</b> • {t('Cena', 'Price')} {rules.price} / {t('koszt', 'cost')} {rules.cost} /{' '}
          {t('nagroda', 'prize')} {rules.rewardCost} / {promo(en, rules.promo)}
        </p>
      ))}
    </div>
  )
}

export function compareTrials(p: Props) {
  if (p.game.trials.length) p.detail(label(p.en)('Wyniki symulacji', 'Simulation results'), <Stats p={p} />)
}

function economics(p: Props, selected: 0 | 1, choose: (n: 0 | 1) => void): Task {
  const { game, send, en, detail } = p
  const { rules, trials } = game
  const t = label(en)
  const review = () => compareTrials(p)
  if (trials.length === 2) {
    const same = (Object.keys(rules) as (keyof Rules)[]).every(
      (k) => trials[0].rules[k] === trials[1].rules[k],
    )
    return {
      title: t('Porównaj warianty', 'Compare programs'),
      hint: same
        ? t('Zasady są identyczne. Zmień wariant B.', 'Identical rules. Change variant B.')
        : t('Marża w symulacji • 14 dni', 'Simulated margin • 14 days'),
      controls: (
        <div className="ce-controls">
          <div className="ce-row">
            {trials.map(({ stats, rules }, i) => (
              <button
                className="ce-stat"
                key={i}
                aria-pressed={selected === i}
                onClick={() => choose(i === 0 ? 0 : 1)}
              >
                <span>
                  {i ? 'B' : 'A'} · {goalLabel(en, rules.goal)}
                </span>
                <strong>{cash(en, stats.margin)}</strong>
              </button>
            ))}
          </div>
          <button onClick={review}>
            <ChartNoAxesCombined size={17} />
            {t('Pełne wyniki i zasady', 'Full results and rules')}
          </button>
        </div>
      ),
      action: same
        ? t('Zmień wariant B', 'Edit variant B')
        : t('Wybieram ', 'Choose ') + (selected ? 'B' : 'A'),
      run: () =>
        same
          ? detail(t('Wariant B', 'Variant B'), <EditRules p={p} slot={1} />)
          : send({ type: 'choose', slot: selected }),
      progress: 0.78,
    }
  }
  const b = trials.length === 1
  const edit = () =>
    detail(t('Zasady i koszty • ', 'Rules and costs • ') + (b ? 'B' : 'A'), <EditRules p={p} />)
  return {
    title: b ? t('Przetestuj wariant B', 'Test variant B') : t('Ustal próg nagrody', 'Set a reward target'),
    hint: b
      ? 'A · ' +
        goalLabel(en, trials[0].rules.goal) +
        ' · ' +
        cash(en, trials[0].stats.margin) +
        t(' marży', ' margin')
      : t('100 osób • 14 dni symulacji', '100 guests • 14 simulated days'),
    controls: (
      <div className="ce-controls">
        <div className="ce-row">
          <Goal en={en} n={rules.goal} change={(goal) => send({ type: 'rules', patch: { goal } })} />
          <button onClick={edit}>
            <SlidersHorizontal size={17} />
            {t('Zasady', 'Rules')}
          </button>
        </div>
        <div className="ce-caption">
          {t('Kawa', 'Coffee')} {cash(en, rules.price)} · {t('koszt', 'cost')} {cash(en, rules.cost)} ·{' '}
          {rules.promo === 'none' ? t('bez promocji', 'no deal') : promo(en, rules.promo)}
        </div>
      </div>
    ),
    action: t('Symuluj 14 dni • ', 'Simulate 14 days • ') + (b ? 'B' : 'A'),
    run: () => send({ type: 'simulate', slot: b ? 1 : 0 }),
    progress: b ? 0.42 : 0.1,
  }
}

function RadiusEditor({ p }: { p: Props }) {
  const { game, en, send, close } = p
  const t = label(en)
  const [msg, set] = useState(game.geo.message)
  return (
    <form
      className="ce-sheet"
      onSubmit={(e) => {
        e.preventDefault()
        send({ type: 'geo', patch: { message: msg.trim() } })
        close()
      }}
    >
      <label>
        {t('Tekst w symulacji', 'In-game message')}
        <textarea required value={msg} onChange={(e) => set(e.target.value)} maxLength={96} rows={2} />
      </label>
      <button className="ce-save" disabled={!msg.trim()}>
        {t('Zapisz komunikat', 'Save message')}
      </button>
      <p>
        {t(
          'W grze telefon reaguje po wejściu w promień 200 m. Przeciągnij postać na mapie lub użyj suwaka. Lokalizacja urządzenia pozostaje prywatna.',
          'The game reacts when the guest comes within 200 m. Drag the map marker or use the slider. We do not access your location.',
        )}
      </p>
      <p>
        {t(
          'Apple Wallet może zasugerować kartę na ekranie blokady. Google Wallet może pokazać pobliską kartę, zależnie od ustawień. System i uprawnienia decydują o widoczności. Treść i moment nie są gwarantowane.',
          'Apple Wallet can suggest a pass on the Lock Screen. Google Wallet can surface a nearby pass depending on settings. Visibility depends on permissions and the system. Neither timing nor text is guaranteed.',
        )}
      </p>
    </form>
  )
}

function radius(p: Props): Task {
  const { game, en, send, detail } = p
  const { location, route, distance, message, active, inside, entries, exits } = game.geo
  const t = label(en)
  const done = entries > 0 && exits > 0
  const next = () => {
    if (!active) send({ type: 'geo', patch: { active: true } })
    else if (done) send({ type: 'finishGeo' })
    else send({ type: 'geo', patch: { distance: inside ? 260 : 155 } })
  }
  const place = location ? 'Park' : t('Rynek', 'Square')
  const road = route ? t('Boczna', 'Side St') : t('Aleja', 'Ave')
  const loc = t('Zmień lokalizację', 'Switch location') + ' · ' + place
  const path = t('Zmień trasę', 'Switch route') + ' · ' + road
  const edit = t('Komunikat lokalizacyjny', 'Location message')
  return {
    title: !active
      ? t('Strefa kawiarni • 200 m', 'Café zone • 200 m')
      : done
        ? t('Klient wszedł i wyszedł', 'Both crossings logged')
        : inside
          ? t('Klient w strefie', 'Guest in range')
          : t('Zbliż klienta do lokalu', 'Bring the guest closer'),
    hint:
      active && inside
        ? '“' + preview(message) + '”'
        : t(
            'W grze liczy się odległość. W Wallet decyduje system.',
            'In Wallet the system decides when to surface a pass.',
          ),
    controls: (
      <div className="ce-controls">
        {active && (
          <label className="ce-range">
            <span>{distance} m</span>
            <input
              type="range"
              min={0}
              max={400}
              step={1}
              value={distance}
              aria-valuetext={
                distance + ' m · ' + (inside ? t('w strefie', 'inside') : t('poza strefą', 'outside'))
              }
              aria-label={t('Odległość od kawiarni w metrach', 'Distance to café in metres')}
              onChange={(e) => send({ type: 'geo', patch: { distance: +e.currentTarget.value } })}
            />
          </label>
        )}
        <div className="ce-row">
          <button
            aria-label={loc}
            title={loc}
            onClick={() => send({ type: 'geo', patch: { location: location ? 0 : 1 } })}
          >
            <MapPin size={16} />
            {place}
          </button>
          <button
            aria-label={path}
            title={path}
            onClick={() => send({ type: 'geo', patch: { route: route ? 0 : 1 } })}
          >
            <Route size={16} />
            {road}
          </button>
          <button aria-label={edit} title={edit} onClick={() => detail(edit, <RadiusEditor p={p} />)}>
            <MessageSquare size={16} />
            {t('Tekst', 'Text')}
          </button>
        </div>
      </div>
    ),
    action: !active
      ? t('Aktywuj strefę', 'Activate zone')
      : done
        ? t('Zakończ test', 'Finish test')
        : inside
          ? t('Opuść strefę', 'Leave zone')
          : t('Wejdź w strefę', 'Enter zone'),
    run: next,
    progress: !active ? 0.06 : done ? 0.92 : inside ? 0.65 : 0.3,
  }
}

function EditCampaign({ p }: { p: Props }) {
  const { game, en, send, close } = p
  const t = label(en)
  const card = { ...game.program, ...game.update }
  const [reward, setReward] = useState(card.reward)
  const [message, setMessage] = useState(card.message)
  const [background, setBackground] = useState(card.background)
  const changed =
    message.trim() !== game.program.message ||
    reward.trim() !== game.program.reward ||
    background !== game.program.background
  return (
    <form
      className="ce-sheet"
      onSubmit={(event) => {
        event.preventDefault()
        send({ type: 'edit', patch: { reward: reward.trim(), message: message.trim(), background } })
        close()
      }}
    >
      <label>
        {t('Nagroda', 'Reward')}
        <input
          type="text"
          maxLength={40}
          value={reward}
          onChange={(e) => setReward(e.target.value)}
          required
        />
      </label>
      <label>
        {t('Wiadomość dla klientów', 'Message for guests')}
        <textarea
          rows={2}
          maxLength={96}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />
      </label>
      <span>{t('Grafika', 'Artwork')}</span>
      <div className="ce-row">
        {(['coffee', 'plain', 'season'] as const).map((bg) => (
          <button type="button" key={bg} aria-pressed={bg === background} onClick={() => setBackground(bg)}>
            {{ coffee: t('Kawa', 'Coffee'), plain: t('Kolor', 'Solid'), season: t('Sezon', 'Season') }[bg]}
          </button>
        ))}
      </div>
      <button className="ce-save" disabled={!changed || !reward.trim() || !message.trim()}>
        {changed
          ? t('Pokaż podgląd', 'Preview changes')
          : t('Zmień przynajmniej jedno pole', 'Change at least one field')}
      </button>
    </form>
  )
}

function CustomerCards({ p }: { p: Props }) {
  const { game, en } = p
  const t = label(en)
  const [selected, select] = useState(0)
  const customer = game.customers[selected]
  const waiting = game.pending.includes(customer.id)
  const program = game.versions[customer.version]
  return (
    <div className="ce-sheet">
      <div className="ce-row">
        {game.customers.map((c) => (
          <button key={c.id} aria-pressed={selected === c.id} onClick={() => select(c.id)}>
            {c.name}
            {game.pending.includes(c.id) ? null : <Check size={15} />}
          </button>
        ))}
      </div>
      <div className="ce-line">
        <strong>{customer.wallet === 'apple' ? 'Apple' : 'Google'} Wallet</strong>
        <span>
          v{customer.version} · {waiting ? t('w kolejce', 'queued') : t('aktualna', 'up to date')}
        </span>
      </div>
      <div className="ce-phone">
        <Suspense fallback={<div role="status">{t('Ładowanie karty…', 'Loading pass…')}</div>}>
          <WalletPreview
            code={customer.cardId}
            platform={customer.wallet}
            amount={customer.stamps}
            program={program}
            en={en}
            quality={p.quality ?? 'balanced'}
            motion={p.motion ?? true}
            mode="phone"
          />
        </Suspense>
      </div>
      <div>
        <strong>
          {program.reward} · {customer.stamps}/{program.goal}
        </strong>
        <p>{program.message}</p>
      </div>
      {waiting && (
        <p>
          {t('Po aktualizacji', 'After update')} · {game.program.reward}
        </p>
      )}
    </div>
  )
}

export function showCustomers(p: Props) {
  p.detail(label(p.en)('Karty klientów', 'Customer passes'), <CustomerCards p={p} />)
}

function update(p: Props, preferred: Wallet, setPreferred: (w: Wallet) => void): Task {
  const { game, send, en, detail } = p
  const t = label(en)
  const card = { ...game.program, ...game.update }
  const changed =
    card.message !== game.program.message ||
    card.reward !== game.program.reward ||
    card.background !== game.program.background
  const edit = () => detail(t('Edycja programu', 'Edit program'), <EditCampaign p={p} />)
  if (game.version === 1) {
    const sample = () => {
      const winter = game.program.background !== 'season'
      send({
        type: 'edit',
        patch: {
          reward: winter ? t('Piernikowe latte', 'Gingerbread latte') : t('Mrożona kawa', 'Iced coffee'),
          message: winter
            ? t('Odbierz zimowy napój za pełną kartę.', 'Redeem a full card for our winter drink.')
            : t('Pełna karta? Pora na kawę z lodem.', 'Full card? Time for an iced coffee.'),
          background: winter ? 'season' : 'coffee',
        },
      })
    }
    return {
      title: changed
        ? t('Sprawdź nową wersję', 'Review the new pass')
        : t('Odśwież program', 'Refresh the program'),
      hint: changed
        ? preview(card.reward + ' · ' + card.message)
        : t('Zmień nagrodę, grafikę lub treść.', 'Change the reward, artwork or message.'),
      controls: (
        <div className="ce-controls">
          <div className="ce-row">
            {changed && <button onClick={sample}>{t('Sezonowy wzór', 'Seasonal preset')}</button>}
            <button onClick={edit}>
              <SlidersHorizontal size={16} />
              {changed ? t('Edytuj', 'Edit') : t('Własna treść i grafika', 'Custom content and artwork')}
            </button>
          </div>
        </div>
      ),
      action: changed
        ? t('Zleć aktualizację kart', 'Queue card updates')
        : t('Wczytaj sezonowy wzór', 'Load seasonal preset'),
      run: changed ? () => send({ type: 'broadcast' }) : sample,
      progress: changed ? 0.27 : 0.08,
    }
  }
  const waiting = (os: Wallet) =>
    game.customers.filter((c) => c.wallet === os && game.pending.includes(c.id)).length
  const next: Wallet = waiting(preferred) ? preferred : preferred === 'apple' ? 'google' : 'apple'
  const done = !game.pending.length
  const company = next === 'apple' ? 'Apple' : 'Google'
  return {
    title: done
      ? t('Karty zaktualizowane', 'All passes updated')
      : t('W kolejce • ', 'In queue • ') + game.pending.length,
    hint: done
      ? t('Oba portfele mają wersję ', 'Both wallets now have v') + game.version
      : next === 'apple'
        ? t('Apple • sygnał APNs i pobranie nowej karty.', 'Apple • APNs signal, then a pass download.')
        : t('Google • zmiana danych przez Wallet API.', 'Google • data update via the Wallet API.'),
    controls: (
      <div className="ce-controls">
        <div className="ce-row">
          {(['apple', 'google'] as const).map((w) => (
            <button
              key={w}
              aria-pressed={!done && w === next}
              disabled={!waiting(w)}
              onClick={() => setPreferred(w)}
            >
              {w === 'apple' ? 'Apple' : 'Google'} {waiting(w) ? '· ' + waiting(w) : <Check size={17} />}
            </button>
          ))}
        </div>
        <button onClick={() => showCustomers(p)}>{t('Karty klientów', 'Customer passes')}</button>
      </div>
    ),
    action: done
      ? t('Zbadaj nowy błąd', 'Investigate new incident')
      : t('Aktualizuj ', 'Update ') + company + ' Wallet',
    run: () => (done ? send({ type: 'debug' }) : send({ type: 'deliver', wallet: next })),
    progress: done ? 0.94 : 0.42 + 0.45 * (1 - game.pending.length / game.customers.length),
  }
}

const repairs = (en: boolean): Record<Fix, string> => {
  const t = label(en)
  return {
    amount: t('Użyj kwoty z paragonu', 'Use receipt amount'),
    lookup: t('Odczytaj ID karty ponownie', 'Look up card ID again'),
    retry: t('Ponów żądanie API', 'Retry API request'),
    sync: t('Uruchom kolejkę aktualizacji', 'Resume update queue'),
    receipt: t('Przywróć ID transakcji z kasy', 'Recover transaction ID from POS'),
  }
}

function Inspect({ p }: { p: Props }) {
  const { game, en } = p
  if (!game.incident) return null
  const { receipt, payload, status, queue, code, balance, attempts } = game.incident
  const t = label(en)
  return (
    <div className="ce-sheet ce-inspect">
      <strong>
        {t('Zakup • ', 'Purchase • ')}
        {game.customers[0].name} · {cash(en, receipt.amount)}
      </strong>
      <table>
        <thead>
          <tr>
            <th>{t('Pole', 'Field')}</th>
            <th>{t('Paragon', 'Receipt')}</th>
            <th>Payload</th>
          </tr>
        </thead>
        <tbody>
          {(['id', 'cardId', 'amount'] as const).map((field) => (
            <tr key={field}>
              <th>{field}</th>
              <td>{receipt[field]}</td>
              <td className={payload[field] !== receipt[field] ? 'ce-warn' : ''}>{payload[field]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div>
        <p>{t('Żądanie w grze', 'In-game request')} • POST /demo/purchases</p>
        <pre>{JSON.stringify(payload, null, 2)}</pre>
      </div>
      <div>
        <p>{t('Odpowiedź symulowanego API', 'Simulated API response')}</p>
        <pre>{JSON.stringify({ status, code, queue, balance }, null, 2)}</pre>
      </div>
      <p>
        {t('Saldo w telefonie', 'Phone balance')} {game.customers[0].stamps} ·{' '}
        {t('Próby naprawy', 'Repair attempts')} {attempts}
      </p>
      <strong>{t('Ostatnie zdarzenia', 'Latest events')}</strong>
      {[...game.logs]
        .reverse()
        .slice(0, 8)
        .map((event) => (
          <div key={event.seq}>
            <code className={event.ok ? '' : 'ce-warn'}>
              {event.seq} · {event.code}
            </code>
            <p>{en ? event.en : event.pl}</p>
          </div>
        ))}
    </div>
  )
}

export function rerunDebug(p: Props) {
  const { en, game, send, setDev, detail, close } = p
  const t = label(en)
  const options: Record<Fault, string> = {
    validation: '422 · ' + t('Walidacja', 'Validation'),
    card: '404 · ' + t('Identyfikator karty', 'Card ID'),
    duplicate: '409 · ' + t('Powtórzony zakup', 'Duplicate purchase'),
    network: '503 · ' + t('Połączenie', 'Connection'),
    queue: '202 · ' + t('Kolejka', 'Queue'),
  }
  detail(
    t('Incydenty testowe', 'Test incidents'),
    <div className="ce-sheet">
      {(Object.keys(options) as Fault[]).map((fault) => (
        <button
          className="ce-option"
          key={fault}
          onClick={() => {
            close()
            send({ type: 'debug', fault })
            setDev(true)
          }}
        >
          {options[fault]}
          {game.solved.includes(fault) ? <Check size={18} /> : null}
        </button>
      ))}
    </div>,
  )
}

function diagnostic(p: Props, selected: Fix | null, select: (f: Fix) => void): Task {
  const { game, en, send, detail, close, dev, setDev } = p
  const t = label(en)
  const incident = game.incident
  if (!incident || !dev)
    return {
      title: t('Karta bez aktualizacji', 'Pass did not update'),
      hint: t(
        'Zakup na kasie nie zmienił salda w Wallet.',
        'The purchase did not change the Wallet balance.',
      ),
      action: t('Otwórz Developer Vision', 'Open Developer Vision'),
      run: () => setDev(true),
      controls: null,
      progress: 0.1,
    }
  const fixes = repairs(en)
  const status = incident.queue === 'pending' ? t('w kolejce', 'pending') : t('brak w kolejce', 'queue empty')
  const payload = () => detail(t('Zakup i dane API', 'Purchase and API data'), <Inspect p={p} />)
  const choose = () =>
    detail(
      t('Jak naprawisz przepływ?', 'How would you fix it?'),
      <div className="ce-sheet">
        <code>
          HTTP {incident.status} · {incident.code}
        </code>
        {(Object.keys(fixes) as Fix[]).map((fix) => (
          <button
            key={fix}
            className="ce-option"
            aria-pressed={selected === fix}
            onClick={() => {
              select(fix)
              close()
            }}
          >
            {fixes[fix]}
            {selected === fix && <Check size={16} />}
          </button>
        ))}
      </div>,
    )
  return {
    title: t('Znajdź usterkę', 'Trace the issue'),
    hint:
      t('Serwer ', 'Server ') + incident.balance + ' · Wallet ' + game.customers[0].stamps + ' · ' + status,
    controls: (
      <div className="ce-controls">
        <button className="ce-report" onClick={payload}>
          <FileJson2 size={17} />
          <code>
            {incident.status} {incident.code}
          </code>
          <span>{t('Logi', 'Logs')}</span>
        </button>
        {selected && (
          <button onClick={choose}>
            <SlidersHorizontal size={16} />
            {fixes[selected]}
          </button>
        )}
      </div>
    ),
    action: selected ? t('Sprawdź rozwiązanie', 'Test solution') : t('Wybierz rozwiązanie', 'Choose a fix'),
    run: () => (selected ? send({ type: 'fix', fix: selected }) : choose()),
    progress: selected ? 0.75 : 0.35,
  }
}

// Called at the top level, even while the user is in the studio. Keep only
// uncommitted choices here. All business state and progression live in the engine.
export function useLater(p: Props): Task {
  const [slot, pickSlot] = useState<0 | 1>(0)
  const [os, pickOs] = useState<Wallet>('apple')
  const [choice, pickFix] = useState<{ key: string; fix: Fix } | null>(null)
  switch (p.game.mission) {
    case 4:
      return economics(p, slot, pickSlot)
    case 5:
      return radius(p)
    case 6:
      return update(p, os, pickOs)
    case 7: {
      const key = p.game.incident?.receipt.id + '-' + p.game.incident?.fault + '-' + p.game.incident?.attempts
      return diagnostic(p, choice?.key === key ? choice.fix : null, (fix) => pickFix({ key, fix }))
    }
    default:
      return { title: '', hint: '', action: '', run: () => {}, controls: null, progress: 0 }
  }
}

export { useLater as later }
