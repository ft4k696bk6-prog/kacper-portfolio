import { metrics, type Board, type Edit, type Metric, type Style } from './board'

// Only exact layout requests use this shortcut. Anything with extra
// requirements goes to the adviser with the visitor's settings intact.
export const layouts = [
  {
    title: ['Sklep internetowy', 'Online shop'],
    request: ['Dopasuj panel do sklepu internetowego.', 'Show a dashboard for an online shop.'],
    match: /^(sklepu( internetowego)?|e-?commerce|online (shop|store)|shop|store)$/,
    cards: ['orders', 'parcels', 'messages', 'revenue', 'wallet'],
  },
  {
    title: ['Salon i wizyty', 'Salon and appointments'],
    request: ['Dopasuj panel do salonu.', 'Show a dashboard for a salon.'],
    match: /^(salonu( kosmetycznego| fryzjerskiego)?|gabinetu|salon|beauty salon|hair salon|clinic)$/,
    cards: ['bookings', 'social', 'revenue', 'messages', 'wallet'],
  },
  {
    title: ['Restauracja', 'Restaurant'],
    request: ['Dopasuj panel do restauracji.', 'Show a dashboard for a restaurant.'],
    match: /^(restauracji|kawiarni|gastronomii|knajpy|restaurant|cafe|coffee shop)$/,
    cards: ['revenue', 'bookings', 'orders', 'wallet', 'social'],
  },
  {
    title: ['Sprzedaż i oferty', 'Sales team'],
    request: ['Dopasuj panel do działu sprzedaży.', 'Show a dashboard for a sales team.'],
    match: /^(dzialu sprzedazy|sprzedazy|handlowcow|agencji|sales( team)?|agency)$/,
    cards: ['leads', 'contracts', 'messages', 'revenue', 'social'],
  },
  {
    title: ['Produkcja', 'Manufacturing'],
    request: ['Dopasuj panel do produkcji.', 'Show a dashboard for a factory.'],
    match: /^(firmy produkcyjnej|produkcji|fabryki|zakladu produkcyjnego|factory|production|manufacturing)$/,
    cards: ['production', 'orders', 'parcels', 'contracts', 'revenue'],
  },
] as const satisfies readonly {
  title: readonly [string, string]
  request: readonly [string, string]
  match: RegExp
  cards: readonly Metric[]
}[]

const presentation: Style[] = ['area', 'ring', 'bars', 'line', 'bars']
export function layoutRequest(q: string, board: Board, en: boolean) {
  const industry = q.match(/^(?:(?:dopasuj|ustaw|zrob|stworz|pokaz|przygotuj|zmien)(?: mi)? (?:panel|dashboard|pulpit)(?: sterowania)? (?:dla|pod|do)|(?:show|make|build|create|customi[sz]e)(?: me)?(?: a| the| my)? dashboard for(?: a| an| my)?) ([\w -]+)[.!]?$/)?.[1]
  if (!industry) return
  const layout = layouts.find(l => l.match.test(industry))
  if (!layout) return
  const edits: Edit[] = layout.cards.map((metric, i) => {
    const settings = { metric, colour: metrics[metric].colour, style: presentation[i], part: 0 }
    const card = board.cards[i]
    return card ? { op: 'update', id: card.id, ...settings, name: '', total: 0 } : { op: 'add', ...settings }
  })
  const title = layout.title[en ? 1 : 0]
  return {
    edits, showBoard: true,
    answer: en ? 'I applied the “' + title + '” layout with sample data. Select a chart to customise it, or type “undo”.'
      : 'Ustawiłem układ „' + title + '” z przykładowymi danymi. Wybierz wykres, żeby go dopasować, lub napisz „cofnij”.',
  }
}
