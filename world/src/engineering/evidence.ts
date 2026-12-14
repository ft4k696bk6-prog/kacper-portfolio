// Public engineering evidence only. Configuration, test expectations and measured outcomes are distinct.
type Copy = { en: string; pl: string }
type Evidence = { slug: string; value: string; title: Copy; detail: Copy; limitation: Copy; measure: Copy }
const copy = (en: string, pl: string): Copy => ({ en, pl })

export const implementationEvidence: Evidence[] = [
  {
    slug: 'b-crm', value: '250',
    title: copy('Rows per import batch', 'Wierszy w partii importu'),
    detail: copy('Production CRM. Each batch has its own transaction. A documented regression scenario inserts two unique contacts from three rows, then skips all three on retry. The rollback also preserves the routing counter.', 'CRM produkcyjny. Każda partia ma własną transakcję. Opisany scenariusz regresji dodaje dwa unikalne kontakty z trzech wierszy, a ponowienie pomija wszystkie trzy. Rollback zachowuje także licznik przydziałów.'),
    limitation: copy('250 is a configured batch limit, not a measured throughput or total number of contacts. The three-row example is a test scenario.', '250 to limit partii, a nie zmierzona przepustowość ani łączna liczba kontaktów. Przykład trzech wierszy jest scenariuszem testowym.'),
    measure: copy('Production measurement: aggregate import counts, deduplication rate, retry success and assignment latency, with a defined time window.', 'Pomiar produkcyjny: zagregowana liczba importów, odsetek duplikatów, skuteczność ponowień i czas przydziału w określonym okresie.'),
  },
  {
    slug: 'starcars', value: '15 min',
    title: copy('Lead reconciliation interval', 'Interwał uzgadniania leadów'),
    detail: copy('Live calculator and CRM. The form stores the callback request before vehicle details. Meta processing claims up to 50 queue entries; a scheduled check retries missed leads every 15 minutes. Google Sheets imports use batches of up to 100 rows.', 'Wdrożony kalkulator i CRM. Formularz zapisuje prośbę o oddzwonienie przed szczegółami pojazdu. Przetwarzanie Meta pobiera do 50 wpisów; zadanie co 15 minut ponawia brakujące zgłoszenia. Import Google Sheets działa w partiach do 100 wierszy.'),
    limitation: copy('The intervals and batch sizes are implementation settings. Form confirmation does not by itself prove a successful downstream CRM write.', 'Interwały i rozmiary partii to parametry implementacji. Potwierdzenie formularza nie stanowi samo w sobie dowodu zapisu w docelowym CRM.'),
    measure: copy('Production measurement: compare source lead IDs against CRM records, count recovered and duplicate deliveries, and measure source-to-CRM delay.', 'Pomiar produkcyjny: porównanie ID leadów w źródle i CRM, liczba odzyskanych oraz powtórzonych dostaw, czas od źródła do CRM.'),
  },
  {
    slug: 'b-ai', value: '7 / 3 / 2',
    title: copy('Review criteria / attempts / parallel jobs', 'Kryteria oceny / próby / zadania równoległe'),
    detail: copy('Local prototype. Separate generation from review; approve the first image before the other nine of a ten-post job start. A mocked timeout scenario expects three generator calls and two completed files while keeping the approved file unchanged.', 'Lokalny prototyp. Generowanie jest oddzielone od oceny; użytkownik zatwierdza pierwszą grafikę przed uruchomieniem pozostałych dziewięciu z serii dziesięciu. Test z symulowanym timeoutem oczekuje trzech wywołań generatora i dwóch gotowych plików, zachowując zatwierdzony plik.'),
    limitation: copy('These are configuration values and a documented mocked test. They do not establish production autonomy, quality or cost savings.', 'To parametry konfiguracji i opisany test z symulacją. Nie dowodzą autonomii produkcyjnej, jakości ani oszczędności kosztów.'),
    measure: copy('Pilot measurement: approval rate, cost per approved asset, retry recovery rate and time from request to approved output.', 'Pomiar pilotażu: odsetek akceptacji, koszt zatwierdzonego materiału, skuteczność wznowień i czas od zlecenia do akceptacji.'),
  },
  {
    slug: 'cardevo', value: '1 / 8',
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
  return { slug, value: item.value, title: item.title[lang], detail: item.detail[lang], limitation: item.limitation[lang], measure: item.measure[lang] }
}
