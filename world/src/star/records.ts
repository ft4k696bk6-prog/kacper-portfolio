import type { Game, Doc, Fault, Text } from './schema.ts'
import { T, leads } from './leads.ts'
import { lots } from './cost.ts'
import { routes } from './logistics.ts'

export function buildDocuments(g: Game): Doc[] {
  const lot = lots[g.lot],
    lead = leads[g.lead]
  const doc = (
    id: number,
    title: Text,
    field: Text,
    expected: string,
    fault: Fault | null,
    actual: string,
  ): Doc => ({
    id,
    title,
    field,
    expected,
    fault,
    status: 'pending',
    actual: fault ? actual : expected,
  })
  const port = routes(g)[g.shipping.route].port
  const mismatch = g.lot === 1 || g.lot === 3
  return [
    doc(
      0,
      T('Potwierdzenie zakupu', 'Purchase confirmation'),
      T('ID auta', 'Car ID'),
      lot.vin,
      mismatch ? 'missing' : 'vin',
      mismatch ? '—' : lot.vin.slice(0, -1) + '9',
    ),
    doc(
      1,
      T('Karta przewozu', 'Shipment record'),
      T('Port docelowy', 'Destination port'),
      port,
      g.shipping.route !== 0 || g.lot === 2 ? 'incomplete' : null,
      port.slice(0, 3) + '…',
    ),
    doc(
      2,
      T('Rozliczenie opłat', 'Fee statement'),
      T('Broker', 'Broker'),
      g.costs.broker + ' EUR × 1',
      g.lot === 0 || g.lot === 2 ? 'duplicate' : null,
      g.costs.broker + ' EUR × 2',
    ),
    doc(
      3,
      T('Zlecenie odbioru', 'Collection order'),
      T('Odbiorca', 'Recipient'),
      lead.name,
      mismatch || g.shipping.route === 1 ? 'client' : null,
      leads[(lead.id + 1) % leads.length].name,
    ),
  ]
}
