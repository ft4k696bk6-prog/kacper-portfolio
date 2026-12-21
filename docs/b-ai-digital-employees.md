# Public B-AI paths · 21 December 2026

This release concerns bernecki.dev only. The private B-AI system is outside the release. The service and the interactive examples have separate URLs.

| Intent | Polish | English |
| --- | --- | --- |
| Decide which task to delegate | /cyfrowi-pracownicy | /en/services/digital-employees |
| Try an example, dashboard and quote form | /b-ai/ | /en/b-ai/ |
| Compare screenshots and video | /case-studies/b-ai | /en/case-studies/b-ai |
| Inspect the handoff and decision boundary | /engineering/b-ai/ | /en/engineering/b-ai/ |

The service page includes a time estimate that the visitor can check against their own numbers. The launch action transfers the example and numeric inputs to the same tab for up to one minute. It prepares an editable question. Only a separate send action submits the question. In the contact sheet the visitor can opt into copying the last question and edit it before submitting. The shared input limit is 500 characters, consistent with the guided-contact handler. No transcript is included in analytics.

Existing automation article URLs remain stable. Their navigation and bylines now describe concrete workflows. Engineering cases use the public dashboard and a simulated parcel enquiry with a human decision on refunds. The example is separate from the documented historical test.

## Release evidence

- Local production build 24d on top of 9f0ceb6, Next.js 15.5.18. Verified bilingual sales check, pSEO, type check, Vitest (486), World unit tests (139) and production build. Lint had 15 warnings and zero errors.
- Chromium captures under before24 and mx24d-chromium in the review workspace. PL and EN checked at 1440×900, 390×844, 320×640, 768×1024 and 844×390. All 90 reduced-motion observations passed. The corresponding 70 standard-motion observations also passed on build 24. Local reduced-motion median first paint of content was 236 ms, TTFB 19 ms, with a recorded layout shift of zero over the test interval. The set includes repeated views of different sections of the same documents. This is a local layout check, not a field performance measurement.
- Chromium and WebKit checked desktop and mobile launch, language change, editable question and project handoff. The example with 420 items falling from 9 to 3 minutes yields 42 hours. Automation and engineering links, contact sheet, language switches and the compact menu were checked. Automated axe checks on 16 views found no A or AA issues in the rules tested. This does not certify accessibility.
- Parsed the built sitemap, canonical and language links, schema and titles for the 32 affected public pages. The broader website review is separate.
- On 21 December two clearly labelled production tests (PL mobile B-AI, EN desktop guided contact) exercised capture, category, details, consent and bot checks. Both records were present in storage. All four expected initial and details notifications reached the recipient inbox. No real enquiry content, mailbox addresses, tokens or access IDs are included here. Subsequent browser checks stub or block sending.
- After deployment check both hosts, canonical URLs, language pairs, robots, sitemap and live handoff. Search engine submission is a discovery signal. Search Console is required to assess Google index coverage and queries.
