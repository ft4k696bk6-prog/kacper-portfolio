import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  Code2,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type ServiceLandingPageProps = {
  kind: "websites" | "apps" | "marketing";
};

const content = {
  websites: {
    title: "Strony internetowe dla małych firm — Kacper Bernecki",
    eyebrow: "Strony, landing page i strony usługowe",
    heading: "Tworzenie stron internetowych dla firm — projekt i wdrożenie",
    intro:
      "Pomagam małym firmom i osobom z konkretnym pomysłem uruchomić szybką, estetyczną i skuteczną stronę internetową. Pracuję bez zbędnych warstw pośrednich: rozmawiasz bezpośrednio z osobą, która projektuje i buduje stronę.",
    bullets: [
      "strony firmowe i usługowe",
      "landing page pod kampanię lub konkretną ofertę",
      "strony produktów i marek",
      "formularze kontaktowe, analityka i integracje",
      "responsywny interfejs dopracowany na telefonie i desktopie",
    ],
    proof: "Zobacz Motomizer, StarCars i BeatMarket w projektach.",
    proofHref: "/#projects",
    serviceName: "Tworzenie stron internetowych",
    serviceDescription:
      "Projektowanie i budowa szybkich, responsywnych stron internetowych dla małych firm, usług i produktów.",
  },
  apps: {
    title: "CRM i aplikacje webowe dla firm — Kacper Bernecki",
    eyebrow: "CRM, dashboardy i narzędzia wewnętrzne",
    heading: "Dedykowany CRM i aplikacje webowe dla firm",
    intro:
      "Buduję praktyczne web appy dla firm, które wyrosły już z arkuszy, ręcznego przekazywania leadów albo kilku niespójnych narzędzi. Od CRM-u i panelu administracyjnego po formularze, role użytkowników i integracje API.",
    bullets: [
      "CRM-y i lead management",
      "dashboardy i panele administracyjne",
      "formularze, kalkulatory i workflow",
      "logowanie, role i uprawnienia",
      "integracje API, Supabase, PostgreSQL i deploy na Vercel",
    ],
    proof: "Najlepszy przykład: B-CRM DEMO i jego case study.",
    proofHref: "/case-studies/b-crm",
    serviceName: "Tworzenie CRM i aplikacji webowych",
    serviceDescription:
      "Projektowanie i budowa CRM-ów, dashboardów, paneli administracyjnych i aplikacji webowych dla procesów biznesowych.",
  },
  marketing: {
    title: "Marketing, reklamy i social media — Kacper Bernecki",
    eyebrow: "Marketing, reklamy i prowadzenie social mediów",
    heading: "Reklama ma prowadzić do działania, nie tylko do ładnej strony.",
    intro:
      "Pomagam firmom połączyć reklamy, social media i stronę w spójną komunikację. Zakres może obejmować prowadzenie profili, przygotowanie treści, obsługę reklam oraz landing page z pomiarem zapytań. Ustalamy go pod Twoją ofertę, odbiorców i budżet.",
    bullets: [
      "prowadzenie social mediów i przygotowanie komunikacji marki",
      "obsługa reklam z ustalonym celem i budżetem",
      "landing page pod Google Ads, Meta Ads i kampanie lokalne",
      "strony ofertowe z jasnym CTA i formularzem",
      "formularze leadowe, newslettery i przekazywanie zapytań",
      "analityka, zdarzenia i podstawowe śledzenie konwersji",
      "szybkie poprawki i iteracje na podstawie danych",
    ],
    proof: "Re-Energy System: case study kampanii Meta Ads i pozyskiwania leadów.",
    proofHref: "/case-studies/re-energy-meta-ads",
    serviceName: "Marketing, reklamy i prowadzenie social mediów",
    serviceDescription:
      "Prowadzenie social mediów, marketing, obsługa reklam oraz budowa stron kampanii i przepływów zapytań.",
  },
} as const;

export function ServiceLandingPage({ kind }: ServiceLandingPageProps) {
  const page = content[kind];
  const slug = {
    websites: "tworzenie-stron-internetowych",
    apps: "crm-i-aplikacje-webowe",
    marketing: "marketing-i-reklamy",
  }[kind];
  const contactHref={
    websites:"/kontakt?usluga=Strona%20internetowa%20lub%20sklep",
    apps:"/kontakt?usluga=CRM%20i%20aplikacja",
    marketing:"/kontakt?usluga=Marketing%20i%20reklamy",
  }[kind];
  const examples =
    kind === "apps"
      ? [
          { name: "B-CRM", slug: "b-crm", image: "bcrm-admin-dashboard.jpg" },
          {
            name: "BeatMarket",
            slug: "beatmarket",
            image: "beatmarket-live.jpg",
          },
        ]
      : [
          ...(kind === "websites" ? [{ name: "Isto Kebab", slug: "isto-kebab", image: "isto-live-nov08.jpg" }] : []),
          { name: "Motomizer", slug: "motomizer", image: "motomizer-live.jpg" },
          { name: "StarCars", slug: "starcars", image: "starcars-live.jpg" },
        ];
  const faq = kind === "websites" ? [
    { question: "Ile kosztuje landing page lub strona firmowa?", answer: "Landing page z jedną ofertą i formularzem kosztuje od 1 900 zł netto, a strona firmowa z podstronami od 3 900 zł netto. Ostateczna cena zależy od liczby widoków, treści i integracji." },
    { question: "Czy mogę zobaczyć działające strony przed wyceną?", answer: "Tak. W realizacjach znajdziesz StarCars z kalkulatorem kosztów importu, Isto Kebab z menu i procesem zamawiania oraz prezentację produktu Motomizer. Możesz sprawdzić zakres projektów przed kontaktem." },
    { question: "Czy strona będzie gotowa pod reklamy i wyszukiwarki?", answer: "W ustalonym zakresie przygotowuję responsywny widok, formularz, czytelną strukturę treści i podstawy technicznego SEO. Pomiar zdarzeń i integracje reklamowe ustalamy indywidualnie." },
    { question: "Jak rozpocząć współpracę nad stroną WWW?", answer: "Wystarczy podać branżę, cel strony, przykładowe witryny i budżet. Na tej podstawie ustalimy, czy potrzebujesz landing page, strony firmowej czy rozbudowanej aplikacji." },
  ] : kind === "apps" ? [
    { question: "Czy dedykowany CRM sprawdzi się w firmie handlowej?", answer: "Tak, jeśli firma potrzebuje własnego procesu: przypisywania leadów, zadań, komentarzy, ról użytkowników i statusów sprzedaży. B-CRM pokazuje takie wdrożenie w praktyce." },
    { question: "Czy mogę obejrzeć B-CRM przed zamówieniem systemu?", answer: "Tak. Dostępne jest case study B-CRM oraz prezentacja możliwości. Na jego podstawie możemy omówić, które moduły mają sens w Twojej firmie." },
    { question: "Czy CRM można połączyć z reklamami, formularzami i plikami?", answer: "Tak. W B-CRM wykorzystywane są połączenia z Meta Lead Ads oraz Google Drive. W nowym projekcie zakres integracji, uprawnienia i przepływ danych ustalamy przed wyceną." },
    { question: "Od czego zależy cena CRM na zamówienie?", answer: "Przede wszystkim od liczby modułów, ról, integracji, migracji danych i testów bezpieczeństwa. Możemy najpierw wdrożyć mniejszy zakres, a następnie rozbudować system." },
  ] : [
    { question: "Czy prowadzę reklamy oraz obsługę leadów?", answer: "Tak. Mogę połączyć ofertę, kampanię, formularz i dalszy kontakt handlowca, a nie tylko przygotować samą kreację reklamową." },
    { question: "Czy można zacząć od audytu istniejącej kampanii?", answer: "Tak. Najpierw analizuję ofertę, formularz, koszt i jakość kontaktów. Następnie ustalamy, czy potrzebna jest zmiana reklamy, strony lub procesu sprzedaży." },
    { question: "Czy mogę połączyć reklamy z CRM?", answer: "Tak. Zakres integracji i pomiaru konwersji zależy od używanych narzędzi, dostępu do danych i zgód użytkowników." },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `https://bernecki.dev/${slug}#service`,
        name: page.serviceName,
        provider: {
          "@type": "Person",
          "@id": "https://bernecki.dev/#person",
          name: "Kacper Bernecki",
          url: "https://bernecki.dev",
        },
        areaServed: "PL",
        serviceType: page.serviceName,
        description: page.serviceDescription,
        url: `https://bernecki.dev/${slug}`,
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };

  return (
    <main className="site-page min-h-screen bg-[var(--brand-black)] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="relative overflow-hidden border-b border-white/10 px-5 pb-20 pt-36 md:px-8 md:pb-28 md:pt-44">
        <div className="relative mx-auto max-w-6xl">
          <Link
            href="/"
            className="mb-10 inline-flex items-center gap-2 text-sm text-white hover:text-white"
          >
            <span className="grid h-8 w-8 place-items-center rounded-md brand-outline bg-[var(--brand-black)] text-xs">
              KB
            </span>
            Kacper Bernecki
          </Link>
          <p className="page-eyebrow mb-5 flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            {page.eyebrow}
          </p>
          <h1 className="max-w-4xl text-4xl leading-tight sm:text-6xl">
            {page.heading}
          </h1>
          <p className="page-intro mt-7 max-w-3xl text-lg">
            {page.intro}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href={contactHref}
              className="brand-action glass-action inline-flex items-center justify-center gap-2 rounded-md  px-6 py-3 text-black transition hover:-translate-y-0.5"
            >
              Porozmawiajmy o projekcie <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={page.proofHref}
              className="glass-action inline-flex items-center justify-center gap-2 rounded-md border border-white/15 px-6 py-3 text-white transition hover:border-[var(--brand-accent)] hover:text-white"
            >
              {page.proof} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {kind === "marketing" && (
        <section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
          <div className="surface-card rounded-2xl border border-white/20 bg-white/[0.035] p-6 md:p-10">
            <p className="text-xs uppercase tracking-[0.2em] text-white/65">Z praktyki · Re-Energy System</p>
            <h2 className="mt-4 max-w-3xl text-3xl text-white md:text-4xl">Kampanie, które przez około 2 lata są źródłem zapytań dla firmy OZE.</h2>
            <p className="mt-5 max-w-3xl leading-8 text-white/75">Współpraca z Re-Energy System obejmuje około 2 lata kampanii Meta Ads, 90 837 zł budżetu reklamowego i wsparcie procesu sprzedaży. W 17 kampaniach nastawionych na zapytania pozyskano 2 331 kontaktów przy średnim koszcie 29,79 zł. Firma osiągnęła w tym okresie 6 mln zł obrotu.</p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link href="/case-studies/re-energy-meta-ads" className="inline-flex items-center gap-2 rounded-lg brand-outline px-5 py-3 text-white">Zobacz pełne case study <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/reklamy-meta-ads-dla-firm" className="inline-flex items-center gap-2 px-5 py-3 text-white/80">Jak prowadzę kampanie Meta Ads <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </section>
      )}
      {kind === "websites" && (
        <section className="mx-auto max-w-6xl px-5 py-12 md:px-8" aria-labelledby="websites-pricing">
          <div className="rounded-2xl border border-white/25 bg-white/[0.035] p-7 md:p-10">
            <p className="page-eyebrow">Oferta stron WWW dla firm</p>
            <h2 id="websites-pricing" className="mt-4 text-3xl font-semibold">Strona firmowa czy landing page — jaki zakres wybrać?</h2>
            <p className="mt-5 max-w-4xl leading-8 text-white/75">Projekt zaczynam od celu biznesowego: przedstawienie usług, zbieranie zapytań, obsługa zamówień lub promocja konkretnej oferty. Wdrożenie może obejmować architekturę treści, widok mobilny, formularz kontaktowy, testy, techniczne SEO i integracje. Przykłady działających projektów to StarCars i Motomizer.</p>
            <div className="mt-7 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-white/15 p-6"><h3 className="text-xl">Landing page — od 1 900 zł netto</h3><p className="mt-3 leading-7 text-white/70">Jedna oferta, responsywny projekt i formularz — na start konkretnej kampanii lub usługi.</p></div>
              <div className="rounded-xl border border-white/15 p-6"><h3 className="text-xl">Strona firmowa — od 3 900 zł netto</h3><p className="mt-3 leading-7 text-white/70">Podstrony usług, realizacje i kontakt. Końcowy zakres zależy od treści i wymaganych integracji.</p></div>
            </div>
            <p className="mt-5 text-sm leading-7 text-white/60">Ceny orientacyjne netto. Domena, hosting, płatne narzędzia i dalsze utrzymanie osobno.</p>
            <nav aria-label="Szczegóły tworzenia stron" className="mt-6 flex flex-wrap gap-5 text-sm">
              <Link href="/cennik" className="underline underline-offset-4">Cennik stron internetowych</Link>
              <Link href="/case-studies/starcars" className="underline underline-offset-4">Projekt StarCars</Link>
              <Link href="/case-studies/motomizer" className="underline underline-offset-4">Projekt Motomizer</Link>
              <Link href="/kontakt" className="underline underline-offset-4">Zapytaj o stronę WWW</Link>
            </nav>
          </div>
        </section>
      )}
      {kind !== "websites" && (
        <section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
          <p className="mb-5 text-xs uppercase tracking-[0.2em] text-white/60">Rozwiązania dla firm</p>
          <div className="grid gap-4 md:grid-cols-2">
            <Link href="/crm-dla-firm-handlowych" className="group rounded-xl border border-white/15 bg-white/[0.035] p-6 transition hover:border-white/40">
              <h2 className="text-xl font-semibold">CRM dla zespołu handlowego</h2>
              <p className="mt-3 leading-7 text-white/70">Leady, role, zadania i etapy sprzedaży w jednym procesie.</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm underline underline-offset-4">Zobacz ofertę <ArrowRight className="h-4 w-4" aria-hidden="true"/></span>
            </Link>
            <Link href="/automatyzacja-leadow-i-sprzedazy" className="group rounded-xl border border-white/15 bg-white/[0.035] p-6 transition hover:border-white/40">
              <h2 className="text-xl font-semibold">Automatyzacja leadów i sprzedaży</h2>
              <p className="mt-3 leading-7 text-white/70">Połącz reklamę, formularz, CRM i kontakt handlowca.</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm underline underline-offset-4">Zobacz ofertę <ArrowRight className="h-4 w-4" aria-hidden="true"/></span>
            </Link>
          </div>
        </section>
      )}
      {kind === "websites" && (
        <section className="mx-auto max-w-6xl px-5 py-12 md:px-8" aria-labelledby="website-delivery">
          <div className="rounded-2xl border border-white/15 p-7 md:p-10">
            <p className="page-eyebrow">Od briefu do działającej strony</p>
            <h2 id="website-delivery" className="mt-4 text-3xl">Co dokładnie obejmuje wdrożenie strony firmowej?</h2>
            <p className="mt-5 max-w-4xl leading-8 text-white/75">Zaczynam od określenia, kto ma trafić na stronę i jaki następny krok powinien wykonać: zadzwonić, poprosić o ofertę lub zostawić dane. Dopiero do tego dobieram układ treści, architekturę podstron i technologię. Nie każdej firmie potrzebny jest rozbudowany serwis.</p>
            <div className="mt-7 grid gap-5 md:grid-cols-3">
              <article><h3 className="text-xl">1. Projekt i treść</h3><p className="mt-3 leading-7 text-white/70">Struktura oferty, czytelne nagłówki usług, nawigacja, wersja mobilna i wyraźne przyciski kontaktu. Materiały od klienta są porządkowane pod potrzeby odbiorcy.</p></article>
              <article><h3 className="text-xl">2. Budowa i integracje</h3><p className="mt-3 leading-7 text-white/70">Formularz, przekazywanie zapytań, techniczne SEO, szybkość ładowania i pomiar działań po uzyskaniu odpowiedniej zgody. Zakres integracji ustalamy przed wyceną.</p></article>
              <article><h3 className="text-xl">3. Uruchomienie i kontrola</h3><p className="mt-3 leading-7 text-white/70">Testy na telefonie i komputerze, kontrola adresów, przekierowań, sitemap i działania formularza. Dalsze zmiany i utrzymanie rozliczamy zgodnie z umówionym zakresem.</p></article>
            </div>
            <p className="mt-6 leading-7 text-white/75">Przykłady moich projektów to <Link href="/case-studies/starcars" className="underline underline-offset-4">StarCars</Link>, <Link href="/case-studies/motomizer" className="underline underline-offset-4">Motomizer</Link> oraz <Link href="/case-studies/isto-kebab" className="underline underline-offset-4">Isto Kebab</Link>. Porównaj je z <Link href="/pakiety" className="underline underline-offset-4">pakietami</Link> i <Link href="/cennik" className="underline underline-offset-4">cennikiem usług</Link>, a następnie <Link href={contactHref} className="underline underline-offset-4">wyślij brief</Link>.</p>
          </div>
        </section>
      )}
      {kind === "apps" && (
        <section className="mx-auto max-w-6xl px-5 py-12 md:px-8" aria-labelledby="crm-delivery">
          <div className="rounded-2xl border border-white/15 p-7 md:p-10">
            <p className="page-eyebrow">Jak powstaje CRM na zamówienie</p>
            <h2 id="crm-delivery" className="mt-4 text-3xl">Przykład funkcjonalności: B-CRM i proces obsługi leadów</h2>
            <p className="mt-5 max-w-4xl leading-8 text-white/75">W B-CRM proces zaczyna się od zebrania kontaktu, który trafia do przypisanego pracownika. Handlowcy pracują na statusach, zadaniach i kalendarzu, a uprawnienia pozwalają odróżnić dostęp sprzedawcy od dostępu menedżera. To przykład wdrożonego podejścia, a nie gotowa lista funkcji dla każdej firmy.</p>
            <div className="mt-7 grid gap-5 md:grid-cols-3">
              <article><h3 className="text-xl">Proces przed ekranami</h3><p className="mt-3 leading-7 text-white/70">Mapuję źródła leadów, reguły przydzielania, etapy sprzedaży i raporty. Jeśli wystarczy gotowy CRM, nie rekomenduję budowy własnego systemu.</p></article>
              <article><h3 className="text-xl">Integracje i automatyzacja</h3><p className="mt-3 leading-7 text-white/70">W zależności od zakresu łączę formularze, Meta Lead Ads, dane z usług Google i API z bazą kontaktów. Sprawdzamy też, gdzie automatyczne przekazanie statusu zmniejsza ręczną pracę.</p></article>
              <article><h3 className="text-xl">Bezpieczeństwo i rozwój</h3><p className="mt-3 leading-7 text-white/70">Role użytkowników, kontrola widoczności danych, testy procesów, dokumentacja i wdrożenie etapami. Integracje i utrzymanie wyceniam dopiero po ustaleniu wymagań.</p></article>
            </div>
            <p className="mt-6 leading-7 text-white/75">Zobacz <Link href="/realizacje/reenergy-crm" className="underline underline-offset-4">jak B-CRM działa w Re-Energy</Link>, <Link href="/case-studies/b-crm" className="underline underline-offset-4">pełne case study B-CRM</Link> i <Link href="/crm-dla-firm-handlowych" className="underline underline-offset-4">CRM dla działu handlowego</Link>. Sprawdź <Link href="/cennik" className="underline underline-offset-4">orientacyjne ceny</Link> lub <Link href={contactHref} className="underline underline-offset-4">opisz swój proces</Link>.</p>
          </div>
        </section>
      )}
      <section className="mx-auto grid max-w-6xl gap-6 px-5 py-16 md:grid-cols-[0.8fr_1.2fr] md:px-8 md:py-24">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-white">
            Co mogę zrobić
          </p>
          <h2 className="mt-4 text-3xl">
            Konkretny zakres, jasna rozmowa, porządne wykonanie.
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {page.bullets.map((bullet) => (
            <div
              key={bullet}
              className="surface-card flex gap-3 rounded-xl border border-white/10 bg-[var(--brand-black)] p-4 text-white"
            >
              <Check className="mt-0.5 h-5 w-5 shrink-0 text-white" />
              <span>{bullet}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-white/10 bg-[var(--brand-black)] px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm uppercase tracking-[0.18em] text-white">
            Dlaczego ze mną
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              [
                MessageCircle,
                "Bezpośredni kontakt",
                "Rozmawiasz z wykonawcą, nie z handlowcem przekazującym brief dalej.",
              ],
              [
                Code2,
                "Technologia użyteczna",
                "Dobieram stack do problemu i buduję rozwiązania, które można później rozwijać.",
              ],
              [
                ShieldCheck,
                "Skrupulatność",
                "Pilnuję szczegółów, stanów błędów, responsywności, formularzy i rzeczy, które często są pomijane.",
              ],
            ].map(([Icon, title, description]) => (
              <div
                key={title as string}
                className="surface-card rounded-2xl border border-white/10 bg-[var(--brand-black)] p-6"
              >
                <Icon className="h-6 w-6 text-white" />
                <h3 className="mt-5 text-xl">{title as string}</h3>
                <p className="mt-3 leading-7 text-white/70">
                  {description as string}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 md:px-8">
        <h2 className="text-3xl tracking-tight">
          Zobacz przykłady, zanim podejmiesz decyzję.
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {examples.map((example) => (
            <Link
              key={example.slug}
              href={`/case-studies/${example.slug}`}
              className="surface-card group overflow-hidden rounded-2xl border border-white/10 bg-[var(--brand-black)] transition hover:border-[var(--brand-accent)]"
            >
              <Image
                src={`/images/projects/${example.image}`}
                alt={`Projekt ${example.name} — rzeczywisty widok strony`}
                width={1440}
                height={900}
                sizes="(min-width: 768px) 45vw, 100vw"
                className="h-auto w-full"
              />
              <p className="flex items-center justify-between p-5 text-white">
                {example.name}
                <ArrowRight className="h-4 w-4" />
              </p>
            </Link>
          ))}
        </div>
      </section>
      {kind === "apps" && <section className="mx-auto max-w-6xl px-5 py-14 md:px-8">
        <div className="rounded-2xl border border-white/25 bg-white/[0.035] p-7 md:p-10">
          <p className="text-xs uppercase tracking-widest text-white/55">CRM na zamówienie / decyzja zakupowa</p>
          <h2 className="mt-4 text-3xl font-semibold">Gotowy CRM czy własna aplikacja?</h2>
          <p className="mt-5 max-w-4xl leading-8 text-white/75">Nie każda firma potrzebuje własnego systemu. Przy standardowym procesie często lepiej zacząć od gotowego CRM. Jeżeli jednak masz wieloetapową sprzedaż, różne role, niestandardowe przydziały leadów i integracje z reklamami, projekt na zamówienie może zmniejszyć ręczną pracę. Porównuję obie opcje przed wyceną.</p>
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-white/15 p-6"><h3 className="text-xl">Pierwszy moduł CRM – od 12 000 zł netto</h3><p className="mt-3 leading-7 text-white/70">Przykładowy zakres: leady, statusy, role i zadania. Dodatkowe integracje oraz utrzymanie wyceniane osobno.</p></div>
            <div className="rounded-xl border border-white/15 p-6"><h3 className="text-xl">System wielomodułowy – od 25 000 zł netto</h3><p className="mt-3 leading-7 text-white/70">Dalsze etapy realizacji, dokumenty, raportowanie i integracje. Orientacyjne ceny początkowe, nie sztywna oferta.</p></div>
          </div>
          <div className="mt-8 flex flex-wrap gap-4"><Link href="/cennik" className="underline underline-offset-4">Cennik i zakres wdrożenia</Link><Link href="/poradniki/jaki-crm-wybrac-dla-malej-firmy" className="underline underline-offset-4">Jak wybrać CRM?</Link><Link href="/poradniki/jak-wybrac-wykonawce-crm" className="underline underline-offset-4">Jak wybrać wykonawcę?</Link><Link href="/kontakt" className="underline underline-offset-4">Wyceń mój proces</Link></div>
        </div>
      </section>}
      {kind === "marketing" && <section className="mx-auto max-w-6xl px-5 py-14 md:px-8"><div className="rounded-2xl border border-white/20 p-7 md:p-10"><h2 className="text-3xl">Google, Meta, TikTok, YouTube – jeden cel biznesowy</h2><p className="mt-5 leading-8 text-white/75">Dobieram kanał do intencji zakupowej i sposobu prezentacji produktu. Możemy zacząć od audytu za orientacyjnie 590 zł netto albo konfiguracji jednej platformy od 990 zł netto. Koszt emisji reklam jest osobny. Przed startem ustalamy prawdziwą konwersję i sposób obsługi zapytań.</p><div className="mt-6 flex flex-wrap gap-5"><Link href="/pozyskiwanie-klientow" className="underline underline-offset-4">Jak zdobyć więcej klientów?</Link><Link href="/reklamy-online" className="underline underline-offset-4">Kanały i przykładowe budżety</Link><Link href="/cennik" className="underline underline-offset-4">Cennik reklam</Link><Link href="/poradniki/reklamy-samodzielnie-czy-agencja" className="underline underline-offset-4">Samemu czy ze specjalistą?</Link></div></div></section>}
      {kind === "apps" && (
        <section className="mx-auto max-w-6xl px-5 py-12 md:px-8" aria-labelledby="crm-implementation">
          <div className="rounded-2xl border border-white/20 bg-white/[0.035] p-7 md:p-10">
            <p className="page-eyebrow">Dedykowany CRM / rzeczywiste wdrożenie</p>
            <h2 id="crm-implementation" className="mt-4 text-2xl font-semibold md:text-3xl">B-CRM — autorski system do obsługi sprzedaży i handlowców</h2>
            <p className="mt-4 max-w-3xl leading-8 text-white/75">
              B-CRM łączy leady, statusy kontaktów, przypisania do handlowców, zadania,
              kalendarz i obsługę umów. Zamiast obiecywać uniwersalny system dla każdej branży,
              pokazuję istniejące rozwiązanie i zakres, który można dopasować do procesów firmy.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/case-studies/b-crm" className="rounded-lg border border-white/30 px-5 py-3 text-sm text-white hover:border-white/60">Zobacz case study B-CRM <ArrowRight className="ml-2 inline h-4 w-4"/></Link>
              <Link href="/b-crm-case-study" className="rounded-lg border border-white/30 px-5 py-3 text-sm text-white hover:border-white/60">Opis wdrożenia CRM <ArrowRight className="ml-2 inline h-4 w-4"/></Link>
              <Link href="/crm-dla-firm-handlowych" className="rounded-lg border border-white/30 px-5 py-3 text-sm text-white hover:border-white/60">CRM dla zespołów handlowych <ArrowRight className="ml-2 inline h-4 w-4"/></Link>
            </div>
          </div>
        </section>
      )}
      {kind !== "marketing" && (
        <section className="mx-auto max-w-6xl px-5 py-16 md:px-8">
          <h2 className="text-3xl font-semibold tracking-tight">Jak wygląda współpraca i od czego zależy koszt?</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-white/15 p-6">
              <h3 className="text-xl font-semibold">Trzy etapy</h3>
              <ol className="mt-5 space-y-4 leading-7 text-white/75">
                <li>1. Rozmowa, cele i krótki brief.</li>
                <li>2. Uzgodniony zakres, koszt i priorytety.</li>
                <li>3. Wykonanie, testy i przekazanie rozwiązania.</li>
              </ol>
            </div>
            <div className="rounded-xl border border-white/15 p-6">
              <h3 className="text-xl font-semibold">Co wpływa na wycenę?</h3>
              <ul className="mt-5 list-disc space-y-2 pl-5 leading-7 text-white/75">
                {(kind === "websites" ? [
                  "Liczba unikalnych widoków, treści i wersji językowych.",
                  "Integracje z formularzami, płatnościami lub kalendarzem.",
                  "Przygotowanie zdjęć, tekstów, SEO i późniejsze utrzymanie."
                ] : [
                  "Liczba ról, ekranów i etapów procesu.",
                  "Migracja danych, integracje oraz uprawnienia.",
                  "Testy bezpieczeństwa, pilotaż i dalszy rozwój."
                ]).map(factor=><li key={factor}>{factor}</li>)}
              </ul>
            </div>
          </div>
          <Link href={kind === "websites" ? "/materialy/brief-strony" : "/materialy/brief-crm"} className="mt-7 inline-flex rounded-lg border border-white/25 px-5 py-3 text-sm text-white hover:border-white/60">
            {kind === "websites" ? "Otwórz checklistę przed wyceną strony" : "Otwórz checklistę przed wdrożeniem CRM"} <ArrowRight className="ml-2 h-4 w-4"/>
          </Link>
        </section>
      )}
      {kind !== "marketing" && (
        <section className="mx-auto max-w-6xl px-5 py-14 md:px-8">
          <h2 className="text-2xl font-semibold">Poradniki przed podjęciem decyzji</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {(kind === "websites" ? [
              ["Ile kosztuje strona internetowa?", "ile-kosztuje-strona-internetowa"],
              ["Formularz Lead Ads czy landing page?", "formularz-meta-ads-czy-landing-page"],
              ["Dlaczego Google nie indeksuje strony?", "google-strona-nie-jest-zaindeksowana"],
              ["Jak poprawić ucięte zdjęcie na telefonie?", "strona-mobile-uciete-zdjecia-object-fit"],
            ] : [
              ["CRM dedykowany czy gotowy?", "crm-na-zamowienie-czy-gotowy"],
              ["Jak połączyć Facebook Lead Ads z CRM?", "facebook-lead-ads-integracja-z-crm"],
              ["AI w CRM — co realnie automatyzować?", "ai-w-crm-automatyzacja-leadow"],
            ]).map(([label,slug])=><Link key={slug} href={`/poradniki/${slug}`} className="rounded-lg border border-white/15 p-4 text-sm text-white/80 hover:border-white/50">{label} <ArrowRight className="ml-1 inline h-4 w-4"/></Link>)}
          </div>
        </section>
      )}
      <section className="mx-auto max-w-4xl px-5 py-16 md:px-8 md:py-24">
        <p className="text-sm uppercase tracking-[0.18em] text-white">
          Najczęstsze pytania
        </p>
        <div className="mt-8 divide-y divide-white/10 rounded-2xl border border-white/10 bg-[var(--brand-black)] px-5">
          {faq.map((item) => (
            <div key={item.question} className="py-6">
              <h2 className="text-lg text-white">{item.question}</h2>
              <p className="mt-3 leading-7 text-white/70">{item.answer}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link
            href={contactHref}
            className="brand-action glass-action inline-flex items-center gap-2 rounded-md  px-6 py-3 text-black transition hover:-translate-y-0.5"
          >
            Opisz, czego potrzebujesz <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
      {kind === "marketing" && (
        <section className="mx-auto max-w-6xl px-5 py-14 md:px-8" aria-labelledby="google-ads-marketing">
          <div className="rounded-3xl border border-white/15 bg-white/[0.04] p-7 md:p-10">
            <p className="text-xs font-medium uppercase tracking-[.16em] text-white/50">Nowa usługa · Cała Polska</p>
            <h2 id="google-ads-marketing" className="mt-4 text-2xl font-semibold md:text-3xl">
              Google Ads i reklamy w wyszukiwarce
            </h2>
            <p className="mt-4 max-w-3xl leading-7 text-white/65">
              Kampanie na frazy z intencją zakupową, audyt istniejących reklam, optymalizacja słów,
              wykluczeń i konwersji. Oferta obejmuje także Rzeszów, Lublin, Warszawę
              oraz pozostałe miasta wojewódzkie — współpraca może odbywać się zdalnie.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/google-ads-dla-firm" className="inline-flex min-h-12 items-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-black">
                Zobacz ofertę Google Ads
              </Link>
              <Link href="/narzedzia/kalkulator-budzetu-google-ads" className="inline-flex min-h-12 items-center rounded-full border border-white/25 px-6 py-3 text-sm text-white">
                Darmowy kalkulator budżetu
              </Link>
            </div>
          </div>
        </section>
      )}
      {kind !== "marketing" && <section className="mx-auto max-w-6xl px-5 py-14 md:px-8" aria-labelledby="service-fit-heading">
        <h2 id="service-fit-heading" className="text-2xl font-semibold">{kind === "websites" ? "Jak dobrać stronę do sposobu pozyskiwania klientów?" : "Jak wygląda wdrożenie CRM w działającej firmie?"}</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {(kind === "websites" ? [
            {title:"StarCars: katalog i kalkulator importu",body:"Strona łączy ofertę importera z wyszukiwaniem samochodów i kalkulacją kosztów. To przykład projektu, w którym odwiedzający może samodzielnie przejść od znalezienia auta do zapytania o wycenę.",href:"/case-studies/starcars",label:"Zobacz projekt StarCars"},
            {title:"Isto Kebab: strona z procesem zamawiania",body:"Menu i ścieżka zamówienia odpowiadają na inną potrzebę niż zwykła strona wizytówkowa. Przed wyceną ustalamy, czy klient ma dzwonić, wysyłać formularz, rezerwować termin czy składać zamówienie.",href:"/case-studies/isto-kebab",label:"Zobacz projekt Isto Kebab"},
            {title:"Jedna oferta i jedna konwersja",body:"Jeżeli ruch pochodzi z reklamy konkretnej usługi, rozbudowane menu nie zawsze pomaga. Landing page powinien zawierać zakres, dowody wykonania, odpowiedzi na obiekcje i wyraźny kontakt.",href:"/oferta/landing-page",label:"Projektowanie landing page"},
            {title:"Strona połączona z reklamami i CRM",body:"Ustalamy, jakie dane mają trafić z formularza do procesu sprzedażowego, kto odbiera zgłoszenie i jak mierzyć rzeczywiste zapytania, a nie tylko wizyty.",href:"/crm-i-aplikacje-webowe",label:"CRM i integracje"}
          ] : [
            {title:"B-CRM: rzeczywisty proces sprzedaży",body:"B-CRM porządkuje leady, przypisania, komentarze, terminy oraz role zespołu. Integracje z Meta Lead Ads i Google Drive ograniczają ręczne przekazywanie informacji.",href:"/case-studies/b-crm",label:"Zobacz case study B-CRM"},
            {title:"CRM dla zespołu handlowego",body:"W pierwszej kolejności ustalamy etapy sprzedaży, odpowiedzialność za kontakt i zakres widoczności danych. Dopiero później wybieramy dodatkowe moduły oraz automatyzacje.",href:"/crm-dla-firm-handlowych",label:"CRM dla firm handlowych"},
            {title:"Automatyzacja obsługi leadów",body:"Formularz lub reklama może tworzyć kontakt, przypisywać opiekuna i uruchamiać przypomnienie. Przed uruchomieniem sprawdzamy duplikaty, nieudane operacje oraz możliwość ponowienia.",href:"/automatyzacja-leadow-i-sprzedazy",label:"Automatyzacja leadów i sprzedaży"},
            {title:"AI w obsłudze klienta",body:"Jeżeli firma ma aktualną bazę wiedzy, chatbot może zbierać zgłoszenia i przekazywać trudniejsze sprawy pracownikowi. Weryfikacja odpowiedzi i uprawnienia pozostają częścią wdrożenia.",href:"/oferta/chatbot-ai-dla-firm",label:"Chatbot AI dla firm"}
          ]).map(item=><article key={item.href} className="rounded-xl border border-white/15 p-6"><h3 className="text-xl font-semibold">{item.title}</h3><p className="mt-3 leading-7 text-white/70">{item.body}</p><Link href={item.href} className="mt-5 inline-flex items-center gap-2 underline underline-offset-4">{item.label}<ArrowRight size={15}/></Link></article>)}
        </div>
      </section>}
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-6 md:px-8">
        <div className="rounded-xl border border-white/15 bg-white/[0.025] p-6">
          <p className="text-xs uppercase tracking-[.16em] text-white/55">Dodatkowe materiały</p>
          <h2 className="mt-3 text-xl font-semibold">Poradniki są osobno od oferty</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/65">Jeśli chcesz rozwiązać problem samodzielnie, zobacz instrukcje. Jeśli szukasz wykonawcy, skorzystaj z formularza.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/poradniki" className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-4 py-3 text-sm text-white">Przejdź do poradników <ArrowRight size={15}/></Link>
            <Link href={contactHref} className="brand-action inline-flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-black">Zapytaj o wycenę <ArrowRight size={15}/></Link>
          </div>
        </div>
      </section>
    </main>
  );
}
