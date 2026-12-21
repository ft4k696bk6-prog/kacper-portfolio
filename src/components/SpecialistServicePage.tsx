import { BuyerGuideLinks } from "./BuyerGuideLinks";
import type { Metadata } from "next";
import Link from "next/link";
import { directoryPath } from "@/content/service-routes";
import { socialPl, specialistAlternates, specialistPath, specialistRoutes, type Specialty } from "@/content/specialist-routes";
import { socialServicePl, specialistServices } from "@/content/specialist-services";
import { ServiceBrief } from "./ServiceBrief";
import "./services.css";

const origin = "https://bernecki.dev";
const plans = [
  ["audyt", "Review and action plan", "From PLN 3,900 once", "Review customer acquisition and lead handling. Map costs and blockers, then set the priorities for the next 30 days."],
  ["partner", "Growth partner", "From PLN 7,900 a month", "Review results, direct marketing and customer acquisition, and coordinate agreed changes with your team."],
  ["dyrektor", "Strategy and operations", "From PLN 12,900 a month", "Work across marketing, sales and operations. Review the pipeline, responsibilities and implementation priorities with the owner."]
];

export function specialistMetadata(id: Specialty, en = true): Metadata {
  const page = en ? specialistServices[id] : socialServicePl;
  const canonical = origin + specialistPath(id, en);
  const title = page.title.length < 48 ? page.title + " | Bernecki.dev" : page.title;
  return { title: { absolute: title }, description: page.intro, alternates: { canonical, languages: specialistAlternates(id) },
    openGraph: { type: "website", title, description: page.intro, locale: en ? "en_US" : "pl_PL", url: canonical,
      images: [origin + "/api/share-image?view=business&lang=" + (en ? "en" : "pl") + "&v=20261214-2"] } };
}

export function SpecialistServicePage({ id, en = true }: { id: Specialty; en?: boolean }) {
  const page = en ? specialistServices[id] : socialServicePl;
  const t = (pl: string, english: string) => en ? english : pl;
  const name = en ? specialistRoutes[id][2] : socialPl;
  const url = origin + specialistPath(id, en);
  const contact = t("/kontakt?usluga=", "/en/contact?service=") + encodeURIComponent(name) + "#zapytanie";
  const data = { "@context": "https://schema.org", "@graph": [
    { "@type": "WebPage", "@id": url + "#webpage", url, name: page.heading, description: page.intro, mainEntity: { "@id": url + "#service" },
      inLanguage: t("pl-PL", "en"), isPartOf: { "@id": origin + "/#website" } },
    { "@type": "Service", "@id": url + "#service", url, name, description: page.intro,
      provider: { "@type": "Person", "@id": origin + "/#person", name: "Kacper Bernecki", url: origin + "/" } },
    { "@type": "BreadcrumbList", itemListElement: [[t("Strona główna","Home"), t("/","/en")], [t("Usługi","Services"), directoryPath(en)], [name, specialistPath(id, en)]].map(
      ([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: origin + path })) },
    { "@type": "FAQPage", "@id": url + "#faq", mainEntity: page.faq.map(([name, text]) => (
      { "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) }
  ] };
  return <main className="site-page svc" lang={t("pl","en")}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g,"\\u003c") }}/>
    <div className="svc-shell">
      <nav className="svc-crumb" aria-label={t("Ścieżka nawigacji","Breadcrumb")}>
        <Link href={directoryPath(en)}>{t("Usługi","Services")}</Link><span aria-hidden="true">/</span><span>{name}</span>
      </nav>
      <header className="svc-intro">
        <div>
          <h1>{page.heading}</h1>
          <p className="svc-lead">{page.intro}</p>
          <div className="svc-actions">
            <Link href={contact}>{t("Zapytaj o wycenę", "Request a quote")}</Link>
            <a href="#scope">{t("Zakres i koszt","Scope and cost")}</a>
          </div>
        </div>
        <ServiceBrief key={url} en={en} title={page.heading} questions={page.ask}/>
      </header>
      <section className="svc-related" data-service-fit="">
        <h2>{t("W czym mogę pomóc?", "Where I can help")}</h2>
        <p>{page.start}</p>
        <div className="sw-compare">{page.options.map(([name, description]) =>
          <article key={name}><h3>{name}</h3><p>{description}</p></article>)}</div>
      </section>
      <section className="svc-split">
        <div><h2>{t("Przykłady z mojej pracy", "Examples of my work")}</h2><p>{page.example}</p></div>
        <div>{page.proof.map(([name, path]) => <Link className="svc-evidence" href={path} key={path}><span>{name}</span></Link>)}</div>
      </section>
      <section id="scope" className="svc-split" data-scope="">
        <div>
          <h2>{t("Zakres i koszt", "Scope and cost")}</h2>
          <p>{page.price}</p>
          <div className="svc-subnav">
            <Link href={t("/cennik","/en/pricing")}>{t("Cennik usług","Service prices")}</Link>
            <Link href={t("/pakiety","/en/packages")}>{t("Pakiety","Packages")}</Link>
          </div>
        </div>
        <ol className="svc-list">{page.steps.map((step,i) => <li key={step}><span aria-hidden="true">0{i+1}</span>{step}</li>)}</ol>
      </section>
      {id === "advisor" && en && <section id="plans" className="svc-related">
        <h2>Engagement options</h2>
        <div className="sw-compare">{plans.map(([code, name, fee, scope]) => <article key={code}>
          <h3>{name}</h3><p><strong>{fee}</strong><br/>{scope}</p>
          <Link href={"/en/contact?pakiet=" + code + "#zapytanie"}>Discuss {name.toLowerCase()}</Link>
        </article>)}</div>
      </section>}
      <section id="faq" className="svc-split">
        <h2>{t("Pytania przed zleceniem", "Questions before we start")}</h2>
        <div>{page.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </section>
      <nav className="svc-related" aria-label={t("Powiązane usługi", "Related services")} data-related="">
        <h2>{t("Dalsze kroki", "Next steps")}</h2>
        <div className="svc-grid">{page.links.map(([name, path]) => <Link key={path} href={path}>{name}</Link>)}</div>
      </nav>
      <BuyerGuideLinks topic={id} en={en} />
      <section className="svc-close">
        <div><h2>{t("Co chcesz osiągnąć?", "What would you like to achieve?")}</h2>
          <p>{t("Opowiedz o firmie i jednym celu na najbliższy miesiąc. Wspólnie ustalimy, jakie materiały przygotować.", "Describe your business and one decision you need to make. I’ll suggest a first step and the information we’ll need.")}</p>
          <p className="svc-sign">Kacper Bernecki</p>
        </div>
        <Link href={contact}>{t("Omów projekt", "Discuss your project")}</Link>
      </section>
    </div>
  </main>;
}
