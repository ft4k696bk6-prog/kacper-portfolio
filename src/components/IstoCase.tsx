import type { Metadata } from "next";
import Link from "next/link";
import { resourcePaths, resourcePath } from "@/content/decision-resources";
import { IstoScreens } from "./IstoScreens";
import "./decision-resources.css";

export function istoMetadata(en: boolean): Metadata {
  const title = en ? "Isto Kebab | Restaurant Website and Online Ordering" : "Isto Kebab | Strona restauracji i zamówienia online";
  const description = en
    ? "Explore the ordering flow I built for Isto Kebab in Jabłonka. See the menu, meal options and basket on mobile and desktop."
    : "Zobacz stronę restauracji Isto Kebab w Jabłonce. Sprawdź, jak klient wybiera danie, uzupełnia opcje zestawu i przechodzi do koszyka na telefonie i komputerze.";
  const languages = resourcePaths.isto;
  const canonical = en ? languages.en : languages["pl-PL"];
  return { title: { absolute: title }, description, alternates: { canonical, languages },
    openGraph: { type: "article", title, description, url: canonical, locale: en ? "en_US" : "pl_PL",
      images:[{url:"https://bernecki.dev/images/projects/isto/1440-menu.jpg",width:1440,height:900,
        alt:en ? "Isto Kebab menu and basket on desktop" : "Menu i koszyk Isto Kebab na komputerze"}] } };
}

export function IstoCase({ en }: { en: boolean }) {
  const t = (pl:string, english:string) => en ? english : pl;
  const heading = t("Isto Kebab. Od menu do zamówienia", "Isto Kebab. From menu to order");
  const url = en ? resourcePaths.isto.en : resourcePaths.isto["pl-PL"];
  const index = t("/case-studies","/en/case-studies");
  const home = t("Realizacje","Case studies");
  const schema = {
    "@context": "https://schema.org", "@graph": [
      { "@type":"Article", "@id":url+"#project", mainEntityOfPage:url, headline:heading, name:heading, url,
        description:istoMetadata(en).description, inLanguage:t("pl-PL","en"),
        author:{"@type":"Person", "@id":"https://bernecki.dev/#person", name:"Kacper Bernecki", url:"https://bernecki.dev/"},
        image:["1440-menu","390-choices","1440-start"].map(id=>"https://bernecki.dev/images/projects/isto/"+id+".jpg") },
      { "@type":"BreadcrumbList", itemListElement:[[home,"https://bernecki.dev"+index],[heading,url]].map(
        ([name,item],i)=>({"@type":"ListItem",name,item,position:i+1})) },
    ],
  };
  const flow = [
    [t("Wybór sposobu kontaktu","An immediate choice"),
      t("Gość restauracji w Jabłonce może od razu zadzwonić, obejrzeć menu albo rozpocząć zamówienie. Na telefonie te trzy opcje znajdują się nad zdjęciem dania.",
        "A visitor to the restaurant site in Jabłonka can call, browse the menu or start ordering. On a phone, all three choices sit above the food photo.")],
    [t("Zestaw bez niedomówień","A complete meal"),
      t("Przy zestawie z bułką trzeba wybrać mięso, rozmiar, sos i napój. Interfejs oznacza wymagane opcje, zanim klient doda zestaw do koszyka.",
        "For a meal with a kebab roll, customers choose the meat, size, sauce and drink. The page marks required options before the meal can go into the basket.")],
    [t("Warunki przed zamówieniem","Conditions up front"),
      t("W koszyku widać wartość zamówienia, kwotę minimalną i dostępność zamówień online. Na komputerze podsumowanie jest obok menu. Na telefonie obie części mieszczą się w jednej kolumnie.",
        "The basket shows the order total, minimum order and availability. On desktop it sits beside the menu. On mobile the two sections form a single column.")],
  ];
  return <main className="site-page decision-page isto-case" lang={t("pl","en")}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
    <article className="resource-wrap">
      <Link href={index} className="resource-back">{home}</Link>
      <header className="resource-head">
        <h1>{heading}</h1>
        <p>{t("Dla Isto Kebab w Jabłonce przygotowałem stronę restauracji, interaktywne menu i ekran składania zamówienia. Gość może wybrać wariant dania i sprawdzić warunki dostawy przed podaniem danych.",
          "I built the restaurant website, interactive menu and ordering interface for Isto Kebab in Jabłonka, Poland. Guests can customise a meal and check delivery terms before sharing their details.")}</p>
        <div className="isto-actions">
          <a className="resource-primary" href="https://isto.bernecki.dev/" target="_blank" rel="noopener noreferrer">{t("Zobacz działającą stronę","Visit the restaurant site in Polish")}</a>
          <Link href={t("/tworzenie-stron-internetowych","/en/services/websites")}>{t("Zakres i ceny stron","Website scope and prices")}</Link>
        </div>
      </header>
      <IstoScreens en={en}/>
      <section className="isto-steps" aria-label={t("Przebieg zamówienia","Ordering flow")}>
        {flow.map(([name,detail],i)=><div key={name}><span>0{i+1}</span><h2>{name}</h2><p>{detail}</p></div>)}
      </section>
      <section className="resource-card">
        <h2>{t("Planujesz zamówienia na własnej stronie?", "Want to take orders on your own site?")}</h2>
        <p>{t("Podeślij jedno danie z opcjami, zasady odbioru i obszar dostawy. Ustalimy, co klient widzi w menu, jak wyliczyć cenę i gdzie trafia zamówienie. Osobno wycenimy połączenie z systemem obsługi lokalu.",
          "Share one menu item with its options, your collection rules and your delivery area. We can agree on the menu layout, pricing logic and order destination. Integration with your restaurant system is quoted separately.")}</p>
        <div className="isto-actions">
          <Link className="resource-primary" href={t("/kontakt?usluga=","/en/contact?service=")+encodeURIComponent("Strona internetowa lub sklep")+"#zapytanie"}>{t("Zapytaj o wycenę","Request a quote")}</Link>
          <Link href={resourcePath("mobile",en)}>{t("Sprawdź swoją stronę na telefonie","Check your mobile site")}</Link>
        </div>
      </section>
    </article>
  </main>;
}
