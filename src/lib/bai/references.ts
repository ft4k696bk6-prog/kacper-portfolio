import { plain } from './intent'

// Public search terms are editorial. No free-form question, name, image URL,
// chat history or customer data ever travels to the media service.
export const topics = {
  bicycles: ['bicycle rental', 'Wypożyczalnie rowerów', 'Bike rentals', 'Bicycle-sharing_system'],
  bakery: ['artisan bakery bread', 'Piekarnie', 'Bakeries', 'Bakery'],
  beauty: ['hair salon interior', 'Salony fryzjerskie', 'Hair salons', 'Hair_salon'],
  florist: ['flower shop interior', 'Kwiaciarnie', 'Flower shops', 'Floristry'],
  coffee: ['coffee shop espresso', 'Kawiarnie', 'Coffee shops', 'Coffeehouse'],
  pizza: ['pizzeria oven pizza', 'Pizzerie', 'Pizzerias', 'Pizza'],
  restaurant: ['restaurant interior tables', 'Restauracje', 'Restaurants', 'Restaurant'],
  hotels: ['hotel lobby reception', 'Hotele', 'Hotels', 'Hotel'],
  cars: ['car dealership showroom', 'Salony samochodowe', 'Car showrooms', 'Car_dealership'],
  garage: ['automobile repair workshop', 'Warsztaty', 'Repair shops', 'Automobile_repair_shop'],
  health: ['dental office chair', 'Stomatologia', 'Dentistry', 'Dental_clinic'],
  medical: ['hospital reception desk', 'Recepcje medyczne', 'Healthcare reception', 'Clinic'],
  animals: ['veterinary clinic', 'Gabinety weterynaryjne', 'Veterinary clinics', 'Veterinary_medicine'],
  gym: ['fitness gym equipment', 'Kluby fitness', 'Fitness clubs', 'Health_club'],
  realty: ['modern apartment living room', 'Nieruchomości', 'Real estate', 'Living_room'],
  printing: ['3D printing printer', 'Druk 3D', '3D printing', '3D_printing'],
  video: ['professional video camera', 'Produkcja wideo', 'Video production', 'Cinematography'],
  photo: ['photography studio camera', 'Fotografia', 'Photography', 'Photographic_studio'],
  fashion: ['clothing store interior', 'Moda', 'Fashion', 'Clothing'],
  retail: ['retail shop interior', 'Handel', 'Retail', 'Retail'],
  payments: ['contactless payment terminal', 'Płatności', 'Payments', 'Contactless_payment'],
  loyalty: ['loyalty card', 'Programy lojalnościowe', 'Loyalty programmes', 'Loyalty_program'],
  warehouse: ['warehouse logistics shelves', 'Magazyny', 'Warehousing', 'Warehouse'],
  parcels: ['parcel delivery packages', 'Obsługa przesyłek', 'Parcel handling', 'Package_delivery'],
  factory: ['industrial robot assembly line', 'Produkcja', 'Manufacturing', 'Industrial_robot'],
  safety: ['surveillance camera', 'Monitoring', 'CCTV', 'Closed-circuit_television'],
  energy: ['solar panels rooftop', 'Fotowoltaika', 'Solar power', 'Rooftop_solar_power'],
  architecture: ['modern architecture building facade', 'Architektura', 'Architecture', 'Modern_architecture'],
  support: ['customer service headset', 'Obsługa klientów', 'Customer service', 'Call_centre'],
  office: ['business office meeting table', 'Praca w biurze', 'Office work', 'Office'],
  travel: ['travel agency airport', 'Turystyka', 'Travel', 'Airport'],
  furniture: ['furniture shop interior', 'Meble', 'Furniture', 'Furniture'],
  plants: ['plant nursery greenhouse', 'Ogrodnictwo', 'Horticulture', 'Plant_nursery'],
  education: ['classroom education', 'Edukacja', 'Education', 'Classroom'],
  weddings: ['wedding reception tables', 'Wesela', 'Weddings', 'Wedding_reception'],
  books: ['bookstore interior', 'Księgarnie', 'Bookshops', 'Bookshop'],
  jewelry: ['jewellery shop window', 'Jubilerstwo', 'Jewellery', 'Jewellery'],
  construction: ['building construction site crane', 'Budownictwo', 'Construction', 'Construction'],
  shoes: ['shoe shop window', 'Obuwie', 'Footwear', 'Shoe'],
  music: ['music recording studio', 'Studia nagrań', 'Recording studios', 'Recording_studio'],
  social: ['social media smartphone', 'Media społecznościowe', 'Social media', 'Social_media'],
  web: ['online shopping laptop', 'Sklepy internetowe', 'Online shops', 'Online_shopping'],
  deliveries: ['food delivery bicycle', 'Dostawy jedzenia', 'Food delivery', 'Food_delivery'],
  boats: ['kayaks on lake', 'Wypożyczalnie kajaków', 'Kayak rentals', 'Kayaking'],
  camps: ['campground tents', 'Kempingi', 'Campsites', 'Camping'],
  wash: ['vehicle car wash', 'Myjnie samochodowe', 'Car washes', 'Car_wash'],
  events: ['music stage concert', 'Koncerty i wydarzenia', 'Concerts and events', 'Concert'],
  design: ['graphic design studio', 'Projektowanie graficzne', 'Graphic design', 'Graphic_design'],
  drinks: ['cocktail bar counter', 'Bary', 'Bars', 'Bar_(establishment)'],
  sports: ['tennis court tennis rackets', 'Korty tenisowe', 'Tennis courts', 'Tennis_court'],
  logistics: ['truck transport highway', 'Transport drogowy', 'Road haulage', 'Truck'],
  electronics: ['consumer electronics store', 'Elektronika', 'Electronics', 'Consumer_electronics'],
} as const
export type Topic = keyof typeof topics
export function isTopic(key: unknown): key is Topic {
  return typeof key === 'string' && Object.hasOwn(topics, key)
}
export type Reference = { image: string; url: string; creator: string; title: string; licence: string; terms: string }

const match: [Topic, RegExp][] = [
  ['deliveries', /dostaw\w* (?:jedzenia|posilk|pizz)|jedzeni\w* (?:na dowoz|z dostawa)|food deliver|delivery app|takeaway/],
  ['boats', /kajak|splyw|kayak|canoe|🛶/], ['camps', /namiot|kemping|camping|campsite|campground|🏕/],
  ['wash', /myjni|car wash|auto detail|detailing/], ['drinks', /koktajl|cocktail|drink bar|\bbar(?:ze|em|y|ow)?\b(?! chart)|🍸/],
  ['events', /koncert|festiwal|festival|concert|event venue|bilet\w* na wydarzen|🎟/],
  ['sports', /tenis|tennis|padel|🎾/],
  ['bicycles', /rower|bicycle|bike|🚲/], ['bakery', /piekar|cukiern|torty|pieczyw|bakery|bakeries|bread|🎂|🥐/],
  ['beauty', /fryzjer|kosmet|paznok|barber|beauty|hair salon|hairdress|✂|💅/],
  ['florist', /kwiaciar|kwiat|florist|flower|bukiet|🌷|💐/], ['coffee', /kawiar|kawa\b|kawy\b|caf[eé]|coffee|☕/],
  ['pizza', /pizz|🍕/], ['restaurant', /restaur|gastronom|knajp|bistro|burger|dining|🍔|🍽/],
  ['hotels', /hotel|pensjonat|🏨/], ['garage', /warsztat|napraw.*aut|car repair|garage|mechanik/],
  ['furniture', /mebl|furniture|🛋/],
  ['logistics', /\bflot[yae]\b|vehicle fleet|freight|truck driver/],
  ['cars', /\baut(o|a|ami)?\b|samoch|salon aut|dealership|cars?\b|🚘|🚗/],
  ['health', /\bdent(?:al|ist|yst)|stomatol|🦷/], ['animals', /weteryn|veterinar|🐾/], ['medical', /medycz|gabinet|klinik|lekar|clinic|health|🏥/],
  ['gym', /silown|trener|fitness|gym\b|🏋/], ['realty', /nieruchom|mieszkan|real estate|apartment|property|🏡/],
  ['printing', /3d|drukark|drukarn|printer|printing|🖨/], ['video', /film|wideo|video|nagranie|\breels?\b|🎥/],
  ['shoes', /obuw|buty\b|butami|shoe|sneaker|👟/], ['jewelry', /bizuter|jubiler|jewel|💎/],
  ['weddings', /wesel|slub|wedding/], ['music', /muzyk|music|nagraniow|🎸/],
  ['books', /ksiazk|ksiegar|bookshop|bookstore|📚/], ['plants', /ogrod|roslin|garden|nursery|🌱/],
  ['fashion', /odzie[zż]|modow|fashion|\bdress|clothing|👗/],
  ['electronics', /elektronik|electronics|komputer|laptop|computer|smartfon|smartphone|💻/],
  ['factory', /produk[cj]|fabryk|factory|manufactur|🏭/], ['energy', /fotovolt|fotowolt|paneli slonecz|solar/],
  ['architecture', /architekt|architect/], ['construction', /\bbudow(?:lan|nict|a domu|ie domu)|construction|🏗/],
  ['education', /szkol[aye]|edukac|school|educat|🎓/], ['travel', /biur[oae] podroz|travel|tourism|turyst/],
  ['safety', /monitoring|cctv|kamer[ay]|surveillance/], ['photo', /fotograf|photograph(?:er|y)|studio foto/],
  ['logistics', /transport|spedycj|ciezarow|przewoz|trucking|haulage|🚛/],
  ['warehouse', /magazyn|warehouse/], ['parcels', /pacz|przesyl|kurier|parcel|courier|📦/],
  ['loyalty', /lojaln|loyalty|wallet|cardevo/], ['payments', /platnos|payment/],
  ['social', /instagram|\b(?:ig|fb|insta)\b|facebook|messenger|tiktok|whatsapp|social media|spolecznosciow/],
  ['web', /sklep\w* (?:internet|online)|e-?commerce|online shop|webshop|online store|woocommerce|shopify/],
  ['design', /grafik(?:i|e|a|\b)|ilustrac|graphic design|illustration|identyfikacj\w* wizual|branding|logotyp|\blogo\b/],
  ['retail', /sklep|\bshops?\b|retail|\bstores?\b|🛒/], ['support', /obslug|customer|wiadom|message|inbox/],
  ['office', /biznes|business|biur|umow|contract|sprzedaz|sales|office/],
]

export function researchRequest(text: string) {
  return /research|inspir|szuk|znajdz|znale[zs]|jak wyglada|zdjec|fotk|poka[zż] (?:mi )?(?:przyklad|wzor|obraz)|wyswietl obraz|przeglad rynku|porownaj|search|look (?:up|for)|show (?:me )?(?:example|image|photo|picture)|photos|pictures|references|find |compare/.test(plain(text))
}

export function topicFor(text: string, symbol = '') {
  const clean = plain(text)
  return match.find(([, re]) => re.test(clean))?.[0] ?? match.find(([, re]) => re.test(symbol))?.[0]
}
