import Link from "next/link";
import { WebsiteBudget } from "./WebsiteBudget";
import { practicalTool } from "@/content/guide-tools";
import { guideEnquiryPath } from "@/content/guide-services";
import { buyerGuide, buyerGuides, examples, guidePath } from "@/content/buyer-guides";
import { isServiceKey, servicePath, serviceRoutes, type ServiceKey } from "@/content/service-routes";
import { commercialServiceDetails } from "@/content/commercial-services";
import { specialistPath, specialistRoutes, socialPl, type Specialty } from "@/content/specialist-routes";

type GuideProps = { slug: string; en: boolean };

export function GuideDecision({ slug, en }: GuideProps) {
  const guide = buyerGuide(slug);
  const tool = practicalTool(slug, en);
  const action = tool && <Link data-guide-tool="" className="inline-flex items-center gap-2 py-3 font-medium text-[var(--brand-accent)] underline underline-offset-4" href={tool.href}>{tool.label}</Link>;
  if (!guide) return action && <p className="mt-4">{action}</p>;
  const { example, tip } = guide;
  const label = examples[example][en ? 1 : 0];
  const budget = slug === "ile-kosztuje-strona-internetowa";
  return <>
    {budget && <WebsiteBudget en={en} tip={tip[en ? 1 : 0]} />}
    <aside className="mt-7 border-l-2 border-current pl-5" data-guide-example="">
      <h2 className="text-xl">{budget ? (en ? "Prepare your brief" : "Przygotuj się do wyceny") : en ? "A practical check" : "Jak to sprawdzić w swojej firmie?"}</h2>
      {!budget && <p className="mt-3 leading-7 text-white/85">{tip[en ? 1 : 0]}</p>}
      <div className="mt-3 flex flex-wrap gap-x-6 text-sm">
        {action}
        <Link className="py-3 underline underline-offset-4" href={(en ? "/en" : "") + "/case-studies/" + example}>{label}</Link>
        <Link className="py-3 underline underline-offset-4" href={en ? "/en/pricing" : "/cennik"}>{en ? "Service prices" : "Cennik usług"}</Link>
      </div>
    </aside>
  </>;
}

const specialistNames: Record<Specialty, string> = {
  agencies: "Współpraca z agencjami", provider: "Wykonawca stron i CRM",
  sales: "CRM dla zespołów sprzedaży", google: "Prowadzenie Google Ads",
  advisor: "Partner w rozwoju firmy", social: socialPl,
};

export function GuideActions({ en, slug, service, serviceLabel }: GuideProps & { service: string; serviceLabel: string }) {
  // Link a buying decision to its specific service. Other articles use their editorial category.
  const guide = buyerGuide(slug);
  const key = guide?.useArticleService ? undefined : guide?.related[0];
  const specific = key && isServiceKey(key);
  const scope = !key ? service : specific ? servicePath(key, en) : specialistPath(key, en);
  const name = !key ? serviceLabel : specific
    ? (en ? serviceRoutes[key][1] : commercialServiceDetails[key].title)
    : (en ? specialistRoutes[key][2] : specialistNames[key]);
  const quote = specific || key === "social" || (en && key)
    ? (en ? "/en/contact?service=" : "/kontakt?usluga=") + encodeURIComponent(name) + "#zapytanie"
    : guideEnquiryPath(key === "agencies" || key === "provider" ? service : scope, en);
  return <div data-guide-actions="" className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
    <Link href={quote} className="rounded-lg brand-action px-5 py-3 text-black">{en ? "Request a quote" : "Poproś o wycenę"}</Link>
    <Link href={scope} className="py-3 text-white underline underline-offset-4">{name}</Link>
    <Link href={en ? "/en/pricing" : "/cennik"} className="py-3 text-white underline underline-offset-4">{en ? "View indicative prices" : "Zobacz ceny orientacyjne"}</Link>
  </div>;
}

export function BuyerGuideLinks({ en, topic }: { en: boolean; topic?: ServiceKey | Specialty }) {
  const index = en ? 1 : 0;
  const guides = topic ? buyerGuides.filter(g => g.related.includes(topic)) : buyerGuides;
  if (!guides.length) return null;
  const card = (item: typeof guides[number]) =>
    <Link key={item.slug} href={guidePath(item.slug, en)}>{item.title[index]}</Link>;
  if (topic) return <nav className="svc-related" aria-label={en ? "Buying guides" : "Poradniki przed zakupem"} data-buying-guides="">
    <h2>{en ? "Before you decide" : "Zanim podejmiesz decyzję"}</h2>
    <div className="svc-grid">{guides.slice(0, 3).map(card)}</div>
    {guides.length > 3 && <details className="mt-3">
      <summary className="cursor-pointer py-3">{en ? "More guides on this topic" : "Więcej poradników na ten temat"} ({guides.length - 3})</summary>
      <div className="svc-grid">{guides.slice(3).map(card)}</div>
    </details>}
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
