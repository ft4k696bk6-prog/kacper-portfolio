# Bernecki Universe — źródła i licencje zasobów

Rejestr dotyczy zasobów sceny, wyglądu 3D i kart portfolio na trasach Universe. Licencje zasobów zewnętrznych obowiązują niezależnie od [licencji kodu repozytorium](LICENSE).

## Zasoby odziedziczone ze sceny

| Pliki w repozytorium | Autor, zastosowanie i licencja | Źródła |
| --- | --- | --- |
| `public/models/universe/kenney/{astronauta,craft-speederc,hangar-roundglass,rock-crystals,satellitedish}.glb` | Kenney Space Kit, CC0 1.0. Modele GLB przechowywane są lokalnie. | [Kenney](https://kenney.nl/assets/space-kit) · [Dystrybucja GLB](https://github.com/Hidencod/tge-assets/tree/main/packs/space-kit) · [Notatka z repozytorium](public/models/universe/kenney/README.txt) |
| `public/images/world/starcars-supercar.glb` | Mid-Engine Supercar v2 od tevy, CC0 1.0. Lokalne modele używane na StarCars. | [tevy](https://tevy.dev/models/supercar) |
| `public/images/world/starcars-asphalt.webp` | Asphalt 012 od ambientCG, CC0 1.0. Przygotowana mapa nawierzchni toru. | [Asphalt 012](https://ambientcg.com/view?id=Asphalt012) · [Licencja](https://docs.ambientcg.com/license/) |
| `public/images/world/stone-{color,normal,roughness}.webp` | Concrete 034 od ambientCG, CC0 1.0. Lokalnie przekonwertowane mapy koloru, normalnych i szorstkości. | [Concrete 034](https://ambientcg.com/view?id=Concrete034) · [Licencja](https://docs.ambientcg.com/license/) |
| `public/images/world/timber-{color,normal,roughness}.webp` | Wood 049 od ambientCG, CC0 1.0. Lokalnie przekonwertowane mapy koloru, normalnych i szorstkości. | [Wood 049](https://ambientcg.com/view?id=Wood049) · [Licencja](https://docs.ambientcg.com/license/) |
| `public/images/world/environment.webp` | Poly Haven, Kloppenheim 06 Pure Sky, CC0 1.0. Prefiltrowany atlas CubeUV zapisany w WebP. | [Kloppenheim 06 Pure Sky](https://polyhaven.com/a/kloppenheim_06_puresky) · [Licencja](https://polyhaven.com/license) |
| Miniatury realizacji w `public/images/world/`, `model.webp`, `social.webp`, `classic.webp`, `kacper-plush.webp` | Materiały dotychczasowego portfolio i kadry sceny. Portret pluszowego przewodnika bazuje na portrecie autora. | [Historia i źródła](docs/world/README.md#scena-i-źródła) |
| `public/images/world/cosmic-dust.webp`, `public/images/world/planet-earth.webp` | Istniejące pliki świata. Dokumentacja brancha wyjściowego nie podaje osobnych źródeł ani licencji tych dwóch plików. `planet-earth.webp` nie jest odczytywany przez kod Universe na branchu wyjściowym. | [Dokumentacja sceny](docs/world/README.md) |
| Modele proceduralne, materiały generowane w przeglądarce, efekty i synteza dźwięku Universe | Wytwarzane przez kod sceny. Synteza wykorzystuje generatory i węzły przeglądarki. | [Kod Universe](src/components/world) |

## Zasoby dodane w przebudowie

| Pliki w repozytorium | Pochodzenie i zastosowanie | Źródła |
| --- | --- | --- |
| `public/images/world/planet-clouds.webp` | Autorska maska chmur 768 × 384. Ciągły szum przestrzenny z turbulencją pozwala przesuwać chmury po sferze bez widocznego łączenia tekstury. | [Cieniowanie planet](src/components/world/planetFinish.ts) |
| `public/images/world/star-atlas.webp` | Autorska mapa pyłu gwiazdowego 2048 × 1024, wygenerowana deterministycznie z szumu przestrzennego. | [Tło układu](src/components/world/universe.ts) |
| `public/images/projects/cardevo-wallet-world.webp`, `public/images/projects/cardevo-wallet-world-en.webp`, `public/images/world/cardevo.webp` | Kadry rzeczywistej witryny Cardevo w językach polskim i angielskim. Powstały w Chromium w rozdzielczości 1260 × 906 i zostały zapisane w WebP 1080 × 776. Galeria używa przyciętej miniatury ujęcia PL. Podgląd portfeli w samej grze jest symulacją. | [Cardevo PL](https://cardevo.pl/) · [Cardevo EN](https://cardevo.pl/en/) |

## Źródła sprawdzone na potrzeby przebudowy

| Źródło | Ustalenia |
| --- | --- |
| [Kenney Space Kit](https://kenney.nl/assets/space-kit) | Istniejąca baza lokalnych modeli CC0 do powtórnego wykorzystania i modyfikacji. |
| [Quaternius Ultimate Space Kit](https://quaternius.com/packs/ultimatespacekit.html) | Pakiet CC0 z modelami i animowanymi postaciami w glTF. Poszczególne modele można dopasować materiałowo do makiety i zapisać lokalnie. |
| [Poly Haven](https://polyhaven.com/license) i [ambientCG](https://docs.ambientcg.com/license/) | Zasoby CC0. Wybór pojedynczych plików pozwala utrzymać wspólną formę oświetlenia i map powierzchni. |
| [Adobe Mixamo](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html) | Adobe zezwala na wykorzystanie postaci i animacji w produkcjach, także komercyjnych. Przed zapisem źródłowych plików do publicznego repozytorium należy potwierdzić zasady ich redystrybucji. |
| [Sketchfab](https://sketchfab.com/licenses) | Repozytorium modeli z różnymi licencjami. Licencję oraz wymagania dotyczące atrybucji potwierdza się na stronie konkretnego zasobu. |
| [Bruno Simon Folio 2025](https://github.com/brunosimon/folio-2025/blob/main/license.md) | MIT dla kodu objętego plikiem licencji. Projekt stanowi referencję doświadczenia. |
