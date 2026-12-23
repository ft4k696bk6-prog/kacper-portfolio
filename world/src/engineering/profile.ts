// The Engineering profile preserved the verification URLs for both certificates.
const text = (pl: string, en: string) => ({ pl, en })
export const contributions = [
  {
    "name": "Prefect",
    "number": 24302,
    "href": "https://github.com/PrefectHQ/prefect/pull/24302",
    "summary": {
      "pl": "Scalono 22.12.2026. Poprawiono ścieżki migracji SQLite i PostgreSQL w dokumentacji dla kontrybutorów; zweryfikowano katalogi i notatki migracyjne.",
      "en": "Merged 22 Dec 2026. Corrected SQLite and PostgreSQL migration paths in the contributor guide; validated directories and migration notes."
    }
  },
  {
    "name": "React Native Builder Bob",
    "number": 967,
    "href": "https://github.com/callstack/react-native-builder-bob/pull/967",
    "summary": {
      "pl": "Scalono 20.12.2026. Resolver zachowuje warianty platformowe przy różnych rozszerzeniach plików. 13 testów resolvera i 47 testów workspace przeszło.",
      "en": "Merged 20 Dec 2026. Resolver preserves platform variants across source extensions. 13 resolver tests and 47 workspace tests passed."
    }
  },
  {
    "name": "Ragbits",
    "number": 996,
    "href": "https://github.com/deepsense-ai/ragbits/pull/996",
    "summary": {
      "pl": "Scalono 20.12.2026. Odrzucanie zerowych i ujemnych rozmiarów partii przed odczytem dokumentów. 63 testy narzędzi core przeszły.",
      "en": "Merged 20 Dec 2026. Rejects zero and negative batch sizes before consuming input. 63 core utility tests passed."
    }
  },
  {
    "name": "Typesense",
    "number": 172,
    "href": "https://github.com/typesense/typesense-python/pull/172",
    "summary": {
      "pl": "Scalono 16.12.2026. Typy schematu kolekcji akceptują udokumentowane kody języków. Cztery przykładowe deklaracje przechodzą Pyright.",
      "en": "Merged 16 Dec 2026. Collection field schema types accept documented language codes. Four sample declarations pass Pyright."
    }
  },
  {
    "name": "SearchApi",
    "number": 27,
    "href": "https://github.com/SearchApi/n8n-nodes-searchapi/pull/27",
    "summary": {
      "pl": "Scalono 15.12.2026. Integracja n8n zachowuje jawnie zapisane frazy „undefined” i „null” w wyszukiwaniu Bing, bez zmiany obsługi pustych wartości.",
      "en": "Merged 15 Dec 2026. The n8n Bing integration preserves explicitly saved literal queries “undefined” and “null” without changing empty-value handling."
    }
  },
  {
    "name": "incident.io",
    "number": 212,
    "href": "https://github.com/incident-io/backstage-plugins/pull/212",
    "summary": {
      "pl": "Scalono 15.12.2026. Brak namespace w Backstage daje identyfikator z przestrzenią default zamiast undefined. Trzy testy helpera przeszły.",
      "en": "Merged 15 Dec 2026. Missing Backstage namespace uses default rather than undefined in the external ID. Three helper tests passed."
    }
  },
  {
    "name": "GrowthBook",
    "number": 180,
    "href": "https://github.com/growthbook/growthbook-python/pull/180",
    "summary": {
      "pl": "Scalono 15.12.2026. SDK Pythona zachowuje pierwszą pustą wartość w nadpisaniu eksperymentu, zgodnie z SDK JavaScript. 1956 testów przeszło.",
      "en": "Merged 15 Dec 2026. The Python SDK preserves the first blank experiment override, matching the JavaScript SDK. 1,956 tests passed."
    }
  },
  {
    "name": "Prismic SDK",
    "number": 510,
    "href": "https://github.com/prismicio/prismic-client/pull/510",
    "summary": {
      "pl": "Scalono 14.12.2026. Lokalny test z fake timers: zbędne opóźnienie po osiągnięciu limitu zmniejszone z 500 ms do 0 ms; zachowany odstęp między kolejnymi stronami.",
      "en": "Merged 14 Dec 2026. Local fake-timer verification: removed the unnecessary 500 ms wait after reaching the requested limit, retaining the delay between pages."
    }
  },
  {
    "name": "Windmill",
    "number": 13073,
    "href": "https://github.com/windmill-labs/windmill/pull/13073",
    "summary": {
      "pl": "Scalono 10.12.2026. Metody klienta Python get_progress i set_progress używają właściwego workspace; zweryfikowano GET i POST z mockiem transportu HTTP.",
      "en": "Merged 10 Dec 2026. Two Python client methods, get_progress and set_progress, use the configured workspace. GET and POST verified at a mocked HTTP boundary."
    }
  },
  {
    "name": "Shopware Frontends",
    "number": 2949,
    "href": "https://github.com/shopware/frontends/pull/2949",
    "summary": {
      "pl": "Scalono 10.12.2026. Dwa pakiety uwzględniają opcjonalny priorytet ładowania obrazów CMS. Lokalny fixture TypeScript: pięć błędów TS2339 przed zmianą, zero po niej; pełny zestaw monorepo nie był uruchamiany.",
      "en": "Merged 10 Dec 2026. Two packages expose the optional CMS image fetch priority. Local TypeScript fixture: five TS2339 errors before the change, zero after; full monorepo suite not run."
    }
  }
]

export const credentials = [
  {
    title: 'Google Analytics Certification (2026)',
    issuer: 'Google Skillshop',
    image: '/credentials/analytics.png',
    width: 600,
    height: 464,
    verification: 'https://skillshop.credential.net/cf35fc80-13aa-41ba-a6ac-4f6389d84d1f',
    date: '2026-12',
    dateLabel: { pl: 'grudzień 2026', en: 'December 2026' },
  },
  {
    title: 'ScrumLearn® Scrum Awareness Certified',
    issuer: 'iLEARN – Innovative Learning',
    image: '/credentials/scrum.jpg',
    width: 1200,
    height: 630,
    verification: 'https://badges.innovativelearning.eu/badge/06dc532b-d3fb-4577-aa9d-5fcf51039ff1',
    date: '2025-08',
    dateLabel: { pl: 'sierpień 2025', en: 'August 2025' },
  },
]
export const areas = [
  text('Frontend', 'Frontend'),
  text('Backend', 'Backend'),
  text('Bazy danych', 'Databases'),
  text('AI, modele i agenci', 'AI, models & agents'),
  text('API i integracje', 'API & integrations'),
  text('Automatyzacja', 'Automation'),
  text('Infrastruktura i wdrożenia', 'Infrastructure & deployment'),
  text('Analityka', 'Analytics'),
  text('Produkt i reguły biznesowe', 'Product & business logic'),
]
const expertise: [number, string, string, string, string][] = [
  [
    3,
    'OpenAI',
    'portfolio',
    'Asystent portfolio używa modelu gpt-oss-20b przez OpenRouter. Z historii wybieram ostatnie pytanie użytkownika, a odpowiedź ograniczam do 256 tokenów.',
    'The portfolio assistant uses gpt-oss-20b through OpenRouter. I select the latest user question from the thread and cap the response at 256 tokens.',
  ],
  [
    3,
    'Anthropic · Claude',
    'b-ai',
    'B-AI dobiera model do zadania. Przy zapisie pól w CRM ważna jest obsługa ustrukturyzowanej odpowiedzi i koszt pojedynczego wywołania.',
    'B-AI selects a model for the task. For CRM fields, structured output support and cost per call matter.',
  ],
  [
    3,
    'Google Gemini',
    'b-ai',
    'W module treści Gemini może przygotować materiał do oceny. Osobny etap sprawdza jego zgodność z wytycznymi marki przed akceptacją.',
    'In the content workflow, Gemini can prepare material for review. A separate step checks it against brand guidelines before approval.',
  ],
  [
    3,
    'OpenAI Codex',
    'b-ai',
    'Używam Codex do pracy nad kodem B-AI. Samo działanie aplikacji opiera się na bramce modeli i kolejce zadań.',
    'I use Codex to work on the B-AI codebase. The running application uses a model gateway and a background queue.',
  ],
  [
    3,
    'Open WebUI',
    'b-ai',
    'Rozmowa może uruchomić zadanie w tle. W trakcie jego wykonywania użytkownik nadal może korzystać z czatu.',
    'A conversation can start a background task while the chat remains available.',
  ],
  [
    3,
    'Tavily',
    'b-ai',
    'Wyszukiwarka dostarcza kontekst do odpowiedzi. Wyniki z sieci trzeba sprawdzić przed wykorzystaniem w ofercie.',
    'Search provides context for a reply. Web results need verification before they can be used in a proposal.',
  ],
  [
    1,
    'Node.js',
    'portfolio',
    'Serwer Next.js sprawdza strukturę wiadomości i temat pytania, zanim poniesie koszt zapytania do modelu.',
    'The Next.js server checks the message structure and topic before incurring the cost of a model request.',
  ],
  [
    1,
    'C# · .NET',
    'cardevo',
    'W backendzie zespołu operacja na karcie i wpisy do kolejki Wallet zatwierdzają się razem. Aplikacja może później wznowić samą synchronizację.',
    'In the team backend, the card operation and pending Wallet updates commit together. The application can retry just the sync later.',
  ],
  [
    1,
    'Zod',
    'portfolio',
    'Schemat sprawdza język, role i treść wiadomości. W kolejnym kroku serwer wybiera ostatnie pytanie i kontroluje jego długość.',
    'A schema checks the language, message roles and contents. The server then selects the latest question and checks its length.',
  ],
  [
    2,
    'Neon',
    'starcars',
    'W CRM StarCars PostgreSQL przechowuje kolejkę zgłoszeń z reklam. Zapis danych formularza wyceny w Supabase to odrębna ścieżka.',
    'StarCars CRM uses PostgreSQL to store its queue of advertising leads. The website estimate form has a separate write path in Supabase.',
  ],
  [
    4,
    'SSE',
    'b-ai',
    'Bramka może przełączyć model tylko przed wysłaniem pierwszego fragmentu odpowiedzi. Dzięki temu w jednej wiadomości nie mieszają się wypowiedzi dwóch modeli.',
    'The gateway can switch models only before streaming the first chunk. This keeps a single response from splicing together output from two models.',
  ],
  [
    4,
    'Apple PassKit',
    'cardevo',
    'Po zmianie salda APNs powiadamia urządzenie. Telefon pobiera nową wersję karty, a serwer może pominąć transfer, jeśli karta jest aktualna.',
    'After a balance change, APNs notifies the device. It fetches the latest pass, and the server can skip the transfer if the device is up to date.',
  ],
  [
    4,
    'Google Wallet',
    'cardevo',
    'Przed żądaniem PATCH proces odczytuje aktualny stan karty. Spóźnione zadanie nie odtwarza starego salda z chwili zakolejkowania.',
    'The worker reads the current pass before issuing PATCH. A delayed job does not replay the balance from the time it entered the queue.',
  ],
  [
    5,
    'Webhooks',
    'starcars',
    'Powtórne doręczenie tego samego zgłoszenia Google Ads ma zwrócić sukces i zachować jeden rekord. Dwa różne ID mogą mieć ten sam telefon.',
    'A repeat delivery of a Google Ads submission should return success and leave one record. Two distinct IDs may share a phone number.',
  ],
  [
    5,
    'Zernio',
    'b-ai',
    'W teście integracji można było odczytać listę kont. Przygotowanie publikacji i zatwierdzenie jej wysyłki to osobne czynności.',
    'The integration test covered reading the account list. Drafting a post and approving its publication are separate steps.',
  ],
  [
    6,
    'Playwright',
    'interactive-portfolio',
    'W Chromium i WebKit sprawdzam przejście do rozdziału 07, start misji i powrót z mapy. Test potwierdza, że dokument pozostaje ten sam.',
    'In Chromium and WebKit I check entry into chapter 07, mission start and the return from the hub. The test verifies document identity across transitions.',
  ],
  [
    6,
    'Vitest · PGlite',
    'b-crm',
    'Test uruchamia funkcję importu na bazie PGlite. Rozróżnia pominięcie znanego telefonu od błędu, który ma wycofać całą partię.',
    'A test runs the import function in PGlite. It distinguishes skipping a known phone number from an error that must roll back the entire batch.',
  ],
  [
    0,
    'WebGL',
    'interactive-portfolio',
    'Rozdział 07 oddziela silnik misji od renderowania. Na urządzeniu bez WebGL ten sam stan obsługuje mapa 2D.',
    'Chapter 07 separates the mission engine from rendering. On devices without WebGL the same state drives a 2D map.',
  ],
  [
    0,
    'GSAP',
    'interactive-portfolio',
    'W portfolio ScrollTrigger przesuwa dekoracyjne tło niezależnie od aktywnych kart. Ustawienie ograniczenia ruchu wyłącza efekt.',
    'In the portfolio, ScrollTrigger moves the backdrop independently from the interactive cards. Reduced motion disables the effect.',
  ],
  [
    3,
    'Exa',
    'b-ai',
    'Wyszukiwanie przez OpenRouter ma dwa ograniczenia. Exa zwraca maksymalnie pięć wyników, a model może wykonać do dwóch kroków wyszukiwania.',
    'The OpenRouter search path caps Exa at five results and gives the model at most two search steps.',
  ],
  [
    3,
    'Paperclip · Hermes',
    'b-ai',
    'W teście przekazania zadania bramka zapisywała jego identyfikator, żeby po restarcie wrócić do sprawdzania stanu.',
    'In a task handoff test, the gateway stored the task ID so it could resume status checks after a restart.',
  ],
  [
    1,
    'Pillow',
    'b-ai',
    'Po wygenerowaniu obrazu sprawdzam wymiary, a następnie nakładam oryginalny plik logo i nagłówek. Model nie musi odtwarzać znaków marki.',
    'After generation I check the dimensions and composite the original logo and headline over the image. This keeps brand marks faithful to the source files.',
  ],
  [
    7,
    'gtag.js',
    'portfolio',
    'Wyłączam automatyczne odsłony i wysyłam page_view przy zmianie trasy. Osobne zdarzenia contact_reveal i contact_click odróżniają odsłonięcie danych od kliknięcia.',
    'I disable automatic page views and emit page_view on route changes. The contact_reveal and contact_click events distinguish revealing contact details from using a link.',
  ],
  [
    7,
    'Google Tag Manager',
    'portfolio',
    'W portfolio kontener GTM ładuje się po wyrażeniu zgody na analitykę i tylko przy skonfigurowanym identyfikatorze. Formularz działa również bez skryptów pomiarowych.',
    'The portfolio loads the GTM container only with analytics consent and a configured ID. The form still works without tracking scripts.',
  ],
  [
    0,
    'React',
    'starcars',
    'Przelicza kwotę po zmianie silnika, portu lub kursu. Klient może porównać warianty bez ponownego wypełniania formularza.',
    'Recalculates the estimate as engine, port or rate changes so buyers can compare options without starting over.',
  ],
  [
    0,
    'TypeScript',
    'interactive-portfolio',
    'W The Final Core każda komenda ma własny zestaw pól. Zmiana szkicu wymaga treści i identyfikatora zadania. Zatwierdzenie wymaga tylko identyfikatora.',
    'Each command in The Final Core has its own fields. Editing a draft requires its text and task ID. Approval only needs the ID.',
  ],
  [
    1,
    'Next.js',
    'b-crm',
    'API sprawdza uprawnienia kierownika do zespołu przed zmianą właściciela leada. Samo ukrycie przycisku w interfejsie nie wystarcza.',
    'The API checks manager scope before changing a lead owner. Hiding an action in the UI alone would leave the record unprotected.',
  ],
  [
    1,
    'Python · FastAPI',
    'b-ai',
    'Bramka rozdziela odpowiedzi przesyłane do czatu i zadania w tle. Dłuższa operacja nie blokuje rozmowy.',
    'The gateway separates streamed chat replies from background jobs so longer tasks do not block the conversation.',
  ],
  [
    1,
    'ASP.NET Core',
    'cardevo',
    'Wspólny backend izoluje operacje demonstracyjne od danych konkretnej firmy. Wizyty testowe nie zaburzają jej raportów.',
    'The team backend isolates demo operations from tenant data so trial visits stay out of business reports.',
  ],
  [
    2,
    'PostgreSQL',
    'starcars',
    'Transakcyjna blokada według identyfikatora zgłoszenia zapobiega utworzeniu dwóch rekordów przy równoczesnych webhookach.',
    'A transaction lock keyed to submission ID prevents concurrent webhooks from creating two records.',
  ],
  [
    2,
    'Supabase',
    'b-crm',
    'Auth i polityki RLS ograniczają widoczność leadów zgodnie z rolą pracownika.',
    'Auth and row-level security policies restrict lead visibility according to staff roles.',
  ],
  [
    2,
    'PostgreSQL · outbox',
    'cardevo',
    'Zmiana salda i zdarzenie do wysyłki trafiają do jednej transakcji. Aktualizacja karty może poczekać na dostępność dostawcy.',
    'The balance and pending event share one transaction so the card update can wait for provider availability.',
  ],
  [
    2,
    'SQLite',
    'b-ai',
    'Notatki i zadania są powiązane z właścicielem i projektem. Stan lokalny przetrwa restart procesu.',
    'Owner and project identifiers scope notes and jobs. Local state survives a process restart.',
  ],
  [
    3,
    'OpenRouter',
    'portfolio',
    'Serwer przekazuje modelowi publiczne opisy projektów i ogranicza długość odpowiedzi, żeby kontrolować koszt zapytań.',
    'The server supplies public project descriptions and bounds response length to control request costs.',
  ],
  [
    3,
    'MCP',
    'b-ai',
    'W integracji z kontami społecznościowymi narzędzie odczytuje listę dostępnych profili. Publikacja wymaga osobnego zatwierdzenia.',
    'The social integration reads the list of accessible profiles. Publishing requires separate approval.',
  ],
  [
    4,
    'Wallet APIs',
    'cardevo',
    'W projekcie zespołowym APNs inicjuje pobranie zaktualizowanej karty Apple, a REST PATCH zmienia obiekt Google po dodaniu pieczątki.',
    'In the team implementation APNs prompts a pass refresh on Apple, while REST PATCH updates the Google object after a stamp.',
  ],
  [
    4,
    'NBP API',
    'starcars',
    'Kurs USD/PLN zasila wycenę. Możliwość ręcznej korekty pozwala liczyć dalej przy niedostępności źródła.',
    'The USD/PLN rate feeds the estimate. A manual override keeps the calculator usable during an outage.',
  ],
  [
    4,
    'Graph API',
    'starcars',
    'Po odebraniu webhooka proces pobiera dane kontaktu z Meta. Zapis zdarzenia w kolejce pozwala wrócić do niego po błędzie API.',
    'After a webhook arrives, a worker fetches lead details from Meta. Keeping the event in a queue allows retries after API failure.',
  ],
  [
    5,
    'Google Sheets',
    'b-crm',
    'Importer porównuje daty i numery telefonów, aby ponowne pobranie wiersza nie zmieniło przydziału klienta.',
    'The importer compares dates and phone numbers so reading a row twice preserves account ownership.',
  ],
  [
    5,
    'Meta CRM',
    'b-crm',
    'Kolejka oddziela zgłaszanie kwalifikowanych konwersji do Meta od pracy w CRM. Nieudane próby można powtórzyć. W demonstracji wysyłka jest wyłączona.',
    'A queue decouples qualified conversion reporting to Meta from CRM activity and supports retries. Dispatch is disabled in the demo.',
  ],
  [
    5,
    'asyncio',
    'b-ai',
    'Kolejka zadań w tle może poczekać na decyzję pracownika. Po zatwierdzeniu wraca do zapisanego zadania.',
    'A background queue can pause for staff review and resume the stored task after approval.',
  ],
  [
    6,
    'GitHub Actions',
    'b-crm',
    'Kolejne zmiany w CRM przechodzą przez lint, kontrolę typów, testy i kompilację. Błędy widać przed scaleniem kodu.',
    'CRM changes go through lint, type checks, tests and a build to surface failures before merging.',
  ],
  [
    6,
    'Vite',
    'interactive-portfolio',
    'Vite dzieli kod finału na moduły. Gra może pobrać logikę rozdziału i scenę 3D osobno, bez uruchamiania pozostałych rozdziałów.',
    'Vite splits the finale into modules. The game can load the chapter logic and 3D scene separately without starting the other chapters.',
  ],
  [
    0,
    'Three.js',
    'interactive-portfolio',
    'Ślad wybranego zdarzenia powstaje z wpisów w dzienniku. Niebieskie ścieżki pokazują przepływ danych między dzielnicami, a bursztynowe obieg energii przy instalacji PV.',
    'The event log drives the selected trace. Blue paths show data moving between districts and amber paths show the local flow of energy at the solar installation.',
  ],
  [
    6,
    'Vercel',
    'portfolio',
    'Publiczna wersja portfolio obsługuje zapytania do modelu po stronie serwera. Klucz usługi pozostaje poza kodem przeglądarki.',
    'The public portfolio handles model requests on the server, keeping the service key out of the browser bundle.',
  ],
  [
    7,
    'Google Analytics',
    'starcars',
    'Po potwierdzeniu zapisu telefonu i wyceny StarCars wysyła zdarzenie contact_saved, o ile użytkownik zgodził się na pomiar. Samo otwarcie formularza nie zwiększa liczby kontaktów.',
    'StarCars emits contact_saved after the phone number and estimate are saved, subject to analytics consent. Opening the form alone does not count as a lead.',
  ],
  [
    8,
    'QR · Wallet',
    'cardevo',
    'Skan identyfikuje kartę, a dopiero kasjer potwierdza pieczątkę. Powtórzenie tej samej operacji zachowuje saldo.',
    'A scan identifies the pass. A cashier confirms the stamp. Replaying the same operation preserves the balance.',
  ],
  [
    8,
    'PDF',
    'b-crm',
    'Koszt instalacji, magazynu i rat trafia do oferty, którą handlowiec może zapisać z poziomu przeglądarki.',
    'Installation, storage and instalment amounts feed a quote the sales rep can save from the browser.',
  ],
]
export const topics = (en: boolean) =>
  en
    ? [
        [
          'From process to system',
          'I start with the people who use the system. In B-CRM, a manager assigns a lead and a sales rep records the call. Those responsibilities define API permissions.',
        ],
        [
          'Debugging and QA',
          'I reproduce the failure with a small input, then turn it into a regression case. In the portfolio assistant, tests check that “api” inside “capital” cannot trigger a model call on its own.',
        ],
        [
          'Delivery and APIs',
          'I check what happens on retries and partial failure. In B-CRM, GitHub Actions runs lint, type checks, tests and a build. A separate demo keeps real lead data out of walkthroughs.',
        ],
        [
          'AI-assisted development',
          'I use OpenAI Codex for development and worked with Anthropic Claude on the Cardevo receipt pilot. In B-AI I separate creating a draft from approving an action on a customer account.',
        ],
      ]
    : [
        [
          'Od procesu do systemu',
          'Zaczynam od osób, które będą korzystać z systemu. W B-CRM kierownik przydziela lead, a handlowiec zapisuje wynik rozmowy. Ten podział wyznacza uprawnienia w API.',
        ],
        [
          'Debugowanie i jakość',
          'Odtwarzam błąd na małym przykładzie i zamieniam go w test regresji. W asystencie portfolio sprawdzam, czy „api” w słowie „napisz” nie wywoła zapytania do modelu.',
        ],
        [
          'Wdrożenia i API',
          'Sprawdzam ponowienia i częściowe awarie. W B-CRM GitHub Actions uruchamia lint, kontrolę typów, testy i kompilację. Osobne demo chroni dane kontaktowe podczas prezentacji.',
        ],
        [
          'Praca z AI',
          'Do programowania używam OpenAI Codex. W pilotażu kwitów odbioru Cardevo pracowałem z Claude od Anthropic. W B-AI oddzielam tworzenie szkicu od zatwierdzania czynności na koncie klienta.',
        ],
      ]

export function competenceMap(en: boolean) {
  return [3, 0, 1, 2, 4, 5, 6, 7, 8].map(index => ({
    label: en ? areas[index].en : areas[index].pl,
    items: expertise
      .filter(([area]) => area === index)
      .map(([, name, slug, pl, english]) => ({
        id: 'tech-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name,
        slug,
        text: en ? english : pl,
      })),
  }))
}
