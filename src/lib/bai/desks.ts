import type { Role } from '@/components/bai-day/model'
import { initialBoard, newCard, type Board, type Metric, type Style, type Colour } from './board'

type Tile = [Metric, Style?, Colour?]
// A desk selects a layout of aggregate sample metrics, never account permissions.
// HR records and claim details remain outside chart instructions altogether.
const views: Record<Exclude<Role, 'owner'>, Tile[]> = {
  support: [['messages','layers'], ['claims', 'ring', 'blue'], ['social','stacked','mint'], ['returns','line','amber'], ['bookings','bars','rose']],
  operations: [['stock','duo','blue'], ['parcels','ring','mint'], ['surcharges'], ['supply','line'], ['returns','bars','rose']],
  sales: [['revenue','compare'], ['leads','ring'], ['contracts'], ['orders','line'], ['bookings','bars','rose']],
  buying: [['supply','stacked','mint'], ['stock','ring','cyan'], ['orders','duo','violet'], ['returns','line','amber'], ['production','bars','rose']],
  finance: [['revenue','compare','blue'], ['invoices','ring','violet'], ['margin','bars','mint'], ['surcharges','line','amber'], ['spend'],['outstanding']],
  marketing: [['margin','layers'], ['social','ring','violet'], ['spend','bars','amber'], ['leads','area','blue'], ['wallet']],
  hr: [['interviews','area','mint'], ['jobs','ring','violet']],
}
export function desk(role: Role): Board {
  if (role === 'owner') return initialBoard()
  return { days: 14, cards: views[role].map(([key, style, colour], i) => {
    const card = newCard(key, i + 1)
    return { ...card, style: style ?? card.style, colour: colour ?? card.colour }
  }) }
}
export function suitsDesk(role: Role, board: Board) {
  return board.cards.every(card => {
    if (card.metric === 'custom') return true
    if (role === 'hr') return ['jobs', 'interviews'].includes(card.metric)
    return !['jobs', 'interviews'].includes(card.metric)
  })
}
