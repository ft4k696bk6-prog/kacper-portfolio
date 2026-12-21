import type { ServiceKey } from "./service-routes";
import type { Specialty } from "./specialist-routes";

export const examples = {
  "b-crm": ["Proces sprzedaży w B-CRM", "Inside the B-CRM sales process"],
  "b-ai": ["Obsługa zapytań w B-AI", "How B-AI handles enquiries"],
  "re-energy-meta-ads": ["Koszty i wyniki Re-Energy System", "Re-Energy System costs and results"],
  starcars: ["Droga klienta w StarCars", "The StarCars customer journey"],
  motomizer: ["Serwis Motomizer", "The Motomizer website"],
  cardevo: ["Karty mobilne Cardevo", "Cardevo mobile passes"],
} as const;

type Pair = readonly [pl: string, en: string];
type BuyerGuide = {
  slug: string;
  related: readonly (ServiceKey | Specialty)[];
  example: keyof typeof examples;
  title: Pair;
  summary: Pair;
  tip: Pair;
};

// A deliberately small set of articles with a concrete decision, a worked example
// and a complete translation. The full technical catalogue stays discoverable in the UI.
export const buyerGuides: readonly BuyerGuide[] = [
  {
    slug: "jaki-crm-wybrac-dla-malej-firmy",
    related: ["sales", "wdrozenie-crm"],
    example: "b-crm",
    title: ["Jaki CRM wybrać dla małej firmy? 7 kryteriów", "How to choose a CRM for a small business"],
    summary: [
      "Porównaj gotowy CRM, własną aplikację i arkusz. Sprawdź, co kosztują licencje, import danych i praca zespołu w pierwszym roku.",
      "Compare a spreadsheet, a subscription CRM and custom software. Estimate first-year costs including licences, migration and team time."
    ],
    tip: [
      "Weź ostatnie zapytanie. Czy w jednym widoku znajdziesz osobę odpowiedzialną, ustaloną cenę i datę kolejnej rozmowy? Sprawdź to na koncie testowym.",
      "Pick your last enquiry. Can you see who owns it, the price quoted and the date of the next call in one place? Run that test in each trial account."
    ]
  },
  {
    slug: "jak-wybrac-wykonawce-crm",
    related: ["provider", "wdrozenie-crm", "agencies"],
    example: "b-crm",
    title: ["Jak wybrać wykonawcę CRM i porównać oferty?", "How to compare custom CRM development quotes"],
    summary: [
      "Poproś o demonstrację pracy handlowca. Porównaj zakres pierwszej wersji CRM, zasady odbioru, prawa do danych i koszt zmian po starcie.",
      "Ask for a sales demo using a sample enquiry. Compare first-release scope, acceptance criteria, data ownership and support costs."
    ],
    tip: [
      "Poproś każdego wykonawcę o wycenę tej samej zmiany, np. dodania drugiej ścieżki sprzedaży po starcie. Zobacz, kto odpowiada za testy i przeniesienie aktywnych spraw.",
      "Ask each developer to price the same change, such as a second sales pipeline after launch. Find out who tests it and moves the open deals."
    ]
  },
  {
    slug: "crm-zamiast-excela-dla-firmy",
    related: ["aplikacja-zamiast-excela", "wdrozenie-crm"],
    example: "b-crm",
    title: ["Kiedy zamienić Excel na CRM i jak przenieść dane?", "When to replace Excel with a CRM and how to migrate"],
    summary: [
      "Zobacz, kiedy arkusz utrudnia sprzedaż. Przygotuj dane do importu, przypisz właścicieli spraw i sprawdź, czy po migracji nic nie zginęło.",
      "Find out when spreadsheets start holding back sales. Prepare a sample import, keep deal ownership intact and check your CRM data."
    ],
    tip: [
      "Przenieś próbnie 20 otwartych spraw, w tym dwie dla tego samego klienta. Porównaj liczbę spraw i łączną wartość ofert przed importem i po nim.",
      "Trial the migration with 20 open deals, including two for the same customer. Check the deal count and total quoted value before and after the import."
    ]
  },
  {
    slug: "crm-dla-firmy-montazowej-ekip-serwisowych",
    related: ["aplikacje-webowe-na-zamowienie", "sales"],
    example: "b-crm",
    title: ["CRM dla ekip montażowych i serwisu w terenie", "CRM for installers and field service teams"],
    summary: [
      "Połącz sprzedaż z grafikiem ekip. Zobacz, które dane przekazać do zlecenia, jak planować montaże i gdzie zapisywać historię serwisu.",
      "Connect sales to the field schedule. Decide what to include in a work order, how to plan visits and where to keep service history."
    ],
    tip: [
      "Prześledź zmianę terminu montażu. Czy ekipa dostanie nową datę na telefon, a biuro zobaczy potwierdzenie bez kolejnej rozmowy?",
      "Reschedule one installation. Does the new time reach the crew on their phones? Can the office see confirmation without another call?"
    ]
  },
  {
    slug: "automatyzacja-procesow-w-firmie-od-czego-zaczac",
    related: ["integracje-api", "crm-z-ai", "advisor"],
    example: "b-ai",
    title: ["Automatyzacja procesów w firmie. Od czego zacząć?", "Which business process should you automate first?"],
    summary: [
      "Wybierz pierwsze zadanie do automatyzacji. Policz czas pracy, sprawdź wyjątki i zobacz, jak przekazać nowe zapytanie do handlowca.",
      "Choose one repeatable task, calculate the time it takes and plan for exceptions. Follow a sales enquiry from an ad to the right rep."
    ],
    tip: [
      "Przy 40 zgłoszeniach tygodniowo i 3 minutach przepisywania każdego z nich masz 2 godziny pracy do przeanalizowania. Odejmij czas na sprawdzanie wyjątków.",
      "At 40 requests a week and 3 minutes of copying per request, you have 2 hours of work to examine. Subtract the time you will still spend reviewing exceptions."
    ]
  },
  {
    slug: "ile-kosztuje-automatyzacja-obslugi-klienta",
    related: ["chatbot-ai-dla-firm", "wirtualna-recepcjonistka-ai", "integracje-api"],
    example: "b-ai",
    title: ["Ile kosztuje automatyzacja obsługi klienta?", "How much does customer service automation cost?"],
    summary: [
      "Sprawdź, co obejmuje automatyzacja od 1 500 zł netto. Porównaj koszt jednego procesu z obsługą zgłoszeń w kilku systemach i opłatami za narzędzia.",
      "See what a workflow starting at PLN 1,500 before VAT covers. Compare a single process with multi-system support and recurring tool fees."
    ],
    tip: [
      "Podziel ostatnie 30 spraw na proste pytania, zadania wymagające sprawdzenia zamówienia i decyzje człowieka. Każda grupa wymaga innego zakresu wdrożenia.",
      "Split the last 30 requests into simple questions, order lookups and decisions that need a person. Each group calls for a different scope and budget."
    ]
  },
  {
    slug: "meta-ads-jak-poprawic-jakosc-leadow",
    related: ["konfiguracja-pomiaru-konwersji", "crm-z-ai"],
    example: "re-energy-meta-ads",
    title: ["Tanie leady z Meta Ads i mało klientów. Co poprawić?", "Why cheap Meta Ads leads rarely turn into sales"],
    summary: [
      "Sprawdź, gdzie tracisz klientów z Facebooka i Instagrama. Porównaj treść reklamy, pytania w formularzu, czas odpowiedzi i sprzedaż.",
      "Trace lost leads from Facebook and Instagram. Compare ad copy, form questions, response times and the number of sales conversations."
    ],
    tip: [
      "Kampania za 1 000 zł z 50 formularzami i 5 rozmowami kosztuje 200 zł za rozmowę. Przy 25 formularzach i 10 rozmowach ta sama kwota daje 100 zł za rozmowę.",
      "Spend PLN 1,000 for 50 forms and 5 conversations and each conversation costs PLN 200. At 25 forms and 10 conversations, the same spend buys a conversation for PLN 100."
    ]
  },
  {
    slug: "ile-kosztuje-pozyskanie-klienta-z-reklamy",
    related: ["konfiguracja-pomiaru-konwersji", "advisor"],
    example: "re-energy-meta-ads",
    title: ["Ile kosztuje pozyskanie klienta z reklamy?", "How to calculate customer acquisition cost from ads"],
    summary: [
      "Policz koszt zapytania i zdobycia klienta z Google Ads lub Meta Ads. Uwzględnij obsługę kampanii, skuteczność sprzedaży i marżę.",
      "Calculate the cost of a lead and a paying customer from Google or Meta Ads. Account for campaign fees, close rates and margin."
    ],
    tip: [
      "Przykładowo 3 000 zł za reklamę i 1 000 zł za obsługę przy 8 nowych klientach daje 500 zł na klienta przed doliczeniem pracy sprzedawców.",
      "For example, PLN 3,000 of ad spend plus PLN 1,000 in management fees for 8 new customers works out to PLN 500 each before sales labour."
    ]
  },
  {
    slug: "budzet-google-ads-dla-firmy",
    related: ["google", "audyt-google-ads"],
    example: "starcars",
    title: ["Jak obliczyć budżet Google Ads dla jednej usługi?", "How to set a Google Ads test budget for one service"],
    summary: [
      "Zaplanuj pierwszy test w Google Ads. Oszacuj liczbę kliknięć i zapytań, oddziel koszt obsługi kampanii i ustal, kiedy ocenić wynik.",
      "Estimate clicks and enquiries for a small Google Ads test. Separate ad spend from management costs and decide when to review results."
    ],
    tip: [
      "Przykładowo 200 kliknięć po 5 zł kosztuje 1 000 zł. Przy 4% konwersji to 8 zgłoszeń po 125 zł. Sprawdź, ile z nich zmienia się w zamówienia.",
      "For example, 200 clicks at PLN 5 cost PLN 1,000. At a 4% conversion rate, that gives 8 enquiries at PLN 125 each. Check how many become orders."
    ]
  },
  {
    slug: "google-ads-czy-pozycjonowanie-strony-seo",
    related: ["widocznosc-w-internecie", "google", "audyt-seo"],
    example: "starcars",
    title: ["Google Ads czy SEO? Jak wybrać kanał pozyskania klientów", "Google Ads or SEO? Choosing the right search channel"],
    summary: [
      "Porównaj czas do pierwszych zapytań, nakłady na stronę i koszt sprzedaży. Zobacz, jak wykorzystać wyniki Google Ads w planowaniu SEO.",
      "Compare time to first enquiries, website costs and sales from paid and organic search. Learn which Google Ads queries can inform SEO."
    ],
    tip: [
      "Wybierz z kampanii hasła, które przyniosły rozmowy handlowe. Dla każdego sprawdź, czy Twoja strona odpowiada na pytania o koszt, zakres i czas realizacji.",
      "Pick search terms that led to sales calls. For each one, check whether your website answers the buyer’s questions about cost, scope and delivery time."
    ]
  },
  {
    slug: "landing-page-czy-strona-firmowa-do-reklam",
    related: ["landing-page", "opieka-nad-strona", "provider"],
    example: "motomizer",
    title: ["Landing page czy strona firmowa do kampanii reklamowej?", "Landing page or business website for your ad campaign?"],
    summary: [
      "Zdecyduj, czy kierować reklamę na obecną stronę, czy przygotować osobny landing page. Sprawdź ofertę, formularz i pomiar zgłoszeń.",
      "Decide whether an ad needs a dedicated landing page or can use your existing site. Check the offer, enquiry form and conversion tracking."
    ],
    tip: [
      "Otwórz reklamę i stronę obok siebie na telefonie. Jeżeli obiecujesz wycenę konkretnego wariantu, klient powinien od razu trafić na ten wariant i sposób wyceny.",
      "Open the ad and the page side by side on a phone. An ad for a quote on one product variant should take the buyer straight to that variant and the quote request."
    ]
  },
  {
    slug: "reklama-importu-aut-z-usa-jak-znalezc-klientow",
    related: ["kalkulator-wyceny-na-strone", "program-do-ofertowania"],
    example: "starcars",
    title: ["Jak zdobywać klientów na import aut z USA?", "How to attract customers for a US car import business"],
    summary: [
      "Pokaż koszty importu auta, przykładową realizację i prosty formularz. Zobacz, jak kalkulator ułatwia rozmowę z osobą zainteresowaną zakupem.",
      "Show buyers import costs, a sample vehicle and a short enquiry form. See how a cost calculator helps start a conversation about a car."
    ],
    tip: [
      "Przy cenie z aukcji pokaż walutę, założenia transportu i pozycje, które wymagają potwierdzenia. Pozwól wysłać wybrany wariant razem z zapytaniem.",
      "Show the currency, shipping assumptions and items still to be confirmed alongside the auction price. Let buyers include their chosen scenario with the enquiry."
    ]
  },
  {
    slug: "reklamy-oze-facebook-google-jak-zdobyc-leady",
    related: ["konfiguracja-pomiaru-konwersji", "sales"],
    example: "re-energy-meta-ads",
    title: ["Reklamy OZE w Google i na Facebooku. Jak zdobywać leady?", "How to generate solar and heat pump leads online"],
    summary: [
      "Sprawdź, jak połączyć reklamy OZE z kwalifikacją zapytań i pracą handlowców. Zobacz koszty kampanii Re-Energy System i sposób ich liczenia.",
      "Connect renewable energy ads with sales follow-up. Review the Re-Energy System campaign figures and see how cost per lead was calculated."
    ],
    tip: [
      "W Re-Energy System 17 kampanii nastawionych na zapytania przyniosło 2 331 zgłoszeń po średnio 29,79 zł. Koszt jednego zgłoszenia liczymy z wydatków tej grupy kampanii.",
      "At Re-Energy System, 17 lead campaigns generated 2,331 enquiries at PLN 29.79 each on average. The calculation uses the spend on those campaigns alone."
    ]
  },
  {
    slug: "strona-internetowa-czy-facebook-fanpage-dla-firmy",
    related: ["social", "landing-page"],
    example: "motomizer",
    title: ["Strona internetowa czy Facebook dla małej firmy?", "Does a small business need a website or is Facebook enough?"],
    summary: [
      "Porównaj koszt, wiarygodność i sposób pozyskiwania zapytań. Sprawdź, kiedy wystarczy profil na Facebooku i co warto umieścić na własnej stronie.",
      "Compare the costs, trust signals and enquiries you can get from a Facebook page and a website. Decide what to publish on each channel."
    ],
    tip: [
      "Wyślij komuś link do profilu. Sprawdź, czy bez logowania znajdzie aktualną ofertę, różnice między wariantami i sposób zamówienia.",
      "Send a customer the link to your profile. Can they find your current offer, compare variants and request an order without signing in?"
    ]
  },
  {
    slug: "jak-zdobyc-klientow-dla-firmy-uslugowej",
    related: ["advisor", "social", "google"],
    example: "re-energy-meta-ads",
    title: ["Jak zdobyć klientów dla firmy usługowej?", "How to get customers for a service business"],
    summary: [
      "Wybierz usługę z dobrą marżą i kanał dotarcia do klientów. Sprawdź, co dzieje się po pierwszym zapytaniu i jak mierzyć liczbę zleceń.",
      "Choose a profitable service, decide where to reach prospects and follow each enquiry to a booked job. See what to measure along the way."
    ],
    tip: [
      "Wróć do 10 ostatnich wycen. Przy każdej zapisz źródło zapytania, czas odpowiedzi, decyzję klienta i wartość zlecenia. Zobacz, gdzie urywają się rozmowy.",
      "Take your last 10 quotes. Record the source, response time, decision and order value for each one. Check where the conversations stopped."
    ]
  },
  {
    slug: "linkedin-ads-kiedy-maja-sens-dla-b2b",
    related: ["social", "advisor"],
    example: "cardevo",
    title: ["Kiedy LinkedIn Ads opłaca się w sprzedaży B2B?", "When do LinkedIn Ads make sense for B2B sales?"],
    summary: [
      "Oceń wartość kontraktu, wybierz osoby biorące udział w zakupie i ustal koszt umówionej rozmowy przed uruchomieniem kampanii LinkedIn Ads.",
      "Assess deal value, identify the people involved in buying and set a target cost per meeting before you launch a LinkedIn Ads campaign."
    ],
    tip: [
      "Jeśli możesz wydać 2 000 zł na nowego klienta, a co piąte spotkanie kończy się podpisaniem umowy, na jedno spotkanie przypada maksymalnie 400 zł kosztów pozyskania.",
      "If you can spend PLN 2,000 to win a customer and one in five meetings leads to a signed contract, your total acquisition budget per meeting is PLN 400."
    ]
  }
];

export function buyerGuide(slug: string) {
  return buyerGuides.find(guide => guide.slug === slug);
}

export const guidePath = (slug: string, en: boolean) => (en ? "/en/guides/" : "/poradniki/") + slug;
