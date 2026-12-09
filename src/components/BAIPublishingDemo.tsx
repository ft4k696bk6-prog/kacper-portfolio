"use client";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, FileText, ImagePlus, Send, ShieldCheck, Sparkles } from "lucide-react";

const platforms=["Facebook","Instagram","LinkedIn","TikTok"];
const sample={pl:"Poznaj naszą nową usługę. Napisz do nas, a opowiemy Ci więcej.",en:"Discover our new service. Message us to learn more."};
const aiSample={pl:"Masz pytania o naszą nową usługę? Pokażemy Ci, jak działa i pomożemy dobrać odpowiedni wariant. Napisz do nas!",en:"Curious about our new service? We'll show you how it works and help you choose the right option. Send us a message!"};
export function BAIPublishingDemo({lang="pl"}:{lang?:"pl"|"en"}){
 const en=lang==="en", reduced=useReducedMotion();
 const [mode,setMode]=useState<"own"|"assist"|"ai">("own");
 const [caption,setCaption]=useState(sample[lang]);
 const [selected,setSelected]=useState<string[]>(["Facebook","Instagram"]);
 const [stage,setStage]=useState(0);
 const [timing,setTiming]=useState<"now"|"later">("now");
 const [fileName,setFileName]=useState("");
 const choices=[{id:"own" as const,icon:FileText,label:en?"My own post":"Mój gotowy post"},{id:"assist" as const,icon:ImagePlus,label:en?"My media + AI":"Mój materiał + AI"},{id:"ai" as const,icon:Sparkles,label:en?"Ask AI to create":"Zleć przygotowanie AI"}];
 function selectMode(next:"own"|"assist"|"ai"){setMode(next);setStage(0);setCaption(next==="own"?sample[lang]:aiSample[lang]);}
 function reset(){setStage(0);}
 return <div className="overflow-hidden rounded-3xl border border-white/15 bg-[#111217] p-4 text-white shadow-2xl md:p-8">
  <header className="flex flex-wrap items-center justify-between gap-3"><span className="flex items-center gap-2 text-sm font-semibold"><span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-black">B</span>B-AI / Publishing</span><span className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-white/65">{en?"Interactive simulation":"Interaktywna symulacja"}</span></header>
  <div className="mt-7 grid gap-2 sm:grid-cols-3">{choices.map(({id,icon:Icon,label})=><button type="button" key={id} onClick={()=>selectMode(id)} aria-pressed={mode===id} className={"flex items-center gap-2 rounded-xl border p-3 text-left text-xs transition focus-visible:outline-2 focus-visible:outline-offset-2 "+(mode===id?"border-white bg-white/10":"border-white/10 hover:bg-white/5")}><Icon size={17} aria-hidden="true"/>{label}</button>)}</div>
  <div className="mt-5 grid gap-3 lg:grid-cols-[1.05fr_.95fr]">
   <div className="rounded-2xl border border-white/10 bg-white/[.035] p-4">
    <p className="text-xs uppercase tracking-wider text-white/55">{en?"Compose":"Przygotuj post"}</p>
    <div className="mt-4 rounded-xl border border-dashed border-white/20 p-4">
      <label className="block text-xs font-medium text-white/75">{en?"Optional local media":"Opcjonalnie własny plik"}<input type="file" accept="image/*,video/*" onChange={e=>{setFileName(e.target.files?.[0]?.name??"");reset();}} className="mt-2 block w-full min-w-0 text-xs file:mr-2 file:rounded-md file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-white"/></label>
      <p className="mt-2 break-all text-xs text-white/55">{fileName|| (en?"Example asset · no upload required":"Przykładowy materiał · bez wgrywania")}</p>
    </div>
    <label className="mt-4 block text-xs text-white/65">{en?"Caption":"Opis posta"}<textarea value={caption} maxLength={800} onChange={e=>{setCaption(e.target.value);reset();}} rows={4} className="mt-2 block w-full resize-y rounded-xl border border-white/15 bg-black/20 p-3 text-sm leading-6 text-white focus-visible:outline-2 focus-visible:outline-offset-2"/></label>
    {mode!=="own"&&<p className="mt-2 text-xs leading-5 text-white/55">{en?"Example AI suggestion, editable. No model is called.":"Przykładowa propozycja AI, do edycji. Demo nie wywołuje modelu."}</p>}
    <fieldset className="mt-5"><legend className="text-xs font-medium text-white/75">{en?"Destination profiles":"Profile docelowe"}</legend><div className="mt-2 flex flex-wrap gap-2">{platforms.map(p=><button type="button" key={p} aria-pressed={selected.includes(p)} onClick={()=>{setSelected(s=>s.includes(p)?s.filter(x=>x!==p):[...s,p]);reset();}} className={"rounded-lg border px-3 py-2 text-xs transition focus-visible:outline-2 focus-visible:outline-offset-2 "+(selected.includes(p)?"border-white bg-white/10":"border-white/15 text-white/60")}>{p}</button>)}</div></fieldset>
    <fieldset className="mt-5"><legend className="text-xs font-medium text-white/75">{en?"Timing":"Termin"}</legend><div className="mt-2 flex flex-wrap gap-2">{(["now","later"] as const).map(t=><button type="button" key={t} aria-pressed={timing===t} onClick={()=>{setTiming(t);reset();}} className={"rounded-lg border px-3 py-2 text-xs transition focus-visible:outline-2 focus-visible:outline-offset-2 "+(timing===t?"border-white bg-white/10":"border-white/15 text-white/60")}>{t==="now"?(en?"After approval":"Po akceptacji"):(en?"Scheduled":"W harmonogramie")}</button>)}</div></fieldset>
   </div>
   <div className="flex flex-col rounded-2xl border border-white/10 bg-[#181a21] p-4">
    <div className="flex items-center gap-2 text-sm font-medium"><ShieldCheck size={18} aria-hidden="true"/>{en?"Review queue":"Kolejka akceptacji"}</div>
    <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-4" aria-live="polite">
      <motion.div key={stage} initial={reduced?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} transition={{duration:.25}}>
      <p className="text-[10px] uppercase tracking-wider text-white/55">{stage===0?(en?"Draft":"Szkic"):stage===1?(en?"Ready for your review":"Do Twojej akceptacji"):(en?"Approval simulated":"Symulacja akceptacji")}</p>
      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6">{caption||(en?"Enter a caption.":"Wpisz opis.")}</p>
      <p className="mt-3 text-xs text-white/55">{selected.length?selected.join(" · "):(en?"No profiles selected":"Nie wybrano profili")}</p>
      <p className="mt-2 text-xs text-white/55">{timing==="now"?(en?"After approval":"Po zatwierdzeniu"):(en?"Scheduled publication":"Publikacja według harmonogramu")}</p>
      </motion.div>
    </div>
    <div className="mt-5 space-y-3">{(en?["Prepare material and caption","Review exact version","Approve publication"]:["Przygotuj materiał i opis","Sprawdź dokładną wersję","Zatwierdź publikację"]).map((label,i)=><div key={label} className="flex items-center gap-3 text-xs"><span className={"grid h-6 w-6 place-items-center rounded-full "+(i<=stage?"bg-white text-black":"border border-white/20 text-white/50")}>{i<=stage?<CheckCircle2 size={15} aria-hidden="true"/>:i+1}</span><span className={i<=stage?"text-white":"text-white/50"}>{label}</span></div>)}</div>
    <div className="mt-auto pt-6">{stage<2?<button type="button" disabled={!caption.trim()||selected.length===0} onClick={()=>setStage(s=>s+1)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-white/85 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2">{stage===0?(en?"Send to review":"Przekaż do kontroli"):(en?"Simulate approval":"Zasymuluj akceptację")}<Send size={15} aria-hidden="true"/></button>:<div className="rounded-xl border border-white/20 bg-white/10 p-4"><p className="text-sm font-semibold">{en?"Approved in demo only":"Zatwierdzono wyłącznie w demo"}</p><p className="mt-2 text-xs text-white/65">{en?"Nothing was published or scheduled on any account.":"Nic nie opublikowano ani nie zaplanowano na żadnym koncie."}</p><button type="button" onClick={reset} className="mt-3 text-xs underline underline-offset-4">{en?"Edit again":"Edytuj ponownie"}</button></div>}</div>
   </div>
  </div>
  <p className="mt-4 text-xs leading-5 text-white/55">{en?"Local-only simulation. The file stays in your browser; no media is uploaded, no account is connected, and no real publication is performed. Supported formats and permissions are checked during implementation.":"Lokalna symulacja. Plik pozostaje w przeglądarce; nie przesyłamy mediów, nie łączymy kont i nie publikujemy. Dostępne formaty i uprawnienia sprawdzamy przy wdrożeniu."}</p>
 </div>;
}
