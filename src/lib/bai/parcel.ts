// Public, synthetic dispatches. Dimensions in cm, fixed orientation, costs
// in PLN cents. The example uses one contract and one incumbent carton.
export type Size=readonly [number,number,number]
type Shipment={id:string; load:Size|null; kg:number; protection:'usual'|'special'}
export type Carton={
  outside:Size; inside:Size; material:number; seconds:number; lossPerThousand:number
}
type Rate={base:number; threshold:number; fee:number; maxWeight:number; wage:number; loss:number}
export const contract:Rate={base:1340,threshold:50,fee:340,maxWeight:5,wage:3600,loss:15000}
export const cartons:Carton[]=[
  {outside:[54,38,30],inside:[53,37,29],material:450,seconds:150,lossPerThousand:4},
  {outside:[44,32,24],inside:[43,31,23],material:295,seconds:180,lossPerThousand:7},
  {outside:[46,35,26],inside:[45,34,25],material:335,seconds:180,lossPerThousand:6},
  {outside:[49,36,28],inside:[48,35,27],material:415,seconds:165,lossPerThousand:5},
]
function batch(start:number,n:number,load:Size|null,protection:Shipment['protection']='usual'):Shipment[]{
  return Array.from({length:n},(_,i)=>({id:'S-'+(start+i),kg:3.3,load,protection}))
}
export const historySample=[
  ...batch(1001,240,[42,31,22]),
  ...batch(1241,36,[50,34,24]),
  ...batch(1277,14,[42,31,22],'special'),
  ...batch(1291,10,null)
]
const padding=1 // on each face, inside the carton
export const fit=(load:Size,carton:Carton)=>load.every((v,i)=>v+padding*2<=carton.inside[i])
export function quote(c:Carton,r:Rate){
  const fee=Math.max(...c.outside)>r.threshold?r.fee:0
  const labour=Math.round(c.seconds*r.wage/3600)
  const risk=Math.round(c.lossPerThousand*r.loss/1000)
  const {material}=c
  return {material,labour,fee,risk,shipping:r.base,total:r.base+material+labour+fee+risk}
}
// Select the most common standard load. Only that group enters the
// projection. Mismatches and duplicate events never inflate the total.
export function assessShipments(events:Shipment[],rate=contract,stock=cartons){
  const [present,...choices]=stock
  const current=quote(present,rate)
  const unique=new Map<string,Shipment|null>()
  for(const s of events){
    const previous=unique.get(s.id)
    if(previous===undefined) unique.set(s.id,s)
    else if(previous&&(previous.kg!==s.kg||previous.protection!==s.protection||
      previous.load?.join()!==s.load?.join())) unique.set(s.id,null)
  }
  const summary={matched:0,weightOrSize:0,protection:0,incomplete:0}
  const groups=new Map<string,{load:Size;count:number}>()
  for(const row of unique.values()){
    if(!row?.id||!row.load||row.load.some(n=>!Number.isFinite(n)||n<=0)||
      !Number.isFinite(row.kg)||row.kg<=0){summary.incomplete++;continue}
    if(row.protection!=='usual'){summary.protection++;continue}
    if(row.kg>rate.maxWeight||!fit(row.load,present)){summary.weightOrSize++;continue}
    const key=row.load.join('x')
    const group=groups.get(key)??{load:row.load,count:0}
    group.count++
    groups.set(key,group)
  }
  const [most,...other]=Array.from(groups.values()).sort((a,b)=>b.count-a.count)
  const load=most?.load??null
  summary.matched=most?.count??0
  summary.weightOrSize+=other.reduce((s,g)=>s+g.count,0)
  const share=unique.size?Math.round(summary.matched/unique.size*100):0
  const candidates=choices.map(carton=>{
    const price=quote(carton,rate)
    const delta=current.total-price.total
    return {carton,price,delta,eligible:!!load&&fit(load,carton),subtotal:delta*summary.matched}
  })
  const recommendation=candidates.filter(c=>c.eligible&&c.delta>0).sort((a,b)=>b.subtotal-a.subtotal)[0]??null
  return {total:unique.size,share,load,current,present,summary,candidates,recommendation}
}
export const shipmentPlan=assessShipments(historySample)
export const dimensionLabel=(size:Size)=>size.join(' × ')+' cm'
