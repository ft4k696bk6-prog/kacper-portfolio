# Bernecki Universe — plan przebudowy

Zakres obejmuje `/world`, `/en/world` i `/uk/world`, ich sceny, interfejs, zasoby i testy. Punktem wyjścia jest `5e3d167` na `feat/bernecki-universe-game`. Prace trafiają na `feat/bernecki-universe-aaa`, z podglądem i PR do brancha wyjściowego. Klasyczne portfolio pozostaje dostępne w dotychczasowych trasach i z poziomu gry. Zmiany w treści Universe obowiązują we wszystkich trzech wariantach językowych.

Przebudowa rozwija istniejący silnik Three.js, rejestr planet, model przejść i zasoby. Zakres implementacji obejmuje nowe i poprawione mechaniki w tych modułach, a zmierzone wyniki trafiają do bramki jakości po każdej iteracji.

## Kierunek gry

Pierwszy kadr pokazuje całą planetę i czytelny punkt orientacyjny. Srebrna typografia, ciepłe praktyczne światła i stonowany kosmos łączą makietowe planety o odmiennej palecie i sylwetce. Obrót, zbliżanie i mapa są dostępne od wejścia. Lądowanie, zejście na powierzchnię i uruchomienie silnika wymagają osobnych, czytelnych działań. Każda planeta otrzymuje punkt orientacyjny widoczny z orbity oraz lokalne działania wynikające z działalności pokazywanego projektu.

| Świat | Orientacja i aktywność |
| --- | --- |
| Bernecki World | Latarnia jako orientacja, obserwatorium jako odkrywanie tras, garaż i wejście do studia. |
| StarCars | Trasa jazdy próbnej, salon z osobnym punktem wejścia, port z pracą dźwigu i dostęp do ukrytego garażu. |
| ReEnergy | Rząd turbin i farmy PV, przekierowanie zasilania między stacjami, widoczny efekt na infrastrukturze. |
| B-CRM | Centrum operacji, ścieżki sygnału i urządzenia do zmiany jego trasy. |
| AI World | Laboratorium, roboty, portal i anomalie odkrywane na miejscu. |
| Motomizer | Linia montażowa z maszynami, rytm pracy i transport materiałów. |
| BeatMarket | Scena, zsynchronizowane światło i instrumenty sterujące syntezowaną muzyką. |
| Isto Kebab i Jalapeno | Dwa odrębne lokale z ruchem klientów i krótkimi zadaniami kuchennymi. |
| Cardevo | Punkty zdobywania kart i pieczątek oraz interaktywny podgląd działania portfeli. Faktyczne wydawanie kart wymaga odrębnego, autoryzowanego zaplecza. |
| Ukryte cele | Księżyc, garaż i nieznane sygnały pojawiają się w atlasie po pasującym odkryciu. |

## Przegląd technologii i referencji

| Obszar | Sprawdzone rozwiązania i decyzja |
| --- | --- |
| Scena | Three.js r184 już obsługuje świat. Zachowanie jego grafu sceny ogranicza koszt migracji i pozwala wykorzystać obecny podział na atlas, szczegółową planetę i obiekty aktywne. React nadal odpowiada za HUD i portfolio. R3F jest deklaratywną integracją React z Three.js, a Drei dostarcza gotowe komponenty i kontrolery. Zmiana na taki model wymagałaby przebudowy cyklu życia sceny. Babylon.js oferuje alternatywny silnik i integrację fizyki, lecz wymagałby migracji istniejących materiałów, zasobów i renderowania. [Three.js](https://threejs.org/docs/pages/WebGLRenderer.html) · [R3F](https://r3f.docs.pmnd.rs/getting-started/introduction) · [Drei](https://drei.docs.pmnd.rs/controls/introduction) · [Babylon.js](https://doc.babylonjs.com/features/featuresDeepDive/physics/) |
| Kamera | `OrbitControls` utrzymuje wektor „góra”. `TrackballControls` pozwala go zmieniać i nadaje się do swobodnego przeglądania planety, lecz zastąpienie obecnego kontrolera zmieniłoby wspólne gesty obrotu, wyboru i zoomu. Kod brancha ma już kwaternionową ścieżkę obrotu globu. Zweryfikować oba bieguny, zachowanie po otwarciu karty oraz stabilność przy przerwaniu podróży. GSAP jest już zainstalowany i nadaje się do jawnych, przerywalnych przejść. [TrackballControls](https://threejs.org/docs/pages/TrackballControls.html) · [Kontroler Drei](https://github.com/pmndrs/drei/blob/master/src/core/TrackballControls.tsx) · [GSAP](https://gsap.com/docs/v3/) |
| Ruch i fizyka | Rapier ma kontroler postaci z konfiguracją wektora „góra”, dynamiczne bryły i pojazd oparty na raycastach. Cannon-es jest silnikiem napisanym w JavaScript, który pozwala wdrożyć siły, kontakty i prosty prototyp bez WASM. Jolt pokazuje sferyczne podejście z wyznaczaniem „góry” w każdym kroku. Zachować bezwładnościowe sterowanie statkiem niezależne od fizyki dekoracji. W przypadku rzutów i toczenia odmierzać stały krok czasu, stosować kierunek do środka planety, a kolizje liczyć dla pobliskich aktywnych rekwizytów. [Rapier Character Controller](https://rapier.rs/docs/user_guides/javascript/character_controller/) · [Rapier Rigid Bodies](https://rapier.rs/docs/user_guides/javascript/rigid_bodies/) · [Rapier Vehicle Controller](https://rapier.rs/javascript3d/classes/DynamicRayCastVehicleController.html) · [Cannon-es](https://github.com/pmndrs/cannon-es) · [Jolt CharacterPlanetTest](https://github.com/jrouwe/JoltPhysics/blob/master/Samples/Tests/Character/CharacterPlanetTest.cpp) · [Catlike Coding](https://catlikecoding.com/unity/tutorials/movement/custom-gravity/) |
| Krajobraz i efekty | Obecne deformacje sfery i profile tras korzystają ze wspólnej funkcji wysokości. Utrzymać deterministyczne położenie obiektów i separację od poziomu wody. Tłum, roślinność i pasy asteroid mogą korzystać z instancji. Dym, kurz i małe iskry pasują do `Points` lub wspólnych buforów. Skalować detale na podstawie rozmiaru na ekranie. WebGPU i pełnoekranowe efekty są referencją dla późniejszego profilu jakości. Podstawowy kadr korzysta z oświetlenia, materiału i kompozycji. [Proceduralna tekstura WebGPU](https://threejs.org/examples/#webgpu_procedural_texture) · [Instancing](https://threejs.org/examples/#webgl_instancing_dynamic) · [LOD](https://threejs.org/examples/#webgl_lod) · [Cząsteczki](https://threejs.org/examples/#webgl_points_sprites) · [Postprocessing WebGPU](https://threejs.org/examples/#webgpu_postprocessing) |
| Tekstury i modele | Lokalny GLB StarCars już używa dekodera Meshopt. Zachować dotychczasowe zoptymalizowane tekstury WebP. Dla nowych cięższych GLB porównać transfer, czas dekodowania i pamięć przed użyciem Meshopt lub Draco. KTX2/Basis ogranicza pamięć tekstur po transkodowaniu do formatu GPU i ma sens dla faktycznie większych map tekstur. [glTF Transform](https://github.com/donmccurdy/glTF-Transform) · [KHR_texture_basisu](https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Khronos/KHR_texture_basisu) |
| Dźwięk | Web Audio zapewnia istniejącą syntezę reakcji i muzyki. `PannerNode` z obiektem `AudioListener` pozwala dodać lokalizację silnika, urządzeń i sygnałów. Wznowić kontekst po gestach użytkownika i sprawdzić stan po uśpieniu karty oraz po wyciszeniu. [PannerNode](https://developer.mozilla.org/en-US/docs/Web/API/PannerNode) · [Autoplay](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay) |
| Portfolio w grze | Folio 2025 łączy Three.js i Rapier z oprawą oraz elementami reagującymi na gracza. The Shape of Worlds pokazuje przestrzenną nawigację w portfolio. Wniosek dla Bernecki Universe to czytelny landmark, natychmiastowa reakcja po pierwszym wejściu oraz krótkie projekty dostępne bez ukończenia misji. Katalog Awwwards daje referencje rytmu, kompozycji i widoczności sterowania. [Bruno Simon Folio 2025](https://bruno-simon.com/) · [Kod i licencja MIT](https://github.com/brunosimon/folio-2025/blob/main/license.md) · [Where Worlds Take Shape](https://webgpu.com/showcase/where-worlds-take-shape-webgl/) · [Awwwards Games & Entertainment](https://www.awwwards.com/websites/games-entertainment/) |

Zasoby z Kenney, Quaternius, Poly Haven i ambientCG mają udokumentowane warianty CC0. Mixamo pozwala używać animacji w grach, ale eksportowane pliki wymagają osobnej uwagi przy otwartym repozytorium. W Sketchfab decyzja zależy od strony i licencji konkretnego modelu. Udokumentowane pliki i ich autorzy są w rejestrze. [ASSET_LICENSES.md](ASSET_LICENSES.md)

## Kolejność iteracji

1. Zebrać kadry bazowe z desktopu i telefonu. Utrwalić przejścia i pełny obrót na każdej publicznej planecie. Oceniać kadr na danych z rzeczywistego WebGL2.
2. Rozwinąć orbitę, lot, mapę i wejście na powierzchnię. Sprawdzić klawiaturę, przeciąganie, pinch i dotykowe sterowanie statkiem oraz przejście tam i z powrotem przez oba bieguny.
3. Dopracować kompozycję, punkty orientacyjne i interakcje w miejscach ich naturalnego występowania. Rozbudowywać kolejne planety po sprawdzeniu, że podstawowa pętla eksploracji działa także bez menu.
4. Ustabilizować zapis, kartę projektu, pauzę, dziennik i jakość grafiki. Powtórzyć testy z wyłączonym WebGL, bez dźwięku, z włączonym ograniczeniem animacji i przy zachowaniu drogi do klasycznego portfolio.
5. Zmierzyć rozruch do pierwszej klatki oraz czasy klatek podczas obrotu, lotu i lądowania. Obserwować liczbę geometrii i tekstur po powtarzanych podróżach. Raportować urządzenie, sterownik i profil jakości dla każdej próbki. Zweryfikować podgląd Vercel i przygotować PR z kadrami, nagraniem i wynikami.

Wyniki iteracji zapisuj w [PROGRESS.md](PROGRESS.md), bieżący stan w [HEARTBEAT.md](HEARTBEAT.md), a konkretne próby i pomiary w [QUALITY_GATE.md](QUALITY_GATE.md).
