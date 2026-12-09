import { describe, expect, it } from "vitest";
import sitemap from "../app/sitemap";
import { automationAlternates, automationRoutes, findAutomationKind, portfolioOrigin, salesAutomationRoutes } from "../content/automation-routes";
import { automationContent } from "../content/automation-growth";
import type { AutomationKind } from "../content/automation-routes";

describe("automation landing pages", () => {
  it("announces both canonical URLs once and with reciprocal translations", () => {
    const entries = sitemap();
    expect(entries.some(({ url }) => url === portfolioOrigin + "/realizacje")).toBe(false);
    for (const kind of Object.keys(automationRoutes) as AutomationKind[]) {
      const pair = automationRoutes[kind];
      for (const route of Object.values(pair)) {
        const matches = entries.filter(({ url }) => url === portfolioOrigin + route);
        expect(matches).toHaveLength(1);
        expect(matches[0].alternates?.languages).toEqual(automationAlternates(kind));
      }
      expect(automationContent[kind].pl.sections.length).toBe(automationContent[kind].en.sections.length);
      expect(automationContent[kind].pl.faq.length).toBe(automationContent[kind].en.faq.length);
    }
    expect(automationRoutes.ai.en).not.toBe(salesAutomationRoutes.en);
  });

  it("only attributes leads to known public workflows", () => {
    expect(findAutomationKind("social")).toBe("social");
    expect(findAutomationKind("not-a-workflow")).toBeUndefined();
    expect(findAutomationKind("toString")).toBeUndefined();
    expect(findAutomationKind(["case", "social"])).toBeUndefined();
  });
});
