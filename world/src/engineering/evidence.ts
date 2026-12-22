// Public engineering evidence only. Configuration, test expectations and measured outcomes are distinct.
type Copy = { en: string; pl: string }
type Evidence = { slug: string; snapshot?: { metrics: { value: string; label: Copy }[]; source: Copy; scope: Copy }; value: string; title: Copy; detail: Copy; limitation: Copy; measure: Copy }
const copy = (en: string, pl: string): Copy => ({ en, pl })

export const implementationEvidence: Evidence[] = [
  {
    slug: 'b-crm', value: '250',
    snapshot: {
      metrics: [
        { value: '4,494', label: copy('Production lead records', 'Rekordy leadów na produkcji') },
        { value: '51,697', label: copy('Lead history entries', 'Wpisy historii leadów') },
        { value: '12,912', label: copy('Assignment events', 'Zdarzenia przydziału') },
        { value: '12,157', label: copy('Status changes', 'Zmiany statusu') },
        { value: '1,850', label: copy('Records with Meta lead ID', 'Rekordy z ID leada Meta') },
        { value: '2,378', label: copy('Currently assigned leads', 'Aktualnie przypisane leady') },
        { value: '1,410', label: copy('Recorded lead activities', 'Zapisane aktywności') },
        { value: '7', label: copy('User profiles', 'Profile użytkowników') },
      ],
      source: copy('Read-only SQL aggregates of the production PostgreSQL database, snapshot 14 Dec 2026. Lead record dates: 1 Jan 2025 – 14 Dec 2026.', 'Zbiorcze zapytania SQL tylko do odczytu w produkcyjnej bazie PostgreSQL, stan 14.12.2026. Daty rekordów leadów: 01.01.2025–14.12.2026.'),
      scope: copy('Counts are records and events, not unique customers or conversions. Assignment events include repeated assignments; the 1,953 cold-pool records are already included in the lead total. No time-saving or revenue uplift is claimed.', 'Są to rekordy i zdarzenia, nie unikalni klienci ani konwersje. Zdarzenia przydziału obejmują powtórne przydziały; 1 953 rekordy puli cold są już w liczbie leadów. Bez deklaracji oszczędności czasu lub wzrostu przychodu.'),
    },
    title: copy('Rows per import batch', 'Wierszy w partii importu'),
    detail: copy('Production CRM. Each batch has its own transaction. A documented regression scenario inserts two unique contacts from three rows, then skips all three on retry. The rollback also preserves the routing counter.', 'CRM produkcyjny. Każda partia ma własną transakcję. Opisany scenariusz regresji dodaje dwa unikalne kontakty z trzech wierszy, a ponowienie pomija wszystkie trzy. Rollback zachowuje także licznik przydziałów.'),
    limitation: copy('250 is a configured batch limit, not a measured throughput or total number of contacts. The three-row example is a test scenario.', '250 to limit partii, a nie zmierzona przepustowość ani łączna liczba kontaktów. Przykład trzech wierszy jest scenariuszem testowym.'),
    measure: copy('Production measurement: aggregate import counts, deduplication rate, retry success and assignment latency, with a defined time window.', 'Pomiar produkcyjny: zagregowana liczba importów, odsetek duplikatów, skuteczność ponowień i czas przydziału w określonym okresie.'),
  },
  {
    slug: 'starcars', value: '15 min',
    snapshot: {
      metrics: [
        { value: '4', label: copy('Website submissions in bridge', 'Zgłoszenia strony w integracji') },
        { value: '4 / 4', label: copy('Latest revisions marked delivered', 'Najnowsze rewizje oznaczone jako dostarczone') },
      ],
      source: copy('Read-only aggregate join of submission and CRM delivery records, snapshot 14 Dec 2026; submission dates 8–12 Dec 2026.', 'Zbiorcze połączenie rekordów zgłoszeń i dostaw do CRM, tylko odczyt, stan 14.12.2026; daty zgłoszeń 8–12.12.2026.'),
      scope: copy('Small website integration sample only (n=4), not the full StarCars CRM or all advertising leads. Delivery markers are not an independent downstream reconciliation or an uptime guarantee; test submissions cannot be excluded.', 'Mała próba integracji strony (n=4), nie cały CRM StarCars ani wszystkie leady reklamowe. Znaczniki dostawy nie są niezależnym uzgodnieniem z docelową bazą ani gwarancją dostępności; nie wykluczono wpisów testowych.'),
    },
    title: copy('Lead reconciliation interval', 'Interwał uzgadniania leadów'),
    detail: copy('Live calculator and CRM. The form stores the callback request before vehicle details. Meta processing claims up to 50 queue entries; a scheduled check retries missed leads every 15 minutes. Google Sheets imports use batches of up to 100 rows.', 'Wdrożony kalkulator i CRM. Formularz zapisuje prośbę o oddzwonienie przed szczegółami pojazdu. Przetwarzanie Meta pobiera do 50 wpisów; zadanie co 15 minut ponawia brakujące zgłoszenia. Import Google Sheets działa w partiach do 100 wierszy.'),
    limitation: copy('The intervals and batch sizes are implementation settings. Form confirmation does not by itself prove a successful downstream CRM write.', 'Interwały i rozmiary partii to parametry implementacji. Potwierdzenie formularza nie stanowi samo w sobie dowodu zapisu w docelowym CRM.'),
    measure: copy('Production measurement: compare source lead IDs against CRM records, count recovered and duplicate deliveries, and measure source-to-CRM delay.', 'Pomiar produkcyjny: porównanie ID leadów w źródle i CRM, liczba odzyskanych oraz powtórzonych dostaw, czas od źródła do CRM.'),
  },
  {
    slug: 'b-ai', value: '85 / 18',
    title: copy('Direct message items / Gmail results', 'Pozycje w wiadomościach prywatnych / wyniki z Gmaila'),
    detail: copy('On 1 December 2026 a retrieval test returned 85 direct message items and 18 Gmail results. One reply was saved as a draft. In another test the task panel returned the same record on retry. The task then stopped when model access failed.', '1 grudnia 2026 r. w teście odczytu uzyskano 85 pozycji z wiadomości prywatnych i 18 wyników z Gmaila. Jedna odpowiedź trafiła do szkiców. W osobnym teście po ponowieniu zlecenia panel zwrócił ten sam rekord. Brak dostępu do modelu zatrzymał wykonanie zadania.'),
    limitation: copy('These counts describe a partial read. They do not measure unique customers, sent replies or time saved. The shop example below uses sample data.', 'Wyniki dotyczą częściowego odczytu. Nie określają liczby klientów, wysłanych odpowiedzi ani oszczędności czasu. Poniższy przykład sklepu działa na danych testowych.'),
    measure: copy('After launch, compare median time to first reply, duplicate cases and the share of drafts requiring edits for the same channel and working hours.', 'Po wdrożeniu porównujemy medianę czasu do pierwszej odpowiedzi, liczbę powielonych spraw i udział szkiców wymagających poprawy w tym samym kanale i godzinach pracy.'),
  },
  {
    slug: 'cardevo', value: '1 / 8',
    snapshot: {
      metrics: [
        { value: '175', label: copy('Accessible program records', 'Dostępne rekordy programów') },
        { value: '86', label: copy('Programs with active status', 'Programy ze statusem aktywnym') },
        { value: '84', label: copy('Draft programs', 'Szkice programów') },
        { value: '4', label: copy('Program types represented', 'Typy programów w zestawieniu') },
      ],
      source: copy('Aggregated authenticated Cardevo program listing, snapshot 14 Dec 2026.', 'Zbiorcze zestawienie programów z autoryzowanego API Cardevo, stan 14.12.2026.'),
      scope: copy('Includes demonstrations, drafts, tests and archived records. Active program status does not establish a paying customer or end-user activation. The listing is limited to accessible accounts, not the entire platform.', 'Obejmuje dema, szkice, testy i archiwum. Aktywny status programu nie oznacza płacącego klienta ani aktywacji użytkownika końcowego. Zestawienie dotyczy dostępnych kont, nie całej platformy.'),
    },
    title: copy('Expected success in concurrent reward test', 'Oczekiwany sukces w teście równoległego odbioru'),
    detail: copy('Team product. With one reward available, the documented integration test expects one successful redemption and seven conflicts from eight independent attempts. My contribution: QR enrolment, loyalty demo, pickup-receipt pilot and dashboard prototype; Wallet integrations were team work.', 'Produkt zespołowy. Przy jednej dostępnej nagrodzie opisany test integracyjny oczekuje jednego udanego odbioru i siedmiu konfliktów z ośmiu niezależnych prób. Mój udział: zapis QR, demo lojalnościowe, pilotaż kwitów odbioru i prototyp panelu; integracje Wallet powstały w zespole.'),
    limitation: copy('Expected test results are not customer counts or a production SLA.', 'Oczekiwane wyniki testu nie są liczbą klientów ani SLA produkcyjnym.'),
    measure: copy('Production measurement: aggregate successful enrolments, repeated operations, wallet update delays and final retry failures.', 'Pomiar produkcyjny: zagregowane udane zapisy kart, powtórzone operacje, opóźnienie aktualizacji Wallet i błędy po wyczerpaniu prób.'),
  },
  {
    slug: 'portfolio', value: '256',
    title: copy('Maximum model completion tokens', 'Maksymalna liczba tokenów odpowiedzi'),
    detail: copy('Public code. Bilingual topic filtering rejects incidental keyword substrings before a paid model call. The model receives one question, a 256-token completion limit and a 13-second timeout.', 'Publiczny kod. Dwujęzyczny filtr odrzuca przypadkowe dopasowania słów przed płatnym wywołaniem modelu. Model otrzymuje jedno pytanie, limit 256 tokenów odpowiedzi i timeout 13 sekund.'),
    limitation: copy('A per-request token limit is not an observed cost reduction or global budget.', 'Limit tokenów na zapytanie nie oznacza zmierzonej redukcji kosztów ani globalnego budżetu.'),
    measure: copy('Production measurement: count local and model-routed responses, observed token use, latency and false positives.', 'Pomiar produkcyjny: liczba odpowiedzi lokalnych i modelowych, zużycie tokenów, opóźnienie i błędne dopasowania.'),
  },
  {
    slug: 'interactive-portfolio', value: '8 / 6 / 4',
    title: copy('Modules / districts / failure scenarios', 'Moduły / dzielnice / scenariusze awarii'),
    detail: copy('Interactive simulation. The TypeScript engine processes six events, traces dependencies and lets the user adjust retry rules and approve drafts. The same campaign has a 2D fallback without WebGL.', 'Interaktywna symulacja. Silnik TypeScript obsługuje sześć zdarzeń, śledzi zależności i pozwala zmieniać reguły ponowień oraz akceptować szkice. Ta sama kampania ma tryb 2D bez WebGL.'),
    limitation: copy('This is a local engineering demonstration, not a production incident record.', 'To lokalna demonstracja inżynierska, nie zapis awarii produkcyjnej.'),
    measure: copy('Demo measurement: scenario completion and regression checks for recovery paths and the 2D fallback.', 'Pomiar demo: ukończenie scenariusza i testy regresji ścieżek odzyskiwania oraz trybu 2D.'),
  },
]

export function evidenceFor(slug: string, en: boolean) {
  const item = implementationEvidence.find((entry) => entry.slug === slug)
  if (!item) return undefined
  const lang = en ? 'en' : 'pl'
  return { slug, value: item.value, title: item.title[lang], detail: item.detail[lang], limitation: item.limitation[lang], measure: item.measure[lang], snapshot: item.snapshot ? { metrics: item.snapshot.metrics.map(m => ({ value: m.value, label: m.label[lang] })), source: item.snapshot.source[lang], scope: item.snapshot.scope[lang] } : undefined }
}
