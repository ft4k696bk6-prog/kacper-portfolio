"use client";
import Image from "next/image";
import { Mark } from "@world/bai/Brands";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, CheckCircle2, Inbox, ShieldCheck, Sparkles } from "lucide-react";

const channels = [
 {name:"Instagram",mark:"instagram",badge:"bg-[radial-gradient(ellipse_at_30%_100%,#ffb74d,#fa374b_34%,#ce1da0_60%,#7356f7_93%)]",pl:"Hej! Ile kosztuje detailing auta?",en:"Hi! How much is car detailing?",answerPl:"Cześć! Podaj model auta i zakres usługi, a przygotujemy wycenę.",answerEn:"Hi! Please share the car model and service you need so we can prepare a quote."},
 {name:"Messenger",mark:"messenger",badge:"bg-[#6955ea]",pl:"Czy macie wolny termin w piątek?",en:"Do you have availability on Friday?",answerPl:"Dziękuję za wiadomość. Przekażę prośbę o termin do zespołu.",answerEn:"Thanks for your message. I'll pass your booking request to the team."},
 {name:"WhatsApp",mark:"whatsapp",badge:"bg-[#118847]",pl:"Chcę dowiedzieć się więcej o ofercie.",en:"I'd like to know more about your offer.",answerPl:"Jasne. Która usługa Cię interesuje? Przekażę szczegóły do doradcy.",answerEn:"Sure. Which service interests you? I'll pass the details to an adviser."},
 {name:"Gmail",mark:"gmail",badge:"bg-white",pl:"Proszę o wycenę wdrożenia.",en:"Please provide an implementation quote.",answerPl:"Dziękuję. Napisz, z jakich narzędzi korzysta firma i co chcesz usprawnić.",answerEn:"Thank you. Please describe your current tools and the process you want to improve."},
 {name:"Facebook",mark:"facebook",badge:"bg-white rounded-full! [&>svg]:size-6! text-[#1877f2]!",pl:"Komentarz: Czy obsługujecie firmy z innych miast?",en:"Comment: Do you work with companies in other cities?",answerPl:"Tak, możemy zacząć od rozmowy zdalnej. Napisz, jakiej usługi potrzebujesz.",answerEn:"Yes, we can start with a remote call. Tell us which service you need."}
] as const;
export function BAIInboxDemo({lang="pl",project=false}:{lang?:"pl"|"en";project?:boolean}){
 const en=lang==="en", reduced=useReducedMotion();
 const [channel,setChannel]=useState(0),[stage,setStage]=useState(0),[playing,setPlaying]=useState(false);
 const [approved, setApproved] = useState(false);
 const item=channels[channel];
 useEffect(()=>{
  if(!playing || stage>=3) return;
  const timer=window.setTimeout(()=>setStage(s=>Math.min(3,s+1)),reduced?150:950);
  return ()=>window.clearTimeout(timer);
 },[playing,stage,reduced]);
 const steps=en?["Message received","Intent recognised","Reply drafted","Human review"]:["Nowa wiadomość","Rozpoznanie intencji","Szkic odpowiedzi","Akceptacja człowieka"];
 return <div className="overflow-hidden rounded-3xl border border-white/15 bg-[#111217] p-4 text-white shadow-2xl md:p-8">
  <div className="flex flex-wrap items-center justify-between gap-3"><span className="flex items-center gap-2 text-sm font-semibold"><Image unoptimized src="/bai/orbit.svg" loading="lazy" width={36} height={36} alt=""/>
    <Image unoptimized src="/bai/wordmark.svg" loading="lazy" width={58} height={22} alt="B-AI"/>
    <span aria-hidden="true" className="text-white/60">/</span>{en?"Inbox":"Skrzynka"}</span><span className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-white/65">{en?"Interactive simulation":"Interaktywna symulacja"}</span></div>
  <div role="group" className="mt-7 flex flex-wrap gap-2" aria-label={en?"Select sample channel":"Wybierz przykładowy kanał"}>{channels.map((c,i)=><button type="button" key={c.name} aria-pressed={channel===i} onClick={()=>{setChannel(i);setStage(0);setPlaying(false);setApproved(false)}} className={"flex items-center gap-2 rounded-xl border min-h-11 px-3 py-2 text-xs transition focus-visible:outline-2 focus-visible:outline-offset-2 "+(channel===i?"border-white bg-white/10":"border-white/10 hover:bg-white/5")}>
    <span aria-hidden="true" className={"grid size-6 shrink-0 place-items-center rounded-md text-white [&>svg]:size-4 "+c.badge}>
      <Mark name={c.mark}/>
    </span>
    {c.name}</button>)}</div>
  <div className="mt-5 grid gap-3 lg:grid-cols-[.8fr_1.2fr]">
   <div className="rounded-2xl border border-white/10 bg-white/[.035] p-4">
    <p className="text-xs uppercase tracking-wider text-white/50">{en?"Incoming":"Przychodzące"} · {item.name}</p>
    <div key={item.name} className="mt-4 rounded-2xl bg-white/10 p-4 text-sm leading-6">{en?item.en:item.pl}</div>
    <div className="my-4 flex justify-center text-white/50"><ArrowDown size={20} aria-hidden="true"/></div>
    <div className="flex items-center gap-3 rounded-xl border border-white/15 p-3"><Inbox size={20} aria-hidden="true"/><div><p className="text-sm font-semibold">{en?"Shared queue":"Wspólna kolejka"}</p><p className="text-xs text-white/55">{en?"One workflow":"Jeden proces"}</p></div></div>
   </div>
   <div className="rounded-2xl border border-white/10 bg-[#181a21] p-4">
    <div className="flex items-center gap-2 text-sm font-medium"><Sparkles size={17} aria-hidden="true"/>{project?"B-AI":en?"AI assistant":"Asystent AI"}</div>
    <ol className="mt-4 space-y-3">{steps.map((s,i)=><li key={s} className="flex items-center gap-3 text-xs"><span className={"grid h-6 w-6 shrink-0 place-items-center rounded-full "+(i<=stage?"bg-white text-black":"border border-white/20 text-white/50")}>{i<=stage?<CheckCircle2 size={15} aria-hidden="true"/>:i+1}</span><span className={i<=stage?"text-white":"text-white/50"}>{s}</span></li>)}</ol>
    <div className="mt-5 min-h-28 rounded-xl border border-white/10 bg-black/20 p-3" aria-live="polite">
    {stage>=2?<motion.div initial={reduced?false:{opacity:0,y:5}} animate={{opacity:1,y:0}}><p className="mb-2 text-[10px] uppercase tracking-wider text-white/55">{en?"Suggested reply · not sent":"Propozycja odpowiedzi · niewysłana"}</p><p className="text-sm leading-6">{en?item.answerEn:item.answerPl}</p></motion.div>:<p className="text-sm leading-6 text-white/55">{stage===1?(en?"Classifying enquiry and preparing context…":"Klasyfikacja zapytania i przygotowanie kontekstu…"):(en?"Run the demo to see a suggested response.":"Uruchom demo, aby zobaczyć proponowaną odpowiedź.")}</p>}
    </div>
   </div>
  </div>
  <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><p className="flex items-center gap-2 text-xs text-white/65"><ShieldCheck size={17} aria-hidden="true"/>{approved ? (en?"Sample reply approved locally":"Szkic zatwierdzony w symulacji") : stage===3?(en?"Ready for human review":"Gotowe do zatwierdzenia"):(en?"Local simulation":"Symulacja lokalna")}</p><div className="flex flex-wrap gap-2">
    {stage === 3 && !approved && <button type="button" onClick={() => setApproved(true)} className="min-h-11 rounded-xl border border-white/25 px-4 py-2 text-sm">{en ? "Approve sample reply" : "Zatwierdź przykładową odpowiedź"}</button>}
    <button type="button" onClick={()=>{setStage(0);setPlaying(true);setApproved(false)}} disabled={playing&&stage<3} className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-white/85 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2">{stage===3?(en?"Replay demo":"Powtórz demo"):playing?(en?"Processing…":"Przetwarzanie…"):(en?"Run demo":"Uruchom demo")}</button></div></div>
  <p className="mt-4 text-xs leading-5 text-white/55">{en?"Sample data. WhatsApp availability depends on the business account and its permissions. TikTok appears in the publishing demo.":"Dane przykładowe. Dostępność WhatsApp zależy od konta firmowego i jego uprawnień. TikTok pokazujemy w demo publikacji."}</p>
 </div>;
}
