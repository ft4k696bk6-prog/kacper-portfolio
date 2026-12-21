import type { AutomationKind, AutomationLanguage } from "./automation-routes";

export const automationExamples = {
  ai: {
    pl: [["Przed wdrożeniem", "Zespół wyszukuje odpowiedzi w dokumentach i ręcznie przepisuje ustalenia do CRM."], ["Po wdrożeniu", "Asystent podaje źródło, proponuje odpowiedź i przekazuje wyjątki pracownikowi."]],
    en: [["Before implementation", "The team searches documents and copies decisions into the CRM by hand."], ["After implementation", "An assistant shows its source, proposes a reply and flags exceptions for review."]],
  },
  process: {
    pl: [["Przed wdrożeniem", "Pracownik otwiera załącznik, przepisuje dane do tabeli i wysyła przypomnienie koleżance."], ["Po wdrożeniu", "System sprawdza wymagane dane, dopisuje poprawne sprawy do kolejki i wskazuje wyjątki."]],
    en: [["Before implementation", "A colleague opens an attachment, copies fields into a spreadsheet and sends a reminder."], ["After implementation", "The workflow validates required fields, queues the complete items and highlights exceptions."]],
  },
  support: {
    pl: [["Przed wdrożeniem", "Pytania o ceny, zwroty i reklamacje trafiają do tego samego folderu."], ["Po wdrożeniu", "Proste pytania dostają odpowiedzi z FAQ, a reklamacja trafia do opiekuna z terminem."]],
    en: [["Before implementation", "Price questions, returns and complaints all land in the same folder."], ["After implementation", "Routine questions use approved FAQ answers, while complaints get an owner and a deadline."]],
  },
  inbox: {
    pl: [["Przed wdrożeniem", "Klient pisze na Instagramie i ponawia pytanie e-mailem. Dwie osoby mogą odpowiedzieć niezależnie."], ["Po wdrożeniu", "Sprawy widać we wspólnej kolejce. Zespół przypisuje właściciela, a AI może dać szkic do sprawdzenia."]],
    en: [["Before implementation", "A customer enquires on Instagram and follows up by email. Two teammates could respond separately."], ["After implementation", "Requests enter a shared queue with an owner. AI can suggest a draft for review."]],
  },
  social: {
    pl: [["Przed wdrożeniem", "Ten sam film wgrywasz osobno na każdy profil, a akceptacja zostaje w wiadomościach."], ["Po wdrożeniu", "Materiał, opisy dla profili, decyzja i harmonogram są w jednej kolejce."]],
    en: [["Before implementation", "The same video is uploaded to each profile, with approvals scattered across messages."], ["After implementation", "One queue holds the media, profile-specific captions, review decision and schedule."]],
  },
  booking: {
    pl: [["Przed wdrożeniem", "Klient pyta o termin, pracownik sprawdza kalendarz, a potem czeka na potwierdzenie."], ["Po wdrożeniu", "Klient wybiera wolny termin. Po zapisie sam dostaje potwierdzenie, a zespół widzi status wizyty."]],
    en: [["Before implementation", "A customer asks about availability. A colleague checks the calendar and waits for confirmation."], ["After implementation", "The customer selects a free slot, gets a confirmation after booking, and the team sees the status."]],
  },
  cost: {
    pl: [["Jednorazowo", "Analiza procesu, konfiguracja, testy i przekazanie."], ["Co miesiąc", "Narzędzia, modele, hosting i uzgodniona opieka."]],
    en: [["One-off costs", "Process review, configuration, testing and handover."], ["Monthly costs", "Tools, models, hosting and agreed support."]],
  },
  workers: {
    pl: [["Zadanie", "Wybierz proces i ustal zakres uprawnień."], ["Pomiar", "Porównaj obecny czas obsługi z celem do sprawdzenia."]],
    en: [["Task", "Choose a process and define permissions."], ["Measurement", "Compare handling time with a target to test."]],
  },
  author: {
    pl: [["B-AI dla firm", "Wypróbuj czat i ustaw panel, który pokazuje zapytania oczekujące na odpowiedź."], ["Obsługa leadów w B-CRM", "Zobacz, jak handlowcy w Re-Energy System przejmują sprawy ze strony i reklam."]],
    en: [["B-AI for business", "Try the chat and configure a dashboard showing enquiries that still need a reply."], ["Lead management in B-CRM", "See how the Re-Energy System sales team handles website and advertising enquiries."]],
  },
  case: {
    pl: [["Przed zmianą", "Wiadomości, materiały marketingowe i zadania mają oddzielne miejsca oraz własne kolejki."], ["Projektowany przepływ", "Zgłoszenie lub polecenie uruchamia konkretny proces. Szkic trafia do człowieka, który decyduje o odpowiedzi, publikacji albo przekazaniu sprawy."]],
    en: [["Before", "Messages, marketing assets and tasks each sit in different tools and queues."], ["Designed workflow", "An enquiry or instruction starts a specific workflow. A person reviews the draft and decides whether to reply, publish or hand over the case."]],
  },
} satisfies Record<AutomationKind, Record<AutomationLanguage, string[][]>>;

export const caseEvidence = {
  pl: [
    ["Udokumentowane", "W środowisku testowym wyrenderowano i obejrzano ofertę PDF z brandingiem Cardevo. Panel zadań przyjął jedno zlecenie i zwrócił ten sam rekord przy ponowieniu. Wykonanie tego zadania zakończyło się błędem bez dostępu do modelu."],
    ["Testy operacyjne", "Częściowy odczyt DM i Gmaila, jeden szkic odpowiedzi i cztery szkice postów przypisane do marek. Sprawdzono zapis szkiców. Integracje publikacji i automatycznej wysyłki mają odrębne testy odbioru."],
    ["Symulacje na stronie", "Odpowiedź, kwalifikacja i zadanie w CRM oraz trzy ścieżki przygotowania publikacji. Symulacje używają przykładowych danych, a decyzje zmieniają stan ekranu."],
    ["Zakres do potwierdzenia", "Kanały, formaty, dostęp do WhatsApp i TikToka, synchronizacja konkretnego CRM, jakość grafik i filmów oraz publikacja z harmonogramu wymagają sprawdzenia dla danego konta i dostawcy."],
  ],
  en: [
    ["Documented", "A Cardevo-branded PDF proposal was rendered and reviewed in testing. The task panel accepted one assignment and returned the same record on retry. The assignment failed to finish because the model was unavailable."],
    ["Operational tests", "Partial DM and Gmail retrieval, one reply draft and four brand-specific post drafts. Draft storage was verified. Publishing and automatic sending require separate acceptance tests."],
    ["On-page simulations", "Reply review, qualification and a CRM task, plus three ways to prepare a post. These examples use sample data and update the interface locally."],
    ["Scope to validate", "Channel and format eligibility, WhatsApp and TikTok access, CRM synchronisation, image and video quality, and scheduled publication depend on the account and provider."],
  ],
};

const reenergy = {
  pl: ["/realizacje/reenergy-crm", "Re-Energy System: CRM i praca handlowców"],
  en: ["/en/projects/reenergy-crm", "Re-Energy System: sales CRM workflow"],
};
const pricing = { pl: ["/cennik", "Cennik pojedynczych usług"], en: ["/en/pricing", "Individual service prices"] };

export const growthLinks: Record<AutomationKind, Record<AutomationLanguage, string[][]>> = {
  workers: {
    pl: [pricing.pl, ["/engineering/b-ai/", "Jak B-AI obsługuje zgłoszenie ze sklepu"]],
    en: [pricing.en, ["/en/engineering/b-ai/", "How B-AI handles an online order enquiry"]],
  },
  ai: {
    pl: [["/poradniki/tematy/ai-w-firmie", "Poradniki o AI w firmie"], ["/oferta/chatbot-ai-dla-firm", "Chatbot AI na stronę firmy"], pricing.pl],
    en: [["/en/guides/topics/ai-w-firmie", "Guides to AI in business"], pricing.en],
  },
  process: {
    pl: [["/oferta/integracje-api", "Integracje API i webhooki"], reenergy.pl, pricing.pl],
    en: [["/en/services/crm", "CRM and API integrations"], reenergy.en, pricing.en],
  },
  support: { pl: [["/oferta/chatbot-ai-dla-firm", "Chatbot AI na stronę firmy"], reenergy.pl], en: [reenergy.en] },
  inbox: { pl: [reenergy.pl], en: [reenergy.en] },
  social: { pl: [["/marketing-i-reklamy", "Marketing i kampanie reklamowe"]], en: [["/en/services/marketing", "Marketing and advertising services"]] },
  booking: { pl: [["/kontakt#kalendarz", "Kalendarz rozmów bernecki.dev"]], en: [["/en/contact#booking", "Bernecki.dev booking calendar"]] },
  cost: { pl: [pricing.pl, ["/pakiety", "Pakiety dla firm"]], en: [pricing.en, ["/en/packages", "Service packages"]] },
  author: { pl: [reenergy.pl, ["/blog", "Blog Kacpra Berneckiego"]], en: [reenergy.en, ["/en/blog", "Kacper Bernecki's blog"]] },
  case: { pl: [reenergy.pl, ["/case-studies", "Wszystkie realizacje"]], en: [reenergy.en, ["/en/case-studies", "All case studies"]] },
};
