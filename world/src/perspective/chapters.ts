import type { Scene } from '../routes'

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
  orch: {
    path: '/b-ai/', image: '/orch/core.jpg',
    title: 'B-AI · The Orchestrator',
    description: 'Połącz agentów obsługujących wiadomości, CRM i kontrolę jakości. Zdecyduj, kiedy szkic odpowiedzi wymaga akceptacji człowieka.',
  },
  museum: {
    path: '/museum/', image: '/museum/atrium.jpg',
    title: 'Engineering Museum · Architektura projektów',
    description: 'Otwórz wystawę projektów Kacpra Berneckiego. Poznaj zależności między technologiami i sprawdź działanie kodu w interaktywnych laboratoriach.',
  },
  technical: {
    path: '/technical/', image: '/museum/atrium.jpg',
    title: 'Technical Overview · Katalog projektów i kodu',
    description: 'Przejrzyj projekty Kacpra Berneckiego według technologii. Sprawdź, jaki problem rozwiązuje każda aplikacja i skąd pochodzą przykłady kodu.',
  },
  final: {
    path: '/final/', image: '/api/share-image?view=world&lang=pl&v=20261214',
    title: 'The Final Core · Systems United',
    description: 'W finale Bernecki World połącz sześć dzielnic. Przywróć przepływ danych między systemami i zdecyduj, które zadania można zatwierdzić.',
  },
  express: {
    path: '/express/', image: '/work/kacper.webp',
    title: 'Recruiter Express · Kacper Bernecki',
    description: 'Sześć projektów dla rekrutera. Poznaj rolę Kacpra Berneckiego przy budowie CRM, integracjach API, aplikacjach webowych i automatyzacji z AI.',
  },
} satisfies Record<Chapter, {path:string; image:string; title:string; description:string}>

// A scene can have legacy URLs. Use the same primary address for HTML,
// share cards and navigation between scenes without a document reload.
export function chapterMeta(scene: Chapter) {
  const {path, image, title, description} = chapters[scene]
  const origin = 'https://bernecki.dev'
  const canonical = origin + path
  const schema = {
    '@context':'https://schema.org', '@type': scene === 'hub' ? 'CollectionPage' : 'WebPage',
    name:title, description, url:canonical, inLanguage:'pl', image:origin + image,
    author:{'@type':'Person','@id':origin+'/#person',name:'Kacper Bernecki',url:origin+'/'},
  }
  return { path, title, description, canonical, image:origin + image, schema }
}
