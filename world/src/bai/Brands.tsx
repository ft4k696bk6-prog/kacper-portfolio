import {Boxes,Calculator,ClipboardList,Factory,FileText,FolderLock,Headphones,MessagesSquare,PackageOpen,Phone,ScanLine,ShoppingBag,Store,Truck,Undo2,Users,CalendarDays,type LucideIcon} from 'lucide-react'
import type {Feed} from '@/lib/bai/factory'
import './brands.css'
import {marks} from './marks'

const symbols:Partial<Record<Feed,LucideIcon>>={
  group:Users,app:ClipboardList,store:ShoppingBag,warehouse:Boxes,courier:Truck,tariff:Calculator,ksef:FileText,
  erp:Factory,returns:Undo2,service:Headphones,scanner:ScanLine,crm:MessagesSquare,calendar:CalendarDays,document:FileText,
  supplier:PackageOpen,phone:Phone,
}
const colours:Record<Feed,string>={
  gmail:'#fb7a72',facebook:'#519dff',instagram:'#ff75b5',group:'#8f99ff',store:'#63e6bf',warehouse:'#ffb67c',
  courier:'#a1dcff',allegro:'#ff8743',shopify:'#aff894',scanner:'#9bafff',tariff:'#86a9ff',erp:'#61e2cb',
  service:'#ffae78',ksef:'#ff9090',returns:'#ff987e',app:'#a893ff',document:'#ffbc69',supplier:'#83b6ff',
  googleads:'#ebc835',meta:'#388bff',phone:'#ffc575',whatsapp:'#60e895',calendar:'#60e8df',crm:'#9db6ff',stripe:'#a9a2ff',
}
export const hue=(from:Feed)=>colours[from]
export function Mark({name}:{name: keyof typeof marks}){
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    {name==='gmail'?<g>
      <path d="M1 6v13.8q0 1.2 1.4 1.2H6V10Z" fill="#4285f4"/>
      <path d="M23 6v13.8q0 1.2-1.4 1.2H18V10Z" fill="#34a853"/>
      <path d="M1 9V5.8a2.6 2.6 0 0 1 4.2-2L12 9l6.8-5.2A2.6 2.6 0 0 1 23 5.8V9l-11 8Z" fill="#ea4335"/>
      <path d="M1 9V5.8a2.6 2.6 0 0 1 4.2-2l.8.6v8.24Z" fill="#c5221f"/>
      <path d="M23 9V5.8a2.6 2.6 0 0 0-4.2-2l-.8.6v8.24Z" fill="#fbbc04"/>
    </g>:name==='googleads'?<g transform="translate(0 1)">
      <path d="M4.6 17 12 4" stroke="#fbbc04" strokeWidth="7.5" strokeLinecap="round"/>
      <path d="M12 4 19.5 17" stroke="#4285f4" strokeWidth="7.5" strokeLinecap="round"/>
      <circle cx="4.6" cy="17" r="3.78" fill="#34a853"/>
    </g>:<path d={marks[name]}/>}
  </svg>
}
export function ServiceMark({from}:{from:Feed}){
  const Icon=symbols[from]||(from==='app'?FolderLock:Store)
  return <span aria-hidden className="fc-icon" data-brand={from} style={{'--ink':hue(from)} as Record<string,string>}>
    {from in marks?<Mark name={from as keyof typeof marks}/>:from==='ksef'?<b>KSeF</b>:<Icon/>}
  </span>
}
