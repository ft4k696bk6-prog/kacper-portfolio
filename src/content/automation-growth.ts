export type AutomationKind = "inbox" | "process" | "case";
export type AutomationLanguage = "pl" | "en";
export const automationRoutes = {
  "inbox": {
    "pl": "/integracja-wiadomosci-dla-firm",
    "en": "/en/services/unified-inbox"
  },
  "process": {
    "pl": "/automatyzacja-procesow-biznesowych",
    "en": "/en/services/business-process-automation"
  },
  "case": {
    "pl": "/case-studies/b-ai",
    "en": "/en/case-studies/b-ai"
  }
} as const;
export const automationContent = {
  "inbox": {
    "pl": {
      "title": "Integracja wiadomości dla firm – Instagram, Messenger, WhatsApp i e-mail",
      "h1": "Wszystkie wiadomości firmowe. Jedno miejsce.",
      "desc": "Wdrożenie wspólnej skrzynki firmowej, integracja wiadomości z social media i e-maila, kwalifikacja leadów oraz odpowiedzi AI z kontrolą pracownika.",
      "intro": "Klient pisze na Instagramie, kolejny na Messengerze, a trzeci wysyła e-mail. Zamiast sprawdzać pięć aplikacji, zespół obsługuje wspólną kolejkę spraw. Konfiguruję integracje, reguły i asystenta AI odpowiednio do Twojej firmy.",
      "sections": [
        [
          "Wspólna skrzynka, nie kolejny abonament bez wdrożenia",
          "Dobieram istniejące narzędzia lub indywidualną integrację, konfiguruję obsługiwane kanały, rozdzielam rozmowy między pracowników i ustalam reguły eskalacji. Nie musisz samodzielnie budować automatyzacji."
        ],
        [
          "Połączenie kont bez podawania mi hasła",
          "Tam, gdzie dostawca obsługuje oficjalną autoryzację, administrator firmy loguje się bezpośrednio u dostawcy i przyznaje określone uprawnienia. Dostęp można odwołać. Meta, Google i inni dostawcy mogą wymagać kont firmowych, weryfikacji lub dodatkowej zgody. Ustalamy także zasady przetwarzania danych."
        ],
        [
          "AI odpowiada na podstawie wiedzy firmy",
          "Asystent może przygotować odpowiedź na podstawie zaakceptowanego cennika, FAQ i zasad obsługi, zebrać brakujące informacje i przekazać sprawę pracownikowi. Pilotaż zaczyna się od szkiców, a nie od niekontrolowanego wysyłania."
        ],
        [
          "Przykład: zapytanie o usługę",
          "Nowa wiadomość trafia do kolejki. System rozpoznaje temat, proponuje odpowiedź, oznacza zainteresowanie zakupem i może przekazać lead do CRM. Pracownik zatwierdza odpowiedź lub przejmuje rozmowę."
        ]
      ],
      "faq": [
        [
          "Jak połączyć Messenger i Instagram w jednym miejscu?",
          "Najprostsze podstawowe rozwiązanie to Meta Business Suite. Jeżeli potrzebujesz również e-maila, CRM, kwalifikacji zapytań lub AI na danych firmy, dobieram i konfiguruję odpowiednią integrację."
        ],
        [
          "Czy można podłączyć WhatsApp, Gmail i TikTok?",
          "Gmail i konta Meta można integrować w zakresie udzielonych uprawnień. WhatsApp Business wymaga odpowiedniej konfiguracji i zgodności z regułami platformy. Dostęp do wiadomości TikTok zależy od konta, regionu i dostawcy; sprawdzam go przed przyjęciem zakresu. Nie gwarantuję dostępności każdego kanału."
        ],
        [
          "Czy muszę udostępniać hasło do Facebooka?",
          "Nie przekazujesz mi swojego hasła, jeśli integracja korzysta z oficjalnej autoryzacji lub nadania roli. Logujesz się u dostawcy i zatwierdzasz zakres dostępu. Niektóre integracje wymagają dodatkowych czynności administratora."
        ],
        [
          "Czy AI samo wysyła odpowiedzi?",
          "Na początku przygotowuje szkice do akceptacji. Automatyczna wysyłka jest osobną decyzją, po testach i w granicach zasad kanału."
        ],
        [
          "Ile kosztuje integracja wiadomości i AI?",
          "Wycena zależy od kanałów, liczby kont i użytkowników, dostępnych API, zakresu automatyzacji i opłat dostawców. Po rozmowie określam zakres pilotażu i osobno koszty utrzymania."
        ]
      ]
    },
    "en": {
      "title": "Unified business inbox – Instagram, Messenger, WhatsApp and email",
      "h1": "All your business messages. One place.",
      "desc": "Unified inbox setup, social and email integrations, lead qualification and AI-assisted replies with human review.",
      "intro": "Customers contact you across social media and email. I configure a shared work queue, account integrations and AI-assisted workflows tailored to your business.",
      "sections": [
        [
          "A unified inbox, not just another subscription",
          "I assess existing tools and custom integrations, configure eligible channels, assign conversations and define escalation rules."
        ],
        [
          "Connect accounts without giving me your password",
          "Where supported, your administrator authorises access directly with the provider and can revoke it. Business account eligibility, provider verification and data processing arrangements may be required."
        ],
        [
          "AI grounded in your business knowledge",
          "The assistant can draft replies from approved pricing, FAQs and policies, collect missing details and hand off to a human. Start with supervised drafts rather than unrestricted sending."
        ],
        [
          "Example: a service enquiry",
          "An incoming message enters the queue, is classified, receives a suggested reply and can become a CRM lead. Your team approves or takes over."
        ]
      ],
      "faq": [
        [
          "Can Messenger and Instagram share an inbox?",
          "Meta Business Suite may be sufficient for basic Meta-only workflows. Cross-channel email, CRM and AI needs can justify a separate integration."
        ],
        [
          "Can WhatsApp, Gmail and TikTok be connected?",
          "Availability depends on account type, permissions, provider and region. WhatsApp Business has its own setup and messaging rules; TikTok messaging access must be checked before scope is agreed."
        ],
        [
          "Do you need my Facebook password?",
          "Not when official account authorisation or delegated roles are available. You authorise the required access yourself."
        ],
        [
          "Can AI send replies automatically?",
          "The pilot begins with drafts. Automatic sending is a separate decision after testing and subject to channel rules."
        ],
        [
          "How much does this cost?",
          "I scope the pilot, implementation and ongoing provider charges individually after reviewing the workflow."
        ]
      ]
    }
  },
  "process": {
    "pl": {
      "title": "Automatyzacja procesów biznesowych – integracje API i AI dla firm",
      "h1": "Automatyzacja procesów biznesowych",
      "desc": "Projektowanie i wdrażanie automatyzacji dla małych i średnich firm: przepływ danych, dokumenty, zadania, CRM, raporty i AI.",
      "intro": "Jeżeli codziennie kopiujesz dane, sprawdzasz kilka paneli, przekazujesz zadania pracownikom lub pilnujesz terminów ręcznie, możemy ograniczyć te powtarzalne czynności. Najpierw porządkuję proces, potem wdrażam technologię.",
      "sections": [
        [
          "Automatyzacja przepływu pracy",
          "Łączę formularze, systemy CRM, pocztę i inne dostępne narzędzia. Nowe zgłoszenie może wywołać zadanie, przypomnienie lub zmianę statusu. Wybieramy działanie, które da się przetestować i zmierzyć."
        ],
        [
          "Automatyzacja dokumentów i raportów",
          "System może porządkować dokumenty, wyciągać uzgodnione pola, przygotowywać zestawienia i sygnalizować brakujące dane. Kwoty, terminy i decyzje o skutkach finansowych wymagają odpowiedniej walidacji."
        ],
        [
          "Agenci AI tam, gdzie rzeczywiście pomagają",
          "Reguły wystarczą do wielu procesów. AI dokładam do klasyfikacji tekstu, streszczeń, wyszukiwania wiedzy i propozycji działań. Operacje o dużym ryzyku pozostają zatwierdzane przez człowieka."
        ],
        [
          "Wdrożenie etapami i pomiar",
          "Mapujemy obecny proces, ustalamy punkt odniesienia, łączymy jedno źródło danych, testujemy błędy i uprawnienia, a następnie oceniamy wynik. Dokumentuję konfigurację, odpowiedzialność i sposób utrzymania."
        ]
      ],
      "faq": [
        [
          "Co można zautomatyzować w małej firmie?",
          "Obsługę formularzy, przekazywanie leadów, przypomnienia, kategoryzację poczty, przygotowanie raportów i roboczych dokumentów. Wybór zależy od powtarzalności pracy i dostępności danych."
        ],
        [
          "Czy trzeba kupić nowy CRM?",
          "Nie zawsze. Najpierw sprawdzam systemy, które już masz. Integracja API lub webhook może wystarczyć; nie wszystkie systemy mają odpowiednie interfejsy."
        ],
        [
          "Czy automatyzacja zawsze wymaga sztucznej inteligencji?",
          "Nie. Przewidywalne reguły bywają tańsze i łatwiejsze do kontrolowania. AI jest przydatne, gdy trzeba interpretować tekst lub przygotować propozycję odpowiedzi."
        ],
        [
          "Jak zmierzyć opłacalność?",
          "Porównujemy czas obsługi, liczbę ręcznych kroków, jakość danych i koszt utrzymania przed i po pilotażu. Nie deklaruję oszczędności bez pomiaru."
        ],
        [
          "Czy wdrażasz automatyzację zdalnie?",
          "Tak, zakres i dostęp uzgadniamy indywidualnie. Administrator zatwierdza uprawnienia, a dane testowe i produkcyjne rozdzielamy odpowiednio do ryzyka."
        ]
      ]
    },
    "en": {
      "title": "Business process automation – API integrations and AI for companies",
      "h1": "Business process automation",
      "desc": "Workflow automation for small and medium-sized businesses: documents, CRM, data, tasks, reporting and AI.",
      "intro": "If your team repeatedly copies data, checks dashboards or assigns tasks manually, we can reduce those repetitive steps. I map the process before choosing the technology.",
      "sections": [
        [
          "Workflow automation",
          "Connect forms, CRM, email and eligible tools. An enquiry can trigger a task, reminder or status update."
        ],
        [
          "Documents and reporting",
          "Extract agreed fields, organise documents, prepare reports and flag missing information. Financially consequential outputs require validation."
        ],
        [
          "AI where it actually helps",
          "Use deterministic rules for predictable tasks and AI for classification, summaries and suggestions. High-risk actions stay subject to human approval."
        ],
        [
          "Pilot and measurement",
          "Map the process, establish a baseline, connect one source, test error paths and permissions, then evaluate the result. Document ownership and maintenance."
        ]
      ],
      "faq": [
        [
          "What can a small business automate?",
          "Forms, lead handoffs, reminders, email classification and report preparation, depending on repetition and available data."
        ],
        [
          "Do I need a new CRM?",
          "Not necessarily. Existing API or webhook integrations may be sufficient."
        ],
        [
          "Does automation always require AI?",
          "No. Predictable rules may be cheaper and easier to control. AI is useful for interpreting text and generating suggestions."
        ],
        [
          "How do you measure ROI?",
          "Compare handling time, manual steps, data quality and maintenance costs before and after the pilot."
        ],
        [
          "Can the implementation be remote?",
          "Yes, with agreed access, administrator approval and appropriate separation of test and production data."
        ]
      ]
    }
  },
  "case": {
    "pl": {
      "title": "B-AI – case study automatyzacji obsługi wiadomości i zadań w firmie",
      "h1": "B-AI: od kilku narzędzi do jednego procesu",
      "desc": "Case study własnego projektu Kacpra Berneckiego: wspólna obsługa wiadomości, integracje, szkice odpowiedzi i kontrolowane automatyzacje firmowe.",
      "intro": "B-AI to mój wewnętrzny projekt usprawniający pracę przy kilku markach. Wcześniejszy projekt B-Code koncentrował się na łączeniu modeli AI. W B-AI upraszczam podejście: ważniejsze jest wykonanie konkretnego procesu niż liczba modeli i narzędzi.",
      "sections": [
        [
          "Problem",
          "Wiadomości, komentarze i e-maile trafiają do różnych kont. Trudno utrzymać jeden sposób kwalifikowania spraw, pilnowania odpowiedzi i rozdzielania zadań między markami."
        ],
        [
          "Rozwiązanie",
          "Przepływ od odczytu dostępnych kanałów przez klasyfikację i propozycję odpowiedzi do kolejki dla właściciela. Konfiguracja korzysta z istniejących integracji, zamiast odtwarzać wszystkie platformy od zera."
        ],
        [
          "Co zostało sprawdzone",
          "W wewnętrznej kontroli z 1 grudnia 2026 r. odczytano 85 pozycji DM i 18 wyników Gmail. Przygotowano jeden nowy prywatny szkic odpowiedzi do zatwierdzenia. Pokrycie kanałów było częściowe; szkic nie został wysłany, a niezależna kontrola jakości nie była wykonana."
        ],
        [
          "Czego nie dowodzi ten test",
          "To zapis jednego przebiegu, nie wynik sprzedaży ani dowód pełnej automatyzacji. Nie potwierdza automatycznego wysyłania, oszczędności czasu ani pełnego dostępu do WhatsApp i TikTok. Demo poniżej przedstawia przykładowy proces na fikcyjnych danych."
        ]
      ],
      "faq": [
        [
          "Czy B-AI jest osobnym produktem do kupienia?",
          "To projekt własny i przykład sposobu wdrażania automatyzacji. Dla firm proponuję usługę dopasowania, konfiguracji i utrzymania przepływu, nie sprzedaż kopii gotowego komunikatora."
        ],
        [
          "Czy mogę mieć podobny system dla swojej firmy?",
          "Tak, po sprawdzeniu Twoich kont, potrzeb, uprawnień oraz dostępnych narzędzi. Zaczynam od jednego procesu i pilotażu."
        ],
        [
          "Czy demonstracja pokazuje prawdziwe wiadomości?",
          "Nie. Wszystkie wiadomości w interaktywnym demo są fikcyjne. Nie łączy się ono z kontami klientów ani nie wysyła wiadomości."
        ]
      ]
    },
    "en": {
      "title": "B-AI case study – business inbox and workflow automation",
      "h1": "B-AI: from separate tools to one workflow",
      "desc": "Kacper Bernecki's internal project: message handling, integrations, draft replies and supervised business automation.",
      "intro": "B-AI is my internal project for work across multiple brands. The earlier B-Code project focused on connecting AI models. B-AI simplifies that approach around concrete business workflows.",
      "sections": [
        [
          "Problem",
          "Messages, comments and email arrive across accounts, making consistent triage, follow-up and task assignment difficult."
        ],
        [
          "Solution",
          "Read available channels, classify enquiries, prepare suggested replies and place them in a human-review queue. Use existing integrations instead of recreating every platform."
        ],
        [
          "What was checked",
          "An internal check on 1 December 2026 read 85 DM items and 18 Gmail results, preparing one new private reply draft for approval. Channel coverage was partial; the draft was not sent and independent quality review was not performed."
        ],
        [
          "What this does not prove",
          "This is one recorded run, not sales performance or evidence of complete automation. It does not establish automatic sending, time savings or complete WhatsApp and TikTok access. The demo uses fictional data."
        ]
      ],
      "faq": [
        [
          "Is B-AI a standalone product?",
          "It is an internal project and implementation example. I offer tailored setup and maintenance rather than a resale copy of an inbox product."
        ],
        [
          "Can I get a similar workflow?",
          "Yes, subject to your accounts, requirements, permissions and tool availability. We start with a scoped pilot."
        ],
        [
          "Does the demo contain real customer messages?",
          "No. All messages are fictional. The demo does not connect to accounts or send messages."
        ]
      ]
    }
  }
};
