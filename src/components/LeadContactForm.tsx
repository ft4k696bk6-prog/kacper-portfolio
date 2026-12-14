"use client";
import { actionClass, contactPath, useProductionHost } from "./PreviewServices";
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { X, Check, Loader2, Globe2, Database, Sparkles, Megaphone, TrendingUp, MessageCircle, ChevronRight } from 'lucide-react';
import type { AutomationKind } from '@/content/automation-routes';
import { trackLeadEvent } from '@/lib/lead-analytics';
import './lead-contact-dialog.css';
type Workflow = AutomationKind;
function captureAnalytics(_id: string, workflow?: Workflow) { trackLeadEvent('generate_lead', {lead_type:'guided_phone', ...(workflow ? {workflow} : {})}) }
function startAnalytics() {}
function failAnalytics() {}
function attributionData() { return null }

const BRAND = 'bernecki.dev';
const OPEN_EVENT = 'bernecki:open-contact';
const HASH = '#contact';
const ENDPOINT = '/api/contact/send?guided=1';
const SERVICES = [
 {id:'website',pl:'Potrzebuję strony lub sklepu',en:'I need a website or shop',desc:'Strona, landing page, sklep.'},
 {id:'crm',pl:'Chcę uporządkować klientów i leady',en:'I need a better CRM',desc:'CRM, sprzedaż, aplikacja dla zespołu.'},
 {id:'ai',pl:'Chcę zautomatyzować pracę',en:'I want to automate work',desc:'AI, integracje i mniej ręcznych zadań.'},
 {id:'ads',pl:'Chcę pozyskiwać więcej klientów',en:'I want more customers',desc:'Reklamy, marketing i pozyskiwanie leadów.'},
 {id:'business',pl:'Chcę rozwinąć firmę',en:'I want to grow my business',desc:'Strategia, konsultacja lub wdrożenie.'},
 {id:'other',pl:'Mam inny pomysł / problem',en:'I have another idea or problem',desc:'Ustalimy, co będzie miało sens.'},
];
const serviceIcons = [Globe2, Database, Sparkles, Megaphone, TrendingUp, MessageCircle];
const englishOptions:Record<string,string> = {'Strona internetowa lub sklep':'Website or online shop','CRM i aplikacja':'CRM and web application','AI i automatyzacja':'AI and automation','Marketing i reklamy':'Marketing and advertising','Pozyskiwanie klientów':'Customer acquisition','Rozwój biznesu':'Business development','Pakiety usług':'Service packages','Reklamy Google Ads':'Google Ads','Reklamy Facebook i Instagram':'Facebook and Instagram Ads'};
const serviceNames:Record<string,string>={website:'Strona internetowa lub sklep',crm:'CRM i aplikacja',ai:'AI i automatyzacja',ads:'Pozyskiwanie klientów',business:'Rozwój biznesu',other:'Inne / jeszcze nie wiem'};
function categories(service:string): string[][] {
 const groups:Record<string,string[][]> = {
 website:[['Nowa strona WWW','New website'],['Landing page','Landing page'],['Sklep internetowy','Online shop'],['Poprawa obecnej strony','Improve existing site']],
 crm:[['Leady i sprzedaż','Leads and sales'],['CRM dla zespołu','Team CRM'],['Aplikacja / panel','App or dashboard'],['Integracja z narzędziami','Tool integrations']],
 ai:[['Jedna skrzynka wiadomości','Unified inbox'],['AI i obsługa klientów','AI customer support'],['Automatyzacja procesów','Process automation'],['Integracje API','API integrations']],
 ads:[['Google Ads','Google Ads'],['Facebook / Instagram Ads','Facebook / Instagram Ads'],['Lepsza konwersja strony','Improve site conversion'],['Pozyskiwanie leadów','Lead generation']],
 business:[['Audyt i plan działania','Audit and action plan'],['Wsparcie wdrożeń','Implementation support'],['Marketing i sprzedaż','Marketing and sales'],['Rozwój produktu','Product development']],
 };
 const key=service.startsWith('custom:')?Object.keys(serviceNames).find(k=>serviceNames[k]===service.slice(7))||'':service;
 return [...(groups[key]||[['Nowy projekt','New project'],['Usprawnienie obecnego rozwiązania','Improve an existing solution'],['Konsultacja','Consultation']]),['Inny temat','Other topic'],['Jeszcze nie wiem','Not sure yet']];
}
function serviceValue(s:string){return s.startsWith('custom:')?s.slice(7):serviceNames[s]||s}
function categoryValue(s:string,service:string){return categories(service).find(x=>x[0]===s||x[1]===s)?.[0]||s}
function benefit(s:string,en:boolean) {
 const pl:Record<string,string>={website:'Omówimy, jaka strona ma dla Ciebie sens i jak zacząć.',crm:'Ustalimy, gdzie uciekają kontakty i co można uporządkować.',ai:'Sprawdzimy, które powtarzalne zadania można zautomatyzować.',ads:'Omówimy, jak zdobywać klientów i nie tracić budżetu.',business:'Ustalimy najbliższy krok, który może pomóc Twojej firmie.'};
 const eng:Record<string,string>={website:'We will discuss what kind of website makes sense.',crm:'We will identify where leads are lost and what to improve.',ai:'We will discuss which repetitive tasks can be automated.',ads:'We will discuss customer acquisition and your budget.',business:'We will find a practical next step for your business.'};
 return (en?eng:pl)[s]||(en?'I will call to discuss your enquiry.':'Oddzwonię i omówimy Twój temat.');
}
const copy={
 pl:{title:'Opowiedz o swoim projekcie',intro:'Wybierz temat, a następnie zostaw numer telefonu. Szczegóły możesz dopisać później.',phone:'Na jaki numer mam oddzwonić?',third:'Doprecyzujmy, czego potrzebujesz.',thirdIntro:'Wybierz zakres. Dodatkowe informacje są opcjonalne.',name:'Jak masz na imię?',detail:'Co chcesz zrobić? Możesz dopisać szczegóły.',placeholder:'np. chcę połączyć leady z Facebooka i CRM',cta:'Dalej — zapisz numer',consent:'Klikając „Dalej”, prosisz Kacpra Berneckiego o kontakt telefoniczny w sprawie wybranego tematu. Zapiszę numer już teraz.',privacy:'Polityka prywatności',done:'Zapisz szczegóły',skip:'Pomiń — wystarczy mój numer',saved:'Numer zapisany. Oddzwonię.',success:'Dziękuję. Szczegóły zapisane.',close:'Wróć do strony',back:'Wstecz',reset:'Zacznij od nowa',error:'Nie udało się potwierdzić zapisu. Spróbuj ponownie.',phoneError:'Wpisz poprawny numer telefonu (9–15 cyfr).',nameError:'Imię powinno mieć co najmniej 2 znaki.',saving:'Zapisujemy…',optional:'opcjonalnie',launcher:'Porozmawiajmy o Twoim projekcie',launcherBody:'Wybierz problem, który chcesz rozwiązać. Zostaw numer — oddzwonię.',catRequired:'Wybierz kategorię lub „Jeszcze nie wiem”.'},
 en:{title:'Tell me about your project',intro:'Choose a topic and leave your phone number. Add more details whenever you are ready.',phone:'What number should I call you on?',third:'Let’s narrow down what you need.',thirdIntro:'Select a scope. Additional details are optional.',name:'What is your name?',detail:'Tell me anything else about your project.',placeholder:'e.g. connect Facebook leads to our CRM',cta:'Next — save my number',consent:'By clicking Next you request a callback from Kacper Bernecki about this topic. Your number is saved now.',privacy:'Privacy policy',done:'Save details',skip:'Skip — my number is enough',saved:'Number saved. I will call you.',success:'Thanks. Your details have been saved.',close:'Back to website',back:'Back',reset:'Start over',error:'Unable to confirm the save. Please try again.',phoneError:'Enter a valid phone number (9–15 digits).',nameError:'Enter at least two characters.',saving:'Saving…',optional:'optional',launcher:'Let’s discuss your project',launcherBody:'Choose a problem to solve and leave your number. I will call you.',catRequired:'Choose a scope or Not sure yet.'}
};
type OpenOptions={context?:string;source?:string};
type Props={initialService?:string;initialMessage?:string;english?:boolean;buildCrew?:boolean;workflow?:Workflow;autoOpen?:boolean;globalTrigger?:boolean;standalone?:boolean};
type Phase='capture'|'category'|'details';
type Proof={nonce:string;expiresAt:number;signature:string;difficulty:number;solution:number};
type Session={requestId:string;editToken:string;startedAt:number};
const newSession=():Session=>({requestId:crypto.randomUUID(),editToken:Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join(''),startedAt:Date.now()});
async function proof():Promise<Proof>{
 const r=await fetch(ENDPOINT+'&challenge=1',{cache:'no-store'});
 if(!r.ok)throw Error('challenge_unavailable');
 const v=await r.json() as Partial<Proof>;
 if(typeof v.nonce!=='string'||!/^[a-f0-9]{32}$/.test(v.nonce)||typeof v.expiresAt!=='number'||typeof v.signature!=='string'||!/^[a-f0-9]{64}$/.test(v.signature)||v.difficulty!==14)throw Error('challenge_invalid');
 const enc=new TextEncoder();
 for(let solution=0;solution<=500000;solution++){
  const d=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(v.nonce+':'+solution)));
  if(d[0]===0&&(d[1]&0xfc)===0)return {...v,solution} as Proof;
 }
 throw Error('challenge_failed');
}
async function post(phase:Phase,session:Session,payload:Record<string,unknown>){
 const r=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({phase,requestId:session.requestId,editToken:session.editToken,...payload})});
 const data=await r.json().catch(()=>null);
 if(!r.ok||data?.ok!==true||data?.saved!==true)throw Error('not_saved');
 return data;
}
function GuidedDialog({initialService='',initialMessage='',english=false,buildCrew=false,workflow,autoOpen=false,globalTrigger=false,standalone=false}:Props){
 const t=copy[english?'en':'pl'];
 const reduced=useReducedMotion();
 const direction=useRef(1);
 const [open,setOpen]=useState(false),[step,setStep]=useState<1|2|3|4>(1);
 const [service,setService]=useState(''),[phone,setPhone]=useState(''),[category,setCategory]=useState(''),[name,setName]=useState(''),[detail,setDetail]=useState('');
 const [context,setContext]=useState(initialMessage.slice(0,1800)),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [captured,setCaptured]=useState(false),[categorySaved,setCategorySaved]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null),heading=useRef<HTMLHeadingElement>(null),returnFocus=useRef<HTMLElement|null>(null);
 const session=useRef<Session|null>(null),lock=useRef(false),capturedRef=useRef(false),activeContext=useRef(initialMessage),started=useRef(false);
 const titleId=useId();
 const requested=initialService.trim().slice(0,100);
 const currentLabel=service.startsWith('custom:')?(english?englishOptions[service.slice(7)]||service.slice(7):service.slice(7)):(SERVICES.find(s=>s.id===service)?.[english?'en':'pl']||'');
 function reset(nextContext=initialMessage){
  session.current=newSession();capturedRef.current=false;started.current=false;activeContext.current=nextContext;
  setCaptured(false);setCategorySaved(false);setStep(1);setService('');setPhone('');setCategory('');setName('');setDetail('');setContext(nextContext.slice(0,1800));setError('');
 }
 function show(options:OpenOptions={}){
  if(lock.current)return;
  if(!session.current||step===4)reset(options.context||initialMessage);
  if(options.context&&options.context!==activeContext.current){
   reset(options.context);
   
  }
  if(!started.current){started.current=true;startAnalytics();}
  if(document.activeElement instanceof HTMLElement)returnFocus.current=document.activeElement;
  setOpen(true);
 }
 useEffect(()=>{
  if(!autoOpen)return;
  if(location.hash==='#kalendarz'||location.hash==='#booking')return;
  show();
 // Auto-open is only a route-entry action, not an update to the current request.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[autoOpen]);
 useEffect(()=>{
  if(!globalTrigger)return;
  const handler=(event:Event)=>show((event as CustomEvent<OpenOptions>).detail||{});
  window.addEventListener(OPEN_EVENT,handler);
  const click=(event:MouseEvent)=>{
   if(!standalone||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||!(event.target instanceof Element))return;
   const a=event.target.closest('a[href]');if(!(a instanceof HTMLAnchorElement)||(a.target&&a.target!=='_self'))return;
   const u=new URL(a.href,location.href);
   if(u.origin===location.origin&&u.hash===HASH){event.preventDefault();show();}
  };
  const hashChange=()=>{if(standalone&&location.hash===HASH)show()};
  document.addEventListener('click',click);window.addEventListener('hashchange',hashChange);
  if(standalone&&location.hash===HASH&&!dialog.current?.open&&!session.current)show();
  return()=>{window.removeEventListener(OPEN_EVENT,handler);document.removeEventListener('click',click);window.removeEventListener('hashchange',hashChange);};
 // The event listener uses the current step and current session.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[globalTrigger,standalone,step,initialService,initialMessage]);
 useEffect(()=>{if(open&&dialog.current&&!dialog.current.open)dialog.current.showModal()},[open]);
 useEffect(()=>{if(open){if(dialog.current)dialog.current.scrollTop=0;heading.current?.focus({preventScroll:true})}},[open,step]);
 function close(){if(!lock.current)dialog.current?.close()}
 function closed(){
  setOpen(false);
  if(standalone&&location.hash===HASH)history.replaceState(history.state,'',location.pathname+location.search);
  if(step===4)reset();
  requestAnimationFrame(()=>{if(returnFocus.current?.isConnected)returnFocus.current.focus()});
 }
 function choose(s:string){direction.current=1;setService(s);setStep(2);setError('')}
 function payload(s:string){return {service:serviceValue(service),category:categoryValue(s,service),context}}
 async function capture(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  if(lock.current||capturedRef.current||!service)return;
  const n=phone.trim(),digits=n.replace(/\D/g,'');
  if(!/^[+0-9()\s-]+$/.test(n)||digits.length<9||digits.length>15){setError(t.phoneError);return;}
  const website=String(new FormData(event.currentTarget).get('website')||'');
  const current=session.current||(session.current=newSession());
  lock.current=true;setBusy(true);setError('');
  try{
   const remaining=1300-(Date.now()-current.startedAt);
   if(remaining>0)await new Promise(r=>setTimeout(r,remaining));
   const botProof=await proof();
   await post('capture',current,{service:serviceValue(service),phone:n,context,website,privacy:true,elapsedMs:Date.now()-current.startedAt,botProof,referrer:document.referrer,attribution:attributionData()});
   capturedRef.current=true;setCaptured(true);setPhone('');direction.current=1;setStep(3);
   captureAnalytics(current.requestId,workflow);

  }catch{setError(t.error);failAnalytics()}
  finally{lock.current=false;setBusy(false)}
 }
 async function pickCategory(s:string){
  if(lock.current||!session.current||!capturedRef.current)return;
  setCategory(s);setCategorySaved(false);setError('');lock.current=true;setBusy(true);
  try{await post('category',session.current,payload(s));setCategorySaved(true)}
  catch{setError(t.error)}
  finally{lock.current=false;setBusy(false)}
 }
 async function finish(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  if(lock.current||!session.current||!capturedRef.current)return;
  if(!category){setError(t.catRequired);return}
  if(name.trim()&&name.trim().length<2){setError(t.nameError);return}
  lock.current=true;setBusy(true);setError('');
  try{
   await post('details',session.current,{...payload(category),name:name.trim(),detail:detail.trim()});
   setName('');setDetail('');direction.current=1;setStep(4);
  }catch{setError(t.error)}
  finally{lock.current=false;setBusy(false)}
 }
 return <>
 {!standalone&&<div className="sc-quote-launcher" data-build={buildCrew?'fade':undefined}>
  <p className="sc-quote-kicker">{BRAND}</p><h2>{t.launcher}</h2><p>{t.launcherBody}</p>
  <button type="button" className="sc-quote-primary" onClick={()=>show()}>{english?'Choose a topic':'Wybierz temat i poproś o kontakt'}</button>
 </div>}
 <dialog ref={dialog} className="sc-quote-dialog" aria-labelledby={titleId} onClose={closed} onCancel={e=>{if(lock.current)e.preventDefault()}}>
  <motion.div className="sc-quote-inner" initial={false} animate={open?{opacity:1,y:0,scale:1}:{opacity:0,y:reduced?0:12,scale:reduced?1:.985}} transition={{duration:reduced?0:.26,ease:[.16,1,.3,1]}}>
   <header className="sc-quote-top"><span className="sc-quote-kicker"><span className="sc-quote-monogram" aria-hidden="true">KB</span>{BRAND}</span><button type="button" className="sc-quote-close" aria-label={english?'Close':'Zamknij okno'} onClick={close} disabled={busy}><X size={19} strokeWidth={1.6} aria-hidden="true"/></button></header>
   {step!==4&&<div className="sc-quote-progress"><span className="sc-quote-count">{english?'STEP':'KROK'} 0{step} <span>/ 03</span></span><span>{(english?['Your goal','Your phone','Details']:['Twój cel','Kontakt','Szczegóły'])[step-1]}</span><div className="sc-quote-progress-bars" role="progressbar" aria-label={english?'Progress':'Postęp'} aria-valuemin={0} aria-valuemax={3} aria-valuenow={step}><motion.span initial={false} animate={{width:(step/3*100)+'%'}} transition={{duration:reduced?0:.32,ease:[.16,1,.3,1]}}/></div></div>}
   <motion.div key={step} className="sc-quote-stage" initial={{opacity:reduced?1:0,x:reduced?0:direction.current*15}} animate={{opacity:1,x:0}} transition={{duration:reduced?0:.26,ease:[.16,1,.3,1]}}>
   {step===1&&<div key="need" className="sc-quote-step"><h2 id={titleId} ref={heading} tabIndex={-1}>{t.title}</h2><p>{t.intro}</p><div className="sc-quote-options">
    {requested&&<motion.button type="button" className="sc-quote-option sc-quote-requested" whileTap={reduced?undefined:{scale:.98}} onClick={()=>choose('custom:'+requested)}><span><strong>{english?englishOptions[requested]||requested:requested}</strong><small>{english?'Selected service':'Wybrana usługa'}</small></span></motion.button>}
    {SERVICES.map((s,i)=>{const Icon=serviceIcons[i];return <motion.button type="button" key={s.id} className="sc-quote-option" whileHover={reduced?undefined:{y:-2}} whileTap={reduced?undefined:{scale:.98}} transition={{type:"spring",stiffness:420,damping:28}} onClick={()=>choose(s.id)}><span className="sc-quote-service-icon"><Icon size={20} strokeWidth={1.6} aria-hidden="true"/><ChevronRight size={15} strokeWidth={1.6} aria-hidden="true"/></span><span><strong>{english?s.en:s.pl}</strong></span></motion.button>})}
   </div></div>}
   {step===2&&<div key="phone" className="sc-quote-step"><div className="sc-quote-summary"><Check size={15} aria-hidden="true"/> {currentLabel}</div><h2 id={titleId} ref={heading} tabIndex={-1}>{t.phone}</h2><p>{benefit(service,english)}</p>
    <form className="sc-quote-form" onSubmit={e=>void capture(e)}>
     <input name="website" type="text" tabIndex={-1} autoComplete="off" className="sc-quote-honey" aria-hidden="true"/>
     <label className="sc-quote-field"><span>{english?'Phone number':'Numer telefonu'}</span><input type="tel" inputMode="tel" autoComplete="tel" name="phone" required maxLength={40} placeholder={english?'+48 500 000 000':'500 000 000'} value={phone} onChange={e=>setPhone(e.target.value)} disabled={busy}/></label>
     <p className="sc-quote-privacy">{t.consent} <a href={english?'/en/privacy':'/polityka-prywatnosci'} target="_blank" rel="noopener noreferrer">{t.privacy}</a>.</p>
     {error&&<p role="alert" className="sc-quote-error">{error}</p>}
     <button type="submit" className="sc-quote-primary" disabled={busy}>{busy?t.saving:t.cta}{busy && <Loader2 className="sc-quote-spinner" size={17} aria-hidden="true"/>}</button>
    </form>
   </div>}
   {step===3&&<div key="details" className="sc-quote-step">
    <div role="status" className="sc-quote-summary sc-quote-saved"><Check size={17} aria-hidden="true"/> {t.saved}</div><h2 id={titleId} ref={heading} tabIndex={-1}>{t.third}</h2><p>{t.thirdIntro}</p>
    <div className="sc-quote-vehicle-grid">{categories(service).map(([pl,en])=><button type="button" className="sc-quote-vehicle" key={pl} aria-pressed={category===pl} disabled={busy} onClick={()=>void pickCategory(pl)}>{english?en:pl}{category===pl&&categorySaved&&<Check size={15} aria-hidden="true"/>}</button>)}</div>
    <form className="sc-quote-form" onSubmit={e=>void finish(e)}>
     <label className="sc-quote-field"><span>{t.name} <small>({t.optional})</small></span><input name="name" autoComplete="given-name" maxLength={90} value={name} onChange={e=>setName(e.target.value)} disabled={busy}/></label>
     <label className="sc-quote-field"><span>{t.detail} <small>({t.optional})</small></span><input name="details" maxLength={500} placeholder={t.placeholder} value={detail} onChange={e=>setDetail(e.target.value)} disabled={busy}/></label>
     {error&&<p role="alert" className="sc-quote-error">{error}</p>}
     <button type="submit" className="sc-quote-primary" disabled={busy||!category}>{busy?t.saving:t.done}{busy && <Loader2 className="sc-quote-spinner" size={17} aria-hidden="true"/>}</button>
    </form>
    <button type="button" className="sc-quote-skip" disabled={busy} onClick={close}>{t.skip}</button>
   </div>}
   {step===4&&<div className="sc-quote-success" role="status"><span className="sc-quote-check" aria-hidden="true"><Check size={26}/></span><h2 id={titleId} ref={heading} tabIndex={-1}>{t.success}</h2><p>{t.saved}</p><button type="button" className="sc-quote-primary" onClick={close}>{t.close}</button></div>}
   </motion.div>
   {step===2&&!captured&&<footer className="sc-quote-bottom"><button type="button" onClick={()=>{direction.current=-1;setError('');setStep(1)}} disabled={busy}>{t.back}</button></footer>}
  </motion.div>
 </dialog>
 </>;
}


export function LeadContactForm(props: Props) {
  if (useProductionHost()) return <GuidedDialog {...props}/>;
  const en = !!props.english;
  return <a className={actionClass} href={contactPath(en, { service: props.initialService, workflow: props.workflow })}>
    {en ? "Request a callback" : "Poproś o telefon"}
  </a>;
}
