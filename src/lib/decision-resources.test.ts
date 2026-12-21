import { describe, expect, it } from "vitest";
import { exampleCampaign, searchBudget } from "./search-budget";
import { resourcePaths, resourcePath } from "../content/decision-resources";
import { toolListSchema } from "../components/ToolDirectory";
import sitemap from "../app/sitemap";

describe("Campaign estimate", () => {
  it("uses the spend for clicks and includes fees in CPL and CAC", () => {
    expect(searchBudget(exampleCampaign)).toEqual({
      clicks: 300, leads: 12, customers: 1.2, total: 1500, cpl: 125, cac: 1250, surplus: null, target: null,
    });
    expect(searchBudget({ ...exampleCampaign, management: 300, margin: 900 })).toMatchObject({
      clicks: 300, leads: 12, customers: 1.2, total: 1800, cpl: 150, cac: 1500, surplus: -720, target: 2,
    });
  });
  it("handles zero enquiries and zero sales without reporting free conversions", () => {
    expect(searchBudget({ ...exampleCampaign, conversion: 0 })).toMatchObject({ leads: 0, cpl: null, cac: null });
    expect(searchBudget({ ...exampleCampaign, close: 0, margin: 50 })).toMatchObject({ customers: 0, cpl: 125, cac: null, target: 30 });
    expect(searchBudget({ ...exampleCampaign, budget: 0, management: 5 })).toMatchObject({ clicks: 0, total: 5, cac: null });
  });
  it("computes whole break-even purchases without a floating-point extra purchase", () => {
    expect(searchBudget({ ...exampleCampaign, budget: .1, management: .2, margin: .1 })?.target).toBe(3);
    expect(searchBudget({ ...exampleCampaign, margin: 1499.99 })?.target).toBe(2);
  });
  it("rejects invalid numbers and out-of-range values", () => {
    for (const value of [{cpc:0},{close:101},{conversion:-1},{budget:Number.NaN},{margin:Infinity},{management:10_000_001}]) {
      expect(searchBudget({ ...exampleCampaign, ...value })).toBeNull();
    }
  });
});

describe("Bilingual resource discovery", () => {
  it("declares exactly one canonical entry with reciprocal alternatives in both languages", () => {
    const pages = sitemap();
    for (const languages of Object.values(resourcePaths)) {
      for (const url of Object.values(languages)) {
        const entries = pages.filter(item=>item.url===url);
        expect(entries).toHaveLength(1);
        expect(entries[0].alternates?.languages).toEqual(languages);
      }
    }
  });
  it("links all decision tools from each local directory without replacing the target-CPL tool", () => {
    for (const language of ["pl","en"] as const) {
      const entries = toolListSchema(language).itemListElement.map(item=>item.url);
      expect(new Set(entries).size).toBe(entries.length);
      for (const tool of ["mobile", "google", "ownership", "market"] as const) {
        expect(entries).toContain("https://bernecki.dev"+resourcePath(tool,language==="en"));
      }
      if (language === "en") expect(entries).toContain("https://bernecki.dev/en/tools/ad-budget-calculator");
    }
  });
});
