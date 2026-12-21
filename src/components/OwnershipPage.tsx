import type { Metadata } from "next";
import Link from "next/link";
import { resourcePaths } from "@/content/decision-resources";
import { softwarePath, softwareLabels } from "@/content/service-routes";
import { OwnershipPlanner } from "./OwnershipPlanner";
import "./decision-resources.css";
import "./ownership.css";

export function ownershipMetadata(en:boolean):Metadata {
  const title=en ? "Software cost comparison | Build vs buy TCO calculator" : "Kalkulator TCO oprogramowania | Porównanie ofert IT";
  const description=en
    ? "Compare a subscription, extending a system and a custom build. Include migration, licences, support and exit costs. Export five years of figures to Excel."
    : "Policz całkowity koszt oprogramowania przez 1–60 miesięcy. Porównaj abonament, rozbudowę i własną aplikację. Pobierz arkusz Excel z formułami.";
  const languages=resourcePaths.ownership;
  const canonical=en?languages.en:languages["pl-PL"];
  return {title:{absolute:title},description,alternates:{canonical,languages},
    openGraph:{title,description,type:"website",locale:en?"en_US":"pl_PL",url:canonical}};
}

export function OwnershipPage({en}:{en:boolean}) {
  const t=(pl:string,eng:string)=>en?eng:pl;
  const i=en?1:0;
  const directory=t("/narzedzia","/en/tools");
  const tools=t("Darmowe narzędzia","Free tools");
  const name=t("Kalkulator kosztów oprogramowania","Software cost comparison calculator");
  const workbook=t("/briefs/software-comparison-pl.xlsx","/briefs/software-comparison-en.xlsx");
  const url=resourcePaths.ownership[en?"en":"pl-PL"];
  const contact=t("/kontakt?usluga=","/en/contact?service=")+encodeURIComponent(softwareLabels[i])+"#zapytanie";
  const schema={
    "@context":"https://schema.org","@graph":[
      {"@type":"WebApplication","@id":url+"#calculator",name,url,description:ownershipMetadata(en).description,
        applicationCategory:"BusinessApplication",operatingSystem:"Web",inLanguage:t("pl-PL","en"),
        isAccessibleForFree:true,offers:{"@type":"Offer",price:"0",priceCurrency:"PLN"},
        author:{"@type":"Person","@id":"https://bernecki.dev/#person",name:"Kacper Bernecki"}},
      {"@type":"BreadcrumbList",itemListElement:[[tools,"https://bernecki.dev"+directory],[name,url]].map(
        ([name,item],j)=>({"@type":"ListItem",position:j+1,name,item}))},
    ],
  };
  return <main className="site-page decision-page cost-page" lang={t("pl","en")}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
    <div className="resource-wrap">
      <Link href={directory} className="resource-back">{tools}</Link>
      <header className="resource-head">
        <h1>{name}</h1>
        <p>{t("Abonament, rozbudowa obecnego systemu czy własna aplikacja? Sprawdź, kiedy niższe opłaty miesięczne pokryją droższy start i ile wydasz przez pięć lat.",
          "Buy a subscription, extend your current software or build your own? Find out when lower monthly fees outweigh a bigger upfront cost and what you could spend over five years.")}</p>
      </header>
      <OwnershipPlanner en={en}/>
      <section className="resource-prose">
        <h2>{t("Jak liczyć całkowity koszt posiadania (TCO)?","How do you calculate total cost of ownership (TCO)?")}</h2>
        <p>{t("Dodaj wdrożenie i migrację, opłaty za wszystkie miesiące oraz wyjście z umowy. Miesięcznie policz stałe opłaty za system, licencje dla zespołu, utrzymanie i planowane zmiany. Jeśli dostawca wlicza wsparcie w abonament, wpisz zero w osobnym polu obsługi.",
          "Add setup and migration, the recurring fees for the full term and the cost of leaving. Each month includes the base fee, per-user licences, maintenance and expected changes. Enter zero for separate support if the subscription already covers it.")}</p>
        <p>{t("W przykładzie 12 osób płaci za gotowy system łącznie 1 800 zł miesięcznie. W ciągu roku wariant A kosztuje 25 900 zł razem z uruchomieniem i wyjściem. Od 21. miesiąca mniej kosztuje rozbudowa. Po 45 miesiącach warianty B i C kosztują po 66 950 zł. Od 46. miesiąca najniższą sumę ma własna aplikacja.",
          "For a team of 12, the example subscription costs PLN 1,800 per month. Year one totals PLN 25,900 including setup and exit. From month 21, extending the system costs less. After 45 months, B and C both cost PLN 66,950. From month 46 the custom build has the lowest total.")}</p>
        <p>{t("Kwoty dotyczą zakończenia umowy po wybranej liczbie miesięcy. Zakładam stałe stawki i liczbę osób. Sprawdź minimalny czas trwania umowy, rabaty roczne, stawki za przekroczenie limitów i opłaty za wcześniejsze wyjście. Model pomija inflację, koszt kapitału i wartość korzyści.",
          "Each figure assumes the contract ends after the chosen number of months, with fixed rates and team size. Check minimum terms, annual discounts, usage limits and early termination charges. The model excludes inflation, financing costs and business benefits.")}</p>
        <a download href={workbook}>{t("Pobierz przykład z formułami do Excela (.xlsx)","Download the Excel example with formulas (.xlsx)")}</a>
      </section>
      <section className="resource-prose">
        <h2>{t("Jak sprawdzić, czy oferty obejmują to samo?","How do you compare like for like?")}</h2>
        <p>{t("Poproś każdego dostawcę o przejście przez tę samą sprawę. Przy wyborze CRM zaimportuj historię jednego klienta, zmień opiekuna i wyeksportuj dane razem z notatkami i załącznikami. Zapisz, które czynności wymagają droższego planu lub pracy programisty.",
          "Ask each vendor to demonstrate the same task. For a CRM, import one customer history, reassign it and export the record with notes and attachments. Write down any step that requires a higher plan or developer time.")}</p>
        <p>{t("Do rozmowy przyda się też ","For the vendor conversation, try the ")}
          <Link href={t("/materialy/brief-crm","/en/resources/crm-brief")}>{t("brief wdrożenia CRM","CRM implementation brief")}</Link>
          {t(". Pytania o zakup, budowę i wyjście z umowy znajdziesz również w ",". For more on buying, building and exit terms, see ")}
          <a href="https://www.gov.uk/guidance/define-your-purchasing-strategy">{t("wytycznych zakupowych GOV.UK po angielsku","the GOV.UK technology purchasing guide")}</a>.</p>
      </section>
      <section className="resource-card">
        <h2>{t("Który wariant pasuje do Twojej firmy?","Which approach fits your business?")}</h2>
        <p>{t("Opisz jedno zadanie, liczbę użytkowników i obecny program. Sprawdzę, czy wystarczy konfiguracja, co można połączyć i jaki zakres prac warto wycenić.",
          "Share one task, your team size and the software you already use. I can check what configuration would cover, what needs integration and which work to quote.")}</p>
        <div className="isto-actions">
          <Link href={contact} className="resource-primary">{t("Poproś o wycenę","Request a project estimate")}</Link>
          <Link href={softwarePath(en)}>{t("Zakres prac i ceny","Project scope and pricing")}</Link>
        </div>
      </section>
    </div>
  </main>;
}
