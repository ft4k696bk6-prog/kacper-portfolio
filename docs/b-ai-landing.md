# B-AI for business

The public product pages live at [/b-ai/](https://bernecki.dev/b-ai/) and [/en/b-ai/](https://bernecki.dev/en/b-ai/). The playable chapter stays at [/orchestrator/](https://bernecki.dev/orchestrator/). Engineering case studies retain their existing URLs. These pages have no access to the private B-AI product.

## What the visitor can do

- Type a business question in either language, continue an earlier thread or try one of the illustrated examples. The contact links preselect B-AI in the existing quote form. Chat text is never attached to an enquiry.
- Rotate the mark, use its keyboard controls, select one of 52 shapes, or pause animation. The marks react to text in the browser as it is typed. Only the greeting rotates languages. The language switch links to the equivalent page.
- Edit one to eight sample charts, apply a preset, move or remove charts and undo changes. Try “Pokaż wiadomości jako niebieskie słupki za ostatnie 7 dni.” or “Show messages as blue bars for the last 7 days.” The daily values come from the same synthetic series used for the totals and chat summaries.

## Architecture and limits

The server renders the landing and its metadata during the World build. The page hydrates using its own entry in `world/src/bai`. Keep shared logic in `src/lib/bai`. The build copies shared code into the World workspace. Edit the sources only. The artwork uses Three.js math and a canvas renderer with a static fallback. Chart credits and licensing live in `world/licenses/evilcharts.txt`.

The browser stores the sample dashboard and up to 24 local threads with 60 messages each. The selected thread and last 15 undo steps belong to the current tab. Reloading restores undo only if the dashboard still matches. After editing a single chart, “A teraz na zielono” or “Move it to the top” can refer to that chart in the same conversation. The visitor can rename or delete conversations. There is no account or cross-device sync.

Simple chart commands, in-scope sample counts, greetings and common out-of-scope requests are handled locally. The server independently checks requests. For conversational replies, `POST /api/b-ai` uses the existing server-side `OPENROUTER_API_KEY`. It accepts a message of up to 900 characters, at most six prior turns and sample dashboard settings. Conversation text is limited to 3,600 characters and the request to 18,000 bytes. Do not send customer records or secrets.

The route allows a maximum of 720 completion tokens. It uses a provider price ceiling, an 18-second upstream timeout and best-effort counters per function instance (12 provider calls per IP over 10 minutes and 200 calls per UTC day). Enforce a separate shared spend ceiling at the provider if a strict account-wide limit is needed. The service falls back to visibly labelled examples when no key is available or an answer fails validation. It has no tools to run code, use accounts, send messages or perform physical actions. Only validated edits can change the sample view, and only on a turn that requests changes.

## Release checks

Run the project release gates in `AGENTS.md` and `docs/RELEASE-CHECKLIST.md`. After the production build, run these additional tests from the repository root.

```sh
(cd world && node --test tests/*.test.mjs)
(cd world && node tests/bai-ui.mjs)
(cd world && WEBKIT=1 node tests/bai-ui.mjs)
(cd world && NOGL=1 STILL=1 node tests/integrated.mjs)
```

The browser suite uses the built pages and simulated model replies by default. It takes an optional `BASE_URL`, `CHROME`, `WK_PATH` or `SHOTS` directory. When the mark or its shape order changes, start the built site and regenerate the PL/EN share images and gallery with `BASE_URL=http://localhost:3111 CHROME=/usr/bin/chromium node world/scripts/bai-share.mjs`.

Check the production chat separately using fictitious business details, including a follow-up question and a compound chart edit. Confirm there is no fallback label. Verify reciprocal language links, sitemap entries, social previews and both quote form pre-selections. Use a test transport for enquiry delivery unless a real submission has been authorised.
