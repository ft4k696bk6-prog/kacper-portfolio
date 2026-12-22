import type { Example } from './factory'
import { words } from '@/components/bai-day/model'

// Local fixtures only. A deployment needs a persistent, scoped key and a
// server-side authorisation check. This exercise cannot contact a provider.
type RecordSpec=[source:string,id:string,field:string,value:string,destination:string]
const samples:Record<Example,RecordSpec>={
  cases:['store','in-024','order_id','Z-714','case.queue'],
  mailroom:['gmail','msg-78','document_id','FV-78','finance.inbox'],
  packing:['warehouse','box-46','rate_id','T-12','shipping.cost'],
  bill:['courier','line-2','parcel_id','P-319','billing.review'],
  campaign:['ads','cost-02','campaign_id','K-02','margin.check'],
  stock:['supplier','bid-12','sku','F-24','buying.compare'],
  quality:['service','symptom-3','batch_id','E7-B','service.check'],
  quote:['crm','quote-702','variant','F-24-BLK','sales.follow_up'],
  hiring:['gmail','job-03','job_id','HR-03','hr.inbox'],
  payments:['pos','close-07','close_id','POS-07','finance.reconcile'],
}
export function localEvent(example:Example){
  const [source,id,,match]=samples[example]
  return {example,source,id,match:match as string|null,allowed:true}
}
export function inspection(example:Example,en:boolean){
  const [,,field,expected,destination]=samples[example]
  const t=words(en)
  const missing={
    cases:t('Brak numeru zamówienia. Poproś o potwierdzenie w formularzu sklepu.','Missing order number. Ask for confirmation through the shop form.'),
    mailroom:t('Brak numeru dokumentu. Operator sprawdzi wiadomość przed przekazaniem.','The document lacks a reference. An operator checks it before routing.'),
    packing:t('Zabrakło wersji cennika. Wstrzymaj kalkulację kosztu paczki.','No tariff version. Hold the parcel calculation.'),
    bill:t('Brak numeru przesyłki. Zostaw kwotę różnicy pustą.','No parcel number. Leave the difference blank.'),
    campaign:t('Brak przypisania kosztu. Wstrzymaj porównanie kampanii.','An expense has no campaign. Hold the comparison.'),
    stock:t('Brak kodu produktu. Poproś o potwierdzenie modelu i opakowania.','Missing product code. Confirm the model and pack size.'),
    quality:t('Brak partii. Serwis sprawdzi numer seryjny przed wyliczeniem udziału.','Missing batch. Check the serial number before computing the rate.'),
    quote:t('Brak wariantu. Doprecyzuj kolor przed sprawdzeniem stanu.','Missing variant. Confirm the colour before checking stock.'),
    hiring:t('Brak numeru rekrutacji. Wątpliwość wyjaśnią kadry. Załącznik pozostaje prywatny.','The vacancy is unclear. HR reviews it privately.'),
    payments:t('Brak numeru zamknięcia kasy. Księgowość sprawdzi raport.','No till closing reference. Finance checks the report.'),
  }[example]
  return {field,expected,destination,missing}
}
export type Run={
  round:number;queued:number;seen:string[]
  status:'idle'|'missing'|'blocked'|'duplicate'|'routed'|'mismatch'
}
export const emptyRun:Run={round:0,queued:0,seen:[],status:'idle'}
export function routeEvent(previous:Run,event:ReturnType<typeof localEvent>):Run{
  const fresh={...previous,round:previous.round+1}
  if(!event.allowed)return {...fresh,status:'blocked'}
  if(!event.id||!event.source||!event.match)return {...fresh,status:'missing'}
  if(event.match!==samples[event.example][3])return {...fresh,status:'mismatch'}
  const key=JSON.stringify([event.example,event.source,event.id])
  if(previous.seen.includes(key))return {...fresh,status:'duplicate'}
  return {...fresh,status:'routed',seen:[...previous.seen,key],queued:previous.queued+1}
}

type Reason=[string,string]
export function rowDetail(example:Example,index:number,en:boolean):Reason{
  const t=words(en)
  const details:Record<Example,Reason[]>={
    cases:[],
    mailroom:[
      [t('Numer FV-78 łączy wiadomość z dokumentem w finansach.','FV-78 links the message to a finance document.'),'FV-78 → finance.inbox'],
      [t('Tylko kadry otworzą załącznik. Na skrzynce zostaje numer sprawy.','HR alone can open the file. The inbox retains the ticket number.'),'file → HR · inbox → HR-03'],
      [t('Zamówienie Z-714 łączy zgłoszenie ze sprawą serwisową.','Order Z-714 links the message to the repair record.'),'Z-714 → RMA-024'],
    ],
    packing:[
      [t('Dłuższy bok uruchamia dopłatę 3,40 zł. Dochodzi karton, praca i ryzyko szkody.','The longer side adds PLN 3.40. Include packaging, labour and damage risk.'),'54 cm → +3.40 PLN · risk 0.4%'],
      [t('Bez dopłaty za gabaryt. Mniejsze pudło wymaga dodatkowych 30 sekund pracy.','No oversize charge. The smaller box adds 30 seconds of labour.'),'46 cm → +0 PLN · risk 0.6%'],
      [t('B-AI znajduje 240 pasujących przesyłek. Magazyn zatwierdza ochronę.','B-AI finds 240 matching parcels. The warehouse signs off on protection.'),'before − after = 3.95 PLN'],
    ],
    bill:[
      [t('Kurier doliczył gabaryt. Zapisany wymiar potwierdza dopłatę.','The recorded size supports the carrier’s surcharge.'),'12.60 + 0.80 + 3.40 = 16.80'],
      [t('Wymiar mieści się w limicie. Zapytaj o podstawę dopłaty i dołącz pomiar.','The parcel fits. Ask for the reason for the charge and attach the measurement.'),'16.80 − 13.40 = 3.40 PLN'],
      [t('To zwrot. Sprawdź osobną stawkę z umowy dla zwrotów.','A return uses the separate rate in the returns agreement.'),'return → 8.00 PLN'],
    ],
    campaign:[
      [t('Przy 42 tys. zł sprzedaży klienci zwrócili towar za 9 tys. zł.','On PLN 42,000 of sales, customers returned goods worth PLN 9,000.'),'42 000 − 9 000 − 23 900 − 2 700 − 5 000'],
      [t('Sprzedaż 32 tys. zł. Po kosztach zostaje tu o 4 500 zł więcej.','Sales of PLN 32,000 leave PLN 4,500 more after costs.'),'32 000 − 2 000 − 17 700 − 1 900 − 4 500'],
      [t('Wynik dwóch kampanii po kosztach bezpośrednich. Pozostają jeszcze koszty stałe.','Both campaigns after direct costs. Fixed costs still have to be covered.'),'1 400 + 5 900 = 7 300 PLN'],
    ],
    stock:[
      [t('Minimalna partia to 20 sztuk. Osiem zostaje na półce.','Minimum order of 20 units. Eight remain on the shelf.'),'20 × 39 + 90 = 870 PLN'],
      [t('Kupisz dokładnie 12 sztuk. Dostawa kosztuje 25 zł.','Order exactly 12 units. Delivery costs PLN 25.'),'12 × 41 + 25 = 517 PLN'],
      [t('W magazynie są tylko 4 sztuki. Ustal termin brakujących 8.','Only four units are in stock. Request a date for the missing eight.'),'4 < 12 · missing = 8'],
    ],
    quality:[
      [t('W poprzedniej partii potwierdzono jeden objaw na 42 sprzedane sztuki.','One affected device out of 42 sold in the previous batch.'),'1 ÷ 42 ≈ 2.38%'],
      [t('W trzech różnych urządzeniach operator potwierdził ten sam objaw.','Staff confirmed the same symptom in three separate devices.'),'count(distinct serial) = 3'],
      [t('Odsetek jest wyższy. Serwis musi jeszcze potwierdzić przyczynę.','The rate is higher. Technicians still need to confirm the cause.'),'3 ÷ 40 = 7.5%'],
    ],
    quote:[
      [t('Do tego modelu ekspresu pasuje filtr F-24. Klient pyta o czarny.','This machine takes F-24 filters. The buyer wants black.'),'E7 → F-24 · black'],
      [t('Czarnego filtra zabrakło. Sprawdź zapowiedzianą dostawę przed odpowiedzią.','Black is out of stock. Check the expected delivery before replying.'),'available(F-24-BLK) = 0'],
      [t('Minął termin odpowiedzi. Szkic z pytaniem o inny kolor czeka na opiekuna.','The reply is overdue. The rep can review a draft offering another colour.'),'due_at < now → follow_up'],
    ],
    hiring:[
      [t('Rozpoznano temat rekrutacji. Kadry potwierdzą właściwe stanowisko.','This is a job application. HR confirms the right opening.'),'topic → recruitment'],
      [t('Dokument widać w kolejce osoby prowadzącej rekrutację.','The recruiter can open the document in their queue.'),'attachment → HR_scope'],
      [t('Do wspólnego rejestru wraca tylko numer i informacja o przekazaniu.','The shared log retains a reference and transfer status only.'),'public = [ref, transfer]'],
    ],
    payments:[
      [t('Operator przelał 375 zł za zamówienie warte 380 zł.','The provider transferred PLN 375 against a PLN 380 order.'),'380 − 375 = 5 PLN'],
      [t('Prowizja 5 zł wyjaśnia różnicę w płatności internetowej.','A PLN 5 fee explains the online payment difference.'),'375 + 5 − 380 = 0 PLN'],
      [t('W kasie brakuje 10 zł względem sprzedaży. Sprawdź raport i zwroty.','The till is PLN 10 short. Check the closing report and refunds.'),'260 − 250 = 10 PLN'],
    ],
  }
  return details[example][index]||['','']
}
