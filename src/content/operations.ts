import type { Example } from "../lib/bai/factory"

export type Region = "pl" | "en"
export type Domain = "sales" | "finance" | "supply" | "support"
type Values = Record<Region,string>
export type Area = {
  scene: Example
  domain: Domain
  slug: Values
  name: Values
  draft: Values
  opening: Values
  next: Values
  sample: [number,number,number,number]
}

// All public handoffs use a short identifier. No customer data is copied into URLs.
export const workflowIndex = {
  claims: {
    scene: "cases", domain: "support", sample: [400,9,3,60],
    slug: { pl: "system-do-obslugi-reklamacji", en: "complaint-management-software" },
    name: { pl: "Reklamacje i RMA", en: "Complaints and RMAs" },
    draft: { pl: "Co musi mieć system do obsługi reklamacji z Allegro, sklepu i poczty?", en: "How can we handle warranty claims from our store, marketplace and email together?" },
    opening: { pl: "Jedna sprawa może mieć dziesięć wiadomości. Ustawmy kolejkę według najbliższego terminu i przypiszmy każdej sprawie opiekuna. Po potwierdzeniu tożsamości klient zobaczy ostatni uzgodniony status.", en: "One case can have ten messages. Give each case one owner and sort by its next deadline. Once verified, the customer can see the last confirmed update." },
    next: { pl: "Co zabiera więcej czasu, ustalenie terminu czy zebranie rozmów?", en: "Which takes longer, checking deadlines or finding earlier messages?" },
  },
  repairs: {
    scene: "quality", domain: "support", sample: [120,14,7,78],
    slug: { pl: "program-do-obslugi-serwisu", en: "repair-order-software" },
    name: { pl: "Serwis i naprawy", en: "Repairs and service" },
    draft: { pl: "Jak powiązać usterkę urządzenia, test serwisu i odbiór sprzętu?", en: "How do we link a device fault, a bench test and collection?" },
    opening: { pl: "Przy przyjęciu sprzętu warto połączyć numer seryjny z objawem zgłoszonym przez klienta. Serwisant potwierdza wynik próby. Dopiero wtedy zespół proponuje naprawę lub odbiór.", en: "When a device arrives, link its serial number to the reported symptom. A technician confirms the bench result before anyone offers a repair or collection." },
    next: { pl: "Co zwykle trzeba ustalić po otwarciu paczki?", en: "What does a technician still need to find out after opening the parcel?" },
  },
  returns: {
    scene: "cases", domain: "support", sample: [380,7,4,58],
    slug: { pl: "program-do-obslugi-zwrotow", en: "returns-management-software" },
    name: { pl: "Zwroty do magazynu", en: "Returns and refunds" },
    draft: { pl: "Jak odróżnić zwrot od reklamacji i sprawdzić, co naprawdę wróciło?", en: "How can we separate returns from claims and verify each item on arrival?" },
    opening: { pl: "Zestawmy pozycje ze zgłoszenia ze skanami magazyniera. Dwie paczki z jednego zamówienia mogą wrócić osobno. Decyzję o kwocie zwrotu podejmuje uprawniona osoba.", en: "Match the items on the request with warehouse scans. Two boxes from one order can arrive separately. An authorised person decides the refund amount." },
    next: { pl: "Czy dostajecie od magazynu informację o każdej pozycji, czy tylko o paczce?", en: "Does your warehouse report individual items or just the parcel?" },
  },
  invoices: {
    scene: "bill", domain: "finance", sample: [600,6,2,70],
    slug: { pl: "obieg-faktur-kosztowych", en: "invoice-approval-workflow" },
    name: { pl: "Obieg faktur", en: "Invoice approvals" },
    draft: { pl: "Jak połączyć faktury z KSeF i e-maila z akceptacją kosztu w ERP?", en: "How can we bring e-invoices and emailed invoices into one ERP approval workflow?" },
    opening: { pl: "Najpierw rozpoznajmy tę samą fakturę w różnych kanałach. Powiążmy ją z zamówieniem, potwierdzeniem odbioru i osobą akceptującą wydatek. Rozbieżności trafią do osobnej kolejki.", en: "Detect copies of the same invoice across channels. Match each one to a purchase order, receipt and named approver. Any discrepancy goes to a separate review queue." },
    next: { pl: "Co czeka najdłużej, potwierdzenie dostawy czy zgoda na koszt?", en: "Which takes longer, a receipt confirmation or cost approval?" },
  },
  payments: {
    scene: "payments", domain: "finance", sample: [750,4,1.5,65],
    slug: { pl: "monitorowanie-platnosci", en: "payment-reconciliation" },
    name: { pl: "Wpłaty i należności", en: "Payments and receivables" },
    draft: { pl: "Jak dopasować częściowe wpłaty i wstrzymać błędne przypomnienia o płatnościach?", en: "How can we match partial payments and hold reminders when a balance is disputed?" },
    opening: { pl: "Przed przypomnieniem sprawdźmy datę ostatniego wyciągu, rozliczone wpłaty, korekty i otwarte spory. Przy kilku możliwych dokumentach księgowość zatwierdza przypisanie.", en: "Check when the bank feed was last updated, then review cleared payments, credit notes and disputes. Finance approves ambiguous matches." },
    next: { pl: "Które wpłaty najczęściej wymagają ręcznego przypisania?", en: "Which payments do you most often match by hand?" },
  },
  spend: {
    scene: "bill", domain: "finance", sample: [180,12,5,85],
    slug: { pl: "analiza-kosztow-firmy", en: "business-cost-analysis" },
    name: { pl: "Koszty firmy", en: "Operating costs" },
    draft: { pl: "Jak sprawdzić, dlaczego koszty na fakturach rosną szybciej niż sprzedaż?", en: "How can we find out why invoice costs are growing faster than sales?" },
    opening: { pl: "Rozłóżmy zmianę na cenę jednostkową, liczbę usług i nowe opłaty. Porównamy dwa okresy na tych samych warunkach, a każdą różnicę będzie można prześledzić do dokumentu.", en: "Separate unit price, usage and newly introduced fees. Compare equivalent periods and trace each difference back to a source document." },
    next: { pl: "Który koszt najtrudniej Wam wyjaśnić przy zamknięciu miesiąca?", en: "Which cost is hardest to explain at month end?" },
  },
  contracts: {
    scene: "bill", domain: "finance", sample: [35,18,6,90],
    slug: { pl: "terminy-umow-i-abonamentow", en: "contract-renewal-tracking" },
    name: { pl: "Umowy i abonamenty", en: "Contracts and renewals" },
    draft: { pl: "Czy można połączyć terminy wypowiedzenia umów z fakturami za abonamenty?", en: "Can we connect contract notice dates with recurring invoices?" },
    opening: { pl: "Zacznijmy od rejestru aktywnych umów, terminów i opiekunów. Przed kolejnym okresem opiekun zobaczy ostatnie opłaty i będzie mógł zdecydować, czy wrócić do negocjacji.", en: "Start with active agreements, notice dates and owners. Ahead of renewal, the owner sees recent charges and decides whether to renegotiate." },
    next: { pl: "Gdzie dziś zapisujecie ostatni dzień na wypowiedzenie umowy?", en: "Where do you currently record the final day for giving notice?" },
  },
  parcels: {
    scene: "packing", domain: "supply", sample: [1500,2,0.5,58],
    slug: { pl: "audyt-faktur-kurierskich", en: "parcel-invoice-audit" },
    name: { pl: "Dopłaty kurierskie", en: "Carrier surcharges" },
    draft: { pl: "Jak sprawdzić dopłaty kurierskie za gabaryt i koszt każdej paczki?", en: "How can we check dimensional surcharges and the cost of each parcel?" },
    opening: { pl: "Połączmy numer listu z pomiarem paczki i właściwą wersją cennika. Brak wymiaru oznacza potrzebę sprawdzenia. Dopłatę uznajemy za odzyskaną dopiero po uzgodnionej korekcie.", en: "Match the tracking number to the parcel measurements and the right tariff version. Flag missing dimensions. Count a recovery only after a confirmed credit." },
    next: { pl: "Które dopłaty pojawiają się najczęściej na rozliczeniu?", en: "Which surcharges show up most often on the carrier statement?" },
  },
  margin: {
    scene: "campaign", domain: "sales", sample: [340,7,3,75],
    slug: { pl: "rentownosc-zamowien", en: "order-profitability" },
    name: { pl: "Marża po zwrotach", en: "Margin after returns" },
    draft: { pl: "Czy można pokazać marżę zamówienia po reklamach, prowizji i zwrotach?", en: "Can we see order margin after ad spend, commission and returns?" },
    opening: { pl: "Najpierw wybierzmy grupę zamówień z zakończonym okresem obserwacji zwrotów. Do przychodu po zwrotach dopasujmy koszt towaru, dostawy, prowizji i pozyskania. Pokażmy też braki danych.", en: "Start with a group of orders whose return window has closed. Match revenue after refunds with product, delivery, commission and acquisition costs. Show any gaps in coverage." },
    next: { pl: "Dla którego kanału najtrudniej dziś ustalić rzeczywistą marżę?", en: "Which sales channel is hardest to measure for profitability?" },
  },
  inventory: {
    scene: "stock", domain: "supply", sample: [600,4,1,62],
    slug: { pl: "synchronizacja-stanow-magazynowych", en: "inventory-sync" },
    name: { pl: "Dostępność towaru", en: "Available stock" },
    draft: { pl: "Jak synchronizować stan magazynu i rezerwacje, zanim złożę zamówienie u dostawcy?", en: "How can stock reservations stay in sync before I place a new supplier order?" },
    opening: { pl: "Od stanu fizycznego oddzielmy rezerwacje i sztuki zablokowane. Ostatniej dostępnej sztuki nie można obiecać dwóm klientom. Potwierdzeniem sprzedaży jest skuteczna rezerwacja w systemie stanów.", en: "Separate reservations and blocked units from physical stock. Two buyers cannot both be promised the last unit. Only a successful reservation in the inventory system confirms availability." },
    next: { pl: "Który system jako pierwszy potwierdza rezerwację sztuki?", en: "Which system first confirms that a unit has been reserved?" },
  },
  orders: {
    scene: "quote", domain: "sales", sample: [480,11,4,65],
    slug: { pl: "automatyzacja-zamowien", en: "sales-order-automation" },
    name: { pl: "Zamówienia B2B", en: "B2B orders" },
    draft: { pl: "Jak przejść od zaakceptowanej oferty do zamówienia bez przepisywania pozycji?", en: "How do I turn an accepted sales quote into an order without retyping the lines?" },
    opening: { pl: "Połączmy wersję zaakceptowanej oferty z listą produktów i warunkami dostawy. Gdy numer zamówienia już istnieje albo klient zmienił ilość, handlowiec zobaczy dokładną różnicę.", en: "Connect the accepted quote version to product lines and delivery terms. If a purchase order already exists or quantities have changed, sales sees the precise difference." },
    next: { pl: "Jak klient potwierdza u Was ostatnią wersję zamówienia?", en: "How does the customer confirm the final order version today?" },
  },
  inbox: {
    scene: "mailroom", domain: "support", sample: [900,5,2,62],
    slug: { pl: "wielojezyczna-obsluga-klienta", en: "multilingual-customer-support" },
    name: { pl: "Wiadomości w kilku językach", en: "Multilingual support" },
    draft: { pl: "Czy można zebrać wiadomości z kilku kanałów i odpowiadać po polsku i niemiecku?", en: "Can a shared inbox handle customer conversations in Polish and German?" },
    opening: { pl: "Język odpowiedzi możemy wybrać na podstawie rozmowy. Zespół widzi oryginał, propozycję odpowiedzi i potwierdzony stan zamówienia. Warunki sprzedaży zależą też od rynku zakupu.", en: "Select the reply language from the conversation. Show the original, a proposed response and verified order status. Check the market of purchase before applying any terms." },
    next: { pl: "W którym języku lub kanale czeka się najdłużej na odpowiedź?", en: "Which language or channel has the longest wait for a reply?" },
  },
  leads: {
    scene: "quote", domain: "sales", sample: [260,8,2,74],
    slug: { pl: "integracja-formularzy-z-crm", en: "web-form-crm-integration" },
    name: { pl: "Formularze i CRM", en: "Forms and CRM" },
    draft: { pl: "Jak połączyć formularze z CRM, żeby każde zapytanie o ofertę miało opiekuna?", en: "How can we connect web forms to our CRM and assign every sales enquiry?" },
    opening: { pl: "Każde zgłoszenie dostaje swój identyfikator, źródło i termin pierwszego kontaktu. Jeśli zapis w CRM się nie potwierdzi, zespół zobaczy pozycję do ponowienia.", en: "Each enquiry receives an ID, a source and a first response target. If the CRM does not confirm the write, the team sees an item to retry." },
    next: { pl: "Do którego programu powinno trafić pierwsze zapytanie?", en: "Which system should receive a new sales enquiry?" },
  },
  quality: {
    scene: "quality", domain: "supply", sample: [65,26,12,86],
    slug: { pl: "reklamacje-do-dostawcow", en: "supplier-quality-claims" },
    name: { pl: "Jakość dostaw", en: "Supplier quality" },
    draft: { pl: "Jak wykryć, że usterki powtarzają się w jednej partii produktów?", en: "How do we find repeated faults in one batch of products?" },
    opening: { pl: "Połączmy potwierdzone usterki z numerami partii i liczbą sprzedanych sztuk. Kontrola jakości ocenia, czy próbka wystarcza do zgłoszenia sprawy dostawcy.", en: "Match confirmed faults to batch numbers and units sold. The quality team checks whether there is enough evidence to open a supplier case." },
    next: { pl: "Czy numery partii są dostępne przy zgłoszeniu, czy dopiero w magazynie?", en: "Can you see batch numbers on the ticket, or only in the warehouse?" },
  },
  buying: {
    scene: "stock", domain: "supply", sample: [125,15,7,80],
    slug: { pl: "zamowienia-do-dostawcow", en: "purchase-order-automation" },
    name: { pl: "Zakupy i dostawcy", en: "Purchasing" },
    draft: { pl: "Jak porównać cenniki dostawców, minima zakupowe i koszty dostawy?", en: "How can we compare supplier prices, minimum orders and delivery costs?" },
    opening: { pl: "Policzmy koszt dostarczenia wymaganej liczby sztuk w terminie. Tańszy produkt może wymagać zakupu większej partii. Pokażmy koszt dodatkowych sztuk i czas, na jaki zajmą magazyn.", en: "Calculate the cost of receiving the required quantity on time. A lower unit price can come with a bigger minimum order. Show the extra spend and the time those units could occupy storage." },
    next: { pl: "Co decyduje o wyborze, cena, termin czy ilość dostępnego miejsca?", en: "Which matters most when choosing a supplier, price, timing or storage space?" },
  },
  acquisition: {
    scene: "campaign", domain: "sales", sample: [180,12,5,85],
    slug: { pl: "pozyskiwanie-klientow-b2b", en: "b2b-lead-generation" },
    name: { pl: "Pozyskiwanie klientów B2B", en: "B2B lead generation" },
    draft: { pl: "Jak pozyskiwać klientów i sprawdzać, które źródła przynoszą sprzedaż?", en: "How can we attract customers and see which sources generate sales?" },
    opening: { pl: "B-AI łączy formularze z CRM, rozpoznaje powtórne zapytania i pokazuje, które źródła kończą się opłaconym zamówieniem. Handlowiec dostaje temat, historię i termin kontaktu.", en: "B-AI connects forms to your CRM, spots repeat enquiries and shows which sources lead to paid orders. Sales gets the request, its history and a follow-up date." },
    next: { pl: "Skąd trafiają wartościowe zapytania i po czym rozpoznajesz sprzedaż?", en: "Which channels bring in qualified enquiries and how do you recognise a sale?" },
  },
  transport: {
    scene: "packing", domain: "supply", sample: [520,7,3,69],
    slug: { pl: "program-do-zlecen-transportowych", en: "transport-order-management" },
    name: { pl: "Zlecenia transportowe", en: "Transport orders" },
    draft: { pl: "Jak uprzedzić odbiorcę o spóźnieniu, zanim sam zadzwoni do dyspozytora?", en: "How can we warn customers about delays before they call dispatch?" },
    opening: { pl: "B-AI porównuje pozycję pojazdu z oknem dostawy, sprawdza następny postój i wskazuje zagrożone zlecenia. Dyspozytor może od razu zaproponować odbiorcy nowy termin.", en: "B-AI compares vehicle location with the delivery window, checks the next stop and flags orders at risk. Dispatch can offer the customer a new slot straight away." },
    next: { pl: "Czy najwięcej czasu zajmuje przyjęcie zlecenia, ustalenie pozycji auta czy potwierdzenie rozładunku?", en: "Which takes longest, booking a job, locating a vehicle or confirming delivery?" },
  },
  routes: {
    scene: "packing", domain: "supply", sample: [160,25,11,76],
    slug: { pl: "program-do-planowania-tras", en: "delivery-route-planning" },
    name: { pl: "Planowanie tras", en: "Route planning" },
    draft: { pl: "Jak optymalizować trasy dostaw z oknami czasowymi i postojami?", en: "How can we optimise routes with delivery windows and required stops?" },
    opening: { pl: "Dyspozytor może zobaczyć trasę, czas obsługi każdego punktu i zapas do następnej dostawy. Gdy nie da się spełnić wszystkich ograniczeń, otrzyma listę zleceń do ponownego uzgodnienia.", en: "Dispatch can see a route, service time at each stop and remaining slack. If all constraints cannot be met, the team gets a shortlist of deliveries to reschedule." },
    next: { pl: "Co częściej zmienia plan, korki, waga ładunku czy godziny przyjęć?", en: "What changes your plans most often, traffic, payload limits or customer hours?" },
  },
  packaging: {
    scene: "packing", domain: "supply", sample: [300,4,1,55],
    slug: { pl: "optymalizacja-kosztow-wysylki", en: "shipping-cost-optimisation" },
    name: { pl: "Dobór opakowań", en: "Packaging selection" },
    draft: { pl: "Jak automatycznie dobrać kartony do produktów i stawek kurierskich?", en: "How can we choose boxes automatically using product sizes and carrier rates?" },
    opening: { pl: "Po połączeniu wymiarów towaru z cennikiem przewoźnika B-AI sam wykrywa powtarzalne dopłaty. Proponuje opakowanie z miejscem na zabezpieczenie i pokazuje koszt zmiany.", en: "B-AI matches load dimensions to the carrier tariff and detects recurring surcharges. It suggests a carton with enough protection and shows the cost impact." },
    next: { pl: "Czy magazyn ma wymiary zapakowanego towaru i kartonu, czy tylko etykietę wysyłkową?", en: "Does your warehouse record both the load and carton measurements, or only the shipping label?" },
  },
  quotes: {
    scene: "quote", domain: "sales", sample: [120,22,10,88],
    slug: { pl: "program-do-ofertowania", en: "sales-quoting-software" },
    name: { pl: "Ofertowanie i wyceny", en: "Sales quotes" },
    draft: { pl: "Jak przygotować ofertę z wiadomości i przypilnować powrotu do klienta?", en: "How can we quote from an enquiry and follow up on time?" },
    opening: { pl: "B-AI zbiera wymagania z korespondencji, sprawdza stawki i dostępność, przygotowuje ofertę oraz pilnuje następnego kontaktu. Rabat poniżej ustalonej marży trafia do kierownika.", en: "B-AI gathers requirements from the conversation, checks pricing and availability, drafts a quote and tracks follow-up. Deals below your margin floor go to a manager." },
    next: { pl: "Gdzie dziś sprawdzasz aktualne stawki i kto może zatwierdzić rabat?", en: "Where do you check current rates and who can approve a discount?" },
  },
  production: {
    scene: "stock", domain: "supply", sample: [80,28,12,90],
    slug: { pl: "program-do-planowania-produkcji", en: "production-scheduling-software" },
    name: { pl: "Planowanie produkcji", en: "Production scheduling" },
    draft: { pl: "Jak ułożyć plan produkcji, gdy dostawca przesuwa termin?", en: "How can we adjust production when a supplier changes the delivery date?" },
    opening: { pl: "B-AI porównuje plan zleceń, dostępność maszyn, dokumentację i terminy dostaw. Wskazuje brakujący materiał i proponuje kolejność prac, którą zatwierdza planista.", en: "B-AI checks orders against machine availability, drawings and material arrivals. It flags a missing part and suggests a sequence for the planner to approve." },
    next: { pl: "Które ograniczenie częściej opóźnia zlecenia, dostępność ludzi, materiały czy maszyny?", en: "What delays orders most often, staffing, materials or machines?" },
  },
  field: {
    scene: "quality", domain: "supply", sample: [190,15,7,78],
    slug: { pl: "program-do-zarzadzania-serwisem-terenowym", en: "field-service-scheduling" },
    name: { pl: "Serwis terenowy", en: "Field service scheduling" },
    draft: { pl: "Jak planować wizyty serwisantów z uwzględnieniem części i dojazdu?", en: "How can we plan field visits around parts and travel time?" },
    opening: { pl: "B-AI zestawia terminy, kompetencje, trasę i części w samochodzie. Ekipa dostaje opis urządzenia i historię prac, a koordynator propozycję terminu do zatwierdzenia.", en: "B-AI checks availability, skills, travel time and parts on the van. The crew gets the service history, and dispatch gets a time slot to confirm." },
    next: { pl: "Czy dyspozytor zna stan części w samochodzie każdej ekipy?", en: "Can dispatch see the parts in each service vehicle?" },
  },
  appointments: {
    scene: "mailroom", domain: "support", sample: [300,6,2,58],
    slug: { pl: "program-do-rezerwacji-wizyt", en: "appointment-booking-software" },
    name: { pl: "Rezerwacje i terminarze", en: "Appointments and calendars" },
    draft: { pl: "Jak odzyskać odwołane wizyty i ograniczyć puste terminy?", en: "How can we fill cancellations and reduce no-shows?" },
    opening: { pl: "B-AI obsługuje zapytania, sprawdza kalendarze, tworzy listę oczekujących i wysyła uzgodnione przypomnienia. Rezerwację potwierdza po ponownym sprawdzeniu dostępności.", en: "B-AI answers enquiries, checks calendars, maintains a waitlist and sends agreed reminders. It checks availability again before confirming any booking." },
    next: { pl: "Kto dziś obdzwania osoby z listy oczekujących po odwołaniu wizyty?", en: "Who contacts the waiting list when someone cancels today?" },
  },
  hr: {
    scene: "hiring", domain: "support", sample: [18,50,20,78],
    slug: { pl: "program-do-onboardingu-pracownikow", en: "employee-onboarding-software" },
    name: { pl: "Onboarding pracowników", en: "Employee onboarding" },
    draft: { pl: "Jak przygotować onboarding pracownika i dopilnować nadawania uprawnień?", en: "How can we organise onboarding and track access approvals?" },
    opening: { pl: "B-AI wysyła zatwierdzone instrukcje, pilnuje obiegu dokumentów i przydziela zadania do kadr, IT oraz przełożonego. Dostęp do akt pozostaje ograniczony do osób uprawnionych.", en: "B-AI sends approved instructions, tracks paperwork and assigns tasks to HR, IT and managers. Only authorised staff can see personnel records." },
    next: { pl: "Jakie zgody najczęściej blokują pierwszy dzień pracy?", en: "Which approvals tend to hold up a new starter?" },
  },
  documentation: {
    scene: "quote", domain: "finance", sample: [140,14,6,72],
    slug: { pl: "program-do-obiegu-dokumentow", en: "document-approval-workflow" },
    name: { pl: "Obieg dokumentów", en: "Document approvals" },
    draft: { pl: "Jak pilnować terminów i zmian w umowach z różnych folderów?", en: "How do we track dates and changes across different folders?" },
    opening: { pl: "B-AI zestawia wersje, pokazuje konkretne fragmenty i przypomina o końcu okresu wypowiedzenia. Osoba odpowiedzialna zatwierdza uzgodnienia i wybiera wersję do podpisu.", en: "B-AI compares versions, points out changed clauses and tracks notice deadlines. The contract owner approves the terms and chooses the version to sign." },
    next: { pl: "Gdzie zatrzymują się dokumenty i kto może je zatwierdzić podczas urlopu?", en: "Where do documents get stuck and who can sign off during leave?" },
  },
  projects: {
    scene: "bill", domain: "finance", sample: [95,24,12,92],
    slug: { pl: "program-do-rozliczania-budowy", en: "construction-cost-control" },
    name: { pl: "Koszty budowy", en: "Construction cost control" },
    draft: { pl: "Jak śledzić koszty budowy i prace dodatkowe w trakcie inwestycji?", en: "How can we track job costs and changes as construction progresses?" },
    opening: { pl: "B-AI zestawia kosztorys z zamówieniami, fakturami i protokołami robót. Pokazuje dodatkowy zakres wymagający akceptacji, zanim pojawi się w rozliczeniu inwestycji.", en: "B-AI compares the estimate against purchase orders, invoices and site reports. It flags work that needs approval before it reaches the final account." },
    next: { pl: "Jak kierownik łączy dziś zakup z konkretnym etapem i aneksem do umowy?", en: "How does the site manager match a purchase to a specific stage and variation?" },
  },
  reporting: {
    scene: "campaign", domain: "finance", sample: [30,60,18,95],
    slug: { pl: "automatyczne-raporty-zarzadcze", en: "automated-management-reporting" },
    name: { pl: "Raporty zarządcze", en: "Management reporting" },
    draft: { pl: "Czy mogę codziennie dostawać krótki raport o odchyleniach kosztów i marży?", en: "Can I get a daily briefing on unusual costs and changes in margin?" },
    opening: { pl: "B-AI zestawia marżę po zwrotach, kosztach dostaw i prowizjach. Rano dostajesz listę odchyleń, produkty odpowiedzialne za zmianę i kwoty, które możesz sprawdzić w źródłach.", en: "B-AI compares margin after returns, delivery and fees. A daily briefing shows the outliers, the products behind them and the underlying figures." },
    next: { pl: "Który raport wymaga dziś ręcznego łączenia kilku arkuszy?", en: "Which report requires someone to merge several spreadsheets?" },
  },
  loyalty: {
    scene: "payments", domain: "sales", sample: [800,2,1,52],
    slug: { pl: "karty-lojalnosciowe-apple-google-wallet", en: "apple-google-wallet-loyalty" },
    name: { pl: "Karty lojalnościowe", en: "Loyalty cards" },
    draft: { pl: "Jak uruchomić kartę lojalnościową w Apple Wallet i Google Wallet w kilku lokalach?", en: "How do we launch Apple Wallet and Google Wallet loyalty cards across several locations?" },
    opening: { pl: "Z Cardevo możemy wydać kartę w telefonie. B-AI dopasowuje zatwierdzony zakup do programu, aktualizuje uprawnienie do nagrody i po zwrocie sprawdza jego ważność.", en: "With Cardevo, we can issue a mobile pass. B-AI matches completed purchases to the programme, updates eligibility and checks it again after refunds." },
    next: { pl: "Gdzie trafia potwierdzenie zakupu i jak dziś rozliczasz zwrot po wydaniu nagrody?", en: "Where is proof of purchase stored and how do you handle refunds after a reward?" },
  },
  calls: {
    scene: "mailroom", domain: "support", sample: [420,6,3,59],
    slug: { pl: "wirtualna-recepcja-dla-firm", en: "virtual-receptionist" },
    name: { pl: "Wirtualna recepcja", en: "Virtual reception" },
    draft: { pl: "Jak obsługiwać telefony klientów poza godzinami pracy recepcji?", en: "How can we handle customer calls when reception is closed?" },
    opening: { pl: "Wirtualna recepcja może odpowiedzieć na pytanie o godziny pracy, zapisać prośbę o kontakt i podać wolne terminy. Pilna sprawa trafia na ustalony dyżur.", en: "A virtual receptionist can answer questions about opening hours, log a callback request and offer available appointments. Urgent issues follow the agreed on-call route." },
    next: { pl: "Które telefony wymagają człowieka od pierwszego zdania?", en: "Which calls need a person right from the start?" },
  },
  design: {
    scene: "quote", domain: "sales", sample: [60,40,16,95],
    slug: { pl: "konfigurator-produktu-3d", en: "3d-product-configurator" },
    name: { pl: "Konfiguratory 3D", en: "3D product configuration" },
    draft: { pl: "Jak zrobić wizualizację, warianty 3D i kartę produktu z jednego szkicu?", en: "How can we create visuals, 3D options and a product page from a sketch?" },
    opening: { pl: "Po uzgodnieniu wymiarów B-AI przygotowuje warianty wizualizacji, opis produktu i materiały do sklepu. Projektant weryfikuje model 3D, tolerancje i plik do druku przed produkcją.", en: "Once dimensions are agreed, B-AI prepares visual options, product copy and store assets. A designer checks the 3D model, tolerances and print file before production." },
    next: { pl: "Co można zmienić w produkcie i które połączenia są technicznie wykluczone?", en: "Which features can customers change and which combinations are impossible to manufacture?" },
  },
} satisfies Record<string,Area>

export type AreaKey = keyof typeof workflowIndex
export const areaKeys=Object.keys(workflowIndex) as AreaKey[]

export function operationPath(lang:Region,id?:AreaKey) {
  const hub=lang==="en" ? "/en/business-software" : "/programy-dla-firm"
  return id ? hub+"/"+workflowIndex[id].slug[lang] : hub
}

export function operationFor(lang:Region,slug:string) {
  return areaKeys.find(id=>workflowIndex[id].slug[lang]===slug)
}

export function operationDraft(hash:string,en:boolean) {
  const match=areaKeys.find(key=>hash==="#ask-work-"+key)
  return match ? workflowIndex[match].draft[en?"en":"pl"] : ""
}
