import type { Example } from './factory'

// These are illustrative hand-offs, not jobs running on a customer's systems.
// Each entry explicitly names the fields allowed through. A department being
// open on the canvas is never enough to grant it access to an attachment.
type Team = Exclude<Example, 'hiring'>
type Transfer = [Team, Team, string, string, string]
const routes: Transfer[] = [
  ['mailroom','cases','RMA-024','Mail trafia do sprawy RMA-024. Termin odpowiedzi mija jutro o 16:00.','The email joins claim RMA-024. Its deadline stays at 4 pm tomorrow.'],
  ['cases','quality','case_id + serial','Serwis dostaje opis usterki i numer ekspresu. Sprawdza podobne zgłoszenia.','Service receives the fault report and machine serial number to check for similar cases.'],
  ['quality','packing','repair.status → parcel','Po potwierdzeniu naprawy magazyn dostaje wymiary sprzętu do wysyłki.','Once the repair is confirmed, shipping receives the dimensions for the return.'],
  ['cases','packing','RMA-024 → pickup','Po akceptacji odbioru magazyn dostaje adres i numer reklamacji, bez szukania w mailach.','Once pickup is approved, shipping receives the address and claim reference.'],
  ['packing','bill','P-319 · 46 cm','Paczka P-319 ma 46 cm. Na fakturze pojawia się 3,40 zł dopłaty do sprawdzenia.','Parcel P-319 measures 46 cm. A PLN 3.40 surcharge needs checking on the invoice.'],
  ['bill','payments','invoice_id + payment_id','Finanse porównują kwotę faktury z wpłatą. Różnica czeka na wyjaśnienie.','Finance matches the invoice against the payment. Any difference stays open for review.'],
  ['payments','campaign','order_id → net revenue','Do wyniku reklamy trafia przychód po rozliczeniu zwrotów i prowizji.','Campaign revenue reflects settled refunds and transaction fees.'],
  ['campaign','quote','campaign_id → lead','Zapytanie z kampanii trafia do handlowca razem z produktem i terminem odpowiedzi.','A campaign enquiry reaches sales with the product and reply deadline.'],
  ['quote','stock','F-24 · ATP = 0','Brakuje czarnego F-24. Zakupy sprawdzają termin u dostawcy, zanim handlowiec coś obieca.','The black F-24 is out of stock. Purchasing checks availability before sales promises a date.'],

  ['mailroom','bill','FV-78 → finance','Faktura FV-78 trafia ze skrzynki do finansów. Nadawca i załącznik zostają razem.','Invoice FV-78 goes to finance with both the sender and attachment intact.'],
  ['mailroom','quote','message_id → quote','Pytanie o czarny F-24 trafia do handlowca wraz z historią ustaleń.','A request for the black F-24 reaches sales with the previous correspondence.'],
  ['cases','payments','case_id → refund_review','Po uznaniu reklamacji finanse dostają kwotę do zwrotu. Wypłatę zatwierdza człowiek.','Once a claim is accepted, finance gets a refund amount for a person to approve.'],
  ['cases','bill','order_id → invoice_id','Do zgłoszenia trafia dowód zakupu. Finanse sprawdzają, czy potrzebna jest korekta.','The claim receives proof of purchase. Finance checks whether a credit note is needed.'],
  ['packing','stock','carton · 46 × 35 × 26','Do 240 paczek pasuje mniejszy karton. Zakupy dostają rozmiar i liczbę sztuk do wyceny.','A smaller box fits 240 parcels. Purchasing receives the size and quantity for a quote.'],
  ['packing','campaign','order_id → freight','Koszt dostawy trafia do wyniku reklamy, z której przyszło zamówienie.','Shipping cost is assigned to the campaign that brought in the order.'],
  ['quality','stock','batch_id = E7-B','Serwis oznacza trzy zgłoszenia z partii E7-B. Zakupy pytają dostawcę o dokumentację.','Service flags three reports from batch E7-B. Purchasing requests the supplier records.'],
  ['bill','campaign','invoice_line → campaign_id','Po sprawdzeniu faktury rzeczywisty koszt dostawy trafia do wyniku kampanii.','After invoice review, the actual freight cost goes into campaign results.'],
  ['mailroom','quality','message_id → ticket','Opis usterki i numer seryjny z maila trafiają razem do serwisu.','The fault report and serial number from the email reach service together.'],
  ['mailroom','packing','order_id → address_review','Prośba o zmianę adresu trafia do magazynu przed wydrukiem etykiety.','An address change reaches shipping for verification before the label is printed.'],
  ['mailroom','payments','reference → payment_id','Potwierdzenie przelewu trafia do finansów. Księgowość sprawdza wpływ na koncie.','The transfer receipt goes to finance, which verifies that the money arrived.'],
  ['mailroom','campaign','message_id → campaign_id','Zespół widzi, ile zapytań przyniosła kampania. Treść maili zostaje w skrzynce.','Marketing sees the number of campaign enquiries. Email bodies stay in the inbox.'],
  ['mailroom','stock','supplier_id → offer','Oferta z maila trafia do porównania razem z ceną, minimum i terminem dostawy.','An emailed quote enters the supplier comparison with price, minimum order and delivery date.'],
  ['cases','campaign','refund_total → campaign_id','Uznane zwroty obniżają wynik kampanii. Marketing widzi kwotę bez korespondencji klienta.','Settled refunds reduce campaign returns. Marketing sees amounts without customer conversations.'],
  ['cases','quote','case_id → hold_offer','Handlowiec widzi otwartą reklamację i może wstrzymać kolejną ofertę do jej rozwiązania.','Sales sees the open claim and can hold a new quote until the issue is resolved.'],
  ['cases','stock','sku + supplier_id','Po uznaniu wymiany zakupy sprawdzają dostępność części u dostawcy.','Once a replacement is approved, purchasing checks whether the supplier has the part.'],
  ['quality','bill','repair_id → invoice_line','Numery napraw łączą pozycje na fakturze z zaakceptowanym kosztorysem serwisu.','Repair references link invoice items to approved service estimates.'],
  ['quality','payments','repair_id → payment_status','Po wycenie naprawy serwis widzi potwierdzenie płatności za tę konkretną usługę.','After an estimate, service sees payment confirmation for the matching repair only.'],
  ['quality','campaign','batch_id → service_cost','Zbiorczy koszt napraw pokazuje, ile z marży kampanii pochłonęła obsługa sprzętu.','Aggregate repair costs show how much campaign margin went to service.'],
  ['quality','quote','repair_id → quote','Serwis potwierdza części i robociznę. Handlowiec dostaje pozycje do wyceny.','Service confirms parts and labour. Sales receives the items for a quote.'],
  ['packing','payments','parcel_id → COD','Po doręczeniu paczki za pobraniem finanse sprawdzają, czy kurier przekazał całą kwotę.','On delivery, finance checks the carrier remitted the full cash-on-delivery amount.'],
  ['packing','quote','shipment_id → delivery_cost','Handlowiec dostaje koszt wysyłki dobranej do gabarytu i uwzględnia go w ofercie.','Sales gets a shipping rate based on package size to include in the quote.'],
  ['bill','quote','quote_id → invoice_line','Pozycje faktury są porównywane z ofertą. Handlowiec widzi, gdzie zmieniła się cena.','Invoice items are matched to the quote so sales can see price changes.'],
  ['bill','stock','invoice_line → PO','Zakupy dostają listę cen z faktury, które różnią się od uzgodnień z dostawcą.','Purchasing receives any invoice prices that differ from the supplier agreement.'],
  ['payments','quote','payment_id → deal','Po zaksięgowaniu wpłaty handlowiec widzi status i może odwołać przypomnienie.','When the payment clears, sales sees the update and can cancel the reminder.'],
  ['payments','stock','payment_id → PO','Po potwierdzeniu zaliczki zakupy widzą, które zamówienie może ruszyć do dostawcy.','Once a deposit is confirmed, purchasing sees which order can go to the supplier.'],
  ['campaign','stock','campaign_id × sku','Zakupy widzą popyt z kampanii i sprawdzają zapas, zanim skończy się towar.','Purchasing sees campaign demand and checks stock before an item sells out.'],
]
const order: Team[] = ['mailroom','cases','quality','packing','bill','payments','campaign','quote','stock']
export type Handoff = {
  from?: Example
  to: Example
  field: string
  message: string
  private?: boolean
  end?: boolean
}

// Build a directed tree, independent of click order. Prefer the most
// concrete hand-off for each destination. Add an isolated HR path last.
export function handoffs(ids: readonly Example[], en: boolean): Handoff[] {
  const selected = order.filter(id => ids.includes(id))
  const steps: Handoff[] = []
  for (const id of selected.slice(1)) {
    const found = routes.find(([from,to]) => to === id && selected.includes(from))
    if (!found) throw new Error('Missing workflow hand-off for ' + id)
    const [from,to,field,pl,english] = found
    steps.push({from,to,field,message:en ? english : pl})
  }
  if (ids.includes('hiring')) {
    if (selected.length === 1 && selected[0] !== 'mailroom') {
      steps.push({to:selected[0],field:'team_scope',message:en
        ? 'This team works with its own records. Its permissions exclude candidate files.'
        : 'Zespół pracuje na swoich danych. Uprawnienia wykluczają dostęp do dokumentów kandydatów.'})
    }
    const inbox = selected.includes('mailroom')
    steps.push({from:inbox?'mailroom':undefined,to:'hiring',field:'HR-03 → HR only',private:true,message:en
      ? (inbox?'Only HR can open the CV. The inbox retains the transfer reference HR-03.':'The CV stays in HR. Other teams cannot read the attachment.')
      : (inbox?'Tylko kadry otworzą CV. W skrzynce zostaje numer przekazania HR-03.':'CV zostaje w kadrach. Pozostałe działy nie dostają załącznika.')})
  }
  return steps
}
