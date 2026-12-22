import { useState, type MouseEvent } from 'react'
import { ArrowDown, ChevronRight, MessageCircle, Pause, Play } from 'lucide-react'
import { episodes, type Feed } from '@/lib/bai/factory'
import { baiEvent } from '@/lib/bai/analytics'
import { Sculpture } from './Light'
import { ServiceMark } from './Brands'
import type { Signal } from './signals'
import './introduction.css'

export const showcases = ['cases', 'quote', 'packing', 'bill'] as const
export type Showcase = typeof showcases[number]
type Props = {
  project: boolean
  en: boolean
  still: boolean
  pause?: () => void
  selection: Showcase
  pick: (key: Showcase) => void
  inspect: () => void
  openChat: () => void
  go: (section: 'panel' | 'examples') => void
}

const feeds: Record<Showcase, Feed[]> = {
  cases: ['gmail', 'facebook', 'instagram', 'store'],
  quote: ['whatsapp', 'crm', 'allegro', 'warehouse'],
  packing: ['shopify', 'scanner', 'erp', 'warehouse'],
  bill: ['ksef', 'warehouse', 'gmail', 'tariff'],
}
const shapes: Record<Showcase, Signal> = { cases: 'orbit', quote: 'mail', packing: 'box', bill: 'contract' }

// Proportions are shared with the CSS source positions. Tracers travel
// towards the 3D mark, then down into the decision a visitor can inspect.
const paths = [
  'M111 64 H150 C229 64 196 165 274 165 H320',
  'M70 208 H148 C194 208 196 165 244 165 H320',
  'M529 64 H490 C411 64 444 165 366 165 H320',
  'M570 208 H492 C446 208 444 165 396 165 H320',
  'M320 221 V340',
]

function Sources({ example, labels }: { example: Showcase; labels: string[] }) {
  return <div className="bi-wires">
    <svg aria-hidden viewBox="0 0 640 340" preserveAspectRatio="none" fill="none">
      {paths.map((d, i) => <g key={d} style={{'--bi-delay': -i * .66 + 's'} as Record<string,string>}>
        <path d={d} vectorEffect="non-scaling-stroke"/>
        <path d={d} pathLength="100" vectorEffect="non-scaling-stroke"/>
      </g>)}
    </svg>
    <ul key={example}>
      {feeds[example].map((feed, i) => <li key={feed} title={labels[i]}>
        {feed === 'erp' ? <b className="bi-costs">{labels[i]}</b> : <><ServiceMark from={feed}/><span className="ba-sr">{labels[i]}</span></>}
      </li>)}
    </ul>
  </div>
}

function Miniature({ index }: { index: number }) {
  if (index === 2) return <span aria-hidden className="bi-stack">
    {(['gmail','whatsapp','instagram'] as const).map(from => <ServiceMark key={from} from={from}/>)}
  </span>
  return <svg viewBox="0 0 92 44" fill="none" aria-hidden>
    {index === 0 ? <>
      {[-14, 0, 14].map(y => <g key={y}>
        <path d={`M11 ${22+y} C32 ${22+y} 22 22 43 22 H80`} stroke="currentColor" strokeOpacity=".64" strokeWidth="1.5"/>
        <circle cx="9" cy={22+y} r="3" fill={y===0?'#99dbff':'currentColor'}/>
      </g>)}
      <circle cx="46" cy="22" r="13" fill="#22263f" stroke="#828eda"/>
      <image href="/bai/orbit.svg" x="36" y="12" height="20" width="20"/>
      <rect x="76" y="16" width="12" height="12" rx="4" fill="#8adfc5"/>
    </> : <>
      {[14,22,18,29,25,15,23,27,19,32,28,37].map((n,i) => <rect key={i} x={4+i*7.1} y={41-n} width="4.3" height={n} rx="2.1" fill={i>8?'#a698ff':'#8c81ee'} opacity={.38+i*.043}/>)}
      <path d="M3 19C13 20 18 7 28 11S40 22 49 17S56 8 64 10S74 17 89 4" stroke="#91e0e5" strokeWidth="1.75" strokeLinecap="round"/>
    </>}
  </svg>
}

function follow(fn: () => void) {
  return (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || e.defaultPrevented) return
    e.preventDefault()
    fn()
  }
}

export function Introduction({ project, en, still, pause, selection, pick, inspect, openChat, go }: Props) {
  const t = (pl: string, english: string) => en ? english : pl
  const scene = episodes(en)[selection]
  const labels = feeds[selection].map(id => scene.inputs.find(([key]) => key === id)![1])
  const [title, detail] = {
    cases: [
      t('10 wiadomości, jedna sprawa', '10 messages, one case'),
      t('B-AI łączy wątki Marka. Zgłoszenie Zbigniewa trafia wyżej, bo jutro o 16:00 mija termin odpowiedzi.', 'B-AI groups Marek’s messages and puts Zbigniew’s case first. His reply is due tomorrow at 4 pm.'),
    ],
    quote: [
      t('Klient wciąż czeka na ofertę', 'A customer is waiting for a quote'),
      t('Minął piątkowy termin. B-AI sprawdził zapasy i przygotował odpowiedź z propozycją innego koloru filtra.', 'Friday’s deadline has passed. The black filter is sold out. B-AI drafted a reply offering another colour.'),
    ],
    packing: [
      t(`${scene.measure} mniej w 30 dni`, `Save ${scene.measure} in 30 days`),
      t('240 z 300 paczek mieści się w kartonie 46 cm. Szacunek netto przed kosztem wdrożenia.', '240 of 300 shipments fit a 46 cm box. Net estimate before implementation costs.'),
    ],
    bill: [
      t('Dopłata do wyjaśnienia', 'A surcharge to query'),
      t(`B-AI wykrył dopłatę ${scene.measure} za gabaryt. Skan paczki pokazuje 46 cm przy limicie 50 cm.`, `B-AI flagged a ${scene.measure} surcharge. The parcel measures 46 cm, below the 50 cm limit.`),
    ],
  }[selection]
  const preview = t('Dane przykładowe', 'Sample data')
  const nav = [
    ['przestrzen', t('Plansza', 'Workspace'), t('Od zgłoszenia do decyzji', 'From request to decision'), inspect],
    ['panel', t('Panel sterowania', 'Dashboard'), t('Ułóż własne wykresy', 'Build your own charts'), () => go('panel')],
    ['examples', t('Zastosowania', 'Use cases'), t('Znajdź swój dział i narzędzia', 'Find your team and tools'), () => go('examples')],
  ] as const
  const [turned, turn] = useState(false)
  const pauseLabel = t(still ? 'Wznów animacje' : 'Wstrzymaj animacje', still ? 'Resume animation' : 'Pause animation')
  return <section className="bi" id="start" tabIndex={-1} data-testid="product-intro" aria-labelledby="bi-title">
    <div className="bi-main">
      <div className="bi-copy">
        <h1 id="bi-title">{project
          ? <>{t('Jak działa B-AI', 'How does B-AI work')} <span>{t('w Twojej firmie?', 'in your business?')}</span></>
          : <><span className="ba-sr">B-AI · </span>{t('Cyfrowi pracownicy', 'Digital workers')} <span>{t('dla Twojej firmy', 'for your business')}</span></>}</h1>
        <p>{project ? t('Zobacz, jak cyfrowi pracownicy łączą wiadomości w jedną sprawę, pilnują ofert i wychwytują dopłaty na fakturach.',
          'See how digital workers group messages into one case, follow up on quotes and flag unexpected charges on invoices.')
          : t('B-AI odpowiada klientom, pilnuje ofert i sprawdza koszty wysyłek. Wdrażamy go w narzędziach, z których Twój zespół już korzysta.',
          'B-AI replies to customers, follows up on quotes and checks shipping costs. We set it up in the tools your team already uses.')}</p>
        <div className="bi-actions">
          <a className="ba-light" href="#przestrzen" data-testid="go-space" onClick={follow(inspect)}>
            {t('Zobacz, jak działa', 'See how it works')}<ArrowDown aria-hidden/>
          </a>
          <a href="#chat" className="ba-outline" data-testid="open-chat" onClick={follow(openChat)}>
            <MessageCircle aria-hidden/>{t('Zapytaj B-AI', 'Ask B-AI')}
          </a>
        </div>
      </div>
      <div className="bi-preview" role="group" aria-label={t('Przykład pracy B-AI', 'B-AI at work')}>
        <div className="bi-mesh">
          <Sources example={selection} labels={labels}/>
          <Sculpture cue={shapes[selection]} en={en} active={false} still={still}/>
          {pause && <button className="ba-icon bi-pause" type="button" aria-label={pauseLabel} title={pauseLabel} onClick={pause}>
            {still ? <Play aria-hidden/> : <Pause aria-hidden/>}
          </button>}
        </div>
        <div className="bi-scenario">
          <div className="bi-select" role="group" aria-label={t('Wybierz przykład', 'Choose an example')}>
            {showcases.map((key,i) => <button key={key} type="button" data-testid={'preview-'+key}
              aria-pressed={selection === key} aria-controls="bi-output"
              onClick={() => {
                if (key !== selection) {
                  turn(true)
                  pick(key)
                  baiEvent('bai_intro_select', key)
                }
              }}>
              {t(['Obsługa','Sprzedaż','Logistyka','Faktury'][i], ['Support','Sales','Shipping','Invoices'][i])}
            </button>)}
          </div>
          <a href="#przestrzen" className="bi-output" id="bi-output" onClick={follow(inspect)} data-testid="preview-task">
            <img key={selection} width="76" height="76" alt="" src={`/bai/work/${selection}-0.webp`}/>
            <span aria-live={turned ? 'polite' : 'off'} aria-atomic="true">
              <small>{preview}</small>
              <strong>{title}</strong>
              <span>{detail}</span>
            </span>
            <ChevronRight aria-hidden/>
            <span className="ba-sr">{t('Otwórz na planszy','Open in workspace')}</span>
          </a>
        </div>
      </div>
    </div>
    <a className="bi-guide" href="#przestrzen" onClick={follow(inspect)}>
      <ArrowDown aria-hidden/>{t('Przewiń lub wybierz widok','Scroll down or pick a view')}
    </a>
    <nav className="bi-next" aria-label={t('Przejdź do sekcji', 'Explore B-AI')}>
      {nav.map(([dest, name, text, action], index) => <a key={dest} href={'#'+dest} onClick={follow(action)}>
        <Miniature index={index}/>
        <span><strong>{name}</strong><small>{text}</small></span><ArrowDown aria-hidden/>
      </a>)}
    </nav>
  </section>
}
