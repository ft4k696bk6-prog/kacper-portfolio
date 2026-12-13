// The Experience tab opens the same chapter as the original Final Core release.
// /world/ remains the in-game hub and has its own history entry.
export const experiencePath = '/final/'
export const districtPaths = ['/core/', '/cardevo/', '/b-crm/', '/starcars/', '/re-energy/', '/b-ai/', '/lab/']
export const scenes = {
  '': 'portfolio', 'index.html': 'portfolio', engineering: 'portfolio', en: 'portfolio', 'en/engineering': 'portfolio',
  world: 'hub', home: 'hub', core: 'hub', lab: 'hub',
  'b-crm': 'ops', cardevo: 'card', 'pass.html': 'card', starcars: 'star', 're-energy': 'grid',
  'b-ai': 'orch', orchestrator: 'orch', museum: 'museum', technical: 'technical',
  final: 'final', 'final-core': 'final', express: 'express',
} as const
export type Scene = (typeof scenes)[keyof typeof scenes]
export function route(pathname: string) {
  const key = pathname.replace(/^\/|\/$/g, '')
  if (!Object.hasOwn(scenes, key)) return null
  return {
    key, scene: scenes[key as keyof typeof scenes],
    engineering: key.endsWith('engineering'), en: key === 'en' || key.startsWith('en/'),
  }
}
export type Route = NonNullable<ReturnType<typeof route>>
export const titles: Record<Scene, string> = {
  portfolio: 'Bernecki.dev', hub: 'World Hub', ops: 'B-CRM', card: 'Cardevo', star: 'StarCars',
  grid: 'Re-Energy System', orch: 'The Orchestrator', museum: 'Engineering Museum',
  technical: 'Technical Overview', final: 'The Final Core · Systems United', express: 'Recruiter Express',
}
export function portfolioMeta({ en, engineering }: Pick<Route, 'en'|'engineering'>) {
  const path = (english: boolean) => 'https://bernecki.dev' + (english ? '/en' : '') + (engineering ? '/engineering/' : english?'':'/')
  const title = engineering
    ? en ? 'Kacper Bernecki — Full-Stack Engineer · AI & Automation' : 'Kacper Bernecki — Full-Stack Engineer · AI i automatyzacja'
    : en ? 'Business Websites, Custom CRM, Google & Meta Ads | bernecki.dev' : 'Strony WWW, CRM, reklamy i AI – Bernecki'
  const description = engineering
    ? en ? 'Full-stack and AI engineering by Kacper Bernecki. Explore model routing in B-AI, transaction handling in B-CRM and concurrent Wallet updates in Cardevo.'
      : 'Kacper Bernecki, Full-Stack Engineer. Dobór modeli w B-AI, transakcje w B-CRM i synchronizacja kart Wallet w Cardevo. Diagramy, integracje API i testy.'
    : en ? 'I build business websites and custom CRM, manage Google, Facebook and Instagram advertising, and automate customer enquiries. Explore real projects and clear prices.'
      : 'Strony WWW, dedykowany CRM, prowadzenie reklam Google Ads i Facebook Ads oraz automatyzacja obsługi klientów. Przykłady prac, pakiety i cennik.'
  return { title, description, canonical: path(en), plURL: path(false), enURL: path(true), image: '/images/profile-3-cutout.png' }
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
