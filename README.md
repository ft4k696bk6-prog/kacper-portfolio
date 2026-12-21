# Kacper Bernecki · Software, websites and automation

I work directly with companies to turn an enquiry into a quote, a booking or an order. This repository powers my [portfolio](https://bernecki.dev/en/) and the interactive project walkthroughs. The [software development guide](https://bernecki.dev/en/software-development-poland) compares three ways to solve the same business problem with an existing product, an integration or a custom application.

## Plan a project

| Project | Start with | What to check |
| --- | --- | --- |
| Company website | [Website development](https://bernecki.dev/en/services/websites) | Which customer action matters and who receives the enquiry? |
| Sales software | [CRM implementation](https://bernecki.dev/en/services/crm-implementation) | Which records need to move, who can see them and how will duplicates be handled? |
| Automation | [Digital employees](https://bernecki.dev/en/services/digital-employees) | Which requests can follow a rule and which need a human decision? |
| Advertising | [Campaigns and conversion tracking](https://bernecki.dev/en/services/marketing) | Can you follow an enquiry through to a paid order? |

Use the [website brief](https://bernecki.dev/en/resources/website-brief) or [CRM brief](https://bernecki.dev/en/resources/crm-brief) to compare quotes on the same scope. Both include a printable checklist and an editable Word document. You can use them without signing up.
After agreeing scope, use the [software cost comparison](https://bernecki.dev/en/tools/software-cost-comparison) to check when a subscription, an extension or a custom build would cost less. You can export the figures and formulas to Excel without sharing the quotes.

### Materiały po polsku

[Wybór rozwiązania dla firmy](https://bernecki.dev/software-house) prowadzi od pierwszego problemu do zakresu prac i warunków odbioru. Do rozmowy z wykonawcą możesz pobrać [brief strony](https://bernecki.dev/materialy/brief-strony) albo [brief CRM](https://bernecki.dev/materialy/brief-crm) i ustalić, co ma działać w pierwszej wersji.
Po ustaleniu zakresu wpisz trzy oferty do [kalkulatora kosztów oprogramowania](https://bernecki.dev/narzedzia/kalkulator-kosztow-oprogramowania). Sprawdzisz, w którym miesiącu rozbudowa zaczyna się opłacać i pobierzesz własne porównanie do Excela.

## Selected projects

- [B-AI](https://bernecki.dev/en/case-studies/b-ai) shows how the public chat and the operations dashboard work together on sample data. The private implementation lives separately.
- [B-CRM](https://demo-crm.bernecki.dev/login) demonstrates sales records, roles, tasks and follow-ups.
- [Motomizer](https://motomizer.pl) presents product variants and galleries on mobile and desktop.
- [StarCars Import](https://www.star-cars.us) lets a buyer estimate import costs before sending an enquiry.
- [Re-Energy System](https://re-energysystem.pl) connects advertising with sales operations. The [campaign analysis](https://bernecki.dev/en/case-studies/re-energy-meta-ads) explains how cost per enquiry was calculated for 17 lead campaigns.
- [BeatMarket](https://beatmarket.bernecki.dev) is a marketplace for music discovery and licensing in active development.

Browse the [project archive](https://bernecki.dev/en/case-studies) or the [public source index](https://bernecki.dev/llms.txt).

## Features

- B-CRM-first project presentation.
- Technical reviewer section for companies and recruiters.
- Bilingual case studies for all portfolio projects.
- Technology section focused on project stack and usage.
- Direct email/phone reveal without rendering contact details in the initial HTML.
- Turnstile fallback, honeypot and rate-limit protection for contact reveal.
- Custom booking calendar that talks to Cal.com through server routes.
- Conversational AI assistant with text input, optional speech input, retry/error states and portfolio-focused fallback replies.
- Fixed bottom-right AI assistant with a quiet opt-in UI, without 3D model loading.
- Optional Google Tag Manager integration via environment variable.
- SEO, OpenGraph, Twitter card, sitemap and robots metadata.

## Tech stack

- Next.js App Router and pre-rendered React pages built with Vite
- React
- TypeScript
- Tailwind CSS
- Framer Motion
- Cloudflare Turnstile
- Cal.com API
- NVIDIA NIM API
- Vercel
- Vitest

## Project structure

- `src/app/` -- App Router pages, metadata, API routes, sitemap and robots.
- `src/components/` -- portfolio sections, UI and GTM/contact components.
- `src/i18n/` -- Polish and English content.
- `src/contexts/` -- language context.
- `public/images/` -- profile visuals and static assets.
- `docs/` -- roadmap, changelog, issue backlog and screenshots folder.

## Getting started

```bash
git clone https://github.com/ft4k696bk6-prog/kacper-portfolio.git
cd kacper-portfolio
npm install
npm run dev
```

Quality checks:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## Environment variables

Create `.env.local` from `.env.example`.

```bash
NEXT_PUBLIC_SITE_URL=
CONTACT_TO_EMAIL=
CONTACT_REVEAL_EMAIL=
CONTACT_REVEAL_PHONE=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
NEXT_PUBLIC_GTM_ID=
NEXT_PUBLIC_GA_MEASUREMENT_ID=
NVIDIA_API_KEY=
NVIDIA_API_BASE_URL=https://integrate.api.nvidia.com/v1
NVIDIA_MODEL=meta/llama-3.1-70b-instruct
CAL_API_KEY=
CAL_EVENT_TYPE_ID=
CAL_USERNAME=
CAL_EVENT_TYPE_SLUG=
NEXT_PUBLIC_CALENDAR_TIMEZONE=Europe/Warsaw
```

`NEXT_PUBLIC_GTM_ID` and `NEXT_PUBLIC_GA_MEASUREMENT_ID` are optional. The AI consultant uses NVIDIA/NIM through a server route, so `NVIDIA_API_KEY` must stay server-only and must never be committed or exposed with a `NEXT_PUBLIC_` prefix. If `NVIDIA_API_KEY` is not set, the assistant still returns local portfolio-focused fallback answers instead of failing. The booking calendar uses Cal.com API through server routes, so `CAL_API_KEY` must also stay server-only. Prefer `CAL_EVENT_TYPE_ID`; use `CAL_USERNAME` + `CAL_EVENT_TYPE_SLUG` only as a fallback. Direct contact details use server-only `CONTACT_REVEAL_EMAIL` and `CONTACT_REVEAL_PHONE`; email falls back to `CONTACT_TO_EMAIL` when `CONTACT_REVEAL_EMAIL` is not set.

## Security notes

The contact reveal flow avoids rendering direct email and phone details in the initial page HTML. Bot protection uses a honeypot, simple rate limiting and Cloudflare Turnstile verification when configured. Booking and AI consultant requests are sent through server routes so Cal.com and NVIDIA API keys are not exposed in the browser. `robots.txt` is configured for indexing; it is not treated as a scraping prevention mechanism.

## What I learned

- Positioning a portfolio around evidence and technical specificity.
- Building contact reveal and booking flows through server routes.
- Keeping public contact details out of rendered markup.
- Structuring project cards and case studies around problem, real features, stack and status.
- Managing SEO and OpenGraph metadata in Next.js.

## Roadmap

- Add real screenshots for the remaining projects.
- Add browser smoke tests for portfolio navigation, booking and contact reveal states.
- Add a richer B-CRM architecture diagram.
- Add analytics events through GTM after the container ID is configured.
- Add GTM events for booking day/time selection after the container ID is configured.
- Review Core Web Vitals after deployment.

## Contact

For a project quote or a call, use the [contact form](https://bernecki.dev/en/contact).

- GitHub: https://github.com/ft4k696bk6-prog
- LinkedIn: https://www.linkedin.com/in/kacper-bernecki/

## Status

Active development.

## License

MIT.
