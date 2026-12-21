import type { AutomationCopy } from "./automation-growth";
import type { AutomationLanguage } from "./automation-routes";

export const digitalEmployees = {
  pl: {
    title: "Cyfrowi pracownicy dla firm | Wdrożenia B-AI",
    h1: "Cyfrowi pracownicy dla firm",
    desc: "Cyfrowy pracownik B-AI może odpowiadać na pytania, obsługiwać zamówienia i wpisywać sprawy do CRM. Policz czas pracy i sprawdź, od czego zależy cena wdrożenia.",
    intro: "Cyfrowy pracownik to oprogramowanie, któremu powierzasz zadania w swoich narzędziach. B-AI może sprawdzić zamówienie, przygotować odpowiedź i przypisać sprawę konkretnej osobie w CRM. Ty ustalasz, kiedy ma poprosić o zgodę.",
    sections: [
      ["Obsługa klienta na Instagramie, Facebooku i w poczcie", "Klient pyta o dostępny rozmiar. Po połączeniu konta z katalogiem sklepu B-AI może sprawdzić stan, podać link i oznaczyć rozmowę do kontaktu. Jeśli w sklepie i magazynie są różne liczby, sprawę przejmuje sprzedawca."],
      ["Sprzedaż i przygotowanie ofert w CRM", "Handlowiec dostaje e-mail z prośbą o wycenę. Cyfrowy pracownik sprawdza, czy klient już jest w CRM, zbiera brakujące parametry i układa ofertę na podstawie cennika. Rabat zatwierdza osoba odpowiedzialna za sprzedaż."],
      ["Zamówienia, przesyłki i zwroty w sklepie", "B-AI może porównać opłacone zamówienia z listą nadanych paczek i wskazać przesyłki bez numeru śledzenia. Zespół widzi kolejkę do spakowania. Fizyczne pakowanie i decyzja o zwrocie pieniędzy zostają po stronie sklepu."],
      ["Rezerwacje i przypomnienia o wizytach", "Recepcja może dostać listę jutrzejszych wizyt bez potwierdzenia. Po zmianie terminu system sprawdza dostępność w kalendarzu. Jeżeli dwie osoby chcą ten sam termin, recepcja rozstrzyga konflikt przed potwierdzeniem."],
      ["Dokumenty, faktury i obieg akceptacji", "Z załącznika można odczytać numer zamówienia, kontrahenta i kwotę, a następnie porównać je z danymi w systemie firmy. Dokument bez dopasowania trafia do weryfikacji. Zapis danych i autoryzacja płatności są osobnymi krokami."],
      ["Raport dla właściciela firmy", "Zamiast przeklejać liczby do arkusza, zapytaj o wiadomości czekające na odpowiedź, niezamknięte oferty lub podpisane umowy. Na publicznym panelu B-AI możesz wypróbować układ wykresów. Po wdrożeniu podłączamy uzgodnione źródła danych."],
    ],
    faq: [
      ["Czym różnią się cyfrowy pracownik, agent AI i chatbot?", "Chatbot prowadzi rozmowę. Agent AI może też sprawdzić dane i wykonać dozwoloną czynność w aplikacji. Cyfrowy pracownik w B-AI oznacza konkretną rolę w firmie, na przykład obsługę zapytań od pierwszej wiadomości po zadanie w CRM. Jedna rola może łączyć kilka narzędzi i reguł."],
      ["Ile kosztuje wdrożenie cyfrowego pracownika?", "W cenniku bernecki.dev prosta automatyzacja jednego procesu zaczyna się od 1 500 zł netto. B-AI wyceniam indywidualnie po ustaleniu liczby kanałów, integracji, wyjątków i zakresu testów. Oddzielnie podaję koszt uruchomienia, abonamentów, hostingu, zużycia usług oraz opieki."],
      ["Jak wygląda pierwsze wdrożenie i ile potrwa?", "Na rozmowę wystarczy jeden powtarzalny przykład bez danych klientów. Ustalamy źródło danych, osobę odpowiedzialną i warunki odbioru. Po sprawdzeniu dostępów podaję harmonogram i wycenę. W pilotażu zespół ocenia poprawność odpowiedzi i czas obsługi przed uruchomieniem kolejnych zadań."],
      ["Czy muszę zmieniać mój CRM albo sklep?", "Zwykle zaczynam od sprawdzenia obecnego systemu i dostępnych integracji. Gdy możliwy jest tylko odczyt, cyfrowy pracownik przygotuje szkic lub zestawienie do weryfikacji. Zapis i wysyłka wymagają osobnych uprawnień."],
      ["Jak ograniczyć dostęp do danych i uwzględnić RODO?", "Przed pracą na danych klientów trzeba ustalić cel i podstawę przetwarzania, zakres danych, okres przechowywania, dostawców i wymagane umowy. Dla każdej roli określamy minimalny dostęp, zasady kontroli oraz sposób jego wycofania. W publicznym czacie używaj fikcyjnych przykładów."],
      ["Czy mogę zobaczyć panel przed zamówieniem?", "Tak. Otwórz B-AI, poproś o wykres wiadomości bez odpowiedzi i zmień jego rozmiar. Publiczny czat korzysta z danych przykładowych. Nie łączy się z Twoją pocztą ani nie wysyła wiadomości do klientów."],
    ],
  },
  en: {
    title: "Digital employees for business | Custom B-AI automation",
    h1: "Digital employees for your business",
    desc: "See how a digital worker can handle enquiries, track orders and update your CRM. Estimate handling time and explore the cost of a custom B-AI implementation.",
    intro: "A digital employee is software that handles specific tasks in the tools your team uses. B-AI can check an order, draft a reply and assign the case to someone in your CRM. You decide which steps need approval.",
    sections: [
      ["Customer support on Instagram, Facebook and email", "A shopper asks whether a size is in stock. With access to the shop’s catalogue, B-AI can check availability, share a link and flag the conversation for follow-up. If the storefront and warehouse disagree, a member of staff takes over."],
      ["Sales enquiries and quotes in your CRM", "A buyer emails a request for a quote. A digital worker can check for an existing CRM record, collect missing specifications and prepare a quote from the approved price list. The sales lead decides whether to offer a discount."],
      ["Ecommerce orders, shipping and returns", "B-AI can compare paid orders with dispatch records and flag parcels without tracking numbers. Your team gets a packing queue. Staff still pack the parcels and decide whether to issue refunds."],
      ["Bookings and appointment reminders", "A receptionist can see which of tomorrow’s appointments still need confirmation. When someone reschedules, the system checks the calendar. If two people request the same slot, reception resolves the conflict before confirming."],
      ["Documents, invoices and approvals", "A digital worker can extract an order number, supplier and amount from an attachment and check them against company records. Unmatched documents go to a reviewer. Recording invoice data and authorising payment are separate steps."],
      ["Reporting for a business owner", "Ask about unanswered messages, open quotes or signed contracts without copying figures into a spreadsheet. Try a chart layout in the public B-AI dashboard. Your implementation connects to the data sources you approve."],
    ],
    faq: [
      ["How do digital employees differ from AI agents and chatbots?", "A chatbot handles conversations. An AI agent can also look up information and perform permitted actions in an application. In B-AI a digital employee is a defined role, such as handling an enquiry from the first message to a CRM task. A role can combine several tools and rules."],
      ["How much does a digital worker cost?", "The bernecki.dev price list starts at PLN 1,500 excluding VAT for one simple automation. I quote B-AI separately based on channels, integrations, exceptions and testing. The quote separates setup, subscriptions, hosting, metered usage and ongoing support."],
      ["How does implementation start and how long does it take?", "Bring one recurring task and an example without customer data. We agree on the source of truth, who owns the process and what a good result looks like. I confirm timing and cost after checking access. During a pilot, your team compares accuracy and handling time before we expand the scope."],
      ["Do we have to replace our CRM or online shop?", "I first check the systems you use and the integrations they support. With read-only access, the digital worker can still prepare a draft or report for review. Writing records and sending messages need separate permissions."],
      ["How do we limit access and address GDPR?", "Before using customer records, identify the purpose and legal basis for processing, the data required, retention periods, providers and necessary agreements. Each role gets defined access limits, review steps and a way to revoke access. Use invented examples in the public chat."],
      ["Can I try the dashboard before I buy?", "Yes. Open B-AI, ask for a chart of unanswered messages and resize it. The public chat uses sample data. It does not connect to your inbox or send messages to customers."],
    ],
  },
} satisfies Record<AutomationLanguage, AutomationCopy>;
