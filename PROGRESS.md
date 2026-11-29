# Bernecki Universe

## Iteracje gałęzi AAA

- **Punkt wyjścia.** Wersja `5e3d167` miała kuliste planety, lokalny ruch i perspektywę mapy. Bazowy kadr Chromium pokazał, że glob zajmował zbyt dużo przestrzeni przy nagłówku. Zapisany pierwotny kadr służył do porównania.
- **Kamera i lot.** Rozdzielono widok całej planety, ręczny lot i eksplorację powierzchni. Kamera orbity zachowuje orientację w przejściach i obraca się swobodnie w trzech osiach. Ręczny lot otrzymał ruch w osi głębokości, turbo, hamowanie i nawigację do wybranego celu. Atlas obsługuje także szybką podróż.
- **Oprawa i HUD.** Pierwszy kadr ma więcej miejsca wokół globu, autorskie chmury, ciemniejsze tło, materiały wybrzeży i nową typografię. Przyciski podróży, menu i dziennik są dostępne osobno. Sterowanie dotykowe obejmuje osobny interfejs pilota.
- **Powierzchnie.** Rekwizyty podlegają grawitacji radialnej i reagują na rzut i kontakt. Dodano sterowanie bramami, rozdzielnią ReEnergy, trasą zgłoszeń B-CRM, linią Motomizera i stanowiskami zamówień w restauracjach. StarCars udostępnia jazdę próbną po istniejącym torze.
- **Cardevo.** Nowy świat ma terminal wydający przepustkę, dwa punkty pieczątek i stanowiska pokazujące symulację Apple Wallet i Google Wallet. Stan odkryć zachowuje kompatybilność z dotychczasowym dziennikiem. Karta realizacji korzysta z ekranów rzeczywistego produktu w PL i EN.
- **Silnik.** Audio jest lokalnie syntetyzowane i po aktywacji używa położenia kamery, silnika i kolizji. Widok dostosowuje budżet pikseli do szybkości klatek. Zoptymalizowano część siatek, zwalnianie instancji i moment wczytywania refleksów środowiskowych.
- **Iteracja po testach.** Rozdzielono wybór projektu od fizycznych przełączników. Zbliżenie ustawia widok zgodnie z grawitacją, a powrót przywraca zapamiętaną orbitę. Po odroczeniu zasobów atlasu usunięto powtórną rejestrację shadera przejścia.
- **Weryfikacja.** Kadry i wyniki dla bieżącej gałęzi, razem z ograniczeniami, są w [QUALITY_GATE.md](QUALITY_GATE.md). Źródła zewnętrzne opisuje [ASSET_LICENSES.md](ASSET_LICENSES.md).
