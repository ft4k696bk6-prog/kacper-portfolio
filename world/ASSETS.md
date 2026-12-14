# Cardevo • materiały w rozdziale 02

Weryfikacja 12 grudnia 2026 r. W ścieżkach lokalnych pominięto katalog `public/cardevo/`. Zasoby produktów pozostają własnością odpowiednich marek. Publikowane przez producenta przykłady pokazują wygląd projektu. Nie stanowią listy klientów, wdrożeń ani potwierdzenia wyników programu. Ilustracyjne kody na kartach z galerii nie obsługują rozgrywki.

## Cardevo

- [Oficjalny logotyp](https://cardevo.pl/brand/cardevo-lockup.svg) zachowany jako `public/cardevo-lockup.svg`. Plik jest identyczny z wersją opublikowaną przez markę (SHA-256 `fb1cee890b431d28ec9d072441ed419abb92973009e14292a2379257c532c541`). [Znak](https://cardevo.pl/brand/cardevo-mark.svg) zapisano jako `mark.svg`.
- [Zdjęcie kawiarni](https://cardevo.pl/media/card-art-cafe.webp) z [kreatora Cardevo](https://cardevo.pl/narzedzia/kreator-kart/) to `cafe.webp`.
- [Projekt papierowej karty Coffee Club](https://cardevo.pl/media/v13-coffee-club-paper-20261130.webp) to `stamps.webp`. [Wizualizacja cyfrowa](https://cardevo.pl/media/v13-coffee-club-wallet.jpg) to `wallet.webp` (zmniejszona do 700 px i zapisana jako WebP). Identyczna grafika [z portfolio](https://bernecki.dev/images/projects/cardevo-coffee-wallet.jpg) występuje w [studium przypadku](https://bernecki.dev/case-studies/cardevo). Wizualizacja nie jest zrzutem systemowego portfela.
- [Jalapeno Kebab](https://cardevo.pl/media/case-jalapeno-kebab.webp) z [galerii Cardevo](https://cardevo.pl/realizacje/) to `case.webp`.
- [Cardevo Obsługa](https://apps.apple.com/pl/app/id6839142044) w App Store udostępnia publiczny [drugi zrzut, ekran logowania](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/d8/31/22/d8312212-65e7-7e73-8af2-cd8e0b659181/image.png/480x1040bb.webp), zapisany jako `staff.webp`. Zrzut dotyczy aplikacji obsługi. Nie potwierdzono publicznego zrzutu prywatnego panelu przedsiębiorcy. [Strona Cardevo](https://cardevo.pl/) zawiera wykres opisany jako „Dostępne wkrótce · demo”. Jego wartości nie są używane w symulacji.

## Galeria

Źródłem oryginalnych projektów jest [prezentacja Cardevo](https://cardevo.pl/). Identyfikator w pierwszej kolumnie odpowiada nazwie lokalnego pliku WebP bez rozszerzenia. Do każdej pozycji należą odpowiadające jej elementy graficzne i logotypy z tego samego katalogu producenta.

| Plik | Projekt demonstracyjny | Oryginał | Ilustracja | Znak |
| --- | --- | --- | --- | --- |
| `points` | FitZone | [WebP](https://cardevo.pl/media/card-types/points-paper-20261130.webp) | [WebP](https://cardevo.pl/media/card-types/points-art.webp) | [PNG](https://cardevo.pl/media/card-types/points-logo.png) |
| `gift` | MayWay | [WebP](https://cardevo.pl/media/card-types/gift-paper-20261130.webp) | [WebP](https://cardevo.pl/media/card-types/gift-art.webp) | [PNG](https://cardevo.pl/media/card-types/gift-logo.png) |
| `membership` | BarberLab, członkostwo i VIP na jednej karcie | [WebP](https://cardevo.pl/media/card-types/membership-paper-20261130.webp) | [WebP](https://cardevo.pl/media/card-types/membership-art.webp) | [PNG](https://cardevo.pl/media/card-types/membership-logo.png) |
| `coupon` | Jalapeno | [WebP](https://cardevo.pl/media/card-types/coupon-paper-20261130.webp) | [WebP](https://cardevo.pl/media/card-types/coupon-art.webp) | [PNG](https://cardevo.pl/media/card-types/coupon-logo.png) |
| `event` | BeatMarket | [WebP](https://cardevo.pl/media/card-types/event-paper-20261130.webp) | [WebP](https://cardevo.pl/media/card-types/event-art.webp) | [PNG](https://cardevo.pl/media/card-types/event-logo.png) |
| `pass` | Wellness Spa | [WebP](https://cardevo.pl/media/card-types/pass-paper-20261130.webp) | [WebP](https://cardevo.pl/media/card-types/pass-art.webp) | [PNG](https://cardevo.pl/media/card-types/pass-logo.png) |
| `business` | Bernecki.dev | [WebP](https://cardevo.pl/media/card-types/business-paper-20261130.webp) | [WebP](https://cardevo.pl/media/card-types/business-art.webp) | [PNG](https://cardevo.pl/media/card-types/business-logo.png) |

[Voucher](https://cardevo.pl/vouchers/) ma publiczny przykład Aura Spa i [ilustrację](https://cardevo.pl/media/card-types/voucher-art.webp). Odtworzony w grze układ jest demonstracją. Kartę kibica i kartę serwisową oznaczono jako koncepcje gry, bo nie udało się potwierdzić dedykowanych publicznych wzorów.

## Wallet • przykłady edukacyjne

Oba ekrany przedstawiają przykłady dostawców platform. Służą do porównania układu, bez powiązania z kontem użytkownika lub działającą kartą.

- Apple, [Get started with Wallet](https://developer.apple.com/wallet/get-started/), [przykład Store Card](https://developer.apple.com/wallet/images/screen-store-card-dark-medium_2x.png), zapisany w WebP jako `apple.webp`. © Apple Inc.
- Google, [Customize loyalty passes](https://developers.google.com/wallet/retail/loyalty-cards/use-cases/pass-customization), [przykład Max Speed Rewards Gold](https://developers.google.com/static/wallet/images/passes/templates/card_customization_gold.png), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Jedyna modyfikacja to konwersja z PNG do WebP jako `google.webp`.

## ASTRA • źródła modeli i podglądów

- Kacper Bernecki, Sculta 3D. Model tabliczki NFC w pliku `/cardevo/sculta-nfc.glb` oraz jego render `src/card/terminal-preview.jpg` pochodzą z tego samego projektu. Animacja pokrywy i odczyt demonstracyjny powstają w aplikacji.
- BMW X5 2018 (G05) © [BMW Car IT](https://github.com/bmwcarit/digital-car-3d/tree/6261f53b5ac63c6686039d106fbbbfb693339d72/G05), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Zachowano konwersję do GLB i dwa poziomy szczegółowości. Adaptacje obejmują oświetlenie, lakier, szkło, felgi, materiały wnętrza i animowane części. Pięć plików `/star/g05/studio-*.webp` to rendery tego modelu. Po otwarciu maski widać osłonę komory.
- `/final/city.jpg` i `/final/mobile.jpg` to ujęcia aktualnej sceny w wersji dostępnej bez WebGL. Pozostałe elementy centrali powstają w kodzie z użyciem geometrii dzielnic.
