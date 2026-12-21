# Finding and comparing services on bernecki.dev

This release follows [the digital employee update](b-ai-digital-employees.md). It covers the public website. Private client products, credentials and analytics reports are outside the repository.

## Where to start

- [Oprogramowanie na zamówienie](https://bernecki.dev/software-house) and [Custom software development in Poland](https://bernecki.dev/en/software-development-poland) ask about the task and existing software. The eight paths cover new builds, improvements and integrations. Prices are indicative. Clients can check ownership, acceptance and maintenance before requesting a quote.
- [Usługi](https://bernecki.dev/uslugi) and [Services](https://bernecki.dev/en/services) link to commercial offers with price factors, examples, acceptance criteria, project evidence and a short list of questions to copy. The wardrobe estimate is an illustrative, local calculation. No external quote, order or sale is created.
- [Brief strony](https://bernecki.dev/materialy/brief-strony), [brief CRM](https://bernecki.dev/materialy/brief-crm), [website brief](https://bernecki.dev/en/resources/website-brief) and [CRM brief](https://bernecki.dev/en/resources/crm-brief) include an A4 print view and an editable Word document. If an acceptance question changes, update the matching document under public/briefs and inspect the printed copy.
- Sixteen pairs of buyer guides lead to the relevant service, project evidence, pricing and contact. Review the [original hypotheses](seo-geo-opportunities-2026-12-10.md) and [observed suggestions](google-autocomplete-2026-12-10.md) separately. Neither list measures query volume or rank.

## Publishing and measurement

The production renderer resolves the same Vite page entry for the HTML and the client. Include CSS from the matching route and its shared chunks at the first response. Recheck direct page loads with scripting disabled when changing the route registry. Keep redirect aliases and intentionally excluded combinations out of the sitemap.

Only send measurement events after consent. Copying questions and clicking a download are separate from an enquiry. The guided form emits generate_lead after the backend confirms capture. Its service_id is drawn from a fixed set. Free-form notes, contact information and the contents of the configurator have no place in analytics. A qualified lead or signed contract needs its own business confirmation.

For each release use [the publishing checklist](RELEASE-CHECKLIST.md). Inspect the live HTML, status, sitemap, robots, reciprocal language annotations, assets, forms and geographic search performance separately. A crawlable URL or an accepted IndexNow request cannot establish inclusion in a search index. Check Google's own coverage and query reports when access is available.

## Release verification on 21 December 2026

Compared production builds from the base revision faf865e and this change. Local Playwright captures use Chromium at 1440 × 900, 390 × 844, 320 × 640, 768 × 1024 and 844 × 390. Additional WebKit samples cover portrait and landscape. Review normal and reduced motion, fixed navigation, responsive services, project art, menus, language switches, form context, keyboard access and consent. Private contact and performance data stay out of public release notes.

- The local production build contained 368 sitemap URLs, up from 301. There were 166 matching English and Polish pairs. All 368 HTML responses had a single H1, unique title and description in the sitemap, self-canonical URL, valid JSON-LD and matching alternate annotations. All 36 distinct local social image URLs returned images. The crawl included the intentionally unlisted legacy routes.
- 493 Vitest cases, 139 World unit tests, the bilingual check, type check, production build and publication quality checks passed. Lint reported 15 existing warnings. The World browser suite exercised direct HTML, navigation, history, form selection and analytics with test transport. Real form delivery was verified separately during the preceding B-AI change.
- In the local final matrix of 92 pages at two sizes, median first contentful paint was 462 ms at 390 px and 580 ms at 1440 px. Median cumulative observed layout movement before the first capture was 0 and 0.0006 respectively. These are local samples during parallel testing, with no network throttling. They do not measure real-user Core Web Vitals. Identified off-screen artwork and adjacent slides were checked within their clipping containers.
- Twenty-two desktop and mobile captures with JavaScript disabled confirmed direct-load styling after adding CSS dependencies. The regular site and the B-AI analytics tests cover both consent states. Reproduce with the production server and the scripts in world/tests, including seo-pages.mjs, portfolio-analytics.mjs, bai-analytics.mjs, perspective-content.mjs and restoration.mjs.

## Search budget, mobile testing and the Isto Kebab case study

The next release on top of f699f33c adds reciprocal annotations to three existing Polish pages and their new English counterparts. It brings the local sitemap to 371 URLs including 169 English and Polish pairs.

- [Google Ads calculator](https://bernecki.dev/en/tools/google-ads-budget-calculator) works forward from spend and CPC. [Ad budget calculator](https://bernecki.dev/en/tools/ad-budget-calculator) works backwards from the enquiry target. Service fees enter the cost per lead and sale. The example uses explicit assumptions. Changing the currency changes the unit only.
- [Mobile website test](https://bernecki.dev/en/tools/mobile-website-test) separates the eight manual checks from the existing HTML report. Copying results requires an explicit action. Closing or reloading the document clears the checklist.
- The [Isto Kebab project](https://bernecki.dev/en/case-studies/isto-kebab) documents the menu, basket and meal choices. Six screen captures come from the public restaurant site on 21 December 2026 at 1440 × 900 and 390 × 844, with 2× density for the phone. No order was placed.

The local production build passed the bilingual gate, type checking, 499 Vitest cases, publication checks and lint with the 15 existing warnings. The visual pass covered 16 paths at five viewport sizes in Chromium. The normal motion sample across the same 16 paths had a local median first contentful paint of 500 ms at both 390 px and 1440 px. Keyboard controls, invalid input, switching languages and device previews, copying text and navigation into both contact forms were exercised separately. The navigation checks stopped before submitting contact information.

## Regional business examples

The existing 18 Polish city URLs now answer separate operational questions. Both [Usługi](https://bernecki.dev/uslugi#przyklady) and [Services](https://bernecki.dev/en/services#examples) group examples by task. Each Polish page links to a complete English edition under /en/services/poland/. Remote delivery is explicit. Calculator inputs are hypothetical and represent neither local statistics nor results achieved for clients. Linked work is separate portfolio evidence. The individual city and service permutations stay outside the sitemap.

- [Warsaw callback queue](https://bernecki.dev/en/services/poland/warszawa) counts completed calls inside the response window. [Gdańsk departures](https://bernecki.dev/uslugi/gdansk) checks a whole group against each departure. [Opole catalogue review](https://bernecki.dev/uslugi/opole) prevents more approved records than translations.
- Inputs are evaluated in the browser. The copy button includes the inputs, result and assumptions, with a manual fallback. The quote path passes only a supported service or process. A click does not submit a request. No calculator values go into links or analytics.
- The previous Polish examples shared an average 96.2% of their distinct words across 153 page pairs. The revised Polish pages average 23.0%, the English pages 28.3%. These figures use intersection divided by union for lowercase words in the main content, excluding scripts, styles and navigation. This is an editorial check. It cannot establish ranking or causality.
- The production build and bilingual, type, content and lint checks passed with the existing 15 lint warnings. 520 tests passed including 21 checks for model outputs, parsing, boundaries and language coverage. All 389 sitemap entries passed the local HTTP, canonical and language checks. Each has a distinct title and description. The 37 distinct social previews returned images.
- Initial Chromium tests at 1440 × 900 and 390 × 844 covered the 36 examples and two directories. Across 76 reduced-motion views, median local response time to first byte was 48 ms and first contentful paint was 590 ms. Median measured layout shift was 0.001. These are local observations under concurrent test load. Page speed for real visitors requires separate field data.
- The six representative pages at two sizes had no automated axe findings under the selected WCAG A and AA rules. Chromium and WebKit checks exercised the category links, both language switches, editable values, invalid entries, copy and reset, and two service selections in the actual contact dialog. The test stopped before submission. The earlier labelled B-AI and general contact checks covered submission, database and inbox delivery.

## Software cost comparison

[Porównaj trzy oferty](https://bernecki.dev/narzedzia/kalkulator-kosztow-oprogramowania) and [Compare three software quotes](https://bernecki.dev/en/tools/software-cost-comparison) complement the software decision guide, CRM brief and current price list. The total is setup plus exit and the selected number of months multiplied by fixed fees, per-seat charges and support. Constant headcount and prices are explicit assumptions. End-of-contract fees, discounts and benefits should be checked separately. No third-party quotes are requested, stored or submitted.

The worksheet exporter runs in the browser only on demand. It uses numeric inputs and a fixed currency list. There are no macros or external formula links. Regenerate the two public sample workbooks with `node scripts/ownership-examples.mjs` after changing inputs, calculations or labels. Tests compare decompressed XML with the current generator.

- The production build, type, bilingual, publication and test gates passed, including 526 tests. Lint reported the 15 pre-existing warnings. The local sitemap returned 391 distinct canonical pages and 37 distinct images.
- The 16 affected pages passed 80 viewport checks. In the 32 reduced-motion Chromium observations under concurrent load, median TTFB was 91.5 ms, FCP 1074 ms, and measured layout shift 0.0002. These are local timings. The two calculator pages passed the selected axe checks at desktop and mobile sizes.
- Chromium at five viewport sizes and WebKit at two completed both language journeys. The audit included clicking through the cost curve, keyboard movement, changing intervals, invalid amounts, a three-way tie at zero, workbook download, service selection, catalogue search, and the language link. The contact dialog was closed before submission.
- All 14 downloaded workbooks had two worksheets and 249 formulas. In LibreOffice both language samples recalculated to 69,100 / 57,500 / 60,560 PLN for the 36-month illustration. Two personalised downloads returned 8,650.52 / 27,500 / 43,520 EUR for 12 months and two users with a changed setup amount. Those are illustrative inputs, independent of the actual price list.

## Guide discovery, enquiry routes and original examples

The selection now includes 32 pairs of buying guides. Sixteen newly selected Polish articles have full English editions with 61 matching sections. The release check compares those editions with the export of the actual public text. It also checks the previous 31 bilingual sales articles. The checks cover matching content revisions, not independent editorial certification. The 127 revised, previously translated English guides retain their machine-assisted status.

- Read the [sales dashboard walkthrough](https://bernecki.dev/en/guides/jak-zrobic-dashboard-sprzedazy) and open the chart area of the live B-AI demo. The [online store guide](https://bernecki.dev/poradniki/sklep-internetowy-od-czego-zaczac) points to the ordering interface built for Isto Kebab. Eighty guide pairs now include one of 26 relevant tools, templates or demonstrations.
- The translated service map covers all twelve source destinations. Examples include the distinction between customer acquisition, marketing and business consulting. Quote links carry a known service choice. A guide click does not count as a submitted enquiry.
- The Google FAQ guide reflects the [withdrawal of FAQ rich results](https://developers.google.com/search/updates#removing-faq-rich-result). Revisions to the Meta guides distinguish a purchase, two reports of the same event, event matching and ad attribution.
- Keep low-value technical troubleshooting pages out of the sitemap. A related reading link is independent of the decision to list a guide in the sitemap. Each guide pair selected for the public map needs two accessible canonical URLs, language navigation, a relevant service and a working conversion route.

### Local production build checks on 21 December 2026

Compared with main at 30333c26. Captures used Chromium and WebKit with optional cookies declined. The source change followed the existing 391-address sitemap. The new build had 423 addresses including 204 reciprocal Polish and English pairs and seven Ukrainian pages. All 423 returned HTTP 200 on the local server with self-canonicals, one H1, metadata and structured data. The 37 distinct social previews returned image responses. Four screenshots timed out under concurrent browser load. A separate pass captured and checked the affected views.

The 531 site tests and 139 World unit tests passed. The release check, type check, lint, guide checks and build passed with 15 existing warnings. Chromium and WebKit each passed 120 navigation checks at 390 × 844 and 1440 × 900. Forty captures of live pages preceded publication. Forty-two additional new views covered 320 × 640, 768 × 1024 and 844 × 390. In the 12-view Chromium motion sample, median first contentful paint measured 452 ms on mobile and 470 ms on desktop. Median observed layout shift was 0 and 0.0013 respectively. These are local observations from a small sample. Field performance requires separate measurement.

The guide-only sample covered 1,128 rendered desktop and phone views, including 980 views outside the sitemap that were eligible for crawling. No page in this sample lacked internal links in the built HTML. This does not establish index coverage.
