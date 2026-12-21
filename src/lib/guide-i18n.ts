import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";
import englishCorpus from "../content/pseo/guide-translations.en.json";
import automationGuidesEn from "../content/automation-guides.en.json";
import salesEnA from "../content/sales-en-a.json";
import salesEnB from "../content/sales-en-b.json";
import salesEnC from "../content/sales-en-c.json";
import salesEnD from "../content/sales-en-d.json";
import { businessArticles } from "../content/businessGuides";
import { allGuides, getGuide, guideCategories, guideCategory } from "./guide-directory";

export type EnglishSection = {title:string;paragraphs:string[]};
export type EnglishEdition = {
  status:"machine"|"reviewed";
  sourceHash:string;
  title:string;
  description:string;
  intro:string;
  serviceLabel:string;
  sections:EnglishSection[];
};
export type EnglishGuide = {
  slug:string;
  title:string;
  description:string;
  intro:string;
  sections:EnglishSection[];
  service:string;
  serviceLabel:string;
  sources?: readonly {label:string;url:string}[];
  status:"machine"|"reviewed";
};
const manuallyTranslatedSalesGuides:Record<string, Omit<EnglishEdition,"sourceHash"|"status">> = {
  ...salesEnA,...salesEnB,...salesEnC,...salesEnD,...automationGuidesEn
};
const english:Record<string,EnglishEdition> = {
  ...(englishCorpus as Record<string,EnglishEdition>),
  ...Object.fromEntries(Object.entries(manuallyTranslatedSalesGuides).map(([slug,translation])=>{
    const source=getGuide(slug);
    return [slug,{
      ...translation,
      status:"reviewed" as const,
      sourceHash:source?guideSourceHash(source):"",
    }];
  })),
  ...Object.fromEntries(businessArticles.map(article=>[article.slug,{
    status:"reviewed" as const,
    sourceHash:guideSourceHash({...article.pl,serviceLabel:"Rozwój biznesu"}),
    title:article.en.title,description:article.en.description,intro:article.en.intro,
    serviceLabel:"Business development",
    sections:article.en.sections.map(section=>({title:section.title,paragraphs:[...section.paragraphs]}))
  }]))
};

export function guideSourceHash(guide: {
  title:string; description:string; intro:string; serviceLabel:string;
  sections: readonly {title:string;paragraphs:readonly unknown[]}[]
}) {
  const content = [
    guide.title,guide.description,guide.intro,guide.serviceLabel,
    ...guide.sections.flatMap(s=>[s.title,...s.paragraphs.map(p=>String(p))])
  ].join("\u0000");
  return bytesToHex(sha256(new TextEncoder().encode(content)));
}
function validateEdition(slug:string):EnglishGuide | undefined {
  const original = getGuide(slug);
  const t = english[slug];
  if(!original||!t||t.sourceHash!==guideSourceHash(original))return undefined;
  if(!Array.isArray(t.sections)||t.sections.length!==original.sections.length)return undefined;
  if(t.sections.some((s,i)=>!s.title||!Array.isArray(s.paragraphs)||s.paragraphs.length!==original.sections[i].paragraphs.length))return undefined;
  if(!t.title||!t.description||!t.intro)return undefined;
  return {
    slug, title:t.title,description:t.description,intro:t.intro,
    sections:t.sections,service:({
      "/wdrozenia-ai-dla-firm":"/en/services/ai-implementation",
      "/reklamy-online":"/en/advertising",
      "/reklamy-meta-ads-dla-firm":"/en/meta-ads",
      "/google-ads-dla-firm":"/en/services/google-ads",
      "/crm-dla-firm-handlowych":"/en/services/sales-crm",
      "/crm-i-aplikacje-webowe":"/en/services/crm",
      "/automatyzacja-leadow-i-sprzedazy":"/en/services/automation",
      "/tworzenie-stron-internetowych":"/en/services/websites",
      "/pozyskiwanie-klientow":"/en/customer-acquisition"
    } as Record<string,string>)[original.service] || "/en/customer-acquisition",serviceLabel:t.serviceLabel,
    sources:"sources" in original ? original.sources?.map(source=>({
      ...source,
      label:source.label.replace("Zasady bezpieczeństwa", "Safety best practices").replace("Wdrożenia produkcyjne", "Production best practices"),
    })) : undefined,status:t.status
  };
}
// Validate the bundled translations once, before exposing them in either
// the directory or the alternates on the Polish edition.
const editions = allGuides.map(g=>validateEdition(g.slug)).filter((g):g is EnglishGuide=>Boolean(g))
const editionsBySlug = new Map(editions.map(guide => [guide.slug, guide]))

export function getEnglishGuide(slug:string) {
  return editionsBySlug.get(slug)
}

export function getEnglishGuides():EnglishGuide[] {
  return editions;
}
const categoryLabels:Record<string,readonly [string,string]>={
  "rozwoj-firmy":["Business growth and customer acquisition","Business advertising, marketing budgets, sales, pricing and growth decisions."],
  "ai-w-firmie":["AI in business","Practical guides to choosing a workflow, testing AI and writing instructions grounded in business information."],
  "google-ads":["Google Ads and search advertising","Keywords, budgets, lead tracking and campaign optimisation."],
  "meta-ads":["Meta Ads and advertising","Ads Manager, lead forms, Pixel, conversion measurement and account restrictions."],
  "vercel-hosting":["Vercel and hosting","Deployments, project settings, domains, SSL and runtime errors."],
  "supabase-bazy":["Supabase and databases","PostgreSQL, RLS, authentication, storage and database permissions."],
  "nextjs-react":["Next.js, React and TypeScript","Client/server rendering, components, hooks, TypeScript and build errors."],
  "crm-leady":["CRM and lead management","Lead visibility, assignments, statuses, follow-ups and CRM integrations."],
  "seo-google":["SEO and Google Search","Indexing, Search Console, sitemaps, canonical URLs and structured data."],
  "domeny-poczta":["Domains and email","DNS, mail hosting, MX, SPF, DKIM and delivery errors."],
  "formularze-api":["Forms and APIs","Web forms, CORS, webhooks, authentication and HTTP errors."],
  "wordpress":["WordPress","Plugins, website configuration, WooCommerce and WordPress issues."],
  "strony-ux":["Websites and UX","Mobile layout, images, navigation, performance and accessibility."],
  "automatyzacje":["Automation","Scheduled jobs, integrations, CI/CD workflows and alerts."],
  "branze-pkd":["Business ideas and activity codes","Hairdresser, barber, tattoo and renovation business guides with cost models."],
  "spolki-cit":["Companies, CIT and owner payouts","Corporate income tax, dividends, contracts, and shareholders."],
  "biznes-podatki":["Business and taxes","General VAT education, starting a business and managing business costs."],
  "inne":["Other guides","Practical fixes for business websites and web applications."]
};
export function englishCategory(slug:string) {
  const entry=guideCategories.find(c=>c.slug===slug);
  if(!entry)return undefined;
  const [label,description]=categoryLabels[slug]??[entry.label,entry.description];
  return {slug,label,description};
}
export function englishGuideCategory(guide:EnglishGuide) {
  const source=getGuide(guide.slug);
  return source ? guideCategory(source) : "inne";
}
const categories = editions.map(englishGuideCategory)
const counts = guideCategories.map(c=>({...englishCategory(c.slug)!,count:categories.filter(slug=>slug===c.slug).length}))

export function englishCategoryCounts() {
  return counts;
}
export function listEnglishGuides(options:{category?:string;query?:string;page?:number}={}) {
  const q=(options.query??"").trim().toLowerCase().slice(0,100);
  const filtered=getEnglishGuides().filter(g=>(!options.category||englishGuideCategory(g)===options.category) &&
    (!q||[g.title,g.description,g.intro].some(s=>s.toLowerCase().includes(q))))
    .sort((a,b)=>a.title.localeCompare(b.title,"en"));
  const total=filtered.length, size=24, pages=Math.max(1,Math.ceil(total/size));
  const page=Math.max(1,Math.min(pages,Number.isFinite(options.page)?Math.floor(options.page!):1));
  return {items:filtered.slice((page-1)*size,page*size),total,page,pages};
}
