import { sampleOrder, wardrobeEstimate } from "./sample-quote";
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import sitemap from "../app/sitemap";
import { blogPosts } from "../content/blog";
import { buyerGuides, guidePath } from "../content/buyer-guides";
import { commercialServiceDetails, commercialServiceSlugs } from "../content/commercial-services";
import { editions } from "../content/commercial-pairs";
import { directoryPath, serviceGroups, serviceKeys, servicePath, serviceRoutes, softwarePath } from "../content/service-routes";
import { getOffer } from "../content/service-scopes";
import { briefPaths, specialties, specialistPath, specialistRoutes } from "../content/specialist-routes";
import { specialistServices } from "../content/specialist-services";
import { getGuide, isLowValueTechnicalGuide } from "./guide-directory";
import { getEnglishGuide } from "./guide-i18n";
import { enquiryService } from "./acquisition";
import { publicAnalyticsPath, referringOrigin } from "./analytics-path";

const site = "https://bernecki.dev";
const entries = sitemap();
const byURL = new Map(entries.map(item => [item.url, item]));
function checkPair(pl: string, en: string) {
  expect(pl).not.toMatch(/^\/en\//);
  expect(en).toMatch(/^\/en\//);
  for (const path of [pl, en]) {
    const item = byURL.get(site + path);
    expect(item?.alternates?.languages, path).toMatchObject({ "pl-PL": site + pl, en: site + en });
  }
}

describe("Direct project discovery and comparison", () => {
  it("publishes the company and software directories in both languages", () => {
    expect(byURL.size).toBe(entries.length);
    checkPair(directoryPath(false), directoryPath(true));
    checkPair(softwarePath(false), softwarePath(true));
  });

  it("gives every maintained offer a scope, local examples and a direct, matched route", () => {
    const keys = serviceGroups.flatMap(group => [...group.keys]);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.sort()).toEqual([...serviceKeys].sort());
    expect(keys).toEqual(commercialServiceSlugs.filter(x => x !== "automatyzacja-obslugi-klienta").sort());
    for (const key of serviceKeys) {
      checkPair(servicePath(key, false), servicePath(key, true));
      const pl = getOffer(key);
      const item = editions[key];
      for (const scope of [pl, item.en]) {
        expect(scope?.scope.length, key).toBeGreaterThanOrEqual(3);
        expect(scope?.check.length, key).toBeGreaterThanOrEqual(2);
        expect(scope?.result.length, key).toBeGreaterThan(30);
      }
      for (const label of [commercialServiceDetails[key].title, serviceRoutes[key][1]]) {
        expect(enquiryService(label), label).toBe(serviceRoutes[key][0]);
      }
      expect(new Set(item.related).size).toBe(3);
      expect(item.related).not.toContain(key);
      expect(item.en.scenario.length).toBeGreaterThan(70);
      for (const example of item.evidence) {
        expect(example.path[0]).toMatch(/^\/(?!en\/)/);
        expect(example.path[1]).toMatch(/^\/en\//);
      }
    }
  });

  it("offers a real project example, price guidance and printable materials", () => {
    for (const key of specialties) {
      checkPair(specialistPath(key, false), specialistPath(key, true));
      expect(enquiryService(specialistRoutes[key][2])).toBe(specialistRoutes[key][1]);
      expect(specialistServices[key].price.length).toBeGreaterThan(60);
      expect(specialistServices[key].proof.length).toBeGreaterThanOrEqual(2);
    }
    for (const [pl, en] of Object.values(briefPaths)) {
      checkPair(pl, en);
      for (const path of [pl, en]) {
        const file = readFileSync("public/briefs/" + path.split("/").at(-1) + ".docx");
        expect(file.subarray(0, 2).toString()).toBe("PK");
      }
    }
  });

  it("keeps editorial selection tied to real translated articles, examples and complete titles", () => {
    const slugs = new Set(buyerGuides.map(x => x.slug));
    expect(slugs.size).toBe(buyerGuides.length);
    for (const { slug, title, summary, tip, example, related } of buyerGuides) {
      checkPair(guidePath(slug, false), guidePath(slug, true));
      checkPair("/case-studies/" + example, "/en/case-studies/" + example);
      const guide = getGuide(slug)!;
      expect(isLowValueTechnicalGuide(guide)).toBe(false);
      expect(getEnglishGuide(slug)?.sections.length).toBe(guide.sections.length);
      expect(related.length).toBeGreaterThan(0);
      for (const name of title) expect(name.length, name).toBeLessThanOrEqual(62);
      for (const text of summary) expect(text.length, text).toBeLessThanOrEqual(158);
      for (const text of tip) expect(text.length, text).toBeGreaterThan(85);
    }
    for (const post of blogPosts) for (const entry of [post.pl, post.en]) {
      expect(entry.searchTitle.length).toBeLessThanOrEqual(62);
      expect(entry.searchTitle).not.toMatch(/ (?:i|and|dla|for|or|do|z|a|an|the|of|bez)$/);
    }
  });
});

describe("Consent-gated acquisition measurements", () => {
  it("retains supported campaign tags and excludes private values from reported URLs", () => {
    const params = new URLSearchParams("service=private&phone=123456789&q=personal&email=mail%40test.dev&utm_term=email%40test.dev&utm_content=123456789&utm_campaign=crm_demo&utm_medium=organic&utm_source=guide");
    expect(publicAnalyticsPath("/en/contact", params)).toBe("/en/contact?utm_source=guide&utm_medium=organic&utm_campaign=crm_demo");
    expect(publicAnalyticsPath("/b-ai", params, true)).toBe("/b-ai/");
    expect(publicAnalyticsPath("/en/b-ai", params, true)).toBe("/en/b-ai/");
    expect(publicAnalyticsPath("/en/case-studies/b-ai", params, true)).toBe("/en/case-studies/b-ai");
    expect(referringOrigin("https://example.com/hidden?email=private#chat")).toBe("https://example.com/");
    expect(referringOrigin("")).toBe("");
  });

  it("sends a known service code, never visitor text, as the lead category", () => {
    for (const input of ["test@example.invalid", "__proto__", "777777777", "form message", ""]) {
      expect(enquiryService(input)).toBe("other");
    }
    expect(enquiryService("CRM i aplikacja")).toBe("crm");
  });
});

describe("Website quote example", () => {
  it("calculates a sample order and sends exceptional dimensions to review", () => {
    expect(wardrobeEstimate(sampleOrder)).toEqual({ area: 4.8, rate: 1050, material: 5040, fitting: 450, total: 5490 });
    expect(wardrobeEstimate({ ...sampleOrder, width: 300, height: 260, finish: "linen", installation: false })?.total).toBe(6630);
    expect(wardrobeEstimate({ ...sampleOrder, width: 105, height: 195, finish: "graphite", installation: false })?.total).toBe(2457);
    for (const width of [99, 301, NaN, -1, 200.01]) expect(wardrobeEstimate({ ...sampleOrder, width })).toBeNull();
    expect(wardrobeEstimate({ ...sampleOrder, height: 261 })).toBeNull();
  });
});
