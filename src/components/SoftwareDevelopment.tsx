import { resourcePath } from "@/content/decision-resources";
import { projectPreview } from "@/lib/project-preview";
import type { Metadata } from "next";
import Link from "next/link";
import { directoryPath, pair, softwareLabels, softwarePath } from "@/content/service-routes";
import { SoftwarePicker } from "./SoftwarePicker";
import "./services.css";

const origin = "https://bernecki.dev";
const title = ["Software house w Polsce | Oprogramowanie dla firm – Bernecki", "Custom Software Development in Poland | Kacper Bernecki"];
const intro = [
  "Tworzę aplikacje webowe, systemy CRM i integracje API dla firm. Sprawdź przykłady, ceny i kiedy lepiej rozbudować obecny system.",
  "I build web applications, custom CRM systems and API integrations in Poland. Compare a new build with improving existing software, then check scope and pricing."
];
export function softwareMetadata(en: boolean): Metadata {
  const canonical = origin + softwarePath(en);
  const name = title[en ? 1 : 0];
  const description = intro[en ? 1 : 0];
  return { title: { absolute: name }, description, alternates: { canonical, languages: pair(softwarePath(false), softwarePath(true)) },
    openGraph: { type: "website", locale: en ? "en_US" : "pl_PL", title: name, description, url: canonical,
      images: [origin + "/api/share-image?view=business&lang=" + (en ? "en" : "pl") + "&v=20261214-2"] } };
}

export function SoftwareDevelopment({ en }: { en: boolean }) {
  const index = en ? 1 : 0;
  const t = (pl: string, english: string) => en ? english : pl;
  const heading = t("Oprogramowanie na zamówienie dla firm", "Custom software development in Poland");
  const url = origin + softwarePath(en);
  const contact = t("/kontakt?usluga=", "/en/contact?service=") + encodeURIComponent(softwareLabels[index]) + "#zapytanie";
  const services = [
    [t("Aplikacje webowe", "Web application development"), t("/oferta/aplikacje-webowe-na-zamowienie", "/en/services/web-application-development")],
    [t("Dedykowany CRM", "Custom CRM development"), t("/crm-i-aplikacje-webowe", "/en/services/crm")],
    [t("Integracje API", "API integrations"), t("/oferta/integracje-api", "/en/services/api-integration")],
    [t("Automatyzacja procesów", "Business process automation"), t("/automatyzacja-procesow-biznesowych", "/en/services/business-process-automation")],
    [t("Systemy SaaS", "SaaS development"), t("/oferta/aplikacje-saas", "/en/services/saas-development")],
    [t("Strony internetowe i sklepy", "Websites and online stores"), t("/tworzenie-stron-internetowych", "/en/services/websites")],
  ];
  const options = [
    [t("Gotowy produkt", "Use an existing product"), t("Proces jest standardowy. W gotowym CRM da się przypisać klientów, ustawić etapy i wyeksportować dane. Najpierw przetestuj jedną sprzedaż na koncie próbnym.", "The process is standard. A CRM can already assign customers, manage sales stages and export data. Try completing one sale in a trial account first."), t("/oferta/wdrozenie-crm", "/en/services/crm-implementation"), t("Konfiguracja i migracja", "Configuration and migration")],
    [t("Rozbudowa systemu", "Extend the current system"), t("Sklep i magazyn działają, ale pracownik przepisuje numery zamówień. Wystarczy sprawdzić, czy oba systemy pozwalają odczytać i bezpiecznie zapisać status.", "The shop and warehouse work well, but staff copy order IDs by hand. Check whether each system can read and safely update the relevant status."), services[2][1], t("Połączenie systemów", "Connecting two systems")],
    [t("Własna aplikacja", "Build custom software"), t("Klient, instalator i handlowiec widzą inne ceny i dokumenty. Jeśli gotowy produkt nie obsłuży tych zasad, warto zbudować jeden moduł i sprawdzić go z zespołem.", "Customers, installers and sales reps see different prices and documents. When existing tools cannot enforce those rules, build one module and test it with the team."), services[0][1], t("Pierwszy moduł", "A first module")],
  ];
  const examples = [
    ["B-CRM", "b-crm", "bcrm-admin-dashboard", t("Jak przypisać zapytanie do handlowca i nie powielić rekordu przy imporcie?", "How do you assign a sales enquiry and avoid duplicates during an import?"), t("Wersja demonstracyjna pokazuje pracę na przykładowych kontaktach. Osobno opisałem wdrożenie CRM w Re-Energy.", "The demo shows a sales queue with sample records. I documented the Re-Energy CRM rollout separately.")],
    ["StarCars", "starcars", "starcars-live-current", t("Co zostaje z zapytania, gdy klient przerwie wycenę auta na telefonie?", "What happens if a customer stops halfway through a car estimate?"), t("Formularz pozwala zostawić numer na początku. Dalsze informacje uzupełniają tę samą sprawę.", "The form can capture a callback request first. Later details update the same enquiry.")],
    ["Cardevo", "cardevo", "cardevo-website-r2", t("Jak odróżnić podgląd od wydanej karty lojalnościowej?", "How do you distinguish a preview from an issued loyalty pass?"), t("Współtworzyłem zapis przez kod QR do Apple Wallet i Google Wallet. Jeśli wydanie karty jest niedostępne, klient widzi podgląd.", "I co-developed QR enrolment for Apple Wallet and Google Wallet. When issuing a pass is unavailable, the customer can see a preview.")]
  ];
  const faq = [
    [t("Czy współpracuję z firmą czy z konkretnym programistą?", "Who will work on my project?"), t("Za uzgodniony zakres odpowiadam osobiście. Zanim podpiszemy umowę, określamy, co wykonam, co zapewni Twój zespół i czy potrzebujemy dodatkowego specjalisty.", "You work directly with me, Kacper Bernecki. Before signing, we agree on my responsibilities, what your team supplies and whether a specialist is needed.")],
    [t("Czy można przejąć niedokończoną aplikację?", "Can you take over an unfinished app?"), t("Tak. Sprawdzam dostęp do kodu, sposób uruchomienia, kopie danych i największą blokadę. Po diagnozie porównuję naprawę z wymianą uszkodzonej części.", "Yes. I check the code, build, data backups and main blocker. After diagnosis I compare a repair with replacing the failing component.")],
    [t("Kto dostaje kod i dostęp do kont?", "Who owns the code and accounts?"), t("W umowie ustalamy prawa do kodu, licencje i sposób przekazania repozytorium. Przed startem wskazujemy właścicieli domeny, hostingu i kont usługodawców.", "We agree on code rights, third-party licences and repository handover in the contract. We identify the owner of the domain, hosting and provider accounts before work begins.")],
    [t("Jak wygląda współpraca zdalna i odbiór?", "How does remote delivery from Poland work?"), t("Pracuję po polsku i angielsku. Uzgadniamy godziny kontaktu, etapy i osobę podejmującą decyzje. Każdy etap ma przykład do sprawdzenia, kryteria odbioru i listę otwartych kwestii.", "I work in English and Polish. We agree on overlapping hours, milestones and a decision-maker. Each handover includes a working example, acceptance criteria and an outstanding issues list.")],
    [t("Co dzieje się po uruchomieniu?", "What happens after launch?"), t("Uzgadniamy, kto odpowiada za kopie, aktualizacje i awarie. Stałą opiekę oraz nowe funkcje wyceniam oddzielnie. Termin pierwszego wydania podaję po sprawdzeniu zakresu i zależności.", "We agree on backups, updates and incident ownership. I quote continuing support and new features separately. I estimate the first release once I understand the scope and dependencies.")]
  ];
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": url + "#webpage", name: heading, url, description: intro[index],
        inLanguage: t("pl-PL","en"), isPartOf: { "@id": origin + "/#website" }, mainEntity: { "@id": url + "#service" } },
      { "@type": "Service", "@id": url + "#service", name: heading, description: intro[index], serviceType: softwareLabels[index], url,
        provider: { "@type": "Person", name: "Kacper Bernecki", "@id": origin + "/#person", url: origin + "/" },
        hasOfferCatalog: { "@type": "OfferCatalog", name: softwareLabels[index], itemListElement: services.map(([name, path]) =>
          ({ "@type": "Offer", itemOffered: { "@type": "Service", name, url: origin + path } })) } },
      { "@type": "BreadcrumbList", itemListElement: [[t("Strona główna","Home"), t("/","/en")], [t("Usługi","Services"), directoryPath(en)], [heading,softwarePath(en)]].map(
        ([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: origin + path })) },
      { "@type": "FAQPage", "@id": url + "#faq", mainEntity: faq.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) }
    ]
  };
  return <main className="site-page svc sw" lang={t("pl", "en")}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g,"\\u003c") }}/>
    <div className="svc-shell">
      <nav className="svc-crumb" aria-label={t("Ścieżka nawigacji","Breadcrumb")}>
        <Link href={directoryPath(en)}>{t("Usługi","Services")}</Link><span aria-hidden="true">/</span><span>{t("Software house w Polsce", "Software development")}</span>
      </nav>
      <header className="svc-intro">
        <div>
          <h1>{heading}</h1>
          <p className="svc-lead">{t("Nazywam się Kacper Bernecki. Projektuję aplikacje, wdrażam CRM i łączę firmowe systemy. Zacznijmy od zadania, które zabiera Twojemu zespołowi najwięcej czasu.", "I’m Kacper Bernecki, an independent software engineer in Poland. I build web apps, CRM systems and integrations for businesses. Start with the task that takes your team the most time.")}</p>
          <div className="svc-actions">
            <Link href={contact}>{t("Zapytaj o wycenę", "Request a quote")}</Link>
            <a href="#work">{t("Zobacz realizacje", "Explore projects")}</a>
          </div>
        </div>
        <SoftwarePicker en={en}/>
      </header>
      <section data-service-fit="" className="svc-related">
        <p className="svc-over">{t("Wybór rozwiązania", "Choosing an approach")}</p>
        <h2>{t("Kupić, rozbudować czy stworzyć od zera?", "Buy, extend or build?")}</h2>
        <div className="sw-compare">{options.map(([name, text, path, link]) => <article key={name}>
          <h3>{name}</h3><p>{text}</p><Link href={path}>{link}</Link>
        </article>)}</div>
      </section>
      <section id="work" className="svc-related">
        <p className="svc-over">{t("Wybrane projekty", "Selected work")}</p>
        <h2>{t("Trzy decyzje z rzeczywistych projektów", "Three decisions from real projects")}</h2>
        <div className="sw-compare sw-projects">{examples.map(([name, slug, photo, question, text]) =>
          <article key={name}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...projectPreview("/images/projects/" + photo + ".jpg", "comparison")} alt="" width="580" height="326" loading="lazy"/>
            <h3>{question}</h3><p>{text}</p>
            <Link href={t("", "/en") + "/case-studies/" + slug}>{name} · {t("Opis projektu", "Case study")}</Link>
          </article>)}</div>
        <div className="svc-subnav">
          <Link href={t("/realizacje/reenergy-crm","/en/projects/reenergy-crm")}>{t("Wdrożenie CRM w Re-Energy", "Re-Energy CRM rollout")}</Link>
          <Link href={t("/engineering/","/en/engineering/")}>{t("Kod, testy i architektura", "Engineering notes and tests")}</Link>
        </div>
      </section>
      <section className="svc-split" data-scope="" id="scope">
        <div>
          <p className="svc-over">{t("Budżet", "Budget")}</p>
          <h2>{t("Ile kosztuje pierwsza wersja?", "What will a first release cost?")}</h2>
          <p>{t("To kwoty początkowe netto za różne zakresy. Przy wycenie uwzględniam liczbę ról, integracje i migrację. Osobno liczymy hosting, licencje, płatne API i stałą opiekę.", "These are net starting prices for different scopes. Roles, integrations and data migration affect the quote. Hosting, licences, paid APIs and continuing support are separate.")}</p>
          <div className="svc-subnav">
            <Link href={resourcePath("ownership",en)}>{t("Porównaj koszty trzech ofert","Compare the costs of three quotes")}</Link>
            <Link href={t("/cennik","/en/pricing")}>{t("Cennik usług","Service prices")}</Link>
            <Link href={t("/pakiety","/en/packages")}>{t("Pakiety","Packages")}</Link>
          </div>
        </div>
        <dl className="sw-prices">{[
          [t("Automatyzacja jednego procesu", "One workflow automation"),"1 500"],
          [t("Pierwszy moduł własnego CRM", "First custom CRM module"), "12 000"],
          [t("Wielomodułowy CRM lub aplikacja", "Multi-module CRM or web app"), "25 000"]
        ].map(([label, price]) => <div key={label}><dt>{label}</dt><dd>{t("od " + price + " zł", "From PLN " + price.replace(" ", ","))}</dd></div>)}</dl>
      </section>
      <section className="svc-split">
        <div>
          <p className="svc-over">{t("Odbiór wdrożenia", "Acceptance testing")}</p>
          <h2>{t("Po czym poznasz, że działa?", "How do you know it works?")}</h2>
          <p>{t("Załóżmy, że chcesz połączyć formularz z CRM. Wspólnie ustalamy cztery próby, które musi przejść gotowe rozwiązanie.", "Suppose you need a form connected to your CRM. Before the build we agree on four checks for the finished integration.")}</p>
          <div className="svc-subnav"><Link href={t("/engineering/starcars/","/en/engineering/starcars/")}>{t("Wypróbuj na przykładzie StarCars","Try the StarCars example")}</Link></div>
        </div>
        <ol className="svc-list">{[
          t("Poprawne zgłoszenie trafia do właściwego handlowca.", "A valid enquiry reaches the correct sales rep."),
          t("Powtórne przesłanie tej samej sprawy pozostawia jeden rekord.", "Submitting the same enquiry twice leaves one record."),
          t("Przy błędzie zapisu użytkownik dostaje informację i może ponowić próbę.", "A failed save is visible and the customer can retry."),
          t("Osoba bez uprawnień nie może otworzyć danych klienta.", "A user without permission cannot open customer details.")
        ].map((text, i) => <li key={text}><span aria-hidden="true">0{i+1}</span>{text}</li>)}</ol>
      </section>
      <section id="faq" className="svc-split">
        <div><p className="svc-over">{t("Zasady współpracy", "Working together")}</p>
          <h2>{t("Pytania przed wyborem software house’u", "Choosing a software development partner")}</h2></div>
        <div>{faq.map(([q,a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </section>
      <nav className="svc-related" data-related="" aria-label={t("Powiązane usługi", "Related services")}>
        <h2>{t("Wybierz zakres prac", "Explore development services")}</h2>
        <div className="svc-grid">{services.map(([name, path]) => <Link key={path} href={path}>{name}</Link>)}</div>
        <div className="svc-subnav">
          <Link href={t("/cyfrowi-pracownicy", "/en/services/digital-employees")}>{t("Cyfrowi pracownicy", "Digital employees")}</Link>
          <Link href={t("/b-ai/", "/en/b-ai/")}>{t("Wypróbuj B-AI", "Try B-AI")}</Link>
          <Link href={directoryPath(en)}>{t("Wszystkie usługi", "All services")}</Link>
        </div>
      </nav>
      <section className="svc-close">
        <div><h2>{t("Opowiedz o jednym zadaniu", "Describe one task")}</h2>
          <p>{t("Kto je wykonuje, w jakim narzędziu i gdzie traci czas? Na tej podstawie zaproponuję pierwszy zakres prac.", "Who does it today, which tools do they use and where do they lose time? I’ll suggest a first scope based on that.")}</p>
        </div>
        <Link href={contact}>{t("Indywidualna wycena", "Get a project estimate")}</Link>
      </section>
    </div>
  </main>;
}
