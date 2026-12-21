import type { AutomationKind, AutomationLanguage } from "./automation-routes";
import { digitalEmployees } from "./digital-employees";
import { expansionContent } from "./automation-expansion";

export type AutomationCopy = {
  title: string;
  h1: string;
  desc: string;
  intro: string;
  sections: readonly (readonly [string, string])[];
  faq: readonly (readonly [string, string])[];
};

export const automationContent: Record<AutomationKind, Record<AutomationLanguage, AutomationCopy>> = {
  ...expansionContent,
  workers: digitalEmployees,
  "inbox": {
    "pl": {
      "title": "Integracja wiadomości – Instagram, Messenger i WhatsApp",
      "h1": "Wspólna skrzynka wiadomości firmowych",
      "desc": "Wdrożenie wspólnej skrzynki firmowej, integracja wiadomości z social media i e-maila, kwalifikacja leadów oraz odpowiedzi AI z kontrolą pracownika.",
      "intro": "Klient pisze na Instagramie, kolejny na Messengerze, a trzeci wysyła e-mail. Zamiast sprawdzać pięć aplikacji, zespół obsługuje wspólną kolejkę spraw. Konfiguruję integracje, reguły i asystenta AI odpowiednio do Twojej firmy.",
      "sections": [
        [
          "Wspólna skrzynka, nie kolejny abonament bez wdrożenia",
          "Dobieram narzędzia, konfiguruję połączenia i prawa dostępu oraz ustalam, kto przejmuje rozmowy. Automatyzacja Gmaila może zacząć się od oznaczania wiadomości i szkiców. Integracja WhatsApp Business z CRM może dopisywać uzgodnione informacje do sprawy, jeśli pozwalają na to uprawnienia obu systemów."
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
      "title": "Unified inbox for Instagram, Messenger, WhatsApp and email",
      "h1": "A shared inbox for business messages",
      "desc": "Unified inbox setup, social and email integrations, lead qualification and AI-assisted replies with human review.",
      "intro": "Customers contact you across social media and email. I configure a shared work queue, account integrations and AI-assisted workflows tailored to your business.",
      "sections": [
        [
          "A unified inbox, not just another subscription",
          "I configure connections, access and routing. A Gmail rollout can start with labels and drafts. An eligible WhatsApp Business connection can add agreed details to a CRM case, subject to permissions on both sides."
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
      "title": "Automatyzacja procesów biznesowych: integracje API i AI",
      "h1": "Automatyzacja procesów biznesowych",
      "desc": "Projektowanie i wdrażanie automatyzacji dla małych i średnich firm: przepływ danych, dokumenty, zadania, CRM, raporty i AI.",
      "intro": "Jeżeli codziennie kopiujesz dane, sprawdzasz kilka paneli, przekazujesz zadania pracownikom lub pilnujesz terminów ręcznie, możemy ograniczyć te powtarzalne czynności. Najpierw porządkuję proces, potem wdrażam technologię.",
      "sections": [
        [
          "Automatyzacja przepływu pracy",
          "Łączę formularze, CRM, pocztę i inne dostępne narzędzia. Przy zgłoszeniu wybieramy regułę przydziału, sposób unikania podwójnego wpisu i informację dla zespołu, gdy integracja jest niedostępna."
        ],
        [
          "Automatyzacja dokumentów i raportów",
          "System może porządkować dokumenty, wyciągać uzgodnione pola, przygotowywać zestawienia i sygnalizować brakujące dane. Kwoty, terminy i decyzje o skutkach finansowych wymagają odpowiedniej walidacji."
        ],
        [
          "Agenci AI: gdzie pomagają, a gdzie wystarczą zwykłe reguły",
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
          "Czy można połączyć narzędzia w Make, n8n lub Zapier?",
          "Jeśli masz już gotowe przepływy, oceniam ich jakość i dostępne integracje. Przy wyborze narzędzia sprawdzam kiedy potrzebne są webhooki, własny kod, ponawianie i monitoring. Złożone lub nietypowe połączenia wyceniam indywidualnie."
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
      "title": "Business process automation with APIs and AI",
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
          "When to use AI agents and when simple rules are enough",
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
          "Can you work with an existing Make, n8n or Zapier setup?",
          "I review the workflows and available integrations first. The choice depends on webhook support, custom code, retry behaviour and monitoring. I scope complex or unusual connections individually."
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
      "title": "B-AI dla firm | Automatyzacja obsługi klienta i panel CRM",
      "h1": "B-AI dla firm",
      "desc": "Zobacz, jak B-AI zamienia wiadomości klientów w zadania w CRM. Obejrzyj filmy z telefonu i komputera. Wypróbuj czat i ułóż własny panel zamówień.",
      "intro": "Kto czeka na odpowiedź? Które zamówienia trzeba dziś wysłać? B-AI łączy wiadomości, sprzedaż i zadania zespołu. Sprawdź na przykładowych danych, co może przejąć w Twojej firmie.",
      "sections": [
        [
          "Sklep z trzema skrzynkami",
          "Klient pyta na Instagramie o kurtkę. Po podłączeniu stanów magazynowych i cennika dostaw B-AI może sprawdzić rozmiar, przygotować odpowiedź z linkiem i przekazać nietypową prośbę pracownikowi. W panelu widać, ile pytań czeka na odpowiedź."
        ],
        [
          "Wypożyczalnia z listą rezerwacji",
          "Właściciel wypożyczalni kajaków chce wiedzieć, ile osób nie potwierdziło jutrzejszego terminu. W czacie wpisuje „Dodaj wykres oczekujących rezerwacji”. Po połączeniu z kalendarzem pracownik może sprawdzić listę przed wysłaniem przypomnień."
        ],
        [
          "Od zapytania do zadania w CRM",
          "Klient prosi o wycenę. Zamiast przeklejać wiadomość, handlowiec może dostać w CRM opis sprawy, termin kontaktu i listę brakujących informacji. Nietypowa cena lub rabat czeka na decyzję osoby odpowiedzialnej."
        ],
        [
          "Publikacje dla kilku marek",
          "Jeden zespół obsługuje różne profile. B-AI może dopasować tekst do marki, przypisać szkic do właściwego konta i poprosić o akceptację. W teście powstały cztery szkice dla czterech marek. Żaden nie został opublikowany."
        ],
        [
          "Co sprawdziłem we własnych projektach",
          "B-AI rozwijam na bazie doświadczeń z B-Code, Cardevo, Bernecki.dev, StarCars i Re-Energy System. W teście 1 grudnia 2026 roku system odczytał 85 pozycji z wiadomości prywatnych i 18 wyników z Gmaila. Jedna odpowiedź trafiła do szkiców."
        ],
        [
          "Jak zacząć wdrożenie",
          "Wybierz sprawę, która regularnie wraca. Ustalimy źródło danych, uprawnienia oraz moment, w którym potrzebna jest decyzja człowieka. Na próbce spraw sprawdzimy poprawność odpowiedzi i zmierzymy czas do pierwszego kontaktu."
        ]
      ],
      "faq": [
        [
          "Co to jest B-AI i kto je wdraża?",
          "B-AI to asystent dla firm z własnym panelem sterowania. Kacper Bernecki wdraża go na zamówienie, łączy wybrane narzędzia i ustala z zespołem, które decyzje wymagają zatwierdzenia."
        ],
        [
          "Co można przetestować na stronie?",
          "Opisz swoją firmę lub wpisz „Pokaż wiadomości bez odpowiedzi na wykresie słupkowym”. Możesz przesuwać i powiększać wykresy. Publiczny czat korzysta z przykładowych danych i nie ma dostępu do kont Twojej firmy."
        ],
        [
          "Czy B-AI obsłuży Instagram, Messengera i CRM?",
          "Można połączyć firmowe skrzynki z CRM, jeśli konta mają odpowiednie uprawnienia. Najpierw sprawdzamy dostęp, potem ustalamy, kiedy przygotować szkic odpowiedzi, utworzyć zadanie lub poprosić pracownika o decyzję."
        ],
        [
          "Ile kosztuje wdrożenie B-AI?",
          "Na wycenę wpływają liczba wiadomości, kanały kontaktu, dostęp do CRM i zasady zatwierdzania. Osobno wyceniamy uruchomienie i testy oraz bieżące użytkowanie i wsparcie."
        ],
        [
          "Gdzie zapisuje się historia czatu?",
          "Historia zostaje w bieżącym profilu przeglądarki. Gdy odpowiedź wymaga przetworzenia rozmowy, przekazujemy ograniczony fragment. Używaj przykładów bez danych osobowych i poufnych informacji."
        ]
      ]
    },
    "en": {
      "title": "B-AI for business | Customer service and a custom dashboard",
      "h1": "B-AI for business",
      "desc": "See how B-AI turns customer messages into CRM tasks. Watch desktop and mobile demos, then try the chat and customise your own dashboard with sample orders.",
      "intro": "Which customers still need a reply? Which orders are waiting to ship? B-AI brings messages, sales and team tasks together. Try it with sample data, then ask what it could do for your business.",
      "sections": [
        [
          "An online shop with three inboxes",
          "A customer asks about a jacket on Instagram. With access to stock and delivery information, B-AI can check the size, draft a reply with a product link and flag an unusual request for a team member. The dashboard can show which enquiries still need a reply."
        ],
        [
          "A booking desk with a waiting list",
          "A kayak rental desk needs to see tomorrow’s unconfirmed bookings. Ask B-AI to create a chart of pending bookings. In a connected system, a member of staff can check the list before sending reminders."
        ],
        [
          "From enquiry to a CRM task",
          "A customer requests a quote. A sales rep can receive a CRM task with a summary, a follow-up date and a list of missing details. Special pricing and discounts stay with the person authorised to approve them."
        ],
        [
          "Publishing for several brands",
          "B-AI can adapt a draft to a brand, assign it to the correct account and request approval. In one test it saved four drafts across four brands. None were published."
        ],
        [
          "What I tested in my own projects",
          "B-AI builds on work with B-Code, Cardevo, Bernecki.dev, StarCars and Re-Energy System. On 1 December 2026 the system read 85 direct message items and 18 Gmail results. It saved one draft reply for review."
        ],
        [
          "Where to start",
          "Choose a recurring task. We identify the data source, check permissions and agree where a person needs to make a decision. We then review reply quality and measure time to first contact on a sample of enquiries."
        ]
      ],
      "faq": [
        [
          "What is B-AI and who builds it?",
          "B-AI is a business assistant and custom dashboard by Kacper Bernecki. Each implementation connects selected tools and defines which actions the team approves."
        ],
        [
          "What can I try here?",
          "Ask a question about your business or type “Show unanswered messages as a bar chart”. Move and resize the widgets. The public chat uses sample figures and cannot access your company accounts."
        ],
        [
          "Does B-AI work with Instagram, Messenger and a CRM?",
          "A rollout can connect eligible business inboxes to a CRM. We check access first, then agree when to draft a reply, assign a task or involve a person."
        ],
        [
          "How much does a rollout cost?",
          "A quote depends on message volume, channels, CRM access and approval rules. Setup and testing are priced separately from ongoing usage and support."
        ],
        [
          "Where are chats saved?",
          "History stays in the current browser profile. A limited part of the conversation is sent for processing when needed. Use fictional examples and leave out personal or confidential information."
        ]
      ]
    }
  },
  "social": {
    "pl": {
      "title": "Automatyzacja social media z AI – Facebook i Instagram",
      "h1": "Automatyzacja publikacji w social media",
      "desc": "Wdrażam automatyzację social media: własne zdjęcia i filmy, ręczne posty lub treści z AI, kontrola jakości, akceptacja i harmonogram publikacji.",
      "intro": "Masz gotowy film albo zdjęcie? Nie musisz powtarzać tych samych czynności w aplikacjach Facebooka, Instagrama i innych sieci. Wdrażam wspólny proces przygotowania postów i publikacji: sam tworzysz materiał, zlecasz AI dopracowanie opisu albo zaczynasz od polecenia. Ty kontrolujesz, co pojawia się na profilach.",
      "sections": [
        [
          "Trzy sposoby przygotowania posta",
          "Wgraj gotowy film lub zdjęcie i własny opis. Możesz również poprosić AI o dopracowanie opisu do Twojego materiału, albo zlecić przygotowanie propozycji treści od początku — na podstawie briefu, wiedzy o firmie i zatwierdzonych zasobów. AI nie jest obowiązkowe."
        ],
        [
          "Jedna kolejka publikacji",
          "Wybierasz profile i format, ustawiasz termin lub publikację po akceptacji. System przygotowuje osobne wersje dostosowane do kanałów, zamiast wymagać ponownego wgrywania i klikania w każdej aplikacji."
        ],
        [
          "Kontrola przed publikacją",
          "Pracownik widzi dokładny materiał, opis, właściwy profil, format i termin. Może poprawić, zaakceptować albo odrzucić propozycję. Zmiana treści po zatwierdzeniu wymaga ponownego sprawdzenia. Stan publikacji powinien wynikać z odpowiedzi dostawcy, a nie z deklaracji AI."
        ],
        [
          "Obsługiwane konta i integracje",
          "Zakres ustalam po sprawdzeniu dostępności oficjalnych API lub autoryzowanych integracji. Facebook, Instagram, LinkedIn, TikTok i inne sieci mają różne wymagania zależne od typu konta, uprawnień, materiału i formatu. Nie obiecuję automatycznej publikacji każdego rodzaju relacji, rolki czy posta."
        ],
        [
          "Autoryzacja bez przekazywania hasła",
          "Jeśli dostawca obsługuje oficjalne logowanie lub nadanie roli, właściciel sam autoryzuje konto. Ustalamy osobno dostęp do publikacji, danych i harmonogramu; dostęp można odwołać."
        ],
        [
          "Wdrożenie i utrzymanie",
          "Konfiguruję proces, konta, kolejkę akceptacji i integracje. Zaczynam od jednego profilu i testowego szkicu. Zespół sprawdza poprawki, wygaśnięcie autoryzacji oraz informację o błędzie publikacji. Kolejne profile dodajemy po odbiorze. To usługa wdrożeniowa dopasowana do firmy, nie obowiązkowy zakup nowej aplikacji."
        ]
      ],
      "faq": [
        [
          "Jak automatycznie publikować posty na Facebooku i Instagramie?",
          "Do prostego planowania tych dwóch sieci może wystarczyć Meta Business Suite. Jeśli chcesz połączyć więcej profili, własne materiały, AI, reguły akceptacji i harmonogram, można skonfigurować wspólną kolejkę z odpowiednimi integracjami."
        ],
        [
          "Czy mogę tworzyć posty samodzielnie, bez AI?",
          "Tak. Możesz dostarczyć gotowe media i własny tekst; AI jest opcją, a system przejmuje wybrane czynności związane z przygotowaniem, kontrolą i publikacją."
        ],
        [
          "Czy AI może przygotować post, grafikę albo rolkę?",
          "Może przygotować tekst, pomysł lub materiał za pomocą odpowiednich narzędzi, zależnie od zakresu i kosztów. Przed publikacją potrzebna jest kontrola finalnego pliku i treści; sama propozycja nie jest gotowym materiałem."
        ],
        [
          "Czy mogę zatwierdzić post z telefonu?",
          "Można zaprojektować mobilną kolejkę, w której widzisz konkretną wersję treści, konto i termin oraz decydujesz o publikacji. Zakres ustalamy w pilotażu."
        ],
        [
          "Czy można publikować równocześnie na kilku profilach?",
          "Tak, tam gdzie integracje i format materiału na to pozwalają. Każdy profil i format trzeba zweryfikować osobno."
        ],
        [
          "Ile kosztuje automatyzacja social media?",
          "Koszt zależy od liczby kont, kanałów, rodzaju treści, generacji AI i dostawców API. Wyceniam wdrożenie i bieżące utrzymanie oddzielnie."
        ]
      ]
    },
    "en": {
      "title": "Social media automation for Facebook and Instagram with AI",
      "h1": "Social media publishing automation",
      "desc": "Social media automation setup: own photos and videos, manual posts or AI-assisted content, human approval and scheduling.",
      "intro": "Already have a video or photo? Avoid repeating the same work in every social app. I configure a shared workflow for creating and publishing posts: write your own, ask AI to refine a caption, or start with a brief. You remain in control of what goes live.",
      "sections": [
        [
          "Three ways to prepare a post",
          "Upload your own media and caption, ask AI to refine your caption, or request a new content proposal based on your brief and approved brand assets. AI is optional."
        ],
        [
          "One publishing queue",
          "Choose profiles and formats, then a schedule or approval-triggered publication. Prepare channel-specific versions without uploading and entering everything again."
        ],
        [
          "Review before publishing",
          "Review the exact asset, caption, destination account, format and time. Edit, approve or reject it. Changes after approval require another check. Publication status must be based on the provider response."
        ],
        [
          "Accounts and integrations",
          "I verify official APIs or authorised integrations first. Facebook, Instagram, LinkedIn, TikTok and other networks have different eligibility, account, permission and format requirements. Not every post, story or reel format can be automated."
        ],
        [
          "Authorise without sharing passwords",
          "Where supported, administrators sign in directly with the provider or delegate a role. Define and revoke permissions as appropriate."
        ],
        [
          "Implementation and maintenance",
          "I configure accounts, review workflows and integrations, starting with a test draft and one eligible profile. The team tests edits, expired authorisation and how publishing failures are reported. This is a tailored implementation service, not a mandatory new app subscription."
        ]
      ],
      "faq": [
        [
          "How can I automate Facebook and Instagram posts?",
          "Meta Business Suite may be sufficient for simple scheduling. A shared workflow can combine additional profiles, your own assets, AI and approval rules where integrations allow."
        ],
        [
          "Can I create posts without AI?",
          "Yes. Supply your own media and caption; AI assistance is optional."
        ],
        [
          "Can AI create posts, graphics or videos?",
          "Depending on tools and budget, AI can prepare copy, concepts or media. Review the final asset and text before publishing."
        ],
        [
          "Can I approve posts on my phone?",
          "A mobile review queue can show the exact version, destination and scheduled time for approval. Scope is agreed in the pilot."
        ],
        [
          "Can I publish to multiple profiles?",
          "Yes, subject to each account, format and integration's eligibility."
        ],
        [
          "How much does it cost?",
          "Costs depend on channels, accounts, content generation and provider charges. Implementation and ongoing costs are scoped separately."
        ]
      ]
    }
  }
};
