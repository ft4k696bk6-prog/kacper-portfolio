import type { GuideCategorySlug } from "../lib/guide-directory";

type Snippet = { title?: string; description?: string };
type LocalCopy = { pl?: Snippet; en?: Snippet };

// These are concise search labels for long headlines and introductions.
// The complete question and the original source remain in the article.
const searchCopy: Record<string, LocalCopy> = {
  "art-176-ksh-swiadczenia-niepieniezne-wspolnika": { pl: { title: "Art. 176 KSH i świadczenia niepieniężne wspólnika" }, en: { title: "Shareholder services under Article 176 of the Polish KSH" } },
  "asystent-ai-wymysla-projekty-portfolio": { pl: { title: "Jak ograniczyć błędne odpowiedzi asystenta o portfolio?" } },
  "audyt-google-ads-checklista": { pl: { title: "Audyt Google Ads krok po kroku. Lista kontrolna" } },
  "audyt-marketingu-i-sprzedazy": { pl: { title: "Jak przeprowadzić audyt marketingu i sprzedaży?" } },
  "co-mozna-zautomatyzowac-w-malej-firmie": { pl: { title: "Co warto zautomatyzować w małej firmie?" } },
  "co-to-jest-long-tail-seo": { pl: { title: "Czym są frazy z długiego ogona w SEO?" } },
  "conversions-api-event-match-quality-spada": { pl: { title: "Dlaczego spada Event Match Quality w Conversions API?" } },
  "crm-admin-role-possible-bypass-endpoint": { pl: { title: "Jak sprawdzić uprawnienia administratora w CRM?" } },
  "crm-czy-excel-do-kontaktow": { pl: { title: "Kontakty w Excelu czy w CRM? Kryteria wyboru" } },
  "crm-dla-branzy-uslugowej-co-powinien-miec": { en: { title: "Which CRM features do service businesses need?" } },
  "crm-filtr-przypisania-nieaktualna-lista": { pl: { title: "Dlaczego filtr opiekuna w CRM pokazuje nieaktualną listę?" } },
  "crm-google-drive-zalaczniki-token-wygasl": { pl: { title: "Google Drive w CRM. Co sprawdzić po wygaśnięciu tokenu?" } },
  "crm-lead-stage-history-missing": { pl: { title: "CRM nie zapisuje historii zmiany etapu sprzedaży" } },
  "crm-licznik-leadow-nie-zgadza-sie-z-lista": { pl: { title: "Dlaczego licznik w CRM różni się od liczby zgłoszeń?" } },
  "crm-phone-e164-invalid-country-code": { pl: { title: "Jak poprawić numer kierunkowy i format E.164 w CRM?" } },
  "crm-pliki-klienta-widoczne-dla-nieuprawnionej-osoby": { pl: { title: "Jak ograniczyć dostęp do plików klienta w CRM?" } },
  "dlaczego-firma-nie-ma-klientow": { pl: { title: "Dlaczego firma nie zdobywa klientów?" } },
  "dlaczego-reklamy-przestaly-dzialac": { pl: { title: "Dlaczego skuteczne wcześniej reklamy przestały działać?" } },
  "duplicate-title-description-podstrony-uslug": { pl: { title: "Powtarzające się tytuły i opisy SEO na stronach usług" } },
  "facebook-vs-instagram-reklamy-firmy": { en: { title: "Should your business advertise on Facebook or Instagram?" } },
  "formularz-meta-ads-czy-landing-page": { pl: { title: "Formularz Meta Ads czy osobny landing page?" } },
  "google-ads-nie-dziala-co-sprawdzic": { pl: { title: "Google Ads bez wyników. Co sprawdzić w kampanii?" } },
  "google-ads-nie-wyswietla-reklam": { pl: { title: "Dlaczego Google Ads nie wyświetla reklam?" } },
  "google-business-weryfikacja-wideo-brak-filmu": { pl: { title: "Brak filmu w weryfikacji Profilu Firmy w Google" } },
  "google-drive-integracja-cofniete-uprawnienia": { pl: { title: "Co zrobić po cofnięciu uprawnień do Google Drive?" } },
  "google-mobile-friendly-test-nie-dziala-jak-sprawdzic-strone-mobilna": { pl: { title: "Jak sprawdzić stronę po zamknięciu Mobile-Friendly Test?" } },
  "google-optimize-nie-dziala-alternatywy-testy-ab": { pl: { title: "Jak prowadzić testy A/B po zamknięciu Google Optimize?", description: "Jak testować wersje strony po zamknięciu Google Optimize? Ustal cel, przypisz wariant i sprawdź, czy zmiana zwiększyła liczbę zapytań." } },
  "google-podstrony-bez-linkow-wewnetrznych-diagnostyka": { pl: { title: "Jak wykryć podstrony bez linków wewnętrznych?" } },
  "google-search-console-nieprawidlowy-adres-mapy-witryny": { pl: { title: "Nieprawidłowy adres mapy witryny w Search Console" } },
  "google-strona-nie-jest-zaindeksowana": { pl: { title: "Dlaczego Google nie indeksuje strony?" } },
  "google-wykryto-ale-nie-zindeksowano": { pl: { title: "Co oznacza wykrycie strony bez indeksacji w Google?" } },
  "ile-kosztuje-lead-z-facebook-ads": { pl: { title: "Ile kosztuje pozyskanie kontaktu z Facebook Ads?" } },
  "ile-kosztuje-reklama-google-ads": { pl: { title: "Ile kosztuje kampania Google Ads dla firmy?" } },
  "ile-postow-miesiecznie-dla-firmy": { pl: { title: "Ile postów miesięcznie publikować na profilu firmy?" } },
  "integracja-crm-z-google-ads": { pl: { title: "Połączenie CRM z Google Ads i pomiar sprzedaży" } },
  "jak-dobrac-slowa-kluczowe-google-ads": { pl: { title: "Jak dobrać słowa kluczowe do kampanii Google Ads?" } },
  "jak-mierzyc-konwersje-reklam": { pl: { title: "Jak mierzyć konwersje z kampanii reklamowych?" } },
  "jak-napisac-teksty-na-strone-firmowa": { pl: { title: "Jak napisać teksty na stronę firmową?" } },
  "jak-obnizyc-koszty-administracyjne": { pl: { title: "Jak obniżyć koszty administracyjne w firmie?" } },
  "jak-odzyskac-utraconych-klientow": { pl: { description: "Ustal, którzy klienci przestali wracać, poznaj przyczynę i zaplanuj kontakt zgodny z ich zgodą i oczekiwaniami." } },
  "jak-poprawic-pozycje-w-google": { pl: { title: "Jak poprawić pozycję strony w Google?" } },
  "jak-poprawic-strone-internetowa-firmy": { pl: { title: "Co poprawić na stronie internetowej firmy?" } },
  "jak-sprawdzic-czy-reklama-sie-oplaca": { pl: { title: "Jak sprawdzić, czy reklama się opłaca?" } },
  "jak-sprzedawac-wiecej-stalym-klientom": { pl: { title: "Jak zwiększyć sprzedaż wśród stałych klientów?" } },
  "jak-uporzadkowac-procesy-w-firmie": { pl: { title: "Jak uporządkować procesy w firmie?" } },
  "jak-ustawic-meta-ads-krok-po-kroku": { en: { title: "How to set up a Meta Ads campaign for your business" } },
  "jak-wdrozyc-ai-chatbot-na-stronie": { pl: { title: "Jak wdrożyć chatbota na stronie firmy?" } },
  "jak-wykorzystac-ai-w-marketingu": { pl: { description: "Jak wykorzystać narzędzia do analizy zapytań, przygotowania treści i oceny kampanii? Sprawdź, co musi zweryfikować człowiek." } },
  "jak-zdobyc-wiecej-klientow": { pl: { title: "Jak zdobyć więcej klientów przy obecnym budżecie?" } },
  "jak-zmierzyc-prace-handlowcow": { pl: { title: "Jak ocenić wyniki pracy handlowców?" } },
  "jak-zrobic-audyt-reklam-meta-ads": { pl: { title: "Audyt reklam Meta Ads krok po kroku" } },
  "jak-zrobic-audyt-strony-internetowej": { pl: { title: "Jak zrobić audyt strony internetowej firmy?" } },
  "jak-zrobic-strone-pod-seo": { pl: { title: "Jak przygotować stronę internetową pod SEO?" } },
  "jak-zwiekszyc-rentownosc-firmy": { pl: { title: "Jak poprawić rentowność firmy?" } },
  "jak-zwiekszyc-ruch-na-stronie": { pl: { title: "Jak zwiększyć wartościowy ruch na stronie?" } },
  "jak-zwiekszyc-sprzedaz-w-firmie": { pl: { title: "Jak znaleźć miejsce, w którym firma traci sprzedaż?" } },
  "jak-zwiekszyc-sprzedaz-w-malej-firmie": { pl: { title: "Jak zwiększyć sprzedaż w małej firmie?" } },
  "kiedy-vat-8-budownictwo-oze-klimatyzacja-fryzjer": { pl: { title: "Kiedy stosuje się 8% VAT w usługach?", description: "Kiedy warto sprawdzić możliwość zastosowania 8% VAT w budownictwie, przy instalacjach i w usługach? Przykłady i pytania do księgowego." }, en: { title: "When can Polish service providers apply 8% VAT?" } },
  "konsultant-rozwoju-biznesu-czym-sie-zajmuje": { pl: { title: "W czym pomaga konsultant rozwoju biznesu?" } },
  "marketing-firmy-nie-przynosi-efektow": { pl: { title: "Jak sprawdzić, dlaczego marketing firmy nie przynosi efektów?" } },
  "meta-ads-budget-spent-no-impressions": { pl: { description: "W Meta Ads widać wydatki, ale liczba wyświetleń wynosi zero. Sprawdź daty, filtry, poziom raportu i ustawienia dostarczania reklam." } },
  "meta-ads-campaign-schedule-timezone": { pl: { title: "Jak sprawdzić harmonogram i strefę czasową w Meta Ads?" } },
  "meta-ads-creative-text-overlay-crop": { pl: { title: "Gdy tekst reklamy jest ucięty w podglądzie Meta Ads" } },
  "meta-ads-utm-nie-zapisuje-sie-crm": { pl: { title: "Dlaczego CRM nie zapisuje parametrów UTM z Meta Ads?" } },
  "meta-adset-no-delivery-learning-limited": { pl: { title: "Co oznacza ograniczone uczenie się zestawu reklam Meta?" } },
  "meta-brak-uprawnien-konto-reklamowe": { pl: { title: "Brak uprawnień do konta reklamowego Meta" } },
  "meta-capi-test-event-code-no-events": { pl: { title: "Test Conversions API bez zdarzeń w Meta Ads" } },
  "meta-istniejacy-formularz-nie-ma-na-liscie": { pl: { title: "Formularz Meta Ads zniknął z listy. Gdzie go szukać?" } },
  "meta-lead-ads-formularz-jest-crm-pusty": { pl: { title: "Formularz Meta Lead Ads ma zgłoszenia, ale CRM jest pusty" } },
  "meta-leadform-privacy-policy-missing": { pl: { title: "Jak dodać politykę prywatności do formularza Meta Ads?" } },
  "meta-leady-tanie-ale-nie-jakosciowe": { pl: { title: "Tanie kontakty z Meta Ads. Jak ocenić ich jakość?" } },
  "meta-nie-widze-strony-w-menadzerze-reklam": { pl: { title: "Brak dostępu do strony w Menedżerze reklam Meta" } },
  "meta-nieopublikowane-zmiany-reklamy": { pl: { title: "Nieopublikowane zmiany w Meta Ads. Co sprawdzić?" } },
  "meta-pixel-capi-brak-zdarzen": { pl: { title: "Brak zdarzeń z Meta Pixel i Conversions API" } },
  "meta-reklama-aktywna-nie-wydaje-budzetu": { pl: { description: "Aktywna reklama Meta nie wydaje budżetu. Sprawdź harmonogram, rozliczenia, stawki i grupę odbiorców, zanim zmienisz kampanię." } },
  "meta-reklama-edycja-tekstu-brak-efektu": { pl: { title: "Dlaczego reklama Meta pokazuje tekst sprzed edycji?" } },
  "meta-reklama-facebook-ale-nie-instagram": { pl: { title: "Reklama działa na Facebooku, ale nie na Instagramie" } },
  "meta-reklama-przygotowywanie-po-weryfikacji": { pl: { title: "Reklama Meta nadal w przygotowaniu po weryfikacji" } },
  "meta-reklamy-poza-wybranym-miastem": { pl: { title: "Dlaczego reklama Meta dociera poza wybrane miasto?" } },
  "meta-strona-facebook-nie-widoczna-w-reklamie": { pl: { title: "Jak wybrać brakującą stronę Facebooka w reklamie Meta?" } },
  "meta-webhook-test-only-real-leads": { pl: { title: "Webhook Meta odbiera tylko zgłoszenia testowe" } },
  "meta-weryfikacja-reklamy-trwa-za-dlugo": { pl: { title: "Przedłużająca się weryfikacja reklamy Meta" } },
  "mobile-horizontal-scroll-css": { pl: { title: "Jak usunąć poziome przewijanie strony na telefonie?" } },
  "mobile-menu-biale-tlo-zmiana-stylu": { pl: { title: "Skąd bierze się białe tło w menu mobilnym?" } },
  "mobile-viewport-przeskakuje-przewijanie": { pl: { title: "Dlaczego strona przeskakuje przy przewijaniu na telefonie?" } },
  "najem-prywatny-rzeczy-i-faktura-b2b-do-spolki": { pl: { title: "Najem majątku spółce i rozliczenia z własną JDG" }, en: { title: "Renting assets and billing your own company in Poland" } },
  "od-pomyslu-do-firmy-pierwsze-kroki": { pl: { title: "Jak sprawdzić pomysł na firmę przed pierwszą sprzedażą?" }, en: { title: "Testing a business idea before the first sale" } },
  "partner-w-rozwoju-biznesu-czy-agencja": { pl: { title: "Partner w rozwoju biznesu czy agencja marketingowa?" } },
  "pixel-dwukrotne-zliczanie-potwierdzenie": { pl: { title: "Jak sprawdzić podwójne zakupy w raporcie Meta?" } },
  "prompty-ai-dla-handlowcow": { pl: { title: "Prompty dla handlowców do kwalifikacji zapytań i ofert" } },
  "reklama-firmy-budowlanej-facebook-czy-google": { pl: { title: "Facebook czy Google Ads dla firmy budowlanej?" } },
  "reklamy-dla-firmy-lokalnej-co-wybrac": { pl: { title: "Google, Facebook czy Instagram dla lokalnej firmy?" }, en: { title: "Which ad channel should a local business choose?" } },
  "reklamy-facebook-nie-dzialaja": { pl: { title: "Dlaczego reklamy na Facebooku nie dają wyników?" } },
  "reklamy-instagram-nie-dzialaja": { pl: { title: "Co sprawdzić, gdy reklama na Instagramie nie działa?" } },
  "reklamy-meta-nie-dzialaja": { pl: { title: "Jak znaleźć przyczynę problemu z reklamami Meta?" } },
  "seo-404-internal-links-broken": { pl: { description: "Jak znaleźć linki wewnętrzne, które zwracają błąd 404? Porównaj adres docelowy z opublikowaną stroną i sprawdź poprawkę." } },
  "seo-article-schema-jsonld": { pl: { title: "Jak sprawdzić dane strukturalne Article w JSON-LD?" } },
  "seo-firma-dziala-cala-polska-uslugi": { pl: { title: "Jak pozycjonować usługi w całej Polsce?" } },
  "seo-google-jsonld-parse-error": { pl: { title: "Błąd odczytu JSON-LD w Google. Jak go poprawić?" } },
  "seo-google-pagination-canonical": { pl: { title: "Adresy kanoniczne i indeksowanie paginacji w Google" } },
  "seo-google-soft-404": { pl: { description: "Co oznacza błąd soft 404? Sprawdź odpowiedź HTTP, zawartość strony i to, co Google widzi pod danym adresem." } },
  "seo-mobile-viewport-clipped-text": { pl: { title: "Tekst ucięty na telefonie. Jak sprawdzić obszar widoku?" } },
  "seo-noindex-canonical-conflicting": { pl: { title: "Jak rozwiązać konflikt noindex i adresu kanonicznego?" } },
  "seo-podstrony-miasta-duplikat-tresci": { pl: { title: "Jak uniknąć powielania treści na stronach miast?" } },
  "seo-search-console-property-url-prefix": { pl: { title: "Prefiks adresu URL w Google Search Console" } },
  "seo-sitemap-xml-invalid-namespace": { pl: { title: "Nieprawidłowa przestrzeń nazw XML w mapie witryny" } },
  "spadek-klikniec-bez-spadku-wyswietlen": { pl: { title: "Mniej kliknięć przy stałej liczbie wyświetleń w Google" } },
  "strona-mobile-uciete-zdjecia-object-fit": { pl: { title: "Dlaczego zdjęcie na telefonie jest ucięte? CSS object-fit" } },
  "targetowanie-posrednie-meta-ads-pomysly": { pl: { title: "Jak podejść do targetowania pośredniego w Meta Ads?" } },
  "tiktok-ads-dla-firm-jak-zaczac": { en: { title: "How to start advertising a business on TikTok" } },
  "vat-b2b-czy-b2c-przyklad-przed-rejestracja": { en: { title: "VAT for B2B and B2C sales before registration in Poland" } },
  "wykonczeniowka-pkd-2025-55-ryczalt-vat-8": { en: { title: "Polish activity codes and tax rules for finishing work" } },
  "zwrot-vat-8-23-przyklad-50000": { pl: { title: "Zwrot VAT przy stawkach 8% i 23%. Przykład na 50 000 zł" }, en: { title: "A PLN 50,000 example of a VAT refund at 8% and 23%" } },
};

export function guideSearchCopy(slug: string, en: boolean): Snippet | undefined {
  return searchCopy[slug]?.[en ? "en" : "pl"];
}

type Topic = {
  title: readonly [pl: string, en: string];
  summary: readonly [pl: string, en: string];
  next: readonly GuideCategorySlug[];
};

const topics: Partial<Record<GuideCategorySlug, Topic>> = {
  "ai-w-firmie": {
    title: ["Automatyzacja w firmie i praca z dokumentami", "Business automation and document workflows"],
    summary: [
      "Jak wdrożyć automatyzację, przygotować instrukcje i sprawdzić wyniki? Poradniki z przykładami z obsługi klientów i sprzedaży.",
      "Learn how to handle documents, prepare instructions and check a reply before it reaches a customer. Includes examples for sales and support."
    ],
    next: ["automatyzacje", "crm-leady", "rozwoj-firmy"],
  },
  "automatyzacje": {
    title: ["Automatyzacja procesów i integracje w firmie", "Business process automation and system integrations"],
    summary: [
      "Zobacz, jak połączyć formularz z CRM, ustalić kolejność prac i sprawdzić, czy nowe zapytanie trafiło do właściwej osoby.",
      "Learn how to connect an enquiry form to a CRM, choose a first workflow and check whether the right person receives each new request."
    ],
    next: ["crm-leady", "ai-w-firmie", "formularze-api"],
  },
  "biznes-podatki": {
    title: ["VAT i koszty prowadzenia firmy. Przykłady obliczeń", "VAT and operating costs for businesses in Poland"],
    summary: [
      "Sprawdź na przykładach, jak stawki VAT, zakupy i sprzedaż wpływają na rozliczenia firmy. Zobacz, co warto ustalić z księgowym.",
      "See how purchases, sales and different VAT rates affect a Polish business. Work through examples and prepare questions for your accountant."
    ],
    next: ["spolki-cit", "branze-pkd", "rozwoj-firmy"],
  },
  "branze-pkd": {
    title: ["Pomysł na firmę, kody PKD i koszty na start", "Starting a business in Poland and choosing PKD codes"],
    summary: [
      "Jak policzyć koszty otwarcia salonu lub firmy usługowej? Przejdź przez przykłady wydatków, kodów PKD i pierwszych decyzji.",
      "Explore the cost of starting a salon or service business in Poland, with examples of activity codes, initial expenses and pricing decisions."
    ],
    next: ["biznes-podatki", "rozwoj-firmy", "spolki-cit"],
  },
  "crm-leady": {
    title: ["CRM dla firm i obsługa zapytań handlowych", "CRM setup, sales enquiries and follow-up"],
    summary: [
      "Porównaj CRM z arkuszem, przygotuj migrację i sprawdź, czy każde zgłoszenie trafia do opiekuna. Przykłady dla zespołów sprzedaży.",
      "Compare CRM software with a spreadsheet, prepare to migrate customer records and check who will follow up on each enquiry."
    ],
    next: ["automatyzacje", "ai-w-firmie", "rozwoj-firmy"],
  },
  "google-ads": {
    title: ["Google Ads dla firm. Koszty i pomiar sprzedaży", "Google Ads budgets and conversion tracking"],
    summary: [
      "Od czego zależy budżet w Google Ads? Sprawdź słowa kluczowe, ustawienia pomiaru i sposób porównania kosztów kampanii ze sprzedażą.",
      "Plan a Google Ads budget, review search terms and check how conversions are measured. Compare campaign costs with sales."
    ],
    next: ["meta-ads", "seo-google", "crm-leady"],
  },
  "meta-ads": {
    title: ["Reklamy na Facebooku i Instagramie. Pomiar i formularze", "Facebook and Instagram ads, forms and tracking"],
    summary: [
      "Sprawdź, co dzieje się po kliknięciu reklamy. Znajdź brakujące zgłoszenia, zweryfikuj zdarzenia i porównaj jakość kontaktów w CRM.",
      "Follow a Facebook or Instagram ad click through to an enquiry. Check for missing leads, duplicate events and issues with CRM delivery."
    ],
    next: ["crm-leady", "google-ads", "rozwoj-firmy"],
  },
  "rozwoj-firmy": {
    title: ["Rozwój firmy, marketing i sprzedaż. Poradniki", "Business growth, marketing and sales guides"],
    summary: [
      "Znajdź przyczynę utraconych zapytań, porównaj koszty pozyskania klientów i wybierz wskaźniki przydatne w sprzedaży.",
      "Work out where enquiries are lost, compare acquisition costs and choose the sales figures that help you decide what to do next."
    ],
    next: ["crm-leady", "meta-ads", "automatyzacje"],
  },
  "seo-google": {
    title: ["SEO i Google Search Console. Indeksowanie stron", "SEO, Google Search Console and page indexing"],
    summary: [
      "Sprawdź, dlaczego Google nie wyświetla strony. Poradniki o mapach XML, linkach wewnętrznych, adresach kanonicznych i danych strukturalnych.",
      "Check why a page is missing from Google. Explore XML sitemaps, internal links, canonical URLs and structured data in Search Console."
    ],
    next: ["strony-ux", "google-ads", "rozwoj-firmy"],
  },
  "spolki-cit": {
    title: ["Spółki, podatek CIT i rozliczenia wspólników", "Polish corporate income tax and shareholder payments"],
    summary: [
      "Porównaj przykłady opodatkowania spółki, wypłaty dywidendy i rozliczeń ze wspólnikami. Przygotuj pytania do doradcy podatkowego.",
      "Explore corporate tax, dividends and payments to shareholders in Poland. Use the examples to prepare questions for a tax adviser."
    ],
    next: ["biznes-podatki", "branze-pkd", "rozwoj-firmy"],
  },
  "strony-ux": {
    title: ["Strony internetowe, dostępność i wygoda na telefonie", "Mobile usability and website accessibility"],
    summary: [
      "Sprawdź menu, formularze i czytelność tekstu na telefonie. Zobacz, od czego zacząć przegląd dostępności i jak rozwiązać problemy z układem strony.",
      "Check menus, forms and text on small screens. Plan an accessibility review and find the causes of common layout problems."
    ],
    next: ["seo-google", "formularze-api", "rozwoj-firmy"],
  },
};

export function guideTopic(slug: string): Topic | undefined {
  return Object.hasOwn(topics, slug) ? topics[slug as GuideCategorySlug] : undefined;
}

export function adjacentTopics<T extends { slug: string; count: number }>(category: string, available: T[]): T[] {
  const others = available.filter(x => x.slug !== category && x.count > 0);
  const related = guideTopic(category)?.next;
  if (!related) return others.sort((a, b) => b.count - a.count).slice(0, 5);
  return related.flatMap(slug => others.filter(item => item.slug === slug));
}
