"use client"

import {useId,useState} from 'react'
import {ArrowRight, Box, Boxes, ChevronDown, CircleCheck, Layers3, MessageCircle, PackageCheck, ScanLine, ShieldCheck, Truck} from 'lucide-react'
import {dimensionLabel,shipmentPlan as plan,type Size} from '@/lib/bai/parcel'
import {baiEvent} from '@/lib/bai/analytics'
import {money} from './model'
import {useDay} from './shared'
import './packing.css'

// Isometric projection in centimetres. Edges stay in register when the
// chosen carton changes, including the concealed edge behind the load.
function Cuboid({size,outline=false,contents=false}:{size:Size;outline?:boolean;contents?:boolean}){
  const [x,y,z]=size
  function at(i:number,j:number,k:number){
    const u=(i-.5)*x,v=(j-.5)*y
    return (195+(u-v)*3.18).toFixed(2)+','+(143+(u+v)*1.48-(k-.5)*z*3.48).toFixed(2)
  }
  const a=at(0,0,1),b=at(1,0,1),c=at(1,1,1),d=at(0,1,1)
  const e=at(0,0,0),f=at(1,0,0),g=at(1,1,0),h=at(0,1,0)
  const stroke=outline?'#888ec2':contents?'#bcdeff':'#b8afff'
  const faces=[[a,b,c,d],[d,c,g,h],[c,b,f,g]]
  return <g stroke={stroke} strokeWidth={outline?1:1.3} strokeLinejoin="round" fill="none" strokeDasharray={outline?'4 5':undefined}>
    <path d={'M'+h+' L'+e+' L'+f+' M'+e+' L'+a} opacity=".35" strokeDasharray="3 5"/>
    {faces.map((pts,i)=><polygon key={i} points={pts.join(' ')} fill={outline?'none':stroke}
      fillOpacity={contents?[.42,.27,.12][i]:[.16,.11,.08][i]}/>)}
    {!outline&&!contents&&<g opacity=".8" fill="#c8c0ff" fillOpacity=".22" strokeWidth=".78">
      <polygon points={[at(.43,0,1),at(.57,0,1),at(.57,1,1),at(.57,1,.76),at(.43,1,.76),at(.43,1,1)].join(' ')}/>
      <polygon points={[at(.97,1,.66),at(.73,1,.66),at(.73,1,.2),at(.97,1,.2)].join(' ')}/>
      {[.76,.79,.81,.82,.86,.89,.92,.93].map(v=><path key={v} d={'M'+at(v,1,.3)+' L'+at(v,1,.55)}/>)}
    </g>}
  </g>
}
const pick=plan.recommendation!
const cargo=plan.load!
const now=plan.present.outside
const proposed=pick.carton.outside
const other=plan.total-plan.summary.matched
function ParcelView(){
  const {t}=useDay()
  const ref=useId().replace(/:/g,'')
  const [view,setView]=useState(0)
  const size=[proposed,now,cargo][view]
  return <div className="sh-view">
    <div className="sh-modes" role="group" aria-label={t('Widok przesyłki','Parcel view')}>
      {[t('Propozycja','Suggested'),t('Obecnie','Current'),t('Towar','Contents')].map((title,i)=>
        <button key={i} onClick={()=>{setView(i);baiEvent('bai_parcel_view')}} aria-pressed={i===view} type="button" data-testid={'parcel-view-'+i}>{title}</button>)}
    </div>
    <svg viewBox="0 0 390 278" className="sh-box" aria-hidden="true">
      <defs>
        <pattern id={ref+'grid'} width="28" height="13" patternUnits="userSpaceOnUse">
          <path d="M0 6.5 14 0 28 6.5 14 13Z" stroke="#a2a5ff" strokeOpacity=".17" strokeWidth=".55" fill="none"/>
        </pattern>
        <linearGradient id={ref+'air'} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#0d0f1b" stopOpacity="0"/>
          <stop offset="1" stopColor="#0d0f1b" stopOpacity=".92"/>
        </linearGradient>
      </defs>
      <rect x="1" y="12" width="388" height="266" fill={'url(#'+ref+'grid)'}/>
      <rect x="1" y="12" width="388" height="266" fill={'url(#'+ref+'air)'}/>
      <g key={view} className="sh-breathe">
        {view===0&&<Cuboid size={now} outline/>}
        <Cuboid size={cargo} contents/>
        {view!==2&&<Cuboid size={size}/>}
      </g>
      <path d="M11 52v-18h18m332 0h18v18m0 176v18h-18m-332 0h-18v-18" fill="none" stroke="#acaffd" strokeOpacity=".65" strokeWidth="1.5"/>
    </svg>
    <div className="sh-dimension" aria-live="polite">
      <strong>{dimensionLabel(size)}</strong>
      <span>{[t('Bez dopłaty za gabaryt','No oversize charge'),t('Dopłata za bok powyżej 50 cm','Surcharge for a side over 50 cm'),t('Przed dodaniem ochrony','Before protective padding')][view]}</span>
    </div>
  </div>
}

type Props={inspect:()=>void;ask:(q:string)=>void;busy:boolean}
export function Packing({inspect,ask,busy}:Props){
  const {t,en,choose}=useDay()
  const amount=(n:number,d=2)=>money(en,n/100,d)
  const {matched,weightOrSize,protection,incomplete}=plan.summary
  const lines=[
    ['material',t('Karton i wypełnienie','Box & filler')],['labour',t('Czas pracy','Labour')],
    ['shipping',t('Przewóz z paliwem','Freight incl. fuel')],['fee',t('Dopłata za rozmiar','Size surcharge')],
    ['risk',t('Ryzyko szkody','Expected damage')],['total',t('Razem na paczkę','Total per parcel')],
  ] as const
  return <section className="sh-story" id="paczki" tabIndex={-1} aria-labelledby="parcel-title">
    <div className="sh-heading">
      <span className="ba-eyeline"><ScanLine size={17}/>{t('Logistyka i koszty','Logistics and costs')}</span>
      <h2 id="parcel-title">{t('Mniejszy karton dla 8 na 10 paczek.','A smaller box for 8 in 10 parcels.')}</h2>
      <p>{t('B-AI wykrywa powtarzalne wymiary, sprawdza cennik przewoźnika i proponuje zmianę, zanim zamówisz kolejną partię opakowań.','B-AI spots recurring load sizes, checks the carrier contract and recommends a change before you reorder packaging.')}</p>
    </div>
    <div className="sh-surface">
      <div className="sh-origin">
        <span><Boxes size={16}/>WMS</span><span><Truck size={16}/>{t('Umowa kurierska','Carrier contract')}</span><a href="https://a4g.io/" rel="noopener noreferrer" target="_blank"><Layers3 size={16}/>A4G</a>
        <small>{t('Przykładowe dane z 30 dni','30 days of sample data')}</small>
      </div>
      <div className="sh-pair">
        <ParcelView/>
        <div className="sh-choice">
          <div className="sh-approved"><PackageCheck size={18}/>{t('Rekomendacja B-AI','B-AI recommendation')}</div>
          <h3>{t('Zamów karton ','Order the ')}<span>{dimensionLabel(proposed)}</span>{t('.',' carton.')}</h3>
          <p>{t('W '+matched+' z '+plan.total+' przesyłek towar ma wymiary ','In '+matched+' of '+plan.total+' parcels the contents measure ')}{dimensionLabel(cargo)}. {t('Po dodaniu ochrony całość mieści się w mniejszym kartonie. Najdłuższy bok spada poniżej progu dopłaty.','The smaller box fits the contents and padding while keeping the longest side below the surcharge threshold.')}</p>
          <div className="sh-share" aria-hidden="true"><i style={{width:plan.share+'%'}}/></div>
          <div className="sh-nums"><span>{matched} {t('do zmiany','eligible')}</span><span>{other} {t('bez zmian','unchanged')}</span></div>
          <div className="sh-sum"><div>
            <b data-testid="parcel-delta">{amount(pick.subtotal,0)}</b>
            <small>{t('mniej w ciągu 30 dni','less over 30 days')}</small>
          </div><div>
            <b>{amount(pick.delta)}</b>
            <small>{t('mniej na paczce','less per parcel')}</small>
          </div></div>
          <small className="sh-note">{t('Szacunek netto przed kosztami wdrożenia i obsługi. Zmianę zatwierdza magazyn po sprawdzeniu zabezpieczenia.','Net estimate before setup and support. Warehouse staff check protection and approve the change.')}</small>
        </div>
      </div>
      <div className="sh-explain">
        <details data-testid="parcel-prices">
          <summary><Box size={18}/>{t('Skąd ta różnica?','Where does the difference come from?')}<ChevronDown size={18}/></summary>
          <div>
            <p>{t('Dane o zamówieniach i wymiarach z magazynu łączymy z umową kurierską oraz kosztami z ERP lub A4G. Po uzgodnieniu dostępu do tych danych B-AI powtarza analizę przy kolejnych wysyłkach.','With access configured, B-AI combines warehouse measurements and orders with the carrier contract and cost data from your ERP or A4G. It repeats the analysis as new shipments arrive.')}</p>
            <table><caption>{t('Koszty netto w przykładowej umowie','Net costs under the sample contract')}</caption>
              <thead><tr><th scope="col">{t('Na paczkę','Per parcel')}</th><th scope="col">54 cm</th><th scope="col">46 cm</th></tr></thead>
              <tbody>{lines.map(([k,label])=><tr key={k}><th scope="row">{label}</th><td>{amount(plan.current[k])}</td><td>{amount(pick.price[k])}</td></tr>)}</tbody>
            </table>
            <p>{t('Dla paczek do 5 kg bok powyżej 50 cm kosztuje dodatkowo 3,40 zł. Zysk na opakowaniu i przewozie pomniejszamy o 30 sekund pracy przy stawce 36 zł/h oraz zmianę ryzyka szkody z 0,4% do 0,6% przy koszcie 150 zł.','In the up-to-5 kg band, a side over 50 cm adds PLN 3.40. Packaging and freight savings are reduced by 30 seconds of labour at PLN 36/hour and a damage risk increase from 0.4% to 0.6% at PLN 150 per incident.')}</p>
          </div>
        </details>
        <details data-testid="parcel-reasons">
          <summary><ShieldCheck size={18}/>{t('Dlaczego te 60 paczek zostaje bez zmian?','Why keep 60 parcels unchanged?')}<ChevronDown size={18}/></summary>
          <div>
            <ul>{([[weightOrSize,t('Większy towar z ochroną nie mieści się w nowym kartonie.','Larger goods with padding do not fit.')],[protection,t('Delikatna zawartość wymaga innego zabezpieczenia.','Fragile items need special protection.')],[incomplete,t('Brakuje pomiaru towaru. Magazyn dostaje listę do uzupełnienia.','Measurements are missing. The warehouse gets a list to complete.')]] as const).map(([v,s])=><li key={v}><b>{v}</b>{s}</li>)}</ul>
          </div>
        </details>
        <details data-testid="parcel-fit">
          <summary><CircleCheck size={18}/>{t('Jak B-AI wybrał rozmiar?','How did B-AI choose this size?')}<ChevronDown size={18}/></summary>
          <div>
            <p>{t('Do wymiarów towaru B-AI dodaje 1 cm ochrony z każdej strony. Sprawdza wymiary wewnętrzne kartonu, a opłatę kuriera liczy według zewnętrznych.','B-AI allows 1 cm of padding on all sides. It checks fit against the inside of the carton and uses the outside for the carrier charge.')}</p>
            <ul>{plan.candidates.map(c=><li key={c.carton.outside[0]}><b>{dimensionLabel(c.carton.outside)}</b><span>{c.eligible?amount(c.price.total)+(c===pick?t(' · najlepsza cena',' · best price'):''):t('Za mało miejsca na ochronę','Not enough space for padding')}</span></li>)}</ul>
          </div>
        </details>
      </div>
      <div className="sh-cta">
        <button className="day-light" type="button" onClick={inspect} data-testid="parcel-scene">{t('Pokaż na planszy','View on canvas')}<ArrowRight size={17}/></button>
        <button className="day-outline" type="button" disabled={busy} onClick={()=>ask(t('Jak B-AI z A4G może wykryć tańsze opakowania na podstawie historii moich wysyłek?','How could B-AI use A4G and my shipping history to find lower-cost packaging?'))}><MessageCircle size={16}/>{t('Zapytaj o swoje wysyłki','Ask about your shipments')}</button>
        <a className="day-link" href="#wdrozenie" onClick={()=>choose('parcels')}>{t('Plan wdrożenia dla wysyłek','Shipping implementation plan')}</a>
      </div>
    </div>
  </section>
}
