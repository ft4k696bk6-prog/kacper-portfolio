import Link from "next/link";
import { ArrowUpRight, ChartNoAxesCombined, ClipboardCheck, Workflow } from "lucide-react";

export function FractionalLeadershipTeaser({english=false}:{english?:boolean}){
 return <section aria-labelledby="leadership-intro" className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
  <div className="rounded-2xl border border-white/20 bg-white/[0.035] p-6 md:p-9">
   <h2 id="leadership-intro" data-section-label className="text-xs font-semibold uppercase tracking-[.18em] text-white/60">{english?"For business owners":"Dla właścicieli firm"}</h2>
   <p data-section-intro data-build className="mt-4 max-w-4xl text-2xl font-semibold leading-tight tracking-tight text-white md:text-4xl">{english?"One partner for your marketing, sales and operations.":"Partner w rozwoju biznesu — marketing, sprzedaż i technologia."}</p>
   <p data-build="fade" className="mt-4 max-w-3xl text-sm leading-7 text-white/70 md:text-base">{english?"I check what happens to enquiries after they come in and help your team fix gaps in follow-up. At Re-Energy System, B-CRM gives the sales team one place to track leads and tasks. Office staff can see what happens after a contract is signed.":"Sprawdzę, co dzieje się z zapytaniami po wysłaniu formularza i kto odpowiada za kolejny kontakt. W Re-Energy System po wdrożeniu B-CRM handlowcy mają kontakty i zadania w jednym miejscu, a biuro widzi, na jakim etapie jest realizacja umowy."}</p>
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
