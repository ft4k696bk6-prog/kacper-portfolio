# Serwer Next.js

W tym katalogu skrypt `scripts/build-world.mjs` odtwarza trasy API, ikony i generator obrazu Open Graph. Zmiany wprowadzaj w `src/app/api` i odpowiednich plikach `src/app`. Podczas następnej kompilacji katalog `app/api` zostanie zastąpiony.

Next.js wybiera katalog główny `app` przed `src/app`. Dzięki temu dokumenty HTML przygotowane przez `world/pages.mjs` i serwer API mogą współdzielić adresy, ceny i treść. Komponenty usług, narzędzi i poradników pozostają w `src`. Katalog `world/business/src` jest ich tymczasową kopią tworzoną przy kompilacji.

Projekt korzysta z Node.js 24. Po `npm ci` uruchom `npm run build`, a następnie `npm start`. Budowa instaluje też zależności gry z `world/package-lock.json`. Katalog `public` zawiera materiały źródłowe oraz generowane pliki HTML, mapę witryny i zasoby Vite. Przekierowania są odczytywane z wyniku kompilacji. Po zmianie treści uruchom ponownie budowanie, żeby odświeżyć statyczne dokumenty.
