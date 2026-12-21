import Link from "next/link"
import styles from "./BusinessHome.module.css"

type Path = readonly [title: string, href: string]
const pl: Path[][] = [
  [
    ["Landing page", "/oferta/landing-page"],
    ["Sklepy internetowe", "/oferta/sklepy-internetowe"],
    ["Audyt SEO", "/oferta/audyt-seo"],
    ["Samodzielny audyt strony", "/narzedzia/audyt-strony"],
  ],
  [
    ["Software house", "/software-house"],
    ["CRM dla handlowców", "/crm-dla-firm-handlowych"],
    ["Aplikacje na zamówienie", "/oferta/aplikacje-webowe-na-zamowienie"],
    ["Integracje API", "/oferta/integracje-api"],
    ["Automatyzacja sprzedaży", "/automatyzacja-leadow-i-sprzedazy"],
  ],
  [
    ["Cyfrowi pracownicy", "/cyfrowi-pracownicy"],
    ["Automatyzacja procesów", "/automatyzacja-procesow-biznesowych"],
    ["Chatbot dla firmy", "/oferta/chatbot-ai-dla-firm"],
    ["AI w praktyce", "/poradniki/tematy/ai-w-firmie"],
    ["Koszt wdrożenia AI", "/poradnik/koszt-wdrozenia-ai"],
  ],
  [
    ["Google Ads", "/google-ads-dla-firm"],
    ["Meta Ads", "/reklamy-meta-ads-dla-firm"],
    ["Pozyskiwanie klientów", "/pozyskiwanie-klientow"],
    ["Social media", "/prowadzenie-social-media"],
    ["Kalkulator ROAS", "/narzedzia/kalkulator-roas"],
    ["Diagnostyka Meta Ads", "/narzedzia/diagnostyka-meta-ads"],
  ],
  [
    ["MVP dla startupu", "/oferta/mvp-dla-startupow"],
    ["Aplikacje SaaS", "/oferta/aplikacje-saas"],
    ["Strategia marki", "/rozwoj-biznesu/strategia-marki"],
    ["Dobór usługi", "/uslugi"],
  ],
  [
    ["Konsultacje produktowe", "/rozwoj-biznesu/doradztwo-produktowe-i-biznesowe"],
    ["Wprowadzenie produktu na rynek", "/rozwoj-biznesu/wprowadzenie-produktu-na-rynek"],
    ["Reklama online", "/reklamy-online"],
  ],
]
const en: Path[][] = [
  [
    ["Landing pages", "/en/services/landing-page-design"],
    ["Ecommerce development", "/en/services/ecommerce-development"],
    ["Quote calculators", "/en/services/quote-calculators"],
    ["Free website audit", "/en/tools/free-website-audit"],
    ["Website cost calculator", "/en/tools/website-cost-calculator"],
    ["Conversion rate calculator", "/en/tools/website-conversion-calculator"],
  ],
  [
    ["Custom software", "/en/software-development-poland"],
    ["Web applications", "/en/services/web-application-development"],
    ["API integrations", "/en/services/api-integration"],
    ["CRM implementation", "/en/services/crm-implementation"],
    ["Sales automation", "/en/services/automation"],
  ],
  [
    ["AI implementation", "/en/services/ai-implementation"],
    ["Digital employees", "/en/services/digital-employees"],
    ["Process automation", "/en/services/business-process-automation"],
    ["Business chatbots", "/en/services/business-chatbots"],
    ["AI project costs", "/en/insights/ai-implementation-cost"],
  ],
  [
    ["Meta Ads", "/en/meta-ads"],
    ["Customer acquisition", "/en/customer-acquisition"],
    ["ROAS calculator", "/en/tools/roas-calculator"],
    ["Conversion tracking", "/en/services/conversion-tracking"],
    ["Google Ads", "/en/services/google-ads"],
    ["Social media", "/en/services/social-media-management"],
  ],
  [
    ["Brand strategy", "/en/business/brand-strategy"],
    ["Advertising", "/en/advertising"],
    ["MVP development", "/en/services/mvp-development"],
    ["SaaS development", "/en/services/saas-development"],
    ["All services", "/en/services"],
  ],
  [
    ["Product advisory", "/en/business/product-and-business-advisory"],
    ["Product launch", "/en/business/product-launch"],
  ],
]

export function OfferPaths({ index, english }: { index: number; english: boolean }) {
  const links = (english ? en : pl)[index]
  return <ul className={styles.offerPaths}>
    {links.map(([title, href]) => <li key={href}><Link href={href}>{title}</Link></li>)}
  </ul>
}
