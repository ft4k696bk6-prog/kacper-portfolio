# Cardevo • źródła Developer Vision i Wallet Lab

Weryfikacja z 12 grudnia 2026 r. obejmuje publiczne materiały, dokumentację obu platform i odczyt domyślnej gałęzi repozytorium produktu Cardevo przez połączenie GitHub. Odnosi się do danych w `src/card/knowledge.ts`. Status „Potwierdzone w kodzie Cardevo” oznacza, że rozwiązanie występuje w sprawdzonym kodzie. Nie testowano zewnętrznych usług na żywo ani stanu wdrożenia konkretnego konta.

## Produkt i ścieżka użytkownika

- [Cardevo](https://cardevo.pl/) prezentuje karty demonstracyjne, zapis w portfelu telefonu bez instalacji osobnej aplikacji Cardevo, historię obsługi, nagrody i materiały QR. Wykresy demonstracyjne serwisu nie są źródłem wyników gry.
- [Portfolio Kacpra Berneckiego](https://bernecki.dev/) opisuje projekt Cardevo i drogę od kodu QR do karty w telefonie.
- [API kasy](https://app.cardevo.pl/docs/api) i [wersja angielska](https://app.cardevo.pl/docs/api/en) opisują uprawnienia, odczyt karty, pieczątki, punkty i klucz idempotencji. Przy tym samym żądaniu z tym samym kluczem dla tej samej karty i tokenu zwracany jest zapisany wynik. Zmiana treści przy tym samym kluczu może spowodować błąd 422.

## Weryfikacja kodu produktu

Nazwy plików służą właścicielowi do ponownego sprawdzenia ustaleń. Linki w interfejsie prowadzą wyłącznie do publicznych materiałów. Każde pole `snippet`, `appleSnippet` i `googleSnippet` zawiera krótki wycinek C# bez danych klientów i danych dostępowych. Usunięto wcięcia. To fragmenty większych metod lub deklaracji, a nie samodzielne programy. Każde pole `payload` stanowi osobny przykład edukacyjny.

| Element | Materiał zweryfikowany w repozytorium | Zakres |
| --- | --- | --- |
| Panel i studio | README, ARCHITEKTURA.md, FRONT-V2.md, manifest aplikacji web, moduły studio-core i studio-ui | Next.js App Router, React, TypeScript, podglądy Apple i Google |
| Tożsamość i API | ARCHITEKTURA.md, Cardevo.Api.csproj, api-kasy.md | Keycloak, OpenID Connect z PKCE, sesja po stronie serwera, role firmowe, REST i OpenAPI |
| Serwer i baza | ARCHITEKTURA.md, Cardevo.Api.csproj, StaffService.cs | ASP.NET Core na .NET 10, EF Core, Npgsql, PostgreSQL, zapis operacji, blokada karty i obsługa powtórzeń |
| QR | ProgramQrCode.cs | Generowanie QR programu w QRCoder. Kod zapisu i kod wydanej karty służą do różnych czynności |
| Wydawanie Apple | PassJsonBuilder.cs, PassSigner.cs | Tożsamość karty, kody, pakiet, podpis PKCS#7 |
| Wydawanie Google | LoyaltyBuilders.cs, GoogleAuth.cs | Klasa i obiekt lojalnościowy, licznik, kody, podpisany JWT i OAuth 2.0 |
| Aktualizacje | OutboxProcessor.cs, WalletHandlers.cs, GoogleWalletClient.cs | Trwała kolejka, ponowienia, sygnał APNs i pobranie nowego pakietu albo PATCH obiektu Google |
| Lokalizacja | PassRadius.cs, PassJsonBuilder.cs, LoyaltyBuilders.cs, ZASIEG-POWIADOMIEN.md | Ograniczenia zasięgu Apple, relevantText, merchantLocations |
| Hosting | Dokumentacja wdrożeniowa i pliki Dockerfile dla API oraz panelu | Konfiguracja Docker Compose i Traefik, bez założenia konkretnego dostawcy hostingu |

## Dokumentacja platform

| Temat | Apple Wallet | Google Wallet |
| --- | --- | --- |
| Struktura | [Pass](https://developer.apple.com/documentation/walletpasses/pass) | [LoyaltyClass](https://developers.google.com/wallet/reference/rest/v1/loyaltyclass), [LoyaltyObject](https://developers.google.com/wallet/reference/rest/v1/loyaltyobject) |
| Generowanie | [Pliki źródłowe](https://developer.apple.com/documentation/walletpasses/creating-the-source-for-a-pass) | [Karty lojalnościowe](https://developers.google.com/wallet/retail/loyalty-cards) |
| Zapis | [Dystrybucja kart](https://developer.apple.com/documentation/walletpasses/distributing-and-updating-a-pass) | [Link do zapisu](https://developers.google.com/wallet/retail/loyalty-cards/web) |
| Podpis i autoryzacja | [Podpisywanie pakietu](https://developer.apple.com/documentation/walletpasses/building-a-pass) | [JWT](https://developers.google.com/wallet/reference/rest/v1/Jwt), [autoryzacja REST](https://developers.google.com/wallet/retail/loyalty-cards/getting-started/auth/rest) |
| Aktualizacje | [Rejestracja i aktualizacja](https://developer.apple.com/documentation/walletpasses/adding-a-web-service-to-update-passes) | [Aktualizacje klas i obiektów](https://developers.google.com/wallet/retail/loyalty-cards/use-cases/updates) |
| Kody | [Pass.Barcodes](https://developer.apple.com/documentation/walletpasses/pass/barcodes-data.dictionary) | [Barcode](https://developers.google.com/wallet/reference/rest/v1/Barcode) |
| Lokalizacja | [Pass.Locations](https://developer.apple.com/documentation/walletpasses/pass/locations-data.dictionary), [maxDistance](https://developer.apple.com/documentation/walletpasses/pass) | [Nearby notifications](https://developers.google.com/wallet/retail/loyalty-cards/use-cases/trigger-push-notifications) |

## Granice symulacji

Reguły ekonomiczne, identyfikatory transakcji gry, scenariusze awarii, czasy dostarczenia, układ przestrzenny, podglądy i promień 200 m służą nauce. Wyniki nie opisują skuteczności produktu. Aplikacja nie podpisuje pakietów, nie zapisuje kart na kontach, nie odczytuje położenia urządzenia i nie wywołuje API Cardevo. W systemie Apple obowiązuje mniejszy z zasięgów zdefiniowanego i domyślnego. Google kontroluje odległość, czas pobytu oraz tekst sugestii i wymaga odpowiednich zgód. Żadna z tych platform nie gwarantuje wyświetlenia komunikatu dokładnie na granicy koła z gry.
