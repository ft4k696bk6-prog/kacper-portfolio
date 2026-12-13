import { classify } from '../classify.ts'
import type { Lead, Text } from './schema.ts'

export const T = (pl: string, en: string): Text => ({ pl, en })

// Fictional channels. Use the same offline extractor as the portfolio AI pipeline.
// More specific constraints (deadline, preferences) are parsed independently.
function lead(id: number, channel: string, name: string, text: Text, details: Text): Lead {
  const x = text.pl
  const full = x + ' ' + details.pl
  const data = classify(full, true)
  const model = data.facts.match(/\b(BMW) (X5)\b/)
  const budget = Number(data.facts.match(/([\d\s]+) PLN/)?.[1].replace(/\s/g, '')) || 0
  const deadline = Number(full.match(/(\d+) dni/)?.[1])
  const country = /Kanad/.test(full) ? 'Canada' : 'USA'
  const feature = /panoram/i.test(full)
    ? 'Panorama'
    : /hybryd/i.test(full)
      ? 'PHEV'
      : /kamer/i.test(full)
        ? '360°'
        : null
  const preference =
    feature === 'Panorama'
      ? T('Dach panoramiczny', 'Panoramic roof')
      : feature === 'PHEV'
        ? T('Hybryda plug-in', 'Plug-in hybrid')
        : feature === '360°'
          ? T('Kamera 360°', '360° camera')
          : T('Bogate wyposażenie', 'Well equipped')
  const tolerance = /lekk/i.test(full) ? 'minor' : /blach/i.test(full) ? 'body' : 'cosmetic'
  const damage =
    tolerance === 'minor'
      ? T('Lekkie uszkodzenia', 'Minor damage')
      : tolerance === 'body'
        ? T('Uszkodzenia blacharskie', 'Body damage')
        : T('Kosmetyka', 'Cosmetic damage')
  const notes = /przewidywal/i.test(full)
    ? T('Przewidywalne koszty', 'Predictable cost')
    : /termin|szybk/i.test(full)
      ? T('Liczy się termin', 'Time is important')
      : T('Niski przebieg', 'Low mileage')
  const missing: Text[] = []
  if (!/BMW X5/.test(x)) missing.push(T('Model', 'Model'))
  if (!/\d+ zł/.test(x)) missing.push(T('Budżet', 'Budget'))
  if (!/\d+ dni/.test(x)) missing.push(T('Termin', 'Deadline'))
  if (!/uszkodzenia|kosmetyk/i.test(x)) missing.push(T('Dopuszczalne szkody', 'Acceptable damage'))
  if (!/wyposaż|panoram|hybryd|kamer/i.test(x)) missing.push(T('Wyposażenie', 'Equipment'))
  const ask = (en: boolean) =>
    missing
      .map((m) => (en ? m.en : m.pl))
      .join(', ')
      .toLowerCase()
  const reply = missing.length
    ? T(
        'Dziękuję za kontakt. Czy możemy doprecyzować te kwestie? ' + ask(false) + '.',
        'Thanks for your enquiry. Could we confirm the following? ' + ask(true) + '.',
      )
    : T(
        'Dziękuję za szczegóły. Porównam auta i przedstawię kosztorys przed licytacją.',
        'Thank you for the details. I’ll compare vehicles and share an estimate before bidding.',
      )
  return {
    id,
    name,
    channel,
    text,
    make: model?.[1] ?? '',
    model: model?.[2] ?? '',
    budget,
    deadline,
    country,
    preference,
    feature,
    damage,
    tolerance,
    notes,
    missing,
    reply,
  }
}

export const leads: Lead[] = [
  lead(
    0,
    'WWW',
    'Adam K.',
    T(
      'Szukam BMW X5 z USA. Mam budżet 120 000 zł. Zależy mi na dobrym wyposażeniu i przewidywalnych kosztach.',
      'I’m looking for a BMW X5 from the US. My budget is PLN 120,000. Good equipment and predictable costs matter.',
    ),
    T('Lekkie uszkodzenia, do 55 dni.', 'Minor damage, up to 55 days.'),
  ),
  lead(
    1,
    'E-mail',
    'Lena P.',
    T(
      'BMW X5 z Kanady z panoramą. Budżet 138 000 zł, termin 60 dni. Akceptuję lekkie uszkodzenia.',
      'A BMW X5 from Canada with a panoramic roof. PLN 138,000, in 60 days. Minor damage is fine.',
    ),
    T('', ''),
  ),
  lead(
    2,
    'Facebook',
    'Borys T.',
    T(
      'Interesuje mnie SUV z USA. Tylko uszkodzenia blacharskie. Potrzebuję go szybko.',
      'Looking for an SUV from the US. Body damage only. I need it quickly.',
    ),
    T('BMW X5, kamera 360°, 110 000 zł, 42 dni.', 'BMW X5, 360° camera, PLN 110,000, 42 days.'),
  ),
  lead(
    3,
    'Instagram',
    'Julia S.',
    T(
      'BMW X5, hybryda z USA, do 145 000 zł. Niski przebieg, dopuszczam tylko kosmetykę.',
      'A low-mileage hybrid BMW X5 from the US. Up to PLN 145,000. Cosmetic issues only.',
    ),
    T('Do 65 dni.', 'Within 65 days.'),
  ),
  lead(
    4,
    'Telefon',
    'Jan R.',
    T(
      'Poproszę o BMW X5 z USA z kamerą 360°. Budżet 123 000 zł, 48 dni. Dopuszczam lekkie uszkodzenia.',
      'I want a BMW X5 from the US with a 360° camera. PLN 123,000, 48 days. Minor damage is fine.',
    ),
    T('', ''),
  ),
]
