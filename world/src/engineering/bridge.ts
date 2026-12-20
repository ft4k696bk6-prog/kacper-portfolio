export type EngineeringMode = 'profile' | 'express' | 'technical'

const featured = ['b-crm', 'cardevo', 'starcars', 'energy', 'b-ai', 'leasing']
const studies = ['b-crm', 'cardevo', 'starcars', 'b-ai', 'portfolio', 'interactive-portfolio']
export const projectForCase = (slug: string) => slug === 'interactive-portfolio' ? 'world' : slug

export function engineeringPath(en: boolean, mode: EngineeringMode = 'profile', project?: string) {
  const base = (en ? '/en' : '') + '/engineering/'
  if (mode === 'profile') return base
  const filter = project && (mode === 'technical' || featured.includes(project))
  return base + mode + '/' + (filter ? '?project=' + encodeURIComponent(project) : '')
}

export function casePath(en: boolean, id: string) {
  const slug = id === 'world' ? 'interactive-portfolio' : id
  return studies.includes(slug) ? engineeringPath(en) + slug + '/' : undefined
}

export function worldPath(id: string) {
  if (id === 'b-ai') return '/orchestrator/'
  if (id === 'energy') return '/re-energy/'
  if (['world', 'interactive-portfolio', 'desktop'].includes(id)) return '/final/'
  if (['b-crm', 'cardevo', 'starcars'].includes(id)) return '/' + id + '/'
  return '/museum/?project=' + encodeURIComponent(id) + '&view=layers'
}

// A project keeps its identifier as the reader moves between the two stories.
export function projectLinks(path: string, en: boolean) {
  const slug = path.match(/^\/(?:en\/)?(?:case-studies|engineering)\/([^/]+)\/?$/)?.[1]
  if (!slug || !studies.includes(slug)) return
  return {
    slug,
    business: (en ? '/en' : '') + '/case-studies/' + slug,
    engineering: engineeringPath(en) + slug + '/',
    world: worldPath(projectForCase(slug)),
  }
}
