import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BriefPrintStyles } from "@/components/BriefPrintStyles";
import { PrintChecklistButton } from "@/components/PrintChecklistButton";
import { briefPaths, type BriefKey } from "@/content/specialist-routes";
import { pair } from "@/content/service-routes";

const briefs = {
  crm: {
    title: "CRM implementation brief",
    description: "Use this free CRM checklist to agree on sales stages, roles, data migration, integrations and security before requesting an estimate. Print or save as PDF.",
    offer: "/en/services/sales-crm",
    label: "CRM for sales teams",
    contact: "CRM i aplikacja",
    guide: "/en/guides/jaki-crm-wybrac-dla-malej-firmy",
    guideLabel: "Compare CRM options for a small business",
    note: "The number of roles, migration, access rules and integrations affect cost. Test a single workflow with a small group before introducing it to the whole team.",
    sections: [
      ["Sales process", "Where do leads come from, including forms, ads, calls, referrals and email?", "What steps take a customer from enquiry to signed agreement?", "Who handles the first call and follow-up?"],
      ["Roles and permissions", "Will sales, management, administration and delivery use the system?", "Which records should each person see and edit?", "Do you need teams, territories, approvals or a reporting hierarchy?"],
      ["Data and integrations", "Where do you currently store contacts and conversation history?", "Will you need an Excel import or duplicate checks?", "Which email, calendar, accounting, form or ERP services must connect?"],
      ["Views and automation", "What must a customer record show?", "Which reminders, notifications and reports are essential?", "Does the CRM need to support quoting, contracts or delivery?"],
      ["Security and release", "Who controls and processes the data, and for how long?", "What access, backups and change history do you require?", "Which tasks must work at launch and what can wait?"]
    ]
  },
  website: {
    title: "Website project brief",
    description: "Prepare a website estimate with a free checklist for content, design, integrations, ownership, budget and timing. Print or save as PDF without registering.",
    offer: "/en/services/websites",
    label: "Website development",
    contact: "Strona internetowa lub sklep",
    guide: "/en/tools/website-cost-calculator",
    guideLabel: "Estimate the cost of a website",
    note: "Collect the essentials first. Separate development from copy, photography, hosting, subscriptions and ongoing support so that you can compare proposals.",
    sections: [
      ["Audience and goal", "What should a customer do on the site?", "Who is the main audience and which problem do you solve?", "Which service or product matters most at launch?"],
      ["Content and structure", "Which offers and project examples can you show?", "Do you have texts, branding and images cleared for publication?", "Which pages and languages do you actually need?"],
      ["Features and connections", "Which forms, phone links, maps, booking or payment options are essential?", "Should the site connect to a CRM, advertising account or inbox?", "Who receives enquiries and follows up?"],
      ["Ownership and maintenance", "Who owns the domain and hosting accounts?", "Who will update content, manage backups and maintain security?", "Which events should be measured after launch, subject to consent?"],
      ["Budget and timing", "When must the site be ready and what is the minimum useful release?", "Does the budget include content, hosting, licences and support?", "Who supplies materials and signs off the result?"]
    ]
  }
};
export const dynamicParams = false;
type Props = { params: Promise<{ brief: string }> };
export function generateStaticParams() { return Object.keys(briefs).map(key => ({ brief: key + "-brief" })); }
function pick(slug: string): BriefKey {
  if (slug === "website-brief") return "website";
  if (slug === "crm-brief") return "crm";
  notFound();
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const key = pick((await params).brief);
  const { title, description } = briefs[key];
  const canonical = "https://bernecki.dev" + briefPaths[key][1];
  return { title: { absolute: title + " | Free printable checklist" }, description,
    alternates: { canonical, languages: pair(briefPaths[key][0], briefPaths[key][1]) },
    openGraph: { title, description, url: canonical, type: "article", locale: "en_US" } };
}

export default async function ProjectBrief({ params }: Props) {
  const key = pick((await params).brief);
  const item = briefs[key];
  return <main className="printable-brief site-page min-h-screen bg-[var(--brand-black)] px-5 pb-24 pt-32 text-white md:px-8 md:pt-40" lang="en">
    <BriefPrintStyles />
    <div className="mx-auto max-w-4xl">
      <Link href={item.offer} className="print:hidden text-sm text-white/65 underline">{item.label}</Link>
      <p className="mt-9 text-xs uppercase tracking-[.2em] text-white/65">Free checklist · no sign-up</p>
      <h1 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">{item.title}</h1>
      <p className="mt-5 max-w-3xl text-lg leading-8 text-white/70">Tick what you can answer. Leave the unknowns open for discussion. Print the checklist or save it as a PDF before you leave the page.</p>
      <div className="mt-8 flex flex-wrap gap-3"><PrintChecklistButton en brief={key}/>
        <Link href={"/en/contact?service=" + encodeURIComponent(item.contact) + "#zapytanie"} className="print:hidden rounded-lg bg-white px-5 py-3 text-sm font-semibold text-black">Discuss the brief</Link>
      </div>
      <div className="mt-12 space-y-7">{item.sections.map(([title, ...questions], i) => <section key={title} className="rounded-xl border border-white/15 p-6">
        <h2 className="text-2xl font-semibold">{i+1}. {title}</h2>
        <ul className="mt-5 space-y-4">{questions.map(question => <li key={question}>
          <label className="flex items-start gap-3 leading-7 text-white/80">
            <input type="checkbox" className="mt-1.5 h-4 w-4 shrink-0"/><span>{question}</span>
          </label>
        </li>)}</ul>
      </section>)}</div>
      <p className="mt-10 text-sm leading-7 text-white/65">{item.note}</p>
      <Link href={item.guide} className="mt-4 inline-block text-sm underline">{item.guideLabel}</Link>
    </div>
  </main>;
}
