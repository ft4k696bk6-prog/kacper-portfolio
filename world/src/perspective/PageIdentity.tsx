import type { PageData } from './navigation'

const origin = 'https://bernecki.dev'
const person = { '@id': origin + '/#person', '@type': 'Person', name: 'Kacper Bernecki', url: origin + '/' }
const pageKinds: Record<string, string> = {
  '/kontakt': 'ContactPage', '/en/contact': 'ContactPage', '/uk/kontakty': 'ContactPage',
  '/blog': 'CollectionPage', '/en/blog': 'CollectionPage',
  '/poradniki': 'CollectionPage', '/en/guides': 'CollectionPage',
  '/narzedzia/codzienne': 'CollectionPage', '/en/tools/everyday': 'CollectionPage',
  '/narzedzia/sprawdz-czy-zdjecie-ai': 'WebPage', '/en/tools/ai-image-check': 'WebPage',
  '/pakiety': 'CollectionPage', '/en/packages': 'CollectionPage',
  '/en/pricing': 'CollectionPage', '/uk/tsiny': 'CollectionPage',
  '/materialy/brief-strony': 'WebPage', '/en/resources/website-brief': 'WebPage',
  '/materialy/brief-crm': 'WebPage', '/en/resources/crm-brief': 'WebPage',
  '/polityka-prywatnosci': 'WebPage', '/en/privacy': 'WebPage',
  '/uk': 'WebPage'
}
const services: Record<string, string> = {
  '/en/customer-acquisition': 'Customer acquisition',
  '/en/advertising': 'Online advertising',
  '/reklamy-online': 'Reklamy internetowe',
  '/en/services/automation': 'Lead and sales automation',
  '/rozwoj-biznesu': 'Rozwój biznesu',
  '/en/business': 'Business development',
  '/uk/avtomatyzatsiia-biznesu': 'Автоматизація бізнесу',
  '/uk/crm-dlia-biznesu': 'CRM для бізнесу',
  '/uk/reklama-google-meta': 'Реклама Google та Meta',
  '/uk/stvorennia-saitiv': 'Створення сайтів'
}

// Existing article, project and service pages have their own specialised markup.
// Emit this only on the remaining templates, including direct loads without JS.
export function PageIdentity({ page }: { page: PageData }) {
  const { path, meta, en } = page
  const service = services[path]
  const type = pageKinds[path] || (service ? 'WebPage' : path.startsWith('/en/guides/topics/') ? 'CollectionPage' : null)
  if (!type || meta.noindex) return null
  const { canonical: url, title: name, description } = meta
  const graph = {
    '@context': 'https://schema.org', '@type': type, '@id': url + '#webpage', name, url, description,
    inLanguage: path.startsWith('/uk') ? 'uk-UA' : en ? 'en' : 'pl-PL',
    isPartOf: { '@id': origin + '/#website' },
    publisher: { '@id': origin + '/#organization', '@type': 'Organization', name: 'bernecki.dev', url: origin + '/' },
    ...(type === 'ContactPage' && { about: person }),
    ...(service && { mainEntity: {
      '@type': 'Service', '@id': url + '#service', name: service, description, url, provider: person
    } })
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, '\\u003c') }}/>
}
