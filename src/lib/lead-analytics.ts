import { COOKIE_CONSENT_KEY } from "@/lib/preferences";

/** Anonymous UI interactions only — no phone numbers, emails, names or message bodies. */
export function trackContactInteraction(action: "reveal" | "click", method: "phone" | "email") {
  if (typeof window === "undefined") return;
  if (window.localStorage.getItem(COOKIE_CONSENT_KEY) !== "accepted") return;
  if (typeof window.gtag !== "function") return;
  window.gtag("event", action === "reveal" ? "contact_reveal" : "contact_click", {
    contact_method: method,
    page_path: window.location.pathname,
  });
}

export function trackAutomationContact(workflow: string, ctaPosition: "hero" | "footer") {
  trackLeadEvent("automation_contact_click", { workflow, cta_position: ctaPosition });
}

export function trackLeadEvent(event: "automation_contact_click" | "generate_lead" | "brief_download_click" | "brief_copy", fields: Record<string, string>) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  try {
    if (window.localStorage.getItem(COOKIE_CONSENT_KEY) !== "accepted") return;
    window.gtag("event", event, { ...fields, page_path: window.location.pathname });
  } catch {
    // An analytics failure must not change the result of sending the enquiry.
  }
}
