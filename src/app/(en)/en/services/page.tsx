import type { Metadata } from "next";
import Link from "next/link";
import { serviceCities } from "@/lib/service-cities";
import { serviceGroups, serviceKeys, servicePath, serviceRoutes, softwarePath, directoryPath, pair } from "@/content/service-routes";
import { editions } from "@/content/commercial-pairs";
import "@/components/services.css";

const origin = "https://bernecki.dev";
const url = origin + directoryPath(true);
const title = "IT and digital marketing services in Poland | Kacper Bernecki";
const description = "Compare custom software, CRM, websites, automation and marketing services in Poland. Find relevant projects, pricing and a first step for your business.";
export const metadata: Metadata = {
  title: { absolute: title }, description,
  alternates: { canonical: url, languages: pair(directoryPath(false), directoryPath(true)) },
  openGraph: { title, description, url, type: "website", locale: "en_US", images: [origin + "/api/share-image?view=business&lang=en&v=20261214-2"] }
};

const highlights = [
  ["Custom software development", softwarePath(true)],
  ["Websites and online stores", "/en/services/websites"],
  ["Custom CRM systems", "/en/services/crm"],
  ["Digital employees", "/en/services/digital-employees"],
  ["Sales automation", "/en/services/automation"],
  ["Business process automation", "/en/services/business-process-automation"],
  ["Google and Meta campaigns", "/en/services/marketing"],
  ["Social media management", "/en/services/social-media-management"],
  ["Sales team CRM", "/en/services/sales-crm"],
  ["Business growth partner", "/en/services/business-growth-partner"],
  ["Google Ads management", "/en/services/google-ads"],
  ["White-label development for agencies", "/en/services/white-label-development"],
  ["Choose a website and CRM developer", "/en/services/website-and-crm-developer"],
  ["Customer acquisition", "/en/customer-acquisition"],
  ["Business and product advisory", "/en/business"],
  ["AI implementation", "/en/services/ai-implementation"],
];
const questions = [
  ["Which enquiries turn into sales?", "Compare the confirmed form submissions with contacts in your CRM. Check conversion tracking first, then identify the campaigns that produced real conversations.", "/en/services/conversion-tracking", "Review measurement"],
  ["Why does every quote take so long?", "Let customers enter the parameters needed for an estimate. Keep private margins, discounts and final approval in your sales tool.", "/en/services/quote-calculators", "Compare quoting options"],
  ["Should we replace our current system?", "Try one end-to-end task with the tools you already use. A small integration may remove the manual work. If the software is unfinished, start by reproducing the main failure.", "/en/services/web-app-rescue", "Review an existing application"],
];
const priceExamples = [
  ["Business website", "From PLN 3,900 net", "Build an offer around real projects and an enquiry form. Decide which services need separate pages and how to measure demand.", "/en/services/websites", "Explore website development"],
  ["First custom CRM module", "From PLN 12,000 net", "Start with an enquiry, a clear owner, a follow-up date and one team view. Additional roles, migration and integrations affect the cost.", "/en/services/crm", "Plan a CRM"],
  ["One automation", "From PLN 1,500 net", "Choose a recurring handoff, define its exceptions and check a sample before expanding to additional channels.", "/en/services/business-process-automation", "Explore automation"],
];
const items = [...highlights, ...serviceKeys.map(key => [serviceRoutes[key][1], servicePath(key, true)])];
const graph = { "@context": "https://schema.org", "@graph": [
  { "@type": "CollectionPage", "@id": url + "#webpage", name: title, description, url, inLanguage: "en", isPartOf: { "@id": origin + "/#website" },
    about: { "@id": origin + "/#person" }, mainEntity: { "@id": url + "#services" } },
  { "@type": "ItemList", "@id": url + "#services", name: "IT and marketing services",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, url: origin + path })) }
] };

export default function ServicesIndex() {
  return <main className="site-page svc svc-directory" lang="en">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g,"\\u003c") }}/>
    <div className="svc-shell">
      <header className="svc-dir-head">
        <p className="svc-over">Kacper Bernecki · Poland</p>
        <h1>IT and digital marketing services for businesses</h1>
        <p className="svc-lead">I build software, websites and sales workflows and manage advertising campaigns. Work directly with me in English or Polish. You can commission a specific repair, an initial release or a wider rollout.</p>
        <div className="svc-actions">
          <Link href="/en/contact#zapytanie">Request a quote</Link>
          <a href="#services">Browse services</a>
          <Link href="/en/case-studies">View projects</Link>
        </div>
      </header>
      <section className="svc-related" data-service-fit="">
        <h2>Which problem are you solving?</h2>
        <div className="sw-compare">{questions.map(([question, text, path, label]) => <article key={question}>
          <h3>{question}</h3><p>{text}</p><Link href={path}>{label}</Link>
        </article>)}</div>
      </section>
      <nav className="svc-related" id="services" aria-label="Services">
        <h2>Browse services</h2>
        <div className="svc-grid">{highlights.map(([name, path]) => <Link key={path} href={path}>{name}</Link>)}</div>
      </nav>
      {serviceGroups.map(({ label, keys }) => <section key={label[1]} className="svc-related">
        <h2>{label[1]}</h2>
        <div className="svc-grid svc-dir-list">{keys.map(key => <Link key={key} href={servicePath(key, true)}>
          <div><h3>{serviceRoutes[key][1]}</h3><p>{editions[key].summary[1]}</p></div>
        </Link>)}</div>
      </section>)}
      <section className="svc-related" data-scope="">
        <h2>How much should I budget?</h2>
        <p>These are starting fees. Hosting, licences, provider charges, media spend and ongoing support are separate. A short brief establishes which functions to include and how you will test them.</p>
        <div className="sw-compare">{priceExamples.map(([name, price, info, path, label]) => <article key={name}>
          <h3>{name}</h3><p><strong>{price}</strong><br/>{info}</p><Link href={path}>{label}</Link>
        </article>)}</div>
        <div className="svc-subnav"><Link href="/en/packages">Compare packages</Link><Link href="/en/pricing">Individual service prices</Link><Link href="/en/resources/website-brief">Website brief</Link><Link href="/en/resources/crm-brief">CRM brief</Link></div>
      </section>
      <section className="svc-split">
        <div><h2>Where will the first customers come from?</h2>
          <p>For a search campaign, check demand, exclusions and the landing page. For social campaigns, compare the cost of a contact with the number your team actually qualifies.</p>
          <div className="svc-subnav"><Link href="/en/services/google-ads-audit">Google Ads audit</Link><Link href="/en/meta-ads">Meta Ads</Link><Link href="/en/tools/ad-budget-calculator">Estimate a budget</Link></div>
        </div>
        <div>
          <h3>Project evidence</h3>
          <Link className="svc-evidence" href="/en/case-studies/re-energy-meta-ads"><span>Re-Energy campaign results</span></Link>
          <Link className="svc-evidence" href="/en/projects/reenergy-crm"><span>From enquiry to a sales rep</span></Link>
          <Link className="svc-evidence" href="/en/projects/starcars-filmy-social-media"><span>Social media video for StarCars</span></Link>
          <Link className="svc-evidence" href="/en/services/customer-service-automation"><span>Customer service automation</span></Link>
        </div>
      </section>
      <section className="svc-close">
        <div>
          <h2>Remote delivery from Poland</h2>
          <p>I work with companies across Poland and abroad. We agree on the person responsible, communication hours and the criteria for accepting each stage.</p>
          <details><summary>Locations served remotely in Poland</summary><p>{serviceCities.map(city => city.name).join(", ")}.</p></details>
        </div>
        <Link href="/en/contact#zapytanie">Discuss your project</Link>
      </section>
    </div>
  </main>;
}
