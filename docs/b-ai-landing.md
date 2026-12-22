# B-AI for business

The public product pages live at [/b-ai/](https://bernecki.dev/b-ai/) and [/en/b-ai/](https://bernecki.dev/en/b-ai/). The playable chapter stays at [/orchestrator/](https://bernecki.dev/orchestrator/). Engineering case studies retain their existing URLs. These pages have no access to the private B-AI product.

## What the visitor can do

- Open the product or its project page to see ten business tasks around the B-AI sculpture. Choose a card to follow its inputs, team and outcome on the same canvas. Neither viewing nor changing a task starts a conversation or calls the language model. The dashboard and use cases are reachable directly from the map.
- The module list stays available when viewing a process. Choose a second module to see the selected workflows together. Add up to ten, remove any one, play the hand-offs, or open a card for its full details. Together returns to the same step. The map retains the selection until the visitor clears it. Slender phone screens focus on one stage with four stage controls. Short landscape screens show a summary, and portrait tablets place the data sources above B-AI. Keyboard activation transfers focus to the matching item. Native text and image dragging and selection are suppressed on the product surface. Editing within form fields remains available.
- At distant zoom, each miniature workflow offers one large target for touch, keyboard and screen readers. Zoom in to reach the individual sources, rule, queue and outcome. The dotted grip stays available for dragging. Swipe left or right between focused workflows on a phone. Choose the overview control to fit the group again.
- The [five-team example](https://bernecki.dev/b-ai/?example=bill&modules=mailroom,cases,quality,packing,bill) has 21 source buttons. Open the inbox, inspect the shop order, and follow it into claims. Open the form instead to see the separate hiring route. It can add HR to the group without passing the attachment through a customer record.
- A task can be linked directly, for example `/b-ai/?example=packing`. The matching English page keeps the chosen task and technical view. The first selection creates a browser history entry. Changing modules reuses it so Back leads to the overview. The pre-rendered cards also have links to summaries that work when scripting is disabled.
- A combined example uses `/b-ai/?example=bill&modules=mailroom,cases,quality,packing,bill`. Add `&mode=detail` to focus one of those modules. Only public IDs enter this list. English and Polish can also open a set through local chat commands such as “Connect inbox, claims, service, shipping and invoices”. Selection never triggers access to business systems. `src/lib/bai/handoffs.ts` describes example data exchanges. Only the inbox can pass a candidate file to HR. Other teams never receive it.
- On the claim workflow, the last step shows what the customer can see. An unverified identity requires review.
- Use the optional chat button or `/b-ai/#chat` to enter the full conversation. Returning to the product view preserves an unfinished draft in the same page. Type a business question in either language, continue an earlier thread or try one of the illustrated examples. The B-AI logo starts a new chat and keeps saved conversations and the dashboard. Contact opens a dedicated callback form with a phone number and optional details. The form uses the shared guided contact endpoint with B-AI as the selected service. Chat text is excluded by default. A visitor can explicitly copy the most recent question into the editable description before sending.
- Rotate the mark, scatter the dots, use arrow keys to browse 52 shapes, or pause animation. The mark reacts locally to typing, signals a pending response and can take on a symbol from the answer. Only the greeting rotates languages. The language switch links to the equivalent page.
- Open the shapes icon to draw, enter short lettering or a pictogram, or generate a new sculpture. The drawing and lettering stay in memory on this device. They are never uploaded.
- Edit one to eight sample charts, apply a preset, drag and drop widgets and undo changes. Use the drag handle on touch screens or focus it and use arrows, Home or End. Resize using the diagonal arrow, editor or chat. Small, medium and large adapt to the available space. On narrow screens the height changes.
- Start a chart from the dashboard. The conversation asks about a business problem, shows a preview and lets the visitor revise it before saving. At eight charts the visitor chooses a replacement. They can accept by button or an explicit message such as “Dodaj do panelu”. Direct dashboard commands still work in their own right. Try “Pokaż wiadomości jako niebieskie słupki za ostatnie 7 dni.” or “Show messages as blue bars for the last 7 days.” Totals and chat summaries use the same synthetic daily values.

## The workspace and rollout

- A visitor can pan, zoom, inspect a station, switch to its engineering view and bring the chat back. The canvas, editable charts and explanatory pages share examples. Unfiltered links such as `/b-ai/?proces=cases#przestrzen` contain a public workflow identifier only.
- Keep the gallery filters, search and previews. The gallery currently lists 245 designs. 227 can be added to the dashboard. The remaining 18 have preview mode only. Preserve the upstream copyright and licence notices when updating the gallery.
- `#examples` matches work in 21 areas to 210 named software, channel, data and file examples. The catalogue describes deployment possibilities. Check the customer's version, data rights, access, contract and API before offering a connection. A logo does not imply a partnership. `?team=transport#examples` plus the equivalent English URL selects a single public area. The on-page free-text filter stays local.
- `#paczki` presents the result of a packing decision from synthetic shipments and a cost schedule. `src/lib/bai/parcel.ts` checks fit and protection, accounts for packing time and damage, and retains exceptions. Keep its recommendation aligned with the canvas and chat. The data are fixtures. There is no live supplier account or order submission. Verify each deployment's data sources, including A4G where available.
- `#wdrozenie` describes deployment and lets visitors download the agreed scope as a local file. `#pilot` remains a compatibility anchor for previously shared links.
- The paired routes under `/programy-dla-firm` and `/en/business-software` cover 30 processes. Author both versions in `src/content/operations.ts` and `src/content/operating-stories.ts`. Check their links, matching chat prompts, privacy and cross-language navigation when changing an example.

Run `cd world && node tests/bai-suite.mjs` after the production build for the read-only browser checks. Set `WEBKIT=1` for WebKit. The local preview declines analytics cookies and cannot submit enquiries or call the paid adviser.

## Architecture and limits

A filtered ring highlights the selected count relative to all categories for the current period. For example, the default sample has 38 pending bookings out of 228. Replacing a count affects only the selected category. A custom metric without categories uses three consecutive date ranges. Timelines and chat still report the selected count.

The adviser supplies the closing discovery question separately. The server validates it, appends it to the conversation and only returns suggested replies alongside a question. The UI presents the question next to the reply buttons below the chart or photos. The next turn includes it as part of the assistant message.

The server renders the landing and its metadata during the World build. The page hydrates using its own entry in `world/src/bai`. Keep shared logic in `src/lib/bai`. The build copies shared code into the World workspace. Edit the sources only. The artwork uses Three.js math and a canvas renderer with a static fallback. Chart credits and licensing live in `world/licenses/evilcharts.txt`.

The renderer projects up to 4,096 points per mark. The brain, light bulb, torch, parcel, cup and other solids support full rotation. Outlined shapes have a tube cross-section. Pictograms, lettering and freehand work use restrained rotation to stay legible. The generator uses six procedural families and a 32-bit seed. Different seeds can produce similar forms. The local Noto Emoji face covers 1,404 supported single pictographs, with optional presentation selectors. It loads only when needed. See `public/bai/noto-emoji-LICENSE.txt` for the SIL Open Font License.

The browser stores the sample dashboard and up to 24 local threads with 60 messages each. The selected thread and last 15 undo steps belong to the current tab. Reloading restores undo only if the dashboard still matches. After editing a single chart, “A teraz na zielono” or “Move it to the top” can refer to that chart in the same conversation. The visitor can rename or delete conversations. There is no account or cross-device sync.

Simple chart commands, in-scope sample counts, greetings and common out-of-scope requests are handled locally. The server independently checks requests. For conversational replies, `POST /api/b-ai` uses the existing server-side `OPENROUTER_API_KEY`. It accepts a message of up to 900 characters, at most six prior turns and sample dashboard settings. Conversation text is limited to 3,600 characters and the request to 18,000 bytes. Do not send customer records or secrets.

The route allows a maximum of 720 completion tokens. It uses a provider price ceiling, an 18-second upstream timeout and best-effort counters per function instance (12 provider calls per IP over 10 minutes and 200 calls per UTC day). Enforce a separate shared spend ceiling at the provider if a strict account-wide limit is needed. The service falls back to visibly labelled examples when no key is available or an answer fails validation. It has no tools to run code, use accounts, send messages or perform physical actions. Only validated edits can change the sample view, and only on a turn that requests changes.

The guided conversation handles its initial choices and short draft refinements locally. Open questions use the same bounded request as normal chat. The server validates suggestions, chart proposals, topics, icons and edits independently. A conversation in chart design mode has no permission to edit the dashboard. Saving is a separate action in the browser.

The adviser selects a complete measure by name, such as `bookings.pending`. The server resolves this to a widget and series, using the same category table as the chart. The page supplies translated titles for standard previews. A single explicit status in the latest question takes precedence over a contradictory suggestion for that metric. Saved dashboards keep their existing numeric series format.

## Sources and images

The optional research step uses 52 public subjects in `src/lib/bai/references.ts`. On an explicit request for ideas, examples, photos or comparisons, a matched topic permits a single Wikipedia query using its fixed English article title. No conversation or search string goes to Wikipedia. The server allows 2.4 seconds, caps the extract at 700 characters and caches the result in memory for up to six hours. The adviser receives it as untrusted text. It cannot search arbitrary URLs, check current prices or retrieve a competitor’s private information.

The browser displays a source link only after a successful lookup. When a current article image matches a reviewed Commons photograph, that image appears first with a book badge. Other photos illustrate the industry. The gallery loads on demand from the site and opens credits and licence links per image. The album data is in `src/lib/bai/photos.json`. It covers 175 distinct local JPEG thumbnails from Pexels and Wikimedia Commons, plus three existing Cardevo examples. Retain the source file page, photographer, licence and licence link when replacing a thumbnail. Check commercial reuse and attribution for each file.

## Release checks

Run the project release gates in `AGENTS.md` and `docs/RELEASE-CHECKLIST.md`. After the production build, run these additional tests from the repository root.

```sh
(cd world && node --test tests/*.test.mjs)
(cd world && node tests/bai-suite.mjs introduction entry analytics first-visit)
(cd world && PROJECT=1 EN=1 node tests/bai-suite.mjs introduction)
(cd world && node tests/bai-ui.mjs)
(cd world && WEBKIT=1 node tests/bai-ui.mjs)
(cd world && for feature in reactions guide ring widgets photos contact analytics; do node tests/bai-$feature.mjs || exit 1; done)
(cd world && WEBKIT=1 node tests/bai-widgets.mjs)
(cd world && MOTION=1 node tests/bai-reactions.mjs)
(cd world && NOGL=1 STILL=1 node tests/integrated.mjs)
```

The browser suite uses the built pages and simulated model replies by default. It takes an optional `BASE_URL`, `CHROME`, `WK_PATH` or `SHOTS` directory. When the mark or its shape order changes, start the built site and regenerate the PL/EN share images and gallery with `BASE_URL=http://localhost:3111 CHROME=/usr/bin/chromium node world/scripts/bai-share.mjs`.

Check the production chat separately using fictitious business details, including a follow-up question and a compound chart edit. Confirm there is no fallback label. Verify reciprocal language links, sitemap entries, social previews and the callback dialog in both languages. Use a test transport for enquiry delivery unless a real submission has been authorised.

## Project, measurement and bot controls

The project shelf starts with B-AI and links to /case-studies/b-ai and /en/case-studies/b-ai. The particle mark near the portfolio portrait links to the product and reacts to focus or hover on nearby projects. It falls back to a static image with reduced motion. The chat and dashboard each have a separate image for each language and device under public/bai/showcase. Each language has two 54-second walkthroughs for desktop and mobile, with timed captions. Three earlier silent recordings show the Polish UI. Keep titles, summaries, video metadata and the twelve visible FAQ answers in sync with structured data. Recheck the gallery, project links, language switch and video playback using BASE_URL=http://localhost:3111 node tests/bai-showcase.mjs from world after a production build.

The landing uses the portfolio GA4 tag only after an affirmative site-cookie-consent choice. The Cookies button in the footer reopens that choice. Filter GA4 Pages and screens by /b-ai/ and /en/b-ai/. Both B-AI routes remove query strings from manual page views. The page view effect follows the sanitised path, so switching workflows within the document keeps the same view. Fresh visits keep the consent choice in the document flow. Check direct workspace links before making a cookie choice on both routes. The offline analytics test checks the event queue and never contacts Google.

- `bai_group_open` records a combined view opened interactively. `bai_group_play` tracks a playback request and `bai_group_remove` tracks a removal. The list of selected departments is never sent as an event field.
- `bai_intro_explore` counts a selection on the map. `bai_intro_select` counts a choice from the module list or the workflow selector. `bai_intro_chat` identifies a click on the optional chat entry. `bai_map_open` counts an explicit return to the map and `bai_workflow_open` counts a chosen workflow. Loading a workflow URL does not simulate a click. Only predefined identifiers are used alongside the path and language.
- `bai_canvas_view` counts a visit to a selected workflow lasting at least 350 ms. Each document can count the canvas and the dashboard once each. Record the first user message separately from opening the chat.
- bai_try identifies the button that opens the live experience. bai_video_start counts the first playback of a selected gallery video.
- bai_chat_start counts the first user message in a thread. bai_message counts submissions, including locally handled commands. Neither is a billing counter.
- bai_dashboard_view counts entry into the panel. bai_dashboard_edit marks a change to the board.
- bai_contact_open records opening the dialog by a button. Only a confirmed number capture counts as generate_lead.
- Report only the fixed event names and surface labels. Keep prompts, message history, phone numbers and chart content out of event parameters.

Production model requests require Vercel BotID Basic verification before research or paid inference. An unsuccessful verification returns 403. The SDK runs separately from optional analytics. It can block automated smoke tests. Check a normal browser as well as a simulated rejection. The project and landing remain accessible from search results, messages and direct links. A referrer is not proof of identity. The per-instance request caps do not represent a global billing limit.
