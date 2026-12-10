import { growthHubPath, growthSlugs } from "./business-growth-routes";

export type GrowthLanguage = "pl" | "en";

type GrowthCopy = {
  slug: string;
  title: string;
  description: string;
  lead: string;
  audience: string;
  outputs: readonly string[];
  firstStep: string;
  proof: { href: string; title: string; note: string };
  faq: readonly { q: string; a: string }[];
};

export type GrowthOffer = { id: string; pl: GrowthCopy; en: GrowthCopy };

export const growthOffers: readonly GrowthOffer[] = [
  {
    id: "brand",
    pl: {
      slug: growthSlugs.brand.pl,
      title: "Strategia i budowanie marki",
      description: "Pozycjonowanie marki, propozycja wartości i komunikacja oferty dla firm. Ustal, do kogo mówisz, czym się wyróżniasz i co pokazać na stronie.",
      lead: "Pomagam nazwać, komu Twoja firma naprawdę pomaga, dlaczego klient miałby wybrać właśnie ją i jak przekazać to jednym zdaniem na stronie, w ofercie i w rozmowie sprzedażowej.",
      audience: "Dla właścicieli firm, które mają działającą usługę lub produkt, ale ich oferta brzmi tak samo jak oferty konkurencji. Także dla zespołów, które chcą uporządkować przekaz przed nową stroną.",
      outputs: ["Mapa odbiorców i tego, z czym faktycznie przychodzą.", "Pozycjonowanie, główna obietnica marki i dowody, które można pokazać klientowi.", "Przykładowy pierwszy ekran strony, opis oferty i wskazówki do dalszej komunikacji."],
      firstStep: "Podeślij obecną ofertę i dwa przykłady klientów, których chcesz częściej pozyskiwać. Zakres i wycenę ustalimy po sprawdzeniu, czy potrzebujesz nowego pozycjonowania, czy uporządkowania istniejącej komunikacji.",
      proof: { href: "/case-studies/motomizer", title: "Motomizer: produkt, marka i e-commerce", note: "Przykład połączenia propozycji produktu z jego prezentacją w sklepie." },
      faq: [
        { q: "Czy to jest projekt logo?", a: "Nie zaczynam od logo. Strategia mówi, co marka ma komunikować i komu. Projekt identyfikacji wizualnej można wycenić osobno." },
        { q: "Czy pomożesz odświeżyć istniejącą markę?", a: "Tak. Najpierw oddzielam elementy, które już są rozpoznawalne i działają, od komunikatów, które utrudniają zrozumienie oferty." },
      ],
    },
    en: {
      slug: growthSlugs.brand.en,
      title: "Brand strategy and positioning",
      description: "Clarify who your brand is for, what sets it apart and how to communicate that on your website, in proposals and in sales conversations.",
      lead: "I help you identify who your business serves best, why customers should choose it and how to convey that clearly on your website, in a proposal and in a sales conversation.",
      audience: "For owners with a working product or service whose pitch sounds like everyone else's, and for teams that want to clarify their message before commissioning a new website.",
      outputs: ["A map of your buyers and the problems that bring them to you.", "A positioning statement, core promise and proof you can show customers.", "A sample website opening, offer description and guidance for future messaging."],
      firstStep: "Send me your current offer and two examples of customers you would like to attract more often. Scope and pricing depend on whether you need new positioning or a clearer version of your existing message.",
      proof: { href: "/en/projects/motomizer-marka", title: "Motomizer: product, brand and e-commerce", note: "An example of connecting a product's proposition with how it is presented in a shop." },
      faq: [
        { q: "Is this a logo design service?", a: "I do not start with the logo. Strategy defines what the brand should say and to whom. Visual identity can be scoped separately." },
        { q: "Can you help refine an existing brand?", a: "Yes. I first separate what people already recognise and value from messaging that makes the offer harder to understand." },
      ],
    },
  },
  {
    id: "launch",
    pl: {
      slug: growthSlugs.launch.pl,
      title: "Wprowadzenie produktu na rynek",
      description: "Plan wejścia produktu na rynek: pierwsi odbiorcy, oferta, landing page, demo i pomiar zainteresowania przed większym wydatkiem.",
      lead: "Pomagam przejść od produktu, który działa w środku, do oferty, którą da się pokazać pierwszym odbiorcom. Najpierw wybieramy jeden segment i jedno działanie klienta, a dopiero potem dokładamy kolejne kanały.",
      audience: "Dla osób z prototypem, gotową usługą lub nową linią produktów, które chcą sprawdzić, czy klient rozumie ofertę, potrafi użyć produktu i jest gotów zrobić następny krok.",
      outputs: ["Pierwszy segment, oferta startowa i hipoteza do sprawdzenia.", "Plan landingu, demonstracji i obsługi zapytań z opcją wdrożenia.", "Prosty pomiar: od wejścia przez próbę produktu do konkretnego zapytania lub zamówienia."],
      firstStep: "Pokaż prototyp, produkt albo obecną ofertę. Wycena zależy od tego, czy potrzebujesz planu i testu komunikatu, czy także strony, integracji i obsługi pilotażu.",
      proof: { href: "/case-studies/cardevo", title: "Cardevo: od oferty do demonstracji w Wallet", note: "Mój udział obejmował ofertę, strony produktowe i demonstracje branżowe; platforma powstawała zespołowo." },
      faq: [
        { q: "Czy na start potrzebuję budżetu reklamowego?", a: "Niekoniecznie. Gdy oferta nie była jeszcze sprawdzana, rozmowy z odbiorcami i działająca demonstracja mogą być lepszym pierwszym testem." },
        { q: "Czy wdrożenie obejmuje też stronę lub CRM?", a: "Może obejmować, jeśli to potrzebne do pilotażu. Stronę, integracje i wydatki reklamowe wyceniamy i ustalamy osobno." },
      ],
    },
    en: {
      slug: growthSlugs.launch.en,
      title: "Product launch and go-to-market",
      description: "Plan a product launch around an initial audience, an offer, a landing page or demo, and a way to measure interest before committing more budget.",
      lead: "I help turn a working product into an offer you can put in front of your first customers. We choose one audience and one action to measure before adding more channels.",
      audience: "For founders and teams with a prototype, a service or a new product line who want to see whether people understand it, can use it and are willing to take the next step.",
      outputs: ["An initial segment, a launch offer and a hypothesis to test.", "A plan for the landing page, demo and enquiry workflow, with implementation as an option.", "A simple way to track the journey from landing on the page to trying the product or making an enquiry or order."],
      firstStep: "Show me the prototype, product or current offer. Pricing depends on whether you need a plan and a messaging test or also a website, integrations and a pilot workflow.",
      proof: { href: "/en/case-studies/cardevo", title: "Cardevo: from the offer to a Wallet demo", note: "I worked on the offer, product pages and industry demos; the platform itself was a team effort." },
      faq: [
        { q: "Do I need an advertising budget to start?", a: "Not necessarily. If the offer has not yet been tested, conversations with potential buyers and a working demo can be a better first test." },
        { q: "Can you also build the landing page or CRM workflow?", a: "Yes, if the pilot calls for it. Website work, integrations and media spend are agreed and priced separately." },
      ],
    },
  },
  {
    id: "advisory",
    pl: {
      slug: growthSlugs.advisory.pl,
      title: "Doradztwo produktowe i biznesowe",
      description: "Praktyczna konsultacja dla właścicieli firm: analiza oferty, procesu sprzedaży, kosztów i wybór następnego wdrożenia.",
      lead: "Pomagam właścicielom firm zdecydować, co poprawić najpierw: ofertę, sposób pozyskiwania zapytań, obsługę sprzedaży czy narzędzie, które ma zdjąć z zespołu powtarzalną pracę.",
      audience: "Dla firm, które mają kilka pomysłów na rozwój i potrzebują decyzji o kolejności działań, zamiast kolejnej listy usług albo kupowania narzędzi na zapas.",
      outputs: ["Mapa jednego procesu: gdzie pojawia się koszt, opóźnienie lub utrata szansy.", "Porównanie możliwych działań według pracochłonności, ryzyka i sposobu pomiaru.", "Lista najbliższych kroków i warunek, po którym warto kontynuować, zmienić kierunek albo przerwać."],
      firstStep: "Opisz jedną decyzję, która Cię blokuje, i pokaż dane, które już masz. Zakres konsultacji i ewentualnego wykonania ustalimy osobno po diagnozie.",
      proof: { href: "/realizacje/reenergy-crm", title: "Re-Energy: od zgłoszenia do działania handlowca", note: "Przykład przełożenia problemu operacyjnego na jasny proces i działające narzędzie." },
      faq: [
        { q: "Czy konsultacja obejmuje inwestycję w firmę?", a: "Nie. To wsparcie operacyjne i produktowe. Nie oferuję finansowania, pośrednictwa w pozyskiwaniu kapitału ani doradztwa inwestycyjnego." },
        { q: "Czy po konsultacji muszę zamawiać wdrożenie?", a: "Nie. Możesz wykonać plan samodzielnie, z własnym zespołem albo zlecić mi wybrane prace po osobnym ustaleniu zakresu." },
      ],
    },
    en: {
      slug: growthSlugs.advisory.en,
      title: "Product and business advisory",
      description: "Practical advice for business owners: review your offer, sales workflow and operating costs, then choose what to tackle next.",
      lead: "I help business owners decide what to improve first: the offer, the way enquiries come in, the sales workflow or the tool that could take repetitive work off the team's plate.",
      audience: "For businesses with several ideas for growth that need to decide what to do first, rather than buying another tool or commissioning a long list of disconnected tasks.",
      outputs: ["A map of one workflow, showing where cost, delay or missed opportunities arise.", "A comparison of your options by effort, risk and how you can measure the effect.", "A short plan with a clear condition for continuing, changing course or stopping."],
      firstStep: "Describe one decision you are stuck on and share the data you already have. The consultation and any implementation work are scoped separately after diagnosis.",
      proof: { href: "/en/projects/reenergy-crm", title: "Re-Energy: from an enquiry to a salesperson's next action", note: "An example of turning an operational problem into a clear workflow and a working tool." },
      faq: [
        { q: "Does this include investing in my business?", a: "No. This is operational and product support. I do not provide financing, raise capital on your behalf or offer investment advice." },
        { q: "Do I have to hire you for implementation afterwards?", a: "No. You can use the plan on your own, hand it to your team or commission selected work separately." },
      ],
    },
  },
];

export { growthHubPath } from "./business-growth-routes";
export const growthOfferPath = (offer: GrowthOffer, lang: GrowthLanguage) => `${growthHubPath(lang)}/${offer[lang].slug}`;
export const findGrowthOffer = (slug: string, lang: GrowthLanguage) => growthOffers.find(offer => offer[lang].slug === slug);
