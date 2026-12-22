import { engineeringPath } from '../engineering/bridge.ts'
import { portfolioShareImage, type Scene } from '../routes.ts'

type Chapter = Exclude<Scene, 'portfolio'>
const chapters = {
  hub: {
    path: '/world/', image: '/api/share-image?view=world&lang=pl&v=20261214',
    title: 'Bernecki World · Mapa świata',
    description: 'Interaktywne portfolio Kacpra Berneckiego. W siedmiu rozdziałach poznasz m.in. obsługę sprzedaży, programy lojalnościowe i pracę agentów AI.',
  },
  ops: {
    path: '/b-crm/', image: '/operations.webp',
    title: 'B-CRM · Centrum operacyjne sprzedaży',
    description: 'Poprowadź zapytanie klienta od pierwszej wiadomości do zatwierdzenia oferty. Sprawdź, jak podział pracy wpływa na kolejkę zgłoszeń w CRM.',
  },
  card: {
    path: '/cardevo/', image: '/cardevo/luma.webp',
    title: 'Cardevo · Program lojalnościowy w Wallet',
    description: 'Zaprojektuj kartę lojalnościową dla fikcyjnej kawiarni Luma Café. Porównaj koszt nagród i marżę w dwóch wariantach programu.',
  },
  star: {
    path: '/starcars/', image: '/star/showroom.jpg',
    title: 'StarCars · Symulacja importu samochodu',
    description: 'Wybierz BMW X5 z USA lub Kanady, ustal limit licytacji i sprawdź wpływ trasy transportu oraz zakresu napraw na całkowity koszt importu.',
  },
  grid: {
    path: '/re-energy/', image: '/grid/dusk.jpg',
    title: 'Re-Energy System · Dom z magazynem energii',
    description: 'Prześledź bilans energii w domu z fotowoltaiką. Zmieniaj pogodę, zużycie i godzinę, żeby sprawdzić, kiedy dom pobiera prąd z sieci.',
  },
  bai: {
    path: '/b-ai/', image: '/bai/share-pl.jpg',
    title: 'B-AI | Cyfrowi pracownicy dla firm – wypróbuj czat i panel',
    description: 'Zapytaj B-AI o sprzedaż, transport, produkcję i koszty. Zmień panel w rozmowie i zobacz, jak cyfrowi pracownicy mogą działać w Twojej firmie. Zamów wdrożenie.',
  },
  orch: {
    path: '/orchestrator/', image: '/orch/core.jpg',
    title: 'B-AI · The Orchestrator',
    description: 'Połącz agentów obsługujących wiadomości, CRM i kontrolę jakości. Zdecyduj, kiedy szkic odpowiedzi wymaga akceptacji człowieka.',
  },
  museum: {
    path: '/museum/', image: '/museum/atrium.jpg',
    title: 'Engineering Museum · Architektura projektów',
    description: 'Otwórz wystawę projektów Kacpra Berneckiego. Poznaj zależności między technologiami i sprawdź działanie kodu w interaktywnych laboratoriach.',
  },
  technical: {
    path: engineeringPath(false, 'technical'), image: portfolioShareImage('engineering', false),
    title: 'Engineering · Projekty i kod · Kacper Bernecki',
    description: 'Przejrzyj projekty Kacpra Berneckiego według technologii. Sprawdź, jaki problem rozwiązuje każda aplikacja i skąd pochodzą przykłady kodu.',
  },
  final: {
    path: '/final/', image: '/api/share-image?view=world&lang=pl&v=20261214',
    title: 'The Final Core · Systems United',
    description: 'W finale Bernecki World połącz sześć dzielnic. Przywróć przepływ danych między systemami i zdecyduj, które zadania można zatwierdzić.',
  },
  express: {
    path: engineeringPath(false, 'express'), image: portfolioShareImage('engineering', false),
    title: 'Engineering · W skrócie · Kacper Bernecki',
    description: 'Sześć projektów dla rekrutera. Poznaj rolę Kacpra Berneckiego przy budowie CRM, integracjach API, aplikacjach webowych i automatyzacji z AI.',
  },
} satisfies Record<Chapter, {path:string; image:string; title:string; description:string}>

// A scene can have legacy URLs. Use the same primary address for HTML,
// share cards and navigation between scenes without a document reload.
export function chapterMeta(scene: Chapter, en = false) {
  const origin = 'https://bernecki.dev'
  const mode = scene === 'technical' || scene === 'express' ? scene : undefined
  const languages = scene === 'bai' ? { 'pl-PL': origin + '/b-ai/', en: origin + '/en/b-ai/' } : mode ? { 'pl-PL': origin + engineeringPath(false, mode), en: origin + engineeringPath(true, mode) } : undefined
  const english = (mode || scene === 'bai') && en
  const {path, image, title, description} = scene === 'bai' && en ? {
    path: '/en/b-ai/', image: '/bai/share-en.jpg',
    title: 'B-AI | Digital employees for business – try chat and dashboards',
    description: 'Ask B-AI about sales, shipping, manufacturing or costs. Customise your dashboard in chat and see how digital employees can work in your business. Get a quote.',
  } : mode && en ? {
    path: engineeringPath(true, mode),
    image: portfolioShareImage('engineering', true),
    title: mode === 'express' ? 'Engineering · Recruiter Express · Kacper Bernecki' : 'Engineering · Projects and code · Kacper Bernecki',
    description: mode === 'express'
      ? 'Review Kacper Bernecki’s role in six selected projects covering CRM, API integrations, web applications and AI automation.'
      : 'Browse Kacper Bernecki’s projects by technology, explore architecture decisions and check the sources of code examples.',
  } : chapters[scene]
  const canonical = origin + path
  const schema = {
    '@context':'https://schema.org', '@type': scene === 'hub' ? 'CollectionPage' : 'WebPage',
    name:title, description, url:canonical, inLanguage:english ? 'en' : 'pl', image:origin + image,
    ...(scene === 'bai' ? { mainEntity: {
      '@type': 'Service', '@id': canonical + '#service', name: 'B-AI', description,
      url: canonical, image: origin + image,
      serviceType: en ? 'Custom digital workers and business automation' : 'Cyfrowi pracownicy i automatyzacja procesów dla firm',
      subjectOf: { '@id': origin + (en ? '/en' : '') + '/case-studies/b-ai#article' },
      provider: { '@type': 'Person', '@id': origin + '/#person', name: 'Kacper Bernecki' },
    } } : {}),
    author:{'@type':'Person','@id':origin+'/#person',name:'Kacper Bernecki',url:origin+'/'},
  }
  return { path, title, description, canonical, image:origin + image, schema, languages }
}
