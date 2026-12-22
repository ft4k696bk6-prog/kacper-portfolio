import { ProductEnding } from "@/components/bai-day/Ending";
import { DigitalWorkers } from "@/components/DigitalWorkers";
import { BaiShowcase, TryBai } from "@/components/BAIShowcase";
import { baiScreens, baiFilms, baiMedia, filmLength } from "@/content/bai-media";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { operationPath } from "@/content/operations";
import { automationContent } from "@/content/automation-growth";
import {
  automationAlternates,
  automationRoutes,
  portfolioOrigin,
  salesAutomationRoutes,
  type AutomationKind,
  type AutomationLanguage,
} from "@/content/automation-routes";
import { AutomationContactLink } from "@/components/AutomationContactLink";
import { automationExamples, growthLinks } from "@/content/automation-workflows";

const related: Record<AutomationKind, AutomationKind[]> = {
  workers: ["case", "ai", "process", "support", "inbox", "booking", "social", "cost"],
  ai: ["workers", "process", "support", "inbox", "social", "booking", "cost", "case"],
  process: ["workers", "ai", "inbox", "cost", "case"],
  support: ["workers", "inbox", "booking", "ai", "case"],
  inbox: ["workers", "support", "booking", "ai", "social", "case"],
  social: ["workers", "inbox", "process", "case"],
  booking: ["workers", "inbox", "process", "cost", "case"],
  cost: ["workers", "ai", "process", "inbox", "case"],
  author: ["workers", "case", "ai", "social", "cost"],
  case: ["workers", "cost", "support", "inbox", "social", "process", "booking"],
};


export function automationMetadata(kind: AutomationKind, lang: AutomationLanguage): Metadata {
  const page = automationContent[kind][lang];
  const canonical = portfolioOrigin + automationRoutes[kind][lang];
  const isArticle = kind === "case" || kind === "cost";
  return {
    title: page.title,
    description: page.desc,
    alternates: { canonical, languages: automationAlternates(kind) },
    openGraph: {
      title: page.title,
      description: page.desc,
      url: canonical,
      type: isArticle ? "article" : "website",
      locale: lang === "pl" ? "pl_PL" : "en_US",
      alternateLocale: lang === "pl" ? "en_US" : "pl_PL",
      images: [kind === "case" || kind === "workers" ? "/bai/share-" + lang + ".jpg" : "/opengraph-image"],
    },
  };
}

export function AutomationGrowthPage({ kind, lang, demos, story }: { kind: AutomationKind; lang: AutomationLanguage; demos?: ReactNode; story?: ReactNode }) {
  const en = lang === "en";
  const page = automationContent[kind][lang];
  const example = automationExamples[kind][lang];
  const canonical = portfolioOrigin + automationRoutes[kind][lang];
  const root = en ? "/en" : "/";
  const parent = kind === "case"
    ? { href: en ? "/en/case-studies" : "/case-studies", label: en ? "Case studies" : "Realizacje" }
    : kind === "ai" || kind === "author"
      ? null
      : { href: automationRoutes.ai[lang], label: en ? "AI implementation" : "Wdrożenia AI" };
  const names = [en ? "Home" : "Portfolio", ...(parent ? [parent.label] : []), kind === "case" ? "B-AI" : page.h1];
  const urls = [portfolioOrigin + root, ...(parent ? [portfolioOrigin + parent.href] : []), canonical];
  const provider = { "@type": "Person", "@id": portfolioOrigin + "/#person", name: "Kacper Bernecki", url: portfolioOrigin };
  const isBai = kind === "case";
  const workers = kind === "workers";
  const publicOffer = workers;
  const product = (en ? "/en" : "") + "/b-ai/";
  const videos = isBai ? baiFilms(lang).map(film => ({
    "@type": "VideoObject", "@id": canonical + "#film-" + film.id,
    name: film.name, description: film.text, inLanguage: film.lang,
    uploadDate: film.captions ? "2026-12-22T00:00:00Z" : "2026-12-21T00:00:00Z", duration: filmLength(film.duration, true),
    thumbnailUrl: portfolioOrigin + baiMedia + film.poster + ".jpg",
    contentUrl: portfolioOrigin + baiMedia + film.id + ".mp4",
  })) : [];
  const entity = kind === "case" || kind === "cost"
    ? { "@type": "Article", "@id": canonical + "#article", headline: page.h1, description: page.desc, mainEntityOfPage: canonical, inLanguage: lang, dateModified: isBai ? "2026-12-22" : "2026-12-21", author: provider,
        ...(isBai && {
          image: baiScreens(lang).map(s => portfolioOrigin + s.src), video: videos,
          headline: page.h1,
          url: canonical,
          articleSection: en ? ["Digital employees", "Sales", "Transport", "Cost control", "Customer service", "Production"] : ["Cyfrowi pracownicy", "Sprzedaż", "Transport", "Kontrola kosztów", "Obsługa klienta", "Produkcja"],
          about: { "@type": "Service", "@id": portfolioOrigin + product + "#service", name: page.h1, url: portfolioOrigin + product, provider,
            description: page.faq[0][1],
            brand: { "@type": "Brand", name: "B-AI", url: portfolioOrigin + product },
            audience: { "@type": "BusinessAudience", audienceType: en ? "Sales, logistics, finance, manufacturing and service teams" : "Działy sprzedaży, logistyki, finansów, produkcji i serwisu" },
            serviceType: en ? "Digital employees, business process automation and operational dashboards" : "Cyfrowi pracownicy, automatyzacja procesów i panele operacyjne" }
        }) }
    : kind === "author"
      ? { "@type": "ProfilePage", "@id": canonical + "#profile", mainEntity: provider, inLanguage: lang, url: canonical }
      : { "@type": "Service", "@id": canonical + "#service", name: page.h1, description: page.desc, url: canonical, provider,
          areaServed: { "@type": "Country", name: en ? "Poland" : "Polska" },
          ...(workers && {
            serviceType: en ? "Custom digital workers and workflow automation" : "Wdrożenie cyfrowych pracowników i automatyzacja procesów",
            brand: { "@type": "Brand", name: "B-AI", url: portfolioOrigin + product },
            image: portfolioOrigin + "/bai/share-" + lang + ".jpg",
            audience: { "@type": "BusinessAudience", audienceType: en ? "Businesses" : "Firmy" },
            subjectOf: { "@id": portfolioOrigin + automationRoutes.case[lang] + "#article" },
          }) };
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      entity,
      ...(page.faq.length ? [{ "@type": "FAQPage", "@id": canonical + "#faq", inLanguage: lang,
        mainEntity: page.faq.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) }] : []),
      { "@type": "BreadcrumbList", itemListElement: names.map((name, i) => ({ "@type": "ListItem", position: i + 1, name, item: urls[i] })) },
    ],
  };

  const examples = (
    <section id="zastosowania" className="scroll-mt-24 border-b border-white/15 py-12 md:py-16">
          <h2 className="text-3xl font-semibold">{workers ? (en ? "What can a digital worker do?" : "Co może robić cyfrowy pracownik?") : kind === "booking" ? page.sections[0][0] : en ? "How it works in practice" : "Jak to wygląda w praktyce"}</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {page.sections.map(([title, body], index) => <article key={title} className="rounded-xl border border-white/15 bg-white/[.025] p-5 md:p-7">
              <h3 className="text-xl font-semibold">{kind === "booking" && index === 0 ? (en ? "Choosing and confirming a slot" : "Wybór i potwierdzenie terminu") : title}</h3>
              <p className="mt-3 leading-7 text-white/75">{body}</p>
            </article>)}
          </div>
        </section>
  );

  return (
    <main lang={lang} className={"site-page automation-page min-h-screen bg-[var(--brand-black)] text-white" + (isBai ? " bcs-page" : "")}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      {isBai && <section className="bai-project-live" aria-label="B-AI">{story}</section>}
      <div className={isBai ? "bcs-materials" : "mx-auto max-w-6xl px-5 pb-24 pt-28 sm:pt-32 md:px-8 md:pt-36"}>
        <nav className="flex flex-wrap gap-x-2 gap-y-1 text-sm text-white/65" aria-label={en ? "Breadcrumb" : "Ścieżka strony"}>
          <Link className="underline-offset-4 hover:underline" href={root}>{names[0]}</Link>
          <span aria-hidden="true">/</span>
          {parent && <><Link className="underline-offset-4 hover:underline" href={parent.href}>{parent.label}</Link><span aria-hidden="true">/</span></>}
          <span aria-current="page">{names.at(-1)}</span>
        </nav>

        {workers ? <DigitalWorkers en={en}/> : isBai ? <>
          <section className="bcs-intro" id="ekrany">
          <div>
            <p className="bcs-by">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/bai/orbit.svg" width="34" height="34" alt=""/>
              <Link href={automationRoutes.author[lang]}>Kacper Bernecki</Link>
            </p>
            <h2 className="bcs-screens-title">{en ? "Try B-AI" : "Wypróbuj B-AI"} <span>{en ? "Chat, workspace and dashboard" : "Czat, plansza i panel"}</span></h2>
            <p>{page.intro}</p>
            <div className="bcs-actions">
              <TryBai en={en} place="hero"/>
              <a href="#demo">{en ? "Explore workflows" : "Zobacz przykłady"}</a>
            </div>
          </div>
          <BaiShowcase en={en}/>
          </section></> : <header className="grid gap-8 border-b border-white/15 pb-12 pt-8 md:pb-16 md:pt-12 lg:grid-cols-[1.15fr_.85fr] lg:items-start">
          <div>
            {kind !== "author" && <Link href={automationRoutes.author[lang]} className="text-sm font-medium text-white/70 underline-offset-4 hover:underline">Kacper Bernecki</Link>}
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-[1.12] tracking-tight md:text-6xl">{page.h1}</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-white/75">{page.intro}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <AutomationContactLink kind={kind} lang={lang} position="hero" />
              <a href={demos ? "#demo" : "#zastosowania"} className="inline-flex min-h-12 items-center rounded-lg border border-white/25 px-5 py-3 hover:border-white/60">
                {demos ? (en ? "Try the demo" : "Wypróbuj demo") : (en ? "See what it includes" : "Zobacz zakres")}
              </a>
            </div>
          </div>
          <section aria-label={en ? "Workflow example" : "Przykładowy proces"} className="grid gap-px overflow-hidden rounded-2xl border border-white/15 bg-white/15">
            {example.map(([label, body]) => (
              <div key={label} className="bg-[#15161b] p-5 md:p-6">
                <h2 className="text-sm font-semibold text-white">{label}</h2>
                <p className="mt-2 text-sm leading-6 text-white/75">{body}</p>
              </div>
            ))}
          </section>
        </header>}

        {!isBai && demos && <section id="demo" className="scroll-mt-24 space-y-12 border-b border-white/15 py-12 md:py-16">{demos}</section>}
        {isBai && <details className="bcs-films">
          <summary>{en ? "Watch all five recordings" : "Obejrzyj pięć nagrań z B-AI"}</summary>
          <div>{baiFilms(lang).map(film => <article key={film.id}>
            <h2><a href={baiMedia + film.id + ".mp4"} target="_blank" rel="noopener noreferrer">{film.name} · {filmLength(film.duration)}</a></h2>
            <p>{film.text}</p>
          </article>)}</div>
          <p>{en ? "The first two videos show the English interface. The three earlier recordings are in Polish. All five are silent." : "Dwa pierwsze filmy pokazują obecny widok. Trzy kolejne to wcześniejsze nagrania. Wszystkie są bez dźwięku."}</p>
        </details>}
        {isBai ? <details className="bcs-extra">
          <summary>{en ? "Six examples from sales, logistics, production and finance" : "Sześć przykładów ze sprzedaży, logistyki, produkcji i finansów"}</summary>
          {examples}
        </details> : examples}

        {isBai && demos && <details className="bcs-extra">
          <summary>{en ? "Try three more tasks in the inbox, CRM and publishing calendar" : "Przetestuj trzy zadania w skrzynce, CRM i kalendarzu publikacji"}</summary>
          <section id="demo" className="scroll-mt-24 space-y-12 pb-9 pt-5">{demos}</section>
        </details>}

        {isBai ? <ProductEnding en={en} project/> : <>
        <section id="faq" className="grid gap-7 border-b border-white/15 py-12 md:py-16 lg:grid-cols-[.65fr_1.35fr]">
          <h2 className="text-3xl font-semibold">{en ? "Common questions" : "Najczęstsze pytania"}</h2>
          <div className="space-y-3">{page.faq.map(([question, answer]) => <details key={question} className="rounded-xl border border-white/15 p-5">
            <summary className="cursor-pointer font-medium">{question}</summary>
            <p className="mt-3 leading-7 text-white/75">{answer}</p>
          </details>)}</div>
        </section>

        <section className="py-12 md:py-16">
          <h2 className="text-3xl font-semibold">{en ? "Related services and projects" : "Powiązane usługi i realizacje"}</h2>
          <p className="mt-4 max-w-3xl leading-7 text-white/85">
            <Link className="underline underline-offset-4 hover:text-white" href={operationPath(lang)}>
              {en ? "Business software for 30 workflows" : "Programy dla firm i 30 procesów"}
            </Link>
            {(["workers","case","process","support","ai","inbox","cost"] as AutomationKind[]).includes(kind) && <>
              {" · "}<Link className="underline underline-offset-4 hover:text-white" href={operationPath(lang,"claims")}>{en ? "Complaint management" : "System do obsługi reklamacji"}</Link>
              {" · "}<Link className="underline underline-offset-4 hover:text-white" href={operationPath(lang,"invoices")}>{en ? "Invoice approvals" : "Obieg faktur kosztowych"}</Link>
              {" · "}<Link className="underline underline-offset-4 hover:text-white" href={operationPath(lang,"spend")}>{en ? "Cost analysis" : "Analiza kosztów"}</Link>
            </>}
          </p>
          {kind === "booking" && (
            <p className="mt-4 max-w-3xl leading-7 text-white/75">
              {en
                ? "For example, a customer moves an appointment from Tuesday to Thursday. The calendar frees up the Tuesday slot and the customer gets a reminder for Thursday only."
                : "Przykład z kalendarza wizyt. Klient przekłada wizytę z wtorku na czwartek. Wtorkowy termin wraca do puli wolnych miejsc, a klient dostaje przypomnienie tylko o czwartkowej wizycie."}
            </p>
          )}
          {(["support", "inbox", "process", "cost", "workers"] as AutomationKind[]).includes(kind) &&
            <p className="mt-4 max-w-3xl leading-7 text-white/85">
              <Link className="underline underline-offset-4 hover:text-white" href={automationRoutes.case[lang] + (
                kind === "support" ? "#sprawa" : kind === "inbox" ? "#dzialy" : kind === "cost" ? "#paczki" : "#wdrozenie")}>
                {kind === "support" ? (en ? "Follow a claim from a customer email to collection" : "Prześledź reklamację od e-maila klienta po odbiór")
                  : kind === "inbox" ? (en ? "Check how a team routes invoices and claims" : "Zobacz, jak zespół rozdziela faktury i reklamacje")
                  : kind === "cost" ? (en ? "See how B-AI identifies savings on packaging" : "Zobacz, jak B-AI wykrywa oszczędności na paczkach")
                  : (en ? "Plan a B-AI deployment" : "Zaplanuj wdrożenie B-AI")}
              </Link>
            </p>}
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {[
              ...related[kind].map((item) => [automationRoutes[item][lang], automationContent[item][lang].h1]),
              [salesAutomationRoutes[lang], en ? "Lead and sales automation" : "Automatyzacja leadów i sprzedaży"],
              ...growthLinks[kind][lang],
            ].map(([href, label]) => <Link key={href} href={href} className="flex items-center justify-between gap-5 rounded-xl border border-white/15 p-4 hover:border-white/50">
              <span>{label}</span>
            </Link>)}
          </div>
        </section>

        <section id="rozmowa" className="scroll-mt-24 rounded-2xl border border-white/20 bg-white/[.05] p-6 md:p-9">
          <h2 className="text-3xl font-semibold">{en ? "What would you like to automate?" : "Co chcesz zautomatyzować?"}</h2>
          <p className="mb-6 mt-3 max-w-2xl leading-7 text-white/75">{en
            ? "Tell me where the workflow starts, what your team handles manually and which tools you use. I'll help define a first implementation."
            : "Napisz, gdzie zaczyna się proces, co zespół robi ręcznie i jakich narzędzi używa. Na tej podstawie ustalimy zakres pierwszego wdrożenia."}</p>
          {publicOffer ? <div className="bcs-end">
            <TryBai en={en} place="footer"/>
            <Link href={product + "#contact"}>{en ? "Request a custom quote" : "Indywidualna wycena"}</Link>
          </div> : <AutomationContactLink kind={kind} lang={lang} position="footer" />}
          <p className="mt-5 text-sm text-white/65">Kacper Bernecki · {en ? "Updated" : "Aktualizacja"} 22 {en ? "December" : "grudnia"} 2026</p>
        </section>
        </>}
      </div>
    </main>
  );
}
