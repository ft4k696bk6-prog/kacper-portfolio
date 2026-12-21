import { commercialServiceDetails } from "../content/commercial-services";
import { serviceKeys, serviceRoutes, softwareLabels } from "../content/service-routes";
import { socialPl, specialties, specialistRoutes } from "../content/specialist-routes";

// Only closed-set identifiers reach GA4, even if a visitor edits the URL.
const standardLabels: Record<string, string> = {
  "Strona internetowa lub sklep": "website", "CRM i aplikacja": "crm",
  "AI i automatyzacja": "automation", "Pozyskiwanie klientów": "acquisition",
  "Rozwój biznesu": "business", "Inne / jeszcze nie wiem": "other",
  "B-AI": "b-ai", "Reklamy Google Ads": "google-ads",
  "Reklamy Facebook i Instagram": "meta-ads", "Marketing i reklamy": "marketing",
  "Pakiety usług": "packages", [socialPl]: "social-media-management",
};

export function enquiryService(label: string) {
  if (Object.hasOwn(standardLabels, label)) return standardLabels[label];
  if (softwareLabels.some(value => value === label)) return "custom-software";
  const specialist = specialties.find(key => specialistRoutes[key][2] === label);
  if (specialist) return specialistRoutes[specialist][1];
  const service = serviceKeys.find(key => serviceRoutes[key][1] === label || commercialServiceDetails[key].title === label);
  return service ? serviceRoutes[service][0] : "other";
}
