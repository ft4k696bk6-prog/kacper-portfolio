import { describe, expect, it } from "vitest";
import { findGrowthOffer, growthOfferPath, growthOffers } from "./business-growth-offers";

import { growthLanguageRoutes } from "./business-growth-routes";

describe("business growth offers", () => {
  it("uses a single distinct page per intent and language", () => {
    const paths = growthOffers.flatMap(offer => [growthOfferPath(offer, "pl"), growthOfferPath(offer, "en")]);
    expect(paths).toHaveLength(6);
    expect(new Set(paths).size).toBe(6);
    for (const offer of growthOffers) {
      expect(growthLanguageRoutes[growthOfferPath(offer, "pl")]).toBe(growthOfferPath(offer, "en"));
      expect(findGrowthOffer(offer.pl.slug, "pl")).toBe(offer);
      expect(findGrowthOffer(offer.en.slug, "en")).toBe(offer);
      expect(findGrowthOffer(offer.pl.slug, "en")).toBeUndefined();
      expect(offer.pl.proof.href.startsWith("/en/")).toBe(false);
      expect(offer.en.proof.href.startsWith("/en/")).toBe(true);
    }
  });
  it("does not present advisory as angel investment", () => {
    const offer = growthOffers.find(offer => offer.id === "advisory");
    expect(offer?.pl.faq[0].a).toContain("Nie oferuję finansowania");
    expect(offer?.en.faq[0].a).toContain("I do not provide financing");
  });
});
