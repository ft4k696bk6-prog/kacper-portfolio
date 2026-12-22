import { morning, type Copy, type Subject, read, money, number } from './model'
import { parcels, quote, type Manifest } from './accounts'

// Fictional extracts for one read-only walk-through. Dates are December day numbers.
// This is a separate trial sample. Only the references common to the main story are shared.
export const sampleCases: {id:string; due:number|null; since:number}[] = [
  ...morning.map(({id,due,since})=>({id,due,since})),
  ...[12,11,18,14,null,15,12,16,19,17].map((due,index)=>({id:'RMA-1'+(20+index),due,since:20+index*38}))
]
export const sampleManifest: Manifest[] = [
  ...parcels,
  ...[45,41,38,47,45,38,43,51,46].map((length,i)=>({
    id:'P-'+(321+i),dimensions:[length,28,21] as Manifest['dimensions'],kg:i===2?0:2.1,service:'courier' as const,special:false,
    billed:length>50?1680:1340,dispute:false
  }))
]
type Route = 'finance'|'hr'|'support'|'sales'|'hold'|'review'
const destination:Record<Route,Copy>={
  finance:['Księgowość','Accounting'],hr:['Tylko kadry','HR only'],support:['Obsługa','Support'],
  sales:['Sprzedaż','Sales'],hold:['Kwarantanna','Quarantine'],review:['Do sprawdzenia','Review'],
}
const sampleMail:[
  ref:string,category:Copy,route:Route
][]=[
  ['FV-78',['Faktura z numerem przesyłki','Invoice with shipment ID'],'finance'],
  ['HR-03',['Aplikacja do pracy','Job application'],'hr'],
  ['RMA-024',['Reklamacja z numerem zamówienia','Claim with order number'],'support'],
  ['S-04',['Zmiana rachunku z obcej domeny','Bank change, wrong domain'],'hold'],
  ['Q-15',['Korekta bez numeru','Correction with no reference'],'review'],
  ['W-30',['Warunki współpracy','Partnership terms'],'sales'],
  ['FV-79',['Faktura dostawcy','Supplier invoice'],'finance'],
  ['F-41',['Zapytanie o wariant','Product variant question'],'sales'],
  ['FV-80',['Korekta z numerem dokumentu','Credit with original ID'],'finance'],
  ['X-31',['Podejrzany załącznik','Suspect attachment'],'hold'],
  ['D-08',['Brak kontekstu','Missing context'],'review'],
  ['RMA-041',['Ponaglenie ze zgłoszenia','Follow-up to claim'],'support'],
]
export type Outcome={label:string;value:string}
export type Exercise={source:string;prompt:string;options:[string,string];safe:number;instruction:string;reason:string;result:string;outcomes:Outcome[];columns:string[];rows:string[][]}
export function exercise(en:boolean,key:Subject):Exercise{
  const t=(pl:string,english:string)=>en?english:pl
  if(key==='claims'){
    const byMail=[...sampleCases].sort((a,b)=>a.since-b.since)
    const byDue=[...sampleCases].sort((a,b)=>(a.due??99)-(b.due??99)||a.since-b.since)
    const leading=byDue[0]
    const before=byMail.indexOf(leading)+1
    const toCheck=sampleCases.filter(x=>x.due===null).length
    return {
      source:t('Rejestr reklamacji · numer, termin odpowiedzi i wiek ostatniej wiadomości.','Claims register · reference, reply deadline and time since last message.'),
      prompt:t('Którą regułę potwierdzasz?','Which rule would you approve?'),
      options:[t('Zawsze ostatni e-mail','Newest message first'),t('Termin i osobna kontrola braków','Deadline plus a check for missing dates')],
      safe:1,instruction:t('Próba odbywa się 7 grudnia. Jeden termin wypada jutro, innego brakuje.','It’s 7 December. One reply is due tomorrow and one date is missing.'),
      reason:t('Nowa wiadomość nie zmienia terminu odpowiedzi. Zostaw osobną kontrolę nieznanej daty.','A newer email cannot change a deadline. Keep a separate check for the missing date.'),
      result:t('RMA-024 przechodzi na początek kolejki. RMA-124 bez daty czeka na pilną weryfikację opiekuna.','RMA-024 comes first. The handler must urgently check the missing date for RMA-124.'),
      outcomes:[
        {label:t('Miejsce RMA-024','RMA-024 position'),value:before+' → 1'},
        {label:t('Brak terminu','Date missing'),value:toCheck+' / '+sampleCases.length}],
      columns:[t('Sprawa','Case'),t('Od e-maila','Since email'),t('Odpowiedź do','Reply by')],
      rows:byMail.map(c=>[c.id,c.since+' min',c.due===null?t('Sprawdź','Review'):c.due+t(' gru',' Dec')]),
    }
  }
  if(key==='parcels'){
    const checked=sampleManifest.map(item=>({item,valid:quote(item)?.total??null}))
    const flagged=checked.filter(({item,valid})=>valid!==null&&valid!==item.billed)
    const delta=flagged.reduce((s,x)=>s+x.item.billed-x.valid!,0)
    return {
      source:t('Raport przewozowy · masa, wymiary, usługa i pobrana opłata. W przykładzie obowiązuje ustalona taryfa.','Shipping report · weight, dimensions, service and fees. A preset sample tariff applies.'),
      prompt:t('Co zrobić z brakującą wagą?','What should happen when weight is missing?'),
      options:[t('Wstrzymać wyliczenie tej paczki','Hold that parcel for measurement'),t('Wpisać średnią z innych paczek','Fill in the average weight')],safe:0,
      instruction:t('Sprawdzamy trzy pozycje z FV-78 i dziewięć z kolejnej partii. P-323 nie ma wagi.','Check three FV-78 entries and nine in a later batch. P-323 has no weight.'),
      reason:t('Średnia może zmienić grupę taryfową paczki. Potrzebny jest pomiar magazynu.','An average may change the tariff band. Request the warehouse reading.'),
      result:t('Do kontroli trafia dopłata P-319. Wynik P-323 zostaje pusty do czasu pomiaru. Rozliczenia potwierdza człowiek.','Check the P-319 charge. The P-323 result stays blank until measured. A person approves settlement.'),
      outcomes:[
        {label:t('Do wyjaśnienia','To investigate'),value:money(en,delta/100,2)},
        {label:t('Można porównać','Comparable'),value:checked.filter(x=>x.valid!==null).length+' / '+checked.length}],
      columns:[t('Paczka','Parcel'),t('Bok / masa','Side / weight'),t('Opłata / umowa','Fee / tariff')],
      rows:checked.map(({item,valid})=>[item.id,item.dimensions[0]+' cm · '+(item.kg?number(en,item.kg,1)+' kg':'—'),
        number(en,item.billed/100,2)+' / '+(valid!==null?number(en,valid/100,2):'—')+t(' zł',' PLN')]),
    }
  }
  const total=(...targets:Route[])=>sampleMail.filter(x=>targets.includes(x[2])).length
  return {
    source:t('Wyciąg ze skrzynki · rodzaj i numer wiadomości. Bez danych nadawcy, dokumentów i załączników.','Inbox extract · message type and reference. No senders, documents or attachments.'),
    prompt:t('Jak obsłużyć przypadki niejednoznaczne?','How should unclear messages be handled?'),
    options:[t('Prześlij cały wątek do księgowości','Forward the whole thread to accounts'),t('Zachowaj oryginał i poproś o ocenę','Keep the original and request review')],safe:1,
    instruction:t('Faktura może przypominać podejrzaną wiadomość. W jednej prośbie o korektę brakuje numeru dokumentu.','Some suspicious messages look like invoices. One correction request has no document number.'),
    reason:t('Samo słowo „korekta” nie potwierdza adresata. Pełny wątek może zawierać dane spoza uprawnień.','“Correction” alone cannot identify the right team. A full thread may exceed the recipient’s access rights.'),
    result:t('Trzy oznaczone dokumenty czekają na księgowość. Dwa wyjątki czekają na ocenę i dwa zostają w kwarantannie. Kadry widzą wyłącznie swój zakres.','Three marked documents await accounting. Two exceptions need review and two items remain in quarantine. HR sees only its scope.'),
    outcomes:[{label:t('Dla księgowości','For accounts'),value:total('finance')+' / '+sampleMail.length},
      {label:t('Ocena lub izolacja','Review or isolate'),value:String(total('review','hold'))}],
    columns:[t('Numer','Ref'),t('Rozpoznany sygnał','Sample signal'),t('Ścieżka próbna','Trial route')],
    rows:sampleMail.map(([ref,kind,route])=>[ref,read(en,kind),read(en,destination[route])]),
  }
}
