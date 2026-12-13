import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudyPage } from "@/components/CaseStudyPage";
import { en } from "@/i18n/en";
import { seoTitle, seoDescription } from "@/lib/seo";
import { getCaseStudyRelatedServices } from "@/lib/case-study-related-services";

type CaseStudyRouteProps = {
  params: Promise<{
    slug: string;
  }>;
};

const siteUrl = "https://bernecki.dev";

export function generateStaticParams() {
  return en.caseStudies.items.filter(item=>item.slug!=="cardevo").map((item) => ({
    slug: item.slug,
  }));
}

export async function generateMetadata({
  params,
}: CaseStudyRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const study = en.caseStudies.items.find((item) => item.slug === slug);

  if (!study) {
    return {
      title: "Case study | Kacper Bernecki",
    };
  }

  return {
    title: { absolute: seoTitle(`${study.title} – case study`) },
    description: seoDescription(study.summary, "Scope, features, tools and project outcomes."),
    alternates: {
      languages: {"pl-PL": siteUrl+"/case-studies/"+slug, en:siteUrl+"/en/case-studies/"+slug},
      canonical: `${siteUrl}/en/case-studies/${study.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle(`${study.title} – case study`),
      description: study.summary,
      images: study.images?.[0] ? [{ url: study.images[0].src, alt: study.images[0].alt }] : ["/opengraph-image"],
    },
    openGraph: {
      title: `${study.title} — Case study`,
      description: study.summary,
      url: `${siteUrl}/en/case-studies/${study.slug}`,
      type: "article",
      locale: "en_US",
      images: study.images?.[0] ? [{ url: study.images[0].src, alt: study.images[0].alt }] : [{ url: "/opengraph-image" }],
    },
  };
}

export default async function Page({ params }: CaseStudyRouteProps) {
  const { slug } = await params;
  const exists = en.caseStudies.items.some((item) => item.slug === slug);

  if (!exists) {
    notFound();
  }

  const study = en.caseStudies.items.find((item) => item.slug === slug)!;
  const workSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: study.title,
    mainEntityOfPage: `https://bernecki.dev/en/case-studies/${slug}`,
    "@id": `https://bernecki.dev/en/case-studies/${slug}#project`,
    name: study.title,
    description: study.summary,
    url: `https://bernecki.dev/en/case-studies/${slug}`,
    inLanguage: "en",
    author: { "@id": "https://bernecki.dev/#person" },
    ...(study.liveUrl ? { exampleOfWork: { "@type": "WebSite", url: study.liveUrl } } : {}),
    ...(study.images?.length ? { image: study.images.map(img => img.src.startsWith("https://") ? img.src : `https://bernecki.dev${img.src}`) } : {}),
    keywords: study.stack.join(", "),
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(workSchema).replace(/</g, "\\u003c") }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Kacper Bernecki", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "Projects", item: `${siteUrl}/en/case-studies` },
        { "@type": "ListItem", position: 3, name: study.title, item: `${siteUrl}/en/case-studies/${slug}` },
      ],
    }).replace(/</g, "\\u003c") }} />
    <CaseStudyPage slug={slug} relatedServices={getCaseStudyRelatedServices(slug)} />
  </>;
}
