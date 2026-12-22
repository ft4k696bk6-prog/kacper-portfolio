// Search, form state and fragments never belong in the reported page URL.
const utm = ["utm_source", "utm_medium", "utm_campaign", "utm_id", "utm_content", "utm_term"] as const;
const clickIds = ["gclid", "gbraid", "wbraid", "msclkid"] as const;
export function publicAnalyticsPath(path: string, search: Pick<URLSearchParams, "get">, privatePath = false) {
  if (privatePath) return /^\/(en\/)?b-ai\/?$/.test(path) ? path.replace(/\/?$/, "/") : path;
  const keep = new URLSearchParams();
  for (const key of utm) {
    const value = search.get(key);
    if (value && /^[\p{L}\d._~-]{1,88}$/u.test(value) && !/\d{8,}/.test(value)) keep.set(key, value);
  }
  for (const key of clickIds) {
    const value = search.get(key);
    if (value && /^[a-zA-Z0-9._~-]{10,240}$/.test(value) && /[a-zA-Z]/.test(value)) keep.set(key, value);
  }
  return path + (keep.size ? "?" + keep.toString() : "");
}

export function referringOrigin(referrer: string) {
  try {
    const url = new URL(referrer);
    return /^https?:$/.test(url.protocol) ? url.origin + "/" : "";
  } catch {
    return "";
  }
}
