import { pair } from "./service-routes";

export const resourcePaths = {
  ownership: pair("/narzedzia/kalkulator-kosztow-oprogramowania", "/en/tools/software-cost-comparison"),
  google: pair("/narzedzia/kalkulator-budzetu-google-ads", "/en/tools/google-ads-budget-calculator"),
  mobile: pair("/narzedzia/test-mobilnosci-strony", "/en/tools/mobile-website-test"),
  isto: pair("/case-studies/isto-kebab", "/en/case-studies/isto-kebab"),
} as const;

export function resourcePath(name: keyof typeof resourcePaths, en: boolean) {
  return new URL(resourcePaths[name][en ? "en" : "pl-PL"]).pathname;
}
