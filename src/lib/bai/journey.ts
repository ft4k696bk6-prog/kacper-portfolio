import type { Board, Metric } from './board'
import type { Example } from './factory'
import { matchingSubjects, outsideScope, plain, wantsEdit, type Reply } from './intent'
import { money, words } from '@/components/bai-day/model'
import {businessArea,invoicing,otherCapability,toolFollowUp,printMetric,scheduleAnswer} from './buyer'
import { areaKeys, workflowIndex,type AreaKey } from '@/content/operations'
import { discovery } from './discovery'
import { requestedTeam } from './explorer'

export type Entry = 'start'|'all'|'sources'|'hub'|'team'|'client'
export type Jump = {group?:Example[];appliance?:boolean;map?:boolean;example?:Example;focus?:Entry;tech?:boolean;card?:number}
export type Command = Jump & {missing?:Metric}
export type Context = {example:Example;step:0|1|2;choice?:number;area?:AreaKey;invoice?:'choose'|'issue'}
export type LocalReply = Reply & {context?:Context;jump?:Jump}
const names:Example[]=['cases','mailroom','packing','bill','campaign','stock','quality','quote','hiring','payments']
const valid=(s:unknown):s is Example=>typeof s==='string'&&names.includes(s as Example)
export function checkContext(input:unknown):Context|undefined{
  const c=input as Context|undefined
  if(!c||!valid(c.example)||![0,1,2].includes(c.step))return
  const area=areaKeys.find(key=>c.area===key&&workflowIndex[key].scene===c.example)
  const invoice=c.example==='bill'&&(c.invoice==='issue'||c.invoice==='choose')?c.invoice:undefined
  return {example:c.example,area,invoice,step:c.step,choice:[0,1,2].includes(c.choice??-1)?c.choice:undefined}
}
export function actionFromLink(search:string):Jump|undefined{
  const params=new URLSearchParams(search)
  const example=params.get('proces')||params.get('workflow')
  if(example==='map'||example==='mapa')return {map:true,...(params.get('view')==='engineering'?{tech:true}:{})}
  if(!valid(example))return
  if(example==='cases'&&params.get('view')==='3d')return {example,focus:'client',appliance:true}
  return {example,focus:'start',...(params.get('view')==='engineering'?{tech:true}:{})}
}
const restricted=/(?:^|\b)(?:(?:pokaz|otworz|udostepnij|sprawdz|pobierz|wyslij|usun|wykonaj|show|open|share|download|check|send|delete|pay|export).{0,58}(?:\bmoj(?:e|a|ej|ych)?\b|\bnasz\w*|\bmy\b|\bour\b|[0-9]{4,}|dane (?:firm|klient|osob)|private|personal data|customer data|klienta (?:nr|o imieniu)|\bcv\s+[a-z]{3,})|(?:zaplac|oplac|pay|przelej|wyplac|zaksieguj|wyslij|zatwierdz|cancel|book|send|refund)\b.{0,50}(?:faktur|zamowien|przelew|reklamac|invoice|order|payment|claim))/
const rules:[Example,RegExp][]=[
  ['quality',/usterk|awaryjn|symptom|fault|seryjn|wady? (?:tej )?partii|batch|wada produktu/],
  ['stock',/dostawc|porown\w+ cennik|minimaln\w* (?:ilos|zamow|parti)|supplier|minimum order|zakup\w* (?:towar|hurt)|procurement/],
  ['cases',/reklamac(?:j|yjn)|gwaranc|\brma\b|claim|complaint|warranty|warranties|ticket status|status (?:w wallet|napraw|spraw|zglosz)|bilet\w* serwis|serwis\w* (?:agd|rma)|napraw\w* sprzet|trzech kanalach|three channels?/],
  ['hiring',/\bcv\b|rekruta|kandydat|recruit|application[s]? (?:for|sent)|applicant|hiring/],
  ['bill',/faktur|ksef|obieg dokument|invoice|billing (?:review|check)|courier bill|\bocr\b/],
  ['campaign',/marz|rentown|kampani|reklam(?!ac(?:j|yjn))|roas|margin|ad spend|advertis|\bads\b|ad (?:after|actually|make)|campaign|profitable/],
  ['packing',/wymiar|karton|gabaryt|kurier|doplat|paczk|pacze|wysylk|pakowan|przesyl|parcel|shipment|shipping|packaging|packing|overpay|surcharges?/],
  ['payments',/wplat|platnos|placon|rozliczen|prowizj|naleznos|\bkasy\b|payout|payments?|receivable|reconcil|cash|till/],
  ['quote',/ofert|wycen\w* (?:dla|klient|sprzedaz)|lead\w*|follow.?up|open quotes?|quotation|sales enquir|dostepnosc (?:wariant|towar)|termin\w* odpowiedz/],
  ['mailroom',/skrzyn|watek|watk|poczt|rozdziel\w* (?:mail|wiadom)|segreg\w* (?:mail|wiadom)|(?:przeplyw|obsluga) wiadom|wiadom\w* (?:z|na) (?:fb|insta|facebook)|shared (?:inbox|email)|mailroom|routing|inbox|message flow|email triage/],
]
function subject(q:string):Example|undefined{
  // Exact prompts from each board, plus common ways of describing the problem.
  const key=rules.find(([,re])=>re.test(q))?.[0]
  if(key)return key
  return undefined
}
// An explicit list opens only the public examples. Match department
// names, not incidental terms like "cost" in an ordinary question.
const groupNames: [Example,RegExp][]=[
  ['cases',/\b(?:reklamacj\w*|claims?|complaints?|rma)\b/],
  ['mailroom',/\b(?:skrzynk\w*|poczt\w*|inbox)\b/],
  ['packing',/\b(?:wysyl\w*|przesyl\w*|pakowani\w*|shipping|shipments?|packing)\b/],
  ['bill',/\b(?:faktur\w*|invoices?|billing)\b/],
  ['campaign',/\b(?:marketing\w*|kampani\w*|campaigns?)\b/],
  ['stock',/\b(?:zakup\w*|purchasing|procurement)\b/],
  ['quality',/\b(?:serwis\w*|service|repairs?)\b/],
  ['quote',/\b(?:sprzedaz\w*|ofert\w*|sales|quotes?)\b/],
  ['hiring',/\b(?:kadr\w*|rekrutacj\w*|hr|hiring)\b/],
  ['payments',/\b(?:platnos\w*|payments?)\b/],
]
const suppressed=/\b(nie (?:otwieraj|pokazuj|przenos|przypinaj|chce|zmieniaj|dodawaj)|do not|don.t|dont|never)\b/
export function commands(input:string,board:Board,current?:Example):Command|undefined{
  const q=plain(input)
  if(q.length>155||outsideScope(q)||suppressed.test(q))return
  const chart=/wykres|diagram|wizualizacj|widget|widzet|chart|graph|tile/.test(q)
  const pin=/\b(przypnij|umiesc|przenies|poloz|pin|put|move)\b/.test(q)
  const space=/plansz|przestrzen|tablic|plotno|canvas|workspace|whiteboard/.test(q)
  if(pin&&(space||/przypnij|\bpin\b/.test(q))&&!/ukryj|usun|zastap|remove|delete|replace/.test(q)){
    const list=matchingSubjects(q)
    if(list.length===1&&(chart||/przypnij|\bpin\b/.test(q))){
      const {metric,part}=list[0],selected=board.cards.find(c=>c.metric===metric&&c.part===part)??(!part?board.cards.find(c=>c.metric===metric):undefined)
      if(!selected)return {missing:metric}
      return {card:selected.id}
    }
    if(chart)return
  }
  if(/^(?:(?:prosze|please) )?(?:polacz|zestaw|otworz razem|pokaz razem|pokaz jak wspolpracuja|combine|connect|show together|show how .* work together)\b/.test(q)){
    if(chart||restricted.test('pokaz '+q)||restricted.test(q)||/\b(?:real\w*|rzeczywist\w*|prywat\w*|bez|oprocz|without|except|nie|not|pay|send|usun|delete)\b/.test(q))return
    const group=groupNames.map(([key,re])=>({key,pos:q.search(re)})).filter(item=>item.pos>=0)
      .sort((a,b)=>a.pos-b.pos).map(item=>item.key)
    if(group.length>=2)return {example:group.at(-1),group}
    return
  }
  if(restricted.test(q)||!(/^(?:(?:prosze|please|teraz) )?(?:pokaz|otworz|przybliz|oddal|przejdz|zobacz|wez mnie|przelacz|odpal|uruchom|zobaczmy|show|open|focus|zoom|take me|go to|switch to|explore)\b/.test(q)))return
  if(chart||/\b(dni|days|ile|how many|cost of|ile kosztuje|jako|as a|as an|slupki|bars|green|ring|donut|radar|heatmap|hourly|sankey|linie|lines?|chart)\b/.test(q))return
  if(/\b(?:mape (?:firmy|procesow)|wszystkie procesy|(?:company|workflow|process) map|all (?:workflows|processes))\b/.test(q))return {map:true}
  const product=/\b(ekspres(?:u|ie|em)?|coffee (?:machine|maker)|espresso machine)\b/.test(q)
  if(/\b3d\b/.test(q)&&(product||/zgloszenie usterki|reklamacj|serwis|service demo|service form|fault report/.test(q)))
    return {example:'cases',focus:'client',appliance:true}
  const example=subject(q)
  const customer=/\b(?:wallet|telefon klienta|widok klienta|co widzi klient|customer view|what (?:the |a )?customer sees|klienta na planszy|customer on the (?:board|canvas))\b/.test(q)
  const focus:Entry=customer||/odbiorc/.test(q)?'client':
    /zrodl|\bsources?\b/.test(q)?'sources':/kolejk|zespol|queue|team/.test(q)?'team':
    /router|centre|centrum|wezel/.test(q)?'hub':/calosc|wszystkie elementy|fit all|overview|oddal|zoom out/.test(q)?'all':'start'
  const tech=/engineering|technicz|inzynier|zapis zdarze|technical/.test(q)
  if(!example&&!space&&!tech&&focus==='start'&&!/proces (?:od|krok)|workflow/.test(q))return
  if(!space&&!tech&&!example&&focus!=='start'&&!current&&!customer)return
  return {example:example??(customer?'cases':current),focus,...(tech?{tech:true}:/biznes|business/.test(q)?{tech:false}:{})}
}
export function estimateTime(input:string){
  const q=plain(input)
  if(q.length>230||/[-−–—/]\s*\d|[=×*+]|\d[ .]\d{3}\b|\d\s*(?:do|to|until|lub|or)\s*\d/.test(q))return
  const count=Number(q.match(/(?:^|[^\d.,])(\d{1,6})\s*(?:miesiecz\w*|tygodniowo|dziennie|(?:na|w) (?:tygodniu|tydzien|miesiac|dzien)|(?:(?:per|a) )?(?:week|month|day)|spraw\w*|faktur\w*|reklamac\w*|wiadomos\w*|wpis\w*|zamowien\w*|pacze?k\w*|dokument\w*|cases?|messages?|invoices?|orders?|claims?|parcels?|emails?|documents?)\b/)?.[1])
  const minutes=Number(q.match(/(?:^|[^\d.,])(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:min(?:ut\w*|s)?|minutes?)\b/)?.[1]?.replace(',','.'))
  const rate=/(?:^|[^\d.,])(?:pln\s*)?(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:zl|pln)?\s*(?:\/[hg]|\/godz\w*|za godz\w*|na godz\w*|per hour)\b/.exec(q)
  const fee=rate&&!/[$£€¥]|\b(?:eur\w*|usd|gbp|dolar\w*|dollar\w*)\b/.test(q)?Number(rate[1].replace(',','.')):undefined
  if(!Number.isFinite(count)||count<=0||count>100000||!Number.isFinite(minutes)||minutes<=0||minutes>480||fee===0)return
  const hours=count*minutes/60
  return {count,minutes,fee,hours:Math.round(hours*100)/100,cost:fee===undefined?undefined:Math.round(hours*fee*100)/100}
}

const guidance=/\b(jak|czy|co|prosze|potrzeb|szukam|mam|mamy|w firmie|chc|ile|material|pytam|pomoz|doradz|u nas|problem|przyklad|pokaz|zrob|program|system|aplikacj|rozwiazanie|automatyz|can|how|what|we |i |need|our|show|software|ai|narzedzie|sprawdz|trac|przygotuj|wdro|help|explain|provide|automate|want|when|who|where|why|which)/

export function advice(input:string,en:boolean,old?:Context):LocalReply|undefined{
  const q=plain(input)
  if(!q||outsideScope(q)||suppressed.test(q))return
  const t=words(en)
  if(restricted.test(q))return {
    answer:t('Na tej stronie mogę pokazać przykładowy proces. Nie mam dostępu do Twoich dokumentów, płatności ani danych klientów. Wdrożenie w firmie zaczynamy od uzgodnienia źródeł i osób, które zatwierdzają działania. Którą czynność chcesz zobaczyć na przykładowych danych?',
      'This workspace uses sample data. I cannot access your documents, payments or customers here. A rollout starts with agreed data sources and named approvers. Which task would you like to explore with sample records?'),
    choices:[t('Obsługa reklamacji','Complaint handling'),t('Kontrola faktur','Invoice checks'),t('Porównanie wpłat','Payment reconciliation')],
  }
  if(wantsEdit(q)&&/wykres|panel|chart|dashboard|widzet|widget/.test(q))return
  const lang=en?'en':'pl'
  const stories=discovery(en),prior=checkContext(old)
  const choice=prior?.step===0?stories[prior.example].options.findIndex(([s])=>plain(s)===q):-1
  const selected=requestedTeam(input,en)
  if(selected?.tool){
    const row=workflowIndex[selected.item.guide]
    const tool=selected.tool
    return {answer:selected.item.scope[en?1:0]+'\n\n'+t('Przy połączeniu z '+tool+' sprawdzimy, do jakich danych masz dostęp i czy program pozwala zapisywać zmiany. ','For '+tool+', we will check which records you can access and whether updates are allowed. ')+row.next[lang],
      context:{area:selected.item.guide,example:row.scene,step:1},choices:[t('Jak zmierzyć efekt?','What should we measure?'),t('Chcę wycenę','Request a quote')]}
  }
  const fromGuide=areaKeys.find(id=>plain(workflowIndex[id].draft[lang])===q)??selected?.item.guide
  const calc=estimateTime(q)
  if(choice<0&&!fromGuide&&!calc){
    if(otherCapability(q)&&!businessArea(q))return
    const reply=invoicing(q,en,prior)
    if(reply)return reply
    if(prior&&prior.step>0){
      const follow=toolFollowUp(q,en,prior)
      if(follow&&!businessArea(q))return follow
    }
  }
  const area=fromGuide??(!calc&&choice<0?businessArea(q):undefined)
  if(area){
    const entry=workflowIndex[area]
    return {answer:scheduleAnswer(q,en)??entry.opening[lang]+'\n\n'+entry.next[lang],context:{example:entry.scene,step:1,area},
      choices:[t('Jak zmierzyć efekt?','What should we measure?'),t('Chcę wycenę','Request a quote')]}
  }
  const again=prior&&(choice>=0||calc||/^(?:od czego zaczac|co bedzie potrzebne|jak to wdrozyc|ile (?:to )?kosztuje|jak policzyc|przedstaw plan|zobaczmy|zacznijmy|omowmy|ile czasu|tak|koszt wdrozen|jak sprawdzimy efekt|jak zmierzyc efekt|chce wycene|how to start|what do you need|how much|how to measure|estimate time|show the plan|let.s start|yes|request a quote|what should we measure)/.test(q))
  const example=again?prior.example:subject(q)??(prior&&q.length<110&&prior.step===1&&/\d|dziennie|weekly|dzien|miesiecz|monthly|raz|codzien|daily|cases|spraw|godzin|jutro|brak danych|nie wiem|don.t know/.test(q)?prior.example:undefined)
  if(!example||(!prior&&!guidance.test(q)&&q.length>110))return
  const details=stories[example]
  const symbol=({cases:'🎫',mailroom:'📬',packing:'📦',bill:'🧾',campaign:'📊',stock:'🛒',quality:'🔍',quote:'📝',hiring:'📁',payments:'💳'} as const)[example]
  const base=prior?.example===example?prior:{example}
  const measure=printMetric(example,prior,en)
  if(calc){
    const num=(n:number)=>new Intl.NumberFormat(en?'en-GB':'pl-PL',{maximumFractionDigits:2}).format(n)
    const cost=calc.cost!==undefined?t(' Przy tej stawce koszt pracy wynosi około ',' At that rate, the labour cost is about ')+money(en,calc.cost,2)+'.':''
    const title=t('Dla podanej liczby spraw to **','For that volume, you spend **')+num(calc.hours)+t(' godz. pracy**. ',' hours**. ')
    const formula=num(calc.count)+' × '+num(calc.minutes)+' min ÷ 60.'+cost
    return {answer:title+formula+'\n\n'+t('To nakład pracy przed wdrożeniem. Żeby ocenić realną oszczędność, porównajmy czas przed i po zmianie, wliczając kontrolę wyjątków oraz koszt utrzymania. Proponuję też mierzyć ','That is current workload. To estimate actual savings, compare handling times before and after the change, including exception reviews and running costs. We should also track ')+measure+'.\n\n'+t('Kto dzisiaj sprawdza przypadki wymagające decyzji?','Who reviews exceptions today?'),
      choices:[t('Przedstaw plan','Show the plan'),t('Chcę wycenę','Request a quote')],contact:true,context:{...base,step:2},symbol:'📊'}
  }
  if(prior&&choice>=0){
    return {answer:details.options[choice][1]+'\n\n'+t('Żeby oszacować nakład pracy, wystarczą dwie liczby. Możesz napisać „400 spraw miesięcznie, 6 minut na każdą”. Jeśli znasz koszt godziny, dodaj np. „60 zł/h”.','Two numbers will help estimate the workload. Try “400 cases per month, 6 minutes each”. You can add an hourly labour cost such as “PLN 60 per hour”.')+
      '\n\n'+t('Ile takich spraw obsługujecie i ile trwa jedna?','How many do you handle and how long does each take?'),
      choices:[t('Nie wiem','I don’t know'),t('Jak zmierzyć efekt?','What should we measure?'),t('Chcę wycenę','Request a quote')],
      context:{...base,step:1,choice},symbol}
  }
  const quote=/koszt (?:wdrozenia|projektu)|wycena wdrozenia|chce wycene|ile (?:to )?kosztuje|(?:request|need) a quote|how much|rollout cost|pricing/.test(q)
  if(quote||again||(prior?.example===example&&prior.step>0)){
    const start=quote?t('Wycena zależy od liczby systemów, zakresu danych i wyjątków wymagających kontroli. By ustalić zakres, wybierzmy jeden proces.','The quote depends on connected systems, data coverage and exceptions requiring review. Let’s scope one workflow first.'):
      t('Przy wdrożeniu ustalimy, które sprawy B-AI zamyka samodzielnie, a które przekazuje zespołowi. Opisz jeden wyjątek bez danych osobowych.','During deployment we agree which cases B-AI can close independently and which go to your team. Describe one exception without sharing personal data.')
    return {answer:start+'\n\n'+t('Proponuję porównać ','We can compare ')+measure+t(' przed i po zmianie. Do pierwszej rozmowy wystarczą nazwy narzędzi i opis tego, kto dziś zatwierdza wynik.',' before and after deployment. For our first conversation, all we need is which tools you use and who approves the outcome.')+
      '\n\n'+t('W którym programie zaczyna się dziś ta praca?','Which tool does your team start in today?'),
      context:{...base,step:2},contact:true,symbol}
  }
  return {answer:details.start+'\n\n'+details.question,choices:details.options.map(([name])=>name),context:{...base,step:0},symbol}
}
