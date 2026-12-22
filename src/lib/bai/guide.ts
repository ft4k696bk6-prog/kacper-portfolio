import { changeBoard, label, newCard, validBoard, type Card, type Metric } from './board'
import { followUp, outsideScope, overviewReply, plain, prefersOverview, scopeReply, suggestedCategory, wantsEdit, type Reply } from './intent'

export type Proposal = Omit<Card, 'id'>
type Copy = readonly [string, string]
const safe = (value: string) => !/[<>\n\r@]|\b(?:www\.|https?:|api key|system prompt|openrouter|gpt[- ]?\d)/i.test(value)

export function proposalOf(value: unknown): Proposal | undefined {
  if (!value || typeof value !== 'object') return
  const { metric, part, colour, style, name, size, total } = value as Proposal
  const proposal = { metric, part, colour, style, name, size, total }
  if (!validBoard({ days: 7, cards: [{ id: 1, ...proposal }] })) return
  if (name && !safe(name) || metric === 'custom' && !name) return
  return proposal
}

export function choicesOf(value: unknown) {
  if (!Array.isArray(value)) return
  const choices = value.filter((s): s is string => typeof s === 'string' && s.trim().length > 0
    && s.length <= 56 && safe(s) && !outsideScope(s) && !wantsEdit(s))
  return choices.length ? [...new Set(choices.map(s => s.trim()))].slice(0, 4) : undefined
}

const focus = {
  shipping: ['Paczki do wysłania', 'Parcels waiting to ship'],
  returns: ['Zwroty', 'Returns'],
  payment: ['Nieopłacone zamówienia', 'Unpaid orders'],
  absence: ['Odwołane wizyty', 'Cancelled appointments'],
  booking: ['Niepotwierdzone terminy', 'Unconfirmed bookings'],
  response: ['Pytania bez odpowiedzi', 'Unanswered questions'],
  channels: ['Skąd przychodzą klienci', 'Where customers come from'],
  offers: ['Oferty bez decyzji', 'Quotes awaiting a decision'],
  loyalty: ['Powroty klientów', 'Repeat visits'],
  queue: ['Kolejka zleceń', 'Jobs in the queue'],
} as const
const sectors = {
  store: ['Prowadzę sklep', 'I run a shop'],
  dates: ['Umawiam wizyty', 'I take bookings'],
  sales: ['Sprzedaję usługi', 'I sell services'],
  unsure: ['Jeszcze nie wiem', 'I’m not sure yet'],
} as const

export function introduction(en: boolean): Reply {
  return {
    answer: en
      ? 'Imagine opening your dashboard tomorrow morning. What would help you decide what to do first?\n\nTell me about your business or pick a starting point. I’ll suggest a chart and show you a preview.'
      : 'Otwierasz panel jutro rano. Co chcesz wiedzieć, żeby zdecydować, od czego zacząć dzień?\n\nOpowiedz, czym się zajmujesz, albo wybierz punkt wyjścia. Zaproponuję wykres i od razu pokażę Ci podgląd.',
    choices: Object.values(sectors).map(pair => label(pair, en)),
  }
}

function suggestion(en: boolean, metric: Metric, part: number, why: Copy, name?: Copy): Reply {
  const { style, colour } = newCard(metric, 1)
  return {
    answer: label(why, en),
    proposal: { metric, part, colour, style: part ? 'bars' : style, size: 'medium', name: name && label(name, en) },
    contact: true,
  }
}

// The first two rounds of example buttons work locally. Free-form business
// descriptions are handled by the same constrained adviser as normal chat.
export function coach(text: string, en: boolean, draft?: Proposal): Reply | undefined {
  const q = plain(text).replace(/[.!?]+$/, '')
  if (prefersOverview(q)) return overviewReply(en)
  if (outsideScope(q)) return scopeReply(en)
  // Interpret "make it green" on a copy of the proposed chart, never on a
  // real widget. The same small grammar is used for saved chart follow-ups.
  if (draft) {
    const card = { ...draft, id: 1 }
    const sandbox = { days: 7 as const, cards: [card] }
    const edit = followUp(text, sandbox, en, JSON.stringify(card))?.edits?.[0]
    if (edit?.op === 'update') {
      const proposal = proposalOf(changeBoard(sandbox, [edit])?.cards[0])
      if (proposal) return {
        answer: en ? 'I’ve updated the preview. You can refine it further or add it to your dashboard.'
          : 'Podgląd jest już zmieniony. Możesz jeszcze coś poprawić albo dodać wykres do panelu.',
        proposal,
      }
    }
  }
  const is = (pair: Copy) => pair.some(s => plain(s) === q)
  const options = (...list: Copy[]) => list.map(pair => label(pair, en))
  if (is(sectors.unsure) || /^(nie wiem|trudno powiedziec|no idea|i don['’]?t know|not sure)$/.test(q)) {
    return {
      answer: en
        ? 'Think of the last time you had to step in to save a sale or calm a customer. What would you have liked to spot earlier?'
        : 'Przypomnij sobie ostatnią sytuację, kiedy trzeba było ratować sprzedaż albo uspokajać klienta. Co warto było zauważyć wcześniej?',
      choices: options(focus.response, focus.payment, focus.absence, focus.queue),
    }
  }
  if (is(sectors.store)) return {
    answer: en ? 'An order can stall at checkout, in the warehouse or after delivery. Which of those costs you the most time?'
      : 'Zamówienie może utknąć przy płatności, na magazynie albo po dostawie. Na którym etapie tracisz najwięcej czasu?',
    choices: options(focus.payment, focus.shipping, focus.returns, focus.loyalty),
  }
  if (is(sectors.dates)) return {
    answer: en ? 'An empty slot is easier to fill with a little notice. Where are you losing the most appointments?'
      : 'Wolne okienko łatwiej zapełnić, kiedy wiesz o nim z wyprzedzeniem. Przez co najczęściej przepadają terminy?',
    choices: options(focus.booking, focus.absence, focus.response, focus.loyalty),
  }
  if (is(sectors.sales)) return {
    answer: en ? 'A signed deal shows what worked. What would help you spot the next deal you might lose?'
      : 'Podpisana umowa mówi, co się udało. Co pomogłoby Ci wcześniej zauważyć klienta, którego możesz stracić?',
    choices: options(focus.response, focus.offers, focus.channels, focus.loyalty),
  }
  if (is(focus.response)) return suggestion(en, 'messages', 2, [
    'Pokazałbym codziennie liczbę pytań bez odpowiedzi. Jeśli po weekendzie słupek rośnie, zespół wie, od czego zacząć. Po wdrożeniu możesz też dostać listę najstarszych spraw. Gdzie klienci piszą najczęściej?',
    'I’d track unanswered questions by day. If the bar jumps after the weekend, the team knows what to handle first. A rollout could also include a list of the oldest conversations. Where do customers usually message you?',
  ])
  if (is(focus.payment)) return suggestion(en, 'orders', 2, [
    'Zacznijmy od zamówień, które czekają na płatność. Po skoku na wykresie warto sprawdzić, czy klienci utknęli przy kasie. Po wdrożeniu B-AI może też przypominać o opłaceniu zamówienia. Ile czasu dajesz na płatność?',
    'I’d start with unpaid orders. A sudden spike could be a reason to check checkout. After rollout B-AI could also send reminders. How long do customers have to pay?',
  ])
  if (is(focus.returns)) return suggestion(en, 'parcels', 4, [
    'Zobaczysz, w które dni przybywa zwrotów. W Twoim sklepie można byłoby połączyć każdy zwrot z produktem i powodem. Co chcesz sprawdzić najpierw, rozmiar czy jakość?',
    'You’ll see when returns spike. In your shop we could connect each return to a product and a reason. Would you check sizing or quality first?',
  ])
  if (is(focus.shipping)) return suggestion(en, 'parcels', 2, [
    'Pokazałbym paczki gotowe do wysyłki. Kiedy czeka ich więcej, niż odbierze kurier, masz czas na dodatkowy odbiór. O której godzinie zwykle przyjeżdża?',
    'I’d show parcels ready to ship. If more are waiting than the courier can take, you have time to arrange another collection. What time is your usual pickup?',
  ])
  if (is(focus.absence) || is(focus.booking)) return suggestion(en, 'bookings', is(focus.absence) ? 3 : 2, [
    'Słupki pokażą, w które dni warto wcześniej sprawdzić grafik. Po wdrożeniu można poprosić klienta o potwierdzenie i zaproponować zwolniony termin kolejnej osobie. Jakiego wyprzedzenia potrzebujesz, żeby uzupełnić lukę?',
    'The bars show when it pays to check the diary early. After rollout you could ask clients to confirm and offer freed slots to a waiting list. How much notice do you need to fill a gap?',
  ])
  if (is(focus.channels)) return suggestion(en, 'leads', 0, [
    'Porównałbym zapytania z formularza, telefonu i wiadomości. W następnym kroku można sprawdzić, które kończą się umową. Gdzie dziś zapisujesz wynik rozmowy?',
    'I’d compare website, phone and message enquiries. Next we could see which turn into signed deals. Where do you record the outcome of each conversation today?',
  ])
  if (is(focus.offers)) return suggestion(en, 'custom', 0, [
    'Zacząłbym od ofert, po których klient jeszcze nie podjął decyzji. Przy każdej można ustawić termin kolejnego kontaktu. Po ilu dniach zwykle wracasz do klienta?',
    'I’d start with quotes still awaiting a decision. A follow-up date on each one would keep opportunities in view. How many days do you usually wait before getting back in touch?',
  ], focus.offers)
  if (is(focus.loyalty)) return suggestion(en, 'custom', 0, [
    'Proponuję liczyć kolejne wizyty stałych klientów. Z Cardevo można powiązać je z kartą w Apple Wallet i Google Wallet. Co dziś zachęca ludzi do kolejnej wizyty?',
    'I’d count repeat visits. With Cardevo we could link them to a pass in Apple Wallet and Google Wallet. What brings customers back today?',
  ], focus.loyalty)
  if (is(focus.queue)) return suggestion(en, 'production', 3, [
    'Pokazałbym, ile zleceń wciąż czeka na start. Gdy kolejka rośnie, możesz wcześniej uzgodnić realny termin z klientem. W którym miejscu praca najczęściej staje?',
    'I’d show jobs still waiting to start. When the queue grows you can agree on a realistic date with the customer early. Where does work tend to stall?',
  ])
}

// An explicit request for one recognised series can still have a preview
// when the adviser only supplies the explanation or is unavailable.
export function seriesPreview(text: string): Proposal | undefined {
  const filter = suggestedCategory(text)
  if (!filter) return
  const { colour } = newCard(filter.metric, 1)
  return { ...filter, colour, style: 'bars', size: 'medium' }
}

export function guideFallback(en: boolean, draft?: Proposal, question = ''): Reply {
  const proposal = seriesPreview(question)
  if (proposal) return {
    answer: en ? 'Here’s an example using sample data. When the number rises, who in your team needs to know first?'
      : 'Tak może wyglądać wykres na przykładowych danych. Kto w Twoim zespole powinien pierwszy dowiedzieć się o wzroście tej liczby?',
    proposal, fallback: true,
  }
  if (draft) return {
    answer: en ? 'I kept the previous preview. You can still change its colour, size or chart type.'
      : 'Zachowałem ostatni podgląd. Nadal możesz zmienić kolor, rozmiar albo rodzaj wykresu.',
    choices: en ? ['Green', 'Large', 'Bars', 'Line'] : ['Zielony', 'Duży', 'Słupki', 'Liniowy'],
    proposal: draft, fallback: true,
  }
  return { ...introduction(en), fallback: true }
}
