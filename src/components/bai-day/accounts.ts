// An illustrative net quote. All computations use PLN cents before aggregation.
// Empty and malformed values are unknowns. A literal zero remains a real input.
export type PairKey = 'box'|'fill'|'minutes'|'shipping'|'fuel'|'extra'|'risk'|'loss'
export type Option = Record<PairKey,string>
export type Assumptions = {
  pack: [Option, Option]
  volume: string
  rate: string
  setup: string
  annual: string
}
export const sample:Assumptions = {
  volume:'240', rate:'36', setup:'2400', annual:'480',
  pack:[
    {box:'3.10',fill:'1.40',minutes:'2.5',shipping:'12.60',fuel:'0.80',extra:'3.40',risk:'0.4',loss:'150'},
    {box:'2.40',fill:'0.95',minutes:'3',shipping:'12.60',fuel:'0.80',extra:'0',risk:'0.6',loss:'150'},
  ],
}
export const fields = {
  box:['Karton','Carton'], fill:['Wypełnienie','Filler'], minutes:['Pakowanie w minutach','Packing time in minutes'],
  shipping:['Usługa przewozowa','Delivery service'], fuel:['Dopłata paliwowa','Fuel surcharge'],extra:['Gabaryt i inne dopłaty','Size and other surcharges'],
  risk:['Odsetek uszkodzeń (%)','Damage rate (%)'],loss:['Koszt jednej szkody','Cost per damaged item'],
} as const
export const fieldIds = Object.keys(fields) as PairKey[]
export const commonFields = {
  volume:['Paczki w tym kartonie na miesiąc','Parcels in this carton per month'],
  rate:['Godzina pracy (zł)','Hourly cost (PLN)'],
  setup:['Uruchomienie (zł)','One-time setup (PLN)'],
  annual:['Obsługa roczna (zł)','Annual support (PLN)'],
} as const
export const sharedIds=Object.keys(commonFields) as (keyof typeof commonFields)[]
export function inputNumber(raw:string, field:string):number|null {
  const clean=raw.trim().replace(',','.')
  const whole=field==='volume'
  if (!(whole?/^\d{1,7}$/:/^(?:\d{1,8}(?:\.\d{1,2})?|\.\d{1,2})$/).test(clean)) return null
  const val=Number(clean)
  if (val > (field==='risk'?100:field==='minutes'?1440:whole?1000000:field==='rate'?10000:field==='loss'?1000000:field==='setup'||field==='annual'?10000000:50000)) return null
  return val
}
const cents=(n:number)=>Math.round(n*100)
function perBox(option:Option, rate:number) {
  const num=(key:PairKey)=>inputNumber(option[key], key) as number
  const labour=Math.round(cents(rate)*num('minutes')/60)
  const expected=Math.round(cents(num('loss'))*cents(num('risk'))/10000)
  const carriage=cents(num('shipping'))+cents(num('fuel'))+cents(num('extra'))
  const material=cents(num('box'))+cents(num('fill'))
  return {labour,expected,carriage,material,total:material+labour+carriage+expected}
}
export function annualResult(volume:number, unitDelta:number, setup:number, annual:number) {
  const affected=volume*12
  const gross=affected*unitDelta
  return {affected,gross,first:gross-setup-annual,later:gross-annual}
}
export function estimate(data:Assumptions) {
  if (sharedIds.some(key=>inputNumber(data[key],key)===null) ||
    data.pack.some(option=>fieldIds.some(key=>inputNumber(option[key],key)===null))) return null
  const rate=inputNumber(data.rate,'rate')!
  const before=perBox(data.pack[0],rate)
  const after=perBox(data.pack[1],rate)
  const difference=before.total-after.total
  const volume=Number(data.volume)
  const setup=cents(inputNumber(data.setup,'setup')!)
  const annual=cents(inputNumber(data.annual,'annual')!)
  const vary=(amount:number,diff=difference)=>annualResult(amount,diff,setup,annual)
  const damageSensitivity=Math.round(cents(inputNumber(data.pack[1].loss,'loss')!) *
    (Math.min(100,inputNumber(data.pack[1].risk,'risk')!+1))/100)-after.expected
  const result={before,after,volume,setup,annual,difference,...vary(volume),
    low:vary(Math.floor(volume*.8)),high:vary(Math.ceil(volume*1.2)),
    extraDamage:vary(volume,difference-damageSensitivity),
    breakEven: difference>0?Math.ceil((setup+annual)/difference):null}
  if (![result.first,result.later,result.high.gross,result.extraDamage.first].every(Number.isSafeInteger)) return null
  return result
}

// This mock carrier uses measured length, not a volumetric-weight divisor.
// Charges for a non-standard item and damage claims are independent.
export type Manifest = {
  id:string; dimensions:[number,number,number]; kg:number; service:'courier'|'return'
  special:boolean; billed:number; dispute:boolean
}
export const parcels:Manifest[] = [
  {id:'P-318',dimensions:[54,38,30],kg:3.3,service:'courier',special:false,billed:1680,dispute:false},
  {id:'P-319',dimensions:[46,35,26],kg:3.3,service:'courier',special:false,billed:1680,dispute:false},
  {id:'P-320',dimensions:[40,30,22],kg:1.6,service:'return',special:false,billed:800,dispute:true},
]
export function quote(row:Manifest) {
  if (!(row.kg>0 && row.kg<=5 && row.dimensions.every(n=>n>0&&n<=60))) return null
  const service=row.service==='courier'?1260:800
  const fuel=row.service==='courier'?80:0
  const size=Math.max(...row.dimensions)>50?340:0
  const extra=row.special?500:0
  return {service,fuel,size,extra,total:service+fuel+size+extra}
}
export function reconcile(items:Manifest[],total:number) {
  const checked=items.map(p=>({p,price:quote(p)}))
  if (!items.length||checked.some(line=>line.price===null)||!Number.isSafeInteger(total)) return null
  const billed=items.reduce((sum,p)=>sum+p.billed,0)
  const expected=checked.reduce((sum,line)=>sum+line.price!.total,0)
  return {billed,expected,amount:total,mathError:total-billed,difference:billed-expected,
    flagged:checked.filter(line=>line.price!.total!==line.p.billed).map(line=>line.p.id)}
}
// This pair includes one settled return. All amounts in this section are whole net PLN.
export const campaigns = [
  { ref:'K-01', label:['Pozyskanie','Acquisition'], sales:42000, refunds:9000, cost:23900, delivery:2700, spend:5000 },
  { ref:'K-02', label:['Powroty','Returning customers'], sales:32000, refunds:2000, cost:17700, delivery:1900, spend:4500 },
] as const
export function contribution(row:typeof campaigns[number]) {
  return row.sales-row.refunds-row.cost-row.delivery-row.spend
}
export const suppliers = [
  {name:'A',price:39,fee:90,min:20,stock:34,days:4,terms:7,returns:0},
  {name:'B',price:41,fee:25,min:10,stock:20,days:1,terms:30,returns:14},
  {name:'C',price:37,fee:0,min:10,stock:4,days:8,terms:14,returns:7},
]
export const purchase=(row:typeof suppliers[number],needed=12)=>({
  units:Math.max(row.min,needed),
  available:row.stock>=Math.max(row.min,needed),
  cash:Math.max(row.min,needed)*row.price+row.fee,
  exceeds:Math.max(row.min-needed,0),
})
