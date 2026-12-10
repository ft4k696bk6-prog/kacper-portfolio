import { describe, expect, it } from "vitest";
import { decodedGlyph, HERO_SCRAMBLE_MS } from "./hero-scramble";

describe("hero scramble", () => {
  it("settles within the short opening budget", () => {
    expect(HERO_SCRAMBLE_MS).toBe(850);
    const title = "Strony, CRM i reklamy dla Twojej firmy.";
    expect(Array.from(title).map((char, index) => decodedGlyph(char, index, title.length, 1, 25)).join("")).toBe(title);
  });
  it("preserves punctuation and spacing", () => {
    for (const char of [" ", ".", ",", "/", "–"]) expect(decodedGlyph(char, 0, 5, 0, 3)).toBe(char);
  });
  it("decodes from left to right and retains accented Polish letters when settled", () => {
    expect(decodedGlyph("Ł", 0, 10, .2, 1)).toBe("Ł");
    expect(decodedGlyph("ą", 9, 10, .2, 1)).not.toBe("ą");
    expect(decodedGlyph("ą", 9, 10, 1, 1)).toBe("ą");
  });
});
