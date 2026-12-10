import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { growthHubPath, growthOfferPath, growthOffers, type GrowthLanguage, type GrowthOffer } from "@/content/business-growth-offers";

const site = "https://bernecki.dev";
const copy = {
  pl: { hub:"Rozwój biznesu", audience:"Dla kogo", scope:"Co dostajesz", first:"Od czego zacząć", proof:"Przykład z praktyki", faq:"Przed rozmową", related:"Powiązane usługi", cta:"Opowiedz o projekcie", contact:"/kontakt?usluga=Rozw%C3%B3j%20biznesu#zapytanie", region:"Współpraca zdalna w całej Polsce." },
  en: { hub:"Business development", audience:"Who this is for", scope:"What you get", first:"How to start", proof:"An example from practice", faq:"Before we talk", related:"Related services", cta:"Tell me about your project", contact:"/en/contact?service=Rozw%C3%B3j%20biznesu#zapytanie", region:"Remote collaboration across Poland." },
} as const;

export function growthOfferMetadata(offer: GrowthOffer, lang: GrowthLanguage): Metadata {
  const item = offer[lang];
  const canonical = site + growthOfferPath(offer, lang);
  const title = item.title + " | Bernecki.dev";
  const description = item.description;
  return {
    title,
    description,
    alternates: { canonical, languages: { "pl-PL": site + growthOfferPath(offer, "pl"), en: site + growthOfferPath(offer, "en") } },
    openGraph: { type:"website", title, description, url:canonical, locale:lang==="pl"?"pl_PL":"en_US" },
    twitter: { card:"summary", title, description },
  };
}

export function BusinessGrowthOfferPage({ offer, lang }: { offer: GrowthOffer; lang: GrowthLanguage }) {
  const item = offer[lang];
  const labels = copy[lang];
  const url = site + growthOfferPath(offer, lang);
  const hubUrl = growthHubPath(lang);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type":"Service", "@id":url+"#service", name:item.title, description:item.description, url, provider:{ "@type":"Person", "@id":site+"/#person", name:"Kacper Bernecki" }, areaServed:{ "@type":"Country", name:lang==="pl"?"Polska":"Poland" } },
      { "@type":"BreadcrumbList", itemListElement:[{ "@type":"ListItem", position:1, name:labels.hub, item:site+hubUrl }, { "@type":"ListItem", position:2, name:item.title, item:url }] },
    ],
  };

  return <main lang={lang} className="site-page min-h-screen bg-[var(--brand-black)] px-5 pb-24 pt-32 text-white md:px-8 md:pt-40">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
    <div className="mx-auto max-w-6xl">
      <nav aria-label={lang==="pl"?"Ścieżka strony":"Breadcrumb"} className="text-sm text-white/70">
        <Link href={hubUrl} className="underline underline-offset-4">{labels.hub}</Link>
      </nav>
      <header className="max-w-4xl border-b border-white/15 pb-14 pt-10">
        <p className="text-xs uppercase tracking-[.18em] text-white/65">{labels.hub}</p>
        <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-tight tracking-tight md:text-6xl">{item.title}</h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-white/75">{item.lead}</p>
        <Link href={labels.contact} className="brand-action mt-8 inline-flex min-h-12 items-center gap-2 rounded-lg px-5 py-3 font-semibold text-black">{labels.cta}<ArrowUpRight size={17} aria-hidden="true"/></Link>
        <p className="mt-4 text-sm text-white/65">{labels.region}</p>
      </header>
      <div className="grid gap-10 border-b border-white/15 py-14 md:grid-cols-2">
        <section>
          <h2 className="text-2xl font-semibold tracking-tight">{labels.audience}</h2>
          <p className="mt-4 leading-8 text-white/75">{item.audience}</p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold tracking-tight">{labels.scope}</h2>
          <ul className="mt-4 list-disc space-y-3 pl-5 leading-7 text-white/75">
            {item.outputs.map(output => <li key={output}>{output}</li>)}
          </ul>
        </section>
      </div>
      <section className="py-14">
        <h2 className="text-3xl font-semibold tracking-tight">{labels.proof}</h2>
        <Link href={item.proof.href} className="mt-6 block rounded-xl border border-white/20 bg-white/[.04] p-6 hover:border-white/55 focus-visible:outline focus-visible:outline-2">
          <h3 className="flex items-start gap-3 text-xl font-semibold">{item.proof.title}<ArrowUpRight size={17} aria-hidden="true" className="mt-1 shrink-0"/></h3>
          <p className="mt-3 leading-7 text-white/75">{item.proof.note}</p>
        </Link>
      </section>
      <section className="border-y border-white/15 py-14">
        <h2 className="text-3xl font-semibold tracking-tight">{labels.faq}</h2>
        <dl className="mt-7 grid gap-5 md:grid-cols-2">
          {item.faq.map(({q,a}) => <div key={q}><dt className="font-semibold">{q}</dt><dd className="mt-2 leading-7 text-white/75">{a}</dd></div>)}
        </dl>
      </section>
      <section className="py-14">
        <h2 className="text-3xl font-semibold tracking-tight">{labels.first}</h2>
        <p className="mt-5 max-w-3xl leading-8 text-white/75">{item.firstStep}</p>
        <Link href={labels.contact} className="brand-action mt-7 inline-flex min-h-12 items-center gap-2 rounded-lg px-5 py-3 font-semibold text-black">{labels.cta}<ArrowUpRight size={17} aria-hidden="true"/></Link>
      </section>
      <nav aria-label={labels.related} className="flex flex-wrap gap-x-7 gap-y-3 border-t border-white/15 pt-8">
        {growthOffers.filter(other => other.id !== offer.id).map(other => <Link key={other.id} href={growthOfferPath(other, lang)} className="inline-flex items-center gap-2 text-sm text-white/80 underline underline-offset-4">{other[lang].title}<ArrowRight size={15} aria-hidden="true"/></Link>)}
      </nav>
    </div>
  </main>;
}
