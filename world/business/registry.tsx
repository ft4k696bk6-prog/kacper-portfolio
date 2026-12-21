import { createElement, type ReactNode } from 'react'
import type { Metadata } from 'next'
import { NavigationProvider, RouteSignal, notFound } from './shims/navigation'
export { NavigationProvider }

type Params = Record<string, string>
type Props = { params: Promise<Params>; searchParams: Promise<Params> }
type PageModule = {
  default: (props: Props) => ReactNode
  metadata?: Metadata
  generateMetadata?: (props: Props) => Promise<Metadata>
  generateStaticParams?: () => Params[] | Promise<Params[]>
}
type ResolvedPage = {
  element: ReactNode
  metadata: Metadata
  redirect?: string
  notFound?: boolean
}

// The shell owns the two home pages. Never register the design preview,
// API handlers, layouts or arbitrary public files as business pages.
const pages = import.meta.glob<PageModule>([
  './src/app/**/page.tsx',
  '!./src/app/*/page.tsx',
  '!./src/app/*/en/page.tsx',
])

const fixed = new Map<string, () => Promise<PageModule>>()
const dynamic: { segments: string[]; load: () => Promise<PageModule> }[] = []
for (const [file, load] of Object.entries(pages)) {
  const path = file.match(/^\.\/src\/app\/\((?:pl|en|uk|card-pl|card-en)\)(\/.+)\/page\.tsx$/)?.[1]
  if (!path || path === '/en') continue
  if (path.includes('[')) dynamic.push({ segments: path.slice(1).split('/'), load })
  else fixed.set(path, load)
}

function findRoute(pathname: string) {
  const path = pathname.replace(/\/$/, '')
  const load = fixed.get(path)
  if (load) return { load, path, params: {} as Params }

  if (!path.startsWith('/') || path.includes('//')) return
  const parts = path.slice(1).split('/')
  for (const route of dynamic) {
    if (parts.length !== route.segments.length) continue
    const params: Params = {}
    const matched = route.segments.every((segment, i) => {
      if (!segment.startsWith('[')) return segment === parts[i]
      let slug
      try {
        slug = decodeURIComponent(parts[i])
      } catch {
        return false
      }
      if (!/^[\p{L}\p{N}_-]+$/u.test(slug)) return false
      params[segment.slice(1, -1)] = slug
      return true
    })
    if (matched) return { load: route.load, path, params }
  }
}

export function matchPage(pathname: string): boolean {
  return !!findRoute(pathname)
}

// Only the static renderer needs the Vite key. Match dynamic segments by
// their existing loader so the generated HTML uses the same CSS as the SPA.
export function businessEntry(pathname: string): string | undefined {
  const route = findRoute(pathname)
  if (!route) return
  const key = Object.keys(pages).find(file => pages[file] === route.load)
  return key && 'business/' + key.slice(2)
}

// These synchronous server pages do nothing except invoke Next's redirect.
// Resolve them here so the router can replace the URL before committing UI.
const redirects = new Set(['/static', '/b-crm-case-study', '/realizacje', '/zewnetrzny-dyrektor'])

export async function resolvePage(pathname: string, search = ''): Promise<ResolvedPage> {
  try {
    const route = findRoute(pathname)
    if (!route) notFound()
    const { default: Page, metadata, generateMetadata } = await route.load()
    const props = {
      params: Promise.resolve(route.params),
      searchParams: Promise.resolve(Object.fromEntries(new URLSearchParams(search))),
    }
    const meta = generateMetadata ? await generateMetadata(props) : metadata ?? {}
    const element = Page.constructor.name === 'AsyncFunction' || redirects.has(route.path)
      ? await Page(props)
      : createElement(Page, props)
    return {
      element: <NavigationProvider pathname={route.path} search={search}>{element}</NavigationProvider>,
      metadata: meta,
    }
  } catch (error) {
    if (!(error instanceof RouteSignal)) throw error
    if (error.destination) return { element: null, metadata: {}, redirect: error.destination }
    const { default: MissingPage } = await import('./src/app/not-found')
    return {
      element: <MissingPage />,
      metadata: { title: '404 · Bernecki.dev', robots: { index: false, follow: true } },
      notFound: true,
    }
  }
}

// Keep the index and full route enumeration out of the browser bundle.
export async function sitemap() {
  if (!import.meta.env.SSR) return []
  return (await import('./src/app/sitemap')).default()
}

export async function allPaths(): Promise<string[]> {
  if (!import.meta.env.SSR) return []
  const paths = new Set(fixed.keys())
  for (const { segments, load } of dynamic) {
    const { generateStaticParams } = await load()
    if (!generateStaticParams) continue
    for (const params of await generateStaticParams()) {
      const path = segments.map(s => s.startsWith('[') ? params[s.slice(1, -1)] : s).join('/')
      paths.add('/' + path)
    }
  }
  for (const { url } of await sitemap()) {
    const { pathname } = new URL(url)
    if (matchPage(pathname)) paths.add(pathname)
  }
  // Next prebuilds only a sample, then serves the rest on demand. A
  // static host needs a document for every article linked by the catalog.
  // The English catalog validates source hashes and section counts.
  const { allGuides } = await import('./src/lib/guide-directory')
  const { getEnglishGuides } = await import('./src/lib/guide-i18n')
  for (const { slug } of allGuides) paths.add('/poradniki/' + slug)
  for (const { slug } of getEnglishGuides()) paths.add('/en/guides/' + slug)
  return [...paths].sort()
}
