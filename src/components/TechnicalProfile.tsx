const contributions = [
  {
    "name": "Prefect",
    "number": 24302,
    "href": "https://github.com/PrefectHQ/prefect/pull/24302",
    "summary": {
      "pl": "Scalono 22.12.2026. Poprawiono ścieżki migracji SQLite i PostgreSQL w dokumentacji dla kontrybutorów; zweryfikowano katalogi i notatki migracyjne.",
      "en": "Merged 22 Dec 2026. Corrected SQLite and PostgreSQL migration paths in the contributor guide; validated directories and migration notes."
    }
  },
  {
    "name": "React Native Builder Bob",
    "number": 967,
    "href": "https://github.com/callstack/react-native-builder-bob/pull/967",
    "summary": {
      "pl": "Scalono 20.12.2026. Resolver zachowuje warianty platformowe przy różnych rozszerzeniach plików. 13 testów resolvera i 47 testów workspace przeszło.",
      "en": "Merged 20 Dec 2026. Resolver preserves platform variants across source extensions. 13 resolver tests and 47 workspace tests passed."
    }
  },
  {
    "name": "Ragbits",
    "number": 996,
    "href": "https://github.com/deepsense-ai/ragbits/pull/996",
    "summary": {
      "pl": "Scalono 20.12.2026. Odrzucanie zerowych i ujemnych rozmiarów partii przed odczytem dokumentów. 63 testy narzędzi core przeszły.",
      "en": "Merged 20 Dec 2026. Rejects zero and negative batch sizes before consuming input. 63 core utility tests passed."
    }
  },
  {
    "name": "Typesense",
    "number": 172,
    "href": "https://github.com/typesense/typesense-python/pull/172",
    "summary": {
      "pl": "Scalono 16.12.2026. Typy schematu kolekcji akceptują udokumentowane kody języków. Cztery przykładowe deklaracje przechodzą Pyright.",
      "en": "Merged 16 Dec 2026. Collection field schema types accept documented language codes. Four sample declarations pass Pyright."
    }
  },
  {
    "name": "SearchApi",
    "number": 27,
    "href": "https://github.com/SearchApi/n8n-nodes-searchapi/pull/27",
    "summary": {
      "pl": "Scalono 15.12.2026. Integracja n8n zachowuje jawnie zapisane frazy „undefined” i „null” w wyszukiwaniu Bing, bez zmiany obsługi pustych wartości.",
      "en": "Merged 15 Dec 2026. The n8n Bing integration preserves explicitly saved literal queries “undefined” and “null” without changing empty-value handling."
    }
  },
  {
    "name": "incident.io",
    "number": 212,
    "href": "https://github.com/incident-io/backstage-plugins/pull/212",
    "summary": {
      "pl": "Scalono 15.12.2026. Brak namespace w Backstage daje identyfikator z przestrzenią default zamiast undefined. Trzy testy helpera przeszły.",
      "en": "Merged 15 Dec 2026. Missing Backstage namespace uses default rather than undefined in the external ID. Three helper tests passed."
    }
  },
  {
    "name": "GrowthBook",
    "number": 180,
    "href": "https://github.com/growthbook/growthbook-python/pull/180",
    "summary": {
      "pl": "Scalono 15.12.2026. SDK Pythona zachowuje pierwszą pustą wartość w nadpisaniu eksperymentu, zgodnie z SDK JavaScript. 1956 testów przeszło.",
      "en": "Merged 15 Dec 2026. The Python SDK preserves the first blank experiment override, matching the JavaScript SDK. 1,956 tests passed."
    }
  },
  {
    "name": "Prismic SDK",
    "number": 510,
    "href": "https://github.com/prismicio/prismic-client/pull/510",
    "summary": {
      "pl": "Scalono 14.12.2026. Lokalny test z fake timers: zbędne opóźnienie po osiągnięciu limitu zmniejszone z 500 ms do 0 ms; zachowany odstęp między kolejnymi stronami.",
      "en": "Merged 14 Dec 2026. Local fake-timer verification: removed the unnecessary 500 ms wait after reaching the requested limit, retaining the delay between pages."
    }
  },
  {
    "name": "Windmill",
    "number": 13073,
    "href": "https://github.com/windmill-labs/windmill/pull/13073",
    "summary": {
      "pl": "Scalono 10.12.2026. Metody klienta Python get_progress i set_progress używają właściwego workspace; zweryfikowano GET i POST z mockiem transportu HTTP.",
      "en": "Merged 10 Dec 2026. Two Python client methods, get_progress and set_progress, use the configured workspace. GET and POST verified at a mocked HTTP boundary."
    }
  },
  {
    "name": "Shopware Frontends",
    "number": 2949,
    "href": "https://github.com/shopware/frontends/pull/2949",
    "summary": {
      "pl": "Scalono 10.12.2026. Dwa pakiety uwzględniają opcjonalny priorytet ładowania obrazów CMS. Lokalny fixture TypeScript: pięć błędów TS2339 przed zmianą, zero po niej; pełny zestaw monorepo nie był uruchamiany.",
      "en": "Merged 10 Dec 2026. Two packages expose the optional CMS image fetch priority. Local TypeScript fixture: five TS2339 errors before the change, zero after; full monorepo suite not run."
    }
  }
] as const;

const credentials = [
  {
    title: "Google Analytics Certification (2026)",
    issuer: "Google Skillshop",
    date: "2026-12",
    dateLabel: { pl: "grudzień 2026", en: "December 2026" },
  },
  {
    title: "ScrumLearn® Scrum Awareness Certified",
    issuer: "iLEARN – Innovative Learning",
    date: "2025-08",
    dateLabel: { pl: "sierpień 2025", en: "August 2025" },
  },
] as const;

export function TechnicalProfile({ lang }: { lang: "pl" | "en" }) {
  const english = lang === "en";
  return (
    <>
      <dl className="mt-5 flex flex-wrap gap-x-3 gap-y-1 text-sm leading-6">
        <dt className="text-white/65">{english ? "Stack" : "Technologie"}:</dt>
        <dd>React · Next.js · TypeScript · Node.js · PostgreSQL</dd>
      </dl>
      <div className="mt-8 grid gap-8 md:grid-cols-2 md:gap-10">
        <div>
          <h3 id="open-source">{english ? "Open-source contributions" : "Wkład w open source"} ({contributions.length})</h3>
          <ul aria-labelledby="open-source" className="mt-3 divide-y divide-white/15 border-y border-white/15">
            {contributions.map(({ name, number, href, summary }) => (
              <li key={href} className="py-2">
                <a className="inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" href={href}>
                  {name} #{number}
                </a>
                <p className="mb-2 text-sm leading-6 text-white/70">{summary[lang]}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 id="certifications">{english ? "Certifications" : "Certyfikaty"}</h3>
          <ul aria-labelledby="certifications" className="mt-3 divide-y divide-white/15 border-y border-white/15">
            {credentials.map(({ title, issuer, date, dateLabel }) => (
              <li key={title} className="py-4">
                <p className="font-medium leading-6">{title}</p>
                <p className="mt-1 text-sm leading-6 text-white/70">
                  {issuer} · <time dateTime={date}>{dateLabel[lang]}</time>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
