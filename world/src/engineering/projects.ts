// Engineering case studies with annotated data flows and The Final Core (see FINAL-README.md).
// Source: Bernecki Engineering, 13 December 2026.
type Copy = { pl: string; en: string }
const text = (pl: string, en: string): Copy => ({ pl, en })

type Stage = { title: Copy; detail: Copy }
const stage = (pl: string, en: string, detailPl: string, detailEn: string): Stage => ({
  title: text(pl, en),
  detail: text(detailPl, detailEn),
})

type Study = {
  slug: string
  name: string
  status: Copy
  intro: Copy
  problem: Copy
  role: Copy
  flow: Stage[]
  parallel?: Stage[]
  architecture: Copy
  decision: Copy
  effect: Copy
  limit: Copy
  scenario: Copy
  sample: Copy
  extra?: string
  source?: string
}

const cases: Study[] = [
  {
    slug: 'b-crm',
    name: 'B-CRM',
    status: text('Produkcja · osobne demo', 'Production · separate demo'),
    intro: text(
      'Re-Energy System. Jak ponowić import CSV bez powielania kontaktów i przesuwania kolejki handlowców?',
      'Re-Energy System. How do you retry a CSV import without duplicating leads or advancing the sales queue?',
    ),
    problem: text(
      'Baza może zatwierdzić partię tuż przed zerwaniem połączenia. Przy ponowieniu trzeba rozpoznać zapisane numery, nawet jeśli w tym samym czasie inna osoba importuje część tych samych kontaktów.',
      'The database can commit a batch just before the connection drops. A retry has to recognise existing numbers even when another person is importing some of the same leads.',
    ),
    role: text(
      'Zbudowałem import CSV w panelu sprzedaży. W PostgreSQL połączyłem wykrywanie duplikatów z przydziałem kontaktów według województwa.',
      'I built the CSV importer in the sales dashboard and integrated duplicate detection with regional lead assignment in PostgreSQL.',
    ),
    flow: [
      stage(
        'Kontrola pliku',
        'File validation',
        'Panel rozpoznaje polskie i angielskie nagłówki, sprawdza imię i nazwisko oraz normalizuje telefon do formatu E.164. Przy błędzie wskazuje wiersz przed rozpoczęciem zapisu.',
        'The dashboard reads Polish and English headers, checks the name and normalises phone numbers to E.164. It flags invalid rows before any writes begin.',
      ),
      stage(
        'Partie do 250 wierszy',
        'Batches of up to 250 rows',
        'Panel wysyła kolejne partie przez Supabase RPC. Każde wywołanie import_csv_leads ma własną transakcję.',
        'The dashboard sends one batch at a time through Supabase RPC. Each call to import_csv_leads runs in its own transaction.',
      ),
      stage(
        'Stała kolejność',
        'Consistent processing order',
        'PostgreSQL sortuje wiersze po ostatnich dziewięciu cyfrach telefonu. Przy tym samym kluczu zachowuje kolejność z pliku, więc dla nowego numeru liczą się dane z pierwszego wiersza.',
        'PostgreSQL sorts rows by the last nine phone digits. Ties keep their file order, so the first row supplies the details for a new number.',
      ),
      stage(
        'Przydział regionalny',
        'Regional assignment',
        'Przy włączonej automatyzacji wyzwalacz BEFORE INSERT blokuje kolejkę dla środowiska i województwa. Handlowca wybiera według licznika i wag reguł, a bez pasującej reguły zostawia kontakt w puli.',
        'When routing is enabled, a BEFORE INSERT trigger locks the queue for the environment and region. A counter and rule weights select a rep, while leads without a matching rule stay in the pool.',
      ),
      stage(
        'Równoczesne zgłoszenia',
        'Concurrent inserts',
        'Wyzwalacz AFTER INSERT pobiera blokadę transakcyjną dla środowiska i klucza telefonu. W trybie READ COMMITTED kolejne zapytanie widzi zmiany zatwierdzone w czasie oczekiwania na blokadę.',
        'An AFTER INSERT trigger takes a transaction lock on the environment and phone key. Under READ COMMITTED, the next query sees changes committed while it waited for the lock.',
      ),
      stage(
        'Wycofanie pojedynczego wiersza',
        'Rolling back one row',
        'Jeśli numer już istnieje, PostgreSQL wycofuje zapis wiersza wraz ze zmianą licznika przydziałów. Funkcja zwiększa liczbę pominiętych wierszy i przechodzi do następnego kontaktu.',
        'If the number already exists, PostgreSQL rolls back the row and its change to the routing counter. The function counts the skip and moves to the next lead.',
      ),
      stage(
        'Potwierdzenie i wznowienie',
        'Confirmation and retry',
        'Panel przesuwa się dalej, gdy suma dodanych i pominiętych wierszy odpowiada wielkości partii. Po utracie odpowiedzi można ponowić import od pierwszej niepotwierdzonej partii.',
        'The dashboard advances only when inserted and skipped counts add up to the batch size. If a response is lost, the user can resume from the first unconfirmed batch.',
      ),
    ],
    architecture: text(
      'Panel Next.js odpowiada za odczyt pliku i postęp importu. W bazie każdy INSERT ma własny blok obsługi wyjątków, dzięki czemu wycofanie jednego przydziału nie wymaga osobnego żądania z przeglądarki.',
      'The Next.js dashboard parses the file and tracks progress. Each INSERT has its own exception block in PostgreSQL, so undoing a single assignment takes no extra request from the browser.',
    ),
    decision: text(
      'Kod 23505 oznacza dowolne naruszenie unikalności. Pomijam wiersz tylko wtedy, gdy nazwa naruszonego ograniczenia wskazuje na duplikat telefonu, a każdy inny błąd wycofuje bieżącą partię.',
      'SQLSTATE 23505 covers any uniqueness violation. I skip only the named phone conflict and let every other error roll back the current batch.',
    ),
    effect: text(
      'Po błędzie zatwierdzone wcześniej partie pozostają w CRM. Testy Vitest z PGlite sprawdzają ponowienie zapisu oraz wycofanie całej partii przy konflikcie innego pola.',
      'Previously committed batches survive an error. The Vitest suite uses PGlite to check retries and full batch rollback when another field violates a uniqueness constraint.',
    ),
    limit: text(
      'Zapisuję pełny numer, ale porównuję tylko dziewięć ostatnich cyfr. Dwa różne numery międzynarodowe z taką samą końcówką mogą zostać uznane za jeden kontakt.',
      'The CRM stores the full number but compares only the last nine digits. Two international numbers with the same suffix can be mistaken for one contact.',
    ),
    sample: text(
      'W pliku są numery A, B i ponownie A z inną nazwą. Pierwszy import dodaje dwa kontakty i pomija jeden wiersz, a powtórzenie pomija wszystkie trzy i zachowuje pierwotną nazwę dla A.',
      'The file contains numbers A, B and A again under a different name. The first run inserts two leads and skips one row, while a retry skips all three and keeps the original name for A.',
    ),
    scenario: text('Ponowienie importu po utracie odpowiedzi', 'Retry after a lost response'),
  },
  {
    slug: 'cardevo',
    name: 'Cardevo',
    status: text('Produkt · praca zespołowa', 'Live product · team'),
    intro: text(
      'Dwie kasy, jedna nagroda. Jak Cardevo zapobiega podwójnemu odbiorowi i aktualizuje karty w Apple Wallet i Google Wallet?',
      'Two tills, one reward. How does Cardevo prevent double redemption and update passes in Apple Wallet and Google Wallet?',
    ),
    problem: text(
      'Po utracie połączenia kasa ponawia zapis pieczątki. Jednocześnie dwie kasy mogą próbować wydać tę samą nagrodę, każda z innym kluczem operacji.',
      'A till retries a stamp request after losing its connection. Two tills can also try to redeem the same reward at once, each using a different operation key.',
    ),
    role: text(
      'Pracowałem nad zapisem przez QR, demonstracją programu kawiarni i pilotażem kwitów odbioru z pomocą AI. Zbudowałem też prototyp panelu, a integracje Wallet powstały w zespole.',
      'I worked on QR enrolment, the coffee loyalty demo and an AI-assisted pickup receipt pilot. I also built a separate dashboard prototype, while the team developed the Wallet integrations.',
    ),
    flow: [
      stage(
        'Skan przy kasie',
        'At the till',
        'Skan kodu z karty wyświetla saldo. Dopiero po potwierdzeniu przez kasjera aplikacja wysyła żądanie z kluczem Idempotency-Key.',
        'Scanning the pass displays the balance. Once the cashier confirms the action, the app sends a request with an Idempotency-Key header.',
      ),
      stage(
        'Blokada jednej karty',
        'Locking one card',
        'API blokuje wiersz karty w PostgreSQL przez SELECT FOR UPDATE. Druga kasa czeka, a następnie odczytuje saldo po pierwszej operacji.',
        'The API locks the card row in PostgreSQL with SELECT FOR UPDATE. The second till waits, then reads the balance left by the first operation.',
      ),
      stage(
        'Powtórzone żądanie',
        'Repeated request',
        'API szuka klucza także w historii scalonych kart. Przy powtórzeniu zwraca identyfikator zapisanej operacji, a użycie klucza pieczątki do odbioru nagrody kończy się HTTP 422.',
        'The API also checks the history of merged cards. A retry returns the original operation ID, while reusing a stamp key to redeem a reward returns HTTP 422.',
      ),
      stage(
        'Rozliczenie nagrody',
        'Reward redemption',
        'Przy odbiorze nagrody system odejmuje dokładnie tyle pieczątek, ile wynosi próg programu. Jeśli saldo jest za niskie, kasa otrzymuje HTTP 409.',
        'Redeeming a reward deducts exactly the number of stamps required by the programme. If the balance is too low, the till receives HTTP 409.',
      ),
      stage(
        'Wspólna transakcja',
        'One transaction',
        'API zapisuje operację, saldo i nową wersję karty. W tej samej transakcji dodaje do tabeli outbox dwa zadania aktualizacji, po jednym dla każdego portfela.',
        'The API records the operation, balance and new card version. The same transaction adds two update jobs to the outbox table, one for each wallet.',
      ),
      stage(
        'Pobranie zadań',
        'Claiming jobs',
        'Usługa w tle rezerwuje partię zadań przez FOR UPDATE SKIP LOCKED. Jeśli przerwie pracę, po wygaśnięciu rezerwacji inna instancja może przejąć niedokończone zadania.',
        'A background worker claims a batch with FOR UPDATE SKIP LOCKED. If the worker stops, another can pick up unfinished jobs once the lease expires.',
      ),
      stage(
        'Apple Wallet',
        'Apple Wallet',
        'Po sygnale z APNs telefon pobiera aktualną kartę przez PassKit. Gdy APNs przyjmie tylko część powiadomień, system ponawia wysyłkę wyłącznie do pozostałych aktywnych urządzeń.',
        'An APNs notification prompts the phone to fetch the latest pass through PassKit. If APNs accepts only part of the batch, the next attempt targets only the devices with retryable failures.',
      ),
      stage(
        'Google Wallet',
        'Google Wallet',
        'Przed wysłaniem PATCH proces odczytuje bieżące saldo z bazy. Po HTTP 503 ponawia aktualizację z rosnącymi odstępami, a HTTP 404 traktuje jako brak zapisanej karty.',
        'The worker reads the current balance from the database before sending a PATCH request. It retries HTTP 503 responses with increasing delays and treats HTTP 404 as a pass the user has not saved.',
      ),
    ],
    architecture: text(
      'Backend ASP.NET Core rozlicza operacje przy kasie w PostgreSQL. Usługa działająca w tle odświeża portfele po zatwierdzeniu transakcji, więc czas odpowiedzi Apple i Google nie wydłuża blokady karty.',
      'The ASP.NET Core backend records till operations in PostgreSQL. A background worker updates wallets after the transaction commits, so the card lock never waits on Apple or Google.',
    ),
    decision: text(
      'Klucz pozwala rozpoznać ponowienie z jednej kasy. Dwie niezależne kasy generują różne klucze, dlatego system obsługuje ich żądania dla tej samej karty po kolei i ponownie sprawdza saldo.',
      'A key identifies a retry from one till. Independent tills generate different keys, so the system also serialises operations on the same card and checks the available balance for each new request.',
    ),
    effect: text(
      'Po przerwie w połączeniu kasa może odzyskać potwierdzenie bez dodania drugiej pieczątki. Jeśli jedna z usług Wallet jest chwilowo niedostępna, system ponawia jej aktualizację bez ponownego rozliczania zakupu.',
      'After a connection drops, the till can recover the confirmation without awarding a second stamp. If one wallet service is temporarily unavailable, the system retries its update without processing the purchase again.',
    ),
    limit: text(
      'Przez pewien czas saldo na telefonie może różnić się od salda przy kasie. Po błędzie trwałym lub wyczerpaniu prób zadanie trafia do stanu Dead i automatyczne ponowienia ustają.',
      'The phone may temporarily show a different balance from the till. A permanent failure or reaching the retry limit puts the job in the Dead state and stops automatic retries.',
    ),
    sample: text(
      'W teście integracyjnym dwie kasy wysyłają osiem równoczesnych żądań z różnymi kluczami. Karta ma 10 pieczątek. Test oczekuje jednej odpowiedzi HTTP 200, siedmiu HTTP 409, jednej wydanej nagrody i zerowego salda.',
      'In an integration test, two tills send eight concurrent requests with distinct keys against a card with ten stamps. The test expects one HTTP 200, seven HTTP 409s, one redeemed reward and a zero balance.',
    ),
    extra: 'https://wallet-platform-phi.vercel.app/#demo',
    scenario: text('8 prób odbioru jednej nagrody', '8 attempts to redeem one reward'),
  },
  {
    slug: 'starcars',
    name: 'StarCars',
    status: text('Wdrożony kalkulator · CRM', 'Live calculator · CRM'),
    intro: text(
      'Progi prowizji w kalkulatorze importu i odzyskiwanie zgłoszeń, które nie dotarły do CRM przez webhook Meta.',
      'Auction fee thresholds in the import calculator and how the CRM recovers leads missed by the Meta webhook.',
    ),
    problem: text(
      'O ile można podnieść ofertę na aukcji, żeby zmieścić się w budżecie w złotych? Zespół sprzedaży musi też odróżnić nowe zapytanie od powtórnego powiadomienia z reklamy.',
      'How much more can a buyer bid without exceeding a budget in PLN? Sales also needs to tell a new enquiry from a duplicate ad notification.',
    ),
    role: text(
      'Zbudowałem kalkulator importu. Pracowałem nad formularzem wyceny i integracją CRM z platformami reklamowymi.',
      'I built the import calculator and worked on the quote form and the CRM integrations with ad platforms.',
    ),
    flow: [
      stage(
        'Cena i kurs',
        'Price and exchange rate',
        'Kupujący podaje cenę w USD. Kalkulator zaczyna od 3,85 zł za dolara, pobiera średni kurs NBP i pozwala wpisać własny.',
        'The buyer enters a price in USD. The calculator starts at PLN 3.85 per dollar, fetches the NBP mid-market rate and allows a manual override.',
      ),
      stage(
        'Koszt do portu',
        'Cost to port',
        'Do ceny dochodzą prowizja aukcyjna, transport lądowy, fracht oraz 425 USD za dokumenty i obsługę brokera. Fracht zależy od portu i typu pojazdu.',
        'The model adds the auction fee, inland transport, ocean freight and USD 425 for paperwork and brokerage. Freight depends on the port and vehicle type.',
      ),
      stage(
        'Cło i VAT',
        'Duty and VAT',
        'Od tej sumy kalkulator liczy 10% cła dla auta lub 6% dla motocykla. VAT według stawki portu nalicza od sumy powiększonej o cło.',
        'The calculator applies 10% duty for a car or 6% for a motorcycle. It then applies the port’s VAT rate to the subtotal including duty.',
      ),
      stage(
        'Koszt w złotych',
        'Total in PLN',
        'Kalkulator dobiera akcyzę według silnika i liczy ją od kwoty w złotych z cłem, bez VAT. Dolicza dostawę, stałe 6000 zł i opcjonalnie 850 zł za dokumenty i rejestrację.',
        'The engine determines the excise rate on the PLN amount including duty but excluding VAT. The calculator adds delivery, a fixed PLN 6,000 and an optional PLN 850 for paperwork and registration.',
      ),
      stage(
        'Podsumowanie wyceny',
        'Estimate summary',
        'Gdy cena i kurs są dodatnie, kupujący może otworzyć formularz z podsumowaniem. Zawiera ono rodzaj pojazdu, cenę, źródło zakupu, port, kurs i wynik.',
        'With a positive price and exchange rate, the buyer can open a form containing the vehicle type, price, purchase channel, port, rate and total.',
      ),
      stage(
        'Zapis kontaktu',
        'Saving the enquiry',
        'Najpierw formularz zapisuje telefon i podsumowanie, a potem pozwala dopisać szczegóły auta pod tym samym ID. Pomiar konwersji wymaga zgody i potwierdzonego zapisu.',
        'The form saves the phone number and estimate first, then accepts vehicle details under the same ID. Conversion tracking requires consent and a confirmed save.',
      ),
    ],
    parallel: [
      stage(
        'Formularz Meta',
        'Meta lead form',
        'Klient wysyła formularz w reklamie. Webhook zapisuje identyfikator zgłoszenia w kolejce PostgreSQL w Neon i pomija powtórzone identyfikatory.',
        'A customer submits an in-ad form. The webhook queues the submission ID in Neon Postgres and ignores IDs already in the queue.',
      ),
      stage(
        'Pobranie partii',
        'Claiming a batch',
        'Po odpowiedzi HTTP aplikacja rezerwuje w transakcji do 50 wpisów. SKIP LOCKED pozwala ominąć wiersze zablokowane przez inny proces.',
        'After the HTTP response, the app claims up to 50 entries in a transaction. SKIP LOCKED lets it bypass rows locked by another worker.',
      ),
      stage(
        'Dane z Graph API',
        'Graph API lookup',
        'Po zakończeniu transakcji proces pobiera dane kontaktowe. Osobne zapytanie o identyfikator kampanii może się nie udać bez przerywania importu.',
        'Once the transaction commits, the worker fetches contact details. If the separate campaign ID lookup fails, the import can still proceed.',
      ),
      stage(
        'Etap „Nowy”',
        'New lead stage',
        'CRM tworzy rekord na etapie „Nowy”. Unikalny identyfikator Meta zapobiega duplikatom nawet po przerwaniu procesu między zapisem kontaktu a aktualizacją kolejki.',
        'The CRM creates a lead in the initial stage. A unique Meta lead ID prevents duplicates even if processing stops between saving the lead and updating the queue.',
      ),
      stage(
        'Brakujące zgłoszenia',
        'Recovering missing leads',
        'Co 15 minut zadanie ponawia nieudane próby i sprawdza formularze Meta. Sięga godzinę przed ostatnią pełną kontrolę, żeby wyłapać spóźnione wpisy.',
        'Every 15 minutes, a scheduled job retries failed imports and checks Meta forms. It looks back one hour before the last complete check to catch late arrivals.',
      ),
      stage(
        'Dane z arkusza',
        'Spreadsheet updates',
        'Osobny skrypt przesyła do 100 wierszy z Arkuszy Google w każdej partii. Przy zgodnym ID Meta CRM uzupełnia tylko puste pola kontaktowe i notatki w rekordach pochodzących z arkusza.',
        'A separate script sends up to 100 Google Sheets rows per batch. For a matching Meta ID, the CRM fills blank contact and note fields only on records originally imported from Sheets.',
      ),
    ],
    architecture: text(
      'React przelicza warianty w przeglądarce. Formularz wyceny korzysta z funkcji guided-contact w Supabase. Zgłoszenia z reklam obsługują osobne integracje w Next.js i PostgreSQL.',
      'React recalculates estimates in the browser. The form calls the guided-contact function in Supabase. Separate Next.js and PostgreSQL integrations handle ad submissions.',
    ),
    decision: text(
      'CRM rozróżnia zgłoszenia po ID, więc dwa zapytania z tego samego telefonu mogą trafić do osobnych rekordów. Dla Google Ads blokada transakcyjna porządkuje zapisy o tym samym ID. Przy powtórce CRM zwraca HTTP 200 bez tworzenia duplikatu.',
      'Submission IDs keep separate enquiries from the same phone number distinct. For Google Ads, a transaction lock serialises writes for each ID. A repeat delivery returns HTTP 200 without creating a duplicate.',
    ),
    effect: text(
      'Kupujący może porównać całkowity koszt przed podbiciem ceny. Handlowiec ustawia termin oddzwonienia, a przy konflikcie wersji podczas edycji CRM wczytuje aktualny rekord.',
      'Buyers can compare totals before raising a bid. Sales reps can schedule callbacks, and the CRM reloads the latest record if an edit conflicts with another change.',
    ),
    limit: text(
      'Wycena pomija naprawy i części. Przy braku odpowiedzi NBP kalkulator zachowuje obecny kurs. Potwierdzenie z Supabase dotyczy formularza i nie przesądza o zapisie w Neon.',
      'The estimate excludes repairs and parts. If NBP is unavailable, the current rate stays in place. The Supabase response confirms the form was saved but leaves the CRM write unverified.',
    ),
    sample: text(
      'Copart, auto benzynowe 2,0 l, wschodnie wybrzeże USA, Rotterdam, kurs 4,00 zł za dolara i rejestracja. Zmiana ceny z 10 000 na 10 100 USD podnosi prowizję z 950 do 1300 USD, a wynik z 81 191 do 83 648 zł.',
      'Copart, a 2.0 L petrol car, US East Coast, Rotterdam, PLN 4.00 per dollar and registration included. Raising the bid from USD 10,000 to 10,100 increases the fee from USD 950 to 1,300 and the total from PLN 81,191 to 83,648.',
    ),
    scenario: text(
      'O 100 USD wyżej na aukcji, o 2 457 zł więcej za auto',
      'A $100 bid increase adds PLN 2,457 to the total',
    ),
  },
  {
    slug: 'b-ai',
    name: 'B-AI',
    status: text('Lokalny prototyp · eksperyment MCP', 'Local prototype · MCP experiment'),
    intro: text(
      'Jak wznowić generowanie serii grafik po błędzie i zachować już zatwierdzone pliki?',
      'How can image generation resume after a timeout while preserving approved files?',
    ),
    problem: text(
      'Przy dziesięciu postach źle zrozumiany brief może oznaczać dziesięć nietrafionych grafik. Przerwane połączenie grozi też ponownym naliczeniem kosztu za gotową pracę.',
      'A misunderstood brief can spoil all ten images in a campaign. A dropped connection can also mean paying twice for work that was already complete.',
    ),
    role: text(
      'Rozbudowałem projekt startowy o dobór modeli i kolejkę zadań w Pythonie. Oddzieliłem generowanie grafiki od jej oceny i dodałem etap, na którym użytkownik zatwierdza próbkę przed uruchomieniem całej serii. W pracy nad kodem korzystałem z Codex.',
      'I extended a starter project with model routing and a Python job queue. I separated generation from evaluation and added a human approval step before the full batch starts. I used Codex during development.',
    ),
    flow: [
      stage(
        'Kontekst marki',
        'Brand context',
        'W Open WebUI użytkownik wybiera projekt i zleca serię postów. Studio pobiera zatwierdzone materiały marki oraz uwagi zapisane dla tego projektu i użytkownika.',
        'The user selects a project in Open WebUI and requests a series of posts. Studio loads approved brand assets and notes for that user and project.',
      ),
      stage(
        'Jedno zlecenie',
        'One job',
        'Bramka zapisuje zadanie w SQLite i zwraca jego numer. Ponowienie tego samego żądania z identyczną historią czatu w ciągu 90 sekund zwraca ten sam numer.',
        'The gateway saves the job in SQLite and returns its ID. Replaying the same request with the same chat history within 90 seconds returns that ID.',
      ),
      stage(
        'Budżet zadania',
        'Job budget',
        'Przed przygotowaniem briefów, generowaniem i oceną Studio zapisuje rezerwy kosztów w SQLite. Jeśli pozostały budżet nie wystarcza, kolejne wywołanie nie ruszy.',
        'Studio records a cost estimate in SQLite before each drafting, generation or review call. If the remaining budget cannot cover the estimate, the call does not start.',
      ),
      stage(
        'Osobne briefy',
        'Individual briefs',
        'Bramka sprawdza w katalogu OpenRouter cenę tokenów i obsługę JSON. Domyślnie wybiera między GPT-5.4 a Claude Sonnet 4.6 i wymaga jednego briefu na post.',
        'The gateway checks token prices and JSON support in the OpenRouter catalogue. The default candidates are GPT-5.4 and Claude Sonnet 4.6, with one brief required per post.',
      ),
      stage(
        'Pierwsza grafika',
        'First image',
        'Gemini 3.1 Flash Image generuje obraz na podstawie briefu i wybranych materiałów. Kod w Pythonie sprawdza rozdzielczość i nakłada oryginalne logo oraz nagłówek za pomocą Pillow.',
        'Gemini 3.1 Flash Image generates an image from the brief and reference assets. Python checks the resolution and uses Pillow to add the original logo and headline.',
      ),
      stage(
        'Niezależna ocena',
        'Independent review',
        'GPT-5.4 mini ocenia siedem kryteriów, w tym czytelność i zgodność z marką. Wynik poniżej 4 na 5 w dowolnej kategorii uruchamia poprawkę, z limitem trzech prób na grafikę.',
        'GPT-5.4 mini scores seven criteria, including readability and brand fit. Any score below 4 out of 5 triggers a revision, with up to three attempts per image.',
      ),
      stage(
        'Akceptacja próbki',
        'Sample approval',
        'Studio zapisuje stan każdej grafiki w pliku JSON i czeka na akceptację próbki. Po zgodzie użytkownika wznawia zadanie, domyślnie przetwarzając po dwie grafiki równolegle.',
        'Studio saves progress for each image in a JSON file and waits for the user to approve the sample. It then resumes the same job, processing up to two images at once by default.',
      ),
      stage(
        'Odbiór plików',
        'File delivery',
        'Studio porównuje kolejne obrazy z już przyjętymi, żeby odrzucić zbyt podobne wersje. Do paczki ZIP trafiają zaakceptowane grafiki, podpisy i wspólny podgląd.',
        'Studio compares each image against accepted work to catch near duplicates. It bundles accepted images, captions and a contact sheet into a ZIP file.',
      ),
    ],
    architecture: text(
      'Bramka FastAPI przesyła krótkie odpowiedzi przez SSE, a zadania Studio uruchamia w tle przez asyncio. Osobną ścieżką można przekazać zadanie ogólne do Paperclip, gdzie agent Hermes korzysta z ograniczonego zestawu narzędzi.',
      'A FastAPI gateway streams short replies over SSE and runs Studio jobs in the background with asyncio. A separate route delegates general tasks to Paperclip, where the Hermes agent uses a limited set of tools.',
    ),
    decision: text(
      'Zapisuję stan każdej grafiki osobno. Po przerwaniu serii można wznowić brakujące zadania bez generowania zatwierdzonej próbki od nowa. To wymaga sprawdzenia stanu plików przy każdym wznowieniu.',
      'I track each image independently. After an interruption, Studio can resume the missing work without regenerating the approved sample. The trade-off is that each resume needs to check the saved files.',
    ),
    effect: text(
      'Przy zleceniu dziesięciu postów użytkownik zatwierdza pierwszą grafikę przed uruchomieniem pozostałych dziewięciu. Test sprawdza też, czy po wznowieniu pierwszy plik pozostaje identyczny co do bajtu.',
      'For a ten-post request, the user approves one image before the other nine start. A test also checks that the original file stays byte-for-byte identical after the job resumes.',
    ),
    limit: text(
      'Testy Studio korzystają z symulowanych odpowiedzi modeli. Gdy dostawca nie zwraca kosztu, w rozliczeniu pozostaje rezerwa, więc ostateczna opłata może być wyższa.',
      'Studio tests use simulated model responses. If the provider omits the cost, the ledger retains the estimate, so the final charge may be higher.',
    ),
    sample: text(
      'Test symuluje przekroczenie czasu przy drugiej grafice. Po wznowieniu Studio zachowuje pierwszy plik i ponawia tylko drugie zadanie. Test oczekuje trzech wywołań generatora i dwóch gotowych plików.',
      'A test simulates a timeout on the second image. Studio keeps the first file and retries only the second job on resume. The test expects three generator calls and two finished files.',
    ),
    scenario: text('Wznowienie serii po błędzie generatora', 'Resuming a batch after a generator timeout'),
  },
  {
    slug: 'portfolio',
    name: 'bernecki.dev AI',
    status: text('Publiczny kod', 'Public code'),
    intro: text(
      'Kontrola kosztów asystenta. Jak odróżnić pytanie o API od przypadkowego dopasowania w słowie „napisz”?',
      'Controlling assistant costs. How can the filter distinguish an API question from a substring in “capital”?',
    ),
    problem: text(
      'Prosty filtr znajdował „api” w środku słowa „napisz”. Zwykła prośba o przepis kulinarny mogła w ten sposób trafić do płatnego modelu.',
      'A substring filter found “api” inside “capital”. An unrelated geography question could trigger a paid model request.',
    ),
    role: text(
      'Zbudowałem dwujęzyczny filtr pytań i ograniczyłem kontekst wysyłany do modelu. Dodałem testy regresji dla polskich i angielskich zdań.',
      'I built a bilingual topic filter, bounded the context sent to the model and added regression tests for Polish and English sentences.',
    ),
    flow: [
      stage(
        'Walidacja rozmowy',
        'Validate the thread',
        'Na serwerze Next.js schemat Zod sprawdza język, role i liczbę wiadomości. Wątek może zawierać od jednej do ośmiu wypowiedzi.',
        'A Zod schema on the Next.js server checks the language, message roles and thread length. The endpoint accepts one to eight messages.',
      ),
      stage(
        'Wybór pytania',
        'Select the question',
        'Serwer przegląda wątek od końca i wybiera ostatnią wypowiedź użytkownika. Odrzuca puste pytanie i tekst dłuższy niż 250 znaków.',
        'The server scans backwards for the last user message. It rejects an empty question or one longer than 250 characters.',
      ),
      stage(
        'Granice słów',
        'Match word boundaries',
        'Do porównania zamieniam litery na małe i usuwam znaki diakrytyczne po normalizacji Unicode. Skróty takie jak AI, API i CRM muszą wystąpić jako całe słowa. Dłuższe hasła dopasowuję też po rdzeniu.',
        'For matching, I lowercase the text and strip combining marks after Unicode normalization. AI, API and CRM must be whole words. Longer terms can match word stems.',
      ),
      stage(
        'Odpowiedź lokalna',
        'Respond locally',
        'Gdy pytanie nie dotyczy oferty lub projektów, serwer zwraca gotową odpowiedź po polsku lub angielsku. Na tym kończy przetwarzanie.',
        'If the question falls outside the project catalogue and services, the server returns a local answer in Polish or English and stops.',
      ),
      stage(
        'Budżet odpowiedzi',
        'Bound the completion',
        'Do modelu gpt-oss-20b przez OpenRouter trafia oryginalne pytanie i publiczny opis oferty w wybranym języku. Limit odpowiedzi wynosi 256 tokenów, a czas oczekiwania 13 sekund.',
        'OpenRouter sends gpt-oss-20b the original question and the public catalogue in the selected language. The request has a 256-token completion limit and a 13-second timeout.',
      ),
      stage(
        'Format i błędy',
        'Handle the response',
        'Serwer obsługuje tekst i tablicę fragmentów tekstowych. Zwraca maksymalnie 850 znaków. Pusta odpowiedź lub błąd dostawcy kończy się statusem HTTP 503.',
        'The server handles both a string and an array of text blocks, returning up to 850 characters. An empty response or a provider failure returns HTTP 503.',
      ),
    ],
    architecture: text(
      'W publicznej wersji asystenta Next.js ocenia temat lokalnie. Dopiero po tym kroku serwer buduje kontekst dla modelu. Wersja demonstracyjna działa bez płatnych wywołań.',
      'In the public implementation, Next.js checks the topic locally before it builds model context. The preview runs without paid model calls.',
    ),
    decision: text(
      'Do modelu wysyłam jedno pytanie bez historii rozmowy. Koszt kontekstu nie rośnie z każdą wiadomością, ale przy pytaniu „A ile to kosztuje?” użytkownik musi powtórzyć, o jaką usługę chodzi.',
      'I send a single question without the thread. Context cost stays bounded as the conversation grows, but a follow-up such as “How much is it?” needs to name the service again.',
    ),
    effect: text(
      'Testy Vitest sprawdzają oba kierunki błędu. Filtr ma odrzucać przypadkowe ciągi znaków i przepuszczać prawdziwe pytania o integrację.',
      'Vitest covers both failure modes. The filter must reject incidental substrings while allowing genuine integration questions.',
    ),
    limit: text(
      'Filtr opiera się na słowniku. Pytanie spoza oferty z pasującym hasłem może przejść, a każda instancja serwera ma własny licznik zapytań. Kontrola łącznego kosztu wymaga osobnego limitu.',
      'Keyword matching cannot establish intent. An unrelated question with a matching term can still pass. Per-instance limits do not enforce a budget across all server instances.',
    ),
    sample: text(
      '„Napisz mi przepis na sernik” zawiera litery „api” w słowie „napisz”. Filtr odpowiada lokalnie. „Jakie API ma CRM?” spełnia warunek i może trafić do modelu.',
      '“What is the capital of Canada?” contains “api” inside “capital”. The filter answers locally. “Which API does the CRM expose?” passes the check and can reach the model.',
    ),
    source: '90a426ca916a9d58909377d7f8d3107987325f63/src/lib/portfolio-openrouter.ts',
    scenario: text('„Napisz” zawiera „api”', 'The “api” inside “capital”'),
  },
  {
    slug: 'interactive-portfolio',
    name: 'The Final Core',
    status: text('Bernecki World · Chapter 07', 'Bernecki World · Chapter 07'),
    intro: text(
      'Systems United. Połącz osiem modułów w sześciu dzielnicach, napraw awarię i zdecyduj, które odpowiedzi zatwierdzić.',
      'Systems United. Connect eight modules across six districts, recover from a failure and decide which replies to approve.',
    ),
    problem: text(
      'Co stanie się z pozostałymi zgłoszeniami, gdy jedna usługa przestanie odpowiadać? W finale gracz musi znaleźć zależne zadania, przywrócić ich obsługę i sprawdzić, czy dane firm pozostały rozdzielone.',
      'What happens to other enquiries when one service stops responding? In the final chapter, the player must identify dependent tasks, restore processing and check that each business retains its own data.',
    ),
    role: text(
      'Połączyłem silniki wcześniejszych rozdziałów w jednej symulacji. Zaprojektowałem kolejkę, cztery scenariusze awarii i przegląd szkiców. Na mapie 3D gracz może prześledzić drogę pojedynczego zdarzenia.',
      'I combined the earlier chapter engines in one simulation. I designed the queue, four failure scenarios and the draft review process. Players can trace an individual event on the 3D map.',
    ),
    flow: [
      stage(
        'Sieć modułów',
        'Module network',
        'Gracz łączy osiem modułów. Przed startem silnik sprawdza źródło danych każdego modułu i role agentów odpowiedzialnych za klasyfikację, CRM i kontrolę jakości.',
        'The player connects eight modules. Before startup, the engine checks each input and the roles of the agents handling classification, CRM and quality checks.',
      ),
      stage(
        'Kolejka zdarzeń',
        'Event queue',
        'Do kolejki trafia sześć zdarzeń. Każde ma własny identyfikator i dziennik. Gracz może nadać wybranemu zadaniu priorytet.',
        'Six events enter the queue. Each has its own ID and log. The player can give one task priority.',
      ),
      stage(
        'Klasyfikacja B-AI',
        'B-AI classification',
        'Klasyfikator rozpoznaje cztery zapytania klientów i dwa zdarzenia systemowe. Na podstawie treści przypisuje zapytania do właściwych firm.',
        'The classifier identifies four customer enquiries and two system events. It uses the message content to route each enquiry to the right business.',
      ),
      stage(
        'Zapis w B-CRM',
        'B-CRM intake',
        'CRM obsługuje po dwa zgłoszenia na krok. Każde otrzymuje opiekuna i termin. Silnik sprawdza, czy identyfikator sprawy i firma zgadzają się z danymi wejściowymi.',
        'The CRM handles two leads per step. Each gets an owner and a deadline. The engine checks the case ID and business against the original request.',
      ),
      stage(
        'Szkice odpowiedzi',
        'Draft replies',
        'StarCars liczy koszt importu BMW X5, Cardevo testuje próg sześciu pieczątek, a Re-Energy wycenia instalację z magazynem 15 kWh. Czwarte zapytanie dotyczy automatyzacji CRM.',
        'StarCars calculates the cost of importing a BMW X5, Cardevo tests a six-stamp reward and Re-Energy prices a solar system with 15 kWh of storage. The fourth enquiry concerns CRM automation.',
      ),
      stage(
        'Awaria integracji',
        'Integration failure',
        'Gdy synchronizacja Wallet zwraca HTTP 503, silnik wstrzymuje zależne zadanie Cardevo. Pozostałe szkice przechodzą do weryfikacji. Dziennik wskazuje źródło blokady.',
        'When Wallet sync returns HTTP 503, the engine holds the dependent Cardevo task. Other drafts reach review. The log identifies the cause of the delay.',
      ),
      stage(
        'Przywrócenie obiegu',
        'Recovery',
        'Gracz dobiera liczbę ponowień i odstępy między próbami. Po potwierdzeniu synchronizacji może wznowić kolejkę i sprawdzić wynik kontroli jakości.',
        'The player selects a retry limit and the delays between attempts. Once sync succeeds, they can resume the queue and inspect the quality check.',
      ),
      stage(
        'Decyzje i wynik',
        'Review and results',
        'Gracz może poprawić każdy szkic, a następnie go zatwierdzić lub odrzucić. Monitoring zapisuje decyzję. Po rozstrzygnięciu sześciu zdarzeń gra pokazuje wynik.',
        'The player can edit each draft before approving or rejecting it. The monitor records the decision. The game shows the result once all six events are resolved.',
      ),
    ],
    architecture: text(
      'Silnik TypeScript przetwarza komendy gracza i zapisuje kolejne etapy każdego zadania w dzienniku. Three.js odtwarza z niego trasę zdarzenia między dzielnicami. Ten przebieg pokazuje scenariusz awarii Wallet.',
      'The TypeScript engine processes player commands and logs each step of a task. Three.js uses that log to trace an event across districts. This walkthrough follows the Wallet outage scenario.',
    ),
    decision: text(
      'Finał wywołuje funkcje wcześniejszych rozdziałów na osobnych danych. Wczytuje modele dzielnic bez uruchamiania sześciu pełnych scen. Gdy urządzenie nie obsługuje WebGL, gracz może ukończyć tę samą kampanię na mapie 2D.',
      'The finale runs functions from previous chapters on isolated data. It loads district models without starting six full scenes. On devices without WebGL, players can finish the same campaign on a 2D map.',
    ),
    effect: text(
      'Gracz widzi, które sprawy zależą od uszkodzonej usługi i jak wybór reguł naprawy wpływa na kolejkę. W Developer Vision może sprawdzić, które warstwy projektów odpowiadają za poszczególne etapy.',
      'Players can see which cases depend on the failed service and how each recovery rule affects the queue. Developer Vision shows which project layers handle the individual steps.',
    ),
    limit: text(
      'Połączenia między firmami i awarie są częścią gry. Symulacja działa lokalnie, bez wysyłania ofert i bez dostępu do rzeczywistych kont Wallet. Zapis finału pozostaje w przeglądarce.',
      'The links between businesses and the failures are part of the game. The simulation runs locally without sending quotes or accessing real Wallet accounts. The browser stores the final chapter’s progress.',
    ),
    scenario: text('Awaria Wallet na 3 sekundy', 'A three-second Wallet outage'),
    sample: text(
      'W scenariuszu HTTP 503 usługa Wallet wraca po trzech sekundach symulacji. Dwie natychmiastowe próby kończą się błędem. Odczekaj sekundę przed pierwszym ponowieniem i dwie przed drugim. W dzienniku zobaczysz, kiedy synchronizacja się powiodła.',
      'In the HTTP 503 scenario, Wallet recovers after three simulated seconds. Two immediate retries fail. Wait one second before the first retry and two before the second. Inspect the event log to see when sync succeeded.',
    ),
  },
]
const references: Record<
  string,
  { src: string; alt: Copy; demo?: string; repository?: string; anchor?: string }
> = {
  'b-crm': {
    src: 'bcrm-admin-dashboard.jpg',
    alt: text(
      'Panel administratora i przebieg pracy w demonstracji B-CRM',
      'B-CRM admin dashboard and demo workflow preview',
    ),
    demo: 'https://demo-crm.bernecki.dev/login',
  },
  cardevo: {
    src: 'cardevo-coffee-wallet.jpg',
    alt: text(
      'Oficjalny przykład karty pieczątkowej Coffee Club w Cardevo',
      'Official Coffee Club stamp card example in Cardevo',
    ),
    demo: 'https://cardevo.pl/',
    anchor: '#demo',
  },
  starcars: {
    src: 'starcars-live-2.jpg',
    alt: text(
      'Kalkulator kosztu importu na stronie StarCars',
      'StarCars live website import cost calculator',
    ),
    demo: 'https://star-cars.us',
    anchor: '/#kalkulator',
  },
  'b-ai': {
    src: 'bai-orchestrator.webp',
    alt: text(
      'Symulacja przepływu pracy między agentami B-AI w Bernecki World',
      'Simulated workflow between B-AI agents in Bernecki World',
    ),
  },
  portfolio: {
    src: 'bernecki-assistant.jpg',
    alt: text(
      'Asystent AI na stronie Wdrożenia AI dla firm z odpowiedzią o automatyzacjach',
      'Portfolio AI assistant answering a question about workflow automation',
    ),
    demo: 'https://bernecki.dev',
    repository: 'https://github.com/ft4k696bk6-prog/kacper-portfolio',
  },
  'interactive-portfolio': {
    src: 'final-core-astra.webp',
    alt: text(
      'The Final Core · Chapter 07 · Systems United. Niebieski rdzeń i sześć dzielnic Bernecki World',
      'The Final Core · Chapter 07 · Systems United. Blue core and six districts of Bernecki World',
    ),
    demo: '/final/',
  },
}

export const caseSlugs = cases.map((p) => p.slug)
export function caseStudies(en: boolean) {
  const lang = en ? 'en' : 'pl'
  const prefix = en ? '/en' : ''
  const localize = (stage: Stage) => ({ title: stage.title[lang], detail: stage.detail[lang] })
  return cases.map((p) => {
    const media = references[p.slug]
    return {
      name: p.name,
      slug: p.slug,
      status: p.status[lang],
      intro: p.intro[lang],
      problem: p.problem[lang],
      role: p.role[lang],
      flow: p.flow.map(localize),
      parallel: p.parallel?.map(localize),
      architecture: p.architecture[lang],
      decision: p.decision[lang],
      effect: p.effect[lang],
      limit: p.limit[lang],
      scenario: p.scenario[lang],
      sample: p.sample[lang],
      extra: p.extra,
      image: { src: '/images/projects/' + media.src, alt: media.alt[lang] },
      url: prefix + '/engineering/' + p.slug + '/',
      proof:
        media.demo?.startsWith('/')
          ? media.demo
          : p.source
            ? media.repository + '/blob/' + p.source
            : media.demo
              ? media.demo.replace(/\/$/, '') + (media.anchor ?? '')
              : prefix + '/case-studies/b-ai',
      demo: media.demo,
      publicCode: Boolean(p.source),
    }
  })
}
export type Case = ReturnType<typeof caseStudies>[number]

export function caseMeta(caseId: string, en: boolean) {
  const p = caseStudies(en).find((item) => item.slug === caseId)
  if (!p) throw Error('Unknown Engineering case ' + caseId)
  return {
    title: p.name + ' — ' + (en ? 'Engineering case study' : 'Analiza techniczna') + ' · Kacper Bernecki',
    description: p.intro,
    image: p.image?.src ?? '/images/profile-3-cutout.png',
  }
}
