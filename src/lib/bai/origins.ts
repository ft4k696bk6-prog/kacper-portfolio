import { label, type Card, type Days, type Metric } from './board'
import { chartData, type ChartData } from './data'

// Synthetic origin keys are the only accepted identifiers. No account IDs or
// network URLs enter the overview or the question context.
export const channels = {
  email:['Poczta','Email'], instagram:['Instagram','Instagram'], messenger:['Messenger','Messenger'],
  shop:['Sklep online','Online shop'], market:['Marketplace','Marketplace'], crm:['CRM','CRM'], retail:['Salon','In store'],
  wallet:['Apple Wallet','Apple Wallet'], google:['Google Wallet','Google Wallet'], calendar:['Kalendarz','Calendar'],
  website:['Formularz','Web form'], phone:['Telefon','Phone'], production:['Produkcja','Production'], warehouse:['Magazyn','Warehouse'],
  manual:['Wpis ręczny','Manual entry'], helpdesk:['Serwis','Service desk'], courier:['Przewoźnik','Carrier'],
  supplier:['Hurtownia','Supplier'], fiscal:['Księgowość','Accounting'], ads:['Reklamy','Ads'],
  application:['Rekrutacja','Recruiting'], social:['Social media','Social'], facebook:['Facebook','Facebook'], whatsapp:['WhatsApp','WhatsApp'],
  meta:['Meta Ads','Meta Ads'], search:['Google Ads','Google Ads'], ksef:['KSeF','KSeF'], pos:['Kasa','POS'],
  returns:['Zwroty','Returns'], contract:['Umowa','Contract'], booking:['Rezerwacje','Bookings'],
} as const
export type Origin = keyof typeof channels
type Mode =
  | { split: readonly [Origin, number][] }
  | { exact: readonly Origin[] }
// "exact" corresponds to the fixed, disjoint categories for this metric.
// Other examples use a deterministic sample allocation inside each category.
const distribution:Record<Metric, Mode> = {
  messages:{split:[['email',48],['instagram',32],['messenger',20]]},
  parcels:{split:[['shop',62],['market',29],['crm',9]]},
  contracts:{split:[['crm',68],['website',21],['retail',11]]},
  revenue:{exact:['shop','pos']}, wallet:{exact:['wallet','google']},
  bookings:{split:[['calendar',58],['website',27],['phone',15]]},
  orders:{split:[['shop',62],['market',29],['retail',9]]},
  leads:{exact:['website','social','phone']},
  production:{split:[['production',74],['warehouse',26]]},
  social:{exact:['instagram','facebook','whatsapp']},
  custom:{exact:['manual']},
  claims:{split:[['helpdesk',43],['email',38],['website',19]]},
  invoices:{split:[['ksef',69],['email',31]]},
  margin:{split:[['shop',71],['market',29]]},
  surcharges:{split:[['courier',69],['market',31]]},
  stock:{split:[['warehouse',76],['retail',24]]},
  supply:{split:[['supplier',72],['production',28]]},
  outstanding:{split:[['fiscal',72],['crm',28]]},
  jobs:{split:[['application',81],['email',19]]},
  interviews:{split:[['calendar',59],['application',41]]},
  spend:{split:[['meta',54],['search',46]]},
  returns:{split:[['shop',57],['market',29],['retail',14]]},
}
export const processNotes:Record<Metric,readonly [string,string]> = {
  messages:['Jeden wpis na wiadomość przychodzącą. Po identyfikatorze wątku sprawdzamy, czy po tej wiadomości pojawiła się odpowiedź.','One record per inbound message. A later reply in the same verified thread marks it answered.'],
  parcels:['Numer przesyłki łączy zamówienie z ostatnim statusem magazynu i przewoźnika. Kolejny skan aktualizuje paczkę.','A parcel ID links the order to its latest warehouse and carrier status. A new scan updates the existing parcel.'],
  contracts:['Liczymy podpisane umowy według ich numerów. CRM odróżnia pierwszy podpis od przedłużenia.','Count signed contracts by unique contract number. CRM records separate new agreements from renewals.'],
  revenue:['Wartość sprzedaży w złotych według źródła transakcji, przed kosztami i zwrotami. Na marżę spójrz w dziale Marketing.','Sales in PLN by transaction source, before costs and returns. Open Marketing for the margin on selected campaigns.'],
  wallet:['W przykładzie liczymy wydane karty po numerze i rodzaju portfela. Ponowny zapis tej samej karty nie zwiększa wyniku.','The sample groups issued passes by serial number and wallet. Saving a pass again keeps the count unchanged.'],
  bookings:['Wpis w kalendarzu ma jeden identyfikator rezerwacji i ostatni potwierdzony stan.','Each appointment has a booking ID and a single latest confirmed status.'],
  orders:['Łączymy numer zamówienia z potwierdzeniem płatności. Każde zamówienie ma jeden aktualny stan.','Match the order number with a payment record and show one current state per order.'],
  leads:['Pierwszy kontakt przypisuje źródło sprawy. Uzupełnienie potwierdzonego zapytania zostaje w tym samym rekordzie.','The first contact sets the enquiry source. Confirmed follow-ups update the same record.'],
  production:['Identyfikator zlecenia łączy produkcję z magazynem. Ostatnie potwierdzenie wyznacza etap.','A job ID connects the production floor with the warehouse. The latest confirmation sets the stage.'],
  social:['Liczymy oddzielne wątki według kanału. Podobna nazwa profilu nigdy nie łączy kont.','Count distinct conversations per channel. Similar profile names never link accounts.'],
  custom:['Wartości powstały z przykładowej sumy w edytorze. Przy wdrożeniu wspólnie określimy źródło i regułę.','These values come from the example total in the editor. We can define the data source and the rule together.'],
  claims:['Każda reklamacja ma numer i opiekuna. Termin odpowiedzi jest sprawdzany oddzielnie od etapu naprawy.','Each claim has an ID and an owner. The reply deadline is tracked separately from the repair stage.'],
  invoices:['Porównujemy numer dokumentu i wystawcę z rejestrem księgowości. Brak danych trafia do weryfikacji.','Match the document ID and issuer against the ledger. Missing fields are set aside for review.'],
  margin:['Dwie kampanie. Od sprzedaży odejmujemy zwroty, towar, wysyłkę i reklamę. Powiązanie sprzedaży z reklamą wymaga sprawdzenia.','Two campaigns. Deduct returns, goods, shipping and advertising from sales. Attribution still needs verification.'],
  surcharges:['Liczymy pozycje dopłat na fakturze. Ta sama paczka może mieć kilka pozycji. Umowa i pomiary rozstrzygają, które są zasadne.','Count surcharge lines. One parcel may incur multiple charges. Check the contract and measurements before approving them.'],
  stock:['Każdy wiersz to zdarzenie w ewidencji. Zsumowane ruchy pokazują liczbę operacji. Stan magazynowy wymaga osobnego salda.','Each record is a movement in the inventory ledger. Total movements measure activity. Stock on hand needs a separate balance.'],
  supply:['Porównujemy uzgodnioną datę dostawy z potwierdzeniem przyjęcia. Puste daty zostają w osobnej grupie.','Compare the promised date with receipt confirmation. Missing dates have a separate category.'],
  outstanding:['Sumujemy raz kwoty niezapłaconych należności z wybranego okresu, według opóźnienia na koniec okresu. Uwzględniamy wpłaty częściowe.','Group outstanding amounts for the selected period by how late they are at its end. Count each balance once, net of partial payments.'],
  jobs:['Widoczne są wyłącznie przykładowe liczby zgłoszeń. Dane kontaktowe i treści CV są poza panelem.','Only sample application counts are visible. Personal details and CVs stay outside this dashboard.'],
  interviews:['Łączymy zaplanowane rozmowy po identyfikatorze spotkania. Zmiana daty aktualizuje ten sam wpis.','Use the meeting ID to group interviews. A changed date updates the original record.'],
  spend:['Sumujemy rozliczone koszty dwóch kampanii. Okres i waluta muszą być zgodne z raportem sprzedaży.','Add settled costs for two campaigns. Reporting dates and currency must match the sales report.'],
  returns:['Liczymy sztuki towaru według głównego powodu zwrotu. Kilka sztuk może wrócić jedną paczką.','Count items by their main return reason. One return parcel may contain several products.'],
}
function scaled(n:number, edge:number, total:number) {
  return Math.round(n * edge / total)
}
export function sourcesOf(card:Card,days:Days,en:boolean,data:ChartData=chartData(card,days,en)) {
  const mode=distribution[card.metric]
  const origin=(key:Origin,numbers:number[])=>({key,label:label(channels[key],en),parts:numbers,total:numbers.reduce((a,b)=>a+b,0)})
  if ('exact' in mode) {
    return data.series.map((_,k)=>origin(mode.exact[card.part?card.part-1:k],data.series.map((s,i)=>i===k?s.total:0)))
  }
  let edge=0
  const total=mode.split.reduce((acc,[,w])=>acc+w,0)
  return mode.split.map(([key,w])=>{
    edge+=w
    return origin(key,data.series.map(s=>scaled(s.total,edge,total)-scaled(s.total,edge-w,total)))
  })
}
