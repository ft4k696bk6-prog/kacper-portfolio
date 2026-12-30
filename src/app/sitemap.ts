import { outcomePageKeys, outcomePath, outcomeAlternates } from "../content/bai-outcomes";
import { rescueKeys, rescueAlternates, rescuePath } from "../content/ai-rescue";
import { areaKeys, operationPath } from "../content/operations";
import { resourcePaths } from "../content/decision-resources";
import { buyerGuides, guidePath } from "../content/buyer-guides";
import { briefPaths, specialties, specialistAlternates, specialistPath } from "../content/specialist-routes";
import { directoryPath, softwarePath, isServiceKey, pair, serviceAlternates, serviceKeys, servicePath } from "../content/service-routes";
import automationGuidesEn from "../content/automation-guides.en.json";
import { automationAlternates, automationRoutes, type AutomationKind } from "../content/automation-routes";
import { growthOfferPath, growthOffers } from "../content/business-growth-offers";
import type { MetadataRoute } from "next";
import { ukSalesPages, ukAlternates, ukPath } from "../content/uk-sales";
import { toolboxItems } from "../lib/toolbox";
import { englishToolboxItems, englishToolPath } from "../lib/toolbox-en";
import { realizations } from "../content/realizations";
import { englishServices, englishRealizations } from "../content/english-business";
import {blogPosts, BLOG_PUBLISHED_DATE} from "../content/blog";
import { serviceCities } from "../lib/service-cities";
import { commercialServiceSlugs } from "../content/commercial-services";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = "https://bernecki.dev";
  const caseStudySlugs = [
    "b-crm",
    "interactive-portfolio",
    "berni-rush",
    "portfolio",
    "unreal-gameplay-prototype",
    "motomizer",
    "starcars",
    "beatmarket",
    "kalkulator-leasingu",
  ];

  const entries: MetadataRoute.Sitemap = [
    ...rescueKeys.flatMap(key => (["pl", "en"] as const).map(lang => ({
      url: siteUrl + rescuePath(key, lang),
      lastModified: new Date("2026-12-29"),
      alternates: { languages: rescueAlternates(key) },
    }))),
    ...outcomePageKeys.flatMap(key => (["pl", "en"] as const).map(lang => ({
      url: siteUrl + outcomePath(key, lang),
      lastModified: new Date("2026-12-30"),
      alternates: { languages: outcomeAlternates(key) },
    }))),
    ...[undefined, ...areaKeys].flatMap(id => {
      const pl = siteUrl + operationPath("pl", id);
      const en = siteUrl + operationPath("en", id);
      return [pl, en].map(url => ({
        url,
        lastModified: new Date("2026-12-22"),
        alternates: { languages: { "pl-PL": pl, en } },
      }));
    }),
    ...growthOffers.flatMap(offer => {
      const pl = siteUrl + growthOfferPath(offer, "pl");
      const en = siteUrl + growthOfferPath(offer, "en");
      return [pl, en].map(url => ({
        url,
        lastModified: new Date("2026-12-10"),
        changeFrequency: "monthly" as const,
        alternates: { languages: { "pl-PL": pl, en } },
      }));
    }),
    ...(Object.keys(automationRoutes) as AutomationKind[]).flatMap(kind =>
      Object.values(automationRoutes[kind]).map(path => ({
        url: siteUrl + path,
        changeFrequency: "monthly" as const,
        lastModified: new Date("2026-12-21"),
        alternates: { languages: automationAlternates(kind) },
      }))
    ),
    ...[["/poradniki", "/en/guides"],
      ...buyerGuides.map(({ slug }) => [guidePath(slug, false), guidePath(slug, true)]),
      ["/poradniki/tematy/ai-w-firmie", "/en/guides/topics/ai-w-firmie"],
      ...Object.keys(automationGuidesEn).map(slug => [`/poradniki/${slug}`, `/en/guides/${slug}`]),
    ].flatMap(([pl, en]) => [pl, en].map(path => ({
      url: siteUrl + path,
      alternates: { languages: { "pl-PL": siteUrl + pl, en: siteUrl + en } },
    }))),
    ...ukSalesPages.map(page=>({url:siteUrl+ukPath(page),changeFrequency:"monthly" as const,priority:page.slug?0.82:0.93,alternates:{languages:ukAlternates(page)}})),
    {url:siteUrl+"/minigry",changeFrequency:"monthly",priority:0.8,alternates:{languages:{"pl-PL":siteUrl+"/minigry",en:siteUrl+"/en/games"}}},
    {url:siteUrl+"/en/games",changeFrequency:"monthly",priority:0.8,alternates:{languages:{"pl-PL":siteUrl+"/minigry",en:siteUrl+"/en/games"}}},
    // Every commercial translation is indexed as its own canonical URL, with reciprocal hreflang.
    ...([["/cennik","/en/pricing",0.95],["/pakiety","/en/packages",0.95],["/pozyskiwanie-klientow","/en/customer-acquisition",0.96],["/reklamy-online","/en/advertising",0.95],["/kontakt","/en/contact",0.85],["/polityka-prywatnosci","/en/privacy",0.2],["/automatyzacja-leadow-i-sprzedazy","/en/services/automation",0.9]] as const).flatMap(([pl,en,priority])=>{
      const languages={"pl-PL":siteUrl+pl,en:siteUrl+en};
      return [
        {url:siteUrl+pl,changeFrequency:"monthly" as const,priority,alternates:{languages}},
        {url:siteUrl+en,changeFrequency:"monthly" as const,priority,alternates:{languages}}
      ];
    }),
    ...Object.values(resourcePaths).flatMap(languages => Object.values(languages).map(url => ({
      url, alternates: { languages }, lastModified: new Date("2026-12-21"), changeFrequency: "monthly" as const,
    }))),
    {url:siteUrl+"/narzedzia",changeFrequency:"monthly",priority:0.9,alternates:{languages:{"pl-PL":siteUrl+"/narzedzia",en:siteUrl+"/en/tools"}}},
    {url:siteUrl+"/en/tools",changeFrequency:"monthly",priority:0.9,alternates:{languages:{"pl-PL":siteUrl+"/narzedzia",en:siteUrl+"/en/tools"}}},
    {url:siteUrl+"/narzedzia/codzienne",changeFrequency:"monthly",priority:0.8,alternates:{languages:{"pl-PL":siteUrl+"/narzedzia/codzienne",en:siteUrl+"/en/tools/everyday"}}},
    {url:siteUrl+"/en/tools/everyday",changeFrequency:"monthly",priority:0.8,alternates:{languages:{"pl-PL":siteUrl+"/narzedzia/codzienne",en:siteUrl+"/en/tools/everyday"}}},
    {url:siteUrl+"/narzedzia/sprawdz-czy-zdjecie-ai",changeFrequency:"monthly",priority:0.8,alternates:{languages:{"pl-PL":siteUrl+"/narzedzia/sprawdz-czy-zdjecie-ai",en:siteUrl+"/en/tools/ai-image-check"}}},
    {url:siteUrl+"/en/tools/ai-image-check",changeFrequency:"monthly",priority:0.8,alternates:{languages:{"pl-PL":siteUrl+"/narzedzia/sprawdz-czy-zdjecie-ai",en:siteUrl+"/en/tools/ai-image-check"}}},
    ...toolboxItems.map(tool=>({url:siteUrl+"/narzedzia/"+tool.slug,changeFrequency:"monthly" as const,priority:0.75,alternates:{languages:{"pl-PL":siteUrl+"/narzedzia/"+tool.slug,en:siteUrl+englishToolPath(tool.slug)}}})),
    ...englishToolboxItems.map(tool=>({url:siteUrl+"/en/tools/"+tool.englishSlug,changeFrequency:"monthly" as const,priority:0.75,alternates:{languages:{"pl-PL":siteUrl+"/narzedzia/"+tool.slug,en:siteUrl+"/en/tools/"+tool.englishSlug}}})),





    ...specialties.flatMap(key => [true, false].map(en => ({
      url: siteUrl + specialistPath(key, en),
      alternates: { languages: specialistAlternates(key) },
    }))),
    ...Object.values(briefPaths).flatMap(([pl, en]) => [pl, en].map(path => ({
      url: siteUrl + path,
      alternates: { languages: pair(pl, en) },
    }))),
    ...[directoryPath, softwarePath].flatMap(path => [false, true].map(en => ({
      url: siteUrl + path(en),
      lastModified: new Date("2026-12-21"),
      alternates: { languages: pair(path(false), path(true)) },
    }))),
    ...serviceCities.flatMap(city => {
      const languages = {
        "pl-PL": `${siteUrl}/uslugi/${city.slug}`,
        en: siteUrl + "/en/services/poland/" + city.slug,
      };
      return Object.values(languages).map(url => ({
        url, lastModified: new Date("2026-12-21"), alternates: { languages },
      }));
    }),
    // Keep the focused city hubs indexable; city-by-service variants remain available but are noindex.
    // National, substantial commercial landing pages stay in the sitemap.
    ...commercialServiceSlugs.map(slug => ({
      url: siteUrl + "/oferta/" + slug,
      lastModified: new Date("2026-12-21"),
      alternates: { languages: isServiceKey(slug) ? serviceAlternates(slug) : automationAlternates("support") },
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),

    ...serviceKeys.map(key => ({
      url: siteUrl + servicePath(key, true),
      lastModified: new Date("2026-12-21"),
      changeFrequency: "monthly" as const,
      alternates: { languages: serviceAlternates(key) },
    })),

    {url:siteUrl+"/blog",lastModified:new Date(BLOG_PUBLISHED_DATE),alternates:{languages:{"pl-PL":siteUrl+"/blog",en:siteUrl+"/en/blog"}}},
    {url:siteUrl+"/en/blog",lastModified:new Date(BLOG_PUBLISHED_DATE),alternates:{languages:{"pl-PL":siteUrl+"/blog",en:siteUrl+"/en/blog"}}},
    ...blogPosts.flatMap(post=>{
      const pl=siteUrl+"/blog/"+post.slug;
      const en=siteUrl+"/en/blog/"+post.slug;
      const alternates={languages:{"pl-PL":pl,en}};
      return [
        {url:pl,lastModified:new Date(BLOG_PUBLISHED_DATE),alternates},
        {url:en,lastModified:new Date(BLOG_PUBLISHED_DATE),alternates}
      ];
    }),
    ...realizations.map(item => ({
      url: `${siteUrl}/realizacje/${item.slug}`,
      alternates:{languages:{"pl-PL":`${siteUrl}/realizacje/${item.slug}`,en:`${siteUrl}/en/projects/${item.slug}`}}
    })),
    ...Object.keys(englishRealizations).map(slug=>({
      url: `${siteUrl}/en/projects/${slug}`,
      alternates:{languages:{"pl-PL":`${siteUrl}/realizacje/${slug}`,en:`${siteUrl}/en/projects/${slug}`}}
    })),
    // The full editorial archive stays out of the sitemap. See the curated bilingual AI articles above.
    // Commercial pages, real case studies, tools and curated blog posts stay listed.
    // Removing URLs from a sitemap alone does NOT deindex them; follow up with
    // page-level noindex for low-value technical guides after route verification.
    { url: siteUrl + "/case-studies/re-energy-meta-ads",changeFrequency:"monthly",priority:0.9,
      alternates:{languages:{"pl-PL":siteUrl+"/case-studies/re-energy-meta-ads",en:siteUrl+"/en/case-studies/re-energy-meta-ads"}} },
    { url: siteUrl + "/en/case-studies/re-energy-meta-ads",changeFrequency:"monthly",priority:0.9,
      alternates:{languages:{"pl-PL":siteUrl+"/case-studies/re-energy-meta-ads",en:siteUrl+"/en/case-studies/re-energy-meta-ads"}} },
    { url: siteUrl + "/rozwoj-biznesu",changeFrequency:"monthly",priority:0.9,
      alternates:{languages:{"pl-PL":siteUrl+"/rozwoj-biznesu",en:siteUrl+"/en/business"}} },
    { url: siteUrl + "/en/business",changeFrequency:"monthly",priority:0.9,
      alternates:{languages:{"pl-PL":siteUrl+"/rozwoj-biznesu",en:siteUrl+"/en/business"}} },
    { url: siteUrl + "/reklamy-meta-ads-dla-firm",changeFrequency:"monthly",priority:0.9,
      alternates:{languages:{"pl-PL":siteUrl+"/reklamy-meta-ads-dla-firm",en:siteUrl+"/en/meta-ads"}} },
    { url: siteUrl + "/en/meta-ads",changeFrequency:"monthly",priority:0.9,
      alternates:{languages:{"pl-PL":siteUrl+"/reklamy-meta-ads-dla-firm",en:siteUrl+"/en/meta-ads"}} },
    {url:siteUrl+"/",lastModified:new Date("2026-12-21"),changeFrequency:"monthly",priority:1,alternates:{languages:{"pl-PL":siteUrl+"/",en:siteUrl+"/en"}}},
    {url:siteUrl+"/en",lastModified:new Date("2026-12-21"),changeFrequency:"monthly",priority:1,alternates:{languages:{"pl-PL":siteUrl+"/",en:siteUrl+"/en"}}},
    {url:`${siteUrl}/case-studies`,lastModified:new Date("2026-12-21"),changeFrequency:"monthly",priority:0.8,
      alternates:{languages:{"pl-PL":`${siteUrl}/case-studies`,en:`${siteUrl}/en/case-studies`}}},
    {url:`${siteUrl}/en/case-studies`,lastModified:new Date("2026-12-21"),changeFrequency:"monthly",priority:0.8,
      alternates:{languages:{"pl-PL":`${siteUrl}/case-studies`,en:`${siteUrl}/en/case-studies`}}},
    ...Object.entries(englishServices).flatMap(([kind,service])=>{
      const pl=siteUrl+service.original;
      const en=`${siteUrl}/en/services/${kind}`;
      return [
        {url:pl,changeFrequency:"monthly" as const,priority:0.9,alternates:{languages:{"pl-PL":pl,en}}},
        {url:en,changeFrequency:"monthly" as const,priority:0.9,alternates:{languages:{"pl-PL":pl,en}}}
      ];
    }),
    ...["/case-studies/cardevo","/en/case-studies/cardevo"].map((path) => ({
      url: siteUrl + path,
      changeFrequency:"monthly" as const,
      priority:0.9,
      alternates:{languages:{"pl-PL":siteUrl+"/case-studies/cardevo",en:siteUrl+"/en/case-studies/cardevo"}},
    })),
    ...caseStudySlugs.flatMap(slug=>{
      const pl=siteUrl+"/case-studies/"+slug, en=siteUrl+"/en/case-studies/"+slug
      return [pl,en].map(url=>({url, changeFrequency:"monthly" as const, priority:0.9, alternates:{languages:{"pl-PL":pl,en}}}))
    }),
  ];
  // One canonical <loc> per page. Several sources (translated services, realizations,
  // guides and standalone offers) can expose the same URL as the site grows.
  // Merge reciprocal language links rather than publishing duplicate sitemap entries.
  const unique = new Map<string, MetadataRoute.Sitemap[number]>();
  for (const entry of entries) {
    const previous = unique.get(entry.url);
    if (!previous) {
      unique.set(entry.url, entry);
      continue;
    }
    unique.set(entry.url, {
      ...previous,
      alternates: previous.alternates || entry.alternates
        ? { languages: { ...previous.alternates?.languages, ...entry.alternates?.languages } }
        : undefined,
      lastModified: previous.lastModified ?? entry.lastModified,
    });
  }
  // Add reciprocal Ukrainian alternates to matching Polish/English pages.
  return [...unique.values()].map(entry=>{
    const match=ukSalesPages.find(page=>entry.url===siteUrl+page.pl||entry.url===siteUrl+page.en);
    if(!match)return entry;
    return {...entry,alternates:{languages:{...(entry.alternates?.languages||{}),...ukAlternates(match)}}};
  });
}
