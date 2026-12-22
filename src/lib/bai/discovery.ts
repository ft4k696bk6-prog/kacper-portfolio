import type { Example } from './factory'
import { words } from '@/components/bai-day/model'

// The assistant can explain the same concrete decisions as the local canvas.
// No private correspondence is part of this fixture.
export function discovery(en:boolean){
  const t=words(en)
  type Path={start:string;question:string;options:[string,string][];measure:string}
  const stories:Record<Example,Path>={
    cases:{
      start:t('Wystarczy, że jedna osoba napisze pięć maili, a potem jeszcze trzy razy na Facebooku. W skrzynce łatwo przeoczyć drugiego klienta, któremu jutro trzeba odpowiedzieć. **B-AI zbierze potwierdzone rozmowy przy zamówieniu**, przypomni opiekunowi o terminie i przygotuje odpowiedź z aktualnym etapem naprawy. Klient może też sprawdzić etap na karcie w telefonie.','One customer sends five emails, then follows up three times on Facebook. That can bury a quiet case due tomorrow. **B-AI can group verified conversations by order**, flag the deadline for the owner and draft a reply using the repair record. The customer can also check progress on a phone pass.'),
      question:t('Co u Was najczęściej opóźnia odpowiedź?','What slows your replies the most?'),
      options:[
        [t('Kilka kanałów','Several channels'),t('Zacznijmy od dwóch skrzynek. Wiadomości z potwierdzonym zamówieniem złożymy w jeden wątek. Jeśli konto z Instagrama jest nieznane, klient dostanie prośbę o potwierdzenie.','Start with two inboxes. Messages with a verified order join the same thread. An unrecognised Instagram account gets a verification request.')],
        [t('Pilnowanie terminów','Keeping deadlines'),t('Każda sprawa potrzebuje terminu, właściciela i zastępcy. Rano zespół dostanie listę zagrożonych odpowiedzi. Przy braku reakcji wskazany zastępca dostanie przypomnienie.','Give each case a deadline, an owner and a backup. The team gets an at-risk list each morning. The backup gets a reminder if the owner takes no action.')],
        [t('Pytania o status','Status requests'),t('Po potwierdzeniu tożsamości i prawa do sprawy klient zobaczy ostatni potwierdzony etap. Przy opóźnieniu aktualizacji pozostanie widoczny czas ostatniego wpisu.','After identity and case access checks, the customer sees the latest confirmed step. A delayed update leaves the last confirmation time visible.')],
      ],measure:t('czas do pierwszej odpowiedzi i sprawy po terminie','time to first reply and overdue cases'),
    },
    mailroom:{
      start:t('**Jedna skrzynka może zasilać kilka kolejek.** Faktura trafia do finansów, zgłoszenie ze sklepu do obsługi, a CV do kadr. Przy krótkim „podeślecie to?” B-AI przygotuje pytanie o brakujący numer. Właściciel otworzy sprawę z całą potrzebną korespondencją.','**One inbox can feed several queues.** Invoices go to finance, store issues to support and résumés to HR. For a vague “can you send it?”, B-AI can ask for the missing reference. The owner opens the case with its relevant conversation.'),
      question:t('Gdzie dziś najczęściej gubi się wiadomość?','Where do messages get lost now?'),
      options:[
        [t('Na wspólnym adresie','In the shared mailbox'),t('Ustalmy trzy najczęstsze tematy i właściciela każdego z nich. Pozostałe wiadomości zostaną w kolejce z prośbą o ocenę.','Start with three common topics and an owner for each. The rest stay in a review queue.')],
        [t('Przy przekazywaniu','During handover'),t('Pracownik przekazuje numer sprawy. Odbiorca potwierdza przejęcie, a właściciel zmienia się dopiero po tym potwierdzeniu.','The sender hands over a case reference. Ownership changes only when the recipient accepts it.')],
        [t('W załącznikach','In attachments'),t('Dokumenty można rozdzielić według rodzaju i uprawnień. Gdy brakuje numeru, właściwy dział dostaje zadanie do uzupełnienia.','Route attachments by type and permission. An incomplete reference becomes a task for the right team.')],
      ],measure:t('czas do przypisania i liczbę błędnych przekazań','time to assignment and incorrect handovers'),
    },
    packing:{
      start:t('**B-AI sam znajduje powtarzalne wymiary i proponuje tańsze opakowanie.** W przykładzie 240 z 300 przesyłek mieści się z zabezpieczeniem w kartonie 46 × 35 × 26 cm. Po uwzględnieniu stawek kuriera, materiału, czasu i ryzyka uszkodzeń różnica wynosi 3,95 zł na paczkę, czyli 948 zł za 30 dni przed kosztami wdrożenia. Dla Twojej firmy połączymy pomiary z magazynu i cenniki z dostępnymi danymi kosztowymi, np. z A4G.','**B-AI spots recurring load sizes and recommends a more economical carton.** In this example, 240 of 300 shipments fit a 46 × 35 × 26 cm carton with padding. After freight, materials, labour and damage risk, the estimated difference is PLN 3.95 per shipment, or PLN 948 over 30 days before setup costs. We can combine your warehouse scans and carrier tariffs with available cost data from tools such as A4G.'),
      question:t('Co najmocniej podnosi koszt wysyłki?','What drives up your shipping costs?'),
      options:[
        [t('Dopłaty kuriera','Carrier surcharges'),t('Porównajmy wymiary z pomiaru przy nadaniu z progiem w cenniku. To daje listę paczek do sprawdzenia na fakturze.','Compare dispatch measurements with the tariff threshold. That gives you a list of parcels to check on the invoice.')],
        [t('Praca przy pakowaniu','Packing time'),t('Wybierzmy jeden często wysyłany produkt i dwa kartony. Czas pakowania, cena wypełnienia i stawka przewozu dadzą koszt jednej sztuki.','Choose one frequent product and two cartons. Time, filler and freight give you a comparable unit cost.')],
        [t('Uszkodzenia','Damage in transit'),t('Do kosztu paczki doliczmy częstość szkód pomnożoną przez koszt jednej wymiany. Magazyn może wtedy wybrać zabezpieczenie do testu.','Add the damage rate multiplied by replacement cost. The warehouse can then select protection to test.')],
      ],measure:t('pełny koszt wysyłki i odsetek szkód','all-in parcel cost and the damage rate'),
    },
    bill:{
      start:t('**B-AI może dopasować fakturę do zamówienia**, sprawdzić kwoty i skierować wyjątki do osoby zatwierdzającej. Na planszy dwie paczki kosztują po 16,80 zł. Tylko jedna przekroczyła wymiar. Przy drugiej widać pomiar i dopłatę 3,40 zł do wyjaśnienia. Tę samą zasadę można zastosować do zakupów, umów i cyklicznych opłat.','**B-AI can match an invoice to its order**, check amounts and send exceptions to an approver. Two parcels on the canvas cost PLN 16.80 each. Only one exceeded the limit. The second includes a measurement and a PLN 3.40 charge to question. The same check works for purchases, contracts and recurring fees.'),
      question:t('Od której czynności zacząć u Ciebie?','Which step would you start with?'),
      options:[
        [t('Wprowadzanie faktur','Invoice capture'),t('Dane z KSeF, PDF lub poczty możemy połączyć po numerze faktury i kontrahencie. Najpierw sprawdzimy duplikaty oraz brakujące pola wymagane przez księgowość.','Link structured invoices, PDFs or email by invoice number and seller. Check for duplicates and missing accounting fields first.')],
        [t('Kontrola dopłat','Checking extra charges'),t('Dla każdej pozycji potrzebuję numeru, pomiaru i stawki z właściwego okresu. Wtedy zespół otrzyma różnicę wraz z dowodem. Przy braku stawki wynik pozostanie pusty.','Each line needs a reference, a measurement and the applicable rate. Staff see the difference with evidence. A missing rate leaves the result blank.')],
        [t('Akceptacja kosztów','Approving costs'),t('Do dokumentu dopiszemy właściciela, koszt według umowy i datę płatności. Przekroczony limit wymaga decyzji osoby uprawnionej.','Show the owner, agreed cost and due date with each invoice. A limit breach requires a decision from an authorised approver.')],
      ],measure:t('czas obsługi dokumentu i wartość potwierdzonych korekt','handling time per document and confirmed credits'),
    },
    campaign:{
      start:t('**Która kampania zostawia więcej pieniędzy?** Na planszy pierwsza robi 42 tys. zł sprzedaży. Po zwrotach, towarze, dostawie i reklamie zostaje 1 400 zł. Druga sprzedaje za 32 tys. zł i zostawia 5 900 zł. Przed zmianą budżetu warto połączyć zamówienia, koszty oraz zwroty za ten sam okres.','**Which campaign leaves more money?** In our example PLN 42,000 of sales leaves PLN 1,400 after returns, goods, shipping and ads. A second campaign sells PLN 32,000 and leaves PLN 5,900. Match orders, costs and returns to the same period before adjusting a budget.'),
      question:t('Czego brakuje dziś w Twoim raporcie?','What is missing from your report today?'),
      options:[
        [t('Kosztu produktów','Product costs'),t('Do pozycji zamówienia dołączmy koszt zakupu z dnia sprzedaży. Brak ceny oznaczmy do uzupełnienia, bo inaczej wynik byłby zawyżony.','Join each order line to its cost on the sale date. Flag missing costs to avoid overstating margin.')],
        [t('Zwrotów po kampanii','Returns after the campaign'),t('Zwrot przypiszmy do pierwotnego zakupu. Oznaczymy okresy, w których część zamówień może jeszcze wrócić.','Match refunds to the original purchase. Mark periods with orders that can still come back.')],
        [t('Źródła sprzedaży','Sales attribution'),t('Zachowajmy źródło przy zamówieniu. Jeśli dwie platformy przypisują sobie tę samą sprzedaż, policzmy ją raz według uzgodnionej reguły.','Keep the source with each order. If two platforms claim one sale, count it once under the agreed attribution rule.')],
      ],measure:t('marżę po kosztach bezpośrednich i udział zwrotów','contribution after direct costs and return rate'),
    },
    stock:{
      start:t('W przykładzie potrzebujesz 12 sztuk. **Tańsza cena jednostkowa wymaga zakupu 20 sztuk.** Razem z dostawą płacisz 870 zł. Drugi dostawca wyśle dokładnie 12 za 517 zł. B-AI może pokazać oba rachunki, dostępność i termin dostawy. Osiem sztuk zapasu ma wartość, więc przed wyborem liczy się też plan sprzedaży.','You need 12 units. **The lower unit price requires an order of 20.** With delivery, that costs PLN 870. The other supplier ships exactly 12 for PLN 517. B-AI can show both totals, availability and lead times. The eight extra units have value, so expected demand matters too.'),
      question:t('Co najbardziej utrudnia porównanie dostawców?','What gets in the way of comparing suppliers?'),
      options:[
        [t('Różne cenniki','Different price lists'),t('Ustalmy wspólny kod i jednostkę dla produktu. Ceny z opakowań zbiorczych przeliczymy na sztuki razem z minimum zakupowym.','Match product codes and units. Convert multipacks to individual items and include minimum quantities.')],
        [t('Dostępność','Availability'),t('Oferty z brakami trafiają na osobną listę. Przy każdej zostaje moment ostatniej aktualizacji i liczba brakujących sztuk.','Separate offers with shortages. Show the timestamp of the last update and how many units are missing.')],
        [t('Zapas zamraża pieniądze','Cash tied up in stock'),t('Porównajmy kwotę do zapłaty z przewidywaną datą zużycia nadwyżki i terminem płatności.','Compare cash due with the expected use date for surplus stock and the payment terms.')],
      ],measure:t('wydatek za cały zakup i wartość nadmiarowego zapasu','total purchase outlay and surplus stock value'),
    },
    quality:{
      start:t('**Trzy różne opisy mogą wskazywać tę samą usterkę.** B-AI może zebrać objawy według modelu, sprawdzić numery seryjne i porównać je ze sprzedażą partii. W przykładzie widać 3 urządzenia na 40 wobec 1 na 42. Serwis dostaje sygnał i protokoły do sprawdzenia. Rozpoznanie przyczyny należy do technika.','**Three different descriptions can point to the same fault.** Group symptoms by model, check serial numbers and compare with sales from that batch. The example shows 3 devices out of 40 against 1 out of 42. The service team gets the records and a signal to investigate. A technician determines the cause.'),
      question:t('Co zabiera serwisowi najwięcej czasu?','What takes most of your service team’s time?'),
      options:[
        [t('Opisy usterek','Fault descriptions'),t('Ustalmy wspólne nazwy kilku objawów. Każdy zachowa też oryginalny opis klienta i ocenę technika.','Choose names for a few common symptoms. Keep the original customer report and the technician’s assessment alongside each one.')],
        [t('Powtarzające się zgłoszenia','Repeat reports'),t('Powiążmy wątki z numerem seryjnym. Powtórny kontakt o tej samej usterce nie zwiększy liczby wadliwych urządzeń.','Link reports by serial number. Repeated contact about the same fault will not inflate the device count.')],
        [t('Szukanie partii','Tracing batches'),t('Połączmy numery seryjne z dostawą i datą sprzedaży. Porównajmy urządzenia o zbliżonym czasie użytkowania.','Connect serial numbers to deliveries and sale dates. Compare devices that have been in use for a similar time.')],
      ],measure:t('czas diagnozy i odsetek urządzeń z potwierdzonym objawem','diagnosis time and the share of devices with verified symptoms'),
    },
    quote:{
      start:t('**Oferta może utknąć na jednym pytaniu o dostępność.** B-AI może odszukać ustalenia, sprawdzić konkretny kolor lub model i przypomnieć opiekunowi o obiecanym terminie. Gdy czarnego filtra zabraknie, przygotuje pytanie o zamiennik. Handlowiec zobaczy też, które szanse sprzedaży zostały bez odpowiedzi.','**A quote can stall over one stock question.** B-AI can find earlier terms, look up the exact colour or model and remind the owner about the promised reply. If a black filter is unavailable, it can draft a question about alternatives. The rep also sees opportunities still waiting for a response.'),
      question:t('Na którym etapie najczęściej tracisz kontakt?','Where do conversations tend to stall?'),
      options:[
        [t('Pierwsze zapytanie','First enquiry'),t('Zbierzmy wiadomości z formularza i poczty, nadajmy im właściciela i policzmy czas do pierwszej konkretnej odpowiedzi.','Collect form and email enquiries, give each an owner and measure time to the first useful reply.')],
        [t('Przygotowanie wyceny','Preparing the quote'),t('Z pytań klienta można ułożyć listę pozycji, dołączyć aktualne ceny i zaznaczyć braki. Handlowiec zatwierdzi warunki.','Turn enquiries into a list of items, add current prices and flag missing details. The rep confirms the terms.')],
        [t('Po wysłaniu oferty','After sending a quote'),t('Przypomnienie trafia do opiekuna w umówionym terminie. Po odpowiedzi lub rezygnacji klienta zadanie zostaje zamknięte.','The rep gets a reminder on the agreed date. A reply or a request to stop closes the task.')],
      ],measure:t('czas do wyceny i liczbę ofert bez kolejnego kroku','time to quote and quotes without a next step'),
    },
    hiring:{
      start:t('**CV może trafić prosto do osoby prowadzącej rekrutację.** W skrzynce ogólnej zostają numer zgłoszenia i potwierdzenie przekazania. Kadry otrzymują dokument, listę braków i możliwość uzgodnienia terminu rozmowy. Ocenę kandydatów oraz decyzje podejmuje rekruter.','**A résumé can go directly to the assigned recruiter.** The shared mailbox retains a reference and transfer confirmation. HR gets the file, a list of missing information and interview scheduling. The recruiter assesses candidates and makes decisions.'),
      question:t('Którą część obsługi zgłoszeń chcesz uporządkować?','Where would you start with applications?'),
      options:[
        [t('Dostęp do CV','File access'),t('Rozdzielmy potwierdzenie wpływu od dokumentu kandydata. Wgląd w plik mają tylko wyznaczone osoby.','Separate the receipt from the applicant file. Only designated people can open the document.')],
        [t('Terminy rozmów','Interview times'),t('Z zatwierdzonego kalendarza można zaproponować wolne godziny i zapisać wybór po potwierdzeniu przez obie strony.','Offer times from an approved calendar and record the slot when both sides confirm.')],
        [t('Potwierdzenia wpływu','Receipt confirmations'),t('Do zgłoszenia dopiszmy numer i opiekuna. Kadry zatwierdzą treść potwierdzenia i zasady przechowywania.','Give each application an owner and reference. HR approves the acknowledgement and retention rules.')],
      ],measure:t('czas do potwierdzenia i czas umawiania rozmów','time to acknowledgement and interview scheduling time'),
    },
    payments:{
      start:t('**Kwota na koncie może być niższa od sprzedaży przez prowizję.** W przykładzie 375 zł od operatora i 5 zł opłaty zamykają zamówienie za 380 zł. Tymczasem w kasie jest 250 zł przy sprzedaży 260 zł. B-AI może połączyć wpłaty z zamówieniami i przekazać księgowości różnice wraz z dokumentami.','**Processing fees can explain a short payout.** In this example a PLN 375 payout and a PLN 5 fee reconcile a PLN 380 order. The till contains PLN 250 against PLN 260 in sales. B-AI can match payments to orders and give finance the remaining discrepancies with evidence.'),
      question:t('Które rozliczenia wymagają najwięcej pracy?','Which payments take the most effort to reconcile?'),
      options:[
        [t('Wypłaty operatora','Provider payouts'),t('Rozbijmy zbiorczą wypłatę na transakcje, zwroty i prowizje. Każdą opłatę przypiszemy do jednej płatności.','Break a payout into transactions, refunds and fees. Assign each fee to exactly one payment.')],
        [t('Kasa i odbiory osobiste','Till and collections'),t('Połączmy odbiory ze zmianą kasową. Zostaną do sprawdzenia różnice, zwroty i brakujące potwierdzenia.','Match collections to the till shift. Staff review discrepancies, refunds and missing receipts.')],
        [t('Zaległe należności','Overdue invoices'),t('Po porównaniu faktur z wyciągiem powstanie kolejka zaległości. Spory i częściowe wpłaty wymagają kontroli przed kontaktem.','Match invoices to statements and list overdue balances. Check disputes and partial payments before any reminder.')],
      ],measure:t('czas uzgodnienia i kwotę niewyjaśnionych różnic','reconciliation time and unexplained variances'),
    },
  }
  return stories
}
