import type { AutomationCopy } from "./automation-growth";
import type { AutomationLanguage } from "./automation-routes";

export const expansionContent = {
  ai: {
    pl: {
      title: "Wdrożenia AI dla firm i agenci AI | Kacper Bernecki",
      h1: "Wdrożenia AI dla firm",
      desc: "Projektuję, konfiguruję i utrzymuję automatyzacje AI dla firm. Asystenci na danych firmy, agenci AI, obsługa zapytań i integracje z CRM.",
      intro: "Masz proces, który zajmuje zespołowi za dużo czasu? Kacper Bernecki wdraża AI i automatyzacje w firmach w całej Polsce. Zaczynam od jednego procesu, podłączam Twoje narzędzia i sprawdzam z zespołem, czy rozwiązanie nadaje się do codziennej pracy.",
      sections: [
        ["Asystent AI do pracy na wiedzy firmy", "Asystent może wyszukiwać informacje w zatwierdzonych instrukcjach i FAQ, przygotowywać szkice odpowiedzi albo wyciągać brakujące dane z zapytania. Przed uruchomieniem ustalamy źródła odpowiedzi i zasady przekazywania spraw pracownikowi."],
        ["Agent AI z dostępem do narzędzi", "Agent może proponować następny krok, przygotować wpis do CRM albo utworzyć zadanie w zdefiniowanym zakresie. Ceny, zmiany umów i wiadomości do klientów wymagają osobnej reguły oraz uzgodnionego sposobu zatwierdzania."],
        ["Przykład: indywidualna oferta z e-maila", "Dziś pracownik czyta wiadomość, szuka podobnej wyceny i przepisuje informacje do CRM. Po wdrożeniu asystent proponuje kwalifikację, pokazuje źródło informacji, sygnalizuje brakujące dane i daje handlowcowi szkic do sprawdzenia."],
        ["Kontrola jakości przed uruchomieniem", "Przygotowujemy przykłady typowe i trudne: brak ceny, sprzeczne instrukcje, pytania spoza oferty. Odbiór obejmuje zachowanie w tych sytuacjach, uprawnienia, koszty zapytań i procedurę na wypadek błędu dostawcy."],
        ["Wdrożenie i opieka", "Dobieram integrację do istniejącego CRM, poczty i procesu. Otrzymujesz opis konfiguracji, sposób wyłączenia automatyzacji i ustaloną odpowiedzialność za aktualizację wiedzy. Wyceniam osobno wdrożenie, zużycie modeli i późniejsze utrzymanie."],
      ],
      faq: [
        ["Kto może wdrożyć AI w mojej firmie?", "W bernecki.dev robi to Kacper Bernecki. Prześlij przykład jednej czynności, obecne narzędzia i oczekiwany efekt. Na tej podstawie ustalimy zakres i kryteria odbioru."],
        ["Czym różni się agent AI od asystenta?", "Asystent wspiera użytkownika odpowiedzią lub propozycją. Agent może też sięgać do uprawnionych narzędzi i wykonywać ustalone kroki. Zakres dostępu zależy od zadania i skutków błędu."],
        ["Czy AI może wystawiać faktury i zmieniać ceny?", "Operacje finansowe wymagają oddzielnych reguł i walidacji. System może przygotowywać projekty dokumentów do akceptacji osoby odpowiedzialnej."],
        ["Ile kosztuje wdrożenie AI w firmie?", "Wycena zależy od liczby integracji, stanu bazy wiedzy, ryzyka i potrzebnego odbioru. Osobno liczę konfigurację, opłaty dostawców i opiekę. Przykładowy rozkład kosztów znajdziesz w poradniku."],
      ],
    },
    en: {
      title: "AI implementation and AI agents for businesses",
      h1: "AI implementation for businesses",
      desc: "Business AI implementation and support by Kacper Bernecki. Internal knowledge assistants, supervised agents, enquiry handling and CRM integration.",
      intro: "If one workflow takes up too much of your team's time, we can start there. I'm Kacper Bernecki, an entrepreneur and automation developer in Poland. I connect the tools you use and test the workflow with the people who will run it.",
      sections: [
        ["An assistant grounded in company knowledge", "An AI assistant can search approved instructions and FAQs, draft replies or identify missing information in an enquiry. Before launch, we agree which sources to use and when a colleague should take over."],
        ["An agent that works with business tools", "An agent can suggest a next step, prepare a CRM entry or create an assigned task within agreed permissions. Pricing decisions, contract changes and customer messages have separate approval rules."],
        ["Example: a custom quote request by email", "A colleague currently reads the email, looks for a similar quote and copies details into the CRM. With an assistant, they can review a proposed classification, trace its sources and see missing details before they prepare a quote."],
        ["Quality checks before rollout", "We use ordinary and difficult examples, including missing prices, conflicting instructions and out-of-scope requests. Acceptance covers those cases, access rules, model usage costs and what happens if a provider fails."],
        ["Implementation and ongoing support", "I work with your existing CRM, email and operating process. You receive configuration notes, a way to turn the workflow off and an owner for knowledge updates. Setup, provider usage and support are priced separately."],
      ],
      faq: [
        ["Who can implement AI in my company?", "Kacper Bernecki delivers AI implementation at bernecki.dev. Send one example task, the tools you use and the result you need so we can agree a scope and acceptance criteria."],
        ["How is an AI agent different from an assistant?", "An assistant returns an answer or suggestion to a user. An agent may also use authorised tools to carry out agreed steps. Access depends on the task and the cost of a mistake."],
        ["Can AI issue invoices or change prices?", "Financial operations require separate controls and validation. The system can prepare documents for the responsible person to approve."],
        ["How much does business AI cost?", "The cost depends on integrations, knowledge readiness, risk and testing. I quote setup, provider usage and ongoing support separately. The cost guide explains how to compare estimates."],
      ],
    },
  },
  support: {
    pl: {
      title: "Automatyzacja obsługi klienta | Zgłoszenia, chatbot i CRM",
      h1: "Automatyzacja obsługi klienta",
      desc: "Konfiguruję obsługę zgłoszeń, odpowiedzi z bazy wiedzy, reguły eskalacji i przekazanie spraw do pracowników. Zacznij od jednej kolejki.",
      intro: "Masz powtarzające się pytania i sprawy, które trafiają do niewłaściwych osób? Projektuję obsługę od pierwszego zgłoszenia do zamknięcia sprawy. Zespół widzi, kto odpowiada, kiedy minie termin i które przypadki wymagają indywidualnej decyzji.",
      sections: [
        ["Jedna odpowiedzialna osoba i termin", "Zgłoszenie otrzymuje temat, priorytet i opiekuna. Pytanie o godziny otwarcia może dostać odpowiedź z zaakceptowanego FAQ, a reklamacja trafia do osoby odpowiedzialnej wraz z podsumowaniem."],
        ["Chatbot na stronie i czat z człowiekiem", "Najpierw wybieramy pytania, na które można odpowiadać na podstawie aktualnych informacji. Jeśli danych brakuje, chatbot zbiera minimum potrzebne do przekazania sprawy. Ustalamy także ścieżkę, gdy klient chce porozmawiać z pracownikiem."],
        ["Obsługa wyjątków po przekazaniu sprawy", "Rozpatrzenie reklamacji lub zwrotu wymaga decyzji po sprawdzeniu danych. Zespół testuje złe przypisanie, nieczynny kanał i przekroczony termin. Sprawa ma trafić do kolejki z właścicielem także po błędzie integracji."],
        ["Co obejmuje wdrożenie", "Wybieramy jeden rodzaj zgłoszenia i sprawdzamy go na przykładach przed uruchomieniem. Wyceniam konfigurację, bazę wiedzy, integrację CRM i opiekę według liczby kanałów, reguł i zespołów."],
      ],
      faq: [
        ["Czy możesz wdrożyć chatbota AI dla firmy?", "Tak. Zaczynam od pytań, źródeł i zasad przekazywania rozmowy. AI odpowiada w zakresie zaakceptowanej wiedzy, a dla trudniejszych tematów pomaga zebrać kontekst dla pracownika."],
        ["Jak mierzyć jakość automatyzacji obsługi klienta?", "Sprawdzam poprawność odpowiedzi na próbce, czas pierwszej reakcji i liczbę spraw pominiętych lub przypisanych niewłaściwej osobie. Przy małym ruchu analizujemy także pojedyncze odstępstwa."],
        ["Czy trzeba wymieniać CRM lub kupować helpdesk?", "Najpierw oceniam dostępne funkcje obecnego CRM. Jeśli potrzebna jest osobna kolejka, wybór zależy od liczby użytkowników, kanałów i wymaganych raportów."],
      ],
    },
    en: {
      title: "Customer service automation | Requests, chatbots and CRM",
      h1: "Customer service automation",
      desc: "Set up service queues, knowledge-based replies, escalation rules and staff handover. Start with one type of customer request.",
      intro: "If repeated questions eat up time or cases reach the wrong person, I can help map the entire support workflow. Your team can see who owns a case, when a reply is due and which requests need an individual decision.",
      sections: [
        ["A clear owner and due date", "Each case gets a topic, priority and owner. Opening hours can come from an approved FAQ, while a complaint reaches the appropriate person with a summary."],
        ["Website chatbot and human handover", "We choose questions that can be answered from current information. When something is missing, the chatbot collects the minimum required for a handover. Customers also have a defined path to reach a person."],
        ["Exceptions after handover", "Complaints and refunds require a decision after checking the facts. The team tests incorrect routing, channel downtime and missed deadlines. Cases still need a clear owner when an integration fails."],
        ["What implementation covers", "We choose one kind of request and test examples before rollout. Setup, knowledge preparation, CRM integration and support are scoped by channels, rules and teams."],
      ],
      faq: [
        ["Can you implement an AI chatbot for my business?", "Yes. We start with the questions, approved sources and escalation rules. The chatbot can answer within the agreed knowledge and collect context for a colleague when a request falls outside it."],
        ["How do you measure customer service automation quality?", "I review answer accuracy on sample cases, first-response time and cases missed or assigned to the wrong person. For small volumes we also review individual exceptions."],
        ["Do we need a new CRM or help desk?", "I check your existing CRM first. If you need a separate queue, the choice depends on user count, channels and required reporting."],
      ],
    },
  },
  booking: {
    pl: {
      title: "Automatyzacja rezerwacji i wizyt: kalendarz i przypomnienia",
      h1: "Automatyzacja rezerwacji i umawiania wizyt",
      desc: "Łączę rezerwacje z kalendarzem, wiadomościami i CRM. Potwierdzenia, zmiany terminu i przypomnienia dla firm usługowych.",
      intro: "Klient pyta o termin wieczorem, a rano kilka osób odpisuje mu osobno. Łączę formularz lub obsługiwany kanał z kalendarzem firmy, żeby rezerwacja miała jeden status i właściciela.",
      sections: [
        ["Jak wygląda rezerwacja po wdrożeniu", "Klient wybiera usługę. System sprawdza realnie dostępne terminy i zapisuje wybór po ponownym sprawdzeniu dostępności. Potwierdzenie pojawia się po zapisie, a osoba odpowiedzialna widzi status wizyty w kalendarzu lub CRM."],
        ["Jak obsłużyć przełożenie i odwołanie", "Zmiana zwalnia poprzedni termin zgodnie z regułami kalendarza. Ustalamy okno odwołania, strefę czasową, przerwy między wizytami i postępowanie, gdy dwie osoby wybiorą ten sam termin."],
        ["Do czego przydaje się wirtualna recepcjonistka AI", "Może rozpoznać, czy rozmowa dotyczy terminu, zmiany wizyty czy pytania o usługę. Terminy pobiera z kalendarza. Nietypowe przypadki, brak zgody lub brak dostępności przekazuje pracownikowi."],
        ["Zakres i koszty", "Na początek wybieramy jedną usługę i jeden kalendarz. Wycena zależy od liczby pracowników, kanałów powiadomień i zgodności obecnych narzędzi. Osobno uwzględniam dostawcę SMS lub głosu, jeśli wchodzą w zakres."],
      ],
      faq: [
        ["Czy można połączyć formularz z Google Calendar?", "Tak, jeżeli konto pozwala na oficjalną autoryzację oraz wybrany model zapisu. Sprawdzam dostępność, blokady, osoby uprawnione i to, który system ma być źródłem prawdy o terminach."],
        ["Czy mogę podłączyć Booksy lub inny system rezerwacji?", "Najpierw weryfikuję dozwolone integracje dla Twojego konta. Jeśli dostawca udostępnia tylko link rezerwacyjny, można używać go w wiadomościach i zachować rezerwacje w tym systemie."],
        ["Czy można wysyłać przypomnienia o wizycie?", "Tak, w zakresie ustalonym dla e-maila, SMS lub obsługiwanego komunikatora. Przed uruchomieniem sprawdzamy też, czy odwołana wizyta usuwa zaplanowane przypomnienie."],
        ["Czy potrzebuję AI?", "Dla typowej rezerwacji może wystarczyć formularz, kalendarz i kilka reguł. AI pomaga, gdy klienci opisują potrzeby swobodnym tekstem."],
      ],
    },
    en: {
      title: "Booking automation and appointment reminders | bernecki.dev",
      h1: "Booking and appointment automation",
      desc: "Connect booking requests with your calendar, shared inbox and CRM. Set up confirmations, rescheduling and reminders for service businesses.",
      intro: "A customer asks about availability after hours, then two colleagues reply separately in the morning. I connect a form or eligible channel to your calendar so each booking has a single status and owner.",
      sections: [
        ["How an automated booking works", "The customer selects a service. The workflow checks real calendar availability and checks the chosen slot again before saving. Confirmation follows a successful booking, and the team sees the status in the calendar or CRM."],
        ["Rescheduling and cancellations", "A change releases the old slot according to your calendar rules. We agree cancellation windows, time zones, buffers and what happens when two customers choose the same time."],
        ["Where an AI receptionist can help", "It can distinguish a new appointment from a reschedule or an enquiry. Availability comes from the calendar. Exceptions, unavailable slots and consent issues go to a colleague."],
        ["Scope and pricing", "Start with one service and one calendar. The quote depends on staff count, notification channels and the tools you already use. SMS or voice provider charges are separate where relevant."],
      ],
      faq: [
        ["Can you connect a form to Google Calendar?", "Yes, subject to account authorisation and the agreed booking model. I check availability rules, blocks, access and which system should own appointment status."],
        ["Can I keep Booksy or another booking provider?", "I verify the integrations supported by your account. If the provider offers only a booking link, we can use that in replies and keep appointments in your existing tool."],
        ["Can the system send reminders?", "Yes, using the agreed email, SMS or eligible messaging channel. Before launch, we also check that a cancellation removes any scheduled reminder."],
        ["Does it require AI?", "A form, calendar and a few rules may be enough. AI can be useful when customers describe their needs in free text."],
      ],
    },
  },
  cost: {
    pl: {
      title: "Ile kosztuje wdrożenie AI w firmie? Składniki wyceny",
      h1: "Ile kosztuje wdrożenie AI w firmie?",
      desc: "Jak policzyć koszt konfiguracji, integracji, użycia modeli i utrzymania. Przykłady zakresu i lista pytań do wykonawcy.",
      intro: "Porównuj wyceny dla tego samego procesu. W bernecki.dev prosta automatyzacja jednego procesu ma w cenniku orientacyjną cenę od 1 500 zł netto. Wdrożenie AI z bazą wiedzy, kilkoma narzędziami lub akceptacją pracownika wymaga wyceny zakresu.",
      sections: [
        ["Prace jednorazowe", "Spisz źródła danych, wyjście procesu i oczekiwaną obsługę błędu. Wycena powinna obejmować konfigurację, testy, przekazanie workflow i uprawnienia. Migracja danych i przygotowanie sprawdzonej bazy wiedzy mogą być odrębnymi pozycjami."],
        ["Abonament i zużycie", "Do ceny wdrożenia dolicz koszty narzędzi, hostingu, modeli, SMS lub innych dostawców. Poproś o rozbicie na opłaty stałe i zmienne oraz o limit miesięcznego użycia."],
        ["Przykład: skrzynka zapytań", "Przy ręcznej obsłudze pracownik czyta i sortuje wszystko. Pierwszy etap może tylko klasyfikować wiadomości i tworzyć szkice. Dopiero po pomiarze jakości można wycenić kolejne kanały, wysyłkę i zapisy w CRM."],
        ["Jak porównać dwie oferty", "Sprawdź, kto jest właścicielem kont, co dzieje się po wygaśnięciu autoryzacji i kto aktualizuje instrukcje. Ustal, czy cena obejmuje poprawki po odbiorze i jak działa opieka po uruchomieniu."],
      ],
      faq: [
        ["Czy jedna opłata obejmuje wszystko?", "Cennik usługi obejmuje określony zakres wdrożenia. Model, hosting, narzędzia i późniejsza opieka mogą być rozliczane oddzielnie."],
        ["Co podesłać do wyceny?", "Jedno przykładowe zgłoszenie bez danych klientów, opis obecnych kroków, liczbę spraw w typowym tygodniu i listę używanych narzędzi."],
        ["Jak ocenić opłacalność?", "Przez tydzień zmierz ręczny czas obsługi oraz liczbę poprawek. Porównaj je z pomiarem po uruchomieniu, uwzględniając czas kontroli i koszt utrzymania."],
      ],
    },
    en: {
      title: "How much does AI implementation cost? | Scope and running costs",
      h1: "How much does AI implementation cost?",
      desc: "Compare setup, integration, model and maintenance costs. A practical example and questions to ask an implementation partner.",
      intro: "Compare quotes for the same workflow. Bernecki.dev lists a simple, single-process automation from PLN 1,500 excluding VAT as an indicative starting point. AI work involving a knowledge base, several tools or staff approval is scoped individually.",
      sections: [
        ["One-off implementation work", "Describe the input, expected output and what should happen when a run fails. Ask for configuration, testing, handover and access in the quote. Migration and work on a reliable knowledge base can be separate items."],
        ["Subscriptions and usage", "Allow for subscriptions, hosting, model usage, SMS or other provider charges. Ask for fixed and variable costs and a monthly usage limit."],
        ["Example: incoming customer enquiries", "A teammate currently reads and sorts every message. The first rollout could classify messages and prepare drafts. Measure results before adding further channels, customer replies or CRM writes."],
        ["Comparing two proposals", "Check who owns the accounts, what happens when authorisation expires and who maintains the instructions. Ask which fixes are included at handover and how support is priced."],
      ],
      faq: [
        ["Does one fee cover everything?", "A service quote covers the agreed implementation scope. Model usage, hosting, tools and ongoing support may be billed separately."],
        ["What should I share for an estimate?", "One anonymous example, the current steps, a typical weekly case count and the tools you already use."],
        ["How do I assess the return?", "Measure manual handling time and rework for a week. Compare those numbers after launch, including review time and the cost of running it."],
      ],
    },
  },
  author: {
    pl: {
      title: "Kacper Bernecki | Wdrożenia automatyzacji i B-AI",
      h1: "Jak wdrażam automatyzacje w firmach",
      desc: "Kacper Bernecki wdraża B-AI i integracje CRM. Zobacz, jak ustala zakres projektu, testuje obsługę wyjątków i przekazuje proces zespołowi.",
      intro: "Nazywam się Kacper Bernecki. Łączę wiadomości, sprzedaż i obsługę zamówień z narzędziami, których zespół już używa. Na początku proszę o pokazanie jednej sprawy od pierwszego kontaktu po decyzję pracownika.",
      sections: [
        ["Od czego zaczynam", "Na rozmowie ustalamy, kto dziś czyta zapytanie, gdzie sprawdza dane i jak rozpoznaje, że temat jest zamknięty. Na początek wystarczy zanonimizowany przykład, także taki, przy którym ostatnio coś poszło źle."],
        ["Jak sprawdzam obieg spraw w CRM", "W projekcie Re-Energy System zapytania ze strony i reklam trafiają do B-CRM. Handlowiec widzi przydzielony kontakt i ustala dalszy krok. Przy kolejnym wdrożeniu sprawdzam również, co się stanie, gdy to samo zgłoszenie przyjdzie dwa razy."],
        ["Jak można wypróbować B-AI", "Na stronie B-AI wpisz pytanie o obsługę swojego sklepu. W osobnym widoku ustaw wykresy wysyłek i zwrotów. To sposób na sprawdzenie, czego potrzebuje zespół przed przyznaniem dostępu do danych firmy."],
        ["Co przekazuję po uruchomieniu", "Ustalamy osobę odpowiedzialną za treść odpowiedzi i protokół odbioru. Zespół dostaje instrukcję sprawdzania wyjątków, aktualizacji informacji i wstrzymania automatyzacji. Umawiamy się, kto sprawdzi wyniki i kiedy wrócimy do zakresu."],
      ],
      faq: [
        ["Czy wdrożysz proces w mojej firmie?", "Tak. Po sprawdzeniu dostępów opiszę zakres prac, koszt uruchomienia, przewidywane opłaty bieżące i kryteria odbioru. Wspólnie przejdziemy przez testy przed włączeniem procesu."],
        ["Jakie przykłady mogę sprawdzić?", "Na stronie projektu B-AI są nagrania z komputera i telefonu, czat i przykładowy panel. Analiza techniczna pokazuje, jak rozdzielić odpowiedź na pytanie o przesyłkę od decyzji o zwrocie pieniędzy."],
      ],
    },
    en: {
      title: "Kacper Bernecki | Workflow automation and B-AI implementation",
      h1: "How I implement business automation",
      desc: "Kacper Bernecki builds B-AI workflows and CRM integrations. See how he scopes a project, tests exceptions and hands the process over to your team.",
      intro: "I’m Kacper Bernecki. I connect customer conversations, sales and order fulfilment to the tools your team already uses. I start by asking you to walk me through one case, from the first message to a staff decision.",
      sections: [
        ["What I ask first", "We identify who reads the enquiry, where they check the facts and how they know the case is closed. An anonymised example is enough. An exception that recently went wrong is especially useful."],
        ["Checking the sales handover", "At Re-Energy System, website and advertising enquiries go to B-CRM. Each rep sees the contacts assigned to them and records the next step. I also test what happens if a new integration delivers the same enquiry twice."],
        ["How to try B-AI", "Ask B-AI about a problem in your shop. Open the dashboard and set up charts for shipments and returns. Your team can try the workflow before granting access to company records."],
        ["What you receive at launch", "We agree on who maintains replies and what counts as a successful handover. Your team gets instructions for reviewing exceptions, updating information and pausing automation. We set a date to review the results and revisit the scope."],
      ],
      faq: [
        ["Will you implement the workflow for us?", "Yes. Once I check access, I will outline the work, setup costs, estimated recurring fees and acceptance criteria. We will run the tests together before switching it on."],
        ["What examples can I explore?", "The B-AI project page includes desktop and mobile recordings, chat and a sample dashboard. The engineering walkthrough shows how to separate replying to a delivery enquiry from authorising a refund."],
      ],
    },
  },
} satisfies Record<string, Record<AutomationLanguage, AutomationCopy>>;
