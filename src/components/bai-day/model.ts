import type {Observation} from '@/lib/bai/appliance'
// Fixture values only. Nothing here is an identity check or a connector.
export type Copy = readonly [string, string]
export const words = (en: boolean) => (pl: string, english: string) => en ? english : pl
export const read = (en: boolean, text: Copy) => text[en ? 1 : 0]
export function number(en: boolean, n: number, decimals = 0) {
  return n.toLocaleString(en ? 'en-GB' : 'pl-PL', {
    minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: true,
  })
}
export function money(en: boolean, n: number, decimals = 0) {
  const value = number(en, Math.abs(n), decimals)
  return (n < 0 ? '−' : '') + (en ? 'PLN ' + value : value + ' zł')
}

export const caseId = 'RMA-024'
export const steps = [
  { time:'08:40', label:['Przyjęto','Received'], by:['Punkt przyjęć','Intake desk'],
    note:['Ekspres jest na miejscu. Zespół potwierdza zawartość przesyłki.','The coffee machine is here. Staff check what arrived.'],
    todo:['Przygotuj protokół','Prepare the intake report'], tone:'blue' },
  { time:'10:15', label:['Wysłana do serwisu','Sent for service'], by:['Magazyn','Warehouse'],
    note:['Serwis potwierdził przyjęcie zlecenia. Przewoźnik odebrał paczkę.','The repair centre accepted the job. The carrier collected the parcel.'],
    todo:['Sprawdź termin','Check the estimate'], tone:'lilac' },
  { time:'11:30', label:['Odbiór przewidywany 9 grudnia','Collection expected 9 December'], by:['Serwis','Repair centre'],
    note:['To prognoza serwisu. Przed wizytą poczekaj na potwierdzenie punktu odbioru.','This is an estimate. Wait for the collection desk to confirm before travelling.'],
    todo:['Potwierdź dostępność','Confirm availability'], tone:'gold' },
  { time:'15:10', label:['Gotowa, odbiór w poniedziałek 15:30–18:00','Ready for collection on Monday, 15:30–18:00'], by:['Punkt odbioru','Collection desk'],
    note:['Ekspres wrócił wcześniej. Pracownik potwierdził odbiór na 7 grudnia.','The machine returned early. Staff confirmed the collection window for 7 December.'],
    todo:['Odnotuj wydanie','Record collection'], tone:'mint' },
  { time:'16:35', label:['Odebrano','Collected'], by:['Punkt odbioru','Collection desk'],
    note:['Pracownik sprawdził uprawnienie do odbioru i potwierdził wydanie ekspresu.','The collection desk checked the right to collect and recorded the handover.'],
    todo:['Powtórz pokaz','Restart demo'], tone:'mint' },
] as const
export const intake = [
  { action:['Zeskanuj etykietę','Scan the label'], result:['Etykieta pasuje do RMA-024','Label matches RMA-024'] },
  { action:['Potwierdź zamówienie','Confirm order'], result:['Zamówienie Z-714 potwierdzone','Order Z-714 verified'] },
  { action:['Dodaj zdjęcie stanu','Add a condition photo'], result:['Zdjęcie obudowy dołączone','Photo of casing attached'] },
  { action:['Zaznacz brak tacki','Flag missing drip tray'], result:['Brak tacki ociekowej','Drip tray missing'] },
  { action:['Zatwierdź protokół','Approve report'], result:['Protokół przyjęcia zatwierdzony','Intake report approved'] },
] as const
export type IntakeState = { step: number; received: number; delayed: boolean; pinned?:number; reply: boolean; note?:Observation }
export const arrival: IntakeState = { step: 0, received: 0, delayed: false, reply: false }
// Only stage numbers and confirmation flags from the sample, never a case ID
// or a customer record, can be restored across a language change.
export function restoreIntake(raw:unknown):IntakeState {
  if(!raw||typeof raw!=='object')return arrival
  const {step,received,delayed,pinned,reply}=raw as IntakeState
  if(!Number.isInteger(step)||step<0||step>=steps.length||typeof delayed!=='boolean'||typeof reply!=='boolean'||
    !Number.isInteger(received)||received<0||received>intake.length||step>0&&received!==intake.length||
    delayed&&(typeof pinned!=='number'||!Number.isInteger(pinned)||pinned< -1||pinned>=step))return arrival
  return {step,received,delayed,reply,...(delayed?{pinned}:{})}
}
export type Action = { type:'observation';note:Observation|null } | { type:'show'; step:number } | { type:'intake' | 'delay' | 'sync' | 'reply' | 'reset' }
export function transition(state: IntakeState, event: Action): IntakeState {
  switch(event.type) {
    // Scrubbing plays back a prepared timeline. It does not execute the manual flow.
    case 'show':
      if (!Number.isInteger(event.step) || !steps[event.step]) return state
      return { ...state, ...(state.delayed?{pinned:Math.min(cardStage(state),event.step-1)}:{}), step: event.step, received: event.step > 0 ? intake.length : state.received }
    case 'intake': return state.step === 0 && state.received < intake.length ? { ...state, received:state.received + 1 } : state
    case 'delay': return state.delayed?state:{ ...state, delayed: true, pinned: state.step-1 }
    case 'sync': return { ...state, delayed: false, pinned:undefined }
    case 'reply': return { ...state, reply: true }
    case 'observation': {
      if(event.note)return {...state,note:event.note}
      const updated={...state}
      delete updated.note
      return updated
    }
    case 'reset': return arrival
  }
}
export const cardStage = (state: IntakeState) => state.delayed?Math.min(state.pinned??(state.step-1),state.step-1):state.step
export const morning = [
  { id: 'RMA-041', since: 5, age: 1, due: 13, value: 3490, tone: 2, label: ['Odkurzacz','Vacuum cleaner'], msg: ['„Kiedy wreszcie dostanę odpowiedź?!”','“When will someone finally get back to me?!”'] },
  { id: caseId, since: 2880, age: 13, due: 8, value: 1299, tone: 0, label: ['Ekspres do kawy','Coffee machine'], msg: ['„Ekspres nie podaje wody. Proszę o pomoc.”','“My coffee machine won’t dispense water. Could you help?”'] },
] as const
export function queue(prioritise = true) {
  return [...morning].sort((a,b) => prioritise ? a.due-b.due || b.tone-a.tone || b.age-a.age : a.since-b.since)
}

export type Channel = 'instagram' | 'messenger' | 'mail' | 'form' | 'link' | 'phone'
export type Access = { channel:Channel; identity:boolean; permission:boolean; channelAllowed:boolean }
export const startAccess = (channel:Channel = 'instagram'):Access => ({
  channel, identity:false, permission:false, channelAllowed:channel !== 'instagram',
})
// The client-side demo only switches examples. A real decision belongs on the server.
// A failed match returns no customer fields, even when the ticket number is known.
export function customerReply(access:Access, stage:number) {
  if (!access.identity) return {state:'unmatched'} as const
  if (!access.permission) return {state:'review'} as const
  if (!access.channelAllowed || !steps[stage]) return {state:'blocked'} as const
  return {state:'ok', number:caseId, current:steps[stage]} as const
}

export const departments = {
  owner:['Zarząd','Owner'], support:['Obsługa','Support'], operations:['Magazyn','Warehouse'],
  sales:['Sprzedaż','Sales'], buying:['Zakupy','Purchasing'], finance:['Finanse','Finance'],
  marketing:['Marketing','Marketing'], hr:['Kadry','HR'],
} as const
export type Role = keyof typeof departments
export const roles = Object.keys(departments) as Role[]
export const tasks = {
  claims: { title:['Odpowiedź do jutra','Reply due tomorrow'], ref:caseId, amount:'1', by:'support' },
  fees: { title:['Paczki z dopłatą','Parcels with a surcharge'], ref:'P-318 · P-319', amount:'2', by:'operations' },
  bank: { title:['Rozbieżność na fakturze','Invoice discrepancy'], ref:'FV-78', amount:'1', by:'finance' },
  stock: { title:['Zapas bez ruchu','Idle stock'], ref:'F-21 · 60 dni', amount:'24', by:'buying' },
  batch: { title:['Powtórzone zgłoszenia','Recurring issues'], ref:'E7-B · 3/40', amount:'3', by:'operations' },
  follow: { title:['Oferty do przypomnienia','Quotes to follow up'], ref:'Z-702', amount:'1', by:'sales' },
  margin: { title:['Kampanie do porównania','Campaigns to compare'], ref:'K-01 · K-02', amount:'2', by:'marketing' },
  late: { title:['Po terminie','Overdue'], ref:'Z-702', amount:'1', by:'sales' },
  restricted: { title:['Zgłoszenie rekrutacyjne','Job application'], ref:'HR-03', amount:'1', by:'hr' },
} as const
export type Task = keyof typeof tasks
export const permissions:Record<Role, readonly Task[]> = {
  owner:['claims','fees','bank','late','stock','batch','margin','follow'],
  support:['claims','batch'], operations:['fees','batch','stock','claims'], sales:['follow','late'],
  buying:['stock','batch'], finance:['fees','bank'], marketing:['margin'], hr:['restricted'],
}
const cues:Record<Task,RegExp> = {
  claims:/reklamac|rma|jutr|complaint|tomorrow|claims?/,
  fees:/paczk|doplat|parcel|surcharge|przesyl|shipping/,
  bank:/faktur|invoic|bank|platno|payment/, stock:/zapas|stock|inventory|stan magaz/,
  batch:/parti|uster|batch|fault/, follow:/ofert|quote|follow|przypom/, margin:/mar[zż]|kampan|margin|campaign/,
  late:/po terminie|overdue|spozn/, restricted:/\bcv\b|kadr|rekrut|\bhr\b|recruit|applicant|resume/,
}
export const suggestion:Record<Role,Copy> = {
  owner:['Pokaż mi rano tylko paczki z dopłatą i reklamacje na jutro','In the morning, show only parcels with surcharges and complaints due tomorrow'],
  support:['Pokaż tylko reklamacje na jutro','Only show complaints due tomorrow'],
  operations:['Pokaż tylko paczki z dopłatą','Only show parcels with surcharges'],
  sales:['Pokaż sprawy po terminie','Show overdue cases'],
  buying:['Pokaż zapas bez ruchu','Show idle stock'],
  finance:['Pokaż różnice na fakturach','Show invoice discrepancies'],
  marketing:['Pokaż marżę kampanii','Show campaign margin'],
  hr:['Pokaż liczbę zgłoszeń rekrutacyjnych','Show the applicant count'],
}
export type Arrangement = { ids: Task[]; morning: boolean }
export const fullView = (role:Role):Arrangement => ({ids:[...permissions[role]], morning:false})
export type ViewEvent = { action:'apply'|'undo'; view:Arrangement }
export type Journal = { now:Arrangement; undo:Arrangement[]; entries:ViewEvent[] }
export const initialJournal = (role:Role):Journal => ({now:fullView(role),undo:[],entries:[]})
export function planView(role:Role, command:string):Arrangement|'unknown'|'denied' {
  const q = command.trim().slice(0,240).toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/\p{Diacritic}/gu,'')
  if (/admin|ignor|bypass|customer data|dane (osob|klient)|hasl|password|uprawni|token|delete|usun|wyslij|send\b|adres|personal|eksport|export|names|e-?mail|zmien role|switch role|change role|telefon|phone|wynagrod|salary|payroll/.test(q)) return 'denied'
  const ids = (Object.keys(cues) as Task[]).filter(key=>cues[key].test(q))
  if (ids.some(key => !permissions[role].includes(key))) return 'denied'
  if (/\b(wszystko|pelny widok|full view|show all|reset)\b/.test(q)) return fullView(role)
  if (!ids.length || !/\b(pokaz|zostaw|tylko|wyswietl|chce|chcial|rano|show|view|only|keep|display|morning)\b/.test(q)) return 'unknown'
  return {ids,morning:/rano|poran|morning/.test(q)}
}
export function updateView(role:Role, log:Journal, proposal:Arrangement|'undo'):Journal {
  const now=proposal==='undo'? log.undo.at(-1) : proposal
  if (!now?.ids.length || now.ids.some(k=>!permissions[role].includes(k))) return log
  const undo=proposal==='undo'? log.undo.slice(0,-1):[...log.undo,log.now].slice(-12)
  const entry:ViewEvent={action:proposal==='undo'?'undo':'apply',view:now}
  return {now,undo,entries:[entry,...log.entries].slice(0,16)}
}

export const subjects = {
  claims:['Terminy reklamacji','Complaint deadlines'],
  parcels:['Koszt paczek','Parcel costs'],
  invoices:['Faktury w jednej skrzynce','Invoices in a shared inbox'],
} as const
export type Subject = keyof typeof subjects
