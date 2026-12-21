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
