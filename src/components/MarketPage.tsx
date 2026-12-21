import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { resourcePaths } from "@/content/decision-resources";
import { portfolioOrigin } from "@/content/automation-routes";
import { servicePath } from "@/content/service-routes";
import { MarketExplorer } from "./MarketExplorer";
import "./decision-resources.css";
import "./market.css";

const bdl = "https://bdl.stat.gov.pl/api/v1/subjects/P2613";
const dataset = "https://bdl.stat.gov.pl/api/v1/variables?subject-id=P2613&page-size=100";
const rights = "https://creativecommons.org/licenses/by/4.0/";
const terms = "https://api.stat.gov.pl/Home/BdlApi";
const shapes = "https://www.gov.pl/web/gugik/aktualizacja-danych-prg-na-1-stycznia-2026-r";
const report = "https://stat.gov.pl/obszary-tematyczne/podmioty-gospodarcze-wyniki-finansowe/zmiany-strukturalne-grup-podmiotow/miesieczna-informacja-o-podmiotach-gospodarki-narodowej-w-rejestrze-regon-wrzesien-2026,4,117.html";
const title = ["Mapa firm w Polsce 2026 | REGON w 380 powiatach", "Poland business map 2026 | REGON data for 380 counties"];
const summary = [
  "Porównaj liczbę podmiotów w rejestrze REGON według powiatu i liczby pracujących. Zobacz zmianę od września 2025 do września 2026 i pobierz dane.",
  "Compare registered entities in 380 Polish counties by workforce size. Explore changes between September 2025 and September 2026 and download the data.",
];
const assets = (en: boolean) => "/market/regon-2026-q3-" + (en ? "en" : "pl");

export function marketMetadata(en: boolean): Metadata {
  const i = en ? 1 : 0;
  const languages = resourcePaths.market;
  const canonical = en ? languages.en : languages["pl-PL"];
  const image = portfolioOrigin + assets(en) + ".png";
  return {
    title: { absolute: title[i] },
    description: summary[i],
    alternates: { canonical, languages },
    openGraph: { type: "article", title: title[i], description: summary[i], url: canonical,
      locale: en ? "en_US" : "pl_PL", images: [{ url:image, width:1200, height:630, alt:title[i] }] },
    twitter: { card:"summary_large_image", title: title[i], description: summary[i], images:[image] },
  };
}

export function MarketPage({ en }: { en:boolean }) {
  const t = (pl: string, eng: string) => en ? eng : pl;
  const i = en ? 1 : 0;
  const directory = t("/narzedzia", "/en/tools");
  const tools = t("Darmowe narzędzia", "Free tools");
  const path = resourcePaths.market[en ? "en" : "pl-PL"];
  const data = assets(en);
  const name = t("Mapa firm w Polsce", "Poland business map");
  const published = "2026-12-21";
  const author = { "@type":"Person", "@id":portfolioOrigin+"/#person", name:"Kacper Bernecki", url:portfolioOrigin+t("/", "/en/") };
  const id = path+"#data";
  const schema = {
    "@context":"https://schema.org",
    "@graph":[
      { "@type":"Article", "@id":path+"#analysis", mainEntityOfPage:path, url:path, headline:title[i],
        datePublished:published, description:summary[i], author, inLanguage:t("pl-PL","en"),
        image:portfolioOrigin+data+".png", about:{"@id":id}, citation:[bdl,report] },
      { "@type":"Dataset", "@id":id, url:path, name:t("Podmioty REGON według powiatu i liczby pracujących, 2025 i 2026",
        "Polish REGON entities by county and workforce size, 2025 and 2026"),
        creator:author, datePublished:published, description:summary[i], license:rights,
        isBasedOn:[bdl,dataset], temporalCoverage:"2025-09-30/2026-09-30",
        spatialCoverage:{"@type":"Country", name:t("Polska","Poland")},
        measurementTechnique:t("Dwa stany rejestru REGON na koniec września", "Two REGON snapshots taken at the end of September"),
        variableMeasured:t("Liczba podmiotów w rejestrze REGON", "Count of registered entities"),
        distribution:[
          {"@type":"DataDownload", encodingFormat:"text/csv", contentUrl:portfolioOrigin+data+".csv"},
          {"@type":"DataDownload", encodingFormat:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", contentUrl:portfolioOrigin+data+".xlsx"},
        ] },
      { "@type":"BreadcrumbList", itemListElement:[[tools,portfolioOrigin+directory],[name,path]].map(([label,item],j)=>
        ({"@type":"ListItem",position:j+1,name:label,item})) },
    ],
  };
  return <main className="site-page decision-page market-page" lang={t("pl","en")}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
    <div className="resource-wrap">
      <div className="rm-breadcrumb">
        <Link href={directory} className="resource-back">{tools}</Link>
        <span>REGON · {t("III kwartał 2026","Q3 2026")}</span>
      </div>
      <header className="rm-intro">
        <div>
          <h1>{name}</h1>
          <p>{t("W których powiatach rośnie liczba podmiotów z co najmniej 10 pracującymi? Sprawdź zmianę od września 2025 do września 2026.",
          "Where in Poland are there more organisations with at least 10 people working in them? Compare September 2025 with September 2026.")}</p>
        </div>
        <div className="rm-download">
          <a href={data+".xlsx"} download><Download size={18} aria-hidden/>{t("Pobierz Excel","Download Excel")}</a>
          <a href={data+".csv"} download>CSV</a>
        </div>
      </header>
      <MarketExplorer en={en}/>
      <section className="rm-findings" aria-labelledby={t("wyniki-regon","regon-results")}>
        <p>{t("Analiza rynku B2B", "B2B market analysis")} · Kacper Bernecki · <time dateTime={published}>{t("21 grudnia 2026", "21 December 2026")}</time></p>
        <h2 id={t("wyniki-regon","regon-results")}>{t("Liczba wpisów rośnie. Co z większymi zespołami?", "More registrations overall. What about larger teams?")}</h2>
        <div className="rm-stories">
          <article>
            <h3>{t("+120 851","+120,851")}</h3>
            <p>{t("Tyle wpisów przybyło w skali kraju. We wrześniu 2026 r. rejestr REGON obejmował 5 532 543 podmioty. Rok wcześniej było ich 5 411 692.",
              "The national count rose from 5,411,692 entities in September 2025 to 5,532,543 in September 2026. This is the net change across all sizes.")}</p>
          </article>
          <article>
            <h3>{t("−1 786","−1,786")}</h3>
            <p>{t("W klasach od 10 pracujących liczba podmiotów spadła ze 158 409 do 156 623. Największy udział w tym spadku miała grupa 10–49 pracujących, w której ubyło 1 637 wpisów.",
              "The count for organisations with at least 10 people fell from 158,409 to 156,623. The 10–49 group accounted for 1,637 of the decline.")}</p>
          </article>
          <article>
            <h3>{t("270 z 380","270 of 380")}</h3>
            <p>{t("W tylu powiatach i miastach na prawach powiatu spadła liczba podmiotów w grupie 10+. W 71 jednostkach wzrosła, a w 39 pozostała bez zmian.",
              "The number of entities in the 10+ group fell in 270 counties and cities with county rights. It rose in 71 and stayed the same in 39.")}</p>
          </article>
        </div>
      </section>
      <div className="rm-method">
        <section>
          <h2>{t("Jak dobrać obszar sprzedaży?", "How to choose a sales territory")}</h2>
          <p>{t("W Warszawie przybyło 19 880 wpisów ogółem, a w grupie 10+ ubyły 152. W powiecie piaseczyńskim liczba podmiotów z tej grupy wzrosła z 941 do 960. To dwa różne sygnały dla zespołu, który sprzedaje usługi większym organizacjom.",
          "Warsaw gained 19,880 registered entities overall, while the 10+ group fell by 152. In neighbouring Piaseczno County the 10+ group rose from 941 to 960. A team selling to larger organisations would need to consider both size and change.")}</p>
          <p>{t("Wybierz grupę, którą faktycznie obsługujesz. Porównaj liczbę wpisów z liczbą zapytań i wygranych ofert w swoim CRM. Sprawdź branżę, zasięg handlowców, czas reakcji i marżę przed zwiększeniem budżetu.",
          "Pick the size of organisation you serve. Compare the registered counts with enquiries and won deals in your CRM. Review industries, sales coverage, response times and margin before increasing a budget.")}</p>
          <p>{t("REGON obejmuje również organizacje inne niż przedsiębiorstwa i podmioty z zawieszoną działalnością. Mapa nie mierzy popytu, zatrudnienia ani liczby potencjalnych klientów.",
          "REGON includes organisations other than companies and entities whose operations are suspended. This map cannot measure demand, jobs or the number of potential customers.")}</p>
        </section>
        <section id={t("metoda","method")}>
          <h2>{t("Dane i sposób obliczeń", "Data and calculations")}</h2>
          <p>{t("Źródłem jest Bank Danych Lokalnych GUS, grupa ", "Source data comes from Statistics Poland’s Local Data Bank, group ")}
            <a href={bdl}>P2613</a>{t(", według liczby pracujących. Porównuję stan na 30 września 2025 i 2026 r. Dane pobrałem 21 grudnia 2026 r.",
              ", classified by people working in each entity. I compared the register on 30 September 2025 and 2026 and retrieved the data on 21 December 2026.")}</p>
          <p>{t("Wynik krajowy pochodzi z osobnej serii GUS. Suma 380 jednostek w 2026 r. to 5 530 408, o 2 135 mniej niż wynik krajowy. W 2025 r. różnica wynosiła 1 904. Nie rozdzielam jej między regiony.",
            "National totals come from a separate series. The 380 local counts add up to 5,530,408 in 2026, which is 2,135 below the national total. The gap was 1,904 in 2025. I leave it unallocated.")}</p>
          <p>{t("Zmiana procentowa to różnica liczby wpisów podzielona przez stan sprzed roku. Przy zerowej podstawie pokazuję samą różnicę. Powiaty łączę kodem TERYT. Dane dla 10+ obejmują wszystkie klasy od 10 pracujących, a 250+ łączy dwie największe klasy.",
            "The percentage change divides the difference by the previous count. When it was zero, only the change in units is available. I matched counties by TERYT code. The 10+ group covers all classes from 10 upwards and 250+ combines the two largest classes.")}</p>
          <p>{t("Dane GUS i opracowane zestawienie udostępniam na licencji ", "The source data and compiled tables are available under ")}
            <a href={rights}>CC BY 4.0</a>. {t("Granice z PRG, GUGiK, uprościłem do celów poglądowych.", "I simplified GUGiK’s State Register of Boundaries for this overview map.")}</p>
        </section>
      </div>
      <nav className="rm-sources" aria-label={t("Źródła i pliki", "Sources and files")}>
        <a href={dataset}>{t("Zmienne GUS","GUS variables")}</a>
        <a href={report}>{t("Publikacja GUS","September bulletin")}</a>
        <a href={terms}>{t("Warunki BDL","Data terms")}</a>
        <a href={shapes}>{t("Granice GUGiK","GUGiK boundaries")}</a>
        <a href={data+".xlsx"} download>{t("Arkusz Excel","Excel workbook")}</a>
        <a href={data+".csv"} download>{t("Dane CSV","CSV data")}</a>
      </nav>
      <aside className="resource-card rm-offer">
        <h2>{t("Jak wyglądałaby mapa Twojej sprzedaży?", "What would your sales map look like?")}</h2>
        <p>{t("Mogę połączyć dane z formularzy, reklam i CRM. Zobaczysz, w których regionach zapytania kończą się umowami i gdzie klienci najdłużej czekają na kontakt.",
          "I can connect your forms, campaigns and CRM to show where enquiries turn into signed deals and where customers wait longest for a response.")}</p>
        <div className="isto-actions">
          <Link className="resource-primary" href={t("/kontakt?usluga=CRM%20i%20aplikacja","/en/contact?service=CRM%20i%20aplikacja")+"#zapytanie"}>{t("Poproś o wycenę panelu","Request a dashboard quote")}</Link>
          <Link href={t("/b-ai/#panel","/en/b-ai/#panel")}>{t("Wypróbuj panel B-AI","Try the B-AI dashboard")}</Link>
          <Link href={servicePath("wdrozenie-crm", en)}>{t("Wdrożenie CRM","CRM implementation")}</Link>
          <Link href={t("/cennik","/en/pricing")}>{t("Cennik","Pricing")}</Link>
        </div>
      </aside>
    </div>
  </main>;
}
