// All districts return to The Final Core. Keep /world/ for old bookmarks and the original atlas.
export const experiencePath = '/final/'
export const districtPaths = ['/core/', '/cardevo/', '/b-crm/', '/starcars/', '/re-energy/', '/orchestrator/', '/lab/']
export const scenes = {
  '': 'portfolio', 'index.html': 'portfolio', engineering: 'portfolio', en: 'portfolio', 'en/engineering': 'portfolio',
  'engineering/express': 'express', 'en/engineering/express': 'express',
  'engineering/technical': 'technical', 'en/engineering/technical': 'technical',
  world: 'hub', home: 'hub', core: 'hub', lab: 'hub',
  'b-crm': 'ops', cardevo: 'card', 'pass.html': 'card', starcars: 'star', 're-energy': 'grid',
  'b-ai': 'bai', 'en/b-ai': 'bai', orchestrator: 'orch', museum: 'museum', technical: 'technical',
  final: 'final', 'final-core': 'final', express: 'express',
} as const
export type Scene = (typeof scenes)[keyof typeof scenes]
export function route(pathname: string) {
  const key = pathname.replace(/^\/|\/$/g, '')
  if (!Object.hasOwn(scenes, key)) return null
  return {
    key, scene: scenes[key as keyof typeof scenes],
    engineering: key.split('/').includes('engineering'), en: key === 'en' || key.startsWith('en/'),
  }
}
export type Route = NonNullable<ReturnType<typeof route>>
export const titles: Record<Scene, string> = {
  portfolio: 'Bernecki.dev', hub: 'World Hub', ops: 'B-CRM', card: 'Cardevo', star: 'StarCars',
  grid: 'Re-Energy System', orch: 'The Orchestrator', bai: 'B-AI', museum: 'Engineering Museum',
  technical: 'Technical Overview', final: 'The Final Core · Systems United', express: 'Recruiter Express',
}
export function portfolioShareImage(view: 'business' | 'engineering', en: boolean) {
  return `/api/share-image?view=${view}&lang=${en ? 'en' : 'pl'}&v=20261214-2`
}

export function shareImageMeta(image: string) {
  const url = new URL(image, 'https://bernecki.dev')
  if (url.pathname !== '/api/share-image' && !/^\/bai\/share-(pl|en)\.jpg$/.test(url.pathname)) return {}
  return {
    'image:width': '1200',
    'image:height': '630',
    'image:type': url.searchParams.get('view') === 'world' ? 'image/png' : 'image/jpeg',
  }
}

export function portfolioMeta({ en, engineering }: Pick<Route, 'en'|'engineering'>) {
  const path = (english: boolean) => 'https://bernecki.dev' + (english ? '/en' : '') + (engineering ? '/engineering/' : english?'':'/')
  const title = engineering
    ? en ? 'Kacper Bernecki — AI & Systems Implementation Engineer' : 'Kacper Bernecki | Wdrożenia AI, automatyzacja i integracje CRM'
    : en ? 'Custom Software, Websites & CRM in Poland | Kacper Bernecki' : 'Aplikacje, CRM, strony WWW i automatyzacja | Kacper Bernecki'
  const description = engineering
    ? en ? 'Explore B-AI digital workers, CRM workflows and API integrations by Kacper Bernecki. See project architecture, test results and open-source contributions.'
      : 'Cyfrowi pracownicy B-AI, automatyzacja obsługi klienta, systemy CRM i integracje API. Zobacz projekty Kacpra Berneckiego, ich architekturę i wyniki testów.'
    : en ? 'I build web applications, websites and custom CRM systems in Poland. Explore API integrations, workflow automation, Google and Meta Ads, projects and pricing.'
      : 'Tworzę oprogramowanie dla firm, sklepy i strony internetowe. Łączę CRM z reklamami Google i Meta oraz automatyzuję obsługę klientów. Zobacz realizacje i ceny.'
  return { title, description, canonical: path(en), plURL: path(false), enURL: path(true), image: portfolioShareImage(engineering ? 'engineering' : 'business', en) }
}

// Keep scene modules independent of the shell and each other.
export function travel(path: string) {
  window.dispatchEvent(new CustomEvent('world:travel', { detail: path }))
}
export function ready() {
  window.dispatchEvent(new Event('world:ready'))
}

type Hints = Navigator & {
  deviceMemory?: number
  connection?: { saveData?: boolean; effectiveType?: string; downlink?: number }
}
export function canPrefetch({ deviceMemory, hardwareConcurrency, connection }: Hints) {
  return !connection?.saveData && !/2g|3g/.test(connection?.effectiveType ?? '') &&
    (connection?.downlink ?? 10) >= 2 && (deviceMemory ?? 4) >= 4 && hardwareConcurrency >= 4
}

// Open Graph locale alternatives must describe real translations only.
export function shareLocales(current: string, languages?: Record<string, string>) {
  const locales: Record<string, string> = { pl: 'pl_PL', en: 'en_US', uk: 'uk_UA' }
  const codes = Object.keys(languages ?? {}).map(tag => tag.split('-')[0])
  return [...new Set(codes.filter(code => code !== current && Object.hasOwn(locales, code)).map(code => locales[code]))]
}
