import Link from "next/link";
import { ArrowUpRight, ChartNoAxesCombined, ClipboardCheck, Workflow } from "lucide-react";

export function FractionalLeadershipTeaser({english=false}:{english?:boolean}){
 return <section aria-labelledby="leadership-intro" className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
  <div className="rounded-2xl border border-white/20 bg-white/[0.035] p-6 md:p-9">
   <h2 id="leadership-intro" data-section-label className="text-xs font-semibold uppercase tracking-[.18em] text-white/60">{english?"For business owners":"Dla właścicieli firm"}</h2>
   <p data-section-intro data-build className="mt-4 max-w-4xl text-2xl font-semibold leading-tight tracking-tight text-white md:text-4xl">{english?"One partner for your marketing, sales and operations.":"Partner w rozwoju biznesu — marketing, sprzedaż i technologia."}</p>
   <div data-build="fade" className="mt-4 max-w-3xl space-y-3 text-sm leading-7 text-white/70 md:text-base">
    <p>{english
     ? "I start by checking what happens between a customer’s first message and the quote. AI replies and saves the details needed for pricing in the CRM. A salesperson reviews the enquiry and the price from the built-in calculator. Once they approve, the system emails the quote without anyone retyping the details."
     : "Podczas audytu sprawdzam, gdzie zatrzymują się zapytania klientów. Po wdrożeniu automatyzacji AI odpowiada klientowi i zapisuje w CRM dane do wyceny. Handlowiec sprawdza zgłoszenie i cenę z kalkulatora. Po jego akceptacji system wysyła ofertę e-mailem bez przepisywania danych."}</p>
    <p>{english
     ? "At Re-Energy System, B-CRM automatically assigns enquiries to salespeople and can return them to the shared queue. StarCars customers can estimate car import costs online. For Cardevo, I automated social media post creation and scheduling."
     : "W Re-Energy System B-CRM automatycznie przydziela zgłoszenia handlowcom i może zwolnić je do ponownego przydziału. W StarCars klient sam sprawdza szacunkowy koszt importu auta. Dla Cardevo zautomatyzowałem przygotowanie i planowanie publikacji postów."}</p>
    <div className="flex flex-wrap gap-x-5 gap-y-2 text-white">
     <Link className="underline underline-offset-4" href={english ? "/en/projects/reenergy-crm" : "/realizacje/reenergy-crm"}>{english ? "Re-Energy’s sales CRM" : "CRM w Re-Energy"}</Link>
     <Link className="underline underline-offset-4" href={english ? "/en/case-studies" : "/case-studies/starcars"}>{english ? "StarCars import calculator" : "Kalkulator StarCars"}</Link>
     <Link className="underline underline-offset-4" href={english ? "/en/case-studies/b-ai" : "/case-studies/b-ai"}>{english ? "Social media with B-AI" : "Obsługa social media w B-AI"}</Link>
    </div>
   </div>
   <div data-build="fade" className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-xs text-white/70 md:text-sm">
    <span className="inline-flex items-center gap-2"><ChartNoAxesCombined size={17}/>{english?"Marketing and performance":"Marketing i wyniki"}</span>
    <span className="inline-flex items-center gap-2"><Workflow size={17}/>{english?"CRM and sales processes":"CRM i sprzedaż"}</span>
    <span className="inline-flex items-center gap-2"><ClipboardCheck size={17}/>{english?"Operational improvements":"Usprawnienia operacyjne"}</span>
   </div>
   <div data-build className="mt-7 flex flex-wrap gap-3">
    <Link href="/partner-w-rozwoju-biznesu" className="brand-action inline-flex min-h-12 items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-black">{english?"Explore the partnership":"Zobacz zakres i pakiety"}<ArrowUpRight size={17}/></Link>
    <Link href="/kontakt?usluga=Rozw%C3%B3j%20biznesu" className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-white/25 px-5 py-3 text-sm text-white">{english?"Discuss your business":"Porozmawiajmy o Twojej firmie"}<ArrowUpRight size={17}/></Link>
   </div>
  </div>
 </section>;
}
