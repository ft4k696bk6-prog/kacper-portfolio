import {memo,useRef,useState,type PointerEvent} from 'react'
import {ArrowRight,GripHorizontal} from 'lucide-react'
import type {NodeProps} from '@xyflow/react'
import type {Example,Scene} from '@/lib/bai/factory'
import {useDay} from '@/components/bai-day/shared'
import {useExample,type Piece} from './StudioObjects'
import {ServiceMark} from './Brands'
import './overview.css'

// On a tall viewport a pair of tall columns still leaves the entire overview
// reachable. Coordinates are in the same graph as the detailed workstations.
export function overview(stories:Record<Example,Scene>,mini:boolean):Piece[]{
  const width=mini?243:348,height=mini?123:182
  const dx=width+(mini?13:26),dy=height+(mini?15:32)
  return (Object.keys(stories) as Example[]).map((station,i)=>{
    const row=mini?Math.floor(i/2):i<3?0:i<7?1:2
    const col=mini?i%2:i<3?i+.5:i<7?i-3:i-6.5
    return {id:'map-'+station,type:'station',position:{x:col*dx,y:row*dy},data:{index:i,station,mini},
      width,height,ariaLabel:stories[station].title,ariaRole:'group',dragHandle:'.fc-grip'}
  })
}
const keys:Record<Example,string>={
  cases:'case_id',mailroom:'message_id',bill:'parcel_id',packing:'shipment_id',campaign:'order_id',
  stock:'MOQ',hiring:'job_id',quote:'product_id',quality:'batch_id',payments:'payment_id',
}
const accents=['#a6bafa','#80aefe','#f6bc83','#c3acfa','#68dcbb','#78c0f6','#ffac6e','#b59bf7','#e7acf9','#7de6cc']
function model(id:Example,angle:number){return '/bai/work/'+id+'-'+angle+'.webp'}
export const Station=memo(function Station({data:{station='cases',index=0,mini=false}}:NodeProps<Piece>){
  const {t,still}=useDay()
  const {example,stories,enter,tech}=useExample()
  const story=stories[station]
  const value=story.measure
  const hint:Record<Example,string>={
    cases:t('Termin jutro','Due tomorrow'),mailroom:t('3 działy','3 teams'),
    packing:mini?value:t(value+' w 30 dni',value+' over 30 days'),bill:mini?value:t(value+' do sprawdzenia','Check '+value),
    campaign:mini?value:t(value+' po kosztach',value+' after costs'),stock:mini?value:t('Różnica '+value,'Gap of '+value),
    quality:t('3 z 40 szt.','3 of 40 units'),quote:t('Po terminie','Overdue'),hiring:t('Dostęp do CV','CV access'),
    payments:mini?value:t('Brakuje '+value,value+' short')
  }
  const [angle,turn]=useState(0)
  const loaded=useRef(false)
  const active=example===station
  function rotate(e:PointerEvent<HTMLButtonElement>){
    if(still||e.pointerType==='touch'||e.buttons)return
    if(!loaded.current&&!(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData){
      loaded.current=true
      for(const value of [-6,6,-12,12,-18,18,-24,24]){
        const preload=new Image()
        preload.src=model(station,value)
      }
    }
    if(!loaded.current)return
    const rect=e.currentTarget.getBoundingClientRect()
    turn(Math.min(4,Math.max(-4,Math.round(((e.clientX-rect.x)/rect.width-.5)*8)))*6)
  }
  return <div className="fc-place" data-active={active} data-id={station} data-mini={mini} style={{'--tone':accents[index]} as Record<string,string>}>
    <span className="fc-grip" title={t('Przeciągnij kartę','Drag this card')} aria-hidden><GripHorizontal/></span>
    <button className="nodrag" data-testid={'station-'+station} aria-label={story.title+'. '+(tech?story.trace:story.hook)}
      onClick={()=>enter(station)} onPointerMove={rotate} onPointerLeave={()=>turn(0)}>
      <img className="fc-model" width="136" height="136" alt="" draggable={false} src={model(station,still?0:angle)}/>
      <span className="fc-dep">
        <strong>{story.title}</strong>
        {mini?tech?<code>{keys[station]}</code>:<small>{hint[station]}</small>:
          tech?<code>{story.trace}</code>:<span>{story.hook}</span>}
      </span>
      <span className="fc-band">
        <span className="fc-services" aria-hidden>{story.inputs.slice(0,mini?3:4).map(([id],i)=><ServiceMark key={id+i} from={id}/>)}</span>
        {!mini&&<small>{tech?keys[station]:hint[station]}</small>}
        <ArrowRight/>
      </span>
    </button>
  </div>
})
