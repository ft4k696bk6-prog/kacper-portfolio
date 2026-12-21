import Link from "next/link";
import { buyerGuide, buyerGuides, examples, guidePath } from "@/content/buyer-guides";
import type { ServiceKey } from "@/content/service-routes";
import type { Specialty } from "@/content/specialist-routes";

type GuideProps = { slug: string; en: boolean };

export function GuideDecision({ slug, en }: GuideProps) {
  const guide = buyerGuide(slug);
  if (!guide) return null;
  const { example, tip } = guide;
  const label = examples[example][en ? 1 : 0];
  return <aside className="mt-7 border-l-2 border-current pl-5" data-guide-example="">
    <h2 className="text-xl">{en ? "A practical check" : "Jak to sprawdzić w swojej firmie?"}</h2>
    <p className="mt-3 leading-7 text-white/85">{tip[en ? 1 : 0]}</p>
    <div className="mt-3 flex flex-wrap gap-x-6 text-sm">
      <Link className="py-3 underline underline-offset-4" href={(en ? "/en" : "") + "/case-studies/" + example}>{label}</Link>
      <Link className="py-3 underline underline-offset-4" href={en ? "/en/pricing" : "/cennik"}>{en ? "Service prices" : "Cennik usług"}</Link>
    </div>
  </aside>;
}

export function GuideContactLink({ en, service }: { en: boolean; service: string }) {
  // Both language versions of the enquiry form use these fixed service IDs.
  const key = /crm/.test(service) ? "CRM i aplikacja"
    : /automat/.test(service) ? "AI i automatyzacja"
    : /stron|websites/.test(service) ? "Strona internetowa lub sklep" : "Pozyskiwanie klientów";
  return <Link href={(en ? "/en/contact?service=" : "/kontakt?usluga=") + encodeURIComponent(key) + "#zapytanie"}
    className="rounded-lg brand-action px-5 py-3 text-black">{en ? "Request a quote" : "Poproś o wycenę"}</Link>;
}

export function BuyerGuideLinks({ en, topic }: { en: boolean; topic?: ServiceKey | Specialty }) {
  const index = en ? 1 : 0;
  const guides = topic ? buyerGuides.filter(g => g.related.includes(topic)) : buyerGuides;
  if (!guides.length) return null;
  if (topic) return <nav className="svc-related" aria-label={en ? "Buying guides" : "Poradniki przed zakupem"} data-buying-guides="">
    <h2>{en ? "Before you decide" : "Zanim podejmiesz decyzję"}</h2>
    <div className="svc-grid">{guides.map(g => <Link key={g.slug} href={guidePath(g.slug, en)}>{g.title[index]}</Link>)}</div>
  </nav>;
  const selections = ["jaki-crm-wybrac-dla-malej-firmy", "automatyzacja-procesow-w-firmie-od-czego-zaczac",
    "landing-page-czy-strona-firmowa-do-reklam", "ile-kosztuje-pozyskanie-klienta-z-reklamy"];
  return <nav className="mt-12" aria-labelledby="buying-guides" data-buying-guides="">
    <h2 id="buying-guides" className="text-2xl md:text-3xl">{en ? "Decisions before you invest" : "Przed wyborem rozwiązania"}</h2>
    <div className="mt-5 grid gap-3 md:grid-cols-2">{selections.map(slug => {
      const guide = buyerGuide(slug)!;
      return <Link className="surface-card block rounded-xl border border-white/15 p-5 hover:border-white/50" key={slug} href={guidePath(slug, en)}>
        <h3 className="text-xl leading-snug">{guide.title[index]}</h3>
        <p className="mt-3 leading-7 text-white/75">{guide.summary[index]}</p>
      </Link>;
    })}</div>
    <details className="mt-4 rounded-xl border border-white/15 px-5">
      <summary className="cursor-pointer py-4">{en ? "More guides by business need" : "Więcej poradników dla firm"}</summary>
      <div className="grid gap-x-7 gap-y-1 pb-5 md:grid-cols-2">{guides.filter(g => !selections.includes(g.slug)).map(g =>
        <Link className="py-3 underline underline-offset-4" key={g.slug} href={guidePath(g.slug, en)}>{g.title[index]}</Link>)}</div>
    </details>
  </nav>;
}
