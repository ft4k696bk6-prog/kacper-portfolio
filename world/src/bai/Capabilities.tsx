import { useState } from 'react'
import { Box, CalendarCheck, ChevronRight, ClipboardCheck, MessageCircle, Package, ScanLine, WalletCards } from 'lucide-react'
import { examples } from '@/lib/bai/examples'
import './examples.css'

const visuals = [MessageCircle, Package, ClipboardCheck, CalendarCheck, WalletCards, Box, ScanLine]
const stories = [
  ['Klient pyta o dostępny rozmiar. B-AI sprawdza stan, odpisuje na Instagramie lub Facebooku i kieruje do produktu. Kiedy potrzebna jest decyzja, przejmuje ją Twój zespół.',
    'A customer asks about sizing. B-AI checks stock, replies on Instagram or Facebook and links to the product. When a judgement call is needed, your team steps in.'],
  ['Od uruchomienia sklepu i przyjęcia płatności po listę do spakowania, etykietę i zwrot. Pracownik pakuje towar, a klient może na bieżąco śledzić przesyłkę.',
    'From opening your shop and taking payments to pick lists, labels and returns. A member of your team packs the goods while customers get tracking updates.'],
  ['Ustalenia z rozmowy trafiają do oferty. B-AI przypomina o niej klientowi, a po podpisie przekazuje zespołowi zakres prac i terminy.',
    'Turn the details of a conversation into a quote. B-AI follows up with the customer and hands the scope and deadlines to your team once the contract is signed.'],
  ['Ktoś odwołuje wizytę. Osoby z listy rezerwowej mogą dostać propozycję terminu, a pierwsze potwierdzenie zamyka zapisy.',
    'When someone cancels, people on the waiting list can get an offer for the slot. The first confirmation closes the booking.'],
  ['Klient widzi postęp naprawy w Apple Wallet lub Google Wallet. Po odbiorze może zachować kartę serwisową. W kawiarni taka karta pozwala też zbierać pieczątki.',
    'Customers can follow a repair in Apple Wallet or Google Wallet and keep the service pass after collection. A café could use a pass to collect stamps.'],
  ['Z rysunku powstaną wizualizacje, materiały do sklepu lub model do próbnego druku 3D. Części użytkowe wymagają wymiarów i weryfikacji przez konstruktora.',
    'A drawing can become product visuals, campaign assets or a model for a trial 3D print. Functional parts need exact dimensions and engineering review.'],
  ['Po ocenie warunków i prywatności kamery mogą zgłosić możliwy upadek lub zablokowane przejście. Dyżurny sprawdza alert. Można liczyć zdarzenia bez identyfikowania osób.',
    'After a site and privacy review, cameras can flag a possible fall or a blocked passage. The person on duty checks the alert. Events can be counted without identifying people.'],
]
type Feature = typeof examples[number]['id']
const preview = {
  shop: [['Płatność przyjęta', 'Payment received'], ['Etykieta gotowa', 'Label ready'], ['Do spakowania', 'Ready to pack']],
  sales: [['Oferta wysłana', 'Quote sent'], ['Umowa podpisana', 'Contract signed'], ['Start realizacji', 'Work starts']],
  bookings: [['Zwolniony termin', 'Slot available'], ['Powiadomienie', 'Waitlist notified'], ['Potwierdzono', 'Confirmed']],
  safety: [['Strefa 04', 'Zone 04'], ['Przejście zablokowane', 'Blocked exit'], ['Do sprawdzenia', 'Check requested']],
}
function Visual({ id, en }: { id: Feature; en: boolean }) {
  const pos = en ? 1 : 0
  if (id === 'wallet') return <div className="ba-wallet">
    <strong>Luma Café</strong><span>Wallet</span>
    <div>{Array.from({ length: 8 }, (_, i) => <i key={i} data-stamped={i < 6}/>)}</div>
    <small>{en ? '6 of 8 stamps' : '6 z 8 pieczątek'}</small>
  </div>
  if (id === 'studio') return <svg className="ba-cad" viewBox="0 0 360 174" fill="none" stroke="currentColor">
    <g transform="translate(180 76) rotate(-17) scale(1 .52)">
      {[0, 40].map(d => <g key={d} transform={'translate(0 ' + d + ')'}>
        <circle r="113"/><circle r="58"/><circle r="90" strokeDasharray="3 5"/>
        {Array.from({ length:8 }, (_, i) => <circle key={i} r="11" cx="87" transform={'rotate(' + i * 45 + ')'}/>)}
      </g>)}
      {[-113, -58, 58, 113].map(x => <line key={x} x1={x} x2={x} y2="40"/>)}
      <path d="M-145 0H145M0 -140V170" strokeOpacity=".5" strokeDasharray="12 5"/>
    </g>
    <path d="M79 92H36L14 76M232 46L258 18H324"/>
    <text x="284" y="12" fontSize="12" stroke="none" fill="currentColor">Ø 64</text>
  </svg>
  if (id === 'inbox') return <div className="ba-mock-chat">
    <span>{en ? 'Is the navy jacket available in M?' : 'Czy granatowa kurtka jest dostępna w M?'}</span>
    <span><img src="/bai/orbit.svg" width="26" height="26" alt=""/>{en
      ? 'Yes, the last two are in stock. Shall I check delivery to your area?'
      : 'Tak, zostały dwie sztuki. Sprawdzić termin dostawy do Ciebie?'}</span>
  </div>
  const marks = id === 'bookings' ? ['10:30', '10:32', '10:41'] : id === 'safety' ? ['04', '!', '↗'] : ['✓','✓','→']
  return <div className="ba-steps">
    {preview[id].map((step, i) => <span key={i}><i>{marks[i]}</i>{step[pos]}</span>)}
  </div>
}
export default function Capabilities({ en, ask, pending }: { en: boolean; ask: (q: string) => void; pending: boolean }) {
  const [selected, select] = useState(0)
  const pos = en ? 1 : 0
  const story = examples[selected]
  return <section className="ba-examples" id="zastosowania-bai" aria-labelledby="ba-examples-title">
    <div className="ba-container">
      <p className="ba-kicker"><span/>{en ? 'Custom implementations' : 'Wdrożenia dla firm'}</p>
      <h2 id="ba-examples-title">{en ? 'What can B-AI take on?' : 'Co może przejąć B-AI?'}</h2>
      <div className="ba-showcase">
        <div className="ba-options" role="group" aria-label={en ? 'Use cases' : 'Przykłady zastosowań'}>
          {examples.map((x, i) => {
            const Icon = visuals[i]
            return <button key={x.id} aria-pressed={i === selected} aria-controls="ba-story" onClick={e => {
              select(i)
              if (innerWidth <= 780) e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center' })
            }}><Icon/>{x.title[pos]}<ChevronRight/></button>
          })}
        </div>
        <div id="ba-story" aria-live="polite">
          <div className="ba-story" key={story.id}>
            <div className="ba-visual" aria-hidden="true"><Visual id={story.id} en={en}/></div>
            <h3>{story.title[pos]}</h3>
            <p>{stories[selected][pos]}</p>
            <button disabled={pending} className="ba-outline" onClick={() => ask(story.question[pos])}>
              {en ? 'Ask about this' : 'Zapytaj o to w czacie'}
            </button>
          </div>
        </div>
      </div>
      <a className="ba-directory" href={en?"/en/business-software":"/programy-dla-firm"}>
        {en?"Explore all business workflows":"Zobacz wszystkie procesy"}
      </a>
    </div>
  </section>
}
