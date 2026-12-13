import { homepageCopy } from '@/content/homepage-copy'
import { profileURLs } from './SocialLinks'
import { portfolioMeta } from '../routes'

// Shared fragment identifiers connect the public profile with the publisher,
// its offer and the articles signed by that same person.
const origin = 'https://bernecki.dev'
const person = { '@id': origin + '/#person' }
const publisher = { '@id': origin + '/#organization' }
const website = { '@id': origin + '/#website' }

export function BusinessIdentity({en}:{en:boolean}) {
  const { title, description, canonical } = portfolioMeta({ en, engineering: false })
  const { offer, faq } = homepageCopy[en ? 'en' : 'pl']
  const catalog = offer.map(([name, text, path]) => ({
    '@type': 'Offer',
    itemOffered: {
      '@type': 'Service', name, description: text, url: new URL(path, origin).href,
      areaServed: { '@type': 'Country', name: en ? 'Poland' : 'Polska' }, provider: person,
    },
  }))
  const data = {
    '@context':'https://schema.org',
    '@graph': [
      { ...person, '@type': 'Person', name: 'Kacper Bernecki', url: origin+'/',
        email: 'kacper@bernecki.dev', image: origin+'/images/profile-3-cutout.png',
        jobTitle: 'Full-Stack Engineer', sameAs: profileURLs,
        knowsAbout: offer.map(([name]) => name) },
      { ...publisher, '@type':'Organization', name:'bernecki.dev', url:origin+'/',
        founder: person, logo: origin+'/favicon.svg',
        hasOfferCatalog: {'@type':'OfferCatalog', name:en ? 'Services':'Usługi dla firm', itemListElement:catalog} },
      { ...website, '@type':'WebSite', name:'bernecki.dev', url:origin+'/',
        inLanguage:['pl-PL','en','uk-UA'], publisher },
      { '@id': canonical+'#webpage', '@type':'WebPage', name:title, description, url:canonical,
        inLanguage:en?'en':'pl-PL', isPartOf:website, about:person, publisher },
      { '@type':'FAQPage', '@id': canonical+'#faq',
        mainEntity: faq.map(([name,text]) => ({ '@type':'Question',name,acceptedAnswer:{ '@type':'Answer',text } })) },
    ],
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,'\\u003c')}}/>
}
