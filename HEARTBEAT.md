# Bernecki Universe

- Gałąź `feat/bernecki-universe-aaa` zaczyna się od `5e3d167` na `feat/bernecki-universe-game`. Wyniki trafiają do PR-a z tym branchem bazowym.
- Zintegrowane są kamera, ręczny lot, osobny atlas, oprawa globów, Cardevo, lądowanie, fizyka rekwizytów, interakcje dzielnic i opcjonalne audio. Obowiązują trzy istniejące wersje językowe.
- Kompilacja i próby WebGL działają osobno od serwera deweloperskiego. Build uruchamiamy z `NODE_USE_ENV_PROXY=1` w Codex Cloud, aby istniejąca trasa OpenGraph mogła pobrać glify przez proxy. Zmiana środowiskowa nie trafia do konfiguracji aplikacji.
- Przeglądarka testowa to Chromium z ANGLE SwiftShader. Pakiet Playwright jest w `/workspace/scratch/bernecki-qa`, a pomiary i nagrania trafiają do `/workspace/shared/bernecki-universe`.
- Najbliższy etap to pełny przebieg na buildzie produkcyjnym, korekta błędów interakcji, liczniki WebGL i dostarczenie podglądu Vercel.
