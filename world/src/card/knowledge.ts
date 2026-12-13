// Source map and scope of verification in SOURCES.md.
// Only "snippet" fields quote short, non-sensitive excerpts of Cardevo code.
// "payload" is illustrative game data, never a production API contract.
export interface NodeInfo {
  id: string
  title: string
  tech: string
  role: string
  problem: string
  links: string[]
  flow: string
  payload: string
  status: string
  url: string
  snippet?: string
}

export interface Topic {
  title: string
  apple: string
  google: string
  appleUrl: string
  googleUrl: string
  appleSnippet?: string
  googleSnippet?: string
}

const product = 'https://cardevo.pl/'
const apple = 'https://developer.apple.com/documentation/walletpasses/'
const google = 'https://developers.google.com/wallet/'
const loyalty = google + 'retail/loyalty-cards/'
const reference = google + 'reference/rest/v1/'

const appleIdentity = '["passTypeIdentifier"] = id.PassTypeIdentifier,\n["serialNumber"] = p.SerialNumber,'
const googleIdentity = 'Id = d.ObjectId,\nClassId = d.ClassId,'
const googleValue = 'LoyaltyPoints = Points(d.PointsLabel, d.PointsValue, d.PointsInt),'
const googlePatch = 'return await client.PatchAsync($"{resource}Object", id, body, ct);'

export function architecture(en = false): NodeInfo[] {
  const t = (pl: string, english: string) => (en ? english : pl)
  const api = 'https://app.cardevo.pl/docs/api' + (en ? '/en' : '')
  const status = t('Potwierdzone w kodzie Cardevo', 'Verified in Cardevo code')
  return [
    {
      id: 'admin',
      title: t('Panel firmy', 'Merchant panel'),
      tech: 'Next.js · App Router',
      role: t(
        'Właściciel zarządza programami, a pracownik obsługuje karty klientów.',
        'The owner manages programs. Staff handle customer cards.',
      ),
      problem: t(
        'Pracownik przy kasie potrzebuje innych uprawnień niż właściciel.',
        'Counter staff need different permissions from the owner.',
      ),
      links: ['auth', 'studio', 'api'],
      flow: t('Panel → wybór firmy → program', 'Panel → business selection → program'),
      payload: '{"shop":"demo","view":"programs"}',
      status,
      url: product,
    },
    {
      id: 'studio',
      title: t('Studio kart', 'Card studio'),
      tech: 'React · TypeScript',
      role: t(
        'Studio łączy projekt graficzny z danymi programu i pokazuje dwa warianty Wallet.',
        'The studio combines branding with program data and previews both Wallet layouts.',
      ),
      problem: t(
        'Logo, grafika i licznik mają różne miejsca w obu portfelach.',
        'The two wallets place the logo, artwork and balance differently.',
      ),
      links: ['admin', 'api', 'issue'],
      flow: t('Projekt → podglądy → zapis', 'Design → previews → save'),
      payload: '{"theme":"coffee","type":"stamps"}',
      status,
      url: product,
    },
    {
      id: 'api',
      title: 'API',
      tech: 'REST · OpenAPI',
      role: t(
        'Kasa odczytuje kartę i wysyła żądanie z nagłówkiem Idempotency-Key.',
        'The till reads a card and sends a request with an Idempotency-Key header.',
      ),
      problem: t(
        'Po utracie odpowiedzi ten sam klucz z tą samą treścią zwraca poprzedni wynik dla tej karty.',
        'After a lost response, the same key and payload replay the saved result for this card.',
      ),
      links: ['auth', 'backend', 'loyalty'],
      flow: t('Paragon → żądanie → wynik', 'Receipt → request → result'),
      payload: '{"Idempotency-Key":"demo-042","card":"C1"}',
      status,
      url: api,
    },
    {
      id: 'auth',
      title: t('Dostęp', 'Access'),
      tech: 'Keycloak · OIDC · PKCE',
      role: t(
        'Panel loguje użytkownika przez OpenID Connect. Serwer sprawdza jego rolę w firmie.',
        'The panel signs users in through OpenID Connect. The server checks their role in the business.',
      ),
      problem: t(
        'Zeskanowanie kodu nie daje klientowi uprawnień do dodawania pieczątek.',
        'Scanning a code alone does not let a customer award stamps.',
      ),
      links: ['admin', 'api', 'backend'],
      flow: t('Logowanie → sesja → kontrola roli', 'Sign-in → session → role check'),
      payload: '{"role":"staff","action":"stamp"}',
      status,
      url: product,
    },
    {
      id: 'backend',
      title: 'Backend',
      tech: 'ASP.NET Core · .NET 10',
      role: t(
        'Serwer stosuje reguły firmy i w jednej transakcji zapisuje operację oraz zadania aktualizacji.',
        'The server applies merchant rules and saves the operation and update jobs in one transaction.',
      ),
      problem: t(
        'Awaria portfela nie powinna cofać prawidłowo naliczonej pieczątki.',
        'A Wallet outage should not reverse a successful stamp.',
      ),
      links: ['api', 'db', 'loyalty', 'updates'],
      flow: t('Walidacja → zapis → kolejka', 'Validate → commit → queue'),
      payload: '{"receipt":"demo-042","balance":3,"sync":"pending"}',
      status,
      url: api,
    },
    {
      id: 'db',
      title: t('Baza danych', 'Database'),
      tech: 'PostgreSQL · EF Core · Npgsql',
      role: t(
        'Baza przechowuje program, osobne karty klientów i historię operacji.',
        'The database stores the program, individual cards and operation history.',
      ),
      problem: t(
        'Blokada wiersza karty porządkuje równoczesne próby odebrania tej samej nagrody.',
        'A card row lock serializes simultaneous attempts to claim the same reward.',
      ),
      links: ['backend', 'loyalty', 'updates'],
      flow: t('Blokada → zmiana salda → zatwierdzenie', 'Lock → balance change → commit'),
      payload: '{"card":"C1","before":2,"after":3}',
      status,
      url: api,
    },
    {
      id: 'loyalty',
      title: t('Lojalność', 'Loyalty'),
      tech: t('C# · reguły programu', 'C# · program rules'),
      role: t(
        'Moduł sprawdza rodzaj karty, nalicza postęp i rozlicza dostępną nagrodę.',
        'The module checks the card type, credits progress and redeems an available reward.',
      ),
      problem: t(
        'Karta poniżej progu musi zachować saldo po odrzuconej próbie odbioru.',
        'A card below its target must retain its balance after a rejected redemption.',
      ),
      links: ['api', 'db', 'updates'],
      flow: t('Zakup → pieczątka → próg nagrody', 'Purchase → stamp → reward threshold'),
      payload: '{"balance":3,"target":5,"eligible":false}',
      status,
      url: api,
    },
    {
      id: 'qr',
      title: t('Kody QR', 'QR codes'),
      tech: 'QRCoder · C#',
      role: t(
        'Tabliczka otwiera zapis do programu. Kod na wydanej karcie wskazuje konkretną kartę.',
        'The counter sign opens enrollment. A code on an issued card identifies that card.',
      ),
      problem: t('Samo odczytanie kodu nie księguje zakupu.', 'Reading a code does not record a sale.'),
      links: ['admin', 'issue', 'api'],
      flow: t('Tabliczka → zapis → wybór portfela', 'Counter sign → enroll → choose wallet'),
      payload: '{"purpose":"enroll","program":"demo"}',
      status,
      url: product,
      snippet: 'new QRCodeGenerator().CreateQrCode(url, QRCodeGenerator.ECCLevel.M);',
    },
    {
      id: 'issue',
      title: t('Wydanie karty', 'Issuance'),
      tech: 'C# · PKCS#7 · JWT',
      role: t(
        'Z danych programu i uczestnika serwer buduje pakiet Apple lub przygotowuje zapis obiektu Google.',
        'The server uses program and member data to build an Apple package or prepare a Google object for saving.',
      ),
      problem: t(
        'Każdy uczestnik potrzebuje własnego identyfikatora i niezależnego salda.',
        'Each member needs an individual identifier and balance.',
      ),
      links: ['studio', 'backend', 'wallet'],
      flow: t('Program → karta → .pkpass lub link JWT', 'Program → card → .pkpass or JWT link'),
      payload: '{"program":"demo","card":"C1","platform":"apple"}',
      status,
      url: apple + 'building-a-pass',
      snippet: appleIdentity,
    },
    {
      id: 'wallet',
      title: 'Wallet',
      tech: 'Apple Wallet · Google Wallet',
      role: t(
        'Dla programu pieczątkowego Cardevo obsługuje m.in. Apple storeCard i Google LoyaltyObject.',
        'For stamp programs, Cardevo supports Apple storeCard and Google LoyaltyObject.',
      ),
      problem: t(
        'System telefonu kontroluje układ karty i wyświetlanie sugestii lokalizacyjnych.',
        'The phone controls the final layout and location-based suggestions.',
      ),
      links: ['issue', 'updates', 'qr'],
      flow: t('Zapis → portfel → kod przy kasie', 'Save → wallet → code at checkout'),
      payload: '{"wallet":"google","card":"C1","progress":"3/5"}',
      status,
      url: reference + 'loyaltyobject',
      snippet: googleValue,
    },
    {
      id: 'updates',
      title: t('Aktualizacje', 'Updates'),
      tech: 'Outbox · APNs · Google Wallet API',
      role: t(
        'Proces w tle wysyła sygnał APNs albo wykonuje PATCH obiektu Google. Apple Wallet pobiera nową kartę.',
        'A worker signals APNs or patches a Google object. Apple Wallet fetches the new pass.',
      ),
      problem: t(
        'Przejściowy błąd można ponowić bez ponownego naliczania zakupu.',
        'A temporary failure can be retried without crediting the purchase twice.',
      ),
      links: ['db', 'backend', 'wallet'],
      flow: t('Kolejka → dostawca → aktualizacja karty', 'Queue → provider → card refresh'),
      payload: '{"card":"C1","revision":2,"state":"pending"}',
      status,
      url: apple + 'adding-a-web-service-to-update-passes',
      snippet: googlePatch,
    },
    {
      id: 'host',
      title: t('Wdrożenie', 'Hosting'),
      tech: 'Docker Compose · Traefik',
      role: t(
        'Konfiguracja opisuje osobne kontenery panelu i API oraz kierowanie ruchu przez Traefik.',
        'The configuration describes separate web and API containers with routing through Traefik.',
      ),
      problem: t(
        'Panel i API wymagają niezależnego uruchamiania i poprawnego kierowania żądań.',
        'The panel and API require independent startup and request routing.',
      ),
      links: ['admin', 'api', 'backend'],
      flow: t('HTTPS → router → usługa', 'HTTPS → router → service'),
      payload: '{"route":"web","target":"panel"}',
      status: t('Konfiguracja w repozytorium', 'Repository configuration'),
      url: product,
    },
  ]
}

export function lab(en = false): Topic[] {
  const t = (pl: string, english: string) => (en ? english : pl)
  return [
    {
      title: t('Struktura', 'Structure'),
      apple: t(
        'Plik pass.json określa styl storeCard i pola. Parę passTypeIdentifier i serialNumber przypisuje się do jednej karty.',
        'The pass.json file defines a storeCard layout and fields. A passTypeIdentifier and serialNumber pair identifies one pass.',
      ),
      google: t(
        'LoyaltyClass zawiera wspólne dane programu. LoyaltyObject ma własne ID, odwołanie do klasy i saldo uczestnika.',
        'LoyaltyClass holds shared program data. Each LoyaltyObject has an ID, a class reference and the member’s balance.',
      ),
      appleUrl: apple + 'building-a-pass',
      googleUrl: reference + 'loyaltyobject',
      appleSnippet: appleIdentity,
      googleSnippet: googleIdentity,
    },
    {
      title: t('Generowanie', 'Generation'),
      apple: t(
        'Serwer łączy opis JSON, ikonę, grafikę i opcjonalne tłumaczenia. Podpisany pakiet ZIP otrzymuje rozszerzenie .pkpass.',
        'The server combines JSON, an icon, artwork and optional translations. The signed ZIP package uses the .pkpass extension.',
      ),
      google: t(
        'Serwer przygotowuje klasę oraz obiekt. Grafiki wskazuje przez adresy URL. Licznik może zapisać w loyaltyPoints.',
        'The server prepares a class and an object. Artwork is referenced by URL. The counter can be stored in loyaltyPoints.',
      ),
      appleUrl: apple + 'creating-the-source-for-a-pass',
      googleUrl: reference + 'loyaltyobject',
      appleSnippet: '["pass.json"] = JsonSerializer.SerializeToUtf8Bytes(passJson),',
      googleSnippet: googleValue,
    },
    {
      title: t('Zapis', 'Saving'),
      apple: t(
        'Kod QR prowadzi do strony. Klient otwiera plik .pkpass i potwierdza dodanie karty do portfela na iPhonie.',
        'A QR code opens a page. The customer opens the .pkpass file and confirms adding the card to Wallet on iPhone.',
      ),
      google: t(
        'Przycisk dodania otwiera link z podpisanym JWT. Klient zapisuje kartę na koncie Google w aplikacji Wallet lub w przeglądarce.',
        'The save button opens a link with a signed JWT. The customer saves the card to a Google Account in Wallet or on the web.',
      ),
      appleUrl: apple + 'distributing-and-updating-a-pass',
      googleUrl: loyalty + 'web',
    },
    {
      title: t('Autoryzacja', 'Authorization'),
      apple: t(
        'Serwer podpisuje manifest plików certyfikatem właściwego Pass Type ID. Wallet weryfikuje podpis PKCS#7 przed dodaniem pakietu.',
        'The server signs the file manifest with the matching Pass Type ID certificate. Wallet checks the PKCS#7 signature before adding the pass.',
      ),
      google: t(
        'Upoważnione konto usługi podpisuje JWT do zapisu karty. Wywołania REST wymagają osobnej autoryzacji OAuth 2.0.',
        'An authorized service account signs the JWT used to save a pass. REST calls require separate OAuth 2.0 authorization.',
      ),
      appleUrl: apple + 'building-a-pass',
      googleUrl: loyalty + 'getting-started/auth/rest',
    },
    {
      title: t('Aktualizacja', 'Update'),
      apple: t(
        'Urządzenie rejestruje kartę w usłudze wystawcy. Po sygnale APNs sprawdza listę zmian i pobiera aktualny podpisany pakiet.',
        'The device registers the pass with the issuer. After an APNs signal, it checks for changes and downloads the new signed package.',
      ),
      google: t(
        'PATCH obiektu zmienia dane jednej karty. Zmiana wspólnych pól klasy może objąć wszystkich uczestników tej klasy.',
        'Patching an object updates one pass. Changes to shared class fields can reach all holders of that class.',
      ),
      appleUrl: apple + 'adding-a-web-service-to-update-passes',
      googleUrl: loyalty + 'use-cases/updates',
      googleSnippet: googlePatch,
    },
    {
      title: t('Kody', 'Codes'),
      apple: t(
        'Tablica barcodes zawiera format, wartość i kodowanie. QR może wskazać kartę pracownikowi. Sam skan nie dodaje pieczątki.',
        'The barcodes array includes the format, value and encoding. A QR code can identify a card for staff. Scanning alone awards no stamp.',
      ),
      google: t(
        'Pole barcode zawiera typ i wartość kodu. Opcjonalny alternateText pozwala odczytać identyfikator, gdy skaner zawiedzie.',
        'The barcode field holds a type and a value. Optional alternateText makes the identifier readable if scanning fails.',
      ),
      appleUrl: apple + 'pass/barcodes-data.dictionary',
      googleUrl: reference + 'Barcode',
      appleSnippet: '["format"] = p.BarcodeFormat,\n["message"] = p.BarcodeMessage,',
      googleSnippet: 'public string CodeType { get; init; } = Generated.Barcode.TypeValues.QR_CODE;',
    },
    {
      title: t('Lokalizacja', 'Location'),
      apple: t(
        'iOS może zasugerować kartę z tekstem relevantText. Dla maxDistance stosuje mniejszą z wartości podanej i systemowej. Granica 200 m obowiązuje tylko w grze.',
        'iOS may suggest a pass with relevantText. The smaller of maxDistance and the system default applies. The 200 m boundary is a game rule.',
      ),
      google: t(
        'Dla merchantLocations Google dobiera odległość, czas pobytu i treść. Wymaga powiadomień oraz stałego dostępu do dokładnej lokalizacji. Gra nie prosi o te zgody.',
        'For merchantLocations, Google chooses distance, dwell time and wording. Notifications and always-on precise location are required. The game requests neither.',
      ),
      appleUrl: apple + 'pass',
      googleUrl: loyalty + 'use-cases/trigger-push-notifications',
      appleSnippet: 'if (!string.IsNullOrEmpty(l.RelevantText)) o["relevantText"] = l.RelevantText;',
      googleSnippet: 'MerchantLocations = GoogleParts.Locations(d.MerchantLocations),',
    },
  ]
}
