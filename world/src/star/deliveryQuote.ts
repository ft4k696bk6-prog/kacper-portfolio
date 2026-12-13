import { leads, lots, routes, total } from './engine'
import type { Game, Text } from './schema'

export const words = (en: boolean) => (pl: string, english: string) => (en ? english : pl)
export const value = (en: boolean) => (entry: Text) => entry[en ? 'en' : 'pl']
export const money = (en: boolean) => (v: number) =>
  v.toLocaleString(en ? 'en-GB' : 'pl-PL', { maximumFractionDigits: 2 }) + (en ? ' PLN' : ' zł')
export const days = (en: boolean) => (v: number) =>
  v + ' ' + (v === 1 ? (en ? 'day' : 'dzień') : en ? 'days' : 'dni')
export const amount = (en: boolean) => (v: number) => (v > 0 ? '+' : '') + money(en)(v)

export function quotation(g: Game, en: boolean) {
  const t = words(en),
    local = value(en),
    cash = money(en)
  const c = total(g),
    v = lots[g.lot],
    lead = leads[g.lead],
    s = g.shipping
  const port = routes(g).find((r) => r.id === s.route)?.port ?? 'EU'
  const title = v.make + ' ' + v.model + ' · ' + v.year
  const person = lead.name + ' · ' + g.crm
  const spec = [v.km.toLocaleString(en ? 'en-GB' : 'pl-PL') + ' km', local(v.fuel), v.equipment.join(', ')]
    .filter(Boolean)
    .join(' · ')
  const journey = [v.city, v.port, port, t('Warszawa', 'Warsaw')].join(' → ')
  const scope =
    g.scope.trim() ||
    t(
      'Zakup, przewóz, obsługa dokumentów i przekazanie auta.',
      'Purchase, shipping, document handling and handover.',
    )
  const source = g.auction.bid.toLocaleString(en ? 'en-GB' : 'pl-PL') + ' ' + v.currency
  const costRows: [string, string][] = [
    [t('Zakup', 'Purchase') + ' · ' + source, cash(c.purchase)],
    [t('Opłata aukcyjna', 'Auction fee'), cash(c.auction)],
    [t('Transport lądowy i fracht', 'Inland and ocean freight'), cash(c.inland + c.ocean)],
    [t('Port i broker', 'Port and brokerage'), cash(c.port + c.broker)],
    [t('Cło, akcyza i VAT', 'Duty, excise and VAT'), cash(c.duty + c.excise + c.vat)],
    [t('Dostawa w Polsce', 'Delivery in Poland'), cash(c.road)],
    [t('Obsługa i dokumentacja', 'Service and documents'), cash(c.fee + c.documents)],
    [t('Wariant i zdarzenia w trasie', 'Route adjustments'), cash(g.shipping.extra)],
  ]
  const readiness: [string, string][] = [
    [t('Naprawy wg inspekcji', 'Planned repairs'), cash(c.repairs)],
    [t('Pominięte uszkodzenia', 'Missed damage'), cash(g.surprise)],
    [t('Rezerwa', 'Contingency'), cash(c.reserve)],
  ]
  const allIn: [string, string] = [t('Razem z przygotowaniem', 'Total including preparation'), cash(c.ready)]
  const transport: [string, string] = [t('Po dostawie', 'Delivered cost'), cash(c.delivered)]
  const due = days(en)(s.days)
  const rates = [
    v.currency + ' × ' + g.costs.fx.toFixed(4),
    'EUR × ' + g.costs.euro.toFixed(4),
    t('Cło', 'Duty') + ' ' + g.costs.duty + '%',
    t('Akcyza', 'Excise') + ' ' + g.costs.excise + '%',
    'VAT ' + g.costs.vat + '%',
  ].join(' · ')
  const status = g.approved ? t('Zatwierdzono w grze', 'Approved in game') : t('Szkic', 'Draft')
  const escalated = g.docs.filter((d) => d.status === 'escalated').map((d) => local(d.title))
  const risks = [
    t(
      'Do potwierdzenia pozostają kursy, zakres napraw oraz termin odbioru.',
      'Confirm exchange rates, repair scope and pickup date.',
    ),
    ...(lead.country !== v.country
      ? [t('Inny kraj zakupu', 'Different country of purchase') + ' · ' + v.country + '.']
      : []),
    ...(lead.feature && !v.equipment.includes(lead.feature)
      ? [t('Brak wyposażenia', 'Missing feature') + ' · ' + lead.feature + '.']
      : []),
    ...(escalated.length ? [t('Do weryfikacji', 'Pending review') + ' · ' + escalated.join(', ') + '.'] : []),
    ...(c.remaining < 0
      ? [t('Przekroczenie budżetu', 'Budget overrun') + ' · ' + cash(-c.remaining) + '.']
      : []),
    ...(s.days > lead.deadline
      ? [t('Opóźnienie', 'Late by') + ' · ' + days(en)(s.days - lead.deadline) + '.']
      : []),
  ].join(' ')
  const disclaimer = t(
    'Oferta demonstracyjna. Parametry gry nie stanowią wiążącej wyceny ani porady celnej.',
    'Demonstration only. Game parameters are not a binding quotation or customs advice.',
  )
  const message =
    t(
      'Dzień dobry, przesyłam podsumowanie importu ' +
        title +
        '. Koszt dostawy z pojazdem to ' +
        transport[1] +
        ', a z przygotowaniem i rezerwą ' +
        allIn[1] +
        '. Przewidywany czas realizacji to ' +
        due +
        '.',
      'Hello, here is the import estimate for ' +
        title +
        '. Delivered cost is ' +
        transport[1] +
        ', or ' +
        allIn[1] +
        ' including preparation and contingency. Estimated delivery takes ' +
        due +
        '.',
    ) +
    ' ' +
    risks
  return {
    title,
    person,
    vin: v.vin,
    spec,
    journey,
    scope,
    costRows,
    readiness,
    allIn,
    transport,
    due,
    rates,
    status,
    risks,
    disclaimer,
    message,
  }
}
