import type { Metadata } from "next";
import { CaseStudyPage } from "@/components/CaseStudyPage";
import { cardevoEn, cardevoCasePath } from "@/i18n/cardevo-case";
import { getCaseStudyRelatedServices } from "@/lib/case-study-related-services";

export const metadata: Metadata = {
  title: { absolute: cardevoEn.title + " | Bernecki.dev" },
  description: cardevoEn.summary,
  alternates: { canonical: cardevoCasePath.en, languages: { "pl-PL": cardevoCasePath.pl, en: cardevoCasePath.en } },
  openGraph: { title: cardevoEn.title, description: cardevoEn.summary, url: cardevoCasePath.en, locale: "en_US", type: "article", images: cardevoEn.images?.map(({src,alt})=>({url:src,alt})) },
};

export default function Page() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: cardevoEn.title,
    description: cardevoEn.summary,
    inLanguage: "en",
    url: "https://bernecki.dev" + cardevoCasePath.en,
    author: { "@id": "https://bernecki.dev/#person" },
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}/>
    <CaseStudyPage slug="cardevo" relatedServices={getCaseStudyRelatedServices("cardevo")}/>
  </>;
}
