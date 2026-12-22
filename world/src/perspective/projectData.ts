import { experiencePath } from '../routes'

// HomeStudio project order, covers and commercial copy. Technical notes use the
// same case studies and verified implementation details as the museum.
export const categories = {
  all: 'Wszystko~All',
  web: 'Strony~Websites',
  apps: 'CRM i aplikacje~CRM & apps',
  marketing: 'Marketing',
  lab: 'Autorskie i eksperymenty~Personal & experimental',
}
type Project = {
  title: string
  category: Exclude<keyof typeof categories, 'all'>
  path: string
  image?: string
  editorial?: string
  logo?: string
  mark?: string
  demo?: string
  business: string
  technology: string
  engineering: string
  link: string
}

export const projects: Project[] = [
  {
    title: 'B-AI', category: 'apps', path: '/case-studies/b-ai', image: 'b-ai', mark: 'B-AI',
    business: 'Cyfrowi pracownicy do sprzedaży, logistyki i obsługi klienta. Ułóż własny panel w czacie.~Digital workers for sales, logistics and customer service. Build your dashboard in chat.',
    technology: 'TypeScript · React · Canvas',
    engineering: 'Zmiany wykresów przechodzą walidację, a panel można przywrócić jednym kliknięciem.~Chart edits are validated and dashboard changes can be undone in one click.',
    link: 'Poznaj B-AI~Explore B-AI',
  },
  {
    title: 'StarCars Import', category: 'web', path: '/case-studies/starcars',
    image: 'starcars-live-current', logo: 'starcars.svg', demo: 'https://star-cars.us',
    business: 'Import aut z USA i Kanady: oferta, kalkulator kosztów i kontakt.~US and Canadian car imports: services, a cost calculator and contact.',
    technology: 'React · TypeScript · PostgreSQL',
    engineering: 'Próg prowizji na aukcji zmienia też podstawę cła i VAT. Kalkulator przelicza cały koszt w złotych.~Crossing an auction fee threshold also changes duty and VAT. The calculator updates the full cost in PLN.',
    link: 'Zobacz stronę StarCars~See the StarCars website',
  },
  {
    title: 'Isto Kebab — strona i zamówienia~Isto Kebab — website and orders',
    category: 'web', path: '/realizacje/isto-kebab-strona', image: 'isto-live-nov08', logo: 'isto-kebab.svg',
    business: 'Interaktywne menu i strona restauracji z obsługą zamówień.~An interactive restaurant website with an ordering flow.',
    technology: 'Menu · Panel zamówień~Menu · Order management',
    engineering: 'Menu obsługuje warianty dań, a zamówienia trafiają do osobnej aplikacji.~The menu supports dish variants and sends orders to a separate app.',
    link: 'Zobacz menu Isto Kebab~See the Isto Kebab menu',
  },
  {
    title: 'B-CRM DEMO', category: 'apps', path: '/case-studies/b-crm',
    image: 'bcrm-admin-dashboard', mark: 'B-CRM', demo: 'https://demo-crm.bernecki.dev/login',
    business: 'Autorski CRM: leady, zadania i realizacja sprzedaży w jednym miejscu.~A custom CRM for leads, team tasks and sales delivery.',
    technology: 'Next.js · Supabase · PostgreSQL',
    engineering: 'Po zerwaniu połączenia import pomija zapisane numery bez przesuwania kolejki handlowców.~After a disconnect, retrying skips saved numbers without advancing the sales rotation.',
    link: 'Zobacz B-CRM~Explore B-CRM',
  },
  {
    title: 'Cardevo', category: 'apps', path: '/case-studies/cardevo',
    image: 'cardevo-website-r2', mark: 'CARDEVO', demo: 'https://cardevo.pl/',
    business: 'Wejście produktu na rynek: ścieżka od kodu QR do karty w telefonie.~Taking a loyalty product to market, from QR scan to a card in Wallet.',
    technology: 'ASP.NET Core · PostgreSQL · Wallet',
    engineering: 'Blokada karty chroni przed podwójnym odbiorem nagrody. Portfele odświeżają się po transakcji.~A row lock prevents double redemption. Wallet updates run after the transaction commits.',
    link: 'Zobacz Cardevo~Explore Cardevo',
  },
  {
    title: 'Motomizer', category: 'web', path: '/case-studies/motomizer',
    image: 'motomizer-live', mark: 'MOTOMIZER', demo: 'https://motomizer.pl',
    business: 'Strona produktu z wyborem wariantów i interaktywną prezentacją funkcji.~A product website with variant selection and interactive feature previews.',
    technology: 'HTML · CSS · JavaScript',
    engineering: 'JavaScript obsługuje wybór koloru i gesty w galerii produktu.~JavaScript handles colour selection and touch gestures in the product gallery.',
    link: 'Zobacz stronę Motomizer~See the Motomizer website',
  },
  {
    title: 'BeatMarket', category: 'apps', path: '/case-studies/beatmarket',
    image: 'beatmarket-live', mark: 'BeatMarket', demo: 'https://beatmarket.bernecki.dev',
    business: 'Marketplace muzyczny z odsłuchem beatów i wyborem licencji.~A music marketplace with beat previews and licensing options.',
    technology: 'Next.js · Supabase · PostgreSQL',
    engineering: 'Katalog filtruje utwory według gatunku, tonacji i zakresu BPM.~The catalogue filters tracks by genre, musical key and BPM range.',
    link: 'Zobacz BeatMarket~Explore BeatMarket',
  },
  {
    title: 'The Final Core', category: 'lab', path: '/case-studies/interactive-portfolio',
    image: 'final-core', mark: 'BERNECKI WORLD · 07', demo: experiencePath,
    business: 'Systems United. Połącz osiem modułów i zdecyduj, które oferty zatwierdzić.~Systems United. Connect eight modules and decide which offers to approve.',
    technology: 'Three.js · React · TypeScript',
    engineering: 'Systems United. Awaria Wallet zatrzymuje zależne zadania. Pozostałe dzielnice pracują dalej.~Systems United. A Wallet outage stalls dependent jobs while other districts keep running.',
    link: 'O grze~About the game',
  },
  {
    title: 'Berni Rush', category: 'lab', path: '/case-studies/berni-rush',
    image: 'berni-rush-gameplay', mark: 'BERNI RUSH', demo: 'https://bernirushdemooo.vercel.app',
    business: 'Grywalny prototyp areny 3D w przeglądarce.~A playable 3D arena prototype in the browser.',
    technology: 'Three.js · TypeScript · Zustand',
    engineering: 'Arena 3D obsługuje dotyk, klawiaturę, kolejne fale i zapis postępów.~The 3D arena supports touch and keyboard input, enemy waves and progress saves.',
    link: 'Zobacz Berni Rush~Explore Berni Rush',
  },
  {
    title: 'Asystent AI bernecki.dev~bernecki.dev AI assistant', category: 'lab', path: '/case-studies/portfolio',
    image: 'bernecki-assistant', mark: 'KB / AI', demo: 'https://bernecki.dev',
    business: 'Czat pomaga znaleźć podobne wdrożenie i umówić rozmowę.~The chat helps visitors find a relevant project and book a call.',
    technology: 'Next.js · TypeScript · OpenRouter',
    engineering: 'Filtr rozpoznaje „API” jako osobne słowo. „Napisz” nie uruchamia płatnego wywołania modelu.~A whole-word filter keeps the “api” inside “capital” from triggering a paid model call.',
    link: 'Jak działa asystent~Inside the AI assistant',
  },
  {
    title: 'Unreal Engine Gameplay Prototype', category: 'lab', path: '/case-studies/unreal-gameplay-prototype',
    image: 'unreal-gameplay', mark: 'UNREAL ENGINE',
    business: 'Prototyp gry w Unreal Engine 5: jazda, misje i eksploracja.~An Unreal Engine 5 prototype with driving, missions and exploration.',
    technology: 'Unreal Engine 5 · Blueprints',
    engineering: 'Lokalny prototyp łączy sterowanie pojazdem, logikę misji i interfejs HUD.~The local prototype combines vehicle controls, mission logic and a HUD.',
    link: 'Zobacz prototyp w Unreal Engine~See the Unreal Engine prototype',
  },
  {
    title: 'Kalkulator leasingu~Leasing Calculator', category: 'web', path: '/case-studies/kalkulator-leasingu',
    image: 'leasing-calculator-app', mark: 'LEASING', demo: 'https://kalkulatorleasingu-7484-main.vercel.app',
    business: 'Kalkulator leasingu z podsumowaniem kosztów i formularzem zapytania.~A leasing calculator with a cost summary and enquiry form.',
    technology: 'React · TypeScript · Hono',
    engineering: 'Porównanie rat uwzględnia VAT, wpłatę własną, wykup, oprocentowanie i ubezpieczenie GAP.~Payment comparisons factor in VAT, the down payment, buyout value, interest and GAP insurance.',
    link: 'Zobacz kalkulator leasingu~See the leasing calculator',
  },
  {
    title: 'Jalapeno — lokalna społeczność~Jalapeno — local community',
    category: 'marketing', path: '/realizacje/jalapeno-marketing', logo: 'jalapeno.jpg',
    editorial: 'Treści. Kampanie.\nKomunikacja.~Content. Campaigns.\nCommunication.',
    business: 'Reklamy i social media budujące lokalną społeczność.~Advertising and social media for a local community.',
    technology: 'Meta Ads · CPM',
    engineering: 'Koszt interakcji i CPM pozwalają osobno ocenić zaangażowanie i zasięg.~Cost per interaction and CPM measure engagement and reach separately.',
    link: 'Zobacz kampanię Jalapeno~See the Jalapeno campaign',
  },
  {
    title: 'Re-energy — rozwój marki~Re-energy — brand growth',
    category: 'marketing', path: '/case-studies/re-energy-meta-ads', logo: 're-energy.png',
    editorial: 'Treści. Kampanie.\nKomunikacja.~Content. Campaigns.\nCommunication.',
    business: 'Marketing, pozyskiwanie kontaktów i rekrutacja dla firmy OZE.~Marketing, lead generation and recruitment for a renewable energy business.',
    technology: 'Meta Ads · CRM',
    engineering: 'Analiza kosztu pozyskania kontaktu objęła 17 kampanii i 2 331 zgłoszeń.~The cost-per-lead analysis covered 17 campaigns and 2,331 enquiries.',
    link: 'Zobacz kampanie Re-Energy~See Re-Energy campaigns',
  },
  {
    title: 'Re-energy — CRM i proces~Re-energy — CRM & workflows',
    category: 'apps', path: '/realizacje/reenergy-crm', image: 'reenergy-crm-chapter', logo: 're-energy.png',
    business: 'Obsługa zapytań i pracy zespołu w powiązaniu z reklamami.~Enquiry handling and team workflows connected to advertising.',
    technology: 'B-CRM · Role i uprawnienia~B-CRM · Role-based access',
    engineering: 'Przypisanie kontaktu określa właściciela sprawy, a rola ogranicza dostęp.~Assignment sets the case owner and user roles limit access to the record.',
    link: 'Zobacz CRM Re-Energy~Explore Re-Energy’s CRM',
  },
  {
    title: 'Re-energy — strona firmowa~Re-energy — company website',
    category: 'web', path: '/realizacje/reenergy-strona', image: 'reenergy-website-live', logo: 're-energy.png',
    business: 'Prezentacja oferty OZE i kontakt z firmą.~Renewable energy services and a direct way to contact the business.',
    technology: 'Strona · Formularz~Website · Enquiry form',
    engineering: 'Publiczna witryna zbiera zapytania, a zespół obsługuje je w osobnym CRM.~The public site collects enquiries and the team manages them in a separate CRM.',
    link: 'Zobacz stronę Re-Energy~See the Re-Energy website',
  },
  {
    title: 'StarCars — filmy i social media~StarCars — video & social media',
    category: 'marketing', path: '/realizacje/starcars-filmy-social-media', logo: 'starcars.svg',
    editorial: 'Film. Montaż.\nSocial media.~Video. Editing.\nSocial media.',
    business: 'Nagrywanie, montaż rolek i komunikacja marki.~Filming, editing short videos and brand communication.',
    technology: 'Wideo · Montaż~Video · Editing',
    engineering: 'Krótkie montaże pokazują etapy importu i kierują widza do oferty na stronie.~Short edits show the import process and direct viewers to the website.',
    link: 'Zobacz filmy StarCars~See StarCars videos',
  },
  {
    title: 'Gentlemen — social media', category: 'marketing', path: '/realizacje/gentlemen-social-media',
    logo: 'gentlemen.webp', editorial: 'Treści. Kampanie.\nKomunikacja.~Content. Campaigns.\nCommunication.',
    business: 'Komunikacja salonu barberskiego w Warszawie.~Social media for a barbershop in Warsaw.',
    technology: 'Social media · Rezerwacje~Social media · Bookings',
    engineering: 'Materiały łączą zdjęcia efektów pracy z informacją o rezerwacji wizyty.~Posts pair examples of finished haircuts with booking information.',
    link: 'Zobacz social media Gentlemen~Explore Gentlemen’s social media',
  },
  {
    title: 'Motomizer — rozwój marki~Motomizer — brand development',
    category: 'marketing', path: '/realizacje/motomizer-marka', mark: 'MOTOMIZER',
    editorial: 'Produkt. Marka.\nKomunikacja.~Product. Brand.\nCommunication.',
    business: 'Kierunek marki i prezentacja własnego produktu w internecie.~Brand direction and online presentation of an original product.',
    technology: 'Warianty produktu~Product variants',
    engineering: 'Wizualizacje rozdzielają wybór koloru od pokazu światła, pary i dźwięku.~The visuals separate colour options from light, mist and sound demonstrations.',
    link: 'Zobacz markę Motomizer~Explore the Motomizer brand',
  },
  {
    title: 'B-Code — narzędzie AI~B-Code — AI tool', category: 'apps', path: '/realizacje/b-code',
    mark: 'B-CODE', editorial: 'B-Code / narzędzie AI~B-Code / AI tool',
    business: 'Autorska aplikacja łącząca modele AI o różnych rolach.~A custom app connecting AI models with different roles.',
    technology: 'Next.js · PostgreSQL · NVIDIA NIM',
    engineering: 'Po akceptacji planu agenci przygotowują zmiany, testują je w izolacji i otwierają pull request.~After plan approval, agents produce changes, test them in isolation and open a pull request.',
    link: 'Zobacz B-Code~Explore B-Code',
  },
]

export function projectURL(path: string, en: boolean) {
  if (en) {
    if (path.startsWith('/realizacje/')) path = path.replace('/realizacje/', '/en/projects/')
    else if (path.startsWith('/case-studies/')) path = '/en' + path
  }
  return path
}
