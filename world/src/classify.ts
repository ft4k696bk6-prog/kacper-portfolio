// A deliberately small ruleset. No model, network, or persisted conversation.
const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ł/g, 'l')

function money(text: string) {
  const match =
    /(?:\b(budzet\w*|budget|do|za|spend|up to)\b[\s:=-]*(?:(?:is|to|of)\s+)?)?(pln|usd|eur|€|\$)?\s*(\d{1,3}(?:[\s.,]\d{3})+|\d+(?:[.,]\d+)?)\s*(tys\w*\.?|k\b|thousand)?\s*(pln|zl\w*|usd|eur|€|\$)?/gi
  for (const [, hint, prefix, digits, thousands, suffix] of text.matchAll(match)) {
    const currency = suffix || prefix
    if (!hint && !thousands && !currency) continue
    const amount =
      Number(digits.replace(/[\s.,](?=\d{3}(?:\D|$))/g, '').replace(',', '.')) * (thousands ? 1000 : 1)
    if (!Number.isFinite(amount) || amount <= 0 || !Number.isSafeInteger(Math.round(amount))) continue
    const unit =
      currency === '€' || currency === 'eur' ? 'EUR' : currency === '$' || currency === 'usd' ? 'USD' : 'PLN'
    return Math.round(amount).toLocaleString('pl-PL') + ' ' + unit
  }
  return ''
}

export function classify(source: string, pl: boolean) {
  const t = (en: string, pol: string) => (pl ? pol : en)
  const txt = normalize(source.trim())
  const budget = money(txt)
  const model = txt.match(
    /\b(bmw|audi|tesla|volvo|ford|toyota|dodge|mercedes(?:-benz)?|honda|nissan|porsche|mazda|jeep|lexus|kia|hyundai)(?:\s+((?:model\s)?[a-z\d-]{1,14}))?\b/i,
  )
  const vehicle = model
    ? (
        model[1] +
        (model[2] && !/^(?:z|do|za|od|w|ze|i|from|for|and|in|to|budget|budzet)$/.test(model[2])
          ? ' ' + model[2]
          : '')
      ).toUpperCase()
    : ''
  const origin = /\b(usa|from (?:the )?us|ameryk\w*|united states)\b/.test(txt)
    ? 'USA'
    : /\b(canada|kanad\w*)\b/.test(txt)
      ? t('Canada', 'Kanada')
      : ''
  const kw = txt.match(/\b\d+(?:[,.]\d+)?\s*kwp?\b/)?.[0]
  const email = txt.match(/[\w.+-]+@[\w.-]+\.\w+/)?.[0]
  const wallet = /wallet|loyal|lojal|pieczat|cardevo|stamp|kupon|coupon/.test(txt)
  const solar = /solar|fotowolt|panele|magazyn energ|energy storage|\bpv\b|re-energy|\d\s*kw/.test(txt)
  const car = Boolean(
    vehicle ||
    /samoch|sprowadz|\b(aut|auto|auta|autem|car|cars|vehicle|auction|aukcj\w*)\b|starcars/.test(txt),
  )
  const web = /crm|automat|chatbot|website|stron|e-?commerce|\b(ai|api|sklep)\b/.test(txt)
  const support = /blad|awari|nie dziala|error|support|broken|isn't working|problem|pomoc|reklamac/.test(txt)
  const brand = wallet ? 'Cardevo' : solar ? 'Re-Energy' : car ? 'StarCars' : 'Bernecki.dev'
  const intent = support
    ? t('Technical support', 'Pomoc techniczna')
    : wallet
      ? t('Digital passes', 'Karty cyfrowe')
      : solar
        ? t('Energy system', 'Instalacja energetyczna')
        : car
          ? t('Vehicle import', 'Import samochodu')
          : web
            ? t('Software project', 'Projekt IT')
            : t('General inquiry', 'Zapytanie ogólne')
  const facts = [vehicle, car ? origin : '', kw?.toUpperCase(), budget, email].filter(Boolean).join(' · ')
  const segment = support
    ? t('Existing user · verify', 'Użytkownik · do weryfikacji')
    : !(car || wallet || solar || web)
      ? t('Needs review', 'Do weryfikacji')
      : budget
        ? t('Prospect with budget', 'Potencjalny klient z budżetem')
        : t('Needs discovery', 'Do kwalifikacji')
  const task = support
    ? t('Request diagnostic details', 'Zbierz informacje o błędzie')
    : wallet
      ? t('Scope the pass program', 'Ustal rodzaj programu')
      : solar
        ? t('Collect usage history', 'Zbierz historię zużycia')
        : car
          ? t('Check auction listings', 'Sprawdź oferty aukcyjne')
          : web
            ? t('Schedule a scoping call', 'Ustal termin konsultacji')
            : t('Clarify the request', 'Doprecyzuj zapytanie')
  const reply = support
    ? t('Could you describe the steps leading to the issue?', 'Czy możesz opisać, co poprzedziło problem?')
    : wallet
      ? t(
          'What should customers receive after their last stamp?',
          'Co klient ma otrzymać po zebraniu pieczątek?',
        )
      : solar
        ? t(
            'Could you share your annual energy usage in kWh?',
            'Czy możesz podać roczne zużycie energii w kWh?',
          )
        : car
          ? t(
              `We can check import options${vehicle ? ' for ' + vehicle : ''}${origin ? ' from ' + origin : ''}${budget ? ' within ' + budget : ''}. Which model year would you prefer?`,
              `Możemy sprawdzić opcje importu${vehicle ? ' ' + vehicle : ''}${origin ? ' z ' + (origin === 'Kanada' ? 'Kanady' : origin) : ''}${budget ? ' do ' + budget : ''}. Jaki rocznik Cię interesuje?`,
            )
          : web
            ? t(
                'Which process would you like to improve first?',
                'Który proces chcesz usprawnić w pierwszej kolejności?',
              )
            : t('Could you tell us more about what you need?', 'Opowiesz nam więcej o swoich potrzebach?')
  const ref = [...txt].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9000, 0) + 1000
  return {
    intent,
    facts: facts || t('No fields detected', 'Brak rozpoznanych danych'),
    segment,
    brand,
    task,
    reply,
    ref,
  }
}
