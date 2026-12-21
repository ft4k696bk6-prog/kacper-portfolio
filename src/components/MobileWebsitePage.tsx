import type { Metadata } from "next";
import Link from "next/link";
import { resourcePaths } from "@/content/decision-resources";
import { FullWebsiteAuditRunner } from "./FullWebsiteAuditRunner";
import { EnglishFullWebsiteAuditRunner } from "./EnglishFullWebsiteAuditRunner";
import { MobileChecklist } from "./MobileChecklist";
import "./decision-resources.css";

export function mobileMetadata(en: boolean): Metadata {
  const title = en ? "Mobile Website Test | iPhone and Android Checklist" : "Test strony na telefonie | Lista kontroli iPhone i Android";
  const description = en
    ? "Review mobile layout, forms, keyboard, navigation and delivery with a free eight-step checklist. Copy the results and check your website’s HTML."
    : "Sprawdź układ, menu, formularze i dostarczanie zapytań na telefonie. Wykonaj 8 prób, skopiuj wyniki i sprawdź HTML strony. Bez rejestracji.";
  const languages = resourcePaths.mobile;
  const canonical = en ? languages.en : languages["pl-PL"];
  return { title: { absolute: title }, description, alternates: { canonical, languages },
    openGraph: { type: "website", title, description, url: canonical, locale: en ? "en_US" : "pl_PL" } };
}

export function MobileWebsitePage({ en }: { en: boolean }) {
  const t = (pl: string, english: string) => en ? english : pl;
  const name = t("Test strony na telefonie","Mobile website test");
  const url = en ? resourcePaths.mobile.en : resourcePaths.mobile["pl-PL"];
  const directory = t("/narzedzia","/en/tools");
  const tools = t("Darmowe narzędzia","Free tools");
  const schema = { "@context":"https://schema.org", "@graph": [
    { "@type":"WebPage", name, url, inLanguage:t("pl-PL","en"), isAccessibleForFree:true, description:mobileMetadata(en).description },
    { "@type":"BreadcrumbList", itemListElement:[[tools,"https://bernecki.dev"+directory],[name,url]].map(
      ([name,item],i)=>({"@type":"ListItem",name,item,position:i+1})) },
  ]};
  return <main className="site-page decision-page" lang={t("pl","en")}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
    <div className="resource-wrap">
      <Link href={directory} className="resource-back">{tools}</Link>
      <header className="resource-head">
        <h1>{name}</h1>
        <p>{t("Czy klient może wysłać zapytanie z telefonu? Otwórz swoją stronę w drugiej karcie na iPhonie lub Androidzie. Przejdź przez listę i zapisz, gdzie pojawił się problem.",
          "Can a customer send an enquiry from their phone? Open your site in another tab on an iPhone or Android device. Work through the list and record what needs fixing.")}</p>
      </header>
      <MobileChecklist en={en}/>
      <section className="resource-prose">
        <h2>{t("Co sprawdzi automatyczny test?","What can an automated check tell you?")}</h2>
        <p>{t("Google wycofało Mobile-Friendly Test w grudniu 2023 roku. Poniżej sprawdzisz m.in. kod HTML, tytuły i nagłówki strony. Taki raport uzupełnia próby na telefonie. Sam kod nie potwierdzi, że zgłoszenie dotarło do skrzynki.",
          "Google retired the Mobile-Friendly Test in December 2023. The tool below checks HTML, titles and headings. Pair it with a real phone test. An HTML report cannot confirm that an enquiry reached your inbox.")}</p>
        <p><a href="https://pagespeed.web.dev/" target="_blank" rel="noopener noreferrer">PageSpeed Insights</a>
          {t(" pomoże ocenić wydajność. "," can help measure loading performance. ")}
          <Link href={t("/oferta/audyt-wcag","/en/services/accessibility-audit")}>{t("Zobacz, co obejmuje audyt dostępności.","See what an accessibility review covers.")}</Link>
        </p>
        {!en && <Link href="/poradniki/google-mobile-friendly-test-nie-dziala-jak-sprawdzic-strone-mobilna">Zamienniki testu Google</Link>}
      </section>
      {en ? <EnglishFullWebsiteAuditRunner/> : <FullWebsiteAuditRunner/>}
    </div>
  </main>;
}
