// Public route and form identifier are different. Keep each article's PL and EN
// links together so readers can reach the same offer in either language.
export const guideServices: Readonly<Record<string, readonly [en: string, enquiry: string]>> = {
  "/wdrozenia-ai-dla-firm": ["/en/services/ai-implementation", "AI i automatyzacja"],
  "/reklamy-online": ["/en/advertising", "Marketing i reklamy"],
  "/reklamy-meta-ads-dla-firm": ["/en/meta-ads", "Reklamy Facebook i Instagram"],
  "/google-ads-dla-firm": ["/en/services/google-ads", "Reklamy Google Ads"],
  "/marketing-i-reklamy": ["/en/services/marketing", "Marketing i reklamy"],
  "/rozwoj-biznesu": ["/en/business", "Rozwój biznesu"],
  "/partner-w-rozwoju-biznesu": ["/en/services/business-growth-partner", "Rozwój biznesu"],
  "/crm-dla-firm-handlowych": ["/en/services/sales-crm", "CRM i aplikacja"],
  "/crm-i-aplikacje-webowe": ["/en/services/crm", "CRM i aplikacja"],
  "/automatyzacja-leadow-i-sprzedazy": ["/en/services/automation", "AI i automatyzacja"],
  "/tworzenie-stron-internetowych": ["/en/services/websites", "Strona internetowa lub sklep"],
  "/pozyskiwanie-klientow": ["/en/customer-acquisition", "Pozyskiwanie klientów"],
};

const enquiries = new Map(Object.entries(guideServices).flatMap(([pl, [en, id]]) => [[pl, id], [en, id]] as const));

export function guideEnquiryPath(service: string, en: boolean) {
  const enquiry = enquiries.get(service);
  const path = en ? "/en/contact" : "/kontakt";
  if (!enquiry) return path + "#zapytanie";
  return path + (en ? "?service=" : "?usluga=") + encodeURIComponent(enquiry) + "#zapytanie";
}
