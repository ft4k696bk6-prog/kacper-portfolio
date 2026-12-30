import { rescuePath } from "@/content/ai-rescue";
import { resourcePath } from "@/content/decision-resources";
import { ExampleQuote } from "./ExampleQuote";
import { BuyerGuideLinks } from "./BuyerGuideLinks";
import { projectPreview } from "@/lib/project-preview";
import type { Metadata } from "next";
import Link from "next/link";
import { commercialServiceDetails } from "@/content/commercial-services";
import { editions } from "@/content/commercial-pairs";
import { getOffer } from "@/content/service-scopes";
import { directoryPath, serviceAlternates, serviceGroups, servicePath, serviceRoutes, softwarePath, type ServiceKey } from "@/content/service-routes";
import { ServiceBrief } from "./ServiceBrief";
import "./services.css";

const origin = "https://bernecki.dev";
const illustration: Partial<Record<ServiceKey, string>> = {
  "program-do-ofertowania": "leasing-calculator-app",
  "kalkulator-wyceny-na-strone": "starcars-live-current",
  "landing-page": "starcars-live-current",
  "mvp-dla-startupow": "beatmarket-live",
  "sklepy-internetowe": "isto-live-nov08",
  "aplikacje-saas": "cardevo-website-r2",
  "aplikacje-webowe-na-zamowienie": "bcrm-admin-dashboard",
  "crm-z-ai": "bcrm-admin-dashboard"
};
function cover(key: ServiceKey, en: boolean) {
  if (key === "chatbot-ai-dla-firm") return "/bai/showcase/" + (en ? "en" : "pl") + "-desktop-chat.jpg";
  if (illustration[key]) return "/images/projects/" + illustration[key] + ".jpg";
  return undefined;
}

const label = (key: ServiceKey, en: boolean) => en ? serviceRoutes[key][1] : commercialServiceDetails[key].title;

export function serviceMetadata(key: ServiceKey, en: boolean): Metadata {
  const canonical = origin + servicePath(key, en);
  const name = label(key, en);
  const title = name.length <= 48 ? name + " | Bernecki.dev" : name;
  const description = editions[key].summary[en ? 1 : 0];
  const image = cover(key, en) || "/api/share-image?view=business&lang=" + (en ? "en" : "pl") + "&v=20261214-2";
  return {
    title: { absolute: title }, description,
    alternates: { canonical, languages: serviceAlternates(key) },
    openGraph: { type: "website", locale: en ? "en_US" : "pl_PL", url: canonical, title, description, images: [origin + image] },
    twitter: { card: "summary_large_image", title, description, images: [origin + image] }
  };
}

export function ServiceOffer({ serviceKey: key, en }: { serviceKey: ServiceKey; en: boolean }) {
  const index = en ? 1 : 0;
  const t = (pl: string, english: string) => en ? english : pl;
  const local = commercialServiceDetails[key];
  const offer = getOffer(key);
  if (!offer) throw new Error("Missing scope for " + key);
  const edition = editions[key];
  const { problem, scenario, decision, caution } = en ? edition.en : local;
  const { scope, check, result } = en ? edition.en : offer;
  const questions = en ? edition.en.faq : (local.faq ?? []).map(({ q, a }) => [q, a] as const);
  const category = serviceGroups.find(group => group.keys.some(item => item === key))!.label[index];
  const name = label(key, en);
  const intro = edition.summary[index];
  const url = origin + servicePath(key, en);
  const contact = t("/kontakt?usluga=", "/en/contact?service=") + encodeURIComponent(name) + "#zapytanie";
  const photo = cover(key, en);
  const nav = [[t("Strona główna", "Home"), t("/", "/en")], [t("Usługi", "Services"), directoryPath(en)], [name, servicePath(key, en)]];
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage", "@id": url + "#webpage", url, name, description: intro,
        inLanguage: t("pl-PL", "en"), isPartOf: { "@id": origin + "/#website" },
        mainEntity: { "@id": url + "#service" }, breadcrumb: { "@id": url + "#breadcrumbs" }
      },
      {
        "@type": "Service", "@id": url + "#service", url, name, serviceType: category,
        description: intro, provider: { "@id": origin + "/#person", "@type": "Person", name: "Kacper Bernecki", url: origin + "/" },
        ...(photo && { image: origin + photo }),
        subjectOf: edition.evidence.map(item => ({ "@type": "WebPage", url: origin + item.path[index], name: item.label[index] }))
      },
      { "@type": "BreadcrumbList", "@id": url + "#breadcrumbs", itemListElement: nav.map(([name, path], i) =>
        ({ "@type": "ListItem", name, position: i + 1, item: origin + path })) },
      ...(questions.length ? [{
        "@type": "FAQPage", "@id": url + "#faq",
        mainEntity: questions.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } }))
      }] : [])
    ]
  };
  return <main className="site-page svc" lang={t("pl", "en")}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}/>
    <div className="svc-shell">
      <nav className="svc-crumb" aria-label={t("Ścieżka nawigacji", "Breadcrumb")}>
        <Link href={directoryPath(en)}>{nav[1][0]}</Link><span aria-hidden="true">/</span><span>{category}</span>
      </nav>
      <header className="svc-intro">
        <div>
          <h1>{name}</h1>
          <p className="svc-lead">{intro}</p>
          <div className="svc-actions">
            <Link href={contact}>{t("Zapytaj o wycenę", "Request a quote")}</Link>
            {key === "kalkulator-wyceny-na-strone" && <a href="#demo">{t("Wypróbuj kalkulator", "Try the calculator")}</a>}
            <a href="#scope">{t("Sprawdź zakres i koszt", "Scope and cost")}</a>
          </div>
        </div>
        <ServiceBrief key={url} en={en} title={name} questions={check}/>
      </header>
      {key === "kalkulator-wyceny-na-strone" && <ExampleQuote en={en}/>}
      <section className="svc-story svc-split" data-service-fit="">
        <div>
          <p className="svc-over">{t("Kiedy warto", "When it fits")}</p>
          <h2>{t("Czy to rozwiąże Twój problem?", "Is this the right fit?")}</h2>
          <p>{problem}</p>
        </div>
        <div>
          <h3>{t("Przykładowe wdrożenie", "A practical example")}</h3>
          <p>{scenario}</p>
          <p className="svc-decision">{decision}</p>
          {key === "dokonczenie-aplikacji" && <div className="svc-subnav"><Link href={rescuePath("lovable", en ? "en" : "pl")}>{t("Naprawa projektu Lovable", "Lovable app repair")}</Link><Link href={rescuePath("vercel", en ? "en" : "pl")}>{t("Naprawa wdrożenia Vercel", "Vercel deployment repair")}</Link></div>}
          {key === "integracje-api" && <div className="svc-subnav"><Link href={rescuePath("automation", en ? "en" : "pl")}>{t("Naprawa automatyzacji Make i n8n", "Make and n8n workflow repair")}</Link><Link href={rescuePath("leads", en ? "en" : "pl")}>{t("Leady z Facebooka nie trafiają do CRM", "Facebook leads not reaching CRM")}</Link></div>}
        </div>
      </section>
      <section id="scope" className="svc-split" data-scope="">
        <div>
          <p className="svc-over">{t("Współpraca", "Working together")}</p>
          <h2>{t("Zakres i koszt", "Scope and cost")}</h2>
          <p>{edition.price[index]}</p>
          <div className="svc-subnav">
            <Link href={t("/cennik", "/en/pricing")}>{t("Cennik usług", "Service prices")}</Link>
            <Link href={t("/pakiety", "/en/packages")}>{t("Pakiety", "Packages")}</Link>
          </div>
        </div>
        <ol className="svc-list">{scope.map((step, i) => <li key={step}>
          <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>{step}
        </li>)}</ol>
      </section>
      <section className="svc-split svc-proof">
        <div>
          <h2>{t("Co otrzymasz?", "What you receive")}</h2>
          <p>{result}</p><p>{caution}</p>
        </div>
        <div>
          <h3>{t("Realizacje i narzędzia", "Projects and tools")}</h3>
          {edition.evidence.map((example, i) => <Link className="svc-evidence" key={example.path[index]} href={example.path[index]}>
            {i === 0 && photo &&
              // The adjacent caption describes the linked project.
              // eslint-disable-next-line @next/next/no-img-element
              <img {...projectPreview(photo, "example")} alt="" width="720" height="405" loading="lazy"/>}
            <span>{example.label[index]}</span>
          </Link>)}
        </div>
      </section>
      {questions.length > 0 && <section id="faq" aria-labelledby="svc-faq" className="svc-split">
        <h2 id="svc-faq">{t("Pytania przed zleceniem", "Before you commission the work")}</h2>
        <div>{questions.map(([question, answer]) => <details key={question}>
          <summary>{question}</summary><p>{answer}</p>
        </details>)}</div>
      </section>}
      <nav data-related="" className="svc-related" aria-label={t("Powiązane usługi", "Related services")}>
        <h2>{t("Powiązane usługi", "Related services")}</h2>
        <div className="svc-grid">{edition.related.map(item => <Link key={item} href={servicePath(item, en)}>{label(item, en)}</Link>)}</div>
        <div className="svc-subnav">
          {["wdrozenie-crm","aplikacje-webowe-na-zamowienie","aplikacja-zamiast-excela","aplikacje-saas","mvp-dla-startupow"].includes(key) &&
            <Link href={resourcePath("ownership",en)}>{t("Policz koszt wdrożenia i utrzymania","Compare setup and running costs")}</Link>}
          <Link href={directoryPath(en)}>{t("Wszystkie usługi", "All services")}</Link>
          <Link href={softwarePath(en)}>{t("Oprogramowanie na zamówienie", "Custom software development")}</Link>
        </div>
      </nav>
      <BuyerGuideLinks topic={key} en={en} />
      <section className="svc-close">
        <div><h2>{t("Od czego zaczniemy?", "Where do we start?")}</h2>
          <p>{t("Opisz jedno zadanie, które chcesz usprawnić. Odpowiem, co warto zrobić najpierw i od czego zależy cena.", "Tell me about one task you want to improve. I’ll outline a first step and what will affect the cost.")}</p>
          <p className="svc-sign">Kacper Bernecki</p>
        </div>
        <Link href={contact}>{t("Omów projekt", "Discuss your project")}</Link>
      </section>
    </div>
  </main>;
}
