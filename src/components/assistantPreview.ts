import { automationContent } from "@/content/automation-growth";
import { homepageCopy } from "@/content/homepage-copy";
import type { Translations } from "@/i18n";
import { cardevoCasePath, cardevoEn, cardevoPl } from "@/i18n/cardevo-case";

// Use the same published copy as the site. No prompt, history or URL is sent
// to the production API from a private preview.
export function previewAnswer(question: string, lang: "pl" | "en", t: Translations) {
  const en = lang === "en";
  const home = homepageCopy[lang];
  const link = (text: string, path: string) => text + "\nhttps://bernecki.dev" + path;
  const faqTopics = [
    /zalozy[cć] firm|zaklada[mć] firm|start.*(company|business)|started a company/,
    /producent|dostawc|manufacturer|supplier/,
    /podat|opodatkow|\btax/,
    /sama stron|tylko (stron|crm|kampan)|just a website|just a campaign/,
    /zdaln|c[a-z]+ polsk|remotely|across poland/,
  ];
  const faq = faqTopics.findIndex(pattern => pattern.test(question));
  if (faq >= 0) return home.faq[faq][1];
  if (/kontakt|contact|e-?mail|telefon|phone/.test(question)) {
    return link(home.contactIntro, en ? "/en/contact" : "/kontakt");
  }
  if (/cardevo|wallet|lojalnos|loyalty/.test(question)) {
    return link((en ? cardevoEn : cardevoPl).subtitle, cardevoCasePath[lang]);
  }
  if (/\bb[- ]?ai\b/.test(question)) {
    return link(automationContent.case[lang].intro, (en ? "/en" : "") + "/case-studies/b-ai");
  }
  if (/re[- ]?energy/.test(question)) {
    return link(en ? "See the Re-Energy campaign and its results." : "Zobacz kampanię Re-Energy i jej wyniki.", (en ? "/en" : "") + "/case-studies/re-energy-meta-ads");
  }
  const compact = question.replace(/[^a-z0-9]/g, "");
  const project = t.projects.items.find(p =>
    compact.includes(p.caseStudyUrl.split("/").pop()!.replaceAll("-", "")));
  if (project) {
    const stack = /technolog|stack|jak zbudow/.test(question) ? "\n" + project.technologies.join(" · ") : "";
    return link(project.description + stack, project.caseStudyUrl);
  }
  if (/cena|ceny|cennik|koszt|wycen|budzet|pric|quote|cost|budget/.test(question)) {
    return link(en ? "See starting prices and what each service covers." : "Sprawdź ceny początkowe i zakres poszczególnych usług.", en ? "/en/pricing" : "/cennik");
  }
  const service = [/stron|witryn|sklep|website|landing page|shop/, /crm|lead|aplikac|business app/, /\bai\b|\bapi\b|automaty|automat|chatbot|integrac/, /market|reklam|kampani|campaign|\bads\b/]
    .findIndex(pattern => pattern.test(question));
  if (service >= 0) {
    const [, description, path] = home.offer[service];
    return link(description, path);
  }
  if (/kim jest|doswiadcz|about|experience|who is/.test(question)) return home.bio;
  if (/ofert|uslug|services|co robisz/.test(question)) return home.offer.map(([name]) => "• " + name).join("\n");
  if (/projek|realizac|project/.test(question)) return t.projects.items.map(p => p.title).join(" · ");
  return en
    ? "I couldn't find that in the portfolio. Try asking about B-CRM, Cardevo, StarCars, prices or remote work."
    : "Nie znalazłem tego w portfolio. Zapytaj o B-CRM, Cardevo, StarCars, ceny lub pracę zdalną.";
}
