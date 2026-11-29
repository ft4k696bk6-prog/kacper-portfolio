# Bernecki Universe

- Branch `feat/bernecki-universe-aaa` zaczyna się od `5e3d167` na `feat/bernecki-universe-game`. PR #119 używa tego brancha jako bazy. [Pull Request](https://github.com/ft4k696bk6-prog/kacper-portfolio/pull/119)
- Główny przebieg produkcyjny z kodem `e6acd28` przeszedł 29 z 29 prób bez błędów konsoli. Końcowy build `49f44cb` przeszedł osobną próbę wejścia do auta, przyspieszania, widoczności modelu i powrotu klawiszem Escape. [Kontrola jakości](QUALITY_GATE.md) · [Kadry i nagranie](docs/world/aaa/README.md)
- Podgląd gałęzi jest chroniony przez Vercel Authentication. [Podgląd Vercel](https://kacper-portfolio-git-feat-bernecki-universe-aaa-berni.vercel.app/world)
- Produkcyjny build Codex Cloud uruchamialiśmy z `NODE_USE_ENV_PROXY=1`, aby generator OpenGraph mógł pobrać istniejące glify. Wznowienie polega na `npm ci`, `npm run build`, `npm run start` i przebiegu instrukcji Playwright z dokumentacji. `WORLD_QA_MODE=extended` wybiera próby dodatkowe, a `WORLD_QA_MODE=record` zapisuje nagranie. [Instrukcje](docs/world/README.md)
- Przy odbiorze na fizycznym sprzęcie zmierzyć 60 FPS, czas pierwszej klatki i dłuższe zużycie pamięci. Dane z Codex Cloud pochodzą z Chromium i ANGLE SwiftShader.
