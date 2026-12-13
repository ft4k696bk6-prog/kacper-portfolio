/** Public product examples and explicitly marked game concepts. No live pass URLs. */
export interface CardExample {
  id: string
  pl: string
  en: string
  description: string
  descriptionEn: string
  art: string
  logo: string
  /** Landscape mockup from the public product site. Empty for concept renderings. */
  example: string
  source: string
  /** True only where the complete artwork is from the Cardevo showcase. */
  verified: boolean
}

const product = 'https://cardevo.pl/'
const asset = '/cardevo/'
const artwork = (id: string) => ({
  art: asset + id + '-art.webp',
  logo: asset + id + '-logo.png',
  example: asset + id + '.webp',
  verified: true,
  source: product,
})
const concept = { art: '', logo: '', example: '', source: '', verified: false }

export const gallery: CardExample[] = [
  {
    id: 'stamps',
    pl: 'Pieczątki',
    en: 'Stamps',
    description: 'Coffee Club. Dziesiąta kawa gratis. Każda wizyta przybliża gościa do nagrody.',
    descriptionEn: 'Coffee Club. The tenth coffee is free. Each visit brings the guest closer to a reward.',
    source: product,
    art: asset + 'cafe.webp',
    logo: '',
    example: asset + 'stamps.webp',
    verified: true,
  },
  {
    id: 'points',
    pl: 'Punkty',
    en: 'Points',
    description: 'FitZone. Uczestnik ma 320 z 500 punktów potrzebnych do odebrania 20% zniżki na karnet.',
    descriptionEn: 'FitZone. A member has 320 of the 500 points needed for 20% off a gym pass.',
    ...artwork('points'),
  },
  {
    id: 'gift',
    pl: 'Karta podarunkowa',
    en: 'Gift card',
    description: 'MayWay. Osoba obdarowana korzysta z salda 300 zł do końca 2027 roku.',
    descriptionEn: 'MayWay. The recipient can spend the PLN 300 balance until the end of 2027.',
    ...artwork('gift'),
  },
  {
    id: 'membership',
    pl: 'Członkostwo',
    en: 'Membership',
    description: 'BarberLab. Obsługa identyfikuje członka klubu i sprawdza termin ważności jego karty.',
    descriptionEn: 'BarberLab. Staff identify a club member and check the card expiry date.',
    ...artwork('membership'),
  },
  {
    id: 'vip',
    pl: 'VIP',
    en: 'VIP',
    description:
      'BarberLab. Ta sama karta członkowska pokazuje też poziom VIP. Status może pomóc obsłudze rozpoznać uprawnienia gościa.',
    descriptionEn:
      'BarberLab. The membership card also displays a VIP tier. It can help staff identify eligible benefits.',
    ...artwork('membership'),
    source: product + 'vip-cards/',
  },
  {
    id: 'coupon',
    pl: 'Kupon',
    en: 'Coupon',
    description: 'Jalapeno. Gość pokazuje kod przy kasie, aby otrzymać 20% rabatu na całe menu.',
    descriptionEn: 'Jalapeno. A guest presents the code at checkout for 20% off the entire menu.',
    ...artwork('coupon'),
  },
  {
    id: 'voucher',
    pl: 'Voucher',
    en: 'Voucher',
    description:
      'Wzór z gry. Publiczny przykład Aura Spa w Cardevo obejmuje konkretną usługę, godzinny masaż relaksacyjny.',
    descriptionEn:
      'Game rendering. Cardevo’s public Aura Spa example covers a specific service, a one-hour relaxation massage.',
    ...concept,
    source: product + 'vouchers/',
    art: asset + 'voucher-art.webp',
  },
  {
    id: 'event',
    pl: 'Bilet',
    en: 'Ticket',
    description:
      'BeatMarket. Jeden bilet łączy datę festiwalu, rodzaj wejściówki i kod do okazania przy wejściu.',
    descriptionEn: 'BeatMarket. One ticket brings together the festival date, admission tier and entry code.',
    ...artwork('event'),
  },
  {
    id: 'pass',
    pl: 'Karnet',
    en: 'Multi-visit pass',
    description: 'Wellness Spa. Klient widzi postęp 5 z 10 zabiegów i termin ważności karnetu.',
    descriptionEn: 'Wellness Spa. The guest can see progress through ten sessions and when the pass expires.',
    ...artwork('pass'),
  },
  {
    id: 'business',
    pl: 'Wizytówka cyfrowa',
    en: 'Business card',
    description: 'Bernecki.dev. Wizytówka zawiera przykładowe dane kontaktowe i kod QR.',
    descriptionEn: 'Bernecki.dev. The business card displays sample contact details and a QR code.',
    ...artwork('business'),
  },
  {
    id: 'fan',
    pl: 'Karta kibica',
    en: 'Fan card',
    description:
      'Koncepcja gry. Kibic mógłby okazywać kartę klubu w sklepie stadionowym, żeby skorzystać ze zniżki.',
    descriptionEn: 'Game concept. A supporter could present a club card at the stadium shop for a discount.',
    ...concept,
  },
  {
    id: 'service',
    pl: 'Karta serwisowa',
    en: 'Service card',
    description: 'Koncepcja gry. Po przeglądzie warsztat mógłby zapisać na karcie termin następnej wizyty.',
    descriptionEn:
      'Game concept. A workshop could update the next appointment date on the card after a service.',
    ...concept,
  },
]

export const screens = {
  /** Vendor documentation examples, not screenshots of Cardevo passes. */
  apple: asset + 'apple.webp',
  appleSource: 'https://developer.apple.com/wallet/get-started/',
  google: asset + 'google.webp',
  googleSource: 'https://developers.google.com/wallet/retail/loyalty-cards/use-cases/pass-customization',
  googleLicense: 'https://creativecommons.org/licenses/by/4.0/',
  wallet: asset + 'wallet.webp',
  walletSource: 'https://bernecki.dev/case-studies/cardevo',
  admin: '',
  staff: asset + 'staff.webp',
  staffSource: 'https://apps.apple.com/pl/app/id6839142044',
  showcase: asset + 'case.webp',
  showcaseSource: product + 'realizacje/',
}
