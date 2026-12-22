// Public, anonymous fixtures. Each step describes an illustrative event, a
// business action and the matching technical rule. No provider is connected.
import { campaigns, contribution, suppliers, purchase } from '@/components/bai-day/accounts'
import { money, words, type Role } from '@/components/bai-day/model'
import { shipmentPlan, dimensionLabel } from './parcel'
import type { Metric } from './board'

export type Feed = 'gmail'|'facebook'|'instagram'|'group'|'store'|'allegro'|'shopify'|'courier'|'warehouse'|'tariff'|'ksef'|'returns'|'googleads'|'meta'|'erp'|'phone'|'supplier'|'service'|'scanner'|'whatsapp'|'document'|'calendar'|'crm'|'stripe'|'app'
type SourceRouting = {
  rule:string; guard:string; check:string
  destination?:'bill'|'hiring'|'cases'
}
export type Port = [Feed,string,string,string,string,SourceRouting?]
export type Example = 'cases'|'mailroom'|'packing'|'bill'|'campaign'|'stock'|'quality'|'quote'|'hiring'|'payments'
export type Scene = {
  title:string; hook:string; lead:string; owner:Role; metric:Metric; inputs:Port[]
  route:string; rule:string; guard:string; trace:string; action:string
  rows:[string,string,string][]; measure:string; result:string; note:string
  check:string; ask:string; href?:'sprawa'|'karta'|'paczki'
}
export function episodes(en:boolean):Record<Example,Scene>{
  const t=words(en),cash=(n:number,p=0)=>money(en,n,p),boxes=shipmentPlan
  const offer=boxes.recommendation!
  const [acq,repeat]=campaigns.map(contribution)
  const [a,b]=suppliers.map(v=>purchase(v))
  return {
    cases:{
      title:t('Reklamacje','Claims'),
      hook:t('Komu trzeba odpisać najpierw?','Who needs a reply first?'),
      lead:t('Marek napisał dziesięć razy. Zbigniew czeka w ciszy.','Marek wrote ten times. Zbigniew is still waiting.'),
      owner:'support',metric:'claims',href:'sprawa',
      inputs:[
        ['gmail','Gmail',t('5 wiadomości','5 emails'),'mail.thread · 05',t('Pięć maili Marka trafia do jednej sprawy RMA-041 po potwierdzeniu powiązania z zamówieniem. Ponowne pobranie tego samego maila nie zmienia licznika.','Five emails from Marek belong to RMA-041 once linked to his order. Fetching the same email twice leaves the count unchanged.')],
        ['facebook','Facebook',t('3 wiadomości','3 messages'),'fb.inbox · 03',t('Marek pyta też przez Facebooka. Obsługa potwierdziła jego konto. Zespół widzi trzy wiadomości obok pięciu maili i historię odpowiedzi.','Marek also contacts the Facebook page. Staff verified his account. His three messages appear alongside the five emails and past replies.')],
        ['group',t('Grupa na FB','Facebook group'),t('2 wpisy ręczne','2 manual notes'),'staff.note · 02',t('Dwa komentarze pracownik dopisał sam. Zostaje informacja, kto i kiedy uzupełnił sprawę. Nie zakładamy dostępu do prywatnej grupy.','A member of staff added two comments manually. The log shows who recorded them and when. Private group access is never assumed.')],
        ['instagram','Instagram',t('Potwierdź konto','Verify account'),'ig.request · hold',t('Ktoś pyta o status ekspresu. Zespół musi potwierdzić powiązanie profilu z zamówieniem i dostęp do sprawy. Do tego czasu status pozostaje prywatny.','Someone asks about a coffee machine. Staff must verify the account, order and right to access the case. Its status stays private until then.')],
        ['store',t('Sklep online','Web store'),t('Ekspres · Z-714','Machine · Z-714'),'order · Z-714',t('W formularzu sklepu Zbigniew zgłosił brak przepływu wody. Nikt nie ponagla. W zgłoszeniu RMA-024 wciąż czeka termin odpowiedzi na jutro.','Zbigniew used the shop form to report that the machine stopped dispensing water. He has not followed up. RMA-024 still needs a reply tomorrow.')],
      ],
      route:t('Łączę wątki','Linking threads'),
      rule:t('Łączymy tylko potwierdzone wątki. Sprawa z najbliższym terminem trafia na górę. Pracownik decyduje o reklamacji.','Link verified conversations only. The earliest deadline goes first. A team member decides the claim.'),
      guard:t('Nieznany profil czeka na weryfikację. Status trafia wyłącznie do uprawnionego odbiorcy.','Hold unmatched profiles. Only an authorised recipient may see the status.'),
      trace:'channel + event_id → order_id → case_id → due_at ↑',action:t('Przejdź proces krok po kroku','Walk through intake'),
      rows:[],measure:'RMA-024',result:t('Co widzi klient?','What does the customer see?'),
      note:t('Karta pokazuje ostatni potwierdzony etap jednej sprawy.','The pass shows the last confirmed step of one case.'),
      check:'case_id + revision → pass_id',ask:t('Co zrobić, jeśli klient pyta na trzech kanałach?','What if a customer contacts us on three channels?'),
    },
    mailroom:{
      title:t('Wspólna skrzynka','Shared inbox'),
      hook:t('Ile razy przekazujesz ten sam mail?','How often do you forward the same email?'),
      lead:t('Na ten sam adres przychodzą faktury, reklamacje i CV.','Invoices, claims and applications arrive in one inbox.'),
      owner:'support',metric:'messages',
      inputs:[
        ['gmail','Gmail',t('Faktura od kuriera','Carrier invoice'),'FV-78 · pdf',t('Dokument zawiera numery trzech paczek. Zobaczy je osoba uprawniona do rozliczeń.','The document lists three parcels. An authorised finance user sees the references.'),{
          destination:'bill',
          rule:t('B-AI przypisuje fakturę FV-78 do finansów. Numery paczek łączą opłaty kuriera z pomiarami magazynu.','B-AI routes invoice FV-78 to finance and matches the carrier’s charges to warehouse measurements by parcel ID.'),
          guard:t('Finanse sprawdzają dopłatę 3,40 zł za P-319. Tylko uprawniona osoba może zgłosić ją kurierowi.','Finance checks the PLN 3.40 surcharge for P-319. Only an authorised person can dispute it with the carrier.'),
          check:'invoice_id = FV-78 → parcel_id = P-319 → billing.review',
        }],
        ['app',t('Formularz','Form'),t('Kandydat do pracy','Job applicant'),'HR-03 · private',t('Obsługa widzi wyłącznie przekazanie do kadr. Załącznik pozostaje w strefie rekrutacji.','Support only sees the routing event. The attachment stays in recruitment.'),{
          destination:'hiring',
          rule:t('B-AI zapisuje w skrzynce numer HR-03 i przekazuje zgłoszenie rekruterowi. Załącznik pozostaje w dokumentacji kadr.','B-AI records HR-03 in the inbox and routes the application to a recruiter. The attachment stays in HR.'),
          guard:t('Rekruter sprawdza aplikację i decyduje o zaproszeniu na rozmowę. Dostęp do CV zależy od uprawnień.','A recruiter reviews the application and decides whether to offer an interview. Only authorised staff can open the CV.'),
          check:'HR-03 → hr.recruitment · inbox.attachment = hidden',
        }],
        ['store',t('Sklep online','Web store'),t('Reklamacja','Claim'),'RMA-024',t('Numer zamówienia prowadzi do otwartej sprawy.','The order reference points to an open case.'),{
          destination:'cases',
          rule:t('Po numerze Z-714 B-AI dopisuje wiadomość o ekspresie do reklamacji RMA-024. Termin odpowiedzi mija jutro o 16:00.','B-AI uses order Z-714 to add the message about the coffee machine to claim RMA-024. A reply is due by 4 pm tomorrow.'),
          guard:t('Obsługa potwierdza, że nadawca ma dostęp do zamówienia. Dopiero wtedy może przekazać mu status naprawy.','Support checks the sender is authorised to access this order before sharing repair updates.'),
          check:'order_id = Z-714 → case_id = RMA-024 → verify_sender',
        }],
        ['document',t('Wiadomość','Message'),t('„Podeślecie to?”','“Can you send it?”'),'Q-15 · review',t('Brakuje numeru sprawy i informacji, o co prosi nadawca. Pracownik prosi o doprecyzowanie.','The sender gave no case number or clear request. Staff ask for clarification.'),{
          rule:t('B-AI zostawia wiadomość Q-15 w kolejce obsługi i proponuje pytanie o numer zamówienia.','B-AI keeps message Q-15 in the support queue and drafts a request for the order number.'),
          guard:t('Pracownik zatwierdza pytanie. Do czasu potwierdzenia numeru wiadomość pozostaje bez przypisanej sprawy.','A team member approves the question. The message stays unassigned until the order number is confirmed.'),
          check:'Q-15 → missing(order_id) → manual_review',
        }],
      ],route:t('Rozdzielam pracę','Routing work'),
      rule:t('Każda wiadomość dostaje numer i właściciela. Niepewne zgłoszenie czeka w kolejce do oceny.','Assign a reference and an owner. Hold uncertain requests in a review queue.'),
      guard:t('Kadry dostają dokumenty kandydata. Pozostałe działy widzą jedynie przekazanie.','HR receives applicant documents. Other teams can see only the transfer.'),
      trace:'message_id → class → team_scope',action:t('Rozdziel pocztę','Route the inbox'),
      rows:[['FV-78',t('Faktura','Invoice'),t('Finanse','Finance')],['HR-03',t('Aplikacja','Application'),t('Kadry','HR')],['RMA-024',t('Reklamacja','Claim'),t('Obsługa','Support')]],
      measure:'Q-15',result:t('Czy to dotyczy zamówienia?','Is this about an order?'),
      note:t('Szkic pytania czeka na akceptację. Wiadomość zostaje u operatora.','A draft question awaits approval. The operator keeps the message.'),
      check:'confidence < min → manual_review',ask:t('Jak podzielić jedną skrzynkę między działy?','How do we split one inbox between teams?'),
    },
    packing:{
      title:t('Wysyłka','Shipping'),
      hook:t('Ile kosztuje powietrze w kartonie?','What does empty space cost?'),
      lead:t('B-AI wykrywa powtarzalny rozmiar w historii wysyłek. Do 240 z 300 paczek pasuje mniejszy karton.','B-AI spots a pattern in your dispatch history. A smaller carton fits 240 of 300 shipments.'),
      owner:'operations',metric:'surcharges',href:'paczki',
      inputs:[
        ['shopify','Shopify',t('300 wysyłek','300 dispatches'),'shipment_id · 300',t('B-AI łączy historię zamówień z pomiarami magazynu po numerze przesyłki. Duplikaty liczy raz.','B-AI matches order history to warehouse measurements by shipment ID and counts each parcel once.')],
        ['scanner',t('Pomiar towaru','Load scan'),dimensionLabel(boxes.load!),'load · 240/300',t('240 standardowych przesyłek ma taki sam wymiar towaru. W kartonie trzeba zostawić jeszcze po 1 cm ochrony z każdej strony.','240 standard shipments share the same load dimensions. Allow 1 cm of padding on every side.')],
        ['tariff',t('Umowa kurierska','Carrier terms'),t('Próg 50 cm','50 cm limit'),'fee · 3.40 PLN',t('Według przykładowej umowy przewoźnik dolicza 3,40 zł za bok powyżej 50 cm. Liczy się zewnętrzny wymiar paczki.','The sample contract adds PLN 3.40 when an outer side exceeds 50 cm.')],
        ['erp','A4G',t('Koszty i marża','Costs and margin'),'costs · by SKU',t('W takim wdrożeniu B-AI może uwzględnić koszty materiałów i marżę z A4G po uzgodnieniu dostępu do danych.','With access configured, B-AI can use materials costs and margin data from A4G in the recommendation.')],
        ['warehouse',t('Magazyn','Warehouse'),t('4 kartony','4 sizes'),'box · stock',t('B-AI sprawdza wnętrze dostępnych kartonów, czas pakowania i koszt uszkodzeń. Wyłącza 60 przesyłek wymagających innych warunków lub pomiaru.','B-AI checks interior dimensions, labour and expected damage costs. It sets aside 60 shipments with other requirements or missing measurements.')],
      ],route:t('Dobieram karton','Matching boxes'),
      rule:t('B-AI dopasowuje karton do zawartości z ochroną. Wybiera najniższy pełny koszt wśród pasujących rozmiarów.','B-AI fits the protected load into available cartons, then selects the lowest total cost among valid sizes.'),
      guard:t('Magazyn potwierdza zabezpieczenie przed zmianą standardu.','The warehouse verifies protection before adopting the new standard.'),
      trace:'shipment_id × rate_version × carton',action:t('Zobacz rekomendację','View recommendation'),
      rows:[['54 cm',t('Obecnie','Current'),cash(boxes.current.total/100,2)],['46 cm',t('Propozycja','Proposed'),cash(offer.price.total/100,2)],['Δ',t('Na paczkę','Per parcel'),cash(offer.delta/100,2)]],
      measure:cash(offer.subtotal/100),result:t('Potencjał w 30 dni','30-day potential'),
      note:t('Karton 46 × 35 × 26 cm dla 240 przesyłek. Szacunek netto przed kosztem wdrożenia.','Use 46 × 35 × 26 cm cartons for 240 shipments. Net estimate before implementation costs.'),
      check:'240 × 3.95 = 948 PLN',ask:t('Jak B-AI dobierze kartony na podstawie historii moich przesyłek?','How can B-AI recommend boxes from my shipping history?'),
    },
    bill:{
      title:t('Faktury','Invoices'),
      hook:t('Za którą dopłatę warto zapytać kuriera?','Which charge would you question?'),
      lead:t('Dwie paczki z jedną stawką. Tylko jedna przekroczyła wymiar.','Two parcels carry a fee. Only one crossed the size limit.'),
      owner:'finance',metric:'invoices',
      inputs:[
        ['ksef','KSeF',t('Faktura FV-78','Invoice FV-78'),'invoice_id · FV-78',t('Przykładowy dokument przewoźnika. Dostęp do plików wymaga upoważnienia.','Sample carrier invoice. Access to documents requires authorisation.')],
        ['gmail','Gmail',t('Specyfikacja','Line items'),'3 × parcel_id',t('W załączniku są numery paczek i naliczone kwoty. Ten sam numer faktury zostaje w jednym rozliczeniu.','The attachment lists parcel references and amounts. One invoice contributes to a single reconciliation.')],
        ['warehouse',t('Magazyn','Warehouse'),t('Skan 46 cm','46 cm scan'),'P-319 · 3.3 kg',t('Najdłuższy bok P-319 mieści się w limicie. Sprawdź dowód pomiaru u przewoźnika.','P-319 is within the size limit. Check the carrier’s measurement evidence.')],
        ['tariff',t('Umowa','Contract'),t('Stawka do 5 kg','Up to 5 kg'),'v1 · max 50 cm',t('W tym przykładzie 12,60 zł plus 0,80 zł za paliwo. Dopłata 3,40 zł za bok powyżej 50 cm.','The sample rate is PLN 12.60 plus PLN 0.80 fuel. A side over 50 cm adds PLN 3.40.')],
      ],route:t('Uzgadniam pozycje','Matching lines'),
      rule:t('Po numerze przesyłki zestawiamy fakturę, pomiar i wersję cennika z dnia wysyłki.','The parcel ID links the invoice and measurement to the tariff in effect on the shipping date.'),
      guard:t('Brak numeru lub stawki zatrzymuje rozliczenie. Finanse oceniają dowody i zatwierdzają zgłoszenie.','A missing ID or price pauses reconciliation. Finance reviews evidence and approves any claim.'),
      trace:'parcel_id → tariff_at(ship_date)',action:t('Sprawdź każdą pozycję','Check each line'),
      rows:[['P-318','54 cm',cash(16.8,2)],['P-319','46 cm',cash(16.8,2)],['P-320',t('Zwrot','Return'),cash(8,2)]],
      measure:cash(3.4,2),result:t('P-319 do wyjaśnienia','Review P-319'),
      note:t('Naliczono 16,80 zł. Z pomiaru wychodzi 13,40 zł. O uznaniu decyduje przewoźnik.','Billed PLN 16.80. Recorded dimensions suggest PLN 13.40. The carrier decides on any credit.'),
      check:'16.80 − (12.60 + 0.80)',ask:t('Jak wyłapać błędy na fakturach od kurierów?','How would we catch carrier invoice errors?'),
    },
    campaign:{
      title:t('Marketing','Marketing'),
      hook:t('Która reklama zostawia więcej pieniędzy?','Which campaign leaves more money?'),
      lead:t('Największą sprzedaż widać od razu. Dopiero zwroty i koszty zmieniają kolejność.','The sales leader is clear. Refunds and costs change the order.'),
      owner:'marketing',metric:'margin',inputs:[
        ['meta','Meta Ads',t('Koszty reklam','Ad spend'),'cost · campaign_id',t('Wydatki z kanału przypisujemy do kampanii po identyfikatorze i okresie rozliczeniowym.','Match spend to a campaign using its ID and billing period.')],
        ['googleads','Google Ads',t('Koszty kliknięć','Click costs'),'click · campaign_id',t('Zamówienie może pojawić się w dwóch raportach. Liczymy sprzedaż raz według uzgodnionego sposobu przypisania.','One order can appear in both ad reports. Count it once under an agreed attribution rule.')],
        ['store',t('Sklep','Shop'),cash(74000),'sales · net',t('Dwie kampanie przyniosły 42 tys. i 32 tys. zł sprzedaży netto przed zwrotami.','Two campaigns generated PLN 42,000 and PLN 32,000 in net sales before refunds.')],
        ['returns',t('Zwroty','Refunds'),cash(11000),'refund → order',t('Każdy rozliczony zwrot obciąża kampanię pierwotnego zamówienia.','Charge each settled refund to the campaign of the original order.')],
      ],route:t('Liczę marżę','Calculating margin'),
      rule:t('Od sprzedaży odejmujemy zwroty, koszt towaru, dostawy i reklamy.','Subtract refunds, goods, delivery and ad spend from sales.'),
      guard:t('Brak kosztu towaru zatrzymuje porównanie. Budżet zmienia osoba prowadząca kampanię.','A missing item cost blocks the comparison. The campaign owner controls the budget.'),
      trace:'order_id → attribution → contribution',action:t('Zobacz rachunek','Check the calculation'),
      rows:[['K-01',t('Nowi klienci','Acquisition'),cash(acq)],['K-02',t('Powroty','Repeat buyers'),cash(repeat)],['Σ',t('Po kosztach','Contribution'),cash(acq+repeat)]],
      measure:'+'+cash(repeat-acq),result:t('Przewaga K-02','K-02 leads'),
      note:t('Kampania powrotów sprzedała o 10 000 zł mniej. Po kosztach to ona wygrywa.','Repeat sales were PLN 10,000 lower. After costs this campaign leads.'),
      check:'5 900 − 1 400 = 4 500',ask:t('Które reklamy naprawdę zarabiają po zwrotach?','Which ads still make money after refunds?'),
    },
    stock:{
      title:t('Zakupy','Purchasing'),
      hook:t('Czy tańsza sztuka oznacza tańsze zamówienie?','Does a lower unit price mean a cheaper order?'),
      lead:t('Potrzeba 12 sztuk. Pierwszy dostawca sprzeda co najmniej 20.','You need 12 units. The first supplier requires at least 20.'),
      owner:'buying',metric:'supply',inputs:[
        ['erp','ERP',t('Potrzeba 12 szt.','12 units needed'),'qty · 12',t('Zapotrzebowanie uwzględnia otwarte rezerwacje i przyjęte dostawy.','The request accounts for open reservations and received stock.')],
        ['supplier',t('Hurtownia A','Supplier A'),cash(39)+' × 20','A · MOQ 20',t('Minimalnie 20 sztuk oraz 90 zł za transport. Czas dostawy wynosi cztery dni.','At least 20 units plus PLN 90 freight. Delivery takes four days.')],
        ['supplier',t('Hurtownia B','Supplier B'),cash(41)+' × 12','B · MOQ 10',t('Minimum 10. Dostawa za 25 zł w jeden dzień.','Minimum of 10. One-day delivery costs PLN 25.')],
        ['supplier',t('Hurtownia C','Supplier C'),t('Tylko 4 szt.','Only 4 units'),'C · stock 4',t('Cena 37 zł dotyczy produktu, którego nie ma w potrzebnej ilości.','The lowest quote of PLN 37 does not cover the required quantity.')],
      ],route:t('Sprawdzam dostępność','Checking stock'),
      rule:t('Najpierw odrzucamy oferty bez wystarczającego stanu. Porównujemy wydatek za cały zakup z dostawą.','Exclude offers with insufficient stock. Compare total cash outlay including freight.'),
      guard:t('Sprawdź aktualność ceny i stan przed zamówieniem. Zakup zatwierdza pracownik.','Check price validity and current stock. A buyer approves the order.'),
      trace:'qty ≤ stock ∧ max(qty, MOQ) × price',action:t('Porównaj dostawców','Compare suppliers'),
      rows:[['A',t('20 sztuk','20 units'),cash(a.cash)],['B',t('12 sztuk','12 units'),cash(b.cash)],['C',t('4 sztuki','4 units'),t('Za mało','Short')]],
      measure:cash(a.cash-b.cash),result:t('Mniejszy wydatek dziś','Less cash today'),
      note:t('Wariant B pokrywa potrzebę. Wariant A zostawia na półce osiem dodatkowych sztuk.','B meets demand. A leaves eight extra units on the shelf.'),
      check:'(20 × 39 + 90) − (12 × 41 + 25)',ask:t('Czy mogę porównać cenniki z minimalną ilością zamówień?','Can I compare suppliers including minimum orders?'),
    },
    quality:{
      title:t('Serwis','Service'),
      hook:t('Jedna usterka czy cała partia?','A single fault or a whole batch?'),
      lead:t('W trzech opisach klienci innymi słowami zgłaszają brak przepływu.','Three people describe a loss of flow in different words.'),
      owner:'operations',metric:'returns',inputs:[
        ['service',t('Serwis','Service desk'),t('Brak przepływu','No flow'),'issue · E7',t('Serwisant potwierdza objaw i sprawdza duplikaty.','The technician confirms the symptom and checks for duplicates.')],
        ['scanner',t('Numery seryjne','Serial numbers'),t('Partia E7-B','Batch E7-B'),'serial → batch_id',t('Numer seryjny pozwala odnieść zgłoszenie do dostawy.','The serial number ties a claim to the delivery.')],
        ['erp','ERP',t('40 sprzedanych','40 sold'),'sales · E7-B',t('Porównujemy dwa okresy o takim samym czasie użytkowania produktu.','Compare batches over equal periods of use.')],
      ],route:t('Grupuję objawy','Grouping issues'),
      rule:t('Liczy się liczba różnych urządzeń z objawem w stosunku do sprzedaży partii.','Count distinct affected units relative to units sold in each batch.'),
      guard:t('Sygnał wymaga sprawdzenia. Dopiero serwis i osoba odpowiedzialna za jakość podejmują decyzję.','A technician and the quality lead check the signal before taking any action.'),
      trace:'distinct(serial) ÷ sold[batch_id]',action:t('Sprawdź partię','Check the batch'),
      rows:[['E7-A',t('Poprzednia','Previous'),'1 / 42'],['E7-B',t('Obecna','Current'),'3 / 40'],['E7-B',t('Udział','Rate'),t('7,5%','7.5%')]],
      measure:'E7-B',result:t('Zadanie dla serwisu','For inspection'),
      note:t('Sprawdź numery seryjne, protokoły i przyczyny. Mała próba nie rozstrzyga o wadzie całej partii.','Check serial numbers, reports and causes. This small sample does not establish a batch defect.'),
      check:'sample → human_review',ask:t('Jak wykryć powtarzające się usterki jednej partii?','How can we spot recurring faults in a batch?'),
    },
    quote:{
      title:t('Sprzedaż','Sales'),
      hook:t('Co obiecaliśmy klientowi w piątek?','What did we promise on Friday?'),
      lead:t('Klient czeka na konkretny kolor. Na stanie jest podobny wariant.','The buyer needs one colour. A similar variant is available.'),
      owner:'sales',metric:'leads',inputs:[
        ['whatsapp','WhatsApp',t('Czarny filtr','Black filter'),'lead · Z-702',t('Klient pytał o czarny F-24 do E7. Sprzedawca miał wrócić z informacją.','The customer needs a black F-24 for the E7. Sales promised an update.')],
        ['crm','CRM',t('Kontakt w piątek','Follow up Friday'),'Z-702 · due_at',t('Termin minął. Otwarta oferta ma opiekuna i kolejny krok.','The date passed. The open quote has an owner and a next step.')],
        ['allegro','Allegro',t('Wariant F-24','F-24 variant'),'variant · black',t('Ogłoszenie innego koloru nie potwierdza dostępności. Sprawdź wariant u dostawcy.','A listing in another colour is insufficient. Verify the variant with the supplier.')],
        ['warehouse',t('Magazyn','Warehouse'),t('0 dostępnych','0 available'),'available · 0',t('Brak wolnych sztuk. Zaproponuj kontakt po potwierdzeniu dostawy.','No stock is available. Offer to follow up after confirming the delivery date.')],
      ],route:t('Pilnuję ofert','Tracking quotes'),
      rule:t('Do rozmowy dołączamy stan dokładnego wariantu oraz termin obiecanej odpowiedzi.','Link the exact variant, available stock and promised contact date.'),
      guard:t('Bez potwierdzenia dostawy odpowiedź nie zawiera obietnicy wysyłki.','The draft makes no shipping promise without a confirmed date.'),
      trace:'quote → product_id + colour → ATP',action:t('Sprawdź wariant','Check the variant'),
      rows:[['E7',t('Model','Model'),'F-24'],['F-24',t('Czarny','Black'),'0'],['Z-702',t('Odpowiedź','Reply'),t('Po terminie','Overdue')]],
      measure:'Z-702',result:t('Wróć do klienta','Follow up now'),
      note:t('„Sprawdzam termin dostawy czarnego filtra. Czy mogę zaproponować inny kolor?”','“I’m checking when the black filter arrives. Would you consider another colour?”'),
      check:'stock = 0 → draft_only',ask:t('Jak pilnować otwartych ofert i terminów odpowiedzi?','How can I track open quotes and follow-ups?'),
    },
    hiring:{
      title:t('Kadry','HR'),
      hook:t('Kto dostał załącznik z CV?','Who got the CV attachment?'),
      lead:t('Dokument kandydata trafił na ogólny adres firmy.','An application arrived at the company’s main address.'),
      owner:'hr',metric:'jobs',inputs:[
        ['gmail','Gmail',t('Zgłoszenie HR-03','Application HR-03'),'HR-03 · private',t('Rozpoznanie tematu pozwala przekazać zgłoszenie do uprawnionej kolejki.','The subject helps route the application to authorised staff.')],
        ['app',t('Formularz','Form'),t('Numer ogłoszenia','Job reference'),'job_id',t('Identyfikator ogłoszenia pozwala przypisać zgłoszenie właściwej osobie.','The job reference identifies the recruiting team.')],
        ['calendar',t('Kalendarz','Calendar'),t('Wolne terminy','Open times'),'slots · free',t('Rekruter może wskazać terminy, nie ujawniając pozostałych spotkań.','Recruiters share available slots without exposing other appointments.')],
      ],route:t('Wyznaczam odbiorcę','Finding the team'),
      rule:t('W widoku obsługi zostaje numer i informacja o przekazaniu. Kadry otrzymują dostęp do zgłoszenia.','Support retains a reference and transfer status. Only HR gets access to the application.'),
      guard:t('Rekruter ocenia aplikację. System porządkuje dokumenty i terminy.','A recruiter assesses the application. The system organises documents and dates.'),
      trace:'job_id → HR_scope → access_log',action:t('Sprawdź widoczność','Check visibility'),
      rows:[['HR-03',t('Temat','Subject'),t('Praca','Job')],['CV',t('Dokument','File'),t('Kadry','HR')],['CRM',t('Kopiowanie','Copying'),t('Blokada','Blocked')]],
      measure:'HR-03',result:t('Tylko dla kadr','HR only'),note:t('Opiekun potwierdzi przyjęcie. Wspólny panel może pokazać liczbę zgłoszeń w uprawnionym widoku.','HR confirms receipt. An authorised dashboard can show aggregate counts.'),
      check:'candidate_file → private',ask:t('Co zrobić z CV na wspólnej skrzynce?','How should we handle a CV sent to a shared inbox?'),
    },
    payments:{
      title:t('Płatności','Payments'),
      hook:t('Prowizja czy brak pieniędzy w kasie?','A processing fee or missing cash?'),
      lead:t('Dwie wpłaty różnią się od sprzedaży. Jedną różnicę wyjaśnia prowizja.','Two receipts differ from sales. A processing fee explains one.'),
      owner:'finance',metric:'revenue',inputs:[
        ['store',t('Sklep','Web store'),cash(380),'order · 380',t('Wartość zamówienia online przed prowizją operatora.','Value of an online order before payment processing fees.')],
        ['stripe',t('Operator płatności','Payments'),cash(375),'payout · 375',t('Przykładowy operator potrącił 5 zł z rozliczenia. Stawka jest wymyślona.','The sample processor deducted PLN 5. This is a fictional fee.')],
        ['document',t('Raport kasowy','Till report'),cash(260),'sale · 260',t('Sprzedaż z odbiorem i płatnością gotówkową.','A customer paid cash at collection.')],
        ['erp',t('Zamknięcie kasy','Cash count'),cash(250),'cash · 250',t('Tyle gotówki policzono przy zamknięciu. Sprawdź operacje kasowe.','Cash counted at close. Review the till movements.')],
      ],route:t('Uzgadniam wpłaty','Matching receipts'),
      rule:t('Każda metoda płatności ma osobny sposób porównania. Prowizję dopisujemy wyłącznie do właściwej transakcji.','Reconcile each payment channel separately. Attach fees only to their own transactions.'),
      guard:t('Rozbieżność trafia do księgowości. Pracownik weryfikuje przyczynę i decyduje o zapisie.','Finance checks the cause and approves any entry.'),
      trace:'payment_id + payout_id → variance',action:t('Sprawdź rozliczenia','Review payments'),
      rows:[['Web',t('Wpłata','Payout'),cash(375)],['Web',t('Prowizja','Fee'),cash(5)],['POS',t('Gotówka','Cash'),cash(250)]],
      measure:cash(10),result:t('Sprawdź zamknięcie kasy','Check till close'),
      note:t('Online wszystko się zgadza. Przy odbiorze sprzedaż wyniosła 260 zł, a w kasie policzono 250 zł.','Online receipts reconcile. At collection, sales totalled PLN 260 and the till held PLN 250.'),
      check:'260 − 250 = 10',ask:t('Jak porównywać wpłaty z zamówieniami?','How do we match payments to orders?'),
    }
  }
}
