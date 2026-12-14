import { useState } from 'react'
import { Calculator, MessageSquareText, Ship } from 'lucide-react'
import { leads, lots, routes, total } from './engine'
import type { Game } from './schema'
import { days, money, value, words } from './deliveryQuote'

export function projectImport(game: Game, routeId: number, currencyShock: boolean) {
  const available = routes(game).filter((route) => route.available)
  const route = available.find(({ id }) => id === routeId) ?? available[0]
  const lead = leads[game.lead]
  const lot = lots[game.lot]
  const costs = currencyShock ? { ...game.costs, fx: Math.round(game.costs.fx * 1.02 * 10000) / 10000 } : game.costs
  const projected = total({
    ...game,
    costs,
    shipping: { route: route.id, days: route.days, extra: route.cost, stage: 0, event: null, resolved: [] },
  })
  return { available, costs, lead, lot, route, projected }
}

export function ImportPreview({ game, en }: { game: Game; en: boolean }) {
  const [routeId, setRoute] = useState(game.shipping.route)
  const [currencyShock, setCurrencyShock] = useState(false)
  const [review, setReview] = useState(false)
  const t = words(en)
  const label = value(en)
  const cash = money(en)
  const duration = days(en)
  const { available, costs, lead, lot, route, projected } = projectImport(game, routeId, currencyShock)
  const late = route.days > lead.deadline
  const headroom = projected.remaining >= 0
  const timeline = late
    ? t('Po terminie o ' + duration(route.days - lead.deadline), 'Late by ' + duration(route.days - lead.deadline))
    : t('Zapas ' + duration(lead.deadline - route.days), duration(lead.deadline - route.days) + ' to spare')
  const estimate = cash(projected.ready)
  const summary = t(
    'Dzień dobry, szacunkowy koszt BMW X5 po dostawie i przygotowaniu to ' + estimate +
      '. Trasa przez ' + route.port + ' potrwa około ' + duration(route.days) +
      '. Koszt i termin potwierdzimy po sprawdzeniu kursu i dostępności transportu.',
    'Hello, the estimated total for the BMW X5 including delivery and preparation is ' + estimate +
      '. Shipping via ' + route.port + ' would take approximately ' + duration(route.days) +
      '. We’ll confirm both figures when the exchange rate and shipping slot are known.',
  )

  return (
    <div className="sc-import">
      <p className="sc-brief">
        {t('Symulacja importu dla klienta z kampanii.', 'Import simulation for the campaign customer.')}
        {' '}{t('Budżet', 'Budget')} {cash(game.budget)} · {t('Termin', 'Deadline')} {duration(lead.deadline)}
      </p>
      <fieldset>
        <legend><Ship size={16} /> {t('Trasa morska', 'Shipping route')}</legend>
        <div className="sc-routes">
          {available.map((option) => (
            <label key={option.id}>
              <input
                type="radio"
                name="star-quick-route"
                value={option.id}
                checked={option.id === route.id}
                onChange={() => setRoute(option.id)}
              />
              <span><strong>{option.port}</strong><small>{label(option.name)} · {duration(option.days)}</small></span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="sc-fx">
        <input type="checkbox" checked={currencyShock} onChange={(e) => setCurrencyShock(e.target.checked)} />
        <span>
          {t('Przetestuj wzrost kursu o 2%', 'Test a 2% exchange rate increase')}
          <small>{lot.currency}/PLN · {costs.fx.toFixed(4)}</small>
        </span>
      </label>
      <dl className="sc-estimate" aria-live="polite">
        <div>
          <dt><Calculator size={15} /> {t('Koszt całkowity', 'Total cost')}</dt>
          <dd><strong data-estimate>{estimate}</strong></dd>
          <dd data-warning={!headroom}>{headroom ? t('Pozostało ', 'Budget left ') : t('Przekroczenie o ', 'Over budget by ')}{cash(Math.abs(projected.remaining))}</dd>
        </div>
        <div>
          <dt>{t('Dostawa', 'Delivery')}</dt>
          <dd><strong>{duration(route.days)}</strong></dd>
          <dd data-warning={late}>{timeline}</dd>
        </div>
      </dl>
      <button type="button" aria-expanded={review} aria-controls="sc-import-summary" onClick={() => setReview(!review)}>
        <MessageSquareText size={17} /> {review ? t('Zwiń szkic', 'Collapse draft') : t('Zobacz szkic dla klienta', 'Review the customer draft')}
      </button>
      {review && <p className="sc-draft" id="sc-import-summary">{summary}</p>}
      <p className="sc-simulation-note">
        {t('Kurs i opłaty to założenia demonstracyjne. Wynik nie zapisuje zmian w kampanii i nie wysyła wiadomości.',
          'Exchange rates and fees are for demonstration. The campaign stays unchanged and no message is sent.')}
      </p>
    </div>
  )
}
