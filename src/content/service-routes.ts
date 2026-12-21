// Names are deliberately short. The same labels appear in navigation, the
// quote form allowlist and contextual links from related case studies.
export const serviceRoutes = {
  "kalkulator-wyceny-na-strone": ["quote-calculators", "Custom quote calculators for websites"],
  "dokonczenie-aplikacji": ["web-app-rescue", "Web application rescue and repair"],
  "aplikacja-zamiast-excela": ["replace-spreadsheets", "Replace spreadsheets with a web app"],
  "landing-page": ["landing-page-design", "Landing page design and development"],
  "wdrozenie-crm": ["crm-implementation", "CRM implementation and data migration"],
  "crm-z-ai": ["ai-crm", "AI for CRM and sales teams"],
  "chatbot-ai-dla-firm": ["business-chatbots", "Business chatbots for websites and messaging"],
  "wirtualna-recepcjonistka-ai": ["virtual-receptionist", "Virtual receptionist for appointments"],
  "widocznosc-w-internecie": ["organic-search", "Organic search and SEO services"],
  "audyt-google-ads": ["google-ads-audit", "Google Ads account audit"],
  "sklepy-internetowe": ["ecommerce-development", "Ecommerce website development"],
  "aplikacje-webowe-na-zamowienie": ["web-application-development", "Custom web application development"],
  "opieka-nad-strona": ["website-maintenance", "Website maintenance and support"],
  "audyt-seo": ["technical-seo-audit", "Technical SEO audit"],
  "audyt-wcag": ["accessibility-audit", "WCAG accessibility audit"],
  "integracje-api": ["api-integration", "API integration services and webhooks"],
  "widocznosc-w-ai": ["ai-search-visibility", "AI search visibility and GEO"],
  "mvp-dla-startupow": ["mvp-development", "MVP development for startups"],
  "aplikacje-saas": ["saas-development", "Custom SaaS development"],
  "program-do-ofertowania": ["quoting-software", "Custom quoting software for sales teams"],
  "konfiguracja-pomiaru-konwersji": ["conversion-tracking", "GA4 and Google Ads conversion tracking"],
} as const;

export type ServiceKey = keyof typeof serviceRoutes;
export const serviceKeys = Object.keys(serviceRoutes) as ServiceKey[];
export function isServiceKey(key: string): key is ServiceKey {
  return Object.prototype.hasOwnProperty.call(serviceRoutes, key);
}
export const servicePath = (key: ServiceKey, en: boolean) =>
  en ? "/en/services/" + serviceRoutes[key][0] : "/oferta/" + key;
export const serviceAlternates = (key: ServiceKey) => pair(servicePath(key, false), servicePath(key, true));
export const serviceKeyForEnglish = (slug: string) => serviceKeys.find(key => serviceRoutes[key][0] === slug);

export function pair(pl: string, en: string) {
  return { "pl-PL": "https://bernecki.dev" + pl, en: "https://bernecki.dev" + en };
}

export const directoryPath = (en: boolean) => en ? "/en/services" : "/uslugi";
export const softwarePath = (en: boolean) => en ? "/en/software-development-poland" : "/software-house";
export const softwareLabels = ["Oprogramowanie na zamówienie", "Custom software development"] as const;

export const serviceGroups = [
  {
    label: ["Aplikacje i integracje", "Applications and integrations"],
    keys: ["aplikacje-webowe-na-zamowienie", "integracje-api", "dokonczenie-aplikacji", "mvp-dla-startupow", "aplikacje-saas"]
  },
  {
    label: ["Sprzedaż i praca zespołu", "Sales and operations"],
    keys: ["wdrozenie-crm", "aplikacja-zamiast-excela", "program-do-ofertowania", "crm-z-ai"]
  },
  {
    label: ["Strony, sklepy i obsługa klientów", "Websites, ecommerce and support"],
    keys: ["sklepy-internetowe", "kalkulator-wyceny-na-strone", "landing-page", "opieka-nad-strona", "chatbot-ai-dla-firm", "wirtualna-recepcjonistka-ai"]
  },
  {
    label: ["Widoczność, dostępność i pomiar", "Search, accessibility and measurement"],
    keys: ["widocznosc-w-internecie", "widocznosc-w-ai", "audyt-seo", "audyt-wcag", "audyt-google-ads", "konfiguracja-pomiaru-konwersji"]
  }
] as const satisfies readonly { label: readonly [string, string]; keys: readonly ServiceKey[] }[];
