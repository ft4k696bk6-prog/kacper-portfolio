import { useId, useState } from 'react'
import {
  AppWindow, Boxes, Building2, CalendarDays, Camera, Check, ChevronDown, ChevronRight, CircleDollarSign,
  ClipboardCheck, ContactRound, Factory, FileSignature, FileText, Headphones, LayoutGrid, Mail, Megaphone,
  MessageCircle, MessageCircleMore, PackageOpen, Pencil, Phone, Receipt, Search, ShoppingBag, Store, Truck,
  UsersRound, Wallet, WalletCards, Warehouse, Workflow,
} from 'lucide-react'
import { type Board, type Card, type Days, isCurrency, label, titleOf } from '@/lib/bai/board'
import { chartData, format } from '@/lib/bai/data'
import { type Origin, processNotes, sourcesOf } from '@/lib/bai/origins'
import { Mark } from './Brands'
import { Dialog } from './Dialog'
import { palette } from './Charts'
import './origins.css'

const mark:Record<Origin,[typeof Mail,string]>={
  email:[Mail,'#91bdff'], instagram:[Camera,'#ff84be'], messenger:[MessageCircleMore,'#a297ff'],
  shop:[ShoppingBag,'#6de5c6'], market:[Store,'#ffad76'], crm:[ContactRound,'#a3adff'], retail:[Building2,'#78d8ff'],
  wallet:[Wallet,'#bcacff'], google:[WalletCards,'#7cdaff'], calendar:[CalendarDays,'#9bafff'],
  website:[AppWindow,'#96c3ff'], phone:[Phone,'#77d6bb'], production:[Factory,'#aeb4ff'], warehouse:[Warehouse,'#6de2c0'],
  manual:[Pencil,'#ffca91'], helpdesk:[Headphones,'#acafff'], courier:[Truck,'#feac78'],
  supplier:[Boxes,'#71c6ff'], fiscal:[CircleDollarSign,'#71dcb7'], ads:[Megaphone,'#ff83b7'],
  application:[UsersRound,'#c0abff'], social:[MessageCircle,'#9a9fff'], facebook:[MessageCircle,'#95b3ff'], whatsapp:[Phone,'#81e4b7'],
  meta:[Megaphone,'#a4bcff'], search:[Search,'#ffc980'], ksef:[FileText,'#a59aff'], pos:[Receipt,'#f9ad7e'],
  returns:[PackageOpen,'#78c7ff'], contract:[FileSignature,'#a7a4ff'], booking:[ClipboardCheck,'#6de0d4'],
}
function Brand({which}:{which:Origin}){
  const [Icon,hue]=mark[which]
  const common={instagram:'instagram',facebook:'facebook',email:'gmail',google:'google',wallet:'apple',messenger:'messenger',whatsapp:'whatsapp',meta:'meta',search:'googleads'} as const
  const name=common[which as keyof typeof common]
  return <i data-logo={name} className="ba-provider"  style={{'--hue':hue} as Record<string,string>} aria-hidden>{name?<Mark name={name}/>:<Icon/>}</i>
}

type Preview={en:boolean; days:Days;card:Card;open:()=>void}
export function SourceBar({card,en,days,open}:Preview){
  const incoming=sourcesOf(card,days,en)
  const names=incoming.map(v=>v.label).join(' · ')
  return <button type="button" className="ba-sources" onClick={open}
    aria-label={(en?'Show data sources for ':'Pokaż źródła danych dla ')+titleOf(card,en)+' · '+names} aria-haspopup="dialog">
    <span className="ba-badges">{incoming.map(v=><Brand which={v.key} key={v.key}/>)}</span>
    <span className="ba-channel-names">{names}</span>
    <ChevronRight className="ba-source-arrow" aria-hidden/>
  </button>
}
export function sourceCount(board:Board){
  return new Set(board.cards.flatMap(c=>sourcesOf(c,board.days,false).map(s=>s.key))).size
}

// A labelled fork on each side of the common total. The same paths rotate on
// narrow screens. Motion is decorative, the values and the table stand alone.
function Lines({ink,side,pick=-1}:{ink:string[];side:'in'|'out';pick?:number}){
  const id=useId().replace(/:/g,'')
  return <svg viewBox="0 0 100 200" className={'ba-branches ba-branches-'+side} preserveAspectRatio="none" aria-hidden="true">
    {ink.map((hue,i)=>{
      const y=200*(i+.5)/ink.length
      const d=side==='in'?'M0 '+y+' C48 '+y+' 49 100 100 100':'M0 100 C51 100 52 '+y+' 100 '+y
      const g='wire'+id+i
      return <g key={i} data-on={pick<0||pick===i} style={{'--wait':(-i*.5+(side==='in'?0:1))+'s'} as Record<string,string>}>
        <linearGradient id={g} x1={0} x2={100} gradientUnits="userSpaceOnUse">
          <stop stopColor={side==='in'?hue:'#988dff'}/><stop offset="1" stopColor={side==='in'?'#86acff':hue}/>
        </linearGradient>
        <path d={d} stroke={'url(#'+g+')'} vectorEffect="non-scaling-stroke" strokeWidth="1.25" opacity=".6" fill="none"/>
        <path d={d} pathLength={100} stroke={hue} vectorEffect="non-scaling-stroke" strokeWidth="2.6" fill="none" className="ba-flow-dot"/>
      </g>
    })}
  </svg>
}

type FlowProps={board:Board;en:boolean;start:number;close:()=>void}
export function OriginFlow({board,en,start,close}:FlowProps){
  const t=(pl:string,eg:string)=>en?eg:pl
  const [cardId,pick]=useState(start)
  const [selected,focus]=useState(-1)
  const card=board.cards.find(c=>c.id===cardId)??board.cards[0]
  const data=chartData(card,board.days,en)
  const sources=sourcesOf(card,board.days,en,data)
  const chosen=sources[selected]
  const count=(n:number)=>format(n,en,isCurrency(card.metric))
  const shades=[palette[card.colour],...['#80c1ff','#63daba','#ffac75','#fb87ac'].filter(c=>c!==palette[card.colour])]
  const total=chosen?.total??data.total
  const title=titleOf(card,en)
  return <Dialog en={en} close={close} title={t('Skąd są te liczby?', 'Where do the numbers come from?')} type="ba-flowbox">
    <div className="ba-flow-content">
      <div className="ba-flow-filters"><label>
        <LayoutGrid aria-hidden/><select aria-label={t('Wybierz wykres','Select chart')} value={card.id} onChange={e=>{pick(Number(e.target.value));focus(-1)}}>
          {board.cards.map((v,i)=><option value={v.id} key={v.id}>{i+1}. {titleOf(v,en)}</option>)}
        </select><ChevronDown aria-hidden/>
      </label>
      <span>{t('Dane przykładowe','Sample data')} · {board.days} {t('dni','days')}</span>
      </div>
      <div className="ba-flow-canvas" key={card.id}>
        <div className="ba-flow-inputs" role="group" aria-label={t('Zawęź do źródła','Filter by source')}>
          {sources.map((s,i)=><button type="button" key={s.key} onClick={()=>focus(i===selected?-1:i)}
            aria-pressed={i===selected} data-dim={!!chosen&&i!==selected} className="ba-flow-node">
            <Brand which={s.key}/>
            <span>{s.label}<b>{count(s.total)}</b></span>
            {selected===i?<Check/>:<ChevronRight/>}
          </button>)}
        </div>
        <Lines side="in" pick={chosen?selected:-1} ink={sources.map(s=>mark[s.key][1])}/>
        <div className="ba-flow-hub" aria-live="polite">
          <div className="ba-flow-orbit"><img src="/bai/orbit.svg" width="56" height="56" alt="B-AI"/></div>
          <strong data-source-total={total}>{count(total)}</strong>
          <span>{chosen?.label??title}</span>
        </div>
        <Lines side="out" ink={shades.slice(0,data.series.length)}/>
        <div className="ba-flow-outputs">{data.series.map((s,i)=>{
          const v=chosen?chosen.parts[i]:s.total
          return <div key={s.name} className="ba-flow-node">
            <span>{s.name}<b data-source-value={v}>{count(v)}</b></span>
            <span className="ba-flow-fill" aria-hidden><i style={{width:total?100*v/total+'%':'0%',background:shades[i]}}/></span>
          </div>
        })}</div>
      </div>
      <div className="ba-flow-instruction">
        <Workflow aria-hidden/>
        {!chosen?<span>{t('Wybierz źródło, żeby zobaczyć jego udział w wyniku.','Select a source to see its contribution to the total.')}</span>
        :<button type="button" onClick={()=>focus(-1)}>{t('Pokaż wszystkie źródła','Show all sources')} · {count(data.total)}</button>}
      </div>
      <div className="ba-flow-explanation">
        <h3>{title}</h3>
        <p>{label(processNotes[card.metric],en)}</p>
        <p>{card.total?t('Suma podana w edytorze. Podział między źródła jest symulacją.','The editor supplied the total. The breakdown is simulated.'):t('Przykład bez podłączania kont. Zakres danych i uprawnienia ustalamy przed wdrożeniem.','Sample data with no connected accounts. Data scope and access are agreed before setup.')}</p>
      </div>
      <details className="ba-matrix">
        <summary>{t('Sprawdź wyliczenie','Check the numbers')}<ChevronDown aria-hidden/></summary>
        <div tabIndex={0} role="region" aria-label={t('Podział między kanały','Channel breakdown')}>
          <table>
            <thead><tr><th scope="col">{t('Źródło','Source')}</th>{data.series.map(v=><th key={v.name} scope="col">{v.name}</th>)}
              <th scope="col">{t('Suma','Total')}</th></tr></thead>
            <tbody>{sources.map((s,i)=><tr key={s.key} data-on={i===selected}><th scope="row">{s.label}</th>
              {s.parts.map((v,n)=><td key={n}>{count(v)}</td>)}<td>{count(s.total)}</td></tr>)}</tbody>
            <tfoot><tr><th scope="row">{t('Łącznie','Total')}</th>
              {data.series.map(v=><td key={v.name}>{count(v.total)}</td>)}<td>{count(data.total)}</td></tr></tfoot>
          </table>
        </div>
      </details>
    </div>
  </Dialog>
}
