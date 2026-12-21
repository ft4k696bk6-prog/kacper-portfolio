import { localizedToolPath } from "../lib/toolbox-en";
import { resourcePath } from "./decision-resources";
import { briefPaths } from "./specialist-routes";

// Each recommendation lets readers try the next step from this article.
// Use the existing catalogue for route translations and the actual tool name for every link.
type Pair = readonly [pl: string, en: string];
type Tool = { paths: Pair; labels: Pair; guides: readonly string[] };
const catalog = (name: string): Pair => [localizedToolPath(name, "pl"), localizedToolPath(name, "en")];
const decision = (name: "ownership" | "google" | "mobile" | "market"): Pair => [resourcePath(name, false), resourcePath(name, true)];

export const guideTools: readonly Tool[] = [
  {
    paths: ["/b-ai/#panel", "/en/b-ai/#panel"],
    labels: ["Wypróbuj panel sprzedaży B-AI", "Try the B-AI sales dashboard"],
    guides: ["jak-zrobic-dashboard-sprzedazy", "jak-zrobic-automatyczne-przypomnienia-w-crm"],
  },
  {
    paths: ["/b-ai/", "/en/b-ai/"],
    labels: ["Opisz swoje zadanie w B-AI", "Try your own task in B-AI"],
    guides: ["asystent-ai-z-dokumentow-firmowych", "wirtualna-recepcjonistka-ai-czy-warto", "ile-kosztuje-chatbot-ai-dla-firm"],
  },
  {
    paths: decision("ownership"),
    labels: ["Porównaj koszty trzech ofert", "Compare the full cost of three quotes"],
    guides: ["jaki-crm-wybrac-dla-malej-firmy", "ile-kosztuje-crm-na-zamowienie", "jak-wybrac-wykonawce-crm", "ile-kosztuje-opieka-techniczna-nad-strona"],
  },
  {
    paths: briefPaths.crm,
    labels: ["Pobierz brief do wyceny CRM", "Download a CRM project brief"],
    guides: ["crm-dla-firmy-montazowej-ekip-serwisowych", "jak-polaczyc-formularz-strony-z-crm", "jak-przyspieszyc-przygotowanie-ofert"],
  },
  {
    paths: briefPaths.website,
    labels: ["Pobierz brief strony lub sklepu", "Download a website project brief"],
    guides: ["ile-kosztuje-strona-internetowa", "landing-page-czy-strona-firmowa-do-reklam", "strona-internetowa-czy-facebook-fanpage-dla-firmy", "sklep-internetowy-od-czego-zaczac"],
  },
  {
    paths: catalog("kalkulator-oszczednosci-automatyzacji"),
    labels: ["Oblicz wartość odzyskanego czasu", "Estimate the value of time saved"],
    guides: ["ai-odczyt-zamowien-i-faktur", "ile-kosztuje-automatyzacja-obslugi-klienta", "automatyzacja-procesow-w-firmie-od-czego-zaczac"],
  },
  {
    paths: catalog("kalkulator-roi-crm"),
    labels: ["Oszacuj zwrot z wdrożenia CRM", "Estimate the return on a CRM investment"],
    guides: ["crm-zamiast-excela-dla-firmy", "crm-dla-handlowcow-jak-wdrozyc", "crm-dla-branzy-uslugowej-co-powinien-miec"],
  },
  {
    paths: catalog("kalkulator-strat-z-leadow"),
    labels: ["Oszacuj koszt utraconych zapytań", "Estimate the cost of missed leads"],
    guides: ["tani-lead-meta-nie-odbiera-telefonu", "meta-leady-tanie-ale-nie-jakosciowe", "meta-leadform-quality-vs-volume", "meta-lead-ads-formularz-jest-crm-pusty"],
  },
  {
    paths: decision("google"),
    labels: ["Przelicz budżet Google Ads", "Plan a Google Ads budget"],
    guides: ["budzet-google-ads-dla-firmy", "google-ads-czy-pozycjonowanie-strony-seo", "reklama-firmy-budowlanej-facebook-czy-google"],
  },
  {
    paths: catalog("kalkulator-cpl"),
    labels: ["Policz koszt jednego zgłoszenia", "Calculate cost per lead"],
    guides: ["ile-kosztuje-lead-z-facebook-ads", "facebook-ads-jak-obliczyc-sredni-cpl-kampanii", "reklamy-oze-magazyny-energii", "reklamy-oze-facebook-google-jak-zdobyc-leady"],
  },
  {
    paths: catalog("kalkulator-cac"),
    labels: ["Oblicz koszt zdobycia klienta", "Calculate customer acquisition cost"],
    guides: ["ile-kosztuje-pozyskanie-klienta-z-reklamy", "jak-zdobyc-klientow-dla-firmy-uslugowej", "jak-wybrac-agencje-marketingowa"],
  },
  {
    paths: catalog("kalkulator-budzetu-reklam"),
    labels: ["Zaplanuj wydatki na reklamy", "Estimate your advertising budget"],
    guides: ["ile-kosztuje-prowadzenie-reklam-facebook-google", "ile-wydac-na-facebook-instagram-ads"],
  },
  {
    paths: decision("market"),
    labels: ["Sprawdź wielkość firm w regionie", "Explore Polish businesses by size"],
    guides: ["linkedin-ads-kiedy-maja-sens-dla-b2b"],
  },
  {
    paths: catalog("generator-utm"),
    labels: ["Utwórz link kampanii z UTM", "Build a campaign URL with UTM tags"],
    guides: ["meta-ads-utm-nie-zapisuje-sie-crm", "jak-zwiekszyc-zasieg-postow-firmowych", "facebook-vs-instagram-reklamy-firmy"],
  },
  {
    paths: catalog("analiza-wynikow-meta-ads-csv"),
    labels: ["Porównaj wyniki z pliku Meta Ads", "Compare results from a Meta Ads CSV"],
    guides: ["meta-ads-jak-poprawic-jakosc-leadow", "reklama-lokalnej-firmy-strona-i-social-media"],
  },
  {
    paths: catalog("diagnostyka-meta-ads"),
    labels: ["Sprawdź ustawienia reklamy Meta", "Troubleshoot a Meta ad"],
    guides: ["meta-reklama-aktywna-nie-wydaje-budzetu", "meta-ads-reklama-aktywna-zero-wyswietlen", "meta-ads-campaign-schedule-timezone", "meta-ads-reklama-odrzucona-co-robic"],
  },
  {
    paths: catalog("tester-meta-pixel"),
    labels: ["Sprawdź obecność Meta Pixel na stronie", "Check your page for Meta Pixel"],
    guides: ["meta-pixel-capi-brak-zdarzen", "meta-pixel-pageview-duplicate", "pixel-dwukrotne-zliczanie-potwierdzenie", "meta-duplikaty-pixel-conversions-api"],
  },
  {
    paths: catalog("tester-kontrastu-kolorow"),
    labels: ["Sprawdź kontrast tekstu i tła", "Check text and background contrast"],
    guides: ["audyt-wcag-strony-jak-zaczac", "mobile-menu-biale-tlo-zmiana-stylu"],
  },
  {
    paths: decision("mobile"),
    labels: ["Przetestuj swoją stronę na telefonie", "Test your website’s mobile layout"],
    guides: ["seo-mobile-viewport-clipped-text", "mobile-horizontal-scroll-css", "mobile-viewport-przeskakuje-przewijanie", "mobile-tekst-nachodzi-na-twarz-zdjecie", "strona-mobile-uciete-zdjecia-object-fit"],
  },
  {
    paths: catalog("czy-ai-widzi-strone"),
    labels: ["Sprawdź dostęp do publicznej strony", "Check crawler access to a public page"],
    guides: ["pozycjonowanie-w-ai-jak-zaczac", "seo-chatgpt-ai-overviews-cytowanie-strony"],
  },
  {
    paths: catalog("generator-llms-txt"),
    labels: ["Przygotuj własny plik llms.txt", "Prepare your own llms.txt file"],
    guides: ["seo-llms-txt-czy-ai-cytuje"],
  },
  {
    paths: catalog("walidator-sitemap-xml"),
    labels: ["Sprawdź mapę witryny", "Validate your sitemap"],
    guides: ["seo-sitemap-over-50000", "seo-sitemap-index-child-404", "seo-sitemap-xml-invalid-namespace", "google-sitemap-zgloszona-a-strony-brak", "seo-search-console-property-url-prefix"],
  },
  {
    paths: catalog("walidator-robots-txt"),
    labels: ["Sprawdź reguły w robots.txt", "Check your robots.txt rules"],
    guides: ["seo-robots-disallow-sitemap-confusion", "seo-robots-txt-503-temporary"],
  },
  {
    paths: catalog("tester-open-graph"),
    labels: ["Sprawdź podgląd udostępnianej strony", "Check your link preview"],
    guides: ["seo-open-graph-old-image-cache", "og-image-link-pokazuje-stary-obraz"],
  },
  {
    paths: catalog("tester-przekierowan-301-302"),
    labels: ["Prześledź przekierowania adresu", "Trace the redirects for a URL"],
    guides: ["seo-redirect-chain-too-long", "seo-canonical-http-instead-of-https", "seo-404-internal-links-broken"],
  },
  {
    paths: catalog("walidator-schema-org"),
    labels: ["Sprawdź dane strukturalne strony", "Check the page’s structured data"],
    guides: ["seo-article-schema-jsonld", "seo-google-jsonld-parse-error", "seo-breadcrumb-jsonld-wrong-positions", "seo-product-schema-wrong-price"],
  },
  {
    paths: catalog("analizator-meta-tagow"),
    labels: ["Sprawdź metadane strony", "Review your page metadata"],
    guides: ["seo-google-title-rewritten", "seo-noindex-canonical-conflicting", "seo-google-pagination-canonical"],
  },
];

const byGuide = new Map(guideTools.flatMap(tool => tool.guides.map(slug => [slug, tool] as const)));

export function practicalTool(slug: string, en: boolean) {
  const match = byGuide.get(slug);
  const index = en ? 1 : 0;
  if (match) return { href: match.paths[index], label: match.labels[index] };
}
