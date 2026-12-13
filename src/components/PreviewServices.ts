import { useSyncExternalStore } from "react";
import { portfolioOrigin, type AutomationKind } from "@/content/automation-routes";

// The static document and its first hydration must agree. The origin is
// immutable for the life of a document, so there is no event to subscribe to.
const subscribe = () => () => {};
const serverSnapshot = () => false;
const production = () =>
  window.location.origin === portfolioOrigin || window.location.origin === "https://www.bernecki.dev";

export function useProductionHost() {
  return useSyncExternalStore(subscribe, production, serverSnapshot);
}

export const actionClass = "brand-action relative inline-flex min-h-12 items-center justify-center gap-2 overflow-hidden rounded-lg px-6 py-3.5 text-center text-sm font-semibold";

type ContactOptions = { service?: string; workflow?: AutomationKind; booking?: boolean };

export function contactPath(en: boolean, { service, workflow, booking }: ContactOptions) {
  const params = new URLSearchParams();
  if (service) params.set(en ? "service" : "usluga", service);
  if (workflow) params.set("proces", workflow);
  const hash = booking ? (en ? "#booking" : "#kalendarz") : "";
  return (en ? "/en/contact" : "/kontakt") + (params.size ? "?" + params.toString() : "") + hash;
}
