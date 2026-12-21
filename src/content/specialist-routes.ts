import { pair } from "./service-routes";

export const specialistRoutes = {
  agencies: ["/dla-agencji", "white-label-development", "White-label development for agencies"],
  provider: ["/wykonawca-stron-i-crm", "website-and-crm-developer", "Website and CRM developer"],
  sales: ["/crm-dla-firm-handlowych", "sales-crm", "CRM for sales teams"],
  google: ["/google-ads-dla-firm", "google-ads", "Google Ads management"],
  advisor: ["/partner-w-rozwoju-biznesu", "business-growth-partner", "Business growth partner"],
  social: ["/prowadzenie-social-media", "social-media-management", "Social media management"]
} as const;
export type Specialty = keyof typeof specialistRoutes;
export const specialties = Object.keys(specialistRoutes) as Specialty[];
export const specialistPath = (key: Specialty, en: boolean) =>
  en ? "/en/services/" + specialistRoutes[key][1] : specialistRoutes[key][0];
export const specialistAlternates = (key: Specialty) => pair(specialistPath(key, false), specialistPath(key, true));
export const specialistKey = (slug: string) => specialties.find(key => specialistRoutes[key][1] === slug);

export const briefPaths = {
  website: ["/materialy/brief-strony", "/en/resources/website-brief"],
  crm: ["/materialy/brief-crm", "/en/resources/crm-brief"]
} as const;
export type BriefKey = keyof typeof briefPaths;
export const socialPl = "Prowadzenie social media dla firm";
