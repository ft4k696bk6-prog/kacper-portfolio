import {useEffect,useMemo,useRef,useState} from 'react'
import {
  ChartArea,ChartColumn,ChartLine,ChartNoAxesCombined,ChartPie,ChartSpline,ChartNoAxesGantt,ChartNetwork,
  ChevronDown,ChevronRight,ChevronLeft,Check,Grid3X3,LayoutGrid,Radar,Search,
} from 'lucide-react'
import {gallery,families,type Family,type Design} from '@/lib/bai/gallery'
import {type Card,type Days,maxCards,metrics,metricKeys,label,newCard,titleOf} from '@/lib/bai/board'
import {suitsDesk} from '@/lib/bai/desks'
import {useDay} from '@/components/bai-day/shared'
import type {Role} from '@/components/bai-day/model'
import {Dialog} from '../Dialog'
import {colours} from '../Charts'
import {Plot,designFor} from './Plot'
import {designTitle,titles} from './names'

const icons={area:ChartArea,bar:ChartColumn,line:ChartLine,composed:ChartNoAxesCombined,pie:ChartPie,
  radial:ChartNoAxesGantt,radar:Radar,sankey:ChartNetwork,heatmap:Grid3X3}
const picks=['r-area-gradient-area-variant','r-bar-hatched-variant','r-line-glowing-desktop','r-composed-gradient-variant',
  'r-sankey-base','r-radar-base','r-pie-padded','r-heatmap-rounded-cells','r-radial-semi-variant']
type Availability = 'all'|'ready'|'preview'
const designNumbers=new Map(gallery.map((entry,i)=>[entry.id,String(i+1).padStart(3,'0')]))
const pageSize=6
const normal=(s:string)=>s.toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/\p{Diacritic}/gu,'')
export type GalleryProps={
  card:Card;cards?:Card[];days:Days;today:number;en:boolean;job:Role
  save:(card:Card)=>void;close:()=>void
}
export default function Gallery({card,cards,days,today,en,job,save,close}:GalleryProps){
  const {still,t}=useDay()
  const [item,selectCard]=useState(card)
  const [pending,chooseTarget]=useState<Design>()
  const current=designFor(item)
  const [family,select]=useState<Family|'all'>(current?.family||'all')
  const [availability,choose]=useState<Availability>('all')
  const [filter,search]=useState('')
  const [page,go]=useState(0)
  const grid=useRef<HTMLDivElement>(null)
  const list=useMemo(()=>{
    const q=normal(filter.trim())
    const matches=gallery.filter(d=>(family==='all'||d.family===family)&&(availability==='all'||(availability==='preview')===!!d.loading)&&
      normal([d.key,designTitle(d,en),...titles[d.family],d.family,'#'+designNumbers.get(d.id)].join(' ')).includes(q))
    if(family!=='all')return matches
    const order=(entry:Design)=>{
      const i=picks.indexOf(entry.id)
      return i<0?entry.loading?999:90:i
    }
    return matches.sort((a,b)=>order(a)-order(b))
  },[filter,en,family,availability])
  const pages=Math.ceil(list.length/pageSize)
  const swatch=useMemo(()=>colours(item.colour),[item.colour])
  const available=metricKeys.filter(metric=>suitsDesk(job,{days,cards:[newCard(metric,1)]})&&(metric!=='custom'||card.metric==='custom'||cards?.some(c=>c.metric===metric)))
  function changePage(next:number){
    go(next)
    if(grid.current)grid.current.scrollTop=0
  }
  useEffect(()=>{
    const area=grid.current
    if(area)area.scrollTop=0
  },[filter,family,availability])
  const sample=list.slice(page*pageSize,page*pageSize+pageSize)
  const matches=cards?.filter(c=>c.metric===item.metric)??[]
  function applyTemplate(entry:Design,target?:Card){
    // Inside the editor the draft already identifies a card. From the
    // dashboard, keep every setting of the exact widget chosen by the user.
    if(cards&&!target&&(matches.length>1||(!matches.length&&cards.length>=maxCards))){
      chooseTarget(entry)
      return
    }
    const original=target??matches[0]
    const base=!cards?item:original?.metric===item.metric?original:original?
      {...newCard(item.metric,original.id),size:original.size}
      :newCard(item.metric,Math.max(...cards.map(c=>c.id))+1)
    save({...base,variant:entry.id,style:entry.style})
  }
  if(pending&&cards){
    const replace=!matches.length
    return <Dialog key="target" en={en} close={()=>chooseTarget(undefined)} type="ba-ga-picker"
      title={replace?t('Który wykres zastąpić?','Which chart should we replace?'):t('Wybierz wykres','Choose a chart')}>
      <p>{replace?t('Masz już osiem wykresów. Wybierz miejsce na nowy wykres.','You have eight charts. Choose a place for the new one.')
        :t('Kilka wykresów korzysta z tych danych. Wybierz jeden, aby zmienić jego wygląd.','Several charts use this data. Choose the one to restyle.')}</p>
      <div className="ba-ga-next"><ChartSpline/><span>{label(metrics[item.metric].title,en)} · {designTitle(pending,en)}</span></div>
      <div data-testid="gallery-targets" className="ba-ga-targets">
        {(replace?cards:matches).map(c=><button type="button" key={c.id} data-apply-to={c.id}
          onClick={()=>applyTemplate(pending,c)}>
          <span>{String(cards.indexOf(c)+1).padStart(2,'0')}</span>
          <div><b>{titleOf(c,en)}</b>
            <small>{label(metrics[c.metric].title,en)}{c.total?' · '+c.total.toLocaleString(en?'en-GB':'pl-PL'):''}</small>
          </div><ChevronRight/>
        </button>)}
      </div>
      <p>{t('Przed zapisaniem zobaczysz podgląd.','You can preview the result before saving.')}</p>
      <button type="button" className="ba-outline" onClick={()=>chooseTarget(undefined)}><ChevronLeft/>{t('Wróć do galerii','Back to gallery')}</button>
    </Dialog>
  }
  return <Dialog en={en} close={close} title={t('Galeria wykresów','Chart gallery')} type="ba-registry">
    <div className="ba-ga-top">
      <span className="ba-ga-signature"><ChartSpline/>{t('Wzory','Templates')} <b>{gallery.length}</b></span>
      <label className="ba-ga-select">
        <span>{titleOf(item,en)}</span><ChevronDown/>
        <select value={item.metric} aria-label={t('Dane galerii','Gallery data')} onChange={e=>{
          const metric=available.find(v=>v===e.target.value)
          if(metric)selectCard(cards?.find(c=>c.metric===metric)??(metric===card.metric?card:{...newCard(metric,card.id),size:card.size}))
        }}>{available.map(metric=><option key={metric} value={metric}>{!cards&&metric===card.metric?titleOf(card,en):label(metrics[metric].title,en)}</option>)}</select>
      </label>
      <div className="ba-ga-search"><Search/>
        <input aria-label={t('Szukaj wzoru','Search templates')} placeholder={t('Szukaj wzoru…','Search templates…')} value={filter}
          onChange={e=>{search(e.target.value);go(0)}}/>
      </div>
      <label className="ba-ga-select ba-ga-engine">
        <span>{availability==='all'?t('Wszystkie wzory','All templates'):availability==='ready'?t('Do panelu','For dashboard'):t('Tylko podgląd','Preview only')}</span><ChevronDown/>
        <select value={availability} aria-label={t('Dostępność wzoru','Template availability')} onChange={e=>{choose(e.target.value as Availability);go(0)}}>
          <option value="all">{t('Wszystkie wzory','All templates')}</option><option value="ready">{t('Do panelu','For dashboard')}</option><option value="preview">{t('Tylko podgląd','Preview only')}</option>
        </select>
      </label>
    </div>
    <div className="ba-ga-body">
      <div className="ba-ga-tags" role="group" aria-label={t('Rodzaje wykresów','Chart families')}>
        {(['all',...families] as const).map(f=>{
          const Icon=f==='all'?LayoutGrid:icons[f]
          return <button type="button" key={f} onClick={e=>{
            select(f);go(0)
            e.currentTarget.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
          }} aria-pressed={f===family} data-family={f}><Icon/>{f==='all'?t('Wszystkie','All'):label(titles[f],en)}</button>
        })}
      </div>
      <div ref={grid} className="ba-ga-grid" data-testid="gallery">
        {sample.map(d=>{
          const name=designTitle(d,en)
          return <div className="ba-ga-preview" key={d.id} data-family={d.family} data-selected={current?.id===d.id}>
            <div className="ba-ga-label"><b>{name}</b>{current?.id===d.id&&<Check/>}<span>{'#'+designNumbers.get(d.id)}</span></div>
            <div aria-hidden="true" inert className="ba-ga-drawing">
              <Plot compact key={d.id+item.metric} entry={d} card={item} days={days} today={today} shades={swatch} en={en} still={!d.loading||still}/>
            </div>
            <button type="button" data-variant={d.id} onClick={()=>applyTemplate(d)} disabled={d.loading}>
              {d.loading?t('Wyłącznie podgląd','Preview only'):label(titles[d.family],en)}
              <span>{d.loading?'':t('Wybierz','Use')}<ChevronRight/></span>
            </button>
          </div>
        })}
        {!sample.length&&<div className="ba-ga-empty">
          <p>{t('Nie ma takiego wzoru w tym zestawie.','No templates match this filter.')}</p>
          <button type="button" className="ba-outline" onClick={()=>{select('all');search('');go(0);choose('all')}}>{t('Wyczyść filtry','Clear filters')}</button>
        </div>}
      </div>
    </div>
    <div className="ba-ga-base">
      <p>{t('Dane przykładowe','Sample data')} · {days} {t('dni','days')} · {list.length} {t('wyników','results')}</p>
      <div>
        <button type="button" disabled={!page} aria-label={t('Poprzednie wzory','Previous templates')} onClick={()=>changePage(page-1)} data-testid="previous-designs"><ChevronLeft/></button>
        <span aria-live="polite">{Math.min(page+1,pages)} / {pages}</span>
        <button type="button" disabled={page+1>=pages} aria-label={t('Następne wzory','Next templates')} onClick={()=>changePage(page+1)} data-testid="next-designs"><ChevronRight/></button>
      </div>
    </div>
  </Dialog>
}
