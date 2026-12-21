import { resourcePath } from "../content/decision-resources";
import { toolboxItems } from "../lib/toolbox";
import { englishToolboxItems, localizedToolPath } from "../lib/toolbox-en";

type Language = "pl" | "en";
type Entry = { mode: string; href: string; category: string; title: string; description: string };

// The recommended cards are a short selection. The index and its structured
// data must stay complete even when the visitor never uses the filters.
export function toolDirectory(lang: Language): Entry[] {
  const en = lang === "en";
  const catalogue = en ? englishToolboxItems : toolboxItems;
  const entries = catalogue.map(({ mode, slug, title, description, category }) => ({
    mode, href: localizedToolPath(slug, lang), title, description, category,
  }));
  entries.push({
    mode: "ai-image",
    href: en ? "/en/tools/ai-image-check" : "/narzedzia/sprawdz-czy-zdjecie-ai",
    title: en ? "Free AI image metadata checker" : "Darmowe sprawdzanie, czy zdjęcie jest AI",
    description: en ? "Check image metadata for AI origin clues. A result is not proof of authorship." : "Sprawdź metadane zdjęcia pod kątem śladów AI. Wynik nie jest dowodem pochodzenia.",
    category: en ? "AI & search" : "AI i wyszukiwarki",
  }, {
    mode: "everyday",
    href: en ? "/en/tools/everyday" : "/narzedzia/codzienne",
    title: en ? "Everyday tools" : "Narzędzia codzienne",
    description: en ? "Clean text, convert images or generate an email signature." : "Uporządkuj tekst, zmień format zdjęcia lub przygotuj stopkę e-mail.",
    category: en ? "Documents & files" : "Dokumenty i pliki",
  });
  entries.push({
    mode: "software-cost",
    title: en ? "Software cost comparison and TCO calculator" : "Kalkulator kosztów oprogramowania i TCO",
    description: en ? "Compare a subscription, extending a system and a custom build for up to five years. Download your figures in Excel." : "Porównaj abonament, rozbudowę i własną aplikację przez pięć lat. Pobierz koszty do Excela.",
    category: en ? "Calculators" : "Kalkulatory",
    href: resourcePath("ownership", en),
  }, {
    mode: "market",
    title: en ? "Poland business map • REGON" : "Mapa firm w Polsce • REGON",
    description: en ? "Compare the number of registered entities in 380 counties by workforce size. Download the data in Excel or CSV." : "Porównaj liczbę podmiotów w 380 powiatach według liczby pracujących. Pobierz dane w Excelu lub CSV.",
    category: en ? "CRM & sales" : "CRM i sprzedaż",
    href: resourcePath("market", en),
  }, {
    mode: "google-ads-budget",
    title: en ? "Google Ads budget calculator" : "Kalkulator Google Ads — budżet, CPC i CPL",
    description: en ? "Estimate enquiries, cost per sale and break-even purchases using your own CPC, close rate and fees." : "Oszacuj liczbę zapytań i koszt klienta na podstawie CPC, skuteczności sprzedaży i kosztu obsługi.",
    category: en ? "Advertising & marketing" : "Reklamy i marketing",
    href: resourcePath("google", en),
  }, {
    mode: "mobile",
    title: en ? "Mobile website test" : "Test strony na telefonie",
    description: en ? "Test a real phone with an eight-step checklist and copy the results for your developer." : "Sprawdź ustawienia widoku mobilnego i przejdź przez listę testów na telefonie.",
    category: en ? "Website & SEO" : "WWW i SEO",
    href: resourcePath("mobile", en),
  });
  return entries;
}

export function toolIndex(lang: Language) {
  const groups = new Map<string, Entry[]>();
  for (const entry of toolDirectory(lang)) {
    const group = groups.get(entry.category) ?? [];
    group.push(entry);
    groups.set(entry.category, group);
  }
  return [...groups];
}

export function toolListSchema(lang: Language) {
  const entries = toolIndex(lang).flatMap(([, tools]) => tools);
  return {
    "@type": "ItemList",
    numberOfItems: entries.length,
    itemListElement: entries.map((entry, i) => ({
      "@type": "ListItem", position: i + 1, name: entry.title, url: "https://bernecki.dev" + entry.href,
    })),
  };
}

// Localized slugs differ. Stable calculation modes describe the next useful
// checks in both languages and keep the cards independent of catalogue order.
const nextSteps: Record<string, string[]> = {
  site: ["seo", "ttfb", "ai"],
  seo: ["meta", "headings", "serp"],
  meta: ["serp", "og", "headings"],
  headings: ["images", "contrast", "meta"],
  og: ["meta", "images", "serp"],
  ai: ["robots", "llms", "sitemap"],
  tls: ["headers", "redirects", "dns"],
  dns: ["tls", "headers", "everyday"],
  robots: ["sitemap", "ai", "redirects"],
  sitemap: ["robots", "redirects", "seo"],
  schema: ["schemaGenerate", "json", "serp"],
  schemaGenerate: ["schema", "json", "seo"],
  serp: ["meta", "schema", "og"],
  llms: ["ai", "robots", "sitemap"],
  adsIssues: ["adsCsv", "pixel", "adText"],
  adsCsv: ["roas", "cpl", "cpc"],
  roas: ["profit", "cac", "ltv"],
  cpl: ["cac", "conversion", "budget"],
  budget: ["cpc", "cpl", "profit"],
  profit: ["roas", "ltv", "cac"],
  utm: ["gtm", "pixel", "conversion"],
  adText: ["adsIssues", "utm", "cpc"],
  conversion: ["traffic", "cpl", "lostLeads"],
  cac: ["ltv", "profit", "cpl"],
  lostLeads: ["crm", "conversion", "automation"],
  crm: ["lostLeads", "automation", "ltv"],
  automation: ["crm", "lostLeads", "siteCost"],
  siteCost: ["traffic", "conversion", "vat"],
  jwt: ["json", "unix", "base64"],
  unix: ["json", "jwt", "uuid"],
  json: ["schema", "base64", "jwt"],
  uuid: ["json", "sha256", "unix"],
  ttfb: ["redirects", "tls", "headers"],
  redirects: ["ttfb", "sitemap", "tls"],
  headers: ["tls", "redirects", "ttfb"],
  pixel: ["adsIssues", "gtm", "utm"],
  gtm: ["pixel", "utm", "conversion"],
  images: ["headings", "contrast", "everyday"],
  cpc: ["cpm", "budget", "cpl"],
  cpm: ["cpc", "budget", "roas"],
  traffic: ["conversion", "cpl", "lostLeads"],
  ltv: ["cac", "profit", "crm"],
  base64: ["json", "jwt", "sha256"],
  sha256: ["base64", "uuid", "json"],
  contrast: ["images", "headings", "seo"],
  vat: ["everyday", "siteCost", "profit"],
  pdf: ["everyday"],
};

export function relatedTools(mode: string, lang: Language) {
  const tools = toolDirectory(lang);
  return (nextSteps[mode] ?? []).flatMap(next => tools.filter(t => t.mode === next));
}

type Destination = [href: string, label: string];
type FollowUp = { modes: string[]; pl: Destination; en: Destination };

// One relevant next step per page, with existing destinations in both languages.
const followUps: FollowUp[] = [
  {
    modes: ["site", "seo", "meta", "headings", "robots", "sitemap", "schema", "schemaGenerate", "serp"],
    pl: ["/oferta/audyt-seo", "Audyt SEO i plan poprawek"],
    en: ["/en/blog/indeksacja-google-mapa-witryny-linkowanie", "How indexing, sitemaps and internal links work"],
  }, {
    modes: ["og", "utm", "gtm", "pixel"],
    pl: ["/oferta/konfiguracja-pomiaru-konwersji", "Konfiguracja pomiaru konwersji"],
    en: ["/en/blog/od-reklamy-do-sprzedazy-meta-ads-crm", "From ad click to sale with Meta Ads and CRM"],
  }, {
    modes: ["ai", "llms"],
    pl: ["/oferta/widocznosc-w-ai", "Widoczność firmy w wyszukiwarkach AI"],
    en: ["/en/blog/indeksacja-google-mapa-witryny-linkowanie", "How to make your content easier to discover"],
  }, {
    modes: ["tls", "dns", "ttfb", "redirects", "headers"],
    pl: ["/oferta/opieka-nad-strona", "Opieka techniczna nad stroną"],
    en: ["/en/services/websites", "Business website development"],
  }, {
    modes: ["images", "contrast"],
    pl: ["/oferta/audyt-wcag", "Audyt dostępności WCAG"],
    en: ["/en/services/websites", "Business website development"],
  }, {
    modes: ["adsIssues", "adsCsv", "adText"],
    pl: ["/reklamy-meta-ads-dla-firm", "Prowadzenie kampanii Meta Ads"],
    en: ["/en/meta-ads", "Meta Ads campaigns"],
  }, {
    modes: ["roas", "profit", "cpl", "cpc", "cpm", "budget"],
    pl: ["/case-studies/re-energy-meta-ads", "Jak kampanie Meta Ads dostarczają zapytania do Re-Energy"],
    en: ["/en/case-studies/re-energy-meta-ads", "How Meta Ads generates enquiries for Re-Energy"],
  }, {
    modes: ["conversion", "traffic"],
    pl: ["/oferta/landing-page", "Landing page do pozyskiwania zapytań"],
    en: ["/en/blog/strona-firmowa-ktora-zamienia-ruch-w-zapytania", "How to turn website visits into enquiries"],
  }, {
    modes: ["crm", "lostLeads", "cac", "ltv"],
    pl: ["/case-studies/b-crm", "Jak B-CRM porządkuje obsługę zapytań"],
    en: ["/en/case-studies/b-crm", "How B-CRM helps manage sales enquiries"],
  }, {
    modes: ["automation", "pdf"],
    pl: ["/automatyzacja-procesow-biznesowych", "Automatyzacja procesów i obiegu dokumentów"],
    en: ["/en/services/business-process-automation", "Business processes and document automation"],
  }, {
    modes: ["jwt", "unix", "json", "uuid", "base64", "sha256"],
    pl: ["/oferta/integracje-api", "Integracje API i wymiana danych"],
    en: ["/en/engineering/b-crm/", "B-CRM architecture and data flow"],
  }, {
    modes: ["vat", "siteCost"],
    pl: ["/cennik", "Cennik usług i zakres prac"],
    en: ["/en/pricing", "Service pricing and scope"],
  },
];

export function toolFollowUp(mode: string, lang: Language) {
  return followUps.find(group => group.modes.includes(mode))?.[lang];
}
