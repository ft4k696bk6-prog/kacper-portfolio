# Bernecki Universe

- Gałąź `feat/bernecki-universe-aaa` zaczyna się od `5e3d167` na `feat/bernecki-universe-game`. Wyniki trafiają do PR-a z tym branchem bazowym.
- Zintegrowane są kamera, ręczny lot, osobny atlas, oprawa globów, Cardevo, lądowanie, fizyka rekwizytów, interakcje dzielnic i opcjonalne audio. Obowiązują trzy istniejące wersje językowe.
- Kompilacja i próby WebGL działają osobno od serwera deweloperskiego. Build uruchamiamy z `NODE_USE_ENV_PROXY=1` w Codex Cloud, aby istniejąca trasa OpenGraph mogła pobrać glify przez proxy. Zmiana środowiskowa nie trafia do konfiguracji aplikacji.
- Przeglądarka testowa to Chromium z ANGLE SwiftShader. Pakiet Playwright jest w `/workspace/scratch/bernecki-qa`, a pomiary i nagrania trafiają do `/workspace/shared/bernecki-universe`.
- Najbliższy etap to pełny przebieg na buildzie produkcyjnym, korekta błędów interakcji, liczniki WebGL i dostarczenie podglądu Vercel.

- PR #119 jest otwarty jako draft. Vercel zweryfikował podgląd brancha dla `9f19b95` i uwierzytelnione żądanie do `/world` zwróciło 200. [Pull Request](https://github.com/ft4k696bk6-prog/kacper-portfolio/pull/119)
- Kod kandydata z poprawkami interakcji to `f925c40`. Build w `/workspace/scratch/bernecki-final` przeszedł i jest dostępny pod `http://127.0.0.1:3002`. Bieżący przebieg Playwright zapisuje wynik i kadry w `/workspace/shared/bernecki-universe/final`; log w `/workspace/scratch/bernecki-browser-final.log`.
- Jeśli sesja zostanie przerwana, sprawdź najpierw log ostatniego testu Cardevo, zapis sekretu i liczniki po powtarzanych podróżach. W razie potrzeby uruchom ponownie skrypt z odmianą `WORLD_QA_FILTER`. Następnie zapisz kadry, nagranie i dane w `docs/world/aaa`, uaktualnij QUALITY_GATE i wypchnij gałąź do podglądu.
