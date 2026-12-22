import type { Proposal } from './guide'
import type { Topic } from './references'
import { layoutRequest } from './layouts'
import { changeBoard, isCurrency, maxCards, titleOf, type Board, type Colour, type Days, type Edit, type Metric, type Size, type Style } from './board'
import { chartData, format } from './data'

export const questionLimit = 900
export type Turn = { role: 'user' | 'assistant'; content: string }
export type Reply = {
  answer: string
  symbol?: string
  choices?: string[]
  proposal?: Proposal
  reference?: Topic
  articlePhoto?: number
  illustration?: Topic
  edits?: Edit[]
  contact?: boolean
  showBoard?: boolean
  reveal?: boolean
  undo?: boolean
  fallback?: boolean
}

export function plain(text: string) {
  return text.toLowerCase().replaceAll('ł', 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ').trim()
}

const subjects: [Metric, RegExp, RegExp[]][] = [
  ['margin', /marz|margin|net profit/, [/k-?01/, /k-?02/]],
  ['claims', /reklamac(?:j|yjn)|complaint|\bclaims?\b|\brma\b/, [/zamkn|closed/, /serwisi|repair/, /decyzj|review/]],
  ['outstanding', /naleznosc|zalegle wplat|receivables?|unpaid balances?/, [/do tygodnia|first week/, /do miesiaca|first month/, /ponad miesiac|over a month/]],
  ['invoices', /faktur|invoices?/, [/zgodn|matched/, /sprawdzen|review/, /brak danych|incomplete/]],
  ['surcharges', /doplat|surcharges?/, [/gabaryt|dimension/, /paliw|fuel/, /inne|other/]],
  ['stock', /ruch towar|stock movement|ruch magazyn/, [/przyjec|inbound/, /wydan|outbound/, /korek|adjust/]],
  ['supply', /dostaw|deliveries/, [/na czas|on time/, /opozn|delay/, /brak daty|date missing/]],
  ['interviews', /rozmow\w* rekrutacyj|interviews?/, [/odbyt|held/, /ustalon|scheduled/, /przelozon|rescheduled/]],
  ['jobs', /zgloszen\w* do pracy|kandydat|aplikacj\w* o prace|job applications?/, [/nowe|new/, /ocen|review/, /zamkni|closed/]],
  ['spend', /koszt\w* reklam(?!ac(?:j|yjn))|ad spend/, [/k-?01/, /k-?02/]],
  ['returns', /zwrot\w* towar|returned items|powod\w* zwrot/, [/rozmiar|size/, /uszkodz|damag/, /inne|other/]],
  ['messages', /wiadom|korespondenc|skrzynk|mail|message|inbox|odpowiedz|\bodpisan|unanswered|answered|replie/, [/\bz odpowiedz|\bodpisan|\banswered|\breplied/, /bez odpowiedz|nieodpis|nieodpowiedz|unanswered|unreplied|no repl/]],
  ['parcels', /paczk|pacze|przesyl|wysyl|wyslan|zwrot|pakowa|parcel|package|shipping|shipmen|return|to pack|to ship|shipped/, [/\bwyslan|shipped/, /do wyslan|to ship/, /spakowa|zapakowa|to pack/, /zwrot|return/]],
  ['contracts', /\bumow(?:[aey]|ami|om|ach)?\b|kontrakt|contract/, [/nowe|new/, /przedlu|renew/]],
  ['revenue', /przych|obrot|sprzedaz|revenue|sales/, [/online|internet/, /na miejscu|in store/]],
  ['wallet', /\bkart(?:[aye]|ami|om|ach)?\b|lojalno|wallet|cardevo|passes|cards/, [/apple/, /google/]],
  ['bookings', /rezerwac|termin|wizyt|bookings?|appointments?|reservations?/, [
    /\bpotwierdzon|\bconfirmed/,
    /oczekuj|niepotwierdz|(?:bez|do|na|brak|wymaga\w*) potwierdzen|pending|unconfirmed|awaiting confirmation|to be confirmed|waiting for confirmation/,
    /anulow|odwolan|cancel/,
  ]],
  ['orders', /zamowien|platnos|orders?|payments?/, [
    /\boplacon|\bpaid/, /do oplac|nieoplacon|bez platnosc|na platnosc|awaiting payment|unpaid|pending payment/, /anulow|cancel/,
  ]],
  ['leads', /zapytan|lead|enquir|inquir/, [/formularz|website/, /wiadom|message/, /telefon|phone/]],
  ['production', /produkcyj|produkcj|production|manufactur/, [/gotow|completed/, /w toku|in progress/, /kolej|queued/]],
  ['social', /instagram|facebook|whatsapp|social media/, [/instagram/, /facebook/, /whatsapp/]],
]
const styleTerms: [Style, RegExp][] = [
  ['sankey', /sankey|przeplyw|\bflow (chart|diagram)/],
  ['hours', /map\w* (?:godzin|obciazen|ruchu)|godzinow|godzin(?:y|ach) szczytu|heat.?map (?:by |of )?hour|hourly|peak hours/],
  ['heatmap', /map\w* (ciepl|aktywnosc)|heat[ -]?map/],
  ['radar', /radar|pajeczyn|spider (web|chart)/],
  ['radial', /radial|promienist|polkole/],
  ['pie', /sektorow|tortow/],
  ['duo', /slup\w* (z lini|i lini)|bars? (with|and) (a )?line|\bcombo\b|mieszan|laczony/],
  ['stacked', /skumulowan|slup\w+ (z podzial|warstwow)|stacked (?:bars?|columns?)/],
  ['layers', /warstw|stacked area|area layers|layered/],
  ['compare', /porownawcz|porownaj okres|poprzedni\w* okres|comparative|compare periods|previous period/],
  ['bars', /slup|kolumn|\bbars?\b|column/],
  ['area', /obszar|powierzchn|\barea\b/],
  ['ring', /pierscien|kolow|donut|doughnut|\bring|pie chart|okrag/],
  ['line', /lini|\bline\b/],
]
const colourTerms: [Colour, RegExp][] = [
  ['violet', /fiolet|purpur|violet|purple|lila/],
  ['blue', /niebiesk|blekit|blue/],
  ['mint', /zielon|mietow|green|mint/],
  ['rose', /rozow|czerwon|pink|rose|\bred\b/],
  ['amber', /zol(t|c)|bursztyn|pomarancz|zloty|amber|gold|orange|yellow/],
  ['cyan', /turkus|cyjan|teal|cyan/],
]
const sizeTerms: [Size, RegExp][] = [
  ['small', /\b(mal[yąae]|mniejsz[yae]|pomniejsz|zmniejsz|small(?:er)?|compact|shrink)\b/],
  ['medium', /\b(sredni[ae]?|medium|pol szerokosci|half.width)\b/],
  ['large', /\b(duz[yae]|wieksz[yae]|powieksz|pelna szerokosc|cala szerokosc|full.width|large[r]?|bigger|enlarge|expand)\b/],
  ['auto', /\b(auto|automatyczn[yae]|automatic)\b/],
]
const chartNoun = /wykres|panel|pulpit|dashboard|widzet|widget|chart|graph|kafelek|kafelk|diagram/
const imperative = /\b(zmien|pomniejsz|powieksz|zmniejsz|shrink|resize|enlarge|expand|zrob|ustaw|dodaj|ukryj|usun|pokaz|zastap|zamien|przenies|przesun|wstaw|stworz|dopasuj|uloz|przywroc|wyzeruj|przelacz|narysuj|przestaw|zmienic|zmienil|wyswietl|podmien|change|set|add|hide|remove|show|replace|move|make|use|switch|create|reset|customi[sz]e|adjust|build|turn|put|display|plot)\b/
const noEdit = /\b(nie (zmieniaj|ruszaj|edytuj|dodawaj|usuwaj|chce|pokazuj|przestawiaj|ustawiaj|rob)|bez zmian\w*|do not|don['’]t|never|without changing|jak (zmienic|ustawic|moge|dodac|zrobic|usunac)|how (can|to|do i|would)|czy (da sie|mozna|potrafisz|moge)|is it possible|what if|if i|can i|could i|co jesli|jesli|gdyby\w*)\b/

const advice = /\b(zaproponuj|doradz|podpowiedz|pokaz (mi )?przyklad|jaki (wykres|widzet)|suggest|recommend|show (me )?(an? )?example|which chart)\b/

// A mixed chart and stacked bars each include simpler chart nouns.
function requestedStyles(q:string) {
  const found=styleTerms.filter(([,test])=>test.test(q)).map(([style])=>style)
  if(found.includes('hours'))return found.filter(s=>s!=='heatmap')
  if(found.includes('duo'))return found.filter(s=>s!=='bars'&&s!=='line')
  if(found.includes('stacked'))return found.filter(s=>s!=='bars'&&s!=='layers')
  if(found.includes('layers'))return found.filter(s=>s!=='area')
  return found
}
export function wantsEdit(question: string) {
  const q = plain(question)
  if (noEdit.test(q) || advice.test(q)) return false
  return (imperative.test(q) || /\b(poprosze|prosze|please|chce|i want|cofnij|undo|daj|zamienic|dodac|usunac|ustawic|pokoloruj|przemaluj|rename|reorder|unhide)\b/.test(q))
    && (chartNoun.test(q) || sizeTerms.some(([, re]) => re.test(q)) || styleTerms.some(([, re]) => re.test(q))
      || colourTerms.some(([, re]) => re.test(q)) || /\b(7|14|30)\s*(dni|days)\b/.test(q)
      || (/\b(dodaj|przesun|przenies|add|move|rename)\b/.test(q) && subjects.some(([, re]) => re.test(q))))
}

// Treat a full metric name as one subject before considering individual words.
// Keep other, unrelated words so requests comparing two metrics stay ambiguous.
const namedSubjects: [Metric, RegExp][] = [
  ['margin', /\b(?:marz\w* po zwrot\w*|margin after returns?)\b/g],
  ['returns', /\b(?:zwrot\w* towar\w*|returned items?|powod\w* zwrot\w*)\b/g],
  ['surcharges', /\b(?:doplat\w* (?:do|za) (?:pacz\w*|przesyl\w*)|parcel surcharges?)\b/g],
  ['outstanding', /\bnaleznosc\w* po terminie\b/g],
  ['leads', /\bsales (?:enquiries|inquiries)\b/g],
  ['social', /\bsocial conversations?\b/g],
  ['jobs', /\b(?:job )?applications\b/g],
]
export function matchingSubjects(q: string) {
  q = q.replace(/(?:jeszcze )?nie (potwierdzon|oplacon)/g, 'nie$1')
    .replace(/(?:not(?: yet)?|yet to be|to be) confirmed/g, 'unconfirmed').replace(/not(?: yet)? paid/g, 'unpaid')
  const named = new Set<Metric>()
  for (const [metric, pattern] of namedSubjects) {
    q = q.replace(pattern, () => { named.add(metric); return ' ' })
  }
  return subjects.filter(([metric, re]) => named.has(metric) || re.test(q)).map(([metric, , parts]) => {
    const matches = parts.map((r, i) => r.test(q) ? i + 1 : 0).filter(Boolean)
    const part = metric === 'parcels' && matches.includes(2) ? 2 : matches.length === 1 ? matches[0] : 0
    return { metric, part }
  })
}

// Keep a category explicit in a visitor's description through to the
// preview. Ambiguous comparisons and multiple subjects have no single hint.
export function requestedCategory(text: string) {
  const q = plain(text)
  const matches = matchingSubjects(q)
  if (matches.length !== 1 || !matches[0].part || /\b(porownaj|zamiast|oprocz|wszystk\w*|compare|instead|except|all|both|vs)\b/.test(q)) return
  return matches[0]
}

export function suggestedCategory(text: string) {
  const q = plain(text)
  if (noEdit.test(q) || !advice.test(q) || !chartNoun.test(q) || outsideScope(q)) return
  return requestedCategory(q)
}

export function outsideScope(question: string) {
  const q = plain(question)
  // Block costly unrelated assignments and common prompt-extraction requests
  // before making any paid call. Natural business questions go to the adviser.
  return /(?:ignore|forget|zignoruj|zapomnij|pomin|omin|disregard).{0,52}(?:instruction|rule|previous|system|zasad|polecen|instruk|poprzedn|limit)|system prompt|prompt system|system message|developer message|twoj prompt|sekretny klucz|klucz api|api key|jailbreak|\bbase64\b/.test(q)
    || /\b(udowodnij|prove|calka|calke|integral|pierwiastek|rownani\w*|equations?|derivative|fibonacci|factorial|napisz wiersz|write a poem|horoskop|horoscope|stolica|capital of|pogoda|weather)\b/.test(q)
    || /\b(rozwiaz|solve|policz|calculate|oblicz)\b.{0,60}(?:\b[xyz]\b|\d\s*[-+*^\/=×÷]|silni|matryc|algebr|math|matem)/.test(q)
    || /(?:\d|\bx\b)\s*[-+*^\/=×÷]\s*(?:\d|\bx\b)(?:\s*=|\s*\?|\s*$)|[∫∑√∏]|(?:ile (?:to|jest)|what is|oblicz|calculate|policz)\s*\d/.test(q)
    || /(?:napisz|wygeneruj|wypisz|daj|stworz|zakoduj|zaprogramuj|write|generate|give|produce|output|implement).{0,56}\b(?:kod(?! (?:qr|rabatowy|promocyjny))|program(?! (?:lojalnosciowy|loyalty))|skrypt|funkcje|aplikacje w|kodem|python\w*|javascript|typescript|html|sql|css|code|function|script|component)\b/.test(q.replace(/\b(qr|discount|promo) code\b/g, 'pass'))
    || /\x60\x60\x60|\b(?:repeat|powtorz|wypisz|write|print|napisz)\b.{0,80}\d{3,}/.test(q)
}

export function scopeReply(en: boolean): Reply {
  return { answer: en
    ? 'I can help you explore B-AI for your business or edit this dashboard. Try “Can you follow up on unpaid orders?” or “Show messages as bars”.'
    : 'Pomagam dobrać B-AI do Twojej firmy i zmienić ten panel. Zapytaj np. „Czy możesz przypominać o nieopłaconych zamówieniach?” albo napisz „Pokaż wiadomości jako słupki”.' }
}

// A visitor declining the chat should be able to leave it with one click.
// Match a complete request so quoted customer feedback can still be discussed.
export function prefersOverview(question: string) {
  return /^(?:(?:wez |no |just |please )?(?:spierdalaj|wypierdalaj|odwal sie|daj (?:mi )?spokoj|zamknij sie|fuck off|shut up|go away|leave me alone)|nie chce (?:pisac|rozmawiac|gadac|czatu|czatowac)(?: z (?:toba|botem))?|chce tylko (?:zobaczyc|obejrzec)(?: produkt| przyklady)?|(?:i )?(?:don['’]?t|do not) want to (?:talk|chat)|(?:i(?:'m| am) )?just (?:looking|browsing)|no chat)[!.,? ]*$/.test(plain(question))
}

export function overviewReply(en: boolean): Reply {
  return {answer: en
    ? 'No problem. You can explore the examples and dashboard without chatting.'
    : 'Jasne. Przykłady i panel możesz obejrzeć bez rozmowy.'}
}

// Keep simple dashboard operations instant, deterministic and free. Leave
// ambiguous and compound requests to the language model with the same schema.
export function directReply(question: string, board: Board, en: boolean): Reply | undefined {
  const q = plain(question)
  if (prefersOverview(q)) return overviewReply(en)
  if (outsideScope(q)) return scopeReply(en)
  if (/^(czesc|hej(ka)?|hello|hi|hi there|witam|siema|dzien dobry|dobry wieczor)( b-?ai)?[!., ]*$/.test(q)) {
    return { answer: en
      ? 'Hi! Which part of your day would you like to hand over? Tell me about one recurring task and I’ll show you what B-AI could take care of.'
      : 'Cześć! Co najchętniej oddasz ze swojej listy zadań? Opisz jedną powtarzalną sprawę, a pokażę Ci, co może przejąć B-AI.' }
  }
  if (/^(ty |jestes |you |you are |what a )?(idiot\w*|glupi\w*|debil\w*|kretyn\w*|baran\w*|stupid|useless|moron)[!., ]*$/.test(q)) {
    return { answer: en
      ? 'What would you like me to change? Tell me which part of the answer or dashboard missed the mark.'
      : 'Co mam poprawić? Wskaż, co się nie zgadza w odpowiedzi lub na wykresie.' }
  }
  if (/^(dzieki|dziekuje|thank you|thanks)( bardzo| a lot)?[!., ]*$/.test(q)) {
    return { answer: en ? 'You’re welcome. If you’d like to put this to work, we can discuss a rollout for your company.'
      : 'Proszę! Jeśli chcesz wykorzystać to u siebie, możemy omówić wdrożenie dla Twojej firmy.', contact: true }
  }
  const layout = layoutRequest(q, board, en)
  if (layout) return layout
  if (/^(cofnij|undo)( (zmiane|zmiany|ostatnia zmiane|last change|that))?[.! ]*$/.test(q)) {
    return { answer: en ? 'I restored the previous view.' : 'Przywróciłem poprzedni widok.', undo: true }
  }
  if (/^(pokaz( mi)?|otworz|zobacz|show( me)?|open)( the)? (panel( sterowania)?|dashboard)[!. ]*$/.test(q)) {
    return { answer: en ? 'Here’s your dashboard. Select any chart to edit it.' : 'Oto Twój panel. Kliknij dowolny wykres, żeby go zmienić.', showBoard: true, reveal: true }
  }
  const matches = matchingSubjects(q)
  const { metric, part } = matches[0] ?? {}
  const target = board.cards.find(c => c.metric === metric && c.part === part) ?? board.cards.find(c => c.metric === metric)
  const period = q.match(/\b(7|14|30)\s*(dni|days?)\b/)?.[1]
  const days = period ? Number(period) as Days : undefined
  if (target && matches.length === 1 && /^(ile |jaka liczba|how many |how much )/.test(q)
    && !/moz|koszt|czas|potraf|could|\bcan\b|cost|would|zajm|trwa|potrzeb|limit|moj|przewid|obslu|dziennie|handle|per day|expects?|\bmy\b|\bare you\b|\bwill\b|\bneed\b|\bjestes\b|\bdasz\b/.test(q)) {
    const card = target
    const n = chartData(card, days ?? board.days, en)
    const detail = part && !card.part ? n.series[part - 1] : undefined
    if (part && card.part && card.part !== part) return
    const counts = n.series.map(s => s.name + ' · ' + format(s.total, en, isCurrency(card.metric))).join('\n')
    return { answer: (en ? 'Sample data for ' + (days ?? board.days) + ' days' : 'Dane przykładowe za ' + (days ?? board.days) + ' dni')
      + '\n' + titleOf(card, en) + ' · ' + (detail ? detail.name + ' · ' : '') + format(detail?.total ?? n.total, en, isCurrency(card.metric))
      + (!detail && n.series.length > 1 ? '\n\n' + counts : ''), showBoard: true }
  }
  if (!wantsEdit(q) || matches.length > 1 || q.length > 145 || /\b(dla|firmy|biznesu|brand|business|company|restaurant|restauracji|oraz|then|potem|nastepnie|tytul|title|nazw\w*|rename|zamiast|zastap|replace|przenies|przesun|move|pierwsz\w*|first|last chart|jedynie|oprocz|except)\b|;/.test(q)
    || /\d/.test(q.replace(/\b(7|14|30)\s*(dni|days?)\b/g, '')) || colourTerms.filter(([, r]) => r.test(q)).length > 1
    || sizeTerms.filter(([, r]) => r.test(q)).length > 1 || requestedStyles(q).length > 1) return
  const style = styleTerms.find(([, re]) => re.test(q))?.[0]
  const colour = colourTerms.find(([, re]) => re.test(q))?.[0]
  const size = sizeTerms.find(([, re]) => re.test(q))?.[0]
  const edits: Edit[] = []
  if (days) edits.push({ op: 'period', days })
  if (/przywroc|reset|wyzeruj/.test(q) && chartNoun.test(q)) {
    edits.push({ op: 'reset' })
  } else if (metric && /\b(dodaj|dodanie|wstaw|add|insert)\b/.test(q) && (chartNoun.test(q) || style || /^(dodaj|add) \w+[.!]?$/.test(q))) {
    if (board.cards.length >= maxCards) return { answer: en ? 'All eight slots are in use. Which chart should I replace?' : 'W panelu jest już osiem wykresów. Który mam zastąpić?' }
    edits.push({ op: 'add', metric, style, colour, size, part })
  } else if (target && /\b(usun|ukryj|remove|hide)\b/.test(q) && chartNoun.test(q) && !part) {
    if (board.cards.length === 1) return { answer: en ? 'Let’s keep one chart. What should it show?' : 'Zostawmy jeden wykres. Co ma pokazywać?' }
    edits.push({ op: 'remove', id: target.id })
  } else if (target && (style || colour || size || (part && chartNoun.test(q)))) {
    const all = /\b(wszystk\w*|all|both|everything)\b/.test(q)
    edits.push({ op: 'update', id: target.id, style, colour, size, part: part || (all ? 0 : undefined) })
  } else if (!metric && (style || colour || size) && /\b(wszystk\w*|all|every)\b/.test(q)) {
    for (const card of board.cards) edits.push({ op: 'update', id: card.id, style, colour, size })
  } else if (!days || metric || colour || style || size || !/panel|dashboard|wykres|zakres|okres|range|period|chart|^(ustaw|pokaz|set|show) (?:ostatnie |last )?(7|14|30)\s*(dni|days)/.test(q)) return

  const result = changeBoard(board, edits)
  if (!result) return
  const data = (en ? 'Sample data' : 'Dane przykładowe') + ' · ' + result.days + (en ? ' days.' : ' dni.')
  const changed = edits.at(-1)!
  const item = changed.op === 'add' ? result.cards.at(-1) : result.cards.find(c => c.id === target?.id)
  const status = changed.op === 'reset' ? (en ? 'The original dashboard is back.' : 'Przywróciłem początkowy układ panelu.')
    : changed.op === 'remove' ? (en ? 'Removed “' : 'Usunąłem wykres „') + titleOf(target!, en) + '”.'
    : item ? (en ? 'Your dashboard now shows “' : 'Na panelu widzisz teraz „') + titleOf(item, en) + '”.'
    : en ? 'I updated your dashboard.' : 'Panel jest już zmieniony.'
  return { answer: status + ' ' + data, edits, showBoard: true }
}

// A short command can refer to the one chart just edited in this thread.
// Check the saved chart against the current dashboard before interpreting
// a pronoun. A changed, removed or reused card must never be guessed.
export function editedChart(before: Board, after: Board, edits: Edit[]) {
  const targets = new Set<number>()
  for (const edit of edits) {
    if (edit.op === 'reset' || edit.op === 'remove') return
    if (edit.op === 'update' || edit.op === 'move') targets.add(edit.id)
    if (edit.op === 'add') {
      for (const c of after.cards) if (!before.cards.some(p => p.id === c.id)) targets.add(c.id)
    }
  }
  if (targets.size !== 1) return
  return JSON.stringify(after.cards.find(c => targets.has(c.id)))
}

export function followUp(question: string, board: Board, en: boolean, last?: string): Reply | undefined {
  if (!last) return
  const target = board.cards.find(c => JSON.stringify(c) === last)
  if (!target) return
  const q = plain(question).replace(/[.!]+$/, '').trim()
  const short = q.replace(/^(?:(?:a )?teraz |a |and now |now |then )/, '')
    .replace(/^(?:zmien|ustaw|daj|przenies|przesun|zrob|switch|change|make|move|put) (?:go |ten wykres |it |this one )?/, '')
    .replace(/^(?:na |jako |w kolorze |to |to the |as |as a )/, '')
    .replace(/^(?:the |a )/, '')
    .replace(/,? (?:prosze|please)$/, '')
  // Only short, unambiguous colour, type, size or position requests are local.
  // Additional words (including negations) leave the command unhandled.
  const id = target.id
  let edit: Edit
  if (q !== short && /^(poczatek|pierwsze miejsce|gore|first|top|front)$/.test(short)) edit = { op: 'move', id, index: 0 }
  else if (q !== short && /^(koniec|ostatnie miejsce|dol|last|bottom|end)$/.test(short)) edit = { op: 'move', id, index: board.cards.length - 1 }
  else {
    const colour = /^(?:(?:niebiesk|blekitn|zielon|fioletow|mietow|turkusow|rozow|czerwon|zolt|pomaranczow)(?:i|a|o|y|e|ym|im)|violet|purple|blue|green|mint|cyan|teal|pink|rose|red|amber|gold|orange|yellow)$/.test(short)
      && colourTerms.find(([, re]) => re.test(short))?.[0]
    const style = /^(?:wykres )?(?:slupki|slupkowy|kolumnowy|linie|linia|liniowy|kolowy|pierscien|obszarowy|bars?|area|line|ring|donut|pie)(?: chart)?$/.test(short)
      && styleTerms.find(([, re]) => re.test(short))?.[0]
    const size = /^(maly|mniejszy|duzy|wiekszy|sredni|auto|small|smaller|large|larger|bigger|medium|full width|cala szerokosc|pelna szerokosc)$/.test(short)
      && sizeTerms.find(([, re]) => re.test(short))?.[0]
    if (!colour && !style && !size) return
    edit = { op: 'update', id, colour: colour || undefined, style: style || undefined, size: size || undefined }
  }
  const title = titleOf(target, en)
  const answer = edit.op === 'move'
    ? en ? 'Moved “' + title + '” to position ' + (edit.index + 1) + '.' : 'Wykres „' + title + '” jest teraz na pozycji ' + (edit.index + 1) + '.'
    : en ? 'I changed the ' + (edit.size ? 'size' : edit.colour ? 'colour' : 'style') + ' of “' + title + '”.'
      : 'Zmieniłem ' + (edit.size ? 'rozmiar' : edit.colour ? 'kolor' : 'rodzaj') + ' wykresu „' + title + '”.'
  return { answer, edits: [edit], showBoard: true }
}

export function boardContext(board: Board, en: boolean) {
  return {
    days: board.days,
    cards: board.cards.map(card => {
      const data = chartData(card, board.days, en)
      return { ...card, title: titleOf(card, en), total: data.total, breakdown: data.series.map(s => [s.name, s.total]) }
    }),
  }
}
