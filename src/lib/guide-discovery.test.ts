import { describe, expect, it } from "vitest";
import sitemap from "../app/sitemap";
import { buyerGuide } from "../content/buyer-guides";
import { guideSearchCopy, guideTopic, adjacentTopics } from "../content/guide-discovery";
import { guideServices, guideEnquiryPath } from "../content/guide-services";
import { guideTools, practicalTool } from "../content/guide-tools";
import workflowEditions from "../content/sales-en-workflows.json";
import { allGuides, getGuide, getGuideCounts, getRelatedGuides, isLowValueTechnicalGuide } from "./guide-directory";
import { englishCategoryCounts, getEnglishGuide, getEnglishGuides, guideSourceHash } from "./guide-i18n";
import { seoDescription } from "./seo";

const root = "https://bernecki.dev";
const pages = new Map(sitemap().map(item => [item.url, item.alternates?.languages]));
const discoverable = allGuides.filter(g => !isLowValueTechnicalGuide(g));
const checkPair = (pl: string, en: string) => {
  const links = { "pl-PL": root + pl.split("#")[0], en: root + en.split("#")[0] };
  for (const url of Object.values(links)) expect(pages.get(url), url).toMatchObject(links);
};

describe("Bilingual guide discovery and enquiries", () => {
  it("uses the matching offer and form choice for every service, including marketing and consulting", () => {
    for (const [pl, [en, service]] of Object.entries(guideServices)) {
      checkPair(pl, en);
      for (const isEn of [true, false]) {
        const path = guideEnquiryPath(isEn ? en : pl, isEn);
        const quote = new URL(path, root);
        expect(quote.pathname).toBe(isEn ? "/en/contact" : "/kontakt");
        expect(quote.searchParams.get(isEn ? "service" : "usluga")).toBe(service);
        expect(quote.hash).toBe("#zapytanie");
      }
    }
    for (const guide of discoverable) {
      expect(guideServices[guide.service], guide.slug).toBeDefined();
      const edition = getEnglishGuide(guide.slug);
      if (edition) expect(edition.service, guide.slug).toBe(guideServices[guide.service][0]);
    }
    expect(guideEnquiryPath("/unknown", true)).toEqual("/en/contact#zapytanie");
  });

  it("keeps every selected workflow available, current and complete in both languages", () => {
    for (const [slug, edition] of Object.entries(workflowEditions)) {
      const guide = getGuide(slug)!;
      expect(buyerGuide(slug), slug).toBeDefined();
      expect(guideSourceHash(guide), slug).toBe(edition.sourceHash);
      expect(getEnglishGuide(slug)?.sections, slug).toEqual(edition.sections);
      expect(edition.sections.map(s => s.paragraphs.length)).toEqual(guide.sections.map(s => s.paragraphs.length));
      checkPair("/poradniki/" + slug, "/en/guides/" + slug);
    }
  });

  it("keeps headings, references and snippets complete in both languages", () => {
    for (const source of discoverable) {
      for (const en of [false, true]) {
        const guide = en ? getEnglishGuide(source.slug) : source;
        if (!guide) continue;
        const focus = buyerGuide(guide.slug);
        const copy = guideSearchCopy(guide.slug, en);
        const name = focus?.title[en ? 1 : 0] ?? copy?.title ?? guide.title;
        const details = [guide.intro, guide.sections[0]?.paragraphs[0]].filter(Boolean).join(" ");
        const meta = focus?.summary[en ? 1 : 0] ?? copy?.description ?? seoDescription(guide.description, details);
        expect(name.length, name).toBeLessThanOrEqual(62);
        expect(meta.length, meta).toBeLessThanOrEqual(158);
        expect(meta, guide.slug).toMatch(/[.?!]$/);
      }
    }
    for (const edition of getEnglishGuides()) for (const ref of edition.sources ?? []) {
      expect(ref.label, edition.slug).not.toMatch(/dokumentac|pomocy|źródło|oficjaln|Ministerstwo|pytania|Kodeks|Ustawa|treści|zasady/iu);
    }
  });

  it("recommends a single working tool per article and preserves localised public paths", () => {
    const seen = new Set<string>();
    for (const { paths, labels, guides } of guideTools) {
      // World adds B-AI when it merges the chapter routes into the final sitemap.
      if (paths[0].startsWith("/b-ai/")) {
        expect(["/b-ai/", "/b-ai/#panel"]).toContain(paths[0]);
        expect(paths[1]).toBe("/en" + paths[0]);
      } else {
        checkPair(...paths);
      }
      for (const slug of guides) {
        expect(seen.has(slug), slug).toBe(false);
        seen.add(slug);
        expect(getEnglishGuide(slug), slug).toBeDefined();
        expect(isLowValueTechnicalGuide(getGuide(slug)!)).toBe(false);
        for (const i of [0, 1]) expect(practicalTool(slug, Boolean(i))).toEqual({ href: paths[i], label: labels[i] });
      }
    }
    expect(practicalTool("unknown", true)).toBeUndefined();
    expect(practicalTool("jak-zrobic-dashboard-sprzedazy", true)?.href).toBe("/en/b-ai/#panel");
  });

  it("keeps next steps relevant and only lists guides that exist in the chosen language", () => {
    for (const counts of [getGuideCounts(), englishCategoryCounts()]) {
      for (const { slug, count } of counts) {
        const topic = guideTopic(slug);
        if (!topic || !count) continue;
        const related = adjacentTopics(slug, counts);
        expect(related.length, slug).toBeGreaterThan(0);
        for (const next of related) {
          expect(next.count).toBeGreaterThan(0);
          expect(next.slug).not.toBe(slug);
          expect(topic.next).toContain(next.slug);
        }
      }
    }
    const available = (slug: string) => !!getEnglishGuide(slug);
    const list = getRelatedGuides("meta-reklama-aktywna-nie-wydaje-budzetu", 10, available);
    expect(list[0].slug).toBe("meta-ads-campaign-schedule-timezone");
    expect(list).toHaveLength(10);
    expect(list.every(g => available(g.slug))).toBe(true);
    expect(getRelatedGuides("jak-zrobic-dashboard-sprzedazy", 5, () => false)).toEqual([]);
  });
});
