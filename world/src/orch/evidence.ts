type Pair = [string, string]
type Status = 'design' | 'pilot' | 'game' | 'product' | 'crm' | 'protocol'
type Entry = {
  status: Status
  scope: string
  name: string
  body: Pair
  route: string
  input: object
  output: object
  example: string
}
export const sources = {
  bai: 'https://bernecki.dev/case-studies/b-ai',
  crm: 'https://bernecki.dev/case-studies/b-crm',
  portfolio: 'https://bernecki.dev/',
  a4g: 'https://a4g.io/',
  mcp: 'https://modelcontextprotocol.io/docs/learn/architecture',
  tools: 'https://modelcontextprotocol.io/specification/2025-11-25/server/tools',
}
export const labels: Record<Status, Pair> = {
  design: ['Dokumentacja B-AI', 'B-AI design'],
  pilot: ['Test B-AI', 'B-AI pilot'],
  product: ['Opis realizacji', 'Project record'],
  crm: ['Demo B-CRM', 'B-CRM demo'],
  game: ['Mechanika gry', 'Game mechanic'],
  protocol: ['Standard MCP', 'MCP standard'],
}
const nodes = (items: [string, string, string][]) => items.map(([id, pl, en]) => ({ id, pl, en }))
export const layers: Record<'stack' | 'mcp', { id: string; pl: string; en: string }[]> = {
  stack: nodes([
    ['web', 'Interfejs', 'Interface'],
    ['inbox', 'Skrzynka', 'Inbox'],
    ['hooks', 'Webhook', 'Webhook'],
    ['api', 'API', 'API'],
    ['models', 'Modele AI', 'AI models'],
    ['routing', 'Routing', 'Routing'],
    ['memory', 'Pamięć', 'Memory'],
    ['storage', 'Baza', 'Database'],
    ['auth', 'Uprawnienia', 'Permissions'],
    ['queue', 'Kolejka', 'Queue'],
    ['planner', 'Terminy', 'Schedule'],
    ['tools', 'Narzędzia', 'Tools'],
    ['quality', 'QA', 'QA'],
    ['approval', 'Akceptacja', 'Approval'],
    ['audit', 'Dziennik', 'Audit log'],
    ['runtime', 'Hosting', 'Hosting'],
  ]),
  mcp: nodes([
    ['host', 'Host AI', 'AI host'],
    ['client', 'Klient MCP', 'MCP client'],
    ['server', 'Serwer MCP', 'MCP server'],
    ['list', 'tools/list', 'tools/list'],
    ['call', 'tools/call', 'tools/call'],
    ['result', 'Wynik', 'Result'],
  ]),
}

const rpc = { jsonrpc: '2.0', id: 7 }
const inputSchema = { type: 'object', properties: { brand: { type: 'string' } }, required: ['brand'] }
const localTool = { name: 'demo_count', inputSchema }
const result = { content: [{ type: 'text', text: '3' }], isError: false }
const call = { ...rpc, method: 'tools/call', params: { name: 'demo_count', arguments: { brand: 'cardevo' } } }
export const evidence: Record<string, Entry> = {
  web: {
    status: 'crm',
    scope: 'B-CRM',
    name: 'React · TypeScript',
    body: [
      'Panel B-CRM prezentuje leady, role i zadania. React buduje widok, a TypeScript opisuje dane używane w formularzu. W grze widok zależy od wybranej marki.',
      'B-CRM displays leads, roles and tasks. React renders the interface and TypeScript describes form data. The game scopes its views to the selected brand.',
    ],
    route: 'UI → API → CRM',
    input: { view: 'leads', brand: 'energy' },
    output: { scope: 'energy', rows: 1 },
    example: 'const rows = leads.filter(item => item.brand === scope)',
  },
  inbox: {
    status: 'pilot',
    scope: 'B-AI',
    name: 'Gmail · DM',
    body: [
      'W teście B-AI odczytał część wiadomości Gmail i DM. Zapisano szkic odpowiedzi do akceptacji. Pełne pokrycie kanałów i automatyczna wysyłka pozostają niepotwierdzone. Wszystkie kanały gry działają na fikcyjnych danych.',
      'A B-AI test read a subset of Gmail and direct messages. One reply draft was saved for review. Full channel coverage and automatic sending remain unverified. Every game channel uses fictional data.',
    ],
    route: 'Inbox → AI → QA',
    input: { channel: 'DM', text: 'PV 8 kWp' },
    output: { topic: 'solar', status: 'draft' },
    example: "const topic = /kWp/i.test(text) ? 'solar' : 'review'",
  },
  hooks: {
    status: 'game',
    scope: 'Bernecki World',
    name: 'Webhook · Events',
    body: [
      'Zdarzenie uruchamia lokalny graf. Ten sam identyfikator z tej samej marki pozwala rozpoznać ponowienie. Przepływ w grze nie potwierdza konkretnego webhooka w B-AI.',
      'An event starts the local graph. A repeated ID within a brand identifies a replay. This only models webhook delivery. The actual B-AI webhook configuration is unknown.',
    ],
    route: 'Webhook → Router → CRM',
    input: { brand: 'dev', id: 'evt-07', type: 'form' },
    output: { key: 'dev:evt-07', duplicate: false },
    example: "const key = [brand, event.id].join(':')\nconst duplicate = seen.has(key)",
  },
  api: {
    status: 'crm',
    scope: 'B-CRM',
    name: 'Next.js · Route Handlers',
    body: [
      'Demo B-CRM używa serwera Next.js do walidacji wybranych operacji i obsługi administracyjnej. Kod poniżej przedstawia prosty warunek przyjęcia zdarzenia w ćwiczeniu.',
      'The B-CRM demo uses Next.js server handlers for selected validations and admin operations. The example below checks a required field in this exercise.',
    ],
    route: 'UI → API → Database',
    input: { org: 'dev', eventId: null },
    output: { status: 422, field: 'eventId' },
    example: 'const status = payload.eventId ? 200 : 422',
  },
  models: {
    status: 'design',
    scope: 'B-AI',
    name: 'Model routing',
    body: [
      'Projekt B-AI przewiduje dobór modelu według intencji, wymaganych możliwości i kosztu. W grze wybór strategii zmienia koszt i pracę kolejki. Klasyfikacja odbywa się lokalnie za pomocą reguł.',
      'The B-AI design selects a model based on intent, capabilities and cost. In this game the strategy affects simulated cost and queue processing. Local rules perform classification.',
    ],
    route: 'Inbox → Router → Model',
    input: { intent: 'research', needsSources: true },
    output: { strategy: 'analysis' },
    example: "const strategy = needsSources ? 'analysis' : 'rules'",
  },
  routing: {
    status: 'product',
    scope: 'Re-Energy · B-CRM',
    name: 'Lead routing',
    body: [
      'Portfolio opisuje automatyczne przypisywanie zgłoszeń handlowcom w Re-Energy przez B-CRM. Podział zapytań pomiędzy cztery firmy według słów kluczowych jest mechaniką gry. Przy dwóch pasujących markach wybiera człowiek.',
      'The portfolio documents automatic lead assignment to sales staff through B-CRM at Re-Energy. The four-company keyword router belongs to the game. A person resolves ambiguous matches.',
    ],
    route: 'Inbox → Router → CRM',
    input: { matches: ['cardevo', 'energy'] },
    output: { owner: 'human', write: false },
    example: "const owner = matches.length === 1 ? matches[0] : 'human'",
  },
  memory: {
    status: 'design',
    scope: 'B-AI',
    name: 'Brand context',
    body: [
      'W dokumentacji B-AI kontekst pracy rozdzielono według marek. W grze agent otrzymuje dane w wybranym zakresie. Oddzielne profile aplikacji nie dowodzą izolacji kont różnych klientów.',
      'B-AI documentation describes brand-specific context. In the game an agent receives data for its selected scope. Separate brand profiles alone do not establish tenant isolation.',
    ],
    route: 'Agent → Context → Draft',
    input: { agent: 'inbox', scope: 'cardevo' },
    output: { topic: 'wallet', shared: false },
    example: 'const context = profiles.get(scope)',
  },
  storage: {
    status: 'crm',
    scope: 'B-CRM',
    name: 'PostgreSQL · Supabase',
    body: [
      'Baza demonstratora B-CRM zawiera dane CRM i relacje zespołu. Polityki RLS kontrolują dostęp na poziomie rekordów. Gra zapisuje postęp w przeglądarce. Dane ćwiczenia pozostają lokalne.',
      'The B-CRM demo stores CRM and team records. RLS policies govern row access. The game stores progress in the browser and keeps all exercise data local.',
    ],
    route: 'API → RLS → PostgreSQL',
    input: { org: 'dev', event: 'demo-01' },
    output: { id: 'dev:demo-01', rows: 1 },
    example: "const key = org + ':' + event\nif (!rows.has(key)) rows.set(key, draft)",
  },
  auth: {
    status: 'crm',
    scope: 'B-CRM',
    name: 'Supabase Auth · RLS',
    body: [
      'W demonstratorze Supabase Auth identyfikuje użytkownika, a polityki bazy ograniczają dostęp. W grze agent musi mieć właściwy zakres marki i uprawnienie do konkretnej operacji.',
      'Supabase Auth identifies users in the demo and database policies restrict access. An agent in the game needs both the right brand scope and permission for the operation.',
    ],
    route: 'Identity → Policy → Tool',
    input: { scope: 'energy', target: 'dev', action: 'write' },
    output: { allowed: false },
    example: 'const allowed = scope === target && grants.has(action)',
  },
  queue: {
    status: 'pilot',
    scope: 'B-AI',
    name: 'Queue · Idempotency',
    body: [
      'W teście panel przyjął zlecenie i po ponowieniu zwrócił ten sam rekord. Samo wykonanie nie powiodło się z powodu braku dostępu do modelu. To dwa oddzielne stany, które warto śledzić.',
      'In a test the panel accepted a job and returned the same record on retry. Execution failed because model access was unavailable. Submission and execution are distinct states.',
    ],
    route: 'Queue → Agent → Result',
    input: { key: 'energy:evt-4', attempt: 2 },
    output: { created: false, execution: 'failed' },
    example: 'const job = previous.get(key) ?? createJob(key)',
  },
  planner: {
    status: 'product',
    scope: 'Cardevo',
    name: 'Social scheduling',
    body: [
      'Portfolio Kacpra opisuje automatyzację przygotowania i planowania postów Cardevo. W samym B-AI potwierdzono zapis czterech szkiców. Publikacja według harmonogramu wymaga oddzielnej weryfikacji.',
      'Kacper’s portfolio describes automated preparation and scheduling of Cardevo posts. B-AI tests confirmed four saved drafts. Scheduled publication through B-AI requires separate verification.',
    ],
    route: 'Brief → QA → Schedule',
    input: { brand: 'cardevo', slot: 15, approved: false },
    output: { status: 'waiting' },
    example: "const status = approved ? 'scheduled' : 'waiting'",
  },
  tools: {
    status: 'pilot',
    scope: 'B-AI · Cardevo',
    name: 'PDF',
    body: [
      'W środowisku testowym wyrenderowano i obejrzano ofertę PDF z brandingiem Cardevo. To przykład narzędzia, którego wynik można zweryfikować przed podjęciem decyzji o wysyłce.',
      'A Cardevo-branded PDF quote was rendered and reviewed in a test. It illustrates how a tool result can be checked before deciding whether to send it.',
    ],
    route: 'Brief → Render → Review',
    input: { brand: 'cardevo', format: 'pdf' },
    output: { preview: true, sent: false },
    example: "const review = { type: 'pdf', preview: true, sent: false }",
  },
  quality: {
    status: 'design',
    scope: 'B-AI · Studio',
    name: 'Creative QA',
    body: [
      'W projekcie studia pierwsza kreacja podlega kontroli przed dalszym przetwarzaniem. W grze QA sprawdza m.in. markę i proporcje materiału. Wynik wynika z reguł scenariusza.',
      'The studio design calls for review of an initial creative before continuing. In the game QA checks the brand and aspect ratio using scenario rules.',
    ],
    route: 'Studio → QA → Approval',
    input: { required: '4:5', asset: '1:1' },
    output: { ok: false, issue: 'ratio' },
    example: 'const ok = asset.ratio === required && asset.brand === scope',
  },
  approval: {
    status: 'design',
    scope: 'B-AI',
    name: 'Human in the loop',
    body: [
      'Projekt zakłada zgodę człowieka przed publikacją i zmianami wydatków. W grze bramka zatrzymuje operacje wymagające zatwierdzenia. Szkic można sprawdzić, zanim podejmiesz decyzję.',
      'The design calls for human approval before publication or spending changes. The game gate holds actions that require approval and lets you review the draft before deciding.',
    ],
    route: 'QA → Human → Decision',
    input: { operation: 'publish', consent: false },
    output: { status: 'held' },
    example: "const status = qa && approved ? 'ready' : 'held'",
  },
  audit: {
    status: 'game',
    scope: 'Bernecki World',
    name: 'Execution trace',
    body: [
      'Inspektor odczytuje zdarzenia z lokalnego wykonania. Identyfikator i numer próby pomagają odróżnić powtórzenie tej samej operacji od nowego żądania. Dane poniżej to przykład formatu.',
      'The inspector reads local execution events. The identifier and attempt number distinguish retries from fresh work. The sample below illustrates the format.',
    ],
    route: 'Agent → Log → Inspector',
    input: { run: 7, attempt: 2, status: 503 },
    output: { error: true, retry: true },
    example: 'const retry = status === 503 && attempt < limit',
  },
  runtime: {
    status: 'crm',
    scope: 'B-CRM',
    name: 'Vercel · Next.js',
    body: [
      'Publiczny opis B-CRM wskazuje Vercel jako platformę demonstratora. Hosting B-AI i A4G pozostaje poza potwierdzonym publicznie zakresem. Gra działa w przeglądarce i ładuje widok 3D na żądanie.',
      'The B-CRM case study identifies Vercel for its demo. Hosting of B-AI and A4G has not been publicly verified here. The game runs in the browser and loads 3D on demand.',
    ],
    route: 'Browser → UI → Scene',
    input: { chapter: 5, webgl: true },
    output: { view: '3D' },
    example: "const view = webgl ? '3D' : '2D'",
  },

  host: {
    status: 'protocol',
    scope: 'MCP · 2025-11-25',
    name: 'AI host',
    body: [
      'MCP to protokół komunikacji aplikacji z narzędziami oraz źródłami danych. Aplikacja hosta zarządza klientami MCP, kontekstem i zgodami. Model może zaproponować wywołanie, lecz o jego wykonaniu decyduje aplikacja.',
      'MCP is a protocol for applications to communicate with tools and data sources. The host manages clients, context and consent. A model can propose a tool call. The application decides whether to execute it.',
    ],
    route: 'Model → Host → MCP client',
    input: { task: 'count_drafts', scope: 'cardevo' },
    output: { tool: 'demo_count', access: 'read' },
    example: "const permitted = grants.has('read') && brand === scope",
  },
  client: {
    status: 'protocol',
    scope: 'MCP · 2025-11-25',
    name: 'JSON-RPC 2.0',
    body: [
      'Klient MCP utrzymuje połączenie z jednym serwerem i uzgadnia obsługiwane możliwości. Identyfikator JSON-RPC pozwala dopasować wynik do wywołania. W grze pokazujemy skrócony przykład po inicjalizacji.',
      'An MCP client connects to one server and negotiates capabilities. A JSON-RPC identifier associates the response with the request. This example starts after initialization.',
    ],
    route: 'Host → Client → Server',
    input: { ...rpc, method: 'tools/list' },
    output: { ...rpc, result: { tools: [localTool] } },
    example: 'const paired = response.id === request.id',
  },
  server: {
    status: 'protocol',
    scope: 'MCP · Zernio',
    name: 'MCP server',
    body: [
      'Serwer opisuje udostępniane narzędzia. W katalogu MCP Zernio są m.in. zapis szkicu i analiza wpisu. Nie potwierdzono, że B-AI wywołuje je bezpośrednio. W tej lekcji działa wyłącznie lokalny przykład liczenia szkiców.',
      'A server describes the tools it exposes. Zernio’s MCP catalog includes post drafts and analytics. Direct calls from B-AI are unverified. This lesson uses a local example that counts drafts.',
    ],
    route: 'MCP server → Tool → Result',
    input: { name: 'demo_count' },
    output: localTool,
    example: "const tools = [{ name: 'demo_count', inputSchema }]",
  },
  list: {
    status: 'protocol',
    scope: 'MCP · 2025-11-25',
    name: 'tools/list',
    body: [
      'Klient pobiera opis narzędzi wraz ze schematami argumentów. Samo wyświetlenie narzędzia na liście nie daje zgody na odczyt danych marki.',
      'The client requests tool definitions and argument schemas. Discovering a tool does not authorize access to brand data.',
    ],
    route: 'Client → tools/list → Schema',
    input: { ...rpc, method: 'tools/list' },
    output: { ...rpc, result: { tools: [localTool] } },
    example: "const known = tools.some(t => t.name === 'demo_count')",
  },
  call: {
    status: 'protocol',
    scope: 'MCP · 2025-11-25',
    name: 'tools/call',
    body: [
      'Wywołanie określa nazwę narzędzia i argumenty. Tutaj przykładowy host dopuszcza jedynie liczenie szkiców w bieżącym zakresie. Zmień markę w próbie poniżej i sprawdź zachowanie blokady.',
      'A call specifies a tool name and arguments. This sample host only allows counting drafts for the current brand. Change the brand in the exercise below to test the guard.',
    ],
    route: 'Policy → tools/call → Tool',
    input: call,
    output: { ...rpc, result },
    example: "if (args.brand !== scope) throw Error('SCOPE_MISMATCH')",
  },
  result: {
    status: 'protocol',
    scope: 'MCP · 2025-11-25',
    name: 'Tool result',
    body: [
      'Narzędzie zwraca treść i może zgłosić błąd. Host weryfikuje wynik, zanim udostępni go modelowi lub człowiekowi. Tekst z narzędzia nie powinien sam zmieniać uprawnień.',
      'A tool returns content and may indicate an error. The host checks the result before passing it to a model or a person. Tool output should never change permissions by itself.',
    ],
    route: 'Tool → Client → Host',
    input: { ...rpc, result },
    output: { drafts: 3 },
    example: 'const drafts = result.isError ? null : Number(result.content[0].text)',
  },
}
