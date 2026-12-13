# Engineering Museum · publiczne źródła eksponatów

Stan sprawdzenia 13 grudnia 2026 r. W [katalogu studiów przypadku](https://bernecki.dev/case-studies) oraz [katalogu realizacji](https://bernecki.dev/realizacje) znalazłem te same 21 unikalnych odsyłaczy do opisów. [Mapa witryny](https://bernecki.dev/sitemap.xml) wskazuje również drugi opis Isto Kebab. Kilka stron opisuje różne obszary prac nad jedną marką. Liczba stron nie wyznacza liczby projektów.

Opis zakresu i stosu w tabelach pochodzi od autora. Odsyłacze do produktów, studiów przypadku i repozytoriów poniżej zwracały publiczne strony przy sprawdzaniu bez logowania. Dostępny ekran logowania potwierdza dostępność strony wejściowej. Weryfikacja nie obejmowała wykonania operacji w cudzych systemach. Nie ustalono publicznego dokumentu CV o potwierdzonej aktualności.

## Projekty znane z poprzednich rozdziałów

| Realizacja i źródło | Zakres i funkcje opisane przez autora | Technologie i ograniczenia dowodu |
|---|---|---|
| [B-CRM](https://bernecki.dev/case-studies/b-crm) · [demo](https://demo-crm.bernecki.dev/login) | Demonstrator obsługi leadów, przypisań, aktywności, plików i etapu realizacji. Widoki zależą od roli. | React, TypeScript, Next.js, Tailwind CSS, Supabase Auth, PostgreSQL, RLS, Vercel i Vitest. Link GitHub podany w studium zwracał HTTP 404 dla anonimowego użytkownika. |
| [Cardevo](https://bernecki.dev/case-studies/cardevo) · [produkt](https://cardevo.pl/) | Oferta, strony prezentacyjne, ścieżka zapisu i dema branżowe. Gość skanuje QR i dodaje kartę do portfela. | Next.js, Apple Wallet, Google Wallet i kody QR. Platforma i integracje powstawały zespołowo. Szczegóły stosu produktu zawiera [weryfikacja rozdziału 02](SOURCES.md). |
| [StarCars](https://bernecki.dev/case-studies/starcars) · [witryna](https://star-cars.us) | Prezentacja importu, rozbicie kosztów i przesłanie podsumowania do formularza. Wyliczenie orientacyjne. | React, TypeScript, Vite, Three.js, GSAP, kurs USD/PLN z API NBP z wartością zapasową, Vercel. [Osobny zakres marketingowy](https://bernecki.dev/realizacje/starcars-filmy-social-media) obejmuje nagrania, montaż, reklamy i komunikację. |
| [Re-Energy System](https://bernecki.dev/realizacje/reenergy-strona) · [witryna](https://re-energysystem.pl/) | Witryna ofertowa i kontakt. [Prywatne wdrożenie CRM](https://bernecki.dev/realizacje/reenergy-crm) obejmuje przypisywanie spraw, statusy, zadania, role i widok zespołu. | B-CRM opisany w firmie. Stos wersji demo nie przesądza o środowisku firmy. [Rozwój marki](https://bernecki.dev/realizacje/reenergy-rozwoj-marki) oraz [kampanie](https://bernecki.dev/case-studies/re-energy-meta-ads) obejmują Meta Ads, zapytania i rekrutację. Symulator urządzeń OZE jest elementem gry. |
| [B-Code](https://bernecki.dev/realizacje/b-code) i [B-AI](https://bernecki.dev/case-studies/b-ai) | Własne narzędzie, role modeli, integracja API i przekazywanie kontekstu. Późniejsze testy obejmują częściowy odczyt DM i Gmaila, szkice, ofertę PDF i ponowne przyjęcie tego samego zadania. | Kontrola wewnętrzna 1 grudnia 2026 r., aktualizacja opisu 9 grudnia 2026 r. Ograniczenia testów i odrębny kontekst A4G opisuje [rozdział 05](ORCH-SOURCES.md). [Kacper automatyzuje](https://bernecki.dev/kacper-automatyzuje) prowadzi do tych samych demonstracji. |

## Dalsze realizacje i eksperymenty

| Źródło i publiczny adres | Zakres pracy i status | Stos według opisu |
|---|---|---|
| [Isto Kebab](https://bernecki.dev/case-studies/isto-kebab) · [witryna](https://isto.bernecki.dev) | Koncepcja wizualna, responsywne menu, warianty dań, interfejs zamawiania. [Osobna aplikacja operacyjna](https://bernecki.dev/realizacje/isto-kebab-strona) obsługuje logikę zamówień. | Publiczne studium nie wymienia frameworka. |
| [Motomizer](https://bernecki.dev/case-studies/motomizer) · [witryna](https://motomizer.pl) | [Rozwój marki](https://bernecki.dev/realizacje/motomizer-marka) i publiczna prezentacja produktu PL/EN. Galerie trzech wersji i formularz zainteresowania. | HTML, CSS, JavaScript, Vercel. |
| [BeatMarket](https://bernecki.dev/case-studies/beatmarket) · [katalog](https://beatmarket.bernecki.dev) | Platforma muzyczna w rozwoju. Filtry BPM, odsłuch, profile, moderacja zgłoszeń i ścieżka licencji. | Next.js, React, JavaScript, Supabase, PostgreSQL, Vercel. Bez potwierdzenia rozliczeń pieniężnych. |
| [Kalkulator leasingu](https://bernecki.dev/case-studies/kalkulator-leasingu) · [demo](https://kalkulatorleasingu-7484-main.vercel.app) | Estymacja raty, kosztów i VAT z logiką poza UI. Parametry i kontakt w demonstratorze. | React, TypeScript, Vite, Bun workspaces, Hono, Drizzle, Tailwind CSS, Vercel, Vitest. [Repozytorium](https://github.com/ft4k696bk6-prog/kalkulator.leasingu-1). |
| [Portfolio](https://bernecki.dev/case-studies/portfolio) · [strona autora](https://bernecki.dev/) | Własny serwis rozwijany na bieżąco. Studia przypadku, chronione odsłanianie kontaktu i kalendarz z wywołaniami serwerowymi. | Next.js, React, TypeScript, Tailwind CSS, Framer Motion, Turnstile, Cal.com API, Vercel, Vitest. [Repozytorium](https://github.com/ft4k696bk6-prog/kacper-portfolio). |
| [Interactive MacBook Portfolio](https://bernecki.dev/case-studies/interactive-portfolio) · [demo](https://kacper-bernecki.vercel.app) | Eksperyment z renderowanym wcześniej wideo, oknami pulpitu, terminalem i osadzeniem Berni Rush. | React, TypeScript, Vite, CSS, Lucide React, Vercel. [Repozytorium](https://github.com/ft4k696bk6-prog/Kacper-Bernecki). |
| [Berni Rush](https://bernecki.dev/case-studies/berni-rush) · [gra](https://bernirushdemooo.vercel.app) | Grywalny prototyp areny 3D. Pętla gry, sterowanie dotykowe i klawiaturą, zapis lokalny. | React, TypeScript, Vite, Three.js, React Three Fiber, Drei, Zustand, Vercel. [Repozytorium](https://github.com/ft4k696bk6-prog/Berni-rush-demoo). |
| [Unreal Engine Gameplay Prototype](https://bernecki.dev/case-studies/unreal-gameplay-prototype) | Lokalny prototyp jazdy, kontraktów, nawigacji i HUD. Wystawiono ujęcia edytora i gry. | Unreal Engine 5, Blueprint. Nie potwierdzono publicznego wydania. |
| [BerniNutri AI](https://berninutri-portfolio.vercel.app/) · [repozytorium](https://github.com/ft4k696bk6-prog/berninutri-portfolio) | Demonstrator śledzenia posiłków na telefonie, lokalna historia i statystyki. Nie weryfikowano działania modelu. | React, TypeScript, Vite i funkcje Vercel. README wskazuje brak dołączonych zrzutów. |
| [Jalapeno](https://bernecki.dev/realizacje/jalapeno-marketing) i [Gentlemen Barber](https://bernecki.dev/realizacje/gentlemen-social-media) | Dwie odrębne realizacje marketingowe. Dla lokalu gastronomicznego komunikacja i Meta Ads. Dla salonu prowadzenie mediów społecznościowych i prezentacja usług. | Brak potwierdzenia wykonania aplikacji obu firm. |

## Katalogi i wkład w otwarte projekty

- [Narzędzia](https://bernecki.dev/narzedzia) obejmują 50 samodzielnych podstron narzędzi i [stronę z sześcioma funkcjami](https://bernecki.dev/narzedzia/codzienne). Sprawdzono publiczne odpowiedzi HTTP 200 na wszystkich 51 adresach z mapy. [Minigry](https://bernecki.dev/minigry) udostępniają 12 opcji. Nazwy i odsyłacze w [katalogu modułów](src/museum/toolbox.ts) wynikają z tytułów stron oraz identyfikatorów wyboru narzędzia lub gry w opublikowanym interfejsie. Moduły jednej kolekcji nie zwiększają liczby niezależnych realizacji.
- Strona autora odsyła do [Windmill #13073](https://github.com/windmill-labs/windmill/pull/13073) i [Shopware Frontends #2949](https://github.com/shopware/frontends/pull/2949). Zakres to odpowiednio wybór przestrzeni roboczej przy obsłudze postępu w kliencie Python i opcjonalny priorytet wczytywania obrazów CMS w typach TypeScript. Autorstwo dotyczy zmian w projektach.

## Ilustracje

Zrzuty opublikowane na stronach autora pochodzą z katalogu `https://bernecki.dev/images/projects/`. Do katalogu `public/museum/` trafiły wersje WebP po kompresji i proporcjonalnym zmniejszeniu. Źródła służą do prezentacji tej samej realizacji, z której pochodzą. Nazwy plików nie stanowią dowodu daty premiery.

| Plik WebP | Oryginał JPG |
|---|---|
| berni | [berni-rush-gameplay.jpg](https://bernecki.dev/images/projects/berni-rush-gameplay.jpg) |
| isto | [isto-live-nov08.jpg](https://bernecki.dev/images/projects/isto-live-nov08.jpg) |
| interactive | [interactive-portfolio-desktop.jpg](https://bernecki.dev/images/projects/interactive-portfolio-desktop.jpg) |
| leasing | [leasing-calculator-app.jpg](https://bernecki.dev/images/projects/leasing-calculator-app.jpg) |
| portfolio | [portfolio-current-20261108.jpg](https://bernecki.dev/images/projects/portfolio-current-20261108.jpg) |
| motomizer | [motomizer-live.jpg](https://bernecki.dev/images/projects/motomizer-live.jpg) |
| beatmarket | [beatmarket-live.jpg](https://bernecki.dev/images/projects/beatmarket-live.jpg) |
| unreal | [unreal-gameplay.jpg](https://bernecki.dev/images/projects/unreal-gameplay.jpg) |
| unreal-editor | [unreal-editor.jpg](https://bernecki.dev/images/projects/unreal-editor.jpg) |
| interactive-start | [interactive-portfolio-start.jpg](https://bernecki.dev/images/projects/interactive-portfolio-start.jpg) |
| beatmarket2 | [beatmarket-live-2.jpg](https://bernecki.dev/images/projects/beatmarket-live-2.jpg) |
| beatmarket3 | [beatmarket-live-3.jpg](https://bernecki.dev/images/projects/beatmarket-live-3.jpg) |
| motomizer2 | [motomizer-live-2.jpg](https://bernecki.dev/images/projects/motomizer-live-2.jpg) |
| motomizer3 | [motomizer-live-3.jpg](https://bernecki.dev/images/projects/motomizer-live-3.jpg) |
