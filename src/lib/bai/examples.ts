import { plain, outsideScope, scopeReply, wantsEdit, type Reply, type Turn } from './intent'

type Copy = [string, string]
type Example = { id: string; match: RegExp; title: Copy; question: Copy; answer: Copy }

export const examples = [
  {
    id: 'inbox', match: /wiadom|odpis|rozmow|skrzynk|obslug|instagram|insta\b|\big\b|\bfb\b|facebook|messenger|whatsapp|bot|mail|message|inbox|support|answer|repl(y|ies)/,
    title: ['Obsługa klientów', 'Customer support'],
    question: ['Klienci piszą na Instagramie i Facebooku. Możesz odpowiadać za mnie?', 'Can you reply to customers on Instagram and Facebook for me?'],
    answer: [
      'Tak. Gdy ktoś zapyta na Instagramie o rozmiar, B-AI może sprawdzić dostępność, podać cenę i odesłać do właściwego produktu. Jeśli rozmowa zaczęła się na Facebooku, zespół zobaczy ją w tej samej kolejce.\n\nTy ustalasz, które odpowiedzi mogą wyjść od razu. Przy reklamacji albo prośbie o rabat dostajesz historię sprawy i gotową propozycję odpowiedzi do akceptacji. W panelu widać, kto nadal czeka.\n\nJakie pytanie najczęściej wraca w Twojej skrzynce?',
      'Yes. When someone asks about a size on Instagram, B-AI can check stock, quote the price and link to the right product. Facebook enquiries can appear in the same team inbox.\n\nYou decide which replies go out immediately. When someone complains or asks for a discount, you get the conversation and a draft to approve. The dashboard shows who is still waiting.\n\nWhat question comes up most often in your inbox?',
    ],
  },
  {
    id: 'shop', match: /sklep|sprzeda|platnos|przelew|allegro|shop|woocommerce|e-?commerce|pacz|wysyl|wyslan|przesyl|kurier|zamow|zwrot|orders?|ship|refund|payments?|parcel|packag|pakk|spak|magazyn|stock/,
    title: ['Sklep i wysyłka', 'Shop and shipping'],
    question: ['Czy możesz uruchomić sklep i pilnować zamówień od płatności po zwrot?', 'Can you set up a shop and handle orders from payment to returns?'],
    answer: [
      'Tak. Możemy uruchomić sklep z płatnościami albo połączyć B-AI z tym, który już masz. Po opłaceniu zamówienia zespół dostanie listę produktów do spakowania i etykietę przewozową. Paczkę fizycznie pakuje człowiek.\n\nPo odbiorze przez kuriera klient dostanie link do śledzenia. Gdy przesyłka utknie albo wróci, B-AI może zebrać potrzebne dane, przygotować odpowiedź i przekazać Ci decyzję o zwrocie pieniędzy.\n\nMasz już sklep czy zaczynamy od pierwszego produktu?',
      'Yes. We can launch a shop with payments or connect B-AI to your existing store. Once payment clears, the team can receive a pick list and shipping label. A person still packs the parcel.\n\nWhen the courier collects it, the customer gets a tracking link. If the parcel stalls or comes back, B-AI can gather the order details, draft a reply and bring you the refund decision.\n\nDo you already have a shop or are you starting with your first product?',
    ],
  },
  {
    id: 'sales', match: /umow|ofert|crm|faktur|dokument|sprzedaw|handlow|lead|contract|sales|quot|invoic|enquir|proposal|document/,
    title: ['Oferty i umowy', 'Quotes and contracts'],
    question: ['Jak dopilnujesz ofert, które klienci zostawili bez odpowiedzi?', 'How would you follow up on quotes that customers haven’t answered?'],
    answer: [
      'B-AI może zebrać ustalenia z korespondencji, przygotować ofertę z Twojego cennika i przypisać opiekuna. Jeśli po ustalonym czasie klient nie odpowie, opiekun dostanie przypomnienie lub szkic wiadomości z konkretnym pytaniem o ofertę.\n\nPo podpisaniu umowy przypomnienia się kończą, a realizacja dostaje zakres prac i termin. W panelu możesz rozdzielić nowe umowy od przedłużeń.\n\nGdzie dziś zapisujesz status ofert?',
      'B-AI can collect the details from a conversation, draft a quote using your price list and assign an owner. If the customer goes quiet, the owner can receive a reminder or a follow-up draft that refers to that specific quote.\n\nOnce the contract is signed, reminders stop and the delivery team gets the scope and deadline. Your dashboard can separate new contracts from renewals.\n\nWhere do you currently track the status of each quote?',
    ],
  },
  {
    id: 'bookings', match: /salon|hotel|restaur|knajp|rezerw|stolik|termin|wizy|kalendar|gabinet|fryzjer|booking|appointment|reservation|calendar|tables?/,
    title: ['Rezerwacje', 'Bookings'],
    question: ['Prowadzę salon. Co zrobisz, gdy ktoś odwoła wizytę w ostatniej chwili?', 'I run a salon. What can you do when a client cancels at the last minute?'],
    answer: [
      'Po odwołaniu wizyty B-AI może zwolnić termin i zaproponować go osobom z listy rezerwowej, które chcą otrzymywać takie wiadomości. Gdy pierwsza osoba potwierdzi, termin znika z dostępnych godzin.\n\nMożemy też dodać przypomnienia, zmianę terminu jednym kliknięciem i zasady pobierania zaliczek. W panelu zobaczysz, ile rezerwacji czeka na potwierdzenie.\n\nZ jakiego kalendarza korzystasz?',
      'When a client cancels, B-AI can free the slot and offer it to people on the waiting list who opted in to notifications. Once someone accepts, the slot disappears from availability.\n\nWe can also add reminders, one-click rescheduling and deposits under your terms. The dashboard shows how many bookings still need confirmation.\n\nWhich calendar do you use?',
    ],
  },
  {
    id: 'wallet', match: /wallet|cardevo|lojaln|loyalty|pieczat|stamps?|\bkart[yae]\b|passes/,
    title: ['Karty lojalnościowe', 'Loyalty passes'],
    question: ['Czy moi klienci mogą mieć kartę lojalnościową w telefonie bez instalowania aplikacji?', 'Can customers keep a loyalty pass on their phone without installing another app?'],
    answer: [
      'Tak. Wspólnie z Cardevo możemy przygotować kartę Twojej marki do Apple Wallet i Google Wallet. Klient skanuje kod QR przy kasie, dodaje kartę do portfela i przy kolejnej wizycie pokazuje ją na telefonie.\n\nPo zakupie na karcie może pojawić się kolejna pieczątka albo nowe saldo punktów. Po odebraniu nagrody stan karty się aktualizuje. W panelu widzisz, ile osób dodało kartę i ile wróciło po nagrodę.\n\nWolisz zbierać pieczątki za wizyty czy punkty za wartość zakupów?',
      'Yes. Together with Cardevo we can create a branded pass for Apple Wallet and Google Wallet. A customer scans a QR code at the counter, saves the pass and shows it on their phone next time.\n\nA purchase can add a stamp or change the points balance. The pass updates again when a reward is redeemed. Your dashboard can show how many people added a pass and how many came back for a reward.\n\nWould you prefer stamps for visits or points for spending?',
    ],
  },
  {
    id: 'studio', match: /model 3d|\b3d\b|druk|szkic|projektow|narys|rysun|zdjec|animac|grafik|film|reklam|tresc|post(y|ow|s)?\b|sketch|draw|design|image|photo|video|creativ|marketing|content|advert|cad\b/,
    title: ['Od szkicu do produktu', 'From sketch to product'],
    question: ['Mam szkic części. Czy zrobisz z niego model do druku 3D?', 'I have a sketch of a part. Can you turn it into a model for 3D printing?'],
    answer: [
      'Ze szkicu i wymiarów możemy przygotować warianty kształtu, wizualizację, a w przypadku odpowiedniej geometrii także model do próbnego wydruku 3D. Do dopasowania części potrzebne będą m.in. skala, rozstaw otworów i tolerancje.\n\nPrzed produkcją projekt powinien sprawdzić konstruktor. Gdy wygląd jest już ustalony, B-AI może też przygotować zdjęcia poglądowe, opis i materiały do sklepu.\n\nCzy część ma pasować do istniejącego elementu?',
      'A sketch and dimensions can become shape options, a visual mock-up and, for suitable geometry, a model for a trial 3D print. A fitted part needs scale, hole spacing and tolerances.\n\nA qualified designer should verify the part before production. Once you settle on the design, B-AI can also help prepare illustrations, copy and assets for your shop.\n\nDoes your part need to fit an existing component?',
    ],
  },
  {
    id: 'safety', match: /kamer|monitoring|bezpiecze|wypad|upad|telefonie|pracownik|bhp|cctv|camera|safety|worker|accident|staff|surveill/,
    title: ['Bezpieczeństwo na hali', 'Workplace safety'],
    question: ['Czy kamery mogą zgłosić upadek lub wejście do niebezpiecznej strefy?', 'Can cameras flag a possible fall or someone entering a restricted area?'],
    answer: [
      'Tak, po sprawdzeniu warunków na miejscu. Kamera może wykryć zdarzenie przypominające upadek, zablokowane przejście lub wejście do oznaczonej strefy. Osoba dyżurna dostaje informację, gdzie sprawdzić sytuację.\n\nZaczynamy od oceny prywatności, podstawy prawnej i testu fałszywych alarmów. Możemy liczyć zdarzenia bez rozpoznawania twarzy. Sam obraz nie jest rzetelną miarą pracy konkretnej osoby, a alert nie zastępuje procedur ratunkowych.\n\nJakie zdarzenie ma trafić do dyżurnego jako pierwsze?',
      'Yes, after a site assessment. A camera can flag a possible fall, a blocked exit or entry into a marked zone. The person on duty gets the location and can check what happened.\n\nWe start by reviewing privacy, lawful grounds and false alarms. Events can be counted without identifying faces. Footage alone cannot reliably measure individual productivity, and alerts cannot replace emergency procedures.\n\nWhich event should the person on duty know about first?',
    ],
  },
] as const satisfies readonly Example[]

export function offlineReply(messages: Turn[], en: boolean): Reply {
  const q = plain(messages.at(-1)?.content || '')
  if (outsideScope(q)) return scopeReply(en)
  const answer = (pl: string, english: string, contact = false): Reply => ({ answer: en ? english : pl, fallback: true, contact })
  if (wantsEdit(q) || /wykres|dashboard|\bpanel\b|chart/.test(q)) return answer(
    'Wybierz zakres 7, 14 albo 30 dni. Na wykresie możesz zmienić dane, nazwę, kolor i sposób prezentacji. Spróbuj np. „Zmień wykres umów na niebieskie słupki” lub „Dodaj wykres rezerwacji”.',
    'Choose 7, 14 or 30 days. Each chart lets you edit the metric, title, colour and presentation. Try “Show contracts as blue bars” or “Add a bookings chart”.')
  if (/kontakt|koszt|wycen|cena|ile to |wdrozenie|contact|pric|cost|budget/.test(q)) return answer(
    'Kacper Bernecki wycenia wdrożenie dla konkretnej firmy. Liczy się liczba kanałów, miesięczna liczba spraw, połączenia z obecnymi narzędziami i to, które decyzje zostają u ludzi. Koszt uruchomienia można oddzielić od utrzymania i opłat za korzystanie z usług.\n\nW zgłoszeniu opisz jeden powtarzalny proces i podaj przybliżoną liczbę spraw w tygodniu. To wystarczy na pierwszą rozmowę.',
    'Kacper Bernecki quotes each setup individually. The number of channels, monthly volume, existing tools and decisions that need a person all affect the price. Setup is separate from ongoing support and usage fees.\n\nStart with one recurring task and roughly how often it happens each week. That’s enough for a first conversation.', true)
  if (/grafik|zdjec|animac|kampani|film|reklam|tresc|post(y|ow|s)?\b|image|photo|video|creativ|marketing|content|advert/.test(q)
    && !/3d|druk|print/.test(q)) return answer(
    'Z jednego zdjęcia produktu i krótkiego opisu oferty możemy przygotować serię kreacji do sklepu, reklam i relacji na Instagramie. B-AI dopasuje kadr, tekst i język do miejsca publikacji. Możesz zamówić też krótkie wideo lub animację.\n\nTy wybierasz wariant i zatwierdzasz publikację. W panelu można później zestawić wydatki z zapytaniami i zamówieniami. Co chcesz wypromować?',
    'A product photo and a short brief can become a set of visuals for your shop, ads and Instagram stories. B-AI can adapt the framing, copy and language for each channel. Short videos and animations are possible too.\n\nYou pick a version and approve publication. The dashboard can then put spending next to enquiries and orders. What would you like to promote?', true)
  const topics = [...examples].sort((a, b) => Number(['safety','wallet','studio','shop'].includes(b.id)) - Number(['safety','wallet','studio','shop'].includes(a.id)))
  const example = examples.find(x => x.question.some(text => plain(text) === q)) ?? topics.find(x => x.match.test(q))
  if (example) return { answer: example.answer[en ? 1 : 0], fallback: true, contact: true }
  return answer(
    'B-AI może przejąć powtarzalne zadania w Twojej firmie. Na przykład po wiadomości od klienta sprawdzi termin, przygotuje ofertę i przypomni o niej, jeśli klient nie odpowie. Ty decydujesz, co wymaga Twojej zgody.\n\nW tym czacie możesz też ułożyć przykładowy panel. Napisz „Dodaj wykres rezerwacji” albo wybierz jeden z przykładów pod panelem.',
    'B-AI can take over recurring tasks in your business. For example, after a customer gets in touch, it can check availability, draft a quote and follow up if the customer goes quiet. You decide what needs approval.\n\nYou can also shape the sample dashboard here. Try “Add a bookings chart” or choose an example below the dashboard.', true)
}
