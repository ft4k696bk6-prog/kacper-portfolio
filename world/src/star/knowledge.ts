// Reviewed sources and limits in STAR-SOURCES.md. All payloads use a game schema.
// The optional snippets are short excerpts from StarCars, not code that runs in the simulator.
export interface NodeInfo {
  id: string
  title: string
  tech: string
  role: string
  problem: string
  links: string[]
  flow: string
  payload: string
  status: string
  url: string
  snippet?: string
}

const product = 'https://star-cars.us/'
const caseStudy = 'https://bernecki.dev/case-studies/starcars'
const io = (input: Record<string, unknown>, output: Record<string, unknown>) =>
  JSON.stringify({ input, output })

export function architecture(en = false): NodeInfo[] {
  const t = (pl: string, english: string) => (en ? english : pl)
  const site = t('Potwierdzone w kodzie witryny', 'Verified in the website source')
  const crm = t('Potwierdzone w kodzie StarCars CRM', 'Verified in the StarCars CRM source')
  return [
    {
      id: 'web',
      title: t('Witryna', 'Website'),
      tech: 'React 19 · TypeScript · Vite · Three.js · GSAP',
      problem: t(
        'Klient ma link do aukcji, ale nie wie, co sprawdzić przed zakupem.',
        'A buyer has an auction link but needs to know what to check before buying.',
      ),
      role: t(
        'Witryna opisuje import i udostępnia katalog aukcji. Studium przypadku opisuje wykorzystanie 3D i animacji do prezentacji usługi. Licytacja w tej grze jest fikcyjna.',
        'The site explains the import process and provides an auction catalogue. The case study describes using motion and 3D to illustrate the service. In-game bidding is fictional.',
      ),
      links: ['form', 'quote', 'analytics', 'deploy'],
      flow: t(
        'Klient wybiera pojazd z katalogu i przechodzi do zapytania.',
        'The buyer picks a listing and starts an enquiry.',
      ),
      payload: io({ make: 'BMW', model: 'X5' }, { lot: 'DEMO-17', action: 'request_quote' }),
      status: t('Kod witryny i studium przypadku', 'Website source and case study'),
      url: product + 'aukcje',
      snippet: '<HomeAuctionPreview />',
    },
    {
      id: 'form',
      title: t('Formularz', 'Form'),
      tech: 'React · TypeScript',
      problem: t(
        'Błąd w numerze telefonu utrudnia oddzwonienie.',
        'An invalid phone number can prevent a callback.',
      ),
      role: t(
        'Formularz sprawdza znaki i liczbę cyfr w numerze. Przyjmuje opis auta, VIN lub link. Kalkulacja może trafić do treści zgłoszenia.',
        'The form checks the phone characters and digit count. It accepts a vehicle description, VIN or link. It can include an estimate with the request.',
      ),
      links: ['web', 'api', 'quote', 'analytics'],
      flow: t(
        'Wybór usługi → telefon → zapis kontaktu → dodatkowe dane auta.',
        'Service choice → phone number → contact capture → optional vehicle details.',
      ),
      payload: io({ phoneDigits: 6 }, { valid: false, reason: 'INVALID_PHONE' }),
      status: site,
      url: product,
      snippet: "const n=phone.trim(),digits=n.replace(/\\D/g,'');",
    },
    {
      id: 'api',
      title: 'API',
      tech: 'HTTP · JSON · JavaScript',
      problem: t(
        'Serwer musi odróżnić poprawne zgłoszenie od nieobsługiwanego żądania.',
        'The server needs to identify unsupported requests.',
      ),
      role: t(
        'Warstwa kontaktu na stronie kontroluje metodę, pochodzenie i format danych, a następnie przekazuje zgłoszenie do przetworzenia. Gra symuluje dalszą drogę do CRM.',
        'The website checks method, origin and format before forwarding a submission for processing. The game simulates its onward path to CRM.',
      ),
      links: ['form', 'backend', 'analytics'],
      flow: t(
        'Żądanie kontaktowe → kontrola formatu → odpowiedź HTTP.',
        'Contact request → format check → HTTP response.',
      ),
      payload: io({ method: 'POST', contentType: 'text/plain' }, { status: 415, accepted: false }),
      status: site,
      url: product,
      snippet: 'const contentType = String(req.headers["content-type"] || "").toLowerCase();',
    },
    {
      id: 'auth',
      title: t('Dostęp', 'Access'),
      tech: 'Neon Auth · JWT · PostgreSQL RLS',
      problem: t(
        'Każda osoba w zespole powinna widzieć tylko dozwolone dane.',
        'Each team member needs access only to permitted data.',
      ),
      role: t(
        'Neon Auth obsługuje logowanie i sesje. PostgreSQL stosuje reguły dostępu do poszczególnych wierszy. Gra korzysta wyłącznie z fikcyjnych rekordów.',
        'Neon Auth handles sign-in and sessions. PostgreSQL applies row-level access policies. The game uses fictional records only.',
      ),
      links: ['backend', 'db', 'crm'],
      flow: t(
        'Sesja użytkownika → API danych → reguły dostępu.',
        'User session → data API → access policies.',
      ),
      payload: io({ session: 'expired' }, { action: 'sign_in' }),
      status: crm,
      url: 'https://neon.com/docs/auth/overview',
      snippet: 'const admin = profile?.role === "admin";',
    },
    {
      id: 'backend',
      title: 'Backend',
      tech: 'Next.js 16 · Meta Lead Ads · Graph API · HMAC',
      problem: t('Ten sam webhook może dotrzeć kilka razy.', 'The same webhook can arrive more than once.'),
      role: t(
        'Kod CRM weryfikuje podpis zdarzenia Meta, odkłada je w kolejce i pobiera dane formularza. Ponowiony identyfikator nie tworzy drugiego wpisu. Messenger i Instagram Direct nie są potwierdzonymi kanałami.',
        'CRM code checks the Meta event signature, queues the event and retrieves form data. Repeated IDs do not create a second entry. Messenger and Instagram Direct are not confirmed channels.',
      ),
      links: ['api', 'auth', 'db', 'crm', 'deploy'],
      flow: t(
        'Meta Lead Ads → weryfikacja → kolejka → Graph API → lead na etapie „Nowy”.',
        'Meta Lead Ads → verification → queue → Graph API → lead at the “Nowy” stage.',
      ),
      payload: io({ event: 'DEMO-42', attempt: 2 }, { created: false, records: 1 }),
      status: t(
        'Kod integracji potwierdzony · aktywność usługi niesprawdzona',
        'Integration code verified · live status untested',
      ),
      url: 'https://developers.facebook.com/docs/marketing-api/guides/lead-ads/',
      snippet: 'on conflict (leadgen_id) do nothing',
    },
    {
      id: 'db',
      title: t('Baza danych', 'Database'),
      tech: 'Neon Postgres · Neon Data API · PostgREST',
      problem: t(
        'Firma potrzebuje osobnej bazy z historią kontaktu i dokumentami.',
        'The company needs a dedicated database for contact history and documents.',
      ),
      role: t(
        'StarCars CRM ma własną bazę PostgreSQL. Łączy leady, etapy, przypomnienia i załączniki. Gra nie ma połączenia z bazami StarCars ani B-CRM.',
        'StarCars CRM has a dedicated PostgreSQL database for leads, stages, reminders and attachments. The game has no connection to StarCars or B-CRM databases.',
      ),
      links: ['auth', 'backend', 'crm', 'notify'],
      flow: t(
        'Zapytanie o rekord → zakres uprawnień → dane do panelu.',
        'Record request → access scope → workspace data.',
      ),
      payload: io({ lead: 'DEMO-17' }, { stage: 'Oferta', attachments: 2 }),
      status: crm,
      url: 'https://neon.com/docs/data-api/overview',
      snippet: 'if (!leadFetchError) setLeads(allLeads);',
    },
    {
      id: 'crm',
      title: 'CRM',
      tech: 'Next.js 16 · React 19 · TypeScript',
      problem: t(
        'Handlowiec potrzebuje historii rozmowy, budżetu i danych auta w jednym miejscu.',
        'A sales rep needs conversation history, budget and vehicle details in one place.',
      ),
      role: t(
        'Karta leada łączy kontakt z budżetem, numerem VIN i aukcją. StarCars CRM jest odrębnym systemem. Przejście do B-CRM w grze służy porównaniu obu projektów.',
        'The lead record ties contact details to a budget, VIN and auction. StarCars CRM is a separate system. The game links to B-CRM so you can compare the two projects.',
      ),
      links: ['db', 'assign', 'quote', 'notify'],
      flow: t(
        'Domyślne etapy w kodzie to Nowy, Nie odbiera, Call back, Oferta i Deal.',
        'The default stages in the code are Nowy, Nie odbiera, Call back, Oferta and Deal.',
      ),
      payload: io({ lead: 'DEMO-17', model: 'X5' }, { stage: 'Nowy', budgetPLN: 120000 }),
      status: crm,
      url: product,
      snippet: 'const [leads, setLeads] = useState<Lead[]>([]);',
    },
    {
      id: 'assign',
      title: t('Opiekun', 'Owner'),
      tech: t('StarCars CRM · przypisanie opiekuna', 'StarCars CRM · lead ownership'),
      problem: t(
        'Zespół musi wiedzieć, kto odpowiada za kolejny kontakt.',
        'The team must know who owns the next call.',
      ),
      role: t(
        'CRM pozwala przypisać pracownika do zaznaczonych rekordów. W grze sprawdzasz reguły przypisywania i tworzysz szkice odpowiedzi lokalnie. Brak potwierdzenia produkcyjnej usługi AI do tej operacji.',
        'The CRM lets a user assign selected records to a staff member. Game rules and response drafts run locally. A production AI service for this step was not verified.',
      ),
      links: ['crm', 'db', 'notify'],
      flow: t(
        'Wybrane leady → wskazanie opiekuna → zapis odpowiedzialności.',
        'Selected leads → owner selection → ownership recorded.',
      ),
      payload: io({ lead: 'DEMO-17', owner: 'TEAM-2' }, { assigned: true }),
      status: t(
        'Ręczne przypisanie w CRM · automatyzacja i AI w grze',
        'Manual assignment verified · automation and AI simulated',
      ),
      url: product,
      snippet: 'assigned_to: matchedProfile?.id || null,',
    },
    {
      id: 'quote',
      title: t('Kalkulator', 'Calculator'),
      tech: 'TypeScript · NBP API',
      problem: t(
        'Sama cena na aukcji nie wystarcza do ustalenia budżetu.',
        'An auction price alone cannot determine a budget.',
      ),
      role: t(
        'Kalkulator strony pobiera kurs USD/PLN z NBP z wartością zapasową. Szacuje transport i opłaty. Wynik może zasilić formularz. Oferta do druku i jej akceptacja są symulacją.',
        'The website calculator fetches the NBP USD/PLN rate with a fallback. It estimates transport and fees and can prefill the form. Printable offers and approvals are simulated.',
      ),
      links: ['web', 'form', 'crm'],
      flow: t(
        'Cena i trasa → przeliczenie na złote → zestawienie do zapytania. Gra używa własnych przykładowych kursów.',
        'Price and route → PLN conversion → enquiry summary. The game uses its own sample rates.',
      ),
      payload: io({ purchaseUSD: 15000, sampleUSDPLN: 4 }, { purchaseOnlyPLN: 60000 }),
      status: t(
        'Kalkulator witryny potwierdzony · w grze odrębny model',
        'Website calculator verified · separate game model',
      ),
      url: caseStudy,
      snippet: 'const rate = Number(data?.rates?.[0]?.mid)\nif (rate > 0) setUsdPln(rate)',
    },
    {
      id: 'notify',
      title: t('Przypomnienia', 'Reminders'),
      tech: t('StarCars CRM · powiadomienia i zadania', 'StarCars CRM · alerts and tasks'),
      problem: t(
        'Ważny telefon łatwo przeoczyć, szczególnie po nieudanej próbie.',
        'A follow-up call is easy to miss after an unsuccessful attempt.',
      ),
      role: t(
        'Panel pokazuje nieprzeczytane powiadomienia, dzisiejsze rozmowy i zaległe oddzwonienia. W grze szkic wiadomości pozostaje na urządzeniu.',
        'The workspace shows unread notifications, calls due today and overdue callbacks. Draft messages stay on this device.',
      ),
      links: ['assign', 'db', 'crm'],
      flow: t(
        'Termin w karcie leada → przypomnienie → lista oddzwonień.',
        'Next-contact date → reminder → callback list.',
      ),
      payload: io({ lead: 'DEMO-17', followUpDays: 2 }, { task: 'callback', sent: false }),
      status: crm,
      url: product,
      snippet: 'if (notificationRows.data) setNotifications(notificationRows.data);',
    },
    {
      id: 'analytics',
      title: t('Analityka', 'Analytics'),
      tech: 'Google · dataLayer · TypeScript',
      problem: t(
        'Analiza formularza wymaga rozróżnienia rozpoczęcia, błędu i zapisu.',
        'A form funnel needs separate start, failure and save events.',
      ),
      role: t(
        'Kod witryny rejestruje etapy formularza po zgodzie na pomiar. Gra nie wysyła tych zdarzeń do usług analitycznych.',
        'The site tracks form stages after measurement consent. The game does not submit these events to analytics services.',
      ),
      links: ['web', 'form', 'api'],
      flow: t('Zgoda → zdarzenie formularza → warstwa danych.', 'Consent → form event → data layer.'),
      payload: io({ event: 'quote_form_started', consent: false }, { tracked: false }),
      status: site,
      url: product,
      snippet: 'if (!hasMeasurementConsent()) return',
    },
    {
      id: 'deploy',
      title: t('Hosting', 'Hosting'),
      tech: 'Vercel · Next.js · Vite',
      problem: t(
        'Witryna publiczna i wewnętrzny CRM mają różne wymagania wdrożeniowe.',
        'The public site and the internal CRM have different deployment needs.',
      ),
      role: t(
        'Studium przypadku wskazuje Vercel dla witryny. Dokumentacja CRM opisuje osobną aplikację Next.js na Vercel. Gra Bernecki World działa w przeglądarce z React, Three.js i zapisem lokalnym.',
        'The case study lists Vercel for the website. CRM documentation describes a separate Next.js application on Vercel. Bernecki World runs in a browser using React, Three.js and local storage.',
      ),
      links: ['web', 'backend', 'crm'],
      flow: t(
        'Osobne kompilacje → serwis informacyjny i panel pracowników.',
        'Separate builds → public site and employee workspace.',
      ),
      payload: io({ surface: 'crm' }, { runtime: 'Next.js', provider: 'Vercel' }),
      status: t(
        'Udokumentowana konfiguracja · bez audytu wdrożenia',
        'Documented configuration · deployment not audited',
      ),
      url: caseStudy,
      snippet: '"build": "next build"',
    },
  ]
}
