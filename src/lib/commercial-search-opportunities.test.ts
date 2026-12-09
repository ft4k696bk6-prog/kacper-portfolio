import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import sitemap from "../app/sitemap";
import { commercialServiceDetails, commercialServiceSlugs } from "../content/commercial-services";
import { getLocalOffer } from "./local-offers";

const files = [
  "../../docs/seo-geo-opportunities-2026-12-10.md",
  "../../docs/google-autocomplete-2026-12-10.md",
] as const;
const rows = files.map(file => readFileSync(new URL(file, import.meta.url), "utf8")
  .split("\n").filter(line => /^\| \d+ \|/.test(line))
  .map(line => {
    const cells = line.split("|").map(cell => cell.trim());
    return { id: Number(cells[1]), term: cells[3], url: cells[5] };
  }));
describe("commercial search demand", () => {
  it("preserves 100 original hypotheses and 100 distinct observed suggestions", () => {
    expect(rows.map(group => group.length)).toEqual([100, 100]);
    const combined = rows.flat();
    expect(combined.map(row => row.id)).toEqual(Array.from({ length: 200 }, (_, i) => i + 1));
    expect(new Set(combined.map(row => row.term.normalize("NFC").toLocaleLowerCase("pl"))).size).toBe(200);
  });

  it("maps every search intent to a real canonical sitemap target", () => {
    const urls = sitemap().map(entry => new URL(entry.url).pathname.replace(/\/$/, "") || "/");
    const mapped = [...new Set(rows.flat().map(row => row.url))];
    expect(mapped.filter(url => !urls.includes(url))).toEqual([]);
    expect(mapped.filter(url => url.startsWith("/oferta/") && !commercialServiceSlugs.includes(url.slice(8)))).toEqual([]);
  });

  it("preserves existing service scopes and validates the new service content", () => {
    const staticScopes = ["mvp-dla-startupow", "aplikacje-saas", "automatyzacja-obslugi-klienta"];
    for (const slug of commercialServiceSlugs) {
      const service = commercialServiceDetails[slug];
      expect(Boolean(service.offer || getLocalOffer(slug) || staticScopes.includes(slug)), slug).toBe(true);
      expect(service.related?.filter(key => !commercialServiceSlugs.includes(key)) ?? [], slug).toEqual([]);
      const questions = service.faq?.map(item => item.q) ?? [];
      expect(new Set(questions).size, slug).toBe(questions.length);
    }
    for (const slug of ["program-do-ofertowania", "konfiguracja-pomiaru-konwersji"]) {
      expect(commercialServiceDetails[slug].offer?.scope.length).toBeGreaterThanOrEqual(5);
      expect(commercialServiceDetails[slug].faq?.length).toBeGreaterThanOrEqual(3);
    }
  });
});
