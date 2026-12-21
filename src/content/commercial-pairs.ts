import type { ServiceKey } from "./service-routes";

type Bilingual = [pl: string, en: string];
type Evidence = { path: Bilingual; label: Bilingual };
const study = (slug: string, pl: string, en: string): Evidence => ({
  path: ["/case-studies/" + slug, "/en/case-studies/" + slug], label: [pl, en]
});
const engineering = (slug: string, pl: string, en: string): Evidence => ({
  path: ["/engineering/" + slug + "/", "/en/engineering/" + slug + "/"], label: [pl, en]
});
const tool = (plPath: string, enPath: string, pl: string, en: string): Evidence => ({
  path: ["/narzedzia/" + plPath, "/en/tools/" + enPath], label: [pl, en]
});

const crm = study("b-crm", "B-CRM i praca handlowców", "B-CRM sales workflows");
const star = study("starcars", "StarCars i wycena importu auta", "StarCars vehicle import estimate");
const real = study("re-energy-meta-ads", "Jak mierzyłem zapytania dla Re-Energy", "How I measured Re-Energy enquiries");
const recovery = engineering("starcars", "Przetestuj ponowny zapis zapytania", "Retry a failed enquiry");
const importCheck = engineering("b-crm", "Wypróbuj import do CRM", "Try the CRM import");
const workers = { path: ["/cyfrowi-pracownicy", "/en/services/digital-employees"], label: ["Policz czas obsługi", "Estimate review time"] } satisfies Evidence;
const booking = { path: ["/automatyzacja-rezerwacji-i-wizyt", "/en/services/booking-automation"], label: ["Przebieg rezerwacji", "See the booking workflow"] } satisfies Evidence;
const leads = tool("kalkulator-konwersji-strony", "website-conversion-calculator", "Policz konwersję formularza", "Calculate form conversion");
const webCost = tool("kalkulator-kosztu-strony", "website-cost-calculator", "Oszacuj koszt własnej strony", "Estimate your own website cost");
const map = tool("walidator-sitemap-xml", "sitemap-xml-validator", "Sprawdź mapę witryny", "Check an XML sitemap");
const schema = tool("walidator-schema-org", "schema-markup-validator", "Sprawdź dane strukturalne", "Check structured data");
const revenue = tool("kalkulator-oplacalnosci-reklam", "ad-profitability-calculator", "Sprawdź opłacalność reklam", "Check ad profitability");
const inbox = engineering("b-ai", "Prześledź odpowiedź na reklamację", "Review a refund enquiry");
const quote = study("kalkulator-leasingu", "Zasady kalkulatora leasingu", "Explore the leasing calculator");
const process = { path: ["/realizacje/reenergy-crm", "/en/projects/reenergy-crm"], label: ["Od zgłoszenia do oferty w Re-Energy", "Re-Energy’s sales handoff"] } satisfies Evidence;

type ServiceEdition = {
  // The short summaries also serve as complete, untruncated descriptions.
  summary: Bilingual;
  price: Bilingual;
  evidence: [Evidence, Evidence];
  related: [ServiceKey, ServiceKey, ServiceKey];
  en: {
    problem: string;
    scenario: string;
    decision: string;
    caution: string;
    scope: string[];
    check: string[];
    result: string;
    faq: [question: string, answer: string][];
  };
};

export const editions: Record<ServiceKey, ServiceEdition> = {
  "kalkulator-wyceny-na-strone": {
    summary: [
      "Wdrażam kalkulatory cen i konfiguratory produktów. Klient wybiera warianty, widzi szacunek i wysyła do handlowca parametry potrzebne do wyceny.",
      "Give visitors a price estimate based on dimensions, options and your own rules. Pass their choices to a sales rep for a checked quote."
    ],
    price: [
      "Wycenę modułu określają liczba reguł, sposób aktualizacji cennika oraz integracja z CRM i PDF. Jeśli szukasz ceny budowy samej witryny, użyj kalkulatora kosztu strony.",
      "A calculator depends on the number of rules, how you update prices and any CRM or PDF integration. To budget for building the website itself, use the website cost estimator."
    ],
    evidence: [star, webCost],
    related: ["program-do-ofertowania", "integracje-api", "sklepy-internetowe"],
    en: {
      problem: "If every enquiry starts with a request for dimensions or finishes, your sales team spends its first call filling gaps. Let customers enter the details when they ask about price.",
      scenario: "A furniture maker charges by area, finish and installation zone. A customer selects dimensions and sees an estimate. An unusual width falls outside the price list, so the form asks for a manual quote and keeps the choices the customer already made.",
      decision: "Use a public calculator when rules are stable. Keep discounts, margins and unusual orders in a sales-only tool.",
      caution: "Agree which figures are indicative and who can approve a binding offer. Keep private margins off the public page.",
      scope: ["Turn sample quotes into rules and exceptions.", "Design the inputs, units and option dependencies for mobile.", "Test minimum sizes, surcharges, tax and rounding against reference orders.", "Deliver the estimate, configuration and enquiry to the agreed destination.", "Document how to change the price list and repeat the tests."],
      check: ["Which choices affect the price?", "When should the calculator ask a person?", "Can you share three anonymised quotes with expected totals?"],
      result: "A calculator that explains the estimate and gives the sales rep enough information to check it. StarCars illustrates the handoff from vehicle details to an estimate.",
      faq: [
        ["Can you add a calculator to my current website?", "Yes, subject to the platform’s embedding and data access options. I first check the theme and how the enquiry reaches your team."],
        ["How much does a custom price calculator cost?", "One price table is a different project from a configurator with dependent options. A worked example and a list of exceptions let me price the first version."],
        ["Can the calculator create a PDF or a lead?", "Both are possible. We decide which details to keep, who checks the result and whether the PDF is an estimate or a formal quote."],
        ["Can you integrate with WordPress, WooCommerce, Shoper or PrestaShop?", "I check the available plugin or API, product variants and checkout behaviour before committing to a platform-specific design."],
        ["What should I prepare for windows, furniture, 3D printing or installation work?", "Send a price list, the unit of measure and one example with a minimum charge or waste allowance. Include a case that a person must review."]
      ]
    }
  },
  "dokonczenie-aplikacji": {
    summary: [
      "Przejmuję i naprawiam niedokończone aplikacje. Sprawdzam kod, dostęp do danych i wdrożenie, a następnie wyceniam naprawę najważniejszej funkcji.",
      "Get a stalled web app working again. I review the code, reproduce a critical failure and price the smallest repair that lets you continue."
    ],
    price: [
      "Najpierw wyceniam diagnozę na podstawie dostępu do repozytorium i opisu awarii. Przed zmianami pokazuję koszt naprawy, testów i bezpiecznego wydania.",
      "I scope the investigation from the repository and a failure report. You get a separate estimate for the repair, regression checks and release."
    ],
    evidence: [recovery, importCheck],
    related: ["aplikacje-webowe-na-zamowienie", "integracje-api", "opieka-nad-strona"],
    en: {
      problem: "An app that runs only on its original developer’s laptop is difficult to hand over. I start with the one failure that prevents someone from completing their work.",
      scenario: "A submission looks successful but a database outage loses the enquiry. I reproduce the failure on a test environment, restore the save path and check that retrying creates a single record.",
      decision: "Keep working modules. Replace a component only when its dependencies, data model or access rules make a local fix unreliable.",
      caution: "Confirm your rights to the code, hosting and assets before transferring access. Never put passwords or production exports in the contact form.",
      scope: ["Inventory source code, environments, deployment permissions and backups.", "Reproduce the issue with safe test records.", "Compare a focused repair with replacing the failing component.", "Implement the agreed fix with a regression test.", "Rehearse release and rollback, then document the handover."],
      check: ["What should the user be able to finish?", "Can the project be built from source today?", "Which data must survive any migration?"],
      result: "A working path, a regression test and a prioritised list of remaining risks. The two examples show failure handling in a form and a CRM import.",
      faq: [
        ["Can you fix an AI-generated app?", "Yes, if the source and licences allow it. I start with authentication, data access, the build and the most important user action."],
        ["Do we have to rebuild everything?", "Usually the first decision concerns one broken flow. I compare the cost and risks of fixing it with replacing the affected part."],
        ["Can I get a fixed price from screenshots?", "Screenshots help locate the issue. I need a reproducible build and access to the relevant code before I can scope the fix."],
        ["When does a generated prototype need an engineer?", "Before it handles real accounts, payments or confidential data, have someone verify permissions, recovery and deployment."],
        ["Can you take over from another supplier?", "Yes. First collect the repository, ownership details, environment inventory and deployment instructions. A short handover can save considerable investigation time."]
      ]
    }
  },
  "aplikacja-zamiast-excela": {
    summary: [
      "Zamieniam współdzielone arkusze w aplikację z rolami, historią zmian i listą zleceń. Sprawdź, kiedy zostać przy Excelu i jak przenieść dane.",
      "Move a shared Excel workflow into a team application with roles, assignment history and a tested import. Find out when a spreadsheet still works."
    ],
    price: [
      "Na koszt wpływają jakość danych, formuły, uprawnienia i liczba widoków. Pierwszą wycenę opieram na jednym arkuszu i przykładowym zleceniu.",
      "Data quality, formulas, permissions and the number of views drive cost. One anonymised sheet and a sample job are enough for an initial discussion."
    ],
    evidence: [process, importCheck],
    related: ["wdrozenie-crm", "aplikacje-webowe-na-zamowienie", "program-do-ofertowania"],
    en: {
      problem: "Several people update the same job list. A copied file loses a recent change and nobody can tell who owns the next call.",
      scenario: "A service company imports a sample of open jobs. The dispatcher assigns work, technicians update their own jobs and the manager reviews overdue tasks. We compare row counts and totals before moving the rest.",
      decision: "Keep Excel for flexible individual analysis. A shared application is worth considering when concurrent edits, access rules or audit history affect daily work.",
      caution: "Check exceptions and hidden formulas before migration. Keep the original file available as a read-only reference until reconciliation is complete.",
      scope: ["Map columns, formulas, duplicate rows and the people maintaining them.", "Define records, access levels and transitions.", "Create the first shared work queue.", "Import a sample, compare totals and correct errors.", "Rehearse the final import, export and recovery."],
      check: ["Which sheet is authoritative?", "Who can see and edit each row?", "Which summaries must match on the day of migration?"],
      result: "A shared list with an owner and history for each job, plus an export your team can check against the original file.",
      faq: [
        ["Can we migrate from Excel?", "Yes. I test a copy first and report ambiguous dates, missing IDs and potential duplicates."],
        ["Can several people work at once?", "Yes. We define what happens when two users edit the same record and which roles may approve changes."],
        ["What affects the price?", "Replacing one list is simpler than reproducing linked workbooks, macros, document generation and approvals."],
        ["Can the app handle tasks as well?", "Yes. A task can be linked to a customer or job with an owner, deadline and status."],
        ["How do we choose a project management tool?", "Try a real job in an existing tool first. Build a custom screen only for the work that still requires copying data or bypassing access rules."]
      ]
    }
  },
  "landing-page": {
    summary: [
      "Projektuję strony docelowe do kampanii Google i Meta. Łączę jedną ofertę, formularz, potwierdzenie zgłoszenia i pomiar rzeczywistych zapytań.",
      "Turn a campaign click into a clear next step. I design and build mobile landing pages with a working enquiry form and conversion checks."
    ],
    price: [
      "Landing page kosztuje od 1 900 zł netto za jedną ofertę, formularz i podstawowy pomiar. Dodatkowe języki, integracje i budżet reklamowy wyceniamy osobno.",
      "A single campaign page starts at PLN 1,900 net with a form and basic measurement. Additional languages, integrations and media spend are separate."
    ],
    evidence: [star, leads],
    related: ["konfiguracja-pomiaru-konwersji", "audyt-google-ads", "kalkulator-wyceny-na-strone"],
    en: {
      problem: "If an ad promises a specific service and sends visitors to a general homepage, people have to find that service all over again.",
      scenario: "A local installer runs a campaign for one service. Visitors see the service area, a relevant job, the factors behind the price and a short callback form. The team receives the context of the enquiry.",
      decision: "Use a landing page to test one offer with one audience. Choose a full website when visitors need to compare several services or explore detailed project evidence.",
      caution: "Check the form on a real phone and confirm that the enquiry arrives. A click on a submit button alone is a poor conversion signal.",
      scope: ["Match the first screen to the campaign and buyer.", "Organise proof, pricing factors and answers to objections.", "Design the mobile layout and call to action.", "Connect the form to the inbox or CRM.", "Test confirmation, failed attempts and measurement after consent."],
      check: ["Where will the traffic come from?", "What would a qualified enquiry contain?", "Who follows up and when?"],
      result: "A live page with a tested path from the campaign to your team. The StarCars case illustrates collecting only the information needed for a first call.",
      faq: [
        ["What does the starting price include?", "PLN 1,900 net covers a responsive page for one offer, a contact form and basic measurement. Domain fees, hosting and paid tools are separate."],
        ["When should I use a landing page?", "It fits a focused campaign or demand test. A business website is a better home for several audiences, an extensive catalogue or recurring editorial content."]
      ]
    }
  },
  "wdrozenie-crm": {
    summary: [
      "Wdrażam CRM w zespole sprzedaży. Porządkuję etapy, przenoszę kontakty, konfiguruję uprawnienia i sprawdzam przepływ od zapytania do oferty.",
      "Set up a CRM for your sales team. Map stages, migrate customer records, assign ownership and test the journey from enquiry to quote."
    ],
    price: [
      "Konfigurację istniejącego CRM wyceniam po sprawdzeniu migracji, uprawnień i integracji. Budowa własnego pierwszego modułu zaczyna się od 12 000 zł netto. Licencje są osobnym kosztem.",
      "Configuring an existing CRM depends on migration, roles and integrations. A first custom-built CRM module starts at PLN 12,000 net. Licences are separate."
    ],
    evidence: [process, importCheck],
    related: ["aplikacja-zamiast-excela", "integracje-api", "crm-z-ai"],
    en: {
      problem: "A new CRM does little for a team if its records arrive twice, assignments are unclear or old opportunities have no follow-up date.",
      scenario: "We choose one sales pipeline, import a representative sample and compare it with the original. A rep works through a new enquiry while the manager checks ownership, overdue calls and the reporting totals.",
      decision: "Start with a configurable product if it fits your team. A bespoke module becomes useful when approvals, permissions or integration rules force people back into spreadsheets.",
      caution: "Agree which records to retain, merge or archive. Schedule a migration rehearsal and keep a way to restore the previous system.",
      scope: ["Map the sales stages and ownership rules.", "Clean a sample of company and contact records.", "Configure roles, pipeline views and reminders.", "Test form, email or ERP connections.", "Validate the migration with sales staff and hand over the workflow."],
      check: ["What system stores customers today?", "Which records may different roles see?", "What has to be true before a deal moves forward?"],
      result: "A working sales process with an owner and next step for each active enquiry. Re-Energy illustrates the operational handover. The interactive B-CRM example tests imports.",
      faq: [
        ["What does CRM implementation cost for a small business?", "A limited rollout may be a configuration and import project. Custom development starts at PLN 12,000 net for a first module. I separate licence fees and recurring support."],
        ["Can the stages reflect my industry?", "Yes. A viewing, detailing appointment, accounting deadline or production handover can each have distinct fields and follow-up rules."],
        ["How do you connect a CRM and an ERP?", "First choose which system owns each record. Then define IDs, update rules and a queue for changes that cannot be applied automatically."]
      ]
    }
  },
  "crm-z-ai": {
    summary: [
      "Dodaj do CRM podsumowania rozmów, sugestie kolejnych działań i klasyfikację zapytań. Handlowiec sprawdza źródło i zatwierdza zmiany.",
      "Add conversation summaries, lead classification and next-step suggestions to your CRM. Sales staff can check the source before saving changes."
    ],
    price: [
      "Wycena zależy od liczby kanałów, dostępności danych, zakresu testów i zasad zatwierdzania. Koszt przetwarzania wiadomości rozlicza się osobno.",
      "Channels, data access, review rules and the test set determine scope. Ongoing message processing is a separate usage cost."
    ],
    evidence: [crm, inbox],
    related: ["wdrozenie-crm", "integracje-api", "chatbot-ai-dla-firm"],
    en: {
      problem: "Reps spend time turning conversations into notes. A missing deadline or an invented requirement can make a summary more expensive than writing it by hand.",
      scenario: "After an enquiry the system proposes a summary, fields and a follow-up. It links the source conversation. The rep corrects a missing date before saving and can decline the suggestion entirely.",
      decision: "Start with drafts on one channel. Measure the share of corrections and missed details before allowing any automated update.",
      caution: "Restrict the source data to what the reviewer may already access. Keep price changes, outbound offers and sensitive decisions subject to explicit approval.",
      scope: ["Select a repeatable task and a sample of approved records.", "Map source text to CRM fields and preserve references.", "Build a review screen and correction workflow.", "Check role boundaries, ambiguous dates and missing information.", "Agree on error measures, limits and a manual fallback."],
      check: ["Which notes take longest?", "Which fields must a person approve?", "What would count as an unacceptable mistake?"],
      result: "Sales staff can check each proposed action against its source. B-CRM shows the sales workflow and B-AI demonstrates a separate review step.",
      faq: [["Can this work with the CRM we already use?", "Often. I check the vendor’s API and permission model first. A review-only view can be useful when the system has no safe write access."]]
    }
  },
  "chatbot-ai-dla-firm": {
    summary: [
      "Wdrażam czat na stronie i w komunikatorach. Odpowiada na podstawie oferty, dopytuje o potrzeby i przekazuje trudniejsze sprawy zespołowi.",
      "Answer recurring questions on your website and messaging channels. Help visitors choose a service and hand unusual requests to the right person."
    ],
    price: [
      "Największe znaczenie mają źródła odpowiedzi, liczba kanałów, połączenie z CRM i miesięczny ruch. Wyceniam wdrożenie i osobno utrzymanie.",
      "Scope depends on source content, messaging channels, CRM access and message volume. Setup, ongoing support and usage are separate."
    ],
    evidence: [study("b-ai", "Rozmowa i panel B-AI", "B-AI chat and dashboard"), workers],
    related: ["wirtualna-recepcjonistka-ai", "crm-z-ai", "integracje-api"],
    en: {
      problem: "People ask about delivery, availability or the price of an unusual job. The useful next step may be a link, a clarifying question or a call from a specialist.",
      scenario: "A visitor asks whether an item is available. The chat can check an authorised stock source, offer a product link and request contact details with permission. If the stock feed is unavailable, the team takes over.",
      decision: "Use a simple FAQ for stable, short answers. Add chat when the right answer depends on what the visitor tells you or on current business data.",
      caution: "Only connect data the channel is allowed to expose. Agree how quickly a person can pick up an escalated request.",
      scope: ["Review recurring questions and approve source material.", "Design short follow-up questions and handoff rules.", "Connect the website or an authorised messaging account.", "Route qualified requests and retain only agreed details.", "Test unsupported questions, stale stock data and cost limits."],
      check: ["Which questions do visitors repeat?", "Which system has current prices and stock?", "Where should a person take over?"],
      result: "An answer with a next action, or a request that reaches the team with context. The B-AI page lets you try a conversation using a public example.",
      faq: [
        ["What kind of chatbot is suitable for a business?", "Start with the three most frequent requests, the material that can answer them and an escalation route. Compare its answers with a human review."],
        ["Can it work on a site, Instagram and Messenger?", "Yes, subject to the permissions, messaging windows and interfaces available for each account. I confirm access before quoting the integration."]
      ]
    }
  },
  "wirtualna-recepcjonistka-ai": {
    summary: [
      "Wirtualna recepcjonistka zbiera dane wizyty, sprawdza wolne terminy i przekazuje zmiany do kalendarza lub pracownika. Zobacz przykład rezerwacji.",
      "Collect appointment details, check calendar availability and route changes to reception. See how a booking is confirmed when a slot is still free."
    ],
    price: [
      "Na cenę wpływa liczba kalendarzy, zasady rezerwacji i dostęp do systemu. Opłaty za rozmowy, SMS-y i dostawców usług są osobne.",
      "Calendar access, locations and booking rules determine the work. Call minutes, text messages and provider subscriptions are separate charges."
    ],
    evidence: [booking, workers],
    related: ["chatbot-ai-dla-firm", "integracje-api", "wdrozenie-crm"],
    en: {
      problem: "A customer asks about an appointment after closing time. By morning their preferred slot may be gone. A request and a confirmed booking must be distinguishable.",
      scenario: "The assistant collects the service and preferred time. It checks staff availability and rechecks the slot before saving. If another customer booked first, it suggests an alternative or asks reception to call.",
      decision: "Begin with appointment requests if the calendar cannot confirm a booking reliably. Allow automatic confirmation only when the system returns a reservation ID.",
      caution: "Decide what reception may collect and how to handle cancellations, urgent requests and sensitive information.",
      scope: ["Map service lengths, staff schedules and buffers.", "Connect the authorised calendar or request form.", "Test two people requesting the same slot.", "Configure confirmations, rescheduling and handoff.", "Agree on reminders and a fallback during outages."],
      check: ["Where are appointments confirmed today?", "Which changes need staff approval?", "How should customers receive confirmation?"],
      result: "Reception sees confirmed visits separately from unresolved requests, with a record of what still needs attention.",
      faq: [["Can you connect our online booking system?", "I check whether it supports current availability, booking creation and cancellation. If it only offers a booking link, the assistant can guide visitors there and leave confirmation to the provider."]]
    }
  },
  "widocznosc-w-internecie": {
    summary: [
      "Pomagam firmom zdobywać zapytania z Google. Sprawdzam, jakie usługi znajdują klienci, poprawiam strony ofertowe i mierzę wartościowe kontakty.",
      "Make the right service pages easier to find in Google. I connect search queries with clear offers, project evidence and enquiry tracking."
    ],
    price: [
      "Zakres zależy od liczby usług i języków, dostępu do danych i zmian wymaganych w kodzie. Osobno wyceniam diagnozę, wdrożenie i dalszą pracę nad treścią.",
      "The number of services, languages and technical fixes determines scope. I separate diagnosis, implementation and ongoing editorial work."
    ],
    evidence: [map, leads],
    related: ["audyt-seo", "widocznosc-w-ai", "konfiguracja-pomiaru-konwersji"],
    en: {
      problem: "Search traffic can grow while qualified enquiries stand still. A useful review asks whether a prospective buyer can find a relevant service, judge the work and take the next step.",
      scenario: "The same query brings people looking for a website budget and people commissioning a calculator for their customers. I give each task a clear destination, connect them with explanatory links and compare the resulting enquiries.",
      decision: "Fix access and confusing navigation first. Add a page when it addresses a separate customer decision and you can explain it with original examples.",
      caution: "Rankings vary by query, location and date. Compare similar periods and record any changes to consent, tracking or paid campaigns.",
      scope: ["Review search queries, landing pages and enquiry sources.", "Map buyer questions to existing services and resources.", "Resolve overlapping content and access issues.", "Improve examples, navigation and contact paths.", "Measure changes in search clicks, qualified enquiries and sales where available."],
      check: ["Which services can take on more work?", "Who are the buyers and where do they search?", "How does the sales team recognise a good enquiry?"],
      result: "A prioritised set of changes and a way to compare search visibility with real customer requests. The sitemap and conversion tools provide first checks.",
      faq: [["How much does ongoing SEO cost?", "A focused service site and a multilingual shop require different work. I separate the initial review, development, content and reporting so you can choose a first stage."]]
    }
  },
  "audyt-google-ads": {
    summary: [
      "Sprawdzam, na jakie zapytania idzie budżet Google Ads, czy pomiar rejestruje realne kontakty i co poprawić w kampanii oraz na stronie.",
      "Find out which searches use your Google Ads budget and whether conversions represent real enquiries. Get a prioritised list of changes."
    ],
    price: [
      "Audyt kampanii i analityki zaczyna się od 590 zł netto. Zakres zależy od liczby kont i kampanii. Wdrożenie zmian i wydatki reklamowe są rozliczane osobno.",
      "An advertising and analytics audit starts at PLN 590 net. Scope depends on the number of accounts and campaigns. Implementation and media spend are separate."
    ],
    evidence: [revenue, real],
    related: ["konfiguracja-pomiaru-konwersji", "landing-page", "widocznosc-w-internecie"],
    en: {
      problem: "The account reports conversions, but sales staff have very few enquiries to call. I compare search intent, landing pages and the records that actually arrived.",
      scenario: "A campaign counts visits to a contact page as enquiries. We compare that event with confirmed form submissions, separate irrelevant searches and check which ads bring suitable work.",
      decision: "Verify conversion definitions before changing bidding or raising the budget. A poor lead signal can make an apparently efficient campaign expensive.",
      caution: "An audit begins with read access. Any campaign changes, budget decisions or experiments need an agreed scope.",
      scope: ["Review campaign objectives, search terms and exclusions.", "Inspect budgets, bidding and geographic settings.", "Reconcile conversion actions with the form and CRM.", "Walk through the mobile landing page.", "Rank changes by likely impact, confidence and effort."],
      check: ["What should a customer do?", "What is a qualified enquiry worth?", "Which records can be compared with the ad account?"],
      result: "A list of findings with evidence, suggested changes and a retest plan. The Re-Energy project shows the distinction between total spend and spend on lead campaigns on Meta.",
      faq: [
        ["What does an account audit include?", "Search terms, exclusions, campaign structure, conversion goals, landing pages and the route into the sales team are reviewed together."],
        ["What determines the price?", "A review of a single campaign differs from a multi-country account with several conversion sources. I confirm the sample and deliverables in advance."]
      ]
    }
  },
  "sklepy-internetowe": {
    summary: [
      "Tworzę sklepy internetowe z płatnościami, dostawą i obsługą zamówień. Sprawdzam koszyk, zwroty, stany magazynowe i integracje przed uruchomieniem.",
      "Build an online store with product variants, payment integration, shipping and order handling. Test checkout, stock updates and returns before launch."
    ],
    price: [
      "O cenie decydują warianty produktów, migracja katalogu, płatności, wysyłka i integracje z magazynem. Prowizje operatorów i abonamenty platform rozliczasz osobno.",
      "Variants, catalogue migration, payments, shipping and stock integration drive the quote. Platform subscriptions and transaction fees are separate."
    ],
    evidence: [
      { path: ["/case-studies/isto-kebab", "/en/projects/isto-kebab-strona"], label: ["Mobilna oferta i zamówienia w ISTO", "ISTO’s mobile ordering journey"] },
      recovery
    ],
    related: ["integracje-api", "kalkulator-wyceny-na-strone", "konfiguracja-pomiaru-konwersji"],
    en: {
      problem: "Customers want to know what is available, how much delivery costs and whether their payment went through. Your team also needs a reliable list of orders to fulfil.",
      scenario: "A shopper selects a size, pays and closes the tab before returning to the shop. The payment provider sends a confirmation twice. The store should match it to one order, reserve stock once and show the right dispatch status.",
      decision: "Start with an established commerce platform if its catalogue and checkout fit. Add custom logic for complex product rules, B2B pricing or warehouse connections.",
      caution: "Payment accounts, returns policies and courier contracts belong to the merchant. Test failed payments and refunds with the provider before accepting orders.",
      scope: ["Plan products, variants and catalogue import.", "Build a mobile product page, basket and checkout.", "Connect authorised payment and delivery providers.", "Map inventory, order status and return handling.", "Rehearse payment failure, duplicate confirmations and order recovery."],
      check: ["How many products and variants do you have?", "Which system owns stock levels?", "Where do staff handle dispatch and returns?"],
      result: "A checkout and order workflow with agreed tests for successful and exceptional orders. ISTO illustrates the mobile route from an offer to ordering.",
      faq: [
        ["Can you connect the shop to a warehouse or marketplace?", "Yes, where the tools provide access. First agree product identifiers, stock ownership and how conflicting updates should be handled."],
        ["Can we keep our current payment provider?", "I check the provider’s supported platform, test environment and confirmation method. Transactions and refunds stay with the merchant’s authorised account."]
      ]
    }
  },
  "aplikacje-webowe-na-zamowienie": {
    summary: [
      "Tworzę aplikacje webowe dla firm. Panele klientów, zlecenia, dokumenty i uprawnienia dopasowuję do codziennej pracy. Zobacz, jak zacząć od jednego modułu.",
      "Build a custom web application for client portals, work orders or internal operations. Start with one tested workflow, roles and a handover plan."
    ],
    price: [
      "Wielomodułowa aplikacja zaczyna się od 25 000 zł netto. Węższy zakres wyceniam po omówieniu użytkowników, danych, integracji i wymagań dotyczących dostępu.",
      "A multi-module web app starts at PLN 25,000 net. For a smaller scope I estimate the user roles, data, integrations and access requirements separately."
    ],
    evidence: [crm, study("cardevo", "Cardevo i cyfrowe karty", "Cardevo digital passes")],
    related: ["aplikacja-zamiast-excela", "integracje-api", "aplikacje-saas"],
    en: {
      problem: "Staff copy the same order into a calendar, a shared list and a document template. A focused application can put the next action and the data it needs in one place.",
      scenario: "A coordinator creates a job, assigns a technician and sends a customer a document. The technician sees assigned jobs only. The manager can review the change history and export a summary.",
      decision: "Walk through the process in existing software first. Build the part where staff still have to duplicate data or work around missing permissions.",
      caution: "Plan account ownership, backups, user access and export before release. Agree who will maintain the system after handover.",
      scope: ["Map one complete task and its exceptions.", "Prototype the key views with sample records.", "Implement login, roles, data and required integrations.", "Test access, failure recovery and end-to-end acceptance.", "Deploy the agreed release and document support and export."],
      check: ["Who uses the app each day?", "What can each role view or change?", "Which documents or systems must stay in sync?"],
      result: "A working browser application with a defined first release and a list of follow-up improvements. B-CRM and Cardevo show different approaches to operational tools.",
      faq: [
        ["When is a custom application justified?", "When a recurring process is important enough to maintain and off-the-shelf systems cannot support its permissions, data or business rules."],
        ["Can we commission one module first?", "Yes. A small end-to-end workflow gives real users something to test before you fund a larger rollout."]
      ]
    }
  },
  "opieka-nad-strona": {
    summary: [
      "Naprawiam i utrzymuję strony firmowe. Sprawdzam formularze, aktualizacje, kopie zapasowe i dostępność kluczowych funkcji po zmianach.",
      "Keep a business website working after updates. I check contact forms, backups, integrations and critical pages, then retest changes before release."
    ],
    price: [
      "Pierwszą diagnozę, jednorazową naprawę i stałą opiekę wyceniam oddzielnie. Koszt zależy od technologii, listy usług i uzgodnionego czasu reakcji.",
      "Diagnosis, a one-off repair and recurring maintenance are separate options. Technology, services covered and agreed response hours affect the price."
    ],
    evidence: [recovery, tool("tester-open-graph", "open-graph-checker", "Sprawdź podgląd linku", "Test a shared link preview")],
    related: ["dokonczenie-aplikacji", "audyt-seo", "konfiguracja-pomiaru-konwersji"],
    en: {
      problem: "A website may look normal while the booking form, payment route or calculator fails. I agree a list of customer actions that must keep working after each update.",
      scenario: "After a CMS upgrade the form displays success but no email arrives. I trace the submission from validation to storage and delivery, fix the failing step and repeat the test on mobile.",
      decision: "Request a single repair for an isolated issue. Choose recurring maintenance when integrations or frequent content changes need regular checks.",
      caution: "Agree response hours, backup ownership and what an emergency covers. A backup should have a tested restoration procedure.",
      scope: ["Review hosting, versions, access and recovery options.", "Identify priority user journeys.", "Apply changes in a safe environment.", "Check forms, links, consent and mobile layout.", "Record changes and agree the next review."],
      check: ["What stopped working and when?", "Who manages the domain and hosting?", "Which actions would interrupt sales if they failed?"],
      result: "A documented repair or maintenance plan with checks you can repeat. The StarCars example demonstrates how a failed save can be detected and retried.",
      faq: [["Can you fix a site without replacing it?", "Often. I check the platform, ownership, backups and cost of repairing the affected part before proposing larger changes."]]
    }
  },
  "audyt-seo": {
    summary: [
      "W audycie SEO sprawdzam indeksację, strony kanoniczne, przekierowania, linki i szablony. Dostajesz listę poprawek z adresami i sposobem weryfikacji.",
      "Diagnose indexing and visibility problems across your site. Get example URLs, fixes in priority order and a way to verify each change."
    ],
    price: [
      "Liczba typów stron, wersji językowych i źródeł danych określa zakres audytu. Najpierw ustalam próbkę i koszt diagnozy. Wdrożenie może wykonać Twój zespół.",
      "The quote reflects templates, languages and data sources. We agree on a sample and an audit fee first. Your developers can implement the findings."
    ],
    evidence: [map, schema],
    related: ["widocznosc-w-internecie", "widocznosc-w-ai", "opieka-nad-strona"],
    en: {
      problem: "A sitemap may look complete while important services remain difficult to reach, point to another canonical URL or return the wrong language.",
      scenario: "After a migration the English product pages lose visibility. I compare old and new addresses, redirects, canonical links and language alternates, then inspect representative pages in Search Console where access is available.",
      decision: "Prioritise problems affecting important templates and customer journeys. Test a representative set of URLs before changing the entire site.",
      caution: "Index eligibility and actual indexing are different checks. Search engines choose whether and when to revisit a page.",
      scope: ["Define priority pages and comparable periods.", "Check HTTP responses, robots rules, sitemap coverage and rendering.", "Review canonical links, language pairs, headings and internal links.", "Compare search impressions, clicks and landing-page data where available.", "Deliver examples, priorities and verification steps."],
      check: ["When did the problem appear?", "Did the domain, CMS or URLs change?", "Which pages generate valuable enquiries?"],
      result: "An actionable repair list with evidence and retest criteria. You can try the two public validators on individual files before commissioning a full review.",
      faq: [
        ["How is this different from an online checker?", "A checker can flag a tag or syntax error. A review connects the finding to affected templates, actual search data and commercial priorities."],
        ["How much does an SEO audit cost?", "I quote after checking the number of templates, languages, migration history and desired depth. Fixes and follow-up checks can be priced separately."]
      ]
    }
  },
  "audyt-wcag": {
    summary: [
      "Sprawdzam dostępność stron i aplikacji według uzgodnionego zakresu WCAG. Testuję klawiaturę, fokus, formularze i kontrast oraz opisuję poprawki.",
      "Check the accessibility of websites and web apps. I test critical tasks, keyboard navigation, focus, contrast and form errors against agreed WCAG criteria."
    ],
    price: [
      "Cena zależy od liczby szablonów, ścieżek i kryteriów WCAG. Ustalamy osobno koszt ponownego testu po poprawkach.",
      "Templates, user journeys and the agreed WCAG criteria determine the fee. Retesting after fixes is scoped separately."
    ],
    evidence: [tool("tester-kontrastu-kolorow", "wcag-contrast-checker", "Sprawdź kontrast tekstu", "Test colour contrast"), study("portfolio", "Przykład wielojęzycznej witryny", "A multilingual website example")],
    related: ["opieka-nad-strona", "sklepy-internetowe", "aplikacje-webowe-na-zamowienie"],
    en: {
      problem: "A person may read a product page but be unable to choose a variant, close a dialog or learn why a form failed when using a keyboard.",
      scenario: "I walk through an order without a mouse. At each step I check focus order, accessible names, error messages and how focus returns when a dialog closes. Each failure gets an example and a retest step.",
      decision: "Begin with tasks a visitor must finish. Cover common templates, important error states and components shared across pages.",
      caution: "Automated checks cover only part of accessibility. A review of selected journeys does not certify the whole site or provide a legal opinion.",
      scope: ["Agree on the WCAG version, level, templates and devices.", "Run automated checks and inspect the findings.", "Test keyboard, zoom, focus and form recovery manually.", "Document barriers, affected users and recommended fixes.", "Retest the agreed sample after implementation."],
      check: ["Which tasks are essential?", "Does the site use third-party checkout or embedded forms?", "Which standard and reporting format do you need?"],
      result: "A report organised by barrier and user task, with steps a developer or tester can repeat. The contrast tool covers one small part of that review.",
      faq: [["Can a high automatic score confirm compliance?", "No. A score can miss unusable keyboard interactions, poor descriptions or confusing errors. A scoped manual review is still needed."]]
    }
  },
  "integracje-api": {
    summary: [
      "Łączę systemy CRM, ERP, sklepy i formularze przez API i webhooki. Sprawdzam ponowienia, duplikaty i obsługę błędów na konkretnym zamówieniu.",
      "Connect your CRM, ERP, shop and forms with APIs and webhooks. Test duplicate deliveries, interrupted requests and recovery on a real workflow."
    ],
    price: [
      "Cena zależy od dostępnych interfejsów, liczby kierunków wymiany i sposobu odzyskiwania danych po awarii. Osobno ustalamy limity, abonamenty i opiekę.",
      "The quote covers available interfaces, direction of data flow and recovery after failures. Provider limits, subscriptions and ongoing support are separate."
    ],
    evidence: [recovery, importCheck],
    related: ["wdrozenie-crm", "sklepy-internetowe", "aplikacje-webowe-na-zamowienie"],
    en: {
      problem: "The form says an enquiry was sent, yet the sales team sees nothing. A retry may then create two records. Integration work starts with what must happen in both cases.",
      scenario: "A webhook delivers an order. The integration validates the fields and records a stable order ID in the CRM. If delivery repeats, the team still sees a single order. A failed transfer remains visible for recovery.",
      decision: "Use a one-way feed when only one system owns the data. Two-way sync needs an explicit rule for conflicting updates and deletions.",
      caution: "Confirm API access and rate limits with the vendors. Give the connection only the permissions it needs and keep credentials out of support messages.",
      scope: ["Identify the source of each field and the record identifiers.", "Map payloads and validate data using test accounts.", "Implement authorised calls, duplicate handling and retries.", "Make failed transfers visible and agree who reviews them.", "Reconcile source and destination counts after release."],
      check: ["Which two systems should exchange data?", "What triggers the transfer and how quickly must it arrive?", "What should staff do if one system is offline?"],
      result: "An integration with an agreed definition of success and a recovery path. Use the two examples to test a failed form submission and a repeated CRM import.",
      faq: [
        ["Do we have to replace the CRM or ERP?", "Often the current tools have suitable interfaces. I confirm read and write access and check whether an export is enough for less frequent tasks."],
        ["Can you integrate Allegro, BaseLinker, WooCommerce, wholesalers or InPost?", "The options depend on account permissions and vendor APIs. I verify required fields, order states and delivery limits before promising a connection."],
        ["What should an integration brief include?", "Name the systems, the trigger, an example record without personal data, the expected result and the rule for a repeated event."]
      ]
    }
  },
  "widocznosc-w-ai": {
    summary: [
      "Sprawdzam widoczność firmy w odpowiedziach ChatGPT, Gemini i wyszukiwarek. Porządkuję fakty, autorstwo, źródła i opisy wdrożeń dla konkretnych pytań.",
      "Find out how ChatGPT, Gemini and search results describe your business. Make your services, evidence, authorship and source pages easier to verify."
    ],
    price: [
      "Najpierw ustalamy liczbę pytań, rynków, języków i źródeł. Osobno wyceniam poprawki treści, zmiany techniczne i powtórzenie pomiaru.",
      "The initial review depends on queries, markets, languages and sources. Content changes, development and repeated measurements are separate."
    ],
    evidence: [tool("czy-ai-widzi-strone", "ai-crawler-checker", "Sprawdź dostęp robotów do strony", "Test crawler access"), schema],
    related: ["widocznosc-w-internecie", "audyt-seo", "konfiguracja-pomiaru-konwersji"],
    en: {
      problem: "A search assistant may find an old service description or confuse two products. Before changing copy, record the exact question, cited source and misleading detail.",
      scenario: "For a software provider, I compare questions about migration, cost and support. I check the pages cited, whether the same facts appear in both languages and whether a buyer can verify the claim in a project example.",
      decision: "Prioritise missing evidence and inconsistent facts. Publish the date, scope and limitations of each result so someone can check the original work.",
      caution: "Answers vary by system, market and time. A crawler visit, a citation and a customer enquiry are separate observations. None guarantees the others.",
      scope: ["Agree on buyer questions, languages and markets.", "Record observed answers and source URLs when available.", "Inspect access, canonical pages, headings and structured data.", "Improve verifiable claims, author context and links between sources.", "Repeat comparable checks and review referred visits where consent permits."],
      check: ["Which buyer questions matter?", "Where are product details or prices out of date?", "What evidence can you publish with permission?"],
      result: "A question-by-question record of sources, corrections and future checks. The public tools test technical signals, while actual mentions require separate observation.",
      faq: [
        ["What is generative engine optimisation (GEO)?", "It is the work of making facts about a business easy to find, understand and verify in generated answers. It starts with useful, accessible source pages."],
        ["Can you guarantee a ChatGPT or Gemini recommendation?", "No. I can verify claims, improve source material and report observed mentions and visits. The systems choose what to include."]
      ]
    }
  },
  "mvp-dla-startupow": {
    summary: [
      "Buduję MVP dla startupów. Wybieramy jedną potrzebę użytkownika, tworzymy pierwszą wersję produktu i ustalamy, po czym poznać, czy warto ją rozwijać.",
      "Test one important product assumption with a working MVP. Define the first user journey, put it in front of customers and decide what to build next."
    ],
    price: [
      "Największy wpływ na budżet mają logowanie, płatności, integracje i dane potrzebne do testu. Oddzielam koszt sprawdzenia pomysłu od rozbudowy produktu.",
      "Authentication, payments, integrations and the data needed for a useful test shape the budget. The first experiment and a wider rollout have separate scopes."
    ],
    evidence: [study("beatmarket", "BeatMarket i projekt produktu", "BeatMarket product design"), study("cardevo", "Cardevo i zapis po kodzie QR", "Cardevo QR enrolment")],
    related: ["aplikacje-saas", "landing-page", "aplikacje-webowe-na-zamowienie"],
    en: {
      problem: "Building an entire product before learning whether anyone completes the key action makes the first test expensive. Start with the decision that would change your investment.",
      scenario: "A founder wants to know whether a buyer will request a quote from a supplier. We design the request, let one supplier reply and observe whether the buyer comes back to review it. Early matching can remain manual.",
      decision: "Use a landing page or mock-up if that answers the question. Build an MVP when behaviour in a working product is the missing evidence.",
      caution: "Agree what constitutes a useful test and what happens to accounts and user data if you stop the experiment.",
      scope: ["Define the target user and the largest uncertainty.", "Choose one complete action and a way to observe it.", "Prototype the main screens and outline the data model.", "Build the working path with essential administration.", "Review test sessions and decide what to keep, change or remove."],
      check: ["Who can test the first version?", "What would convince you to continue?", "Which steps can a person handle during the test?"],
      result: "A usable first version and explicit criteria for the next decision. BeatMarket and Cardevo illustrate how one product action can shape the interface.",
      faq: [["Should payments be part of the MVP?", "Include them if the question is willingness to pay. If you are testing whether someone understands a workflow, a payment integration can often wait."]]
    }
  },
  "aplikacje-saas": {
    summary: [
      "Projektuję aplikacje SaaS z kontami firm, rolami, planami dostępu i płatnościami. Zobacz, jak sprawdzić separację danych przed uruchomieniem.",
      "Build a SaaS product with company accounts, roles, billing and clear data boundaries. Test the first paid workflow before expanding the platform."
    ],
    price: [
      "Zakres zależy od liczby planów, ról, sposobu rozliczeń i integracji. Abonamenty, hosting, prowizje za płatności i obsługa po starcie to odrębne pozycje.",
      "Plans, roles, billing rules and integrations determine scope. Hosting, subscriptions, transaction fees and support after launch are separate costs."
    ],
    evidence: [study("cardevo", "Cardevo i dostęp do kart", "Cardevo pass enrolment"), crm],
    related: ["mvp-dla-startupow", "integracje-api", "dokonczenie-aplikacji"],
    en: {
      problem: "Once several companies share a product, each needs its own users, data and subscription status. A new customer should be able to start without manual changes to someone else’s account.",
      scenario: "A company signs up for one plan, invites a colleague and uses a paid feature. When payment fails, the agreed access rules apply. Tests verify that another company cannot see or export those records.",
      decision: "Start with one plan, one useful paid feature and a clear cancellation policy. Introduce extra levels when real customers need different entitlements.",
      caution: "Treat separation of customer data as a release condition. Agree on data export, retention, support access and the billing provider before launch.",
      scope: ["Define organisations, membership and subscription states.", "Implement login, roles and data boundaries.", "Build the main product action and account panel.", "Connect billing under the agreed provider rules.", "Test access, usage limits, retries, cancellation and exports."],
      check: ["Does a person or a company pay?", "Which actions does each plan allow?", "What happens when someone leaves a company or cancels?"],
      result: "A first subscription workflow with tested access rules. The examples show account and business application design. Your billing model needs its own implementation.",
      faq: [["Can we sell one plan first?", "Yes. A single offer can still support invitation, renewal, cancellation and export. Those behaviours matter more at launch than a large pricing table."]]
    }
  },
  "program-do-ofertowania": {
    summary: [
      "Tworzę programy do ofertowania dla handlowców. Łączę cenniki, warianty, marże i akceptację rabatów z dokumentem PDF i historią wycen w CRM.",
      "Help sales teams build consistent quotes from price lists, options and discount rules. Generate a checked PDF and retain each version in the CRM."
    ],
    price: [
      "Do wstępnej wyceny potrzebuję wzoru oferty bez danych klienta, kilku reguł i jednego wyjątku. Na koszt wpływają wersjonowanie, integracje i ścieżka akceptacji.",
      "Share an anonymised quote, a few pricing rules and one exception. Version history, integrations and approval steps determine the estimate."
    ],
    evidence: [quote, star],
    related: ["kalkulator-wyceny-na-strone", "wdrozenie-crm", "aplikacja-zamiast-excela"],
    en: {
      problem: "A customer receives an old price or two different totals for the same configuration. Salespeople need an agreed source of prices, a record of changes and rules for exceptions.",
      scenario: "An installer selects a unit, capacity, accessories, labour and travel. A discount above a threshold goes to a manager. The approved version becomes a PDF and is linked to the opportunity in the CRM.",
      decision: "Use a public calculator for an indicative price. Use a sales tool when discounts, margins, expiry dates or approval rules must remain under team control.",
      caution: "Preserve the price list and tax assumptions used for each sent version. Updating a catalogue should never silently rewrite an old offer.",
      scope: ["Map price sources, options and dependencies.", "Define margin rules, discounts and approval thresholds.", "Design the editor, quote numbering and expiry rules.", "Generate PDFs and store the accepted version.", "Compare reference quotes against calculated totals and CRM records."],
      check: ["Who can change prices or approve discounts?", "How many versions does a typical deal need?", "Which fields must appear on the customer document?"],
      result: "A repeatable quoting process with an audit trail. The leasing calculator illustrates calculation rules and StarCars shows the route from an estimate to an enquiry.",
      faq: [
        ["Can it quote air conditioning, windows or solar installations?", "Yes, once we have representative combinations, costs and rules for work that requires a site visit."],
        ["Can it generate an offer PDF?", "Yes. The approved version can include the customer, configuration, price, validity date and agreed terms."],
        ["Will it replace specialist estimating software?", "For standard products, a focused tool may be enough. Keep specialist estimating software when a job requires regulated calculations or detailed industry cost databases."]
      ]
    }
  },
  "konfiguracja-pomiaru-konwersji": {
    summary: [
      "Konfiguruję GA4, Google Tag Manager i konwersje reklam. Sprawdzam zapis formularza, duplikaty oraz działanie pomiaru po zgodzie i po odmowie.",
      "Set up GA4, Google Tag Manager and advertising conversions. Check confirmed submissions, duplicate events and behaviour when consent is declined."
    ],
    price: [
      "Audyt kampanii i analityki kosztuje od 590 zł netto. Naprawę kodu, wdrożenie zdarzeń i połączenie z CRM wyceniam po ustaleniu zakresu.",
      "An advertising and analytics audit starts at PLN 590 net. Code fixes, event implementation and CRM integration are scoped after diagnosis."
    ],
    evidence: [real, tool("tester-meta-pixel", "meta-pixel-checker", "Sprawdź Meta Pixel", "Check Meta Pixel")],
    related: ["audyt-google-ads", "landing-page", "integracje-api"],
    en: {
      problem: "A form can record a click while validation fails or the server rejects the enquiry. Using that click as a sale makes it hard to judge whether a campaign is working.",
      scenario: "I follow a labelled test submission through the form, confirmed save and inbox. I compare a successful attempt with an error and a repeat submission, then check the agreed analytics events under each consent choice.",
      decision: "Use a confirmed save as the enquiry event. Where the CRM supports it, report qualification and closed sales as separate stages.",
      caution: "Exclude names, phone numbers, emails and message content from event parameters. Consent, browser restrictions and reporting delays affect analytics totals.",
      scope: ["Inventory tags, accounts, event names and triggers.", "Define what counts as an enquiry, a qualified lead and a sale.", "Check consent states before enabling measurement.", "Test success, validation failure and duplicate delivery.", "Document expected events and verify processed reports where access permits."],
      check: ["What should the business count?", "Is a successful save distinguishable from a button click?", "Which account owns each tag and who can test the destination?"],
      result: "An event specification, tested configuration and a reconciliation checklist. The Re-Energy case shows why the set of campaigns behind a metric matters.",
      faq: [
        ["What does Google Tag Manager do?", "It manages tags and the conditions that trigger them. I check it for missing events, duplicate triggers and consent handling."],
        ["How do you check a Meta Pixel ID?", "I compare the ID in the authorised Meta account with the site configuration and permitted events. A public checker can only inspect what the page exposes."],
        ["Can you fix incorrect Google Ads conversions?", "I check the linked accounts, the conversion action, its counting rules and what the website sends after a successful transaction."]
      ]
    }
  }
};
