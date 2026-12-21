// Top to bottom is a reading order. Arcs are explained process steps, not inferred network calls.
export const tx = (v: string, en = false) => v.split('~')[en ? 1 : 0] || v.split('~')[0]
export const areas = {
  ai: 'AI i automatyzacje~AI & automation',
  full: 'Full stack',
  api: 'Integracje API~API integrations',
  crm: 'CRM',
  saas: 'SaaS',
  ui: 'Frontend i UI~Frontend & UI',
  back: 'Backend',
  ops: 'Infrastruktura~Infrastructure',
  mar: 'Marketing',
  games: '3D / Gry~3D / Games',
}
export const states = {
  live: 'Publiczny~Public',
  demo: 'Demo',
  pilot: 'Prototyp~Prototype',
  private: 'Wdrożenie prywatne~Private deployment',
  service: 'Realizacja~Client work',
  oss: 'Wkład open source~Open source contribution',
  world: 'Silnik portfolio~Portfolio engine',
}
export const families = {
  ui: 'Frontend',
  back: 'Backend',
  db: 'Dane~Data',
  ai: 'AI',
  api: 'API',
  auth: 'Dostęp~Access',
  host: 'Hosting',
  dev: 'DevOps',
  mar: 'Analityka i marketing~Marketing & analytics',
  art: '3D',
  motion: 'Motion',
  ux: 'UI / UX',
  mobile: 'Mobile',
  seo: 'SEO',
  qa: 'Testy~Tests',
  auto: 'Automatyzacje~Automation',
}
const definitions = {
  neon: ['Neon Auth', 'auth'],
  mcp: ['MCP', 'api'],
  dotnet: ['ASP.NET Core', 'back'],
  apns: ['APNs', 'api'],
  oas: ['OpenAPI', 'api'],
  jwt: ['JWT', 'auth'],
  docker: ['Docker', 'dev'],
  oauth: ['OAuth', 'auth'],
  zod: ['Zod', 'back'],
  stripe: ['Stripe', 'api'],
  rest: ['REST', 'api'],
  hook: ['Webhook', 'api'],
  react: ['React', 'ui'],
  ts: ['TypeScript', 'ui'],
  next: ['Next.js', 'back'],
  js: ['JavaScript', 'ui'],
  css: ['CSS', 'ui'],
  html: ['HTML', 'ui'],
  tail: ['Tailwind CSS', 'ui'],
  vite: ['Vite', 'dev'],
  pg: ['PostgreSQL', 'db'],
  rls: ['Row Level Security', 'auth'],
  sb: ['Supabase', 'back'],
  auth: ['Supabase Auth', 'auth'],
  vercel: ['Vercel', 'host'],
  vitest: ['Vitest', 'qa'],
  three: ['Three.js', 'art'],
  gsap: ['GSAP', 'motion'],
  nbp: ['NBP API', 'api'],
  apple: ['Apple Wallet', 'mobile'],
  google: ['Google Wallet', 'mobile'],
  qr: ['QR', 'mobile'],
  meta: ['Meta Ads', 'mar'],
  crm: ['B-CRM', 'auto'],
  gmail: ['Gmail', 'api'],
  llm: ['API modeli AI~AI model APIs', 'ai'],
  openai: ['OpenAI Responses API', 'ai'],
  framer: ['Framer Motion', 'motion'],
  turn: ['Cloudflare Turnstile', 'auth'],
  cal: ['Cal.com API', 'api'],
  og: ['Open Graph', 'seo'],
  r3f: ['React Three Fiber', 'art'],
  drei: ['Drei', 'art'],
  zustand: ['Zustand', 'ui'],
  lucide: ['Lucide', 'ux'],
  bun: ['Bun workspaces', 'dev'],
  hono: ['Hono', 'back'],
  drizzle: ['Drizzle ORM', 'db'],
  ue: ['Unreal Engine 5', 'art'],
  bp: ['Blueprints', 'art'],
  git: ['GitHub Actions', 'dev'],
  py: ['Python', 'back'],
  webgl: ['WebGL 2', 'art'],
  pw: ['Playwright', 'qa'],
  node: ['Node.js', 'back'],
  glsl: ['GLSL', 'art'],
  ls: ['localStorage', 'db'],
  sql: ['SQL', 'db'],
  json: ['JSON Schema', 'api'],
} as const
export type Tech = keyof typeof definitions
export type Area = keyof typeof areas
export type Status = keyof typeof states
export type Layer = { title: string; detail: string; tech: Tech[]; ref?: string }
export type Project = {
  id: string
  name: string
  status: Status
  category: string
  area: Area[]
  problem: string
  role: string
  layers: Layer[]
  tech: Tech[]
  sources: string[]
  images: string[]
  url?: string
  repo?: string
  game?: string
}
export function projectImage(p: Project, en: boolean, index = 0) {
  const src = p.images[index] || p.images[0] || ''
  return en && p.id === 'b-ai' ? src.replace('/pl-', '/en-') : src
}

export const github = 'https://github.com/ft4k696bk6-prog'
export const site = 'https://bernecki.dev'
const englishSources = new Map([
  [site + '/cyfrowi-pracownicy', site + '/en/services/digital-employees'],
  [site + '/b-ai/', site + '/en/b-ai/'],
  [site + '/case-studies/b-ai', site + '/en/case-studies/b-ai'],
  [site + '/engineering/b-ai/', site + '/en/engineering/b-ai/'],
])
export const projectSource = (url: string, en: boolean) => en ? englishSources.get(url) || url : url
const study = (slug: string) => site + '/case-studies/' + slug,
  work = (slug: string) => site + '/realizacje/' + slug
const l = (title: string, detail: string, ...tech: Tech[]): Layer => ({ title, detail, tech })
type Input = Omit<Project, 'tech' | 'images'> & { images?: string[] }
function item(p: Input): Project {
  if (p.repo) {
    const ref = p.repo + '/' + 'blob/main/.github/workflows/ci.yml'
    p.layers.push({
      ...l(
        'CI',
        'Plik workflow definiuje kontrole zmian w repozytorium. Sam zapis konfiguracji nie potwierdza wdrożenia.~The workflow defines repository checks. Configuration alone does not establish a deployment.',
        'git',
        ...(p.id === 'leasing' ? [] : ['node' as const]),
      ),
      ref,
    })
    p.sources.push(ref)
  }
  const extra: Record<string, Layer[]> = {
    cardevo: [
      l(
        'Interfejs · MVP~Interface · MVP',
        'Manifest interfejsu wskazuje Next.js, React i TypeScript. Zakres zespołowy.~The UI manifest lists Next.js, React and TypeScript. Team scope.',
        'next',
        'react',
        'ts',
      ),
      l(
        'API · MVP',
        'Dokumentacja i kod MVP. REST w ASP.NET Core, specyfikacja OpenAPI i PostgreSQL. Zakres zespołowy.~MVP sources document REST, ASP.NET Core, OpenAPI and PostgreSQL. Team scope.',
        'dotnet',
        'oas',
        'rest',
        'pg',
      ),
      l(
        'Wallet · MVP',
        'Dokumentacja opisuje aktualizacje Apple z APNs i zapis Google z JWT. Brak testu produkcji.~The design describes Apple updates with APNs and Google saves via JWT. No live verification.',
        'apns',
        'jwt',
      ),
      l(
        'MCP · test',
        'Kod i testy narzędzi do pracy nad szkicami. Publiczna dostępność niepotwierdzona.~Code and tests for draft tools. Public availability unverified.',
        'mcp',
      ),
    ],
    'b-ai': [
      l(
        'Testy lokalne~Local tests',
        'Dokumentacja wymienia kontenery dla środowiska testowego. Brak podstaw, by przypisać tę konfigurację produkcji.~Documentation describes containers in a test environment only.',
        'docker',
      ),
    ],
    'b-code': [
      l(
        'Aplikacja~Application',
        'W repozytorium widoczne są komponenty aplikacji i obsługa sesji. Zod występuje w zależnościach.~Repository evidence includes app components and session handling. Zod is a listed dependency.',
        'next',
        'react',
        'ts',
        'oauth',
        'zod',
      ),
    ],
    beatmarket: [
      l(
        'Płatności · prace~Payments · in progress',
        'Materiały rozwojowe dotyczą obsługi zdarzeń Stripe. Nie zweryfikowano transakcji.~Development work includes Stripe events. Transactions are unverified.',
        'stripe',
        'hook',
      ),
    ],
    starcars: [
      l(
        'CRM · projekt~CRM · project',
        'Dokumentacja i kod dotyczą osobnego CRM z obsługą webhooków leadów. Nie sprawdzano ruchu produkcyjnego.~The documentation and code cover a separate CRM with lead webhooks. Production traffic was not tested.',
        'next',
        'react',
        'pg',
        'hook',
        'neon',
      ),
    ],
    isto: [
      l(
        'Kod interfejsu~UI code',
        'Komponenty React, animacje i ikony. Vite przygotowuje aplikację.~React components, animation and icons. Vite builds the site.',
        'react',
        'vite',
        'framer',
        'lucide',
      ),
    ],
  }
  for (const layer of extra[p.id] || []) p.layers.push({ ...layer, ref: 'internal' })

  return {
    ...p,
    images: (p.images || []).map((x) => (x.startsWith('/') ? x : '/museum/' + x + '.webp')),
    tech: [...new Set(p.layers.flatMap((n) => n.tech))],
    sources: [...new Set([...p.sources, ...(p.repo ? [p.repo] : [])])],
  }
}
const rush = github + '/Berni-rush-demoo',
  lease = github + '/kalkulator.leasingu-1',
  nutri = github + '/berninutri-portfolio',
  web = github + '/kacper-portfolio'
export const projects: Project[] = [
  item({
    id: 'b-crm',
    name: 'B-CRM',
    status: 'demo',
    category: 'Sprzedaż i operacje~Sales and operations',
    area: ['crm', 'full', 'back', 'ui', 'ops'],
    game: 'b-crm',
    images: ['/work/bcrm-admin-dashboard.webp'],
    url: 'https://demo-crm.bernecki.dev/login',
    sources: [study('b-crm'), work('reenergy-crm')],
    problem:
      'Po podpisaniu umowy sprawa przechodzi ze sprzedaży do biura. Jak zachować kontekst i ograniczyć dostęp do danych?~How do sales hand a signed contract to operations without losing context or exposing unrelated data?',
    role: 'Kacper zaprojektował i zbudował system CRM. Publiczne demo ma własne dane i role. Wdrożenie w Re-Energy opisano osobno.~Kacper designed and built the CRM. The demo has its own data and roles. The Re-Energy rollout is documented separately.',
    layers: [
      l(
        'Interfejs~Interface',
        'Każda rola widzi inne zadania. Handlowiec wraca do zaplanowanych kontaktów, a biuro przejmuje umowy.~Role-specific views show sales follow-ups and operations handoffs.',
        'tail',
      ),
      l(
        'Frontend',
        'Komponenty prezentują statusy, komentarze i terminy w widoku konkretnego leada.~Typed UI components group status, comments and deadlines around a single lead.',
        'react',
        'ts',
      ),
      l(
        'Logika serwera~Server logic',
        'Operacje serwerowe obsługują zmiany w procesie. Demo jest hostowane na Vercel, a logika jest objęta testami.~Server operations handle workflow changes. Vercel hosts the demo and logic is covered by tests.',
        'next',
        'vitest',
        'vercel',
      ),
      l(
        'Dostęp~Access',
        'Sesja identyfikuje użytkownika. Polityki RLS ograniczają widoczne wiersze na poziomie bazy.~Sessions identify users. RLS policies restrict rows at the database boundary.',
        'auth',
        'rls',
      ),
      l(
        'Baza danych~Database',
        'Rekordy spraw, przypisania i zadania przechowuje PostgreSQL. SQL definiuje polityki i dane startowe demo.~PostgreSQL stores cases, assignments and tasks. SQL defines policies and demo seed data.',
        'pg',
        'sql',
        'sb',
      ),
    ],
  }),
  item({
    id: 'cardevo',
    name: 'Cardevo',
    status: 'live',
    category: 'Karty cyfrowe~Digital passes',
    area: ['saas', 'ui', 'mar'],
    game: 'cardevo',
    images: ['/work/cardevo-website-r2.webp', '/cardevo/stamps.webp'],
    url: 'https://cardevo.pl/',
    sources: [study('cardevo'), 'https://cardevo.pl/'],
    problem:
      'Jak zapisać gościa do programu lojalnościowego przy kasie, bez instalowania aplikacji?~How can a visitor join a loyalty program at checkout without installing an app?',
    role: 'Kacper pracował nad ofertą, stronami, ścieżką zapisu i demonstracjami branżowymi. Platformę i integracje tworzył zespół.~Kacper worked on the offer, product pages, sign-up and demos. The platform and integrations are team work.',
    layers: [
      l(
        'Wybór programu~Program selection',
        'Strona prezentuje program pieczątkowy, kupony i karty podarunkowe.~Product pages demonstrate stamp cards, coupons and gift cards.',
        'next',
      ),
      l(
        'Zapis przy kasie~Checkout',
        'Klient skanuje kod programu i otwiera ścieżkę zapisu na telefonie.~A program code opens the sign-up flow on a phone.',
        'qr',
      ),
      l(
        'Portfel telefonu~Mobile wallet',
        'Wybór portfela jest zależny od urządzenia. Obie platformy to alternatywne ścieżki zapisu.~The visitor saves a pass to the appropriate wallet. These are alternative destinations.',
        'apple',
        'google',
      ),
    ],
  }),
  item({
    id: 'starcars',
    name: 'StarCars',
    status: 'live',
    category: 'Kalkulator importu~Import calculator',
    area: ['ui', 'api', 'ops'],
    game: 'starcars',
    images: ['/work/starcars-live-current.webp'],
    url: 'https://star-cars.us/',
    sources: [study('starcars')],
    problem:
      'Jak połączyć cenę aukcyjną, transport i opłaty w jednym zapytaniu o import?~How can an enquiry carry auction price, freight and duties together?',
    role: 'Kacper przygotował witrynę, interaktywną prezentację i kalkulator. Wycena na stronie jest orientacyjna.~Kacper built the site, interactive presentation and calculator. The estimate is indicative.',
    layers: [
      l(
        'Prezentacja 3D~3D presentation',
        'Ruch i grafika 3D ilustrują ofertę importera.~3D rendering and motion illustrate the service.',
        'three',
        'gsap',
      ),
      l(
        'Parametry auta~Vehicle details',
        'Formularz zbiera cenę zakupu, region i port docelowy.~The UI collects the bid price, region and destination port.',
        'react',
        'ts',
      ),
      l(
        'Kurs i koszty~Exchange rate',
        'Kurs USD/PLN z NBP ma wartość zapasową. Wynik rozdziela transport i należności.~A fallback rate protects the USD conversion. The estimate separates shipping from fees.',
        'nbp',
      ),
      l(
        'Zapytanie~Enquiry',
        'Strona dołącza podsumowanie kalkulacji do kontaktu. Vite buduje aplikację, a Vercel ją udostępnia.~The enquiry includes the estimate. Vite builds the site and Vercel serves it.',
        'vite',
        'vercel',
      ),
    ],
  }),
  item({
    id: 'energy',
    name: 'Re-Energy System',
    status: 'private',
    category: 'Obsługa leadów OZE~Renewables sales',
    area: ['crm', 'mar', 'ai'],
    game: 're-energy',
    images: ['/work/reenergy-website-live.webp'],
    url: 'https://re-energysystem.pl/',
    sources: [
      work('reenergy-crm'),
      work('reenergy-strona'),
      study('re-energy-meta-ads'),
      work('reenergy-rozwoj-marki'),
    ],
    problem:
      'Kto odpowiada za zapytanie o instalację i kiedy powinien oddzwonić?~Who owns a solar installation enquiry and when should they call back?',
    role: 'Kacper pracował nad stroną, marką i kampaniami oraz wdrożył B-CRM. Sterowanie fizyczną instalacją jest wyłącznie mechaniką gry.~Kacper worked on the website, brand, campaigns and CRM rollout. Hardware control is a game mechanic.',
    layers: [
      l(
        'Pozyskanie~Acquisition',
        'Kampania i witryna kierują zainteresowanych do formularzy.~Campaigns and the website direct prospects to forms.',
        'meta',
      ),
      l(
        'Przydział~Assignment',
        'B-CRM przypisuje zgłoszenie handlowcowi. Zakres dostępu zależy od roli.~B-CRM assigns an enquiry to a sales rep. Access depends on role.',
        'crm',
      ),
      l(
        'Obsługa~Follow-up',
        'Zespół zapisuje status, zadania i termin kolejnej rozmowy.~The team logs status, tasks and the next call.',
        'crm',
      ),
    ],
  }),
  item({
    id: 'b-ai',
    name: 'B-AI',
    status: 'live',
    category: 'Cyfrowi pracownicy na zamówienie~Custom digital workers',
    area: ['ai', 'api', 'crm'],
    game: 'b-ai',
    url: site + '/b-ai/',
    images: ['/bai/showcase/pl-desktop-panel.jpg', '/bai/showcase/pl-desktop-chat.jpg'],
    sources: [study('b-ai'), site + '/engineering/b-ai/'],
    problem:
      'Które rozmowy wciąż czekają na odpowiedź i co powinno trafić do CRM?~Which conversations still need a reply and what belongs in the CRM?',
    role: 'Kacper Bernecki wdraża B-AI pod procesy konkretnej firmy. Uzgadnia z zespołem kanały, źródła danych i zasady akceptacji. Czat i panel można wypróbować na przykładowych danych.~Kacper Bernecki builds B-AI around each company’s workflows. The team chooses channels, data sources and approval rules. Try the chat and dashboard with sample data.',
    layers: [
      l(
        'Skrzynka~Inbox',
        'W teście odczytano część wiadomości prywatnych i wyników z Gmaila. Odpowiedź zapisano jako szkic.~A test retrieved a subset of direct messages and Gmail results. A reply was saved as a draft.',
        'gmail',
      ),
      l(
        'Decyzje zespołu~Team decisions',
        'Dla każdej integracji ustalamy osobno uprawnienia do odczytu, zapisu i wysyłki. Pracownik może sprawdzić odpowiedź, zanim dostanie ją klient.~Read, write and send permissions are set separately for each integration. Staff can review a reply before it goes to the customer.',
      ),
      l(
        'Panel~Dashboard',
        'Czat przyjmuje polecenia zmiany wykresów. Panel sprawdza poprawność zmian i pozwala je cofnąć. Dane publicznego przykładu są fikcyjne.~Chat accepts requests to change charts. The dashboard validates edits and supports undo. The public example uses fictional data.',
        'react', 'ts',
      ),
    ],
  }),

  item({
    id: 'beatmarket',
    name: 'BeatMarket',
    status: 'pilot',
    category: 'Marketplace muzyczny~Music marketplace',
    area: ['saas', 'ui', 'back', 'full', 'ops'],
    images: ['beatmarket', 'beatmarket2', 'beatmarket3'],
    url: 'https://beatmarket.bernecki.dev/',
    sources: [study('beatmarket')],
    problem:
      'Jak znaleźć podkład i porównać licencje przed kontaktem z producentem?~How do artists audition tracks and compare licenses?',
    role: 'Kacper rozwija katalog i ścieżkę zgłoszeń producentów. Projekt w rozbudowie.~Kacper is developing the catalogue and producer submissions.',
    layers: [
      l(
        'Katalog~Catalogue',
        'Wyszukiwanie, BPM, tonacja, odsłuch i warianty licencji.~Filter by BPM or key, preview tracks and review licences.',
        'react',
        'js',
      ),
      l(
        'Moderacja~Moderation',
        'Zgłoszenie producenta poprzedza weryfikacja przed publikacją. Aplikacja działa na Vercel.~Producer submissions are moderated before publication. The app runs on Vercel.',
        'next',
        'vercel',
      ),
      l(
        'Dane~Data',
        'Supabase i PostgreSQL stanowią zaplecze katalogu.~Supabase and PostgreSQL support the catalogue.',
        'sb',
        'pg',
      ),
    ],
  }),
  item({
    id: 'isto',
    name: 'Isto Kebab',
    status: 'live',
    category: 'Zamówienia online~Online ordering',
    area: ['ui'],
    images: ['isto'],
    url: 'https://isto.bernecki.dev/',
    sources: [study('isto-kebab'), work('isto-kebab-strona')],
    problem:
      'Jak przejść od menu do zamówienia z wybranymi dodatkami?~How can visitors choose meal options and place an order?',
    role: 'Koncepcja wizualna, responsywne menu i interfejs składania zamówień. Brak publicznego opisu stacku zaplecza.~Visual direction, responsive menu and order interface. Backend technology is undisclosed.',
    layers: [
      l('Menu', 'Witryna prezentuje produkty i ich warianty.~The page presents products and variants.'),
      l('Wybór~Selection', 'Użytkownik konfiguruje pozycje w interfejsie.~Guests configure order items.'),
      l('Zamówienie~Order', 'Osobny moduł obsługuje logikę zamówień.~A separate module handles order logic.'),
    ],
  }),
  item({
    id: 'motomizer',
    name: 'Motomizer',
    status: 'live',
    category: 'Strona produktu~Product page',
    area: ['ui', 'mar', 'ops'],
    images: ['motomizer', 'motomizer2', 'motomizer3'],
    url: 'https://motomizer.pl/',
    sources: [study('motomizer'), work('motomizer-marka')],
    problem:
      'Jak zebrać zainteresowanie konkretnym kolorem urządzenia?~How do you capture demand by product colour?',
    role: 'Kacper rozwijał markę i przygotował prezentację produktu w dwóch językach.~Kacper developed the brand and bilingual product presentation.',
    layers: [
      l(
        'Prezentacja~Presentation',
        'Responsywny układ łączy opis produktu z galerią.~The responsive page pairs product details with a gallery.',
        'html',
        'css',
      ),
      l(
        'Konfiguracja~Configuration',
        'Wybór wariantu zmienia jego podgląd.~Selecting a different finish updates the preview.',
        'js',
      ),
      l(
        'Zgłoszenie~Interest',
        'Strona na Vercel łączy preferowany kolor z formularzem dostępności.~The Vercel site connects colour choice to an availability form.',
        'vercel',
      ),
    ],
  }),
  item({
    id: 'leasing',
    name: 'Kalkulator leasingu',
    status: 'demo',
    category: 'Finanse~Finance',
    area: ['ui', 'full', 'back', 'ops', 'api'],
    images: ['leasing'],
    repo: lease,
    url: 'https://kalkulatorleasingu-7484-main.vercel.app/',
    sources: [study('kalkulator-leasingu')],
    problem:
      'Jak porównać okres, wkład i wykup przed rozmową o finansowaniu?~How do term, deposit and buyout affect financing?',
    role: 'Kacper wydzielił obliczenia z widoku i przygotował scenariusze oraz formularz kontaktu.~Kacper separated calculation logic from presentation and added scenarios and lead capture.',
    layers: [
      l(
        'Parametry~Parameters',
        'Interfejs pozwala ustawić VAT, okres i wkład.~The form captures VAT, term and deposit.',
        'react',
        'tail',
      ),
      l(
        'Obliczenia~Calculation',
        'Testy pokrywają działanie niezależnych funkcji. Wynik to szacunek.~Tests cover standalone calculations. Results are estimates.',
        'ts',
        'vitest',
      ),
      l(
        'Zapytanie~Enquiry',
        'Endpoint leadowy i warstwa danych są częścią demonstratora.~Lead endpoint and data layer belong to the demo.',
        'hono',
        'drizzle',
      ),
      l(
        'Budowanie~Build',
        'Projekt korzysta z workspaces, Vite i wdrożenia na Vercel.~Workspaces, a Vite build and deployment on Vercel.',
        'bun',
        'vite',
        'vercel',
      ),
    ],
  }),
  item({
    id: 'nutri',
    name: 'BerniNutri',
    status: 'pilot',
    category: 'Analiza posiłku~Meal analysis',
    area: ['ai', 'api', 'ui'],
    url: 'https://berninutri-portfolio.vercel.app/',
    repo: nutri,
    sources: [nutri + '/blob/main/src/meal-utils.ts'],
    problem:
      'Jak zamienić zdjęcie posiłku w edytowalny zestaw danych o makroskładnikach?~How can a meal photo become editable nutritional data?',
    role: 'Kacper przygotował prototyp mobilnego interfejsu i integracji analizy obrazu. Wyniki są orientacyjne.~Kacper prototyped a mobile interface and image analysis integration. Results are estimates.',
    layers: [
      l(
        'Zdjęcie~Photo',
        'Interfejs przyjmuje zdjęcie posiłku.~The UI accepts a meal photo.',
        'react',
        'ts',
        'vite',
      ),
      l(
        'Analiza~Analysis',
        'Funkcja Vercel obsługuje analizę zdjęcia z odpowiedzią zgodną ze schematem JSON.~A Vercel function handles the image and expects a structured response following a JSON schema.',
        'openai',
        'json',
        'vercel',
      ),
      l(
        'Dziennik~Diary',
        'Historia posiłków jest przechowywana w przeglądarce.~Meal history stays in the browser.',
        'ls',
      ),
    ],
  }),
  item({
    id: 'b-code',
    name: 'B-Code',
    status: 'pilot',
    category: 'Narzędzie deweloperskie~Developer tool',
    area: ['ai', 'api'],
    sources: [work('b-code'), study('b-ai')],
    problem:
      'Jak przekazywać kontekst między modelami o różnych zadaniach?~How can different models share work context?',
    role: 'Kacper zbudował aplikację wielomodelową, z której rozwijał B-AI.~Kacper built the multi-model app that preceded B-AI.',
    layers: [
      l('Role~Roles', 'Zadanie trafia do określonej roli w procesie.~A role is selected for each step.'),
      l(
        'Wywołania~Calls',
        'Aplikacja korzysta z API kilku niezależnych modeli.~The app connects to several independent models.',
        'llm',
      ),
      l(
        'Kontekst~Context',
        'Wynik jednego etapu stanowi kontekst następnego.~One stage provides context to the next.',
      ),
    ],
  }),
  item({
    id: 'portfolio',
    name: 'Bernecki.dev',
    status: 'live',
    category: 'Portfolio i rezerwacje~Portfolio & scheduling',
    area: ['full', 'back', 'ui', 'ops', 'api'],
    repo: web,
    images: ['portfolio'],
    url: site,
    sources: [study('portfolio')],
    problem:
      'Jak poprowadzić firmę od przykładu realizacji do terminu rozmowy?~How can a visitor go from a case study to a booked call?',
    role: 'Kacper rozwija portfolio, prezentację dowodów, SEO, kalendarz i ochronę danych kontaktowych.~Kacper develops the portfolio, SEO, evidence, calendar and contact protection.',
    layers: [
      l(
        'Realizacje~Work',
        'Wielojęzyczne opisy, metadane do udostępniania i przejścia między widokami.~Localized case studies, sharing metadata and animated transitions.',
        'react',
        'tail',
        'framer',
        'og',
      ),
      l(
        'Kontakt~Contact',
        'Ochrona odsłaniania danych kontaktowych ogranicza automatyczne odczyty.~A challenge guards contact disclosure.',
        'turn',
      ),
      l(
        'Rezerwacja~Booking',
        'Route handlers pośredniczą między widokiem terminów a Cal.com.~Route handlers mediate between the availability UI and Cal.com.',
        'ts',
        'next',
        'cal',
      ),
      l(
        'Weryfikacja~Verification',
        'Testy oraz wdrożenie projektu na Vercel.~Tests and deployment to Vercel.',
        'vitest',
        'vercel',
      ),
    ],
  }),
  item({
    // Preserve previously saved exhibit links while presenting the current experience.
    id: 'desktop',
    name: 'The Final Core',
    status: 'demo',
    category: 'Bernecki World · Chapter 07 · Systems United',
    game: 'final',
    area: ['ui', 'games'],
    images: ['/images/projects/final-core.jpg', '/images/projects/final-core-mission.jpg', '/images/projects/final-core-vision.jpg'],
    sources: [study('interactive-portfolio')],
    problem: 'Jak przywrócić przepływ danych, gdy zawiedzie jedna z sześciu dzielnic?~How do you restore data flow when one of the six districts fails?',
    role: 'Kacper połączył logikę wcześniejszych rozdziałów w symulacji sieci. Gracz prowadzi zdarzenia od źródła do decyzji.~Kacper connected the earlier chapters in a network simulation. Players trace events from their source through to a decision.',
    layers: [
      l('Dzielnice~Districts', 'Mapa 3D pokazuje połączenia i stan sześciu systemów.~The 3D map shows the links and status of six systems.', 'three', 'webgl'),
      l('Kolejka~Queue', 'Dziennik pokazuje trasę zdarzeń i ponowne próby po awarii.~The event log tracks delivery paths and retries following an outage.', 'ts', 'react'),
      l('Decyzje~Decisions', 'Gracz zatwierdza lub odrzuca zlecenia. Przeglądarka zachowuje stan misji.~The player approves or rejects jobs. The browser saves mission progress.', 'ls'),
    ],
  }),
  item({
    id: 'rush',
    name: 'Berni Rush',
    status: 'pilot',
    category: 'Gra przeglądarkowa~Browser game',
    area: ['games', 'ui', 'ops'],
    repo: rush,
    images: ['berni'],
    url: 'https://bernirushdemooo.vercel.app/',
    sources: [study('berni-rush')],
    problem:
      'Jak zsynchronizować sterowanie, scenę 3D i stan rozgrywki?~How do input, 3D scenes and game state stay in sync?',
    role: 'Kacper zbudował grywalną arenę 3D w przeglądarce.~Kacper built a playable browser arena.',
    layers: [
      l(
        'Sterowanie~Input',
        'Wejście użytkownika i HUD łączą się ze stanem gry.~Controls and HUD use shared state.',
        'react',
        'ts',
      ),
      l(
        'Stan~State',
        'Magazyn stanu oddziela przebieg rozgrywki od renderowania.~A state store separates gameplay from rendering.',
        'zustand',
      ),
      l(
        'Rendering',
        'Komponenty React sterują obiektami Three.js.~React components control Three.js objects.',
        'three',
        'r3f',
        'drei',
      ),
      l(
        'Publikacja~Deployment',
        'Vite przygotowuje przeglądarkowe demo dla Vercel.~Vite bundles the demo for Vercel.',
        'vite',
        'vercel',
      ),
    ],
  }),
  item({
    id: 'unreal',
    name: 'Gameplay Prototype',
    status: 'pilot',
    category: 'Lokalny prototyp gry~Local game prototype',
    area: ['games', 'ui'],
    images: ['unreal', 'unreal-editor'],
    sources: [study('unreal-gameplay-prototype')],
    problem:
      'Jak połączyć jazdę, kontrakty i nawigację w świecie gry?~How can driving, missions and navigation interact?',
    role: 'Kacper zbudował lokalny prototyp. Publicznie udostępnił materiały z gry i edytora.~Kacper shared screenshots of his local prototype and editor.',
    layers: [
      l(
        'Świat~World',
        'Makieta świata i kamera śledząca pojazd.~World blockout and vehicle tracking camera.',
        'ue',
      ),
      l(
        'Kontrakty~Contracts',
        'Logika zadań reaguje na znaczniki świata.~Mission logic responds to world markers.',
        'bp',
      ),
      l('HUD', 'Radar i kompas wspierają nawigację.~Radar and compass support navigation.'),
    ],
  }),

  ...(
    [
      [
        'tools',
        'Narzędzia online',
        'live',
        'Narzędzia WWW~Web utilities',
        'ui mar',
        site + '/narzedzia',
        'Jak samodzielnie sprawdzić witrynę, tekst i dane kampanii?~How can visitors check a website, text or campaign data?',
        'Autorska kolekcja narzędzi na bernecki.dev.~A toolbox published on the author’s site.',
        'Audyt~Audit',
        'Raport SEO, metadanych i indeksowania.~Inspect metadata and indexing.',
        'Narzędzia~Utilities',
        'Osobne moduły do plików CSV, formatowania i tekstu.~Separate CSV, formatting and text utilities.',
      ],
      [
        'games',
        'Minigry',
        'live',
        'Gry w przeglądarce~Browser games',
        'games ui',
        site + '/minigry',
        'Jak umożliwić krótką grę bez konta?~How can a visitor play immediately?',
        'Kolekcja interakcji na bernecki.dev.~Interactive collection on the author’s site.',
        'Wybór~Selection',
        'Każdą grę można otworzyć z katalogu.~Games open from a catalogue.',
        'Sterowanie~Controls',
        'Próby refleksu, pamięci i klawiatury.~Exercises in reaction time, memory and keyboard input.',
      ],
      [
        'automation',
        'Cyfrowi pracownicy',
        'live',
        'Kalkulator czasu obsługi~Handling time calculator',
        'ai crm',
        site + '/cyfrowi-pracownicy',
        'Jak oszacować czas pracy przed wdrożeniem?~How do you estimate workload before implementation?',
        'Kalkulator pozwala określić cel pilotażu i przygotować pytanie do B-AI.~The calculator helps define a pilot target and draft a question for B-AI.',
        'Nakład pracy~Workload',
        'Liczba spraw i czas obsługi pozwalają porównać obecną pracę z celem.~Case volume and handling time let the team compare current workload with a target.',
        'Pytanie do B-AI~Question for B-AI',
        'Po wybraniu zadania użytkownik może wstawić liczby do czatu i zmienić pytanie przed wysłaniem.~After choosing a task, the visitor can add the figures to chat and edit the question before sending.',
      ],
      [
        'star-media',
        'StarCars · Social',
        'service',
        'Produkcja wideo~Video production',
        'mar',
        work('starcars-filmy-social-media'),
        'Jak pokazać import w krótkiej formie?~How can short videos explain imports?',
        'Kacper nagrywał materiały, montował i prowadził komunikację.~Kacper shot footage, edited and managed communications.',
        'Produkcja~Production',
        'Nagranie i montaż rolek.~Shooting and editing reels.',
        'Dystrybucja~Distribution',
        'Komunikacja społecznościowa i reklamy.~Social communication and ads.',
      ],
      [
        'jalapeno',
        'Jalapeno',
        'service',
        'Marketing lokalny~Local marketing',
        'mar',
        work('jalapeno-marketing'),
        'Jak zwiększać rozpoznawalność lokalu w Niemcach?~How to build local awareness in Niemce?',
        'Kacper prowadził komunikację i reklamy.~Kacper managed communications and advertising.',
        'Komunikacja~Communication',
        'Materiały dla lokalnej społeczności.~Content for the local audience.',
        'Promocja~Promotion',
        'Reklamy wspierające obecność marki.~Advertising to support visibility.',
      ],
      [
        'gentlemen',
        'Gentlemen',
        'service',
        'Social media',
        'mar',
        work('gentlemen-social-media'),
        'Jak prezentować usługi warszawskiego barbera?~How to present a Warsaw barber’s services?',
        'Prowadzenie mediów społecznościowych salonu.~Managing social media for the shop.',
        'Marka~Brand',
        'Komunikacja usług lokalnego salonu.~Local service communication.',
        'Kanały~Channels',
        'Prowadzenie profili społecznościowych.~Social profile management.',
      ],
    ] as const
  ).map(([id, name, status, category, tags, src, problem, role, a, b, c, d]) =>
    item({
      id,
      name,
      status,
      category,
      problem,
      role,
      sources: [src],
      url: status !== 'service' ? src : undefined,
      area: tags.split(' ') as Area[],
      layers: [l(a, b), id === 'jalapeno' ? l(c, d, 'meta') : l(c, d)],
    }),
  ),
  item({
    id: 'shopware',
    name: 'Shopware Frontends',
    status: 'oss',
    category: 'Pull request #2949',
    area: ['ui'],
    sources: ['https://github.com/shopware/frontends/pull/2949'],
    problem:
      'Jak dopuścić brak flagi priorytetu obrazu CMS?~How should a missing image priority flag be handled?',
    role: 'Scalona poprawka typów. Zakres autorstwa ogranicza się do zmian w PR.~Merged type fix. Credit applies only to the changes in the PR.',
    layers: [
      l(
        'Kontrakt~Contract',
        'Flaga fetchPriorityHigh jest opcjonalna.~The fetchPriorityHigh flag is optional.',
        'ts',
      ),
      l(
        'Szablon~Template',
        'Ten sam typ obowiązuje w szablonie React.~The React template follows the same contract.',
        'react',
      ),
    ],
  }),
  item({
    id: 'windmill',
    name: 'Windmill',
    status: 'oss',
    category: 'Pull request #13073',
    area: ['back', 'api'],
    sources: ['https://github.com/windmill-labs/windmill/pull/13073'],
    problem: 'Która przestrzeń robocza powinna przechowywać postęp?~Which workspace should own progress?',
    role: 'Scalona poprawka klienta Python. Zakres autorstwa ogranicza się do zmian w PR.~Merged Python client fix. Credit applies only to the PR changes.',
    layers: [
      l('Klient~Client', 'Wybór przestrzeni instancji klienta.~Select the client instance workspace.', 'py'),
      l(
        'Postęp~Progress',
        'Odczyt i zapis korzystają z tej samej przestrzeni.~Reading and writing progress use the same workspace.',
        'py',
      ),
    ],
  }),
  item({
    id: 'world',
    name: 'Bernecki World',
    status: 'world',
    area: ['ui', 'games'],
    category: 'To portfolio 3D~This 3D portfolio',
    sources: [],
    game: 'final',
    images: ['/grid/dusk.jpg', '/orch/core.jpg', '/star/showroom.jpg'],
    problem:
      'Jak pokazać decyzje techniczne w działającym eksperymencie?~How can visitors test engineering decisions?',
    role: 'Interaktywne portfolio Kacpra przygotowane z pomocą AI. Dowodem dla tej pozycji jest kod bieżącej aplikacji.~Kacper’s interactive portfolio built with AI assistance. This app’s source is the evidence.',
    layers: [
      l(
        'HUD',
        'Interfejs i dostępność ponad warstwą 3D.~UI and accessibility on top of 3D.',
        'react',
        'ts',
        'lucide',
      ),
      l(
        'Scena~Scene',
        'Własne modele, animacje i materiały na GPU.~Custom geometry, motion and GPU materials.',
        'three',
        'webgl',
        'glsl',
      ),
      l('Stan~State', 'Lokalny zapis postępu i preferencji.~Local progress and preferences.', 'ls'),
      l(
        'Testy~Tests',
        'Testy logiki i przebiegu misji w przeglądarce. Vite generuje statyczny build.~Logic and browser tests with static builds via Vite.',
        'node',
        'pw',
        'vite',
      ),
    ],
  }),
]
export const findProject = (id: string) => projects.find((p) => p.id === id) ?? projects[0]
export const technologies = (Object.keys(definitions) as Tech[])
  .map((id) => ({
    id,
    label: definitions[id][0],
    family: definitions[id][1],
    projects: projects.filter((p) => p.tech.includes(id)),
  }))
  .filter((t) => t.projects.length)
  .sort((a, b) => a.label.localeCompare(b.label))
export const techName = (id: Tech, en: boolean) => tx(definitions[id][0], en)
export const nameFor = (p: Project, en: boolean) =>
  en
    ? ({ automation: 'Digital employees', tools: 'Web tools', games: 'Mini games', leasing: 'Lease calculator' } as Record<string, string>)[
        p.id
      ] || p.name
    : p.name
export const norm = (s: string) =>
  s
    .toLowerCase()
    .replaceAll('ł', 'l')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
export const search = (q: string, area = '', tech = '', state = '') =>
  projects.filter(
    (p) =>
      (!area || p.area.includes(area as Area)) &&
      (!tech || p.tech.includes(tech as Tech)) &&
      (!state || p.status === state) &&
      norm(q)
        .split(/\s+/)
        .every((word) =>
          norm(
            [
              p.name,
              p.id,
              nameFor(p, true),
              p.role,
              p.problem,
              p.category,
              ...p.layers.flatMap((l) => [l.title, l.detail]),
              ...p.tech.flatMap((id) => [id, definitions[id][0]]),
            ].join(' '),
          ).includes(word),
        ),
  )
export const history = [
  ['leasing', '2026-05-15', 'Pierwszy commit~Initial commit', 'b969c3251bf96adfbfc8a4781677cd4313ed611c'],
  ['rush', '2026-05-16', 'Sterowanie kamerą~Camera controls', '347f7da3e4fe280fcae5f76f005e9fe3841199d3'],
  [
    'nutri',
    '2026-05-16',
    'Demo analizy posiłku~Meal analysis demo',
    '9faeffd8478e4f7d3a087bba8a22e4e34213412f',
  ],
  ['leasing', '2026-05-18', 'Testy i CI~Testing & CI', '7a04209cb1d1d54823c3e8e332b3af51374507da'],
  ['nutri', '2026-05-18', 'Testy~Tests', 'e5858efc9d3b654c542e4cccbc79e7e19cbedff4'],
  [
    'rush',
    '2026-05-21',
    'Nawigacja i culling~Navigation and culling',
    'aca32f6726b6250007a3f768b70b676360aa29b6',
  ],
  [
    'portfolio',
    '2026-11-23',
    'Wizytówka i QR Wallet~Business card and Wallet QR',
    '2170e01086df3de2298fc07f0274a1691e70cd68',
  ],
  ['b-ai', '2026-12-01', 'Testy wewnętrzne~Internal tests', ''],
  ['shopware', '2026-12-10', 'Scalenie poprawki~Fix merged', ''],
  ['windmill', '2026-12-10', 'Scalenie poprawki~Fix merged', ''],
  [
    'portfolio',
    '2026-12-11',
    'Profil open source~Open source profile',
    'a6f38ad263127b72209fe8c0041e575225abd4dd',
  ],
].map(([id, date, label, hash]) => ({
  id,
  date,
  label,
  url: hash ? findProject(id).repo + '/commit/' + hash : findProject(id).sources[0],
}))
