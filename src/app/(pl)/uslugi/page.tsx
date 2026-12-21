import type { Metadata } from "next";
import Link from "next/link";
import { serviceCities } from "@/lib/service-cities";
import { commercialServiceDetails, commercialServiceSlugs } from "@/content/commercial-services";

export const metadata: Metadata = {
  title: "Usługi IT i marketing dla firm w Polsce | Kacper Bernecki",
  description: "Porównaj zakres i ceny strony firmowej, CRM, aplikacji, automatyzacji i reklam. Zobacz projekty Kacpra Berneckiego i wybierz pierwszy etap prac.",
  alternates: { canonical: "https://bernecki.dev/uslugi", languages: { "pl-PL":"https://bernecki.dev/uslugi", en:"https://bernecki.dev/en/services" } },
};

const offers = [
  ["Software house i oprogramowanie na zamówienie", "/software-house"],
  ["Cyfrowi pracownicy", "/cyfrowi-pracownicy"],
  ["Znajdź wykonawcę strony lub CRM", "/wykonawca-stron-i-crm"],
  ["Współpraca dla agencji i software house’ów", "/dla-agencji"],
  ["Strony internetowe", "/tworzenie-stron-internetowych"],
  ["CRM i aplikacje webowe", "/crm-i-aplikacje-webowe"],
  ["CRM dla zespołu handlowego", "/crm-dla-firm-handlowych"],
  ["Automatyzacja obsługi leadów i sprzedaży", "/automatyzacja-leadow-i-sprzedazy"],
  ["Prowadzenie social media", "/prowadzenie-social-media"],
  ["Marketing i reklamy", "/marketing-i-reklamy"],
  ["Pozyskiwanie klientów", "/pozyskiwanie-klientow"],
  ["Automatyzacja procesów biznesowych", "/automatyzacja-procesow-biznesowych"],
  ["Google Ads", "/google-ads-dla-firm"],
  ["AI i automatyzacje", "/wdrozenia-ai-dla-firm"],
  ["Rozwój biznesu", "/rozwoj-biznesu"],
  ["Partner w rozwoju biznesu", "/partner-w-rozwoju-biznesu"],
] as const;

const servicesSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      mainEntity: { "@id": "https://bernecki.dev/uslugi#services" },
      "@id": "https://bernecki.dev/uslugi#webpage",
      url: "https://bernecki.dev/uslugi",
      name: "Usługi IT, CRM, strony internetowe i marketing dla firm",
      inLanguage: "pl-PL",
      isPartOf: { "@id": "https://bernecki.dev/#website" },
      about: { "@id": "https://bernecki.dev/#person" },
    },
    {
      "@type": "ItemList",
      "@id": "https://bernecki.dev/uslugi#services",
      name: "Usługi Kacpra Berneckiego dla firm w Polsce",
      itemListElement: [...offers, ...commercialServiceSlugs.map(slug => [commercialServiceDetails[slug].title, "/oferta/" + slug])].map(([name, href], index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        url: "https://bernecki.dev" + href,
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Start", item: "https://bernecki.dev/" },
        { "@type": "ListItem", position: 2, name: "Usługi", item: "https://bernecki.dev/uslugi" },
      ],
    },
  ],
};

export default function ServicesIndex() {
  return (
    <main className="site-page relative z-10 min-h-screen bg-[var(--brand-black)] px-5 pb-24 pt-28 text-white md:px-8 md:pt-36">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(servicesSchema).replace(/</g, "\\u003c") }} />
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-semibold uppercase tracking-[.16em] text-white/60">Obsługa zdalna firm w całej Polsce</p>
        <h1 className="mt-6 max-w-4xl text-4xl font-semibold tracking-tight md:text-6xl">Usługi IT i marketing dla firm w Polsce</h1>
        <p className="mt-7 max-w-3xl text-lg leading-8 text-white/70">Projektuję strony, buduję aplikacje i łączę obsługę klientów z reklamami. Pracujesz bezpośrednio ze mną, po polsku lub angielsku. Możemy zacząć od jednego problemu w Twojej firmie.</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
          <Link href="/kontakt#zapytanie" className="rounded-full bg-white px-6 py-3 font-semibold text-black">Zapytaj o wycenę</Link>
          <Link href="#specializacje-heading" className="py-3 underline underline-offset-4">Porównaj usługi</Link>
        </div>
        <h2 className="mt-14 text-2xl font-semibold">Zakres usług</h2>
        <div className="mt-6 flex flex-wrap gap-3">
          {offers.map(([name, href]) => <Link key={href} className="rounded-full border border-white/25 px-5 py-3 hover:bg-white/10" href={href}>{name}</Link>)}
        </div>
        <section className="mt-14 border-t border-white/10 pt-10" aria-labelledby="problem-heading">
          <h2 id="problem-heading" className="text-2xl font-semibold">Jaki problem chcesz rozwiązać w firmie?</h2>
          <p className="mt-3 max-w-3xl leading-7 text-white/65">Wybierz zakres prac według tego, co chcesz usprawnić. Nie musisz zamawiać kompletnego systemu ani wdrażać AI, jeśli wystarczy prostsza integracja.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <article className="rounded-2xl border border-white/15 bg-white/[0.04] p-6">
              <h3 className="text-lg font-semibold">Klienci pytają o cenę, a oferty powstają ręcznie</h3>
              <p className="mt-3 leading-7 text-white/70">Kalkulator na stronie zbiera parametry wyceny; wewnętrzny program do ofertowania porządkuje ceny, rabaty i dokumenty PDF. Dla instalacji, okien, mebli lub usług zaczynamy od prawdziwego cennika.</p>
              <div className="mt-5 space-y-3"><Link className="block underline underline-offset-4" href="/oferta/kalkulator-wyceny-na-strone">Kalkulator i konfigurator produktu</Link><Link className="block underline underline-offset-4" href="/oferta/program-do-ofertowania">Program do ofertowania</Link></div>
            </article>
            <article className="rounded-2xl border border-white/15 bg-white/[0.04] p-6">
              <h3 className="text-lg font-semibold">Arkusze, leady i zadania nie są uporządkowane</h3>
              <p className="mt-3 leading-7 text-white/70">Panel może obsługiwać zlecenia, zadania i role pracowników. CRM dopasowujemy do procesu: np. kontaktów w nieruchomościach, terminów w autodetailingu lub ofert w firmie instalacyjnej.</p>
              <div className="mt-5 space-y-3"><Link className="block underline underline-offset-4" href="/oferta/aplikacja-zamiast-excela">Aplikacja zamiast Excela</Link><Link className="block underline underline-offset-4" href="/oferta/wdrozenie-crm">Wdrożenie CRM</Link></div>
            </article>
            <article className="rounded-2xl border border-white/15 bg-white/[0.04] p-6">
              <h3 className="text-lg font-semibold">Aplikacja już istnieje, ale nie jest gotowa</h3>
              <p className="mt-3 leading-7 text-white/70">Przejmuję do analizy repozytorium lub prototyp z narzędzia AI. Sprawdzamy błędy, integracje i brakujące funkcje. Agencja może zamówić tylko konkretny moduł lub etap prac.</p>
              <div className="mt-5 space-y-3"><Link className="block underline underline-offset-4" href="/oferta/dokonczenie-aplikacji">Dokończenie aplikacji</Link><Link className="block underline underline-offset-4" href="/dla-agencji">Podwykonawstwo dla agencji</Link></div>
            </article>
            <article className="rounded-2xl border border-white/15 bg-white/[0.04] p-6">
              <h3 className="text-lg font-semibold">Systemy i skrzynki nie wymieniają danych</h3>
              <p className="mt-3 leading-7 text-white/70">Najpierw sprawdzamy API CRM, sklepu, hurtowni, poczty i komunikatorów. Dobieramy przepływy, logi błędów i odpowiedzialność za dane. AI jest opcją, nie obowiązkowym dodatkiem.</p>
              <div className="mt-5 space-y-3"><Link className="block underline underline-offset-4" href="/oferta/integracje-api">Integracje API i sklepów</Link><Link className="block underline underline-offset-4" href="/integracja-wiadomosci-dla-firm">Wspólna skrzynka wiadomości</Link><Link className="block underline underline-offset-4" href="/automatyzacja-procesow-biznesowych">Automatyzacja dokumentów i procesów</Link></div>
            </article>
            <article className="rounded-2xl border border-white/15 bg-white/[0.04] p-6">
              <h3 className="text-lg font-semibold">Reklamy działają, ale nie wiesz, skąd są zapytania</h3>
              <p className="mt-3 leading-7 text-white/70">Sprawdzamy pomiar GA4, GTM, konwersje Google Ads i Meta, a potem źródła ruchu oraz faktycznie zapisane leady. Przy SEO i widoczności w AI zaczynamy od dostępności stron i wiarygodnych treści.</p>
              <div className="mt-5 space-y-3"><Link className="block underline underline-offset-4" href="/oferta/konfiguracja-pomiaru-konwersji">Konfiguracja pomiaru konwersji</Link><Link className="block underline underline-offset-4" href="/oferta/audyt-google-ads">Audyt Google Ads</Link><Link className="block underline underline-offset-4" href="/oferta/audyt-seo">Audyt SEO</Link><Link className="block underline underline-offset-4" href="/oferta/widocznosc-w-ai">Widoczność w AI</Link></div>
            </article>
            <article className="rounded-2xl border border-white/15 bg-white/[0.04] p-6">
              <h3 className="text-lg font-semibold">Potrzebujesz strony, rezerwacji lub obsługi klientów</h3>
              <p className="mt-3 leading-7 text-white/70">Strona dla psychologa, fotografa, biura rachunkowego czy dewelopera może mieć inne cele i wymagania. W zależności od procesu dobieramy formularze, portfolio, rezerwacje lub asystenta odpowiadającego na zatwierdzone pytania.</p>
              <div className="mt-5 space-y-3"><Link className="block underline underline-offset-4" href="/tworzenie-stron-internetowych">Tworzenie stron firmowych</Link><Link className="block underline underline-offset-4" href="/oferta/landing-page">Landing page</Link><Link className="block underline underline-offset-4" href="/automatyzacja-rezerwacji-i-wizyt">System rezerwacji</Link><Link className="block underline underline-offset-4" href="/oferta/chatbot-ai-dla-firm">Chatbot dla firmy</Link><Link className="block underline underline-offset-4" href="/cennik">Cennik i zakres</Link></div>
            </article>
          </div>
        </section>

        <section className="mt-16 border-t border-white/10 pt-12" aria-labelledby="specializacje-heading">
          <p className="text-xs font-semibold uppercase tracking-[.16em] text-white/50">Szczegółowe specjalizacje · Cała Polska</p>
          <h2 id="specializacje-heading" className="scroll-mt-32 mt-4 text-3xl font-semibold">Znajdź konkretną usługę – od SEO i reklam po SaaS i AI</h2>
          <p className="mt-4 max-w-4xl leading-8 text-white/70">Nie musisz szukać osobnego wykonawcy do strony, CRM, aplikacji, chatbota czy integracji. Wybierz problem, który chcesz rozwiązać. Każda oferta wyjaśnia, dla kogo jest, co obejmuje i czego trzeba do wyceny. Opisy dotyczą ogólnopolskiej współpracy, nie fikcyjnych lokalnych oddziałów.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {commercialServiceSlugs.map(slug => {
              const service = commercialServiceDetails[slug];
              return <Link href={"/oferta/" + slug} key={slug} className="group rounded-2xl border border-white/15 bg-white/[.035] p-6 transition hover:border-white/50">
                <span className="text-xs uppercase tracking-[.14em] text-white/65">{service.category}</span>
                <h3 className="mt-3 text-lg font-semibold group-hover:underline">{service.title}</h3>
                <p className="mt-3 text-sm leading-7 text-white/65">{service.problem}</p>
                <span className="mt-5 inline-block text-sm font-medium text-white/90">Zakres i wycena</span>
              </Link>;
            })}
          </div>
        </section>

        <section className="mt-16 border-t border-white/10 pt-12" aria-labelledby="example-prices">
          <h2 id="example-prices" className="text-2xl font-semibold">Ile kosztuje pierwszy etap?</h2>
          <p className="mt-3 max-w-3xl leading-7 text-white/70">Poniżej podaję ceny początkowe netto. Przed wyceną ustalimy, co musi działać po wdrożeniu i jak to sprawdzimy.</p>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {[
              ["Strona firmowa", "od 3 900 zł", "Oferta, przykłady prac i formularz. Wybieramy usługi, które wymagają osobnych stron, i sprawdzamy, czy zapytania do Ciebie trafiają.", "/tworzenie-stron-internetowych"],
              ["Pierwszy moduł CRM", "od 12 000 zł", "Zapytanie, opiekun sprawy, termin i widok dla zespołu. Migrację danych, kolejne role i dodatkowe integracje wyceniamy osobno.", "/crm-i-aplikacje-webowe"],
              ["Jeden proces", "od 1 500 zł", "Przekazanie nowego zapytania do osoby odpowiedzialnej. Przed uruchomieniem sprawdzamy przykładowe zgłoszenia i wyjątki.", "/automatyzacja-procesow-biznesowych"],
            ].map(([label, price, scope, path]) => <article key={path} className="rounded-2xl border border-white/15 p-6">
              <h3 className="text-xl"><Link className="underline underline-offset-4" href={path}>{label}</Link></h3>
              <p className="mt-5 text-2xl font-semibold">{price}</p>
              <p className="mt-3 leading-7 text-white/70">{scope}</p>
            </article>)}
          </div>
          <div className="mt-5 flex flex-wrap gap-6"><Link href="/cennik" className="underline underline-offset-4">Pełny cennik</Link><Link href="/pakiety" className="underline underline-offset-4">Porównaj pakiety</Link></div>
        </section>
        <section className="mt-16 border-t border-white/10 pt-12" aria-labelledby="cases-heading">
          <h2 id="cases-heading" className="text-2xl font-semibold">Zobacz, jak wyglądają rzeczywiste wdrożenia</h2>
          <p className="mt-3 max-w-3xl leading-7 text-white/65">Przykłady działających produktów i kampanii pomagają ocenić doświadczenie lepiej niż sama lista oferowanych technologii.</p>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <h3 className="text-xl font-semibold">B-CRM</h3>
              <p className="mt-3 leading-7 text-white/65">System obsługi leadów, zadań, kalendarza i procesów sprzedaży, zaprojektowany dla zespołu handlowego.</p>
              <Link href="/case-studies/b-crm" className="mt-5 inline-block underline underline-offset-4">Poznaj B-CRM</Link>
            </article>
            <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <h3 className="text-xl font-semibold">Re-Energy System — reklamy</h3>
              <p className="mt-3 leading-7 text-white/65">17 kampanii Meta Ads dla firmy z branży OZE. Zobacz, jak liczę koszt zgłoszenia i co dzieje się z nim po wysłaniu formularza.</p>
              <Link href="/case-studies/re-energy-meta-ads" className="mt-5 inline-block underline underline-offset-4">Zobacz case study</Link>
            </article>
            <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <h3 className="text-xl font-semibold">Strony i produkty cyfrowe</h3>
              <p className="mt-3 leading-7 text-white/65">Przykłady stron internetowych i aplikacji: od prezentacji oferty przez formularze po narzędzia użytkowe.</p>
              <Link href="/case-studies" className="mt-5 inline-block underline underline-offset-4">Przegląd realizacji</Link>
            </article>
          </div>
        </section>
        <section className="mt-16 border-t border-white/10 pt-12" aria-labelledby="before-project-heading">
          <h2 id="before-project-heading" className="text-2xl font-semibold">Sprawdź zakres prac przed zamówieniem wdrożenia</h2>
          <p className="mt-3 max-w-3xl leading-7 text-white/65">Strony firmowe, aplikacje CRM i automatyzacje różnią się zakresem. Zobacz szczegóły dwóch najczęstszych wdrożeń i przygotuj wymagania. Materiały są dostępne bez zakładania konta.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <h3 className="text-lg font-semibold"><Link href="/tworzenie-stron-internetowych" className="underline underline-offset-4">Strona internetowa dla firmy</Link></h3>
              <p className="mt-3 leading-7 text-white/65">Od ustalenia odbiorców i oferty po układ strony, treści, kontakt i uruchomienie. Zobacz także realizację <Link href="/case-studies/isto-kebab" className="text-white underline underline-offset-4">Isto Kebab</Link>.</p>
              <Link href="/materialy/brief-strony" className="mt-5 inline-block font-medium underline underline-offset-4">Bezpłatny brief strony</Link>
            </article>
            <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <h3 className="text-lg font-semibold"><Link href="/crm-dla-firm-handlowych" className="underline underline-offset-4">CRM i obsługa zespołu sprzedaży</Link></h3>
              <p className="mt-3 leading-7 text-white/65">Leady, role, zadania, terminy i raportowanie. Możesz zacząć od <Link href="/automatyzacja-leadow-i-sprzedazy" className="text-white underline underline-offset-4">integracji formularzy, reklam i CRM</Link> bez wymiany całego systemu.</p>
              <Link href="/materialy/brief-crm" className="mt-5 inline-block font-medium underline underline-offset-4">Bezpłatny brief CRM</Link>
            </article>
          </div>
        </section>
        <section className="mt-16 border-t border-white/10 pt-12" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="text-2xl font-semibold">Jak wygląda współpraca na odległość?</h2>
          <div className="mt-7 grid gap-5 md:grid-cols-2">
            <div><h3 className="text-lg font-semibold">Czy firma musi być z mojego miasta?</h3><p className="mt-2 leading-7 text-white/65">Nie. Ustalenia, projektowanie, wdrożenie i odbiór mogą odbywać się zdalnie. Wymagania i sposób kontaktu uzgadniamy przed rozpoczęciem prac.</p></div>
            <div><h3 className="text-lg font-semibold">Czy można połączyć kilka usług?</h3><p className="mt-2 leading-7 text-white/65">Tak. Strona internetowa może zbierać leady, CRM porządkować ich obsługę, a kampanie reklamowe generować zapytania. Zakres ustalamy pod proces firmy.</p></div>
            <div><h3 className="text-lg font-semibold">Czy wdrażasz gotowy CRM?</h3><p className="mt-2 leading-7 text-white/65">Możliwy jest rozwój indywidualnego rozwiązania, integracja istniejących narzędzi lub przebudowa procesu. Wybór zależy od potrzeb i budżetu.</p></div>
            <div><h3 className="text-lg font-semibold">Jak ustalana jest cena?</h3><p className="mt-2 leading-7 text-white/65">Po poznaniu celu, zakresu funkcji, liczby użytkowników i potrzebnych integracji. Nie podaję jednej ceny dla wszystkich projektów.</p></div>
          </div>
        </section>
        <section className="mt-14 rounded-3xl border border-white/15 bg-white/[0.04] p-7 md:p-9" aria-labelledby="google-ads-heading">
          <h2 id="google-ads-heading" className="text-2xl font-semibold">Google Ads, reklamy w Google i audyt kampanii</h2>
          <p className="mt-4 max-w-3xl leading-7 text-white/65">
            Pomagam uporządkować wyszukiwane frazy, wykluczenia, pomiar konwersji oraz połączenie kampanii
            z formularzami i CRM. Kampanie dla firm z całej Polski — w tym Rzeszowa, Lublina i Warszawy.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/google-ads-dla-firm" className="rounded-full bg-white px-6 py-3 font-semibold text-black">
              Oferta Google Ads
            </Link>
            <Link href="/narzedzia/kalkulator-budzetu-google-ads" className="rounded-full border border-white/25 px-6 py-3 text-white">
              Darmowy kalkulator budżetu reklam
            </Link>
          </div>
        </section>

        <h2 className="mt-14 text-2xl font-semibold">Zdalna współpraca w Polsce</h2>
        <p className="mt-3 text-white/65">Wybierz miasto i sprawdź zakres współpracy, etapy realizacji oraz dostępne usługi.</p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {serviceCities.map(city => <Link key={city.slug} href={`/uslugi/${city.slug}`} className="rounded-xl border border-white/10 bg-white/[0.04] px-5 py-5 font-medium hover:border-white/35 hover:bg-white/[0.08]">{city.name}</Link>)}
        </div>
        <Link href="/kontakt" className="mt-14 inline-block rounded-full bg-white px-7 py-4 font-semibold text-black">Omów projekt i wycenę</Link>
      </div>
    </main>
  );
}
