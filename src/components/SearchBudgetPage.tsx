import type { Metadata } from "next";
import Link from "next/link";
import { GoogleAdsBudgetCalculator } from "./GoogleAdsBudgetCalculator";
import { resourcePaths } from "@/content/decision-resources";
import "./decision-resources.css";

export function searchBudgetMetadata(en: boolean): Metadata {
  const title = en ? "Google Ads Budget Calculator | CPC, CPL and CAC" : "Kalkulator budżetu Google Ads | CPC, CPL i koszt klienta";
  const description = en
    ? "Estimate monthly clicks, enquiries, cost per sale and break-even purchases. Include management fees and contribution margin. Free, with no sign-up."
    : "Policz liczbę kliknięć, zapytań i sprzedaży. Dodaj koszt obsługi i sprawdź, ile zakupów pokryje budżet Google Ads. Bez rejestracji.";
  const languages = resourcePaths.google;
  const canonical = en ? languages.en : languages["pl-PL"];
  return { title: { absolute: title }, description, alternates: { canonical, languages },
    openGraph: { type: "website", title, description, url: canonical, locale: en ? "en_US" : "pl_PL" } };
}

export function SearchBudgetPage({ en }: { en: boolean }) {
  const t = (pl: string, english: string) => en ? english : pl;
  const name = t("Kalkulator budżetu Google Ads", "Google Ads budget calculator");
  const url = en ? resourcePaths.google.en : resourcePaths.google["pl-PL"];
  const directory = t("/narzedzia", "/en/tools");
  const tools = t("Darmowe narzędzia","Free tools");
  const schema = {
    "@context": "https://schema.org", "@graph": [
      { "@type": "WebApplication", "@id": url+"#calculator", name, description: searchBudgetMetadata(en).description, url,
        applicationCategory: "BusinessApplication", operatingSystem: "Web", inLanguage: t("pl-PL","en"),
        isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "PLN" } },
      { "@type": "BreadcrumbList", itemListElement: [[tools, "https://bernecki.dev"+directory],[name,url]].map(
        ([name,item],i)=>({ "@type":"ListItem", name, item, position:i+1 })) },
    ],
  };
  return <main className="site-page decision-page" lang={t("pl","en")}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
    <div className="resource-wrap">
      <Link href={directory} className="resource-back">{tools}</Link>
      <header className="resource-head">
        <h1>{name}</h1>
        <p>{t("Sprawdź, ile może kosztować jeden klient. Wpisz własny koszt kliknięcia i zobacz, jak obsługa kampanii i skuteczność sprzedaży wpływają na wynik.",
          "Estimate the cost of winning one customer. Enter your own cost per click and see how management fees and your sales close rate change the result.")}</p>
      </header>
      <GoogleAdsBudgetCalculator en={en}/>
      <section className="resource-prose">
        <h2>{t("Co wynika z budżetu 1 500 zł?", "What could a 1,500 PLN budget buy?")}</h2>
        <p>{t("Przy koszcie 5 zł za kliknięcie budżet wystarcza na 300 kliknięć. Jeśli 4% osób wyśle zapytanie, otrzymasz 12 kontaktów. Przy sprzedaży na poziomie 10% daje to średnio 1,2 klienta. Koszt kontaktu wynosi 125 zł, a klienta 1 250 zł.",
          "At 5 PLN per click, the budget covers 300 clicks. If 4% of those turn into enquiries, you receive 12 leads. A 10% close rate means an average of 1.2 customers. The cost is 125 PLN per enquiry and 1,250 PLN per customer.")}</p>
        <p>{t("Jeśli dodasz 300 zł obsługi, łączny koszt rośnie do 1 800 zł. Dzielimy go przez liczbę zapytań lub klientów. Otrzymujemy 150 zł za kontakt i 1 500 zł za klienta. Przy 900 zł marży na zakup potrzebujesz dwóch zakupów do pokrycia kosztów kampanii.",
          "A 300 PLN management fee brings the total to 1,800 PLN. Divide that by enquiries or customers to get 150 PLN per lead and 1,500 PLN per customer. At a contribution of 900 PLN per purchase, two purchases cover your campaign costs.")}</p>
        <p>{t("Te liczby służą do porównania scenariuszy. Obliczenia zostają w przeglądarce. Kalkulator nie łączy się z kontem reklamowym ani nie przewiduje stawek rynkowych.",
          "Use these assumptions to compare scenarios. Calculations stay in your browser. The tool has no connection to your ad account and makes no prediction about market rates.")}</p>
        <Link href={t("/oferta/konfiguracja-pomiaru-konwersji","/en/services/conversion-tracking")}>{t("Jak powiązać zapytanie ze sprzedażą?", "How do I connect an enquiry to a sale?")}</Link>
      </section>
    </div>
  </main>;
}
