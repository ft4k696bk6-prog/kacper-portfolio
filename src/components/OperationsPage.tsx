import type { Metadata } from "next";
import Link from "next/link";
import { automationRoutes, portfolioOrigin } from "@/content/automation-routes";
import { countyId, resourcePath } from "@/content/decision-resources";
import cityCounts from "@/content/regon-cities.json";
import { commercialServiceDetails } from "@/content/commercial-services";
import { operationsExamples } from "@/content/operations-examples";
import { scenarioAlternates, scenarioUrl } from "@/content/operations-paths";
import { directoryPath, servicePath, serviceRoutes, softwarePath } from "@/content/service-routes";
import type { ScenarioKey } from "@/lib/operations-models";
import { seoTitle } from "@/lib/seo";
import { getServiceCity } from "@/lib/service-cities";
import { OperationsCalculator } from "./OperationsCalculator";
import "./decision-resources.css";
import "./operations.css";

const evidence = {
  "b-ai": ["B-AI w obsłudze zapytań", "B-AI for customer enquiries"],
  "b-crm": ["B-CRM i praca zespołu", "Team workflows in B-CRM"],
  "isto-kebab": ["Konfiguracja zamówienia w Isto Kebab", "Building an order at Isto Kebab"],
  "kalkulator-leasingu": ["Kalkulator leasingu", "Lease calculator"],
  starcars: ["Strona i wycena w StarCars", "StarCars website and cost estimate"],
  motomizer: ["Katalog Motomizer", "Motomizer catalogue"],
  cardevo: ["Karty Cardevo", "Cardevo passes"],
  "re-energy-meta-ads": ["Kampanie Re-Energy", "Re-Energy campaigns"],
};

export function operationsMetadata(key:ScenarioKey, en:boolean):Metadata {
  const i = en ? 1 : 0;
  const example = operationsExamples[key];
  const canonical = portfolioOrigin + scenarioUrl(key,en);
  const title = seoTitle(example.title[i]);
  const description = example.question[i] + (en
    ? " Try the calculator with your own figures and see a sample implementation and acceptance test."
    : " Podstaw swoje liczby w kalkulatorze. Zobacz zakres wdrożenia i konkretny test odbioru.");
  const image = portfolioOrigin + "/api/share-image?view=business&lang=" + (en ? "en" : "pl") + "&v=20261214-2";
  return {
    title: { absolute:title }, description,
    alternates: { canonical, languages:scenarioAlternates(key) },
    openGraph: { type:"website", title, description, url:canonical, locale:en?"en_US":"pl_PL", images:[image] },
    twitter: { card:"summary_large_image", title, description, images:[image] },
  };
}

export function OperationsPage({scenario:key,en}:{scenario:ScenarioKey;en:boolean}) {
  const i = en ? 1 : 0;
  const t = (pl:string,eng:string) => en ? eng : pl;
  const city = getServiceCity(key)!;
  const [county, previous, current, previousTen, currentTen] = cityCounts[key] as [string,number,number,number,number];
  const localFormat = en ? "en-GB" : "pl-PL";
  const count = new Intl.NumberFormat(localFormat, { useGrouping:"always" }).format;
  const diff = new Intl.NumberFormat(localFormat, { useGrouping:"always", signDisplay:"exceptZero" }).format;
  const { service, proof, topic, title, situation, question, rule, proposal, check, scope, next } = operationsExamples[key];
  const url = portfolioOrigin + scenarioUrl(key,en);
  const support = service==="automatyzacja-obslugi-klienta";
  const serviceName = support ? t("Automatyzacja obsługi klienta","Customer service automation")
    : t(commercialServiceDetails[service].title,serviceRoutes[service][1]);
  const offer = support ? automationRoutes.support[en ? "en" : "pl"] : servicePath(service,en);
  const contact = t("/kontakt?usluga=", "/en/contact?service=") + (support ?
    encodeURIComponent("AI i automatyzacja") + "&proces=support" : encodeURIComponent(serviceName)) + "#zapytanie";
  const directory = directoryPath(en);
  const allExamples = directory + t("#przyklady","#examples");
  const home = portfolioOrigin + t("/","/en");
  const description = operationsMetadata(key,en).description;
  const schema = {
    "@context":"https://schema.org",
    "@graph":[
      { "@type":"WebPage", "@id":url+"#webpage", url, name:title[i], description, inLanguage:t("pl-PL","en"),
        isPartOf:{"@id":portfolioOrigin+"/#website"}, breadcrumb:{"@id":url+"#breadcrumbs"},
        mainEntity:{"@id":url+"#service"}, author:{"@id":portfolioOrigin+"/#person"} },
      { "@type":"Service", "@id":url+"#service", name:serviceName, serviceType:serviceName, url, description:proposal[i],
        provider:{"@type":"Person","@id":portfolioOrigin+"/#person", name:"Kacper Bernecki",url:home},
        areaServed:{"@type":"City",name:city.name,containedInPlace:{"@type":"Country",name:t("Polska","Poland")}}},
      { "@type":"BreadcrumbList","@id":url+"#breadcrumbs", itemListElement:[
        {"@type":"ListItem",position:1,name:"Bernecki.dev",item:home},
        {"@type":"ListItem",position:2,name:t("Usługi","Services"),item:portfolioOrigin+directory},
        {"@type":"ListItem",position:3,name:title[i],item:url},
      ]},
    ],
  };
  return <main className="site-page decision-page ops-page" lang={t("pl","en")}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
    <div className="resource-wrap">
      <Link href={allExamples} className="resource-back">{t("Usługi i kalkulatory dla firm","Services and business calculators")}</Link>
      <header className="resource-head">
        <h1>{title[i]}</h1>
        <p className="ops-eyebrow">{t("Przykładowa sytuacja","Example scenario")} · {topic[i]}</p>
        <p>{situation[i]}</p>
      </header>
      <OperationsCalculator key={key+i} scenario={key} en={en} question={question[i]} rule={rule[i]} />
      <div className="ops-detail">
        <section className="resource-prose">
          <h2 id="zakres">{t("Co mogę wdrożyć","What I can build")}</h2>
          <p>{proposal[i]}</p>
          <Link href={offer}>{serviceName}</Link>
        </section>
        <section className="resource-prose">
          <h2>{t("Jak sprawdzić wdrożenie","How to test it")}</h2>
          <p>{check[i]}</p>
          <div className="ops-evidence">
            <span>{t("Z mojego portfolio","From my portfolio")}</span>
            <Link href={t("/case-studies/","/en/case-studies/")+proof}>{evidence[proof][i]}</Link>
          </div>
        </section>
      </div>
      <aside className="ops-region" aria-labelledby="ops-region-title">
        <div>
          <h2 id="ops-region-title">{city.name} · REGON</h2>
          <p>{t("Wrzesień 2026 i zmiana w ciągu roku", "September 2026 and annual change")}</p>
        </div>
        <dl>
          <div>
            <dt>{t("Podmioty ogółem", "All registered entities")}</dt>
            <dd>{count(current)} <small>({diff(current-previous)})</small></dd>
          </div>
          <div>
            <dt>{t("Co najmniej 10 pracujących", "At least 10 people working")}</dt>
            <dd>{count(currentTen)} <small>({diff(currentTen-previousTen)})</small></dd>
          </div>
        </dl>
        <div className="ops-region-source">
          <Link prefetch={false} href={resourcePath("market", en)+"#"+countyId(county,en)}>
            {t("Porównaj z innymi powiatami", "Compare with other counties")}
          </Link>
          <small>{t("Dane GUS, BDL P2613", "Statistics Poland, BDL P2613")} · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small>
        </div>
      </aside>
      <section className="resource-card ops-request">
        <h2>{t("Co wpływa na wycenę?","What affects the price?")}</h2>
        <p>{scope[i]}</p>
        <p>{t("Pracuję zdalnie z firmami z całej Polski. Możemy zacząć od jednej reguły i sprawdzić ją na Twoim przykładzie.",
          "I work remotely with businesses across Poland and abroad. We can start with one rule and test it against a real example from your business.")}</p>
        <div className="isto-actions">
          <Link className="resource-primary" href={contact}>{t("Poproś o wycenę","Request an estimate")}</Link>
          <Link href={t("/cennik","/en/pricing")}>{t("Cennik usług","Service pricing")}</Link>
        </div>
      </section>
      <nav className="resource-prose ops-related" aria-labelledby="lokalne-uslugi">
        <h2 id="lokalne-uslugi">{t("Inne rozwiązania dla firm","More business solutions")}</h2>
        <Link href={scenarioUrl(next,en)}>{t("Policz też","Try another calculator")} · {operationsExamples[next].topic[i]}</Link>
        <Link href={softwarePath(en)}>{t("Oprogramowanie na zamówienie","Custom software development")}</Link>
        <Link href={t("/tworzenie-stron-internetowych","/en/services/websites")}>{t("Tworzenie stron internetowych","Website development")}</Link>
        <Link href={t("/crm-i-aplikacje-webowe","/en/services/crm")}>{t("CRM i aplikacje webowe","CRM and web applications")}</Link>
        <Link href={t("/marketing-i-reklamy","/en/services/marketing")}>{t("Marketing i reklamy","Marketing and advertising")}</Link>
        <Link href={t("/cyfrowi-pracownicy","/en/services/digital-employees")}>{t("Cyfrowi pracownicy","Digital employees")}</Link>
      </nav>
    </div>
  </main>;
}
