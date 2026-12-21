import { getLocalOffer } from "../lib/local-offers";
import { commercialServiceDetails } from "./commercial-services";

const startupScopes: Record<string, { intro: string; scope: string[]; check: string[]; result: string }> = {
  "mvp-dla-startupow": {
    intro: "Zamieniam pomysł na możliwy do przetestowania produkt: od ustalenia najważniejszej funkcji po pierwsze wdrożenie aplikacji.",
    scope: [
      "Rozmowa o odbiorcy, modelu przychodów i największej niewiadomej",
      "Wybór jednej ścieżki użytkownika do pierwszej wersji",
      "Makieta kluczowych ekranów, model danych i podział funkcji",
      "Budowa aplikacji, logowania i podstawowego panelu administracyjnego",
      "Testy z użytkownikami i plan następnych iteracji",
    ],
    check: [
      "Kto ma użyć pierwszej wersji i za co zapłacić?",
      "Której funkcji nie można pominąć w teście?",
      "Ile kosztuje dalsze utrzymanie produktu?",
    ],
    result: "Pierwsza używalna wersja produktu, której zakres można rozwijać na podstawie informacji zwrotnej.",
  },
  "aplikacje-saas": {
    intro: "Projektuję narzędzia SaaS z kontami firm, uprawnieniami i funkcją produktu, za którą można pobierać opłatę.",
    scope: [
      "Model organizacji, subskrypcji i dostępu do danych",
      "Autoryzacja, role użytkowników i izolacja danych firm",
      "Wdrożenie kluczowej funkcji i panelu klienta",
      "Integracja płatności po uzgodnieniu operatora i zasad rozliczeń",
      "Testy uprawnień, limitów oraz obsługi błędów",
    ],
    check: [
      "Kto płaci i z czego wynika wartość abonamentu?",
      "Czy dane klientów są od siebie odizolowane?",
      "Czy wersja pierwsza poradzi sobie bez kosztownych modułów?",
    ],
    result: "Podstawa platformy subskrypcyjnej z ustalonym zakresem i ścieżką rozbudowy.",
  },
};

export function getOffer(slug: string) {
  const customOffer = commercialServiceDetails[slug]?.offer;
  if (customOffer) return customOffer;
  const offer = getLocalOffer(slug);
  if (offer) return offer;
  return startupScopes[slug] ?? null;
}
