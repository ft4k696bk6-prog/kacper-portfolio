export type CommercialServiceDetail = {
  title: string;
  category: string;
  problem: string;
  scenario: string;
  decision: string;
  caution: string;
  proofUrl: string;
  proofLabel: string;
  updatedAt?: string;
  related?: string[];
  offer?: { intro: string; scope: string[]; check: string[]; result: string };
  faq?: { q: string; a: string }[];
};

/**
 * Odrebne, sprawdzalne potrzeby klientow. Nie tworzyc automatycznie duplikatow
 * najwazniejszych stron ofertowych: /tworzenie-stron-internetowych,
 * /crm-i-aplikacje-webowe, /google-ads-dla-firm itd.
 */
export const commercialServiceDetails: Record<string, CommercialServiceDetail> = {
  "kalkulator-wyceny-na-strone": {
    "title": "Kalkulator wyceny na stronę – projekt i wdrożenie",
    "category": "Strony i sprzedaż",
    "problem": "Klient pyta o cenę, ale pracownik musi każdorazowo dopytywać o te same wymiary, materiały i warianty. Prosty kalkulator cen lub konfigurator produktu pozwala zebrać komplet parametrów, przedstawić orientacyjną wycenę i przekazać zapytanie do handlowca.",
    "scenario": "Przykład: firma sprzedająca okna lub meble definiuje wymiary, materiały, cennik i dopłaty. Odwiedzający wybiera parametry, widzi szacunkowy koszt i może wysłać podsumowanie wraz z kontaktem. Podobny mechanizm można dopasować do remontów, usług instalacyjnych lub motoryzacji; zakres ustalamy na podstawie rzeczywistych reguł wyceny.",
    "decision": "Warto zacząć od jednego produktu lub usługi, dla której firma posiada powtarzalną metodę wyceny. Jeżeli indywidualna wycena wymaga oględzin, kalkulator może zbierać dane zamiast podawać wiążącą cenę.",
    "caution": "Firma odpowiada za aktualność cennika, stawki, podatki i reguły biznesowe. Wycenę orientacyjną oznaczamy jako taką. Modele 3D, płatności, PDF i integracja z CRM wymagają odrębnego potwierdzenia zakresu i możliwości technicznych.",
    "proofUrl": "/case-studies/starcars",
    "proofLabel": "StarCars – strona usługowa z kalkulatorem kosztów importu",
    "updatedAt": "2026-12-10",
    "related": [
      "landing-page",
      "integracje-api",
      "aplikacje-webowe-na-zamowienie"
    ],
    "offer": {
      "intro": "Projektuję kalkulatory cen i konfiguratory produktów dla firm, które chcą usprawnić wycenę na istniejącej stronie internetowej lub w osobnej aplikacji.",
      "scope": [
        "Ustalenie parametrów, danych wejściowych, reguł wyceny i sposobu aktualizacji cen przez właściciela",
        "Responsywny formularz wyboru wariantów, czytelne podsumowanie i walidacja danych",
        "Porównanie wyników z zaakceptowanymi przykładami, w tym wartości graniczne i błędy wejściowe",
        "Integracja z obecną witryną oraz uzgodniony sposób przekazania zapytania do e-maila lub CRM",
        "Pomiar zapytań po wycenie oraz opcjonalny eksport PDF po weryfikacji zakresu"
      ],
      "check": [
        "Czy masz cennik, arkusz lub przykładowe wyceny, które definiują reguły?",
        "Czy klient ma dostać cenę orientacyjną, przedział czy tylko formularz zapytania?",
        "Kto aktualizuje ceny, rabaty i opcje produktu?",
        "Czy potrzebny jest podgląd wizualny, plik PDF lub integracja z CRM?"
      ],
      "result": "Kalkulator przetestowany na uzgodnionych przykładach, zbierający dane potrzebne do wyceny i przekazania zapytania."
    },
    "faq": [
      {
        "q": "Czy można dodać kalkulator do istniejącej strony?",
        "a": "Tak, jeżeli obecna platforma pozwala osadzić lub zintegrować aplikację. Przed wyceną sprawdzamy sposób wdrożenia, uprawnienia, dostęp do kodu oraz zgodność mobilną."
      },
      {
        "q": "Ile kosztuje stworzenie kalkulatora wyceny?",
        "a": "Cena zależy od liczby reguł, wariantów, sposobu zarządzania cennikiem, podglądu wizualnego i integracji. Najpierw ustalamy przykłady wejścia i oczekiwanych wyników, potem wyceniamy konkretny zakres."
      },
      {
        "q": "Czy kalkulator może generować leady i oferty PDF?",
        "a": "Można zaprojektować przekazanie parametrów wyceny do formularza, CRM lub dokumentu PDF. Wymaga to ustalenia formatu, podstawy przetwarzania danych, dostępu do systemów i testów dostarczania zapytań."
      },
      {
        "q": "Czy można przygotować konfigurator produktu do WordPressa, WooCommerce, Shoper lub PrestaShop?",
        "a": "Najpierw sprawdzam możliwości techniczne sklepu, API i sposób osadzania modułów. Konfigurator może zbierać parametry produktu i przygotować orientacyjną wycenę; dostępność koszyka, wariantów i synchronizacji zależy od danej platformy."
      },
      {
        "q": "Jak przygotować kalkulator wyceny okien, mebli, druku 3D lub instalacji elektrycznej?",
        "a": "Przekaż cennik, przykładowe obliczenia oraz reguły dla wymiarów, materiałów, robocizny i dopłat. Najpierw testujemy prawidłowość wyników; podgląd 3D wymaga osobnego zakresu i nie jest niezbędny do pierwszego kalkulatora."
      }
    ]
  },
  "dokonczenie-aplikacji": {
    "title": "Dokończenie i naprawa aplikacji webowej",
    "category": "Aplikacje i utrzymanie",
    "problem": "Masz prototyp aplikacji, kod po poprzednim wykonawcy albo projekt rozpoczęty w Lovable, Bolt, Replit, v0 czy z pomocą Cursor. Interfejs wygląda obiecująco, ale logowanie, formularze, baza danych lub wdrożenie nie działają w wymaganych scenariuszach.",
    "scenario": "Najpierw odtwarzamy konkretny problem na środowisku testowym i przeglądamy repozytorium. Ustalamy, co można zachować, co wymaga poprawy oraz które funkcje są niezbędne przed udostępnieniem aplikacji użytkownikom. Dopiero po diagnozie wybieramy naprawę, refaktoryzację lub odbudowę fragmentu.",
    "decision": "Jeżeli kluczowy proces działa, często warto poprawić istniejący projekt zamiast od początku budować cały system. Jeśli kod, licencje albo architektura uniemożliwiają bezpieczną naprawę, jasno określamy ograniczenia przed dalszymi pracami.",
    "caution": "Nie gwarantuję uratowania dowolnego projektu ani pełnego bezpieczeństwa na podstawie samego audytu. Zmiany produkcyjne wymagają testów, kopii zapasowych i uzgodnienia dostępu. Przy systemach regulowanych lub wysokiego ryzyka może być potrzebny niezależny specjalista.",
    "proofUrl": "/case-studies/b-crm",
    "proofLabel": "B-CRM – przykład aplikacji webowej i pracy z rolami (nie realizacja naprawy Lovable)",
    "updatedAt": "2026-12-10",
    "related": [
      "aplikacje-webowe-na-zamowienie",
      "mvp-dla-startupow",
      "integracje-api"
    ],
    "offer": {
      "intro": "Pomagam przejąć istniejący kod aplikacji, ustalić źródło problemów i doprowadzić uzgodniony zakres do stanu możliwego do przetestowania i wdrożenia.",
      "scope": [
        "Płatna diagnoza repozytorium, sposobu uruchomienia, zależności i nieudanych scenariuszy",
        "Lista błędów i ryzyk, priorytet funkcji oraz kryteria odbioru przed właściwą realizacją",
        "Naprawa wybranych funkcji, integracji API, formularzy i logiki po stronie serwera",
        "Weryfikacja logowania, uprawnień, walidacji danych i ochrony sekretów w zakresie projektu",
        "Testy uzgodnionych przypadków na środowisku testowym, dokumentacja zmian i plan wdrożenia"
      ],
      "check": [
        "Czy masz prawa do kodu i dostęp do repozytorium?",
        "Które działanie jest dziś zablokowane i jak można odtworzyć problem?",
        "Czy aplikacja ma już użytkowników i dane produkcyjne?",
        "Które funkcje są krytyczne dla pierwszego wdrożenia?"
      ],
      "result": "Diagnoza i uzgodniony zestaw poprawek z wynikami testów, które pozwalają zdecydować o gotowości do wdrożenia."
    },
    "faq": [
      {
        "q": "Czy naprawiasz aplikacje stworzone przez AI?",
        "a": "Możemy zacząć od oceny kodu wygenerowanego w Lovable, Bolt, Replit, v0 lub innym narzędziu. Warunkiem jest dostęp do kodu i możliwość bezpiecznego odtworzenia działania. Sam generator nie przesądza, czy projekt da się naprawić."
      },
      {
        "q": "Czy trzeba budować wszystko od nowa?",
        "a": "Nie zawsze. Najpierw sprawdzamy sprawne części, błędy, zależności i wymagania. Wybór między naprawą a przebudową powinien wynikać z kosztu, ryzyka i zakresu dalszego utrzymania."
      },
      {
        "q": "Jak wyceniasz dokończenie istniejącej aplikacji?",
        "a": "Najpierw potrzebna jest diagnoza. Wycena realizacji opiera się na liście konkretnych błędów i funkcji, dostępie do projektu, zależnościach oraz kryteriach odbioru."
      },
      {
        "q": "Tworzenie aplikacji przez AI: kiedy potrzebny jest programista?",
        "a": "Gdy prototyp ma działać dla realnych użytkowników, sprawdzamy logowanie, uprawnienia, zapisy danych, integracje i błędy wdrożenia. Nie trzeba porzucać działającego interfejsu; zakres poprawek wynika z audytu."
      },
      {
        "q": "Czy można przejąć niedokończony projekt po innym wykonawcy?",
        "a": "Tak, po sprawdzeniu prawa do kodu, możliwości uruchomienia projektu, dokumentacji i dostępów. Najpierw ustalamy jeden problem do odtworzenia oraz sposób odbioru zmian."
      }
    ]
  },
  "aplikacja-zamiast-excela": {
    "title": "Aplikacja zamiast Excela – panel dla firmy",
    "category": "CRM i sprzedaż",
    "problem": "Pracownicy prowadzą zlecenia, klientów lub zadania w kilku plikach Excel i Google Sheets. Dane się dublują, statusy są nieaktualne, a menedżer nie ma pewności, kto odpowiada za następny krok.",
    "scenario": "Na przykład firma usługowa importuje przykładowe zlecenia z arkusza, pracownicy dostają własne konta i aktualizują statusy w panelu. Osoba zarządzająca widzi kolejkę realizacji i może eksportować raport. Zasady dostępu oraz historia zmian są projektowane pod rzeczywisty proces, nie według wyglądu arkusza.",
    "decision": "Jeśli wystarczy jeden współdzielony arkusz, nie warto kupować rozbudowanej aplikacji. Własny panel ma sens, gdy potrzebujesz powtarzalnych operacji, wielu ról, integracji, historii zmian albo ograniczenia dostępu do danych.",
    "caution": "Migracja wymaga weryfikacji formuł, kompletności rekordów, duplikatów, uprawnień i kopii zapasowej. Nie zastępujemy systemu ERP, MES lub programu księgowego bez odrębnej analizy wymagań.",
    "proofUrl": "/realizacje/reenergy-crm",
    "proofLabel": "Re-Energy – przykład systemu CRM dla zespołu sprzedaży",
    "updatedAt": "2026-12-10",
    "related": [
      "wdrozenie-crm",
      "integracje-api",
      "aplikacje-webowe-na-zamowienie"
    ],
    "offer": {
      "intro": "Projektuję aplikacje webowe i panele firmowe, które porządkują procesy wykonywane dziś w Excelu, Google Sheets lub ręcznie aktualizowanych plikach.",
      "scope": [
        "Mapa kolumn, formuł, zależności, użytkowników i aktualnego procesu pracy",
        "Prototyp najważniejszego widoku: zlecenia, klienci, zadania lub status realizacji",
        "Model danych, walidacja, role pracowników i uprawnienia po stronie serwera",
        "Import próbki Excel/CSV, sprawdzenie zgodności rekordów i sposobu aktualizacji",
        "Testy z pracownikami, instrukcja użytkowania, eksport i plan przejścia z arkusza"
      ],
      "check": [
        "Które dane i czynności są najważniejsze dla firmy?",
        "Ile osób korzysta z arkusza i które dane powinny widzieć?",
        "Czy potrzebujesz raportów, powiadomień lub połączenia z CRM?",
        "Co będzie dowodem, że nowy panel działa lepiej niż dotychczasowy arkusz?"
      ],
      "result": "Pierwszy uzgodniony proces przeniesiony do aplikacji z testowanym importem i dostępem, bez niepotrzebnej rozbudowy systemu."
    },
    "faq": [
      {
        "q": "Czy można przenieść dane z Excela do aplikacji?",
        "a": "Tak, po analizie struktury arkusza i jakości danych. Najpierw importujemy próbkę, sprawdzamy zgodność i reguły, a dopiero później uzgadniamy pełną migrację."
      },
      {
        "q": "Czy aplikacja może działać dla wielu pracowników?",
        "a": "Może mieć odrębne konta, role i widoki, pod warunkiem właściwej konfiguracji autoryzacji i testów uprawnień. Zakres dostępu ustalamy wspólnie przed wdrożeniem."
      },
      {
        "q": "Ile kosztuje zamiana Excela na aplikację?",
        "a": "Wycena zależy od złożoności procesu, formuł, liczby ról, integracji i danych do migracji. Najbezpieczniej zacząć od jednego modułu i rozszerzyć go po testach użytkowników."
      },
      {
        "q": "Czy zamiast arkusza można zrobić system do zarządzania firmą lub zadaniami w zespole?",
        "a": "Tak. Zacznijmy od jednego procesu, np. zleceń, statusów, terminów lub zadań. Panel może mieć osobne konta i role, filtrowanie, historię zmian i eksport. Nie każda firma potrzebuje od razu rozbudowanego systemu."
      },
      {
        "q": "Jak wybrać aplikację do zarządzania projektami i zleceniami?",
        "a": "Jeżeli gotowe narzędzie wystarcza, zwykle nie warto budować własnego. Dedykowane rozwiązanie rozważamy, gdy potrzebne są nietypowe reguły procesu, uprawnienia lub połączenia z innymi systemami."
      }
    ]
  },
  "landing-page": {
    "title": "Landing page sprzedażowy – projekt i wdrożenie",
    "category": "Strony i sprzedaż",
    "problem": "Masz reklamę lub jedną konkretną usługę, ale strona kieruje odbiorcę do całego menu. Potrzebujesz prostego procesu od kliknięcia do formularza lub rozmowy, bez zbędnych wyborów.",
    "scenario": "Dla kampanii lokalnej można przygotować jedną stronę z ofertą, sekcją najczęstszych obiekcji, widocznym numerem telefonu i formularzem wysyłającym dane do CRM.",
    "decision": "Warto zacząć od landing page, gdy kampania ma jeden cel. Jeśli prezentujesz wiele usług i chcesz budować ruch organiczny na różnych tematach, lepsza będzie rozbudowana witryna firmowa.",
    "caution": "Wskaźnikiem sukcesu powinny być wartościowe zapytania, a nie sama liczba kliknięć reklamy.",
    "proofUrl": "/case-studies/starcars",
    "proofLabel": "StarCars – strona i kalkulator",
    "faq": [
      {
        "q": "Ile kosztuje landing page i co powinien zawierać?",
        "a": "Cena zależy od liczby wariantów, treści, integracji formularza, analityki i potrzebnych testów. Najważniejsze elementy to czytelna oferta, dowód doświadczenia, jedno wezwanie do działania i działający kontakt."
      },
      {
        "q": "Kiedy zamiast strony firmowej wybrać landing page?",
        "a": "Landing sprawdza się przy konkretnej kampanii lub produkcie. Jeżeli klienci wyszukują wiele usług, lepsza będzie witryna z odrębnymi, wartościowymi stronami ofertowymi."
      }
    ],
    "updatedAt": "2026-12-10"
  },
  "wdrozenie-crm": {
    "title": "Wdrożenie CRM w firmie – migracja i konfiguracja",
    "category": "CRM i sprzedaż",
    "problem": "Kontakty klientów żyją w arkuszach, wiadomościach i prywatnych telefonach. Przy zmianie handlowca trudno sprawdzić, kto ma oddzwonić, jaki jest status oferty i czy nie doszło do duplikatu.",
    "scenario": "Zaczynamy od mapy etapów sprzedaży, przenosimy próbkę kontaktów, ustawiamy widoki handlowców i menedżerów, a po testach przechodzimy na właściwe dane.",
    "decision": "Nie zawsze potrzebny jest nowy system od zera. Najpierw warto sprawdzić, czy obecne narzędzie można skonfigurować, zintegrować lub rozbudować.",
    "caution": "Przed migracją ustalamy uprawnienia, odpowiedzialność za dane i plan wycofania zmian.",
    "proofUrl": "/case-studies/b-crm",
    "proofLabel": "B-CRM – role, leady i zadania",
    "faq": [
      {
        "q": "Ile kosztuje wdrożenie CRM dla małej firmy?",
        "a": "To zależy od liczby użytkowników, zakresu migracji, dostępnych integracji i potrzebnych uprawnień. Można rozpocząć od konfiguracji jednego pipeline'u i importu próbki danych, a dopiero później rozszerzać funkcje."
      },
      {
        "q": "Czy CRM można dostosować do biura nieruchomości, autodetailingu, biura rachunkowego lub firmy produkcyjnej?",
        "a": "Tak, jeżeli proces da się jasno opisać. Biuro nieruchomości może śledzić kontakty i prezentacje, detailing — zapytania i terminy, a firma produkcyjna — ofertowanie i etapy zlecenia. Rozwiązanie nie zastępuje specjalistycznego ERP, systemu księgowego ani systemu branżowego bez analizy."
      },
      {
        "q": "Jak wygląda integracja CRM z ERP?",
        "a": "Najpierw ustalamy system źródłowy, które pola mają być synchronizowane, identyfikatory rekordów i sposób obsługi błędów. Niezbędne są udokumentowane możliwości API i odpowiednie uprawnienia."
      }
    ],
    "updatedAt": "2026-12-10"
  },
  "crm-z-ai": {
    "title": "CRM z AI – podsumowania, klasyfikacja i automatyzacja",
    "category": "AI i CRM",
    "problem": "Handlowcy tracą czas na czytanie długich historii kontaktu i przepisywanie notatek. Reguły i modele AI mogą skracać część czynności, ale nie powinny samodzielnie zmieniać wrażliwych danych.",
    "scenario": "Moduł może proponować streszczenie leada i następny krok, a pracownik zatwierdza zapis w CRM. Jakość mierzymy na ustalonej próbce prawdziwych scenariuszy.",
    "decision": "Najpierw porządkujemy statusy i bazę danych. Jeśli informacje w CRM są niekompletne, AI będzie wzmacniało chaos zamiast go naprawiać.",
    "caution": "Ważne są zakres udostępnianych danych, koszt zapytań do modeli i ręczna kontrola krytycznych operacji.",
    "proofUrl": "/case-studies/b-crm",
    "proofLabel": "B-CRM – przykład bazy do integracji (bez deklaracji gotowego AI)"
  },
  "chatbot-ai-dla-firm": {
    "title": "Chatbot AI na stronę firmy – obsługa pytań i leadów",
    "category": "AI i obsługa klienta",
    "problem": "Klienci pytają w kółko o cennik, dostępność usług i warunki współpracy, często wieczorem. Zwykły formularz nie odpowiada na pytania i nie pomaga dobrać odpowiedniej usługi.",
    "scenario": "Bot może korzystać wyłącznie z zaakceptowanej bazy wiedzy, pokazywać linki do ofert, zebrać kontakt za zgodą i przekazać trudne pytania człowiekowi.",
    "decision": "Chatbot ma sens, gdy baza wiedzy jest aktualna i firma umie szybko odbierać przekazane rozmowy. Przy kilku pytaniach miesięcznie wystarczy dobrze napisane FAQ.",
    "caution": "Nie obiecuję bezbłędnych odpowiedzi; przed uruchomieniem potrzebne są testy faktów, odmów i przypadków nietypowych.",
    "proofUrl": "/wdrozenia-ai-dla-firm",
    "proofLabel": "Jak projektuję i testuję wdrożenia AI",
    "faq": [
      {
        "q": "Jaki chatbot dla firmy ma sens?",
        "a": "Taki, który zna zatwierdzoną ofertę, ceny i zasady, odpowiada na powtarzalne pytania oraz przekazuje trudne sprawy pracownikowi. Wybór między prostymi regułami a AI zależy od liczby i rodzaju rozmów."
      },
      {
        "q": "Czy bot może działać na stronie i w komunikatorach?",
        "a": "Zakres zależy od dostępnych oficjalnych API, uprawnień i zasad platform. Najpierw testujemy jeden kanał, poprawność odpowiedzi i bezpieczne przekazanie rozmowy."
      }
    ],
    "updatedAt": "2026-12-10"
  },
  "wirtualna-recepcjonistka-ai": {
    "title": "Wirtualna recepcjonistka AI – zapytania i rezerwacje",
    "category": "AI i obsługa klienta",
    "problem": "Recepcja lub właściciel firmy nie nadąża za pytaniami o terminy, odwołaniami wizyt i podstawowymi informacjami. Sam kalendarz nie wyjaśnia klientom zasad usługi.",
    "scenario": "Asystent zbiera rodzaj usługi i preferowany termin, sprawdza dostępność przez kalendarz oraz zapisuje zgłoszenie po potwierdzeniu. W sprawach niejednoznacznych przekazuje rozmowę pracownikowi.",
    "decision": "Najpierw ustalamy kanał: czat na stronie, komunikator albo telefon. Obsługa głosowa wymaga dodatkowych integracji i nie jest automatycznym dodatkiem do chatbota.",
    "caution": "Rezerwacje muszą być potwierdzane w rzeczywistym kalendarzu, a nie proponowane na podstawie zgadywania przez model.",
    "proofUrl": "/wdrozenia-ai-dla-firm",
    "proofLabel": "Proces wdrożeń AI",
    "faq": [
      {
        "q": "Czy system rezerwacji online można połączyć z asystentem obsługi klienta?",
        "a": "Tak, jeżeli kalendarz udostępnia wiarygodną informację o dostępności i możliwość zapisu. Najpierw ustalamy zasady zmian, anulowania, potwierdzenia i przekazania nietypowej sprawy człowiekowi."
      }
    ],
    "updatedAt": "2026-12-10"
  },
  "automatyzacja-obslugi-klienta": {
    "title": "Automatyzacja obsługi klienta – formularze, e-mail i CRM",
    "category": "Automatyzacja",
    "problem": "Klient zostawia zapytanie na stronie, ale nie trafia ono do właściwej osoby. Kolejne wiadomości giną między skrzynkami i terminami, a menedżer nie widzi zaległych kontaktów.",
    "scenario": "Po wysłaniu formularza system tworzy leada, przypisuje opiekuna, uruchamia przypomnienie i aktualizuje status. Błędy integracji trafiają do osobnego rejestru.",
    "decision": "Warto automatyzować powtarzalne kroki, jeśli wiadomo, kto odpowiada za każdy etap. Bez jasnych zasad przypisywania nawet dobrze działający webhook nie usprawni sprzedaży.",
    "caution": "Weryfikujemy zgody, duplikaty, niezawodność dostarczania i możliwość ponowienia nieudanych operacji.",
    "proofUrl": "/case-studies/b-crm",
    "proofLabel": "B-CRM – proces obsługi leadów"
  },
  "widocznosc-w-internecie": {
    "title": "Widoczność firmy w Google – rozwój SEO",
    "category": "SEO i widoczność",
    "problem": "Witryna istnieje, ale klienci nie znajdują odpowiednich usług albo Google pokazuje przypadkowe artykuły zamiast podstron ofertowych. Większa liczba adresów nie rozwiązuje problemu sama w sobie.",
    "scenario": "Najpierw analizuję zapytania i strony w Search Console, następnie porządkuję strukturę usług, linki wewnętrzne i treści odpowiadające na realne pytania zakupowe.",
    "decision": "Stała praca nad widocznością różni się od jednorazowego audytu SEO. Gdy witryna ma błędy techniczne, najpierw naprawiamy podstawy, dopiero później rozwijamy treści.",
    "caution": "Indeksowanie, pozycje i ruch zależą od decyzji wyszukiwarki. Nie gwarantuję miejsc w TOP 3.",
    "proofUrl": "/narzedzia",
    "proofLabel": "Darmowe narzędzia diagnostyczne",
    "faq": [
      {
        "q": "Ile kosztuje pozycjonowanie strony w Google?",
        "a": "Koszt zależy od stanu witryny, zakresu usług i trudności tematów. Najpierw warto sprawdzić dostęp robotów, indeksację, zapytania i konwersje, zamiast od razu kupować wiele artykułów lub nowe podstrony."
      }
    ],
    "updatedAt": "2026-12-10"
  },
  "audyt-google-ads": {
    "title": "Audyt Google Ads – dlaczego reklamy nie sprzedają?",
    "category": "Reklamy i analityka",
    "problem": "Kampania wydaje budżet, a formularz przynosi mało zapytań lub nie da się powiązać kliknięć z klientami. Problem może dotyczyć słów, lokalizacji, strony albo śledzenia konwersji.",
    "scenario": "Porównuję zapytania i wykluczenia, strukturę kampanii, cele konwersji oraz zachowanie formularza. Wnioski dzielę na poprawki bezpieczne i zmiany wymagające eksperymentu.",
    "decision": "Gdy kampania nie ma poprawnie mierzonego celu, samo zwiększanie budżetu bywa nieopłacalne. Najpierw trzeba ustalić, które działania są prawdziwym sygnałem sprzedaży.",
    "caution": "Dostęp do konta reklamowego i do danych CRM uzgadniamy oddzielnie; nie opieram rekomendacji wyłącznie na liczbie kliknięć.",
    "proofUrl": "/google-ads-dla-firm",
    "proofLabel": "Zakres obsługi Google Ads",
    "faq": [
      {
        "q": "Co obejmuje audyt konta i kampanii Google Ads?",
        "a": "Weryfikujemy cele kampanii, dopasowanie słów, zapytania, wykluczenia, lokalizacje, stronę docelową oraz sposób mierzenia konwersji. Wyniki porównujemy z faktycznymi zapytaniami, jeśli są dostępne."
      },
      {
        "q": "Od czego zależy cena audytu Google Ads?",
        "a": "Od liczby kampanii, historii konta, zakresu pomiaru i potrzeby analizy strony. Przed zleceniem ustalamy, czy chodzi o samą diagnozę, konfigurację konwersji, czy również wdrożenie poprawek."
      }
    ],
    "updatedAt": "2026-12-10"
  },
  "sklepy-internetowe": {
    "title": "Tworzenie sklepów internetowych – sprzedaż i integracje",
    "category": "Strony i e-commerce",
    "problem": "Klient widzi produkt, ale trudno mu wybrać wariant, sprawdzić dostawę lub ukończyć zamówienie. Katalog działa tylko na komputerze, a właściciel ręcznie przepisuje płatności i stany.",
    "scenario": "Dla małego sklepu budujemy czytelną strukturę produktów i koszyk z płatnościami. Przy większym katalogu trzeba uwzględnić filtrowanie, zamówienia i synchronizację danych.",
    "decision": "Nie każdy sklep powinien powstawać od zera. Dobór gotowej platformy lub własnej aplikacji zależy od funkcji, skali zamówień i budżetu utrzymania.",
    "caution": "Integracje magazynowe i płatności wymagają osobnego zakresu, testów i zgodności z operatorem.",
    "proofUrl": "/case-studies/isto-kebab",
    "proofLabel": "Isto Kebab – przykład internetowego procesu zamawiania"
  },
  "aplikacje-webowe-na-zamowienie": {
    "title": "Aplikacje webowe na zamówienie – panele i systemy",
    "category": "Aplikacje i oprogramowanie",
    "problem": "Zespół obsługuje firmę w kilku arkuszach i panelach, bo gotowe oprogramowanie nie odzwierciedla rzeczywistych kroków pracy. Pojawiają się pomyłki, ręczne eksporty i brak kontroli uprawnień.",
    "scenario": "Przykładowo aplikacja może łączyć listę zadań, terminarz, dokumenty PDF, role pracowników i prosty panel administratora z bazą PostgreSQL.",
    "decision": "Zaczynamy od najważniejszego procesu i pierwszej wersji użytkowej. Dopiero po testach w zespole dokładamy raporty, integracje oraz mniej krytyczne moduły.",
    "caution": "Projekt obejmuje też logowanie, walidację danych, kopie zapasowe i testy dostępu, nie tylko interfejs.",
    "proofUrl": "/case-studies/b-crm",
    "proofLabel": "B-CRM – rzeczywisty projekt web app",
    "faq": [
      {
        "q": "Kiedy aplikacja webowa na zamówienie ma sens dla przedsiębiorstwa?",
        "a": "Gdy gotowe systemy nie obsługują ważnego procesu lub ręczna praca generuje błędy. Dobrym punktem startowym jest niewielki panel do obsługi zleceń, projektów, najmu lub sprzedaży, z jasno określonym zakresem."
      },
      {
        "q": "Czy można zacząć od jednego modułu zamiast całej aplikacji?",
        "a": "Tak. Wybieramy kluczowy ekran, model danych, role i kryteria akceptacji. Po testach z pracownikami dopiero planujemy kolejne moduły."
      }
    ],
    "updatedAt": "2026-12-10"
  },
  "opieka-nad-strona": {
    "title": "Opieka techniczna nad stroną WWW – utrzymanie",
    "category": "Strony i utrzymanie",
    "problem": "Strona działa dziś, ale po aktualizacji przestaje wysyłać formularze, pojawiają się błędy mobilne albo w Google indeksują się przypadkowe adresy.",
    "scenario": "Ustalamy listę krytycznych elementów: stronę oferty, formularz, płatności lub kalkulator. Wykonuję cykliczne testy, śledzę błędy i przygotowuję plan aktualizacji.",
    "decision": "Prostej statycznej stronie może wystarczyć okresowy przegląd. Aplikacja z API i danymi klientów wymaga wyraźnych zasad utrzymania i czasu reakcji.",
    "caution": "Zakres serwisu, monitoring i możliwość dostępu do hostingu potwierdzamy przed rozpoczęciem opieki.",
    "proofUrl": "/case-studies/starcars",
    "proofLabel": "StarCars – przykład rozwijanej witryny",
    "faq": [
      {
        "q": "Czy można zlecić naprawę strony internetowej zamiast budować nową?",
        "a": "Tak, jeśli dostęp do kodu lub panelu pozwala bezpiecznie odtworzyć usterkę. Najpierw sprawdzamy kopię zapasową, logi, formularze i problematyczne urządzenia; zakres aktualizacji zależy od platformy i jej stanu."
      }
    ],
    "updatedAt": "2026-12-10"
  },
  "audyt-seo": {
    "title": "Audyt SEO – indeksacja, technika i struktura strony",
    "category": "SEO i widoczność",
    "problem": "Google pomija ważne adresy, podstrony mają błędne canonical albo poradniki konkurują z ofertą. Bez diagnozy łatwo tworzyć więcej treści, które też nie przyniosą ruchu.",
    "scenario": "Sprawdzam indeksację, robots, sitemapę, przekierowania i linkowanie. Następnie zestawiam je z zapytaniami, wyświetleniami i kliknięciami z Search Console.",
    "decision": "Audyt daje listę przyczyn i priorytetów. Osobnym etapem jest wdrożenie poprawek, rozwijanie wartościowych ofert i monitorowanie reakcji Google.",
    "caution": "Brak indeksacji nie zawsze jest błędem technicznym; Google sam decyduje, które adresy dodać do wyszukiwarki.",
    "proofUrl": "/narzedzia",
    "proofLabel": "Narzędzia do wstępnej analizy witryny",
    "faq": [
      {
        "q": "Czym różni się darmowy audyt SEO online od audytu sklepu lub strony przez specjalistę?",
        "a": "Automatyczne narzędzie pomaga znaleźć część błędów technicznych. Audyt ręczny łączy kod, dane z Search Console, indeksację, strukturę treści i rzeczywistą ścieżkę klienta. Wynik powinien zawierać priorytety oraz sposób weryfikacji poprawek."
      },
      {
        "q": "Ile kosztuje audyt SEO?",
        "a": "Cena zależy od liczby typów stron, wersji językowych, dostępności danych i zakresu analizy. Najpierw sprawdzamy reprezentatywne adresy i ustalamy, czy potrzebny jest audyt techniczny, treści czy obu obszarów."
      }
    ],
    "updatedAt": "2026-12-10"
  },
  "audyt-wcag": {
    "title": "Audyt WCAG – dostępność stron i aplikacji",
    "category": "Dostępność i UX",
    "problem": "Formularza nie da się wypełnić klawiaturą, linki nie mają czytelnych nazw, kontrast utrudnia odczyt, a komunikaty błędów są niezrozumiałe.",
    "scenario": "Badam kluczowe widoki klawiaturą i technicznymi narzędziami, dokumentuję problemy oraz proponuję konkretne zmiany w semantyce, nawigacji i formularzach.",
    "decision": "Automatyczny skaner to punkt wyjścia, nie pełny audyt. Rzeczywista dostępność wymaga także ręcznych testów interakcji i scenariuszy użytkowników.",
    "caution": "Przegląd techniczny nie jest automatycznie certyfikatem zgodności ani opinią prawną.",
    "proofUrl": "/narzedzia",
    "proofLabel": "Narzędzia techniczne"
  },
  "integracje-api": {
    "title": "Integracje API i webhooki – połącz systemy firmy",
    "category": "Integracje i automatyzacja",
    "problem": "Informacje o kliencie trzeba przepisywać pomiędzy formularzem, reklamami, CRM, kalendarzem i narzędziami do faktur. Gdy jeden zapis się nie uda, dane rozchodzą się między systemami.",
    "scenario": "Integracja odbiera zdarzenie, sprawdza poprawność danych, unika duplikatów i zapisuje wynik w CRM. W razie błędu może ponowić operację i oznaczyć ją do sprawdzenia.",
    "decision": "Przed napisaniem integracji trzeba sprawdzić dokumentację API, limity, koszty dostawców i uprawnienia. Czasem proste połączenie wystarczy, a czasem potrzebna jest kolejka zdarzeń.",
    "caution": "Nie deklaruję gotowej integracji z każdym systemem bez weryfikacji jego API.",
    "proofUrl": "/case-studies/b-crm",
    "proofLabel": "B-CRM – integracje źródeł leadów",
    "faq": [
      {
        "q": "Czy integracja CRM z ERP lub sklepem wymaga wymiany systemu?",
        "a": "Nie zawsze. Najpierw sprawdzamy API i eksporty istniejących systemów, zakres danych oraz odpowiedzialność za aktualność rekordów. Integracja powinna mieć logi, deduplikację i możliwość ponowienia nieudanej operacji."
      },
      {
        "q": "Czy można połączyć sklep z Allegro, BaseLinkerem, WooCommerce, hurtownią lub InPost?",
        "a": "Można przeanalizować taki projekt, o ile wybrane platformy udostępniają potrzebne endpointy, uprawnienia i dokumentację. Przed wyceną określamy, czy chodzi o zamówienia, statusy, produkty, ceny, stany czy przesyłki. Nie deklaruję gotowego połączenia z każdą platformą."
      },
      {
        "q": "Jak przygotować zlecenie na integrację API?",
        "a": "Podaj nazwy systemów, oczekiwany przepływ danych, częstotliwość synchronizacji i przykład rekordu bez danych osobowych. Ustalimy sposób uwierzytelniania, środowisko testowe, limity i obsługę awarii."
      }
    ],
    "updatedAt": "2026-12-10"
  },
  "widocznosc-w-ai": {
    "title": "Widoczność firmy w ChatGPT i wyszukiwarkach AI",
    "category": "SEO i AI",
    "problem": "Firma jest w internecie, ale systemy odpowiedzi AI nie mają łatwych do zweryfikowania informacji o jej usługach, realizacjach i sposobie kontaktu.",
    "scenario": "Porządkuję jednoznaczne opisy usług, dane strukturalne, autorstwo, realizacje i źródła zewnętrzne. Następnie sprawdzamy, na jakie pytania marka rzeczywiście pojawia się w odpowiedziach.",
    "decision": "Optymalizacja widoczności AI nie zastępuje zwykłego SEO. Najpierw potrzebne są dostępne, wiarygodne strony i podstawowe informacje o firmie.",
    "caution": "Nie ma sposobu na zagwarantowanie rekomendacji w ChatGPT, Gemini lub Perplexity; testy i wyniki trzeba rozdzielać od obietnic marketingowych.",
    "proofUrl": "/uslugi",
    "proofLabel": "Przegląd oferty i sposobu współpracy",
    "faq": [
      {
        "q": "Na czym polega pozycjonowanie firmy lub marki w AI?",
        "a": "To porządkowanie publicznych, wiarygodnych informacji o firmie, jej ofercie i udokumentowanych realizacjach, tak aby systemy wyszukiwania mogły je odczytać i zacytować. Podstawą pozostają dostępność strony, użyteczna treść i reputacja, nie specjalna lista słów kluczowych."
      },
      {
        "q": "Czy można zagwarantować rekomendację w ChatGPT albo Gemini?",
        "a": "Nie. Można sprawdzić dostęp robotów, indeksację, jakość źródeł i konkretne pytania, na które marka ma odpowiadać. Obecność w wynikach oraz wybór cytowanych źródeł należą do danego systemu."
      }
    ],
    "updatedAt": "2026-12-10"
  },
  "mvp-dla-startupow": {
    "title": "MVP dla startupu – aplikacja od pomysłu do testów",
    "category": "Startupy i MVP",
    "problem": "Masz pomysł na aplikację, ale nie wiesz, które funkcje są niezbędne do pierwszej sprzedaży lub testu z użytkownikami. Rozbudowany produkt od razu może pochłonąć budżet bez potwierdzenia popytu.",
    "scenario": "Ustalamy jeden główny przypadek użycia, model danych, rejestrację użytkownika i kluczowy ekran. Budujemy pierwszą wersję, zbieramy uwagi i dopiero potem wyznaczamy kolejny etap.",
    "decision": "MVP to nie niedokończona duża aplikacja. Ma działać w najważniejszym scenariuszu i umożliwiać sprawdzenie hipotezy biznesowej bez zbędnych modułów.",
    "caution": "Nie gwarantuję sukcesu rynkowego startupu. Pierwszą wersję należy konfrontować z odbiorcami i realnymi kosztami utrzymania.",
    "proofUrl": "/case-studies/beatmarket",
    "proofLabel": "BeatMarket – projekt produktu cyfrowego"
  },
  "aplikacje-saas": {
    "title": "Aplikacja SaaS na zamówienie – panel i abonament",
    "category": "Startupy i SaaS",
    "problem": "Chcesz sprzedawać usługę przez przeglądarkę wielu klientom, ale potrzebujesz rozdzielenia danych organizacji, kont użytkowników i dostępu do płatnych funkcji.",
    "scenario": "Pierwsza wersja SaaS może obejmować rejestrację firm, role użytkowników, jeden płatny plan, panel administratora i kluczową funkcję produktu.",
    "decision": "Na początku warto sprawdzić model cenowy i koszt obsługi jednego klienta. Architektura wielofirmowa wymaga większej uwagi niż pojedynczy panel wewnętrzny.",
    "caution": "Bezpieczeństwo izolacji danych, płatności, limity i polityka retencji należy uwzględnić przed komercyjnym uruchomieniem.",
    "proofUrl": "/case-studies/b-crm",
    "proofLabel": "B-CRM – przykład aplikacji biznesowej, nie gotowej platformy SaaS"
  },
  "program-do-ofertowania": {
    "title": "Program do ofertowania i wycen dla firmy",
    "category": "CRM i sprzedaż",
    "problem": "Handlowcy składają oferty w Excelu, kopiują starsze dokumenty, ręcznie liczą rabaty i wysyłają różne wersje cennika. Wewnętrzny program do ofertowania pozwala ujednolicić reguły, przygotować ofertę i zachować historię zmian.",
    "scenario": "Przykład dla instalatora klimatyzacji lub fotowoltaiki: pracownik wybiera urządzenie, moc, akcesoria, robociznę i koszty dodatkowe. System oblicza wartość według zatwierdzonych reguł, pozwala zweryfikować rabat, zapisuje ofertę w historii klienta i może przygotować dokument PDF. Podobny proces można zaprojektować dla okien, mebli, usług budowlanych lub innych branż, jeśli firma posiada własny cennik i reguły.",
    "decision": "Najpierw rozdzielamy kalkulator wyceny dla klienta na stronie od wewnętrznego programu dla handlowców. Wewnętrzny system ma sens, jeśli oferty powstają regularnie i potrzebujesz aktualnych danych, ról, numeracji i zatwierdzeń. Jeżeli wystarcza gotowy program branżowy, warto rozważyć jego konfigurację zamiast tworzenia własnego.",
    "caution": "To nie gotowy program kosztorysowy ani księgowy. Reguły wyceny, VAT, rabaty, treść ofert i wymagane dokumenty muszą zostać zaakceptowane przez firmę. Integracje z systemami zewnętrznymi i specjalistyczne normy wymagają oddzielnej weryfikacji.",
    "proofUrl": "/case-studies/starcars",
    "proofLabel": "StarCars – pokrewne doświadczenie z kalkulatorem kosztów",
    "updatedAt": "2026-12-10",
    "related": [
      "kalkulator-wyceny-na-strone",
      "wdrozenie-crm",
      "integracje-api"
    ],
    "offer": {
      "intro": "Projektuję dedykowane programy do ofertowania dla zespołów sprzedaży, które chcą ograniczyć ręczne liczenie cen, kopiowanie ofert i rozbieżności w dokumentach.",
      "scope": [
        "Mapa cennika, parametrów, rabatów, uprawnień i przykładowych ofert",
        "Formularz ofertowania z walidacją i zatwierdzonymi regułami wyceny",
        "Historia wersji, numery ofert, statusy i role pracowników",
        "Eksport dokumentu PDF i powiązanie z klientem lub CRM w uzgodnionym zakresie",
        "Testy obliczeń na reprezentatywnych przypadkach, instrukcja i plan utrzymania"
      ],
      "check": [
        "Jak dzisiaj handlowcy przygotowują ofertę?",
        "Czy wycena ma uwzględniać różne stawki, materiały i robociznę?",
        "Kto zarządza cennikiem i zatwierdza rabaty?",
        "Czy trzeba zintegrować istniejący CRM lub magazyn?"
      ],
      "result": "Uzgodniony proces ofertowania z poprawnie obliczonymi wartościami, kontrolą wersji i testowaną ścieżką przekazania dokumentu."
    },
    "faq": [
      {
        "q": "Czy można stworzyć program do ofertowania klimatyzacji, okien lub instalacji fotowoltaicznych?",
        "a": "Tak, jako projekt dopasowany do zatwierdzonych reguł sprzedaży, cennika i wymagań branży. Najpierw analizujemy przykładowe wyceny, a nie deklarujemy uniwersalnej gotowej aplikacji."
      },
      {
        "q": "Czy system do ofertowania może generować oferty PDF?",
        "a": "Można przewidzieć taki moduł, z szablonem dokumentu, numerem oferty, danymi klienta i pozycjami. Przed wdrożeniem sprawdzamy format, zasady przetwarzania danych i zgodność wyników."
      },
      {
        "q": "Czy program do wycen budowlanych lub mebli na wymiar zastąpi gotowy kosztorys?",
        "a": "Nie zawsze. Jeśli potrzebne są specjalistyczne normy, biblioteki i aktualizowane katalogi, może być lepszy gotowy produkt. Dedykowany panel ma sens przy własnych, udokumentowanych regułach i integracji z procesem sprzedaży."
      }
    ]
  },
  "konfiguracja-pomiaru-konwersji": {
    "title": "Konfiguracja GA4, GTM i pomiaru konwersji",
    "category": "Reklamy i analityka",
    "problem": "Kampania generuje kliknięcia, ale Google Ads lub Meta Ads nie pokazują poprawnie zgłoszeń. Formularz może wysyłać podwójne zdarzenia albo rejestrować kliknięcie przycisku jako sukces, mimo że wiadomość nie dotarła.",
    "scenario": "Zaczynamy od mapy ścieżki klienta: wejście, formularz, potwierdzony zapis leada i dalszy etap w CRM. Sprawdzamy istniejące tagi Google Tag Manager, GA4 oraz dostępne integracje Google Ads i Meta Pixel. Ustalamy jedno źródło danego zdarzenia, warunki wyzwolenia i testujemy sukces, błąd oraz odmowę zgody. Jeżeli potrzebna jest integracja serwerowa lub Enhanced Conversions, najpierw ustalamy warunki techniczne i podstawę prawną.",
    "decision": "Konfiguracja pomiaru ma sens przed zwiększaniem budżetu reklamowego. Sam audyt kampanii nie naprawi nieprawidłowo zliczanych zgłoszeń. W małej firmie wystarczy zacząć od jednego potwierdzonego zdarzenia odpowiadającego realnemu kontaktowi.",
    "caution": "Nie gwarantuję pełnego przypisania każdej konwersji do reklamy. Ograniczenia zgód, przeglądarek i modeli atrybucji powodują różnice między systemami. Nie wyłączam mechanizmów prywatności ani nie przesyłam danych osobowych do analityki wbrew wymaganiom.",
    "proofUrl": "/case-studies/re-energy-meta-ads",
    "proofLabel": "Re-Energy – doświadczenie z kampaniami leadowymi, nie potwierdzenie wszystkich integracji pomiarowych",
    "updatedAt": "2026-12-10",
    "related": [
      "audyt-google-ads",
      "landing-page",
      "integracje-api"
    ],
    "offer": {
      "intro": "Pomagam zdiagnozować i skonfigurować pomiar faktycznych zapytań ze strony: GA4, Google Tag Manager, konwersje Google Ads i zdarzenia Meta po ustaleniu uprawnień i zakresu.",
      "scope": [
        "Inwentaryzacja tagów, identyfikatorów i istniejących zdarzeń",
        "Ustalenie konwersji biznesowej, np. potwierdzonego zapisu formularza",
        "Weryfikacja Consent Mode i działania przy odmowie zgody",
        "Konfiguracja uzgodnionych wyzwalaczy oraz testy duplikatów, błędów i sukcesu",
        "Dokumentacja zdarzeń i wyników, plan weryfikacji w GA4 oraz kontach reklamowych"
      ],
      "check": [
        "Które działanie ma oznaczać pozyskanie leada?",
        "Czy na stronie działa już Google Tag Manager, GA4 lub Meta Pixel?",
        "Czy formularz ma stan potwierdzonego zapisu i czy można go przetestować?",
        "Czy istnieje poprawnie działający mechanizm zarządzania zgodami?"
      ],
      "result": "Przetestowana konfiguracja określonych zdarzeń i dokumentacja pomiaru; ostateczne wyniki należy zweryfikować w systemach analitycznych po ich przetworzeniu."
    },
    "faq": [
      {
        "q": "Co to jest Google Tag Manager (GTM) i kiedy jest potrzebna konfiguracja?",
        "a": "GTM pomaga zarządzać tagami i regułami ich uruchamiania. Warto sprawdzić konfigurację, gdy śledzenie formularzy nie działa, zdarzenia powielają się lub po zmianach strony dane nie trafiają do właściwego konta."
      },
      {
        "q": "Czym jest Meta Pixel i jak sprawdzić jego ID?",
        "a": "Meta Pixel służy do pomiaru działań na stronie dla narzędzi Meta. Identyfikator właściwego źródła danych sprawdzamy w uprawnionym koncie i porównujemy z konfiguracją strony, bez zakładania, że każdy znaleziony tag jest poprawny."
      },
      {
        "q": "Czy możesz naprawić nieprawidłowe konwersje Google Ads?",
        "a": "Możemy zacząć od sprawdzenia powiązań kont, wyzwalaczy i rzeczywistego sukcesu formularza. Zmiany wykonujemy po ustaleniu zakresu i testach, bez obiecywania identycznych liczb we wszystkich narzędziach."
      }
    ]
  }
};

export const commercialServiceSlugs = Object.keys(commercialServiceDetails);
