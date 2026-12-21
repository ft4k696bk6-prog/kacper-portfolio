import { experiencePath } from '../routes.ts'

// Both editions use the same editorial relationships. Destinations can have
// different slugs and one language must never fall back to the other.
const kinds = {
  tool: ['Narzędzie', 'Tool'],
  case: ['Realizacja', 'Case study'],
  tech: ['Od strony technicznej', 'Engineering'],
  article: ['Artykuł', 'Article'],
  guide: ['Poradnik', 'Guide'],
  service: ['Usługa', 'Service'],
  game: ['Experience', 'Experience'],
} as const

type Kind = keyof typeof kinds
type Destination = [kind: Kind, pl: string, en: string, title: string, titleEn: string]
type Link = { href: string; kind: string; title: string }

function study(slug: string, title: string, titleEn: string): Destination {
  return ['case', '/case-studies/' + slug, '/en/case-studies/' + slug, title, titleEn]
}

function architecture(slug: string, title: string, titleEn: string): Destination {
  return ['tech', '/engineering/' + slug + '/', '/en/engineering/' + slug + '/', title, titleEn]
}

function project(slug: string, title: string, titleEn: string): Destination {
  return ['case', '/realizacje/' + slug, '/en/projects/' + slug, title, titleEn]
}

function tool(slug: string, slugEn: string, title: string, titleEn: string): Destination {
  return ['tool', '/narzedzia/' + slug, '/en/tools/' + slugEn, title, titleEn]
}

function article(slug: string, title: string, titleEn: string): Destination {
  return ['article', '/blog/' + slug, '/en/blog/' + slug, title, titleEn]
}

const website: Destination = ['service', '/tworzenie-stron-internetowych', '/en/services/websites', 'Strony i sklepy internetowe', 'Websites and online shops']
const crm: Destination = ['service', '/crm-i-aplikacje-webowe', '/en/services/crm', 'CRM i aplikacje dla firm', 'Custom CRM and business apps']
const leads: Destination = ['service', '/automatyzacja-leadow-i-sprzedazy', '/en/services/automation', 'Automatyzacja obsługi zapytań', 'Lead and sales automation']
const social: Destination = ['service', '/automatyzacja-social-media', '/en/services/social-media-automation', 'Automatyzacja publikacji w social mediach', 'Automating social media publishing']
const support: Destination = ['service', '/oferta/automatyzacja-obslugi-klienta', '/en/services/customer-service-automation', 'Automatyzacja obsługi klienta', 'Customer service automation']
const product: Destination = ['service', '/rozwoj-biznesu/wprowadzenie-produktu-na-rynek', '/en/business/product-launch', 'Wprowadzenie produktu na rynek', 'Launching a product']
const branding: Destination = ['service', '/rozwoj-biznesu/strategia-marki', '/en/business/brand-strategy', 'Strategia marki', 'Brand strategy']
const aiBudget: Destination = ['guide', '/poradnik/koszt-wdrozenia-ai', '/en/insights/ai-implementation-cost', 'Ile kosztuje wdrożenie AI?', 'How much does AI implementation cost?']
const world: Destination = ['game', experiencePath, experiencePath, 'Odkryj rozdziały Bernecki World', 'Explore the chapters of Bernecki World']

const bcrm = study('b-crm', 'Obsługa leadów w wersji demo B-CRM', 'Managing leads in the B-CRM demo')
const bai = study('b-ai', 'B-AI łączy wiadomości, zadania i publikacje', 'How B-AI connects messages, tasks and publishing')
const star = study('starcars', 'StarCars i kalkulator kosztu importu auta', 'The StarCars vehicle import calculator')
const cardevo = study('cardevo', 'Od pomysłu do karty lojalnościowej Cardevo', 'From idea to digital loyalty card with Cardevo')
const assistant = study('portfolio', 'Jak asystent bernecki.dev pomaga wybrać usługę', 'How the bernecki.dev assistant helps visitors find a service')
const core = study('interactive-portfolio', 'Decyzje gracza w The Final Core', 'Player decisions in The Final Core')
const energyAds = study('re-energy-meta-ads', 'Jak Re-Energy pozyskuje zapytania z Meta Ads', 'How Re-Energy generates leads with Meta Ads')
const moto = study('motomizer', 'Interaktywna prezentacja produktu Motomizer', 'Interactive product presentation for Motomizer')
const isto = project('isto-kebab-strona', 'Od menu do zamówienia w Isto Kebab', 'From menu to order at Isto Kebab')
const lease = study('kalkulator-leasingu', 'Jak działa kalkulator leasingu', 'How the leasing calculator works')
const rush = study('berni-rush', 'Berni Rush w przeglądarce', 'Berni Rush in the browser')
const unreal = study('unreal-gameplay-prototype', 'Prototyp gry w Unreal Engine 5', 'Gameplay prototype in Unreal Engine 5')
const energyCrm = project('reenergy-crm', 'Od formularza do handlowca w Re-Energy', 'From enquiry to sales rep at Re-Energy')
const energyWeb = project('reenergy-strona', 'Strona internetowa Re-Energy', 'The Re-Energy website')
const starVideo = project('starcars-filmy-social-media', 'Produkcja krótkich filmów dla StarCars', 'Short-form video production for StarCars')
const bcode = project('b-code', 'Jak B-Code łączy modele AI', 'How B-Code connects AI models')
const jalapeno = project('jalapeno-marketing', 'Lokalna promocja Jalapeno', 'Local marketing for Jalapeno')
const barber = project('gentlemen-social-media', 'Social media salonu Gentlemen', 'Social media for Gentlemen Barber')
const motoBrand = project('motomizer-marka', 'Rozwój marki Motomizer', 'Building the Motomizer brand')

const imports = architecture('b-crm', 'Ponowny import CSV bez duplikatów w B-CRM', 'Retrying a B-CRM import without duplicate leads')
const retries = architecture('starcars', 'Odzyskiwanie zgłoszeń po awarii webhooka w StarCars', 'Recovering StarCars enquiries after a webhook failure')
const rewards = architecture('cardevo', 'Jak Cardevo blokuje podwójny odbiór nagrody', 'How Cardevo prevents double redemption')
const inboxFlow = architecture('b-ai', 'Jak B-AI łączy wiadomości z zadaniami w CRM', 'How B-AI turns messages into CRM tasks')
const costs = architecture('portfolio', 'Kontrola kosztów asystenta AI na bernecki.dev', 'Controlling AI assistant costs on bernecki.dev')
const systems = architecture('interactive-portfolio', 'Przepływ danych między modułami The Final Core', 'Data flow between modules in The Final Core')

const roas = tool('kalkulator-roas', 'roas-calculator', 'Oblicz zwrot z wydatków na reklamę', 'Calculate return on ad spend')
const ads = tool('diagnostyka-meta-ads', 'meta-ads-troubleshooter', 'Znajdź przyczynę problemu z Meta Ads', 'Troubleshoot a Meta Ads campaign')
const csv = tool('analiza-wynikow-meta-ads-csv', 'meta-ads-csv-analyzer', 'Przeanalizuj raport CSV z Meta Ads', 'Analyse a Meta Ads CSV report')
const savings = tool('kalkulator-oszczednosci-automatyzacji', 'automation-savings-calculator', 'Ile zaoszczędzisz dzięki automatyzacji?', 'Estimate your automation savings')
const lost = tool('kalkulator-strat-z-leadow', 'lost-leads-calculator', 'Oszacuj koszt utraconych zapytań', 'Estimate the cost of lost leads')
const roi = tool('kalkulator-roi-crm', 'crm-roi-calculator', 'Policz zwrot z inwestycji w CRM', 'Calculate the return on a CRM investment')
const acquisition = tool('kalkulator-cac', 'customer-acquisition-cost-calculator', 'Ile kosztuje pozyskanie klienta?', 'Calculate customer acquisition cost')
const conversion = tool('kalkulator-konwersji-strony', 'website-conversion-calculator', 'Oblicz współczynnik konwersji strony', 'Calculate your website conversion rate')
const estimate = tool('kalkulator-kosztu-strony', 'website-cost-calculator', 'Oszacuj koszt budowy strony', 'Estimate the cost of a website')
const tracking = tool('generator-utm', 'utm-builder', 'Oznacz linki do kampanii parametrami UTM', 'Add UTM parameters to campaign links')
const index = tool('walidator-sitemap-xml', 'sitemap-xml-validator', 'Sprawdź poprawność mapy witryny', 'Validate your XML sitemap')
const crawler = tool('czy-ai-widzi-strone', 'ai-crawler-checker', 'Sprawdź dostęp robotów AI do strony', 'Check AI crawler access to your site')
const schema = tool('walidator-schema-org', 'schema-markup-validator', 'Sprawdź dane strukturalne Schema.org', 'Validate Schema.org markup')

const adFunnel = article('od-reklamy-do-sprzedazy-meta-ads-crm', 'Od reklamy w Meta do sprzedaży w CRM', 'From a Meta ad to a sale in your CRM')
const websiteLeads = article('strona-firmowa-ktora-zamienia-ruch-w-zapytania', 'Jak zamienić ruch na stronie w zapytania', 'How to turn website visits into enquiries')
const sheets = article('crm-dla-firmy-od-arkusza-do-systemu', 'Kiedy przenieść sprzedaż z arkusza do CRM?', 'When to move from spreadsheets to a CRM')
const indexing = article('indeksacja-google-mapa-witryny-linkowanie', 'Jak Google odkrywa i indeksuje podstrony', 'How Google finds and indexes your pages')

const paths = new Map<string, Link[]>()
function related(source: Destination | [pl: string, en?: string], first: Destination, second: Destination) {
  const [pl, en] = source.length === 5 ? [source[1], source[2]] : source
  for (const [locale, page] of [pl, en].entries()) {
    if (!page) continue
    paths.set(page.replace(/\/$/, ''), [first, second].map(([kind, href, hrefEn, title, titleEn]) => ({
      href: locale ? hrefEn : href, kind: kinds[kind][locale], title: locale ? titleEn : title,
    })))
  }
}

// Match service pages to an implementation and a practical decision.
related(website, websiteLeads, estimate)
related(crm, imports, roi)
related(leads, retries, lost)
related(support, assistant, savings)
related(['/prowadzenie-social-media', '/en/services/social-media-management'], social, tracking)
related(['/dla-agencji', '/en/services/white-label-development'], retries, imports)
related(['/wykonawca-stron-i-crm', '/en/services/website-and-crm-developer'], estimate, roi)
related(social, starVideo, inboxFlow)
related(product, moto, acquisition)
related(branding, barber, jalapeno)
related(['/rozwoj-biznesu', '/en/business'], cardevo, acquisition)
related(['/marketing-i-reklamy', '/en/services/marketing'], adFunnel, roas)
related(['/reklamy-online', '/en/advertising'], adFunnel, tracking)
related(['/reklamy-meta-ads-dla-firm', '/en/meta-ads'], ads, csv)
related(['/pozyskiwanie-klientow', '/en/customer-acquisition'], acquisition, lost)
related(['/wdrozenia-ai-dla-firm', '/en/services/ai-implementation'], costs, savings)
related(['/automatyzacja-procesow-biznesowych', '/en/services/business-process-automation'], imports, savings)
related(['/automatyzacja-rezerwacji-i-wizyt', '/en/services/booking-automation'], assistant, lost)
related(['/integracja-wiadomosci-dla-firm', '/en/services/unified-inbox'], retries, lost)
related(['/kacper-automatyzuje', '/en/kacper-automates'], inboxFlow, savings)
related(['/partner-w-rozwoju-biznesu', '/en/services/business-growth-partner'], product, motoBrand)
related(['/crm-dla-firm-handlowych', '/en/services/sales-crm'], imports, roi)
related(['/google-ads-dla-firm', '/en/services/google-ads'], roas, tracking)
related(['/oferta/audyt-seo', '/en/services/technical-seo-audit'], indexing, schema)
related(['/oferta/widocznosc-w-ai', '/en/services/ai-search-visibility'], crawler, schema)
related(['/oferta/widocznosc-w-internecie', '/en/services/organic-search'], indexing, index)
related(['/oferta/integracje-api', '/en/services/api-integration'], retries, imports)
related(['/oferta/aplikacja-zamiast-excela', '/en/services/replace-spreadsheets'], sheets, roi)
related(['/oferta/wdrozenie-crm', '/en/services/crm-implementation'], imports, energyCrm)
related(['/oferta/aplikacje-saas', '/en/services/saas-development'], cardevo, rewards)
related(['/oferta/aplikacje-webowe-na-zamowienie', '/en/services/web-application-development'], lease, rewards)
related(['/oferta/landing-page', '/en/services/landing-page-design'], websiteLeads, conversion)
related(['/oferta/kalkulator-wyceny-na-strone', '/en/services/quote-calculators'], retries, lease)
related(['/oferta/chatbot-ai-dla-firm', '/en/services/business-chatbots'], assistant, costs)
related(['/oferta/crm-z-ai', '/en/services/ai-crm'], bai, costs)
related(['/oferta/wirtualna-recepcjonistka-ai', '/en/services/virtual-receptionist'], assistant, savings)
related(['/oferta/konfiguracja-pomiaru-konwersji', '/en/services/conversion-tracking'], tracking, conversion)
related(['/oferta/audyt-google-ads', '/en/services/google-ads-audit'], roas, acquisition)

related(['/oferta/dokonczenie-aplikacji', '/en/services/web-app-rescue'], retries, imports)
related(['/oferta/opieka-nad-strona', '/en/services/website-maintenance'], indexing, conversion)
related(['/oferta/sklepy-internetowe', '/en/services/ecommerce-development'], star, estimate)
related(['/oferta/audyt-wcag', '/en/services/accessibility-audit'], website, websiteLeads)
related(['/oferta/mvp-dla-startupow', '/en/services/mvp-development'], product, acquisition)
related(['/oferta/program-do-ofertowania', '/en/services/quoting-software'], energyCrm, sheets)
related(['/software-house', '/en/software-development-poland'], roi, savings)
related(['/uslugi', '/en/services'], website, bcrm)
related(estimate, ['service','/oferta/kalkulator-wyceny-na-strone','/en/services/quote-calculators','Zamów kalkulator cen dla swoich klientów','Commission a price calculator for your customers'], website)

// Follow a guide with a concrete way to apply it.
related(indexing, index, crawler)
related(adFunnel, energyCrm, roas)
related(sheets, energyCrm, roi)
related(websiteLeads, isto, conversion)
related(['/blog/targetowanie-meta-ads-kosiarki-zainteresowania-a-zakup', '/en/blog/targetowanie-meta-ads-kosiarki-zainteresowania-a-zakup'], csv, acquisition)
related(aiBudget, costs, savings)
related(['/poradniki/ai-w-firmie-od-czego-zaczac', '/en/guides/ai-w-firmie-od-czego-zaczac'], bai, savings)
related(['/poradniki/jak-pisac-prompty-do-ai', '/en/guides/jak-pisac-prompty-do-ai'], bcode, inboxFlow)
related(['/poradniki/prompty-ai-dla-handlowcow', '/en/guides/prompty-ai-dla-handlowcow'], bai, energyCrm)

// Connect business outcomes and the corresponding engineering decisions.
related(bcrm, imports, energyCrm)
related(bai, inboxFlow, aiBudget)
related(star, retries, starVideo)
related(cardevo, rewards, product)
related(assistant, costs, support)
related(core, systems, world)
related(energyAds, energyCrm, acquisition)
related(moto, motoBrand, conversion)
related(['/case-studies/isto-kebab', '/en/case-studies/isto-kebab'], isto, conversion)
related(['/narzedzia/mapa-firm-w-polsce', '/en/tools/poland-business-map'], crm, acquisition)
related(['/narzedzia/kalkulator-budzetu-google-ads', '/en/tools/google-ads-budget-calculator'], acquisition, roas)
related(['/narzedzia/test-mobilnosci-strony', '/en/tools/mobile-website-test'], websiteLeads, website)
related(lease, star, website)
related(rush, unreal, world)
related(unreal, rush, systems)
related(['/case-studies/beatmarket', '/en/case-studies/beatmarket'], cardevo, product)
related(energyCrm, imports, energyAds)
related(energyWeb, energyAds, energyCrm)
related(starVideo, star, tracking)
related(bcode, inboxFlow, costs)
related(jalapeno, barber, tracking)
related(barber, jalapeno, social)
related(motoBrand, moto, branding)
related(isto, jalapeno, website)
related(['/realizacje/reenergy-rozwoj-marki', '/en/projects/reenergy-rozwoj-marki'], energyWeb, energyAds)
related(imports, energyCrm, bcrm)
related(retries, star, leads)
related(rewards, cardevo, product)
related(inboxFlow, bai, costs)
related(costs, assistant, aiBudget)
related(systems, core, world)

export function readingFor(path: string) {
  return paths.get(path.replace(/\/$/, ''))
}
