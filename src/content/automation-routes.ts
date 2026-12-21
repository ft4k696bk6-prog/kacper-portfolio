export type AutomationLanguage = "pl" | "en";

export const automationRoutes = {
  workers: { pl: "/cyfrowi-pracownicy", en: "/en/services/digital-employees" },
  ai: { pl: "/wdrozenia-ai-dla-firm", en: "/en/services/ai-implementation" },
  process: { pl: "/automatyzacja-procesow-biznesowych", en: "/en/services/business-process-automation" },
  support: { pl: "/oferta/automatyzacja-obslugi-klienta", en: "/en/services/customer-service-automation" },
  inbox: { pl: "/integracja-wiadomosci-dla-firm", en: "/en/services/unified-inbox" },
  social: { pl: "/automatyzacja-social-media", en: "/en/services/social-media-automation" },
  booking: { pl: "/automatyzacja-rezerwacji-i-wizyt", en: "/en/services/booking-automation" },
  cost: { pl: "/poradnik/koszt-wdrozenia-ai", en: "/en/insights/ai-implementation-cost" },
  author: { pl: "/kacper-automatyzuje", en: "/en/kacper-automates" },
  case: { pl: "/case-studies/b-ai", en: "/en/case-studies/b-ai" },
} as const;

export type AutomationKind = keyof typeof automationRoutes;

export const salesAutomationRoutes = {
  pl: "/automatyzacja-leadow-i-sprzedazy",
  en: "/en/services/automation",
} as const;

export const portfolioOrigin = "https://bernecki.dev";

export function automationAlternates(kind: AutomationKind) {
  const { pl, en } = automationRoutes[kind];
  return { "pl-PL": portfolioOrigin + pl, en: portfolioOrigin + en };
}

export function findAutomationKind(value: unknown): AutomationKind | undefined {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(automationRoutes, value)
    ? value as AutomationKind
    : undefined;
}
