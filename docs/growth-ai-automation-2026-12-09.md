# Automatyzacje dla firm · PR #130

## Adresy i rozdzielenie intencji

| PL | EN | Zadanie strony |
| --- | --- | --- |
| `/wdrozenia-ai-dla-firm` | `/en/services/ai-implementation` | Wdrożenie AI i agentów, pilot, zakres dostępu, kontrola pracownika |
| `/automatyzacja-procesow-biznesowych` | `/en/services/business-process-automation` | Procesy operacyjne, dokumenty, raporty i integracje narzędzi |
| `/oferta/automatyzacja-obslugi-klienta` | `/en/services/customer-service-automation` | Obsługa zgłoszeń, baza wiedzy, eskalacja i odpowiedzialność |
| `/integracja-wiadomosci-dla-firm` | `/en/services/unified-inbox` | Wspólna skrzynka, wiadomości i komentarze, e-mail oraz szkice |
| `/automatyzacja-social-media` | `/en/services/social-media-automation` | Publikacja na wielu profilach, kontrola materiałów, AI opcjonalne |
| `/automatyzacja-rezerwacji-i-wizyt` | `/en/services/booking-automation` | Wolne terminy, kalendarz, przełożenie wizyty i przypomnienia |
| `/automatyzacja-leadow-i-sprzedazy` | `/en/services/automation` | Formularze, CRM, opiekun sprawy, przypomnienie i przekazanie leada |
| `/poradnik/koszt-wdrozenia-ai` | `/en/insights/ai-implementation-cost` | Wycena, koszt pilotażu i koszty stałe |
| `/kacper-automatyzuje` | `/en/kacper-automates` | Profil autora, własne przykłady i edukacja |
| `/case-studies/b-ai` | `/en/case-studies/b-ai` | Demonstracje i ograniczenia udokumentowanych prób |

Do sitemap dodano kuratorowany katalog AI i trzy pary artykułów: `ai-w-firmie-od-czego-zaczac`, `jak-pisac-prompty-do-ai` i `prompty-ai-dla-handlowcow`. Angielskie wydania są kompletne. Katalog technicznych poradników pozostaje poza mapą. Wszystkie zestawy w tabeli stosują własne kanonikalia i wzajemne alternatywy językowe.

## Granice interaktywnych przykładów

Wszystkie dema używają przykładowych danych. Pliki dodane przez odwiedzających są podglądane lokalnie jako blob i żaden z przykładów nie wywołuje modelu ani nie wykonuje publikacji. Kontrola i akceptacja są krokami interfejsu. Role CRM są przykładowe. Publikacja na kontach klientów wymaga osobnego sprawdzenia konta, uprawnień, kanału i formatu. Nie przypisujemy B-AI wyników sprzedaży ani oszczędności.

## Pomiar i odbiór

- `automation_contact_click` jest kliknięciem CTA, nie zgłoszeniem.
- Formularz wysyła `generate_lead` po potwierdzonym zapisie i po zgodzie na analitykę. Parametr `workflow` przyjmuje wyłącznie znane procesy. Zdarzenie nie przesyła danych pól formularza.
- `form_submit` z pomiaru interakcji należy rozpatrywać osobno. Kwalifikację ustala CRM.
- Podgląd nie podlega indeksacji. Po akceptacji i publikacji produkcyjnej sprawdzić kanonikalia, mapę witryny, wybrane adresy w GSC i ustawienia zdarzeń w GA4. Zweryfikowaną sprzedaż raportować na podstawie CRM.
