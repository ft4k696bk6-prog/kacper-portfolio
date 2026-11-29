# Bernecki Universe — kontrola jakości

Główny przebieg dotyczy kodu gry z `e6acd28`. Jazdę próbną ponownie sprawdzono w końcowym buildzie z kodem `49f44cb`. Oba buildy powstały na `feat/bernecki-universe-aaa` poleceniem `npm run build`. Podgląd udostępniono w istniejącym projekcie Vercel. Uwierzytelnione żądania do `/world`, `/en/world` i `/uk/world` zwróciły HTTP 200. [Vercel Preview](https://kacper-portfolio-git-feat-bernecki-universe-aaa-berni.vercel.app/world) · [PR #119](https://github.com/ft4k696bk6-prog/kacper-portfolio/pull/119)

## Bramki kodu

- Walidacja dwujęzyczności, lint, TypeScript i build Next.js przeszły. GitHub Actions uruchomił pełny zestaw 389 testów. W izolowanym buildzie Codex Cloud ustawiono `NODE_USE_ENV_PROXY=1`, aby istniejący generator OpenGraph pobrał brakujące glify przez proxy.
- Przeglądarkowe przejścia obejmują jawne uruchomienie gry, oba bieguny i obrót w poziomie na każdej publicznej planecie, przechył klawiaturą, zoom kółkiem, anulowanie menu i tryb zdjęć. Zmiana celu w atlasie oczekuje na potwierdzenie.
- Test sterowania sprawdza ruch po powierzchni, rzeczywiste złapanie i przemieszczenie rekwizytu, ruch statku w głębi, turbo, hamowanie, wybór celu i wejście na orbitę.
- Test Cardevo obsługuje prawdziwe kliknięcia w płótnie WebGL. Obejmuje wydanie przepustki, dwie pieczątki, dwie wizualizacje portfeli, nagrodę i otwarcie realizacji. Po przeładowaniu odtworzono zapisaną ekspedycję, w tym odkrycie księżyca.
- Sprawdzono hashe realizacji, przełączenia językowe dostępne z menu i karty w trybie bez WebGL. Istniejące strony Classic w PL, EN i UK zwróciły 200.
- W profilach iPhone, Android i tablet sprawdzono rzeczywisty obrót dotykowy w Chromium i zoom dwiema pozycjami dotykowymi. Oceniono również kadry otwarcia i atlas na wąskim ekranie. [Kadry i nagranie](docs/world/aaa/README.md)

Przebieg główny Playwright przeszedł 29 z 29 prób. Zebrano zero błędów konsoli, wyjątków strony i błędnych odpowiedzi zasobów w okresie testu. [Dane z przebiegu](docs/world/aaa/playwright.json)

W próbach dodatkowych wystartował opt-in Web Audio, dotyk poruszył statek w osi głębokości, a wszystkie trzy sekretne światy przeszły pełen obrót po załadowaniu zapisu testowego. Obserwatorium i zapis odkrycia księżyca zostały sprawdzone osobno w przebiegu głównym. Pierwsza próba StarCars ujawniła, że terminal jazdy był poza domyślnym widokiem zbliżenia przy salonie. [Dane prób dodatkowych](docs/world/aaa/playwright-extended.json)

W końcowym buildzie Playwright włączył terminal przed salonem, przyspieszył na torze i wrócił do orbity klawiszem Escape. Kadr potwierdza widoczne auto skierowane zgodnie z torem. Próba zakończyła się bez błędów konsoli. [Wynik jazdy](docs/world/aaa/playwright-drive.json) · [Kadr z toru](docs/world/aaa/test-drive.webp)

## Wydajność WebGL

Chromium 156.0.8078.79 i ANGLE SwiftShader działały w dwurdzeniowym środowisku Codex Cloud. Próby mierzą rzeczywiste przebiegi WebGL w Chromium. Profil iPhone ma emulowany ekran i dotyk. Sekwencje obrotu trwają około pięciu sekund. P95 oznacza 95. percentyl odstępu między klatkami.

| Scena | Rozmiar ekranu CSS | Bufor podczas obrotu | Zmierzone FPS | P95 klatki | Średnie wywołania rysowania w głównym przebiegu |
| --- | --- | --- | ---: | ---: | ---: |
| Bernecki World, desktop | 1440 × 900 | 464 × 290 | 2,33 | 548,3 ms | 205,82 |
| StarCars, desktop | 1440 × 900 | 464 × 290 | 8,02 | 157,1 ms | 512,58 |
| Bernecki World, profil iPhone | 390 × 664 | 281 × 479 | 5,67 | 211,8 ms | 88,32 |

Pierwsza klatka WebGL pojawiła się po 3,29 s na desktopie, 1,66 s w profilu iPhone, 1,83 s w profilu Android i 2,12 s w profilu tabletu. Statyczna oprawa renderuje się przed uruchomieniem gry. Cel 60 FPS na sprzętowym GPU pozostaje niezweryfikowany.

## Pamięć

Po rozgrzaniu układu i odwiedzeniu publicznych planet wykonano dwie kolejne podróże Bernecki World → StarCars → Bernecki World. Oba pomiary po wymuszeniu GC miały 347 geometrii, 8 tekstur, 708 węzłów DOM i 406 listenerów. Sterta JS wyniosła 16,20 MB przed serią i 16,37 MB po niej. To sprawdzenie obejmuje konkretną sekwencję podróży i zwalnianie zasobów. Dłuższa sesja na urządzeniach fizycznych pozostaje poza zakresem tego pomiaru.

## Zakres wersji

Jazda testowa StarCars korzysta z zamkniętego toru. Fizykę radialną mają wybrane rekwizyty. Portfele Cardevo są symulowane w scenie. Kolejny zakres gry obejmuje rozległe wnętrza, pełny system rozmów, aukcje i swobodne prowadzenie aut poza wyznaczonym torem. [Plan i decyzje techniczne](MASTER_PLAN.md)
