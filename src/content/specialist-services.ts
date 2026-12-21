import { socialPl, type Specialty } from "./specialist-routes";

export type SpecialistService = {
  title: string;
  heading: string;
  intro: string;
  start: string;
  ask: string[];
  options: [string, string][];
  example: string;
  proof: [string, string][];
  steps: string[];
  price: string;
  faq: [string, string][];
  links: [string, string][];
};

export const specialistServices: Record<Specialty, SpecialistService> = {
  agencies: {
    title: "White-label web development in Poland for agencies",
    heading: "Web development for agencies and software houses",
    intro: "Bring in a developer in Poland for a website, CRM, integration or unfinished module. Agree on client contact, code ownership and a small paid pilot.",
    start: "An agency has signed a project and needs a developer to take responsibility for one part. I can join your existing workflow or deliver a defined module. We decide who speaks to the client and whether the work stays under your brand.",
    ask: ["Which part does your team want to delegate?", "Who accepts the deliverable?", "Are there client, NDA or repository restrictions?"],
    options: [
      ["Websites and campaigns", "Implement designs, forms and mobile pages. Check what happens to an enquiry when the visitor leaves the page."],
      ["Applications and integrations", "Add a CRM view, role, report or workflow. Test data imports, permissions and recovery after a failed transfer."],
      ["Calculators and existing code", "Build a quoting module or review a stalled application. Start with one reproducible issue and agree on a test for the repair."]
    ],
    example: "Use the StarCars form to review a partial enquiry. Use the B-CRM example to discuss what should happen when a record arrives twice. These are examples of my work you can assess before a pilot.",
    proof: [["StarCars submission and recovery", "/en/engineering/starcars/"], ["B-CRM import and assignment", "/en/engineering/b-crm/"], ["Engineering work and open source", "/en/engineering/"]],
    steps: ["Send the scope, technology and handover deadline without client secrets.", "Agree on responsibilities, white-label terms, access, NDA, communication and the estimate.", "Start with a paid pilot and one acceptance test.", "Review the changes, release notes and ownership before expanding the engagement."],
    price: "I quote a defined pilot after reviewing the dependencies, existing code and agreed turnaround. Client meetings, ongoing support and responsibility for production releases are scoped explicitly.",
    faq: [
      ["Can you work under our agency’s name?", "Yes, subject to the client agreement and confidentiality terms. We agree who can present the work and who may contact the client."],
      ["Can you work in our repository?", "Yes. Give me the access required for the agreed task, a way to run tests and a named reviewer. We can hand over the change through a pull request."],
      ["Is a long contract required?", "No. A paid pilot can stand alone. We decide on further work once you have seen the delivery."]
    ],
    links: [["Web application rescue", "/en/services/web-app-rescue"], ["Custom quote calculators", "/en/services/quote-calculators"], ["API integration services", "/en/services/api-integration"]]
  },
  provider: {
    title: "Hire a website and CRM developer in Poland",
    heading: "One developer for your website and CRM",
    intro: "Work directly with Kacper Bernecki on a business website, custom CRM or connected enquiry process. Compare projects, briefs and price examples.",
    start: "If you are choosing a supplier, ask them to demonstrate a complete enquiry. Start on a phone, submit the form and check what the salesperson sees. Decide who takes responsibility for the steps in between.",
    ask: ["What should the visitor do?", "What should your team receive?", "Which tools or accounts must stay in your hands?"],
    options: [
      ["A company website", "Make your offer clear, show evidence and let customers call, ask for a quote or place an order. Check the mobile route and the inbox."],
      ["A CRM for your business", "Give each contact an owner, history and next step. Define what different roles can see and test the import on sample data."],
      ["A connected workflow", "Connect the site, calendar, sales queue or documents. Add automation where the team can check the result and handle exceptions."]
    ],
    example: "StarCars shows the path from an import estimate to a callback request. Re-Energy illustrates how the sales team takes over. B-CRM lets you inspect an example sales workflow.",
    proof: [["StarCars vehicle enquiries", "/en/case-studies/starcars"], ["Re-Energy website", "/en/projects/reenergy-strona"], ["B-CRM sales application", "/en/case-studies/b-crm"]],
    steps: ["Describe the customer and one action you want to improve.", "Compare a ready-made option, a focused change and custom development.", "Agree on scope, cost, milestones and acceptance criteria.", "Test the customer journey, then hand over the agreed accounts, documentation and support terms."],
    price: "A business website starts at PLN 3,900 net. A first custom CRM module starts at PLN 12,000 net. Integration, migration and maintenance depend on scope. Domain fees, licences, hosting and advertising spend are separate.",
    faq: [
      ["Can I start without a technical brief?", "Yes. Use the website or CRM checklist and leave unknown items open. An example enquiry usually helps more than a list of technologies."],
      ["How can I compare different proposals?", "Check what each supplier includes for data, content, mobile screens, forms, analytics, licences, ownership and post-launch fixes."],
      ["Do you work remotely?", "Yes. I work in English and Polish and agree on review times and a decision-maker before the project starts."]
    ],
    links: [["Website project brief", "/en/resources/website-brief"], ["CRM implementation brief", "/en/resources/crm-brief"], ["Custom software in Poland", "/en/software-development-poland"]]
  },
  sales: {
    title: "CRM for sales teams | Leads, ownership and follow-up",
    heading: "A CRM your sales team can use from the first call",
    intro: "Bring website, email and advertising enquiries into one sales queue. Assign the next call, record quotations and hand signed jobs to operations.",
    start: "A manager needs to know which enquiries are new, who is responsible and where customers are waiting. A rep needs today’s follow-ups and the last conversation. Those views should describe the same records.",
    ask: ["Which channels generate leads?", "How do you divide them between reps?", "What does operations need after a sale?"],
    options: [
      ["Lead intake", "Map website forms, advertising leads and manual enquiries to one record per case. Define how to treat a repeat enquiry from an existing customer."],
      ["Rep and manager views", "Show assignments, calls due, quote versions and lost reasons. Agree on access to team records, prices and commissions."],
      ["After a contract is signed", "Attach the approved details and create the next task for installation or fulfilment. Record who accepted the handover."]
    ],
    example: "At Re-Energy the workflow connects incoming enquiries to the sales team. The public B-CRM demo uses sample records to show ownership, tasks and reporting. You can also try importing a file twice.",
    proof: [["Re-Energy rollout", "/en/projects/reenergy-crm"], ["Explore the B-CRM demo", "/en/case-studies/b-crm"], ["Test duplicate records", "/en/engineering/b-crm/"]],
    steps: ["Walk through a recent deal from contact to fulfilment.", "Choose one team and the essential stages for a pilot.", "Set roles and import a sample. Confirm the totals with a manager.", "Test handovers, overdue callbacks and reports before a wider launch."],
    price: "A first custom CRM module starts at PLN 12,000 net. A multi-module CRM or web application starts at PLN 25,000 net. Migration, integrations, licences and support are scoped separately.",
    faq: [
      ["Does everyone have to change at once?", "No. Begin with a pilot group and a cutover date. Keep the prior data available for reconciliation."],
      ["Can the CRM support different roles and commissions?", "Yes. Record who can see amounts and how exceptions, cancellations and changes to team membership affect a calculation."],
      ["Can you bring in leads from Facebook or a website?", "Yes, subject to the accounts and interfaces available. I test capture, repeated delivery and which rep should receive each request."],
      ["What if we already have a CRM?", "I check its views, rules and integrations first. A configuration or migration project may solve the problem without new software."]
    ],
    links: [["Prepare a CRM brief", "/en/resources/crm-brief"], ["Implementation and migration", "/en/services/crm-implementation"], ["Estimate CRM return", "/en/tools/crm-roi-calculator"]]
  },
  google: {
    title: "Google Ads management in Poland | Search and lead tracking",
    heading: "Google Ads campaigns for service businesses",
    intro: "Reach people searching for your service. I plan search campaigns, review landing pages and connect confirmed enquiries with your team’s sales process.",
    start: "A business can receive clicks from people looking for jobs, free instructions or a different service. Start with the area you cover, the work you can deliver and the kind of enquiry worth paying for.",
    ask: ["Which service and locations will you advertise?", "What does a qualified enquiry look like?", "Where do you record the outcome of each call?"],
    options: [
      ["Search campaigns", "Group searches by the customer’s intent. Match each group to a relevant page and exclude irrelevant demand. Agree on the service area and budget."],
      ["Existing account review", "Compare search terms, spend, goals, location settings and contact quality. Check whether a recorded conversion reached your team."],
      ["Landing page and CRM", "Test the contact route on mobile. Check consent and measurement, then compare enquiries with appointments, quotes and sales where the data permits."]
    ],
    example: "For an installer working in one region, separate installation requests from maintenance searches. A visitor should see the service area, a relevant project and a way to request a call. The Re-Energy example shows how I separated campaign spend from lead costs on Meta.",
    proof: [["Review the Meta campaign figures", "/en/case-studies/re-energy-meta-ads"], ["Follow a CRM handoff", "/en/projects/reenergy-crm"], ["Estimate a campaign budget", "/en/tools/ad-budget-calculator"]],
    steps: ["Check the offer, margin, capacity and sales cycle.", "Review likely queries, exclusions and location targeting.", "Prepare ads and match each to a landing page.", "Test the form and consent-based conversion events.", "Review actual search terms, qualified leads and costs before expanding."],
    price: "A campaign and analytics audit starts at PLN 590 net. Setup starts at PLN 990 net per channel and management at PLN 1,190 net per month per channel. Your Google media budget, creative work and website changes are separate.",
    faq: [
      ["When is Google Search a good fit?", "When people already search for the service and your margin can support the acquisition cost. If demand is unfamiliar, a small test or a different channel may be better."],
      ["Should I use Google or Meta?", "Search reaches people expressing a need. Meta can introduce an offer to people who have not searched for it. Compare qualified leads and sales on a consistent basis."],
      ["Can a campaign focus on one city?", "Yes. I agree on a service area, location settings and local offer with you. I review where enquiries actually come from before extending coverage."],
      ["Can you guarantee a number of leads?", "No. The budget, competition, season, page and sales process all affect results. We agree on a test budget and review point."],
      ["Can we start with an audit?", "Yes. Read access is enough for the initial review. Changes to live campaigns require an agreed scope."]
    ],
    links: [["Google Ads budget calculator", "/en/tools/google-ads-budget-calculator"], ["Google Ads audit", "/en/services/google-ads-audit"], ["Conversion tracking", "/en/services/conversion-tracking"], ["Campaign landing pages", "/en/services/landing-page-design"]]
  },
  advisor: {
    title: "Business growth partner | Marketing, sales and operations",
    heading: "A business growth partner who also implements the plan",
    intro: "Work directly with Kacper Bernecki to identify where enquiries, time or margin are lost. Compare a one-off review with ongoing operational support.",
    start: "Before buying another tool or increasing spend, follow a recent customer through the business. Check where the work slowed down, what it cost and who had enough information to act.",
    ask: ["Which product or service are you trying to grow?", "Where do opportunities stall?", "Who can make decisions and implement changes?"],
    options: [
      ["Marketing and demand", "Review the offer, customer acquisition costs, advertising and website. Check which channels lead to actual conversations."],
      ["Sales and CRM", "Map assignments, response times, quotes and outcomes. Choose the most important gap to fix with the team."],
      ["Operations and costs", "Review handovers, repeated work, margin and reporting. Define who owns each action and what to measure after the change."]
    ],
    example: "I can work on requirements, implement an agreed technical change or coordinate a supplier. Re-Energy illustrates how acquisition and sales operations connect. B-CRM and ISTO show what an implementation looks like.",
    proof: [["Re-Energy campaign evidence", "/en/case-studies/re-energy-meta-ads"], ["B-CRM sales workflows", "/en/case-studies/b-crm"], ["ISTO’s ordering journey", "/en/projects/isto-kebab-strona"]],
    steps: ["Review the offer, capacity and current numbers.", "Pick a constraint and agree on a measure of progress.", "Set the owner, budget and first change.", "Review the evidence and decide whether to continue, revise or stop."],
    price: "These net starting fees depend on the brands, people, channels and time involved. Media budgets, software and larger development projects are separate. Each plan is agreed in writing.",
    faq: [
      ["Can we begin with one area?", "Yes. A one-off review or a single operational problem is a valid starting point."],
      ["Will you do all the work personally?", "I take responsibility for the scope we agree on. Some changes may need someone on your team or a specialist contractor."],
      ["Do you guarantee growth?", "No. We agree on the work, the hypothesis and a way to evaluate the result. Customer demand and sales outcomes remain uncertain."],
      ["Do the fees cover ads and new systems?", "The fees cover the agreed advisory and implementation time. Media, subscriptions and major builds are separate."],
      ["Does this include formal management of the company?", "The service is advisory and operational. Formal representation, statutory duties and authority to act on behalf of the company need separate legal arrangements."]
    ],
    links: [["Product and business advisory", "/en/business/product-and-business-advisory"], ["Customer acquisition", "/en/customer-acquisition"], ["Sales automation", "/en/services/automation"]]
  },
  social: {
    title: "Social media management for businesses in Poland",
    heading: "Social media management for businesses",
    intro: "Plan the content, short videos and posts your customers need. Connect Instagram and Facebook enquiries with bookings, quotes or a conversation.",
    start: "A person looking at your profile should know what you offer, see a real example and know how to reach you. I start with questions your team hears at the counter, in a call or in a direct message.",
    ask: ["Who are you trying to reach?", "Which photos and videos can you publish?", "Who approves posts and answers messages?"],
    options: [
      ["A clear profile", "Choose the main channel and organise the offer, location, booking links and answers to recurring questions."],
      ["Posts and short video", "Plan recurring formats around real work. Agree on a shooting list, permission to use images, editing and review dates."],
      ["From message to customer", "Assign incoming questions to someone who can help. Connect a booking link, enquiry form or CRM and agree how to evaluate results."]
    ],
    example: "For Gentlemen Barber the focus was communication for a local service in Warsaw. For Jalapeno Kebab in Niemce it was the venue and Meta campaigns. The StarCars videos help explain car imports to a prospective buyer.",
    proof: [["Gentlemen Barber in Warsaw", "/en/projects/gentlemen-social-media"], ["Jalapeno Kebab in Niemce", "/en/projects/jalapeno-marketing"], ["StarCars video and social media", "/en/projects/starcars-filmy-social-media"]],
    steps: ["Review current profiles, customers and enquiries.", "Choose one goal and a manageable publishing schedule.", "Prepare the first set of posts or short videos for approval.", "Compare enquiries, bookings or orders with the effort involved and plan the next set."],
    price: "I estimate the number of channels, formats, filming days, revisions and responsibility for moderation. An ongoing content service is separate from paid campaign management and media spend.",
    faq: [
      ["Can we begin with Instagram or Facebook alone?", "Yes. Choose the channel where customers already ask questions and agree on one goal, such as bookings or qualified quote requests."],
      ["Can we use material filmed on a phone?", "Often. I review a sample, check permissions and agree on framing, sound and a shot list before filming more."],
      ["Can you organise replies to messages?", "Yes. Start with a clear handoff and approved replies. Where account permissions allow it, automate frequent requests and send complex cases to staff."]
    ],
    links: [["Social media automation", "/en/services/social-media-automation"], ["Meta Ads", "/en/meta-ads"], ["A shared inbox", "/en/services/unified-inbox"]]
  }
};

export const socialServicePl: SpecialistService = {
  title: "Prowadzenie social media dla firm | Instagram i Facebook",
  heading: socialPl,
  intro: "Planuję treści, rolki i posty na Instagram i Facebook. Łączę pytania z profilu z rezerwacją wizyty, wyceną lub rozmową z klientem.",
  start: "Osoba, która wchodzi na profil, chce zobaczyć, co oferujesz, jak wygląda efekt i gdzie może zapytać o szczegóły. Zaczynam od pytań, które Twój zespół słyszy w lokalu, przez telefon i w wiadomościach.",
  ask: ["Do kogo chcesz dotrzeć?", "Jakie zdjęcia i filmy możesz opublikować?", "Kto akceptuje posty i odpowiada na wiadomości?"],
  options: [
    ["Czytelny profil", "Wybieramy główny kanał. Porządkujemy opis oferty, lokalizację, linki do rezerwacji i odpowiedzi na częste pytania."],
    ["Posty, rolki i krótkie filmy", "Planujemy cykle pokazujące pracę firmy. Ustalamy listę ujęć, zgody na wykorzystanie wizerunku, montaż i terminy zatwierdzenia materiałów."],
    ["Od wiadomości do klienta", "Ustalamy, kto przejmuje pytania. Łączymy profil z rezerwacją, formularzem albo CRM i wybieramy sposób oceny efektów."]
  ],
  example: "Dla Gentlemen Barber pracowałem nad komunikacją lokalnej usługi w Warszawie. W Jalapeno Kebab w Niemcach liczyły się oferta lokalu i kampanie Meta. Filmy dla StarCars pomagają klientowi zrozumieć import samochodu.",
  proof: [["Gentlemen Barber w Warszawie", "/realizacje/gentlemen-social-media"], ["Jalapeno Kebab w Niemcach", "/realizacje/jalapeno-marketing"], ["Filmy i social media StarCars", "/realizacje/starcars-filmy-social-media"]],
  steps: ["Przeglądam obecne profile i pytania klientów.", "Ustalamy jeden cel i tempo publikacji, które zespół może utrzymać.", "Przygotowuję pierwszą serię postów lub filmów do zatwierdzenia.", "Sprawdzamy zapytania, rezerwacje lub zamówienia w stosunku do nakładu pracy i planujemy kolejną serię."],
  price: "Na cenę wpływają liczba kanałów, rodzaje materiałów, dni zdjęciowe, poprawki i zakres moderacji. Prowadzenie profili wyceniam oddzielnie od obsługi płatnych kampanii i budżetu reklamowego.",
  faq: [
    ["Czy możemy zacząć od samego Instagrama lub Facebooka?", "Tak. Najpierw wybierzmy kanał, w którym klienci już zadają pytania, i jeden cel, np. rezerwacje albo zapytania o wycenę."],
    ["Czy wystarczą nagrania z telefonu?", "Często tak. Oglądam próbkę, sprawdzamy zgody i ustalamy kadry, dźwięk oraz listę ujęć przed kolejnym nagraniem."],
    ["Czy pomożesz w odpowiadaniu na wiadomości?", "Tak. Ustalamy, kiedy rozmowę przejmuje człowiek, i zatwierdzamy treści odpowiedzi. Jeśli uprawnienia konta na to pozwalają, częste pytania można obsłużyć automatycznie."]
  ],
  links: [["Automatyzacja social media", "/automatyzacja-social-media"], ["Reklamy Meta Ads", "/reklamy-meta-ads-dla-firm"], ["Wspólna skrzynka wiadomości", "/integracja-wiadomosci-dla-firm"]]
};
