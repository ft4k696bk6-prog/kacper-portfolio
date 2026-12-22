import {workflowIndex,type AreaKey} from '@/content/operations'
import {words} from '@/components/bai-day/model'
import type {Context,LocalReply} from './journey'
import type {Example} from './factory'
import {discovery} from './discovery'

export function delayedSchedule(q:string){
  // The participant plus the delay signal distinguishes a schedule exception
  // from a generic question about vans, addresses or appointment booking.
  if(/spozn|opozn|utkn|zagroz|nie zdaz|\b(?:late|delay\w*|miss\w*|stuck|behind schedule|at risk)\b/.test(q)){
    if(/montaz|monter|serwisant|ekip\w* (?:w teren|u klient)|technicians?|field service|installers?/.test(q))return 'field'
    if(/kurier|courier|delivery|przesylk/.test(q)&&/wizyt|recepcj|gabinet|clinic|reception|appointment/.test(q))return 'appointments'
    if(/tras\w* (?:dostaw|kierow)|flot[yae]|dispatch|kierowc|drivers?|delivery route/.test(q))return 'routes'
  }
}

export function scheduleAnswer(q:string,en:boolean){
  const area=delayedSchedule(q)
  if(!area)return
  const t=words(en)
  if(area==='field')return t(
    'Gdy ekipa zgłosi opóźnienie, B-AI dolicza czas dojazdu do każdego kolejnego adresu. Jeżeli montaż skończy się o 14.20, a dojazd zajmuje 35 minut, wizyta na 14.30 jest zagrożona. Dyspozytor zobaczy najwcześniejszą godzinę przyjazdu, wolną ekipę i gotową wiadomość do zatwierdzenia.\n\nGdzie ekipa zaznacza zakończenie pracy u klienta?',
    'When a job runs over, B-AI adds travel time for each remaining visit. If the crew finishes at 2.20 pm and needs 35 minutes on the road, it will miss a 2.30 pm appointment. Dispatch sees the earliest arrival, any available replacement crew and a draft note to approve.\n\nWhere does each crew mark a job as finished?')
  if(area==='appointments')return t(
    'B-AI łączy numer przesyłki z terminem wizyty. Jeżeli kurier nie odbierze paczki na czas, recepcja zobaczy zagrożone terminy i godzinę, do której warto sprawdzić dostawę. Przy braku aktualizacji system poprosi o potwierdzenie. Zespół decyduje o zmianie wizyty.\n\nCzy numer zlecenia łączy kalendarz z dostawą?',
    'B-AI links the shipment to the appointment by order ID. If the courier misses a collection, reception sees which bookings are at risk and when to check again. A missing scan triggers a request for confirmation. Staff decide whether to move an appointment.\n\nDo the calendar and delivery records share an order ID?')
  return t(
    'Po opóźnieniu B-AI przelicza godziny dostaw do kolejnych punktów, uwzględniając czas rozładunku i uzgodnione okna. Dyspozytor widzi, gdzie zmiana kolejności pomoże, kogo trzeba uprzedzić i o której możliwy jest dojazd. Zatwierdza trasę przed wysyłką powiadomień.\n\nSkąd dziś wiadomo, kiedy kierowca opuścił poprzedni punkt?',
    'After a delay, B-AI recalculates arrival times using unloading times and delivery windows. Dispatch sees which stops could be reordered, who needs a warning and when the driver could arrive. The dispatcher approves the route before notifications go out.\n\nWhere is the previous departure time recorded?')
}

// Short, ambiguous shopping queries need a follow-up that fits the actual job.
// Do not match a broad word like 'returns' inside a more specific margin query.
// Longer enquiries need an answer based on the full situation. Short searches
// can use a product-specific opening even when the provider is unavailable.
function additionalArea(q:string):AreaKey|undefined{
  const delay=delayedSchedule(q)
  if(delay)return delay
  if(q.length>115)return
  if(/(?:dobor|dobrac|zmienic) (?:rozmiar\w* )?(?:karton|opakowan)|(?:koszt\w*|optymaliz\w*|wymiar\w*) (?:wysyle?k|pacze?k|opakowan)|(?:cut |reduce |optimise |optimize )?(?:shipping costs|parcel sizes|box sizes|packaging optimi[sz]ation)/.test(q))return 'packaging'
  if(/(?:planowan|planowac|ukladan|optymaliz|wyznaczan)\w* tras|route (?:planning|optimi[sz]ation)|delivery route software/.test(q))return 'routes'
  if(/zlecen\w* transportow|program dla (?:spedycj|logistyk|przewoznik|firm transportow)|zarzadzan\w* transport|transport (?:order|management)|freight dispatch|dispatch software/.test(q))return 'transport'
  if(/pozysk\w* (?:nowych )?(?:klient|lead)|szukan\w* klient|zdobywa\w* klient|prospecting|lead generation|generate (?:b2b )?leads|customer acquisition/.test(q))return 'acquisition'
  if(/(?:program|system|aplikacja) do (?:przygotowan\w* ofert|ofertowania|tworzenia ofert|wycen)|automatyz\w* ofertow|(?:sales )?quot(?:ing|ation) software/.test(q))return 'quotes'
  if(/(?:planowan\w*|harmonogram\w*|zarzadzan\w*|program do) produkcj|production (?:planning|scheduling)|manufacturing software/.test(q))return 'production'
  if(/(?:planowan\w*|harmonogram\w*|grafik) (?:pracy )?(?:technik|serwisant|monter)|serwis\w* terenow|field service|technician scheduling/.test(q))return 'field'
  if(/(?:program|system|aplikacja) do (?:rezerwacj|umawiania wizyt)|appointment (?:booking|scheduling)|booking software/.test(q))return 'appointments'
  if(/onboarding|wdrazan\w* (?:nowych )?pracownik|obieg dokumentow kadrow/.test(q))return 'hr'
  if(/(?:wyszukiwan|szukan)\w* w (?:dokumentacj|instrukcj|bazie wiedzy)|search (?:internal documents|company knowledge|manuals)|knowledge base software/.test(q))return 'documentation'
  if(/zarzadzan\w* projekt|program do projektow|project management/.test(q))return 'projects'
  if(/program do raportow|automatyczn\w* raport\w* (?:dzien|dla zarz|menedzer)|business reporting|management dashboard software/.test(q))return 'reporting'
  if(/program lojalnosciowy dla|customer loyalty software|loyalty program software/.test(q))return 'loyalty'
  if(/recepcj\w* telefoniczn|wirtualn\w* recepcjon|virtual receptionist|call answering software/.test(q))return 'calls'
  if(/projekt\w* (?:czesci |model\w* )?do druku 3d|3d design for printing|design for 3d printing/.test(q))return 'design'
}
export function businessArea(q:string):AreaKey|undefined{
  const area=additionalArea(q)
  if(area)return area
  if(/analiz\w* (?:wydat|koszt)|(?:kontrol|redukc|optymaliz|zarzadz)\w* (?:koszt|wydat)|(?:gdzie|czemu|dlaczego).{0,30}(?:uciekaja pieniadze|koszty rosna|rosna koszty|przeplacam w firmie)|(?:expense|spend|cost) (?:control|management|analys|audit)|rising costs/.test(q))return 'spend'
  if(/termin\w* (?:wypowiedz|umow)|rejestr\w* umow|(?:wypowiedz|zarzadzan|obslug)\w* (?:umow|abonament)|(?:program|system|aplikacj\w*) do umow|contract (?:renewal|tracking|management)|subscription renewals?/.test(q))return 'contracts'
  if(/formularz.{0,32}crm|crm.{0,34}formularz|(?:program|system) do (?:obslugi )?leadow|lead (?:capture|routing|tracking)|forms? (?:to|into) (?:my |a )?crm/.test(q))return 'leads'
  if(/zwrot\w* (?:do magazyn|towar)|(?:program|system|rejestr|formularz|obslug\w*) (?:do (?:obslugi )?)?zwrotow|przyjmowan\w* zwrot|returns? (?:management|processing|portal|register)/.test(q))return 'returns'
  if(/(?:stan|stanow|stanu|stany) magazyn|synchroniz\w* stanow|(?:program|system) (?:do (?:obslugi )?magazynu|magazynowy)|inventory (?:system|management|sync|control)|stock (?:levels|sync|reservation)/.test(q))return 'inventory'
  if(/(?:program|system) do (?:(?:obslugi|realizacji|zarzadzania) )?zamowien|przepisywan\w* zamowien|order (?:management|entry) (?:software|system)|quote to order/.test(q))return 'orders'
  if(/(?:program|system|zlecenie|oprogramowanie) (?:dla (?:firm )?|do (?:obslugi )?)?(?:serwis|napraw)|zlecen\w* serwisow|repair (?:order|shop) (?:system|software)/.test(q))return 'repairs'
  if(/rozliczan\w* (?:wplat|platnos)|windykacj|przeterminowan\w* naleznosc|monitoring platnosci|dunning|collection reminders|receivables? (?:management|software)|reconcile partial payments/.test(q))return 'payments'
  if(/(?:program|system|aplikacj\w*) do (?:obiegu|akceptacji|odczytu|wprowadzania) faktur|faktur\w* (?:zakupow|kosztow)|duplikat\w* faktur|accounts payable|supplier invoices|invoice approval/.test(q))return 'invoices'
  if(/(?:program|system) do (?:porown\w+ (?:ofert|cen)|zakupow|zaopatrzenia)|procurement software/.test(q))return 'buying'
  if(/(?:program|system) do (?:kontroli jakosci|wykrywania usterek)|quality (?:management|control) software/.test(q))return 'quality'
  if(/(?:program|system) do (?:kontroli|analizy) (?:marz|rentownosci)|profitability software/.test(q))return 'margin'
  if(/audyt faktur kuriersk|parcel invoice audit|freight audit/.test(q))return 'parcels'
  if(/(?:program|system) do (?:obslugi poczty|obslugi wiadomosci)|omnichannel inbox/.test(q))return 'inbox'
}
export function otherCapability(q:string){
  return /(?:zbud|stwor|zrob|zaloz|uruch|postawi|zaprojekt|chce|potrzebuj)\w*.{0,30}\bsklep\w*|(?:build|create|design|set up|launch).{0,34}(?:online store|e-?commerce|shop)|apple wallet|google wallet|kart\w* lojalno|program lojalnosciowy|(?:zdjeci|grafik|filmy?|animacj|materialy reklamowe|campaign (?:video|photos)|video ads?).{0,16}(?:reklam|produktu|kampanii)|materialy reklamowe|\b3d\b|(?:safety|bhp|cctv).{0,32}(?:camera|monitor|alert)/.test(q)
}
export function invoicing(q:string,en:boolean,old?:Context):LocalReply|undefined{
  const t=words(en)
  const issue=/wystaw\w* (?:mi |now\w* |klient\w* )?faktur|faktur\w* sprzedaz|wystawianie|(?:create|issue|issuing|sales|sending|raise) (?:sales |customer |new |an? )?invoice|billing (?:a )?customer/.test(q)
  if(issue){
    return {answer:t('**Od zaakceptowanego zamówienia do szkicu faktury.** Po sprawdzeniu danych nabywcy, pozycji i dostawy B-AI może przygotować dokument w używanym programie. Duplikat albo brak numeru zamówienia zatrzyma wystawienie. Księgowość ustala reguły i zatwierdza wyjątki.',
      '**From an accepted order to a draft sales invoice.** B-AI can prepare the document in your invoicing software after checking the buyer, line items and delivery. A duplicate or missing order number puts the invoice on hold. Finance sets the rules and reviews exceptions.')+
      '\n\n'+t('Gdzie dziś przyjmujesz zamówienia i w czym wystawiasz faktury?','Where do orders arrive and which tool issues the invoices?'),
      choices:[t('Sklep i ERP','Web store and ERP'),t('Arkusz i program księgowy','Spreadsheet and accounting software'),t('Chcę wycenę','Request a quote')],
      context:{example:'bill',step:1,invoice:'issue'},symbol:'🧾'}
  }
  if(old?.invoice==='choose'&&/^(?:odczyt faktur|akceptacja kosztow|capture invoices|approve costs)$/.test(q)){
    const index=/^odczyt|^capture/.test(q)?0:2
    return {answer:discovery(en).bill.options[index][1]+'\n\n'+t('Ile takich dokumentów wpływa miesięcznie i ile minut zajmuje jeden?','How many of these arrive each month and how long does each one take?'),
      context:{example:'bill',step:1,area:'invoices',choice:index},symbol:'🧾'}
  }
  if(/(?:program\w*|system\w*|narzedzi\w*|aplikacj\w*|ai) (?:do|na) faktur(?:y|owanie|owania|ow|e)?\b|invoicing (?:app|software|tool)/.test(q)
      &&!/(?:kosztow|zakupow|dostawc|duplikat|ksef|odczyt|doplat|kurier|match|approv)/.test(q)){
    return {answer:t('**Co ma się stać z fakturą?** Przy sprzedaży możemy pobrać pozycje z zamówienia i przygotować dokument do wystawienia. Przy zakupach częściej chodzi o odczyt danych, wykrycie duplikatu albo uzyskanie zgody na koszt.',
        '**What should happen to the invoice?** For sales, B-AI can turn approved order lines into a draft invoice. For purchases, it can read supplier documents, flag duplicates and collect cost approvals.')+
      '\n\n'+t('Która czynność zajmuje najwięcej czasu?','Which part takes the most time?'),
      choices:[t('Wystawianie faktur','Issue invoices'),t('Odczyt faktur','Capture invoices'),t('Akceptacja kosztów','Approve costs')],
      context:{example:'bill',step:0,invoice:'choose'},symbol:'🧾'}
  }
}
// Classify a tool or hand-off without retaining names provided by a visitor.
export function toolFollowUp(q:string,en:boolean,old:Context):LocalReply|undefined{
  if(q.length>115||/\?|(?:ile |pokaz |otworz |zmien |dodaj |when |why |show |change )/.test(q))return
  const excel=/excel|arkusz|sheets|spreadsheet/.test(q)
  const erp=/\b(erp|crm|wms|sap|subiekt|optima|enova|jedox|comarch)\w*\b/.test(q)
  const shop=/allegro|shoper|shopify|woocommerce|presta|baselinker|base\.com|sklep internetowy|web store/.test(q)
  const mail=/gmail|poczt|outlook|e-?mail|messenger|facebo|whatsapp|instagram/.test(q)
  const person=/\b(?:kierowni\w+|szef\w*|ja|pracownik\w*|serwisant\w*|ksiegow\w*|koordynator\w*|wlasciciel\w*|obslug\w+|manager|accountant|supervisor|head of|owner|we do|my team|i do|i am)\b/.test(q)
  if(!excel&&!erp&&!shop&&!mail&&!person)return
  const t=words(en),base=old.invoice==='issue'?old:undefined
  const effective=old.area?workflowIndex[old.area]:undefined
  const subject=old.invoice==='issue'?t('szkic faktury sprzedaży','a draft sales invoice'):effective?.name[en?'en':'pl']
  const start=excel?t('Arkusz może pozostać miejscem pracy zespołu. Ustalmy, która kolumna jednoznacznie wskazuje sprawę. Przy pustym lub powtórzonym numerze wpis trafi do sprawdzenia.','The spreadsheet can stay in use. First identify the column that uniquely identifies a record. Missing or repeated IDs go to a reviewer.'):
    erp?t('Sprawdźmy, który zapis w obecnym systemie potwierdza wynik. Do ustalenia reguł wystarczy uzgodniony eksport bez danych osobowych. Bezpiecznie sprawdzimy też, co ma się stać po ponownym wczytaniu tego samego wiersza.','Identify the record in your current system that confirms an outcome. Start with an approved anonymised export and check what happens if a row is read twice.'):
    shop?t('Zacznijmy od numeru zamówienia i stanu w sklepie. Uzgodnijmy, co robić, gdy klient napisze z innego konta lub podzieli zamówienie na dwie paczki.','Start with the order ID and store status. Agree how to handle customers using another account or sending two parcels for one order.'):
    mail?t('Weźmy jeden wspólny adres lub kanał. Sprawdźmy, komu przekazywać nowe wątki oraz kiedy kolejna wiadomość powinna otworzyć osobną sprawę.','Start with one shared address or channel. Define the owner for a new conversation and when another message should open a separate case.'):
    t('Zostawmy tej osobie decyzję. B-AI może zebrać potrzebne dane, pokazać rozbieżności i oznaczyć termin. Do czasu zatwierdzenia wynik pozostanie szkicem.','Keep the decision with that reviewer. B-AI can collect the facts, highlight gaps and flag deadlines. The outcome stays a draft until approval.')
  const ask=person&&!excel&&!erp&&!shop&&!mail?
    t('Jaki jeden wyjątek bezwzględnie wymaga zatwierdzenia?','Which exception must always be approved?'):
    old.step===2?t('Kto po Waszej stronie potwierdzi, że wynik jest poprawny?','Who on your side can verify the result?'):
    t('Ile spraw przechodzi tą drogą w miesiącu i ile minut zajmuje jedna?','How many cases follow this path each month, and how long does each one take?')
  const prefix=subject?t('Zakres wdrożenia','Deployment scope')+' · **'+subject+'**\n\n':''
  return {answer:prefix+start+'\n\n'+ask,choices:[t('Przedstaw plan','Show the plan'),t('Chcę wycenę','Request a quote')],contact:old.step===2||person,
    context:{...old,step:old.step===2?2:1,invoice:base?.invoice}}
}

export function printMetric(example:Example,context:Context|undefined,en:boolean){
  if(context?.example===example&&context.invoice==='issue')return en?'draft time and the number of rejected documents':'czas przygotowania szkicu i liczbę odrzuconych dokumentów'
  const metrics:Record<AreaKey,[string,string]>={
    claims:['odsetek zgłoszeń z odpowiedzią przed terminem','the share of cases answered before the deadline'],
    invoices:['czas do akceptacji faktury i wykryte duplikaty','time to invoice approval and duplicate invoices identified'],
    payments:['wartość wpłat bez przypisanego dokumentu','the value of unmatched payments'],
    parcels:['kwotę potwierdzonych korekt na fakturach przewoźników','confirmed credits on carrier invoices'],
    packaging:['koszt bezpiecznie dostarczonej paczki wraz z dopłatami i kosztami uszkodzeń','cost per safely delivered parcel including surcharges and damage costs'],
    margin:['marżę na zamówieniu po zwrotach, prowizjach i dostawie','margin per order after returns, fees and shipping'],
    inbox:['czas do pierwszej odpowiedzi i liczbę przeoczonych wątków','first reply time and missed conversations'],
    quality:['czas od wykrycia wady do decyzji o dalszej pracy z partią','time from identifying a defect to a decision on the batch'],
    buying:['łączny koszt zakupu z dostawą przy tym samym terminie realizacji','total purchase cost including shipping at the same lead time'],
    acquisition:['liczbę rozmów z firmami spełniającymi kryteria i koszt jednej rozmowy','qualified sales conversations and cost per conversation'],
    transport:['czas od zgłoszenia ładunku do potwierdzenia zlecenia','time from a freight request to a confirmed transport order'],
    routes:['odsetek dostaw w uzgodnionym oknie i liczbę pustych kilometrów','the on-time delivery rate and distance driven empty'],
    quotes:['czas od kompletnego zapytania do wysłania oferty','time from a complete enquiry to a quote being sent'],
    production:['liczbę godzin przestoju i odsetek zleceń zakończonych w terminie','downtime and the proportion of production orders finished on schedule'],
    field:['punktualność ekip oraz czas między wykryciem opóźnienia a uprzedzeniem klienta','on-time arrivals and the time between a delay alert and customer notification'],
    appointments:['liczbę pustych terminów i odsetek wizyt przełożonych z wyprzedzeniem','empty slots and the share of appointments rescheduled in advance'],
    hr:['czas od zgłoszenia nowej osoby do nadania potrzebnych dostępów','time from notifying HR of a new hire to granting the required access'],
    documentation:['czas wyszukania aktualnej instrukcji z podaniem źródła','time to find the current procedure with a reference to its source'],
    projects:['liczbę zadań po terminie i czas oczekiwania na decyzję','overdue tasks and time spent waiting for decisions'],
    reporting:['czas przygotowania raportu i liczbę korekt po publikacji','report preparation time and the number of corrections after publication'],
    loyalty:['odsetek powtórnych zakupów i marżę po uwzględnieniu rabatów','repeat purchase rate and margin after discounts'],
    calls:['liczbę nieodebranych połączeń z oddzwonieniem w umówionym terminie','missed calls returned within the promised time'],
    design:['czas do zaakceptowania projektu i liczbę rund poprawek','time to design approval and the number of revision rounds'],
    returns:['czas od przyjęcia paczki do sprawdzenia jej zawartości','time from parcel arrival to item verification'],
    spend:['kwotę potwierdzonych nadpłat i czas uzgodnienia rozbieżności','confirmed overcharges and time to resolve discrepancies'],
    contracts:['wartość zbędnych odnowień potwierdzonych przez opiekuna','avoidable renewal spend confirmed by contract owners'],
    inventory:['liczbę anulowań z powodu rozbieżnych stanów','cancellations due to inconsistent stock records'],
    orders:['czas do rejestracji zamówienia i błędy w pozycjach','time to register an order and errors in its line items'],
    repairs:['czas od odbioru sprzętu do potwierdzonej diagnozy','time between device intake and a verified diagnosis'],
    leads:['czas do pierwszej próby kontaktu i liczbę zapytań bez opiekuna','time to first contact attempt and unassigned requests'],
  }
  return (context?.area&&context.example===example&&metrics[context.area]?.[en?1:0])||discovery(en)[example].measure
}
