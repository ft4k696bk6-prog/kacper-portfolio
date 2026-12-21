// The public page only works with a small, synthetic dataset. No external
// identifiers, data sources, links or executable chart options are accepted.
export const styles = ['area', 'bars', 'ring', 'line'] as const
export const colours = ['violet', 'blue', 'mint', 'amber', 'rose', 'cyan'] as const
export const periods = [7, 14, 30] as const
export const sizes = ['auto', 'small', 'medium', 'large'] as const
export type Size = typeof sizes[number]
export const maxCards = 8
export const maxName = 40
export type Style = typeof styles[number]
export type Colour = typeof colours[number]
export type Days = typeof periods[number]
export type Language = 'pl' | 'en'
type Pair = readonly [pl: string, en: string]
type Definition = {
  title: Pair
  parts: readonly Pair[]
  weights: readonly number[]
  style: Style
  colour: Colour
}

export const metrics = {
  messages: {
    title: ['Wiadomości', 'Messages'], style: 'area', colour: 'violet',
    parts: [['Z odpowiedzią', 'Answered'], ['Bez odpowiedzi', 'Unanswered']], weights: [1126, 158],
  },
  parcels: {
    title: ['Przesyłki', 'Parcels'], style: 'ring', colour: 'blue',
    parts: [['Wysłane', 'Shipped'], ['Do wysłania', 'Ready to ship'], ['Do spakowania', 'To pack'], ['Zwroty', 'Returns']],
    weights: [318, 87, 49, 18],
  },
  contracts: {
    title: ['Podpisane umowy', 'Signed contracts'], style: 'bars', colour: 'mint',
    parts: [['Nowe', 'New'], ['Przedłużenia', 'Renewals']], weights: [64, 22],
  },
  revenue: {
    title: ['Sprzedaż', 'Sales'], style: 'area', colour: 'amber',
    parts: [['Sklep online', 'Online'], ['Na miejscu', 'In store']], weights: [68220, 24360],
  },
  wallet: {
    title: ['Karty w Wallet', 'Wallet passes'], style: 'bars', colour: 'rose',
    parts: [['Apple Wallet', 'Apple Wallet'], ['Google Wallet', 'Google Wallet']], weights: [215, 136],
  },
  bookings: {
    title: ['Rezerwacje', 'Bookings'], style: 'line', colour: 'cyan',
    parts: [['Potwierdzone', 'Confirmed'], ['Oczekujące', 'Pending'], ['Anulowane', 'Cancelled']], weights: [178, 38, 12],
  },
  orders: {
    title: ['Zamówienia', 'Orders'], style: 'bars', colour: 'blue',
    parts: [['Opłacone', 'Paid'], ['Do opłacenia', 'Awaiting payment'], ['Anulowane', 'Cancelled']], weights: [454, 72, 21],
  },
  leads: {
    title: ['Zapytania ofertowe', 'Sales enquiries'], style: 'area', colour: 'violet',
    parts: [['Z formularza', 'Website'], ['Z wiadomości', 'Messages'], ['Z telefonu', 'Phone']], weights: [114, 81, 33],
  },
  production: {
    title: ['Zlecenia produkcyjne', 'Production jobs'], style: 'ring', colour: 'mint',
    parts: [['Gotowe', 'Completed'], ['W toku', 'In progress'], ['W kolejce', 'Queued']], weights: [245, 63, 23],
  },
  social: {
    title: ['Rozmowy w social media', 'Social conversations'], style: 'line', colour: 'rose',
    parts: [['Instagram', 'Instagram'], ['Facebook', 'Facebook'], ['WhatsApp', 'WhatsApp']], weights: [376, 203, 87],
  },
  custom: {
    title: ['Własny wskaźnik', 'Custom metric'], style: 'bars', colour: 'violet',
    parts: [['Łącznie', 'Total']], weights: [210],
  },
} as const satisfies Record<string, Definition>
export type Metric = keyof typeof metrics
export const metricKeys = Object.keys(metrics) as Metric[]
export type Card = {
  id: number
  metric: Metric
  style: Style
  colour: Colour
  // Zero means the full breakdown. Other numbers are 1-based series.
  part: number
  size?: Size
  name?: string
  total?: number
}
export type Board = { days: Days; cards: Card[] }
export const label = (pair: Pair, en: boolean) => pair[en ? 1 : 0]
export const titleOf = (card: Card, en: boolean) => {
  const definition = metrics[card.metric]
  const title = card.name || label(definition.title, en)
  return card.part ? title + ' · ' + label(definition.parts[card.part - 1], en) : title
}

export function newCard(metric: Metric, id: number): Card {
  const { style, colour } = metrics[metric]
  return { id, metric, style, colour, part: 0 }
}
export function initialBoard(): Board {
  return { days: 14, cards: metricKeys.slice(0, 5).map((metric, i) => newCard(metric, i + 1)) }
}
export function validBoard(raw: unknown): raw is Board {
  const board = raw as Board | undefined
  return !!board && periods.includes(board.days) && Array.isArray(board.cards)
    && board.cards.length >= 1 && board.cards.length <= maxCards
    && board.cards.every(c => c && Number.isSafeInteger(c.id) && c.id > 0 && c.id < 1e9
      && metricKeys.includes(c.metric) && styles.includes(c.style) && colours.includes(c.colour)
      && (c.size === undefined || sizes.includes(c.size))
      && Number.isInteger(c.part) && c.part >= 0 && c.part <= metrics[c.metric].parts.length
      && (c.name === undefined || (typeof c.name === 'string' && c.name.trim().length > 0 && c.name.length <= maxName))
      && (c.total === undefined || (Number.isSafeInteger(c.total) && c.total >= 1 && c.total <= 9999999)))
    && new Set(board.cards.map(c => c.id)).size === board.cards.length
}

export type Edit =
  | { op: 'period'; days: Days }
  | { op: 'reset' }
  | { op: 'remove'; id: number }
  | { op: 'move'; id: number; index: number }
  | { op: 'add'; metric: Metric; style?: Style; colour?: Colour; size?: Size; part?: number; name?: string; total?: number }
  | { op: 'update'; id: number; metric?: Metric; style?: Style; colour?: Colour; size?: Size; part?: number; name?: string; total?: number }

// A batch is atomic so an old or impossible request cannot half-apply.
export function changeBoard(original: Board, edits: Edit[]): Board | null {
  let board = { ...original, cards: [...original.cards] }
  for (const edit of edits) {
    const index = 'id' in edit ? board.cards.findIndex(c => c.id === edit.id) : -1
    if ('id' in edit && index < 0) return null
    if (edit.op === 'reset') board = initialBoard()
    else if (edit.op === 'period') board.days = edit.days
    else if (edit.op === 'remove') board.cards.splice(index, 1)
    else if (edit.op === 'move') {
      if (!Number.isInteger(edit.index) || edit.index < 0 || edit.index >= board.cards.length) return null
      board.cards.splice(edit.index, 0, board.cards.splice(index, 1)[0])
    } else {
      const current = edit.op === 'add'
        ? newCard(edit.metric, Math.max(0, ...board.cards.map(c => c.id)) + 1)
        : board.cards[index]
      const next = edit.metric && edit.metric !== current.metric
        ? { ...newCard(edit.metric, current.id), style: current.style, colour: current.colour, size: current.size }
        : { ...current }
      if (edit.style) next.style = edit.style
      if (edit.colour) next.colour = edit.colour
      if (edit.size === 'auto') delete next.size
      else if (edit.size) next.size = edit.size
      if (edit.part !== undefined && edit.part !== next.part) {
        next.part = edit.part
        next.total = undefined
      }
      if (edit.name !== undefined) next.name = edit.name.trim() || undefined
      if (edit.total !== undefined) next.total = edit.total || undefined
      if (edit.op === 'add') board.cards.push(next)
      else board.cards[index] = next
    }
    if (!validBoard(board)) return null
  }
  return board
}
