import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { englishServices, type EnglishServiceSlug } from "@/content/english-business";

type Props={params:Promise<{kind:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return Object.keys(englishServices).map(kind=>({kind}));}
function getService(slug:string){return Object.prototype.hasOwnProperty.call(englishServices,slug)?englishServices[slug as EnglishServiceSlug]:undefined;}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {kind}=await params;const service=getService(kind);if(!service)notFound();
 const url=`https://bernecki.dev/en/services/${kind}`;
 return {title:service.title,description:service.intro.slice(0,160),
  alternates:{canonical:url,languages:{en:url,"pl-PL":`https://bernecki.dev${service.original}`}},
  openGraph:{title:service.title,description:service.intro,url,locale:"en_US",type:"website"}};
}
export default async function EnglishServicesPage({params}:Props){
 const {kind}=await params;const service=getService(kind);if(!service)notFound();
 const url=`https://bernecki.dev/en/services/${kind}`;
 const structuredData={"@context":"https://schema.org","@type":"Service",name:service.label,description:service.intro,url,
  provider:{"@id":"https://bernecki.dev/#person"},areaServed:"PL"};
 return <main lang="en" className="site-page editorial-page mx-auto max-w-6xl px-5 pb-24 pt-36 md:px-8">
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structuredData).replace(/</g,"\\u003c")}}/>
  <nav aria-label="Breadcrumb" className="text-sm text-white/65"><Link href="/">Kacper Bernecki</Link> / {service.label}</nav>
  <header className="mt-12 max-w-4xl">
   <p className="text-xs uppercase tracking-[0.2em] text-white/65">{service.eyebrow}</p>
   <h1 className="mt-5 text-4xl leading-tight text-white md:text-6xl">{service.heading}</h1>
   <p className="mt-7 text-lg leading-8 text-white/75">{service.intro}</p>
   <div className="mt-8 flex flex-wrap gap-4">
    <Link href="/en/contact" className="brand-action rounded-lg px-6 py-3 text-black">Discuss your project</Link>
    <Link href="/en/case-studies" className="brand-outline rounded-lg px-6 py-3 text-white">Explore case studies</Link>
   </div>
  </header>
  <section className="mt-20">
   <h2 className="text-3xl">What I can build for you</h2>
   <div className="mt-8 grid gap-4 md:grid-cols-2">{service.points.map(point=><article key={point.title} className="surface-card rounded-2xl border border-white/15 p-7">
    <h3 className="text-xl">{point.title}</h3><p className="mt-4 leading-7 text-white/70">{point.body}</p>
   </article>)}</div>
  </section>
  {kind!=="marketing"&&<section className="mt-16 rounded-2xl border border-white/20 bg-white/[0.035] p-7 md:p-10">
   <h2 className="text-2xl font-semibold">{kind==="websites"?"Website projects and pricing":"Custom CRM implementation and pricing"}</h2>
   {kind==="websites"?<>
    <p className="mt-4 leading-8 text-white/75">I map the business goal first: service enquiries, product presentation or a campaign landing page. Scope may include responsive layouts, forms, technical SEO foundations, integrations and pre-launch checks. StarCars and Motomizer are examples of real work.</p>
    <p className="mt-4 leading-8 text-white/75">A landing page starts at PLN 1,900 net and a company website at PLN 3,900 net. Hosting, domains, paid tools and ongoing support are separate.</p>
   </>:<>
    <p className="mt-4 leading-8 text-white/75">A standard CRM is often enough for a simple sales process. Custom software is useful when lead assignments, staff roles, document workflows and integrations need to follow your own rules. B-CRM is an example featuring leads, tasks and role-based permissions.</p>
    <p className="mt-4 leading-8 text-white/75">A first CRM module starts at PLN 12,000 net and a multi-module system at PLN 25,000 net. Migration, integrations and support are priced by scope.</p>
   </>}
   <nav aria-label="Project details" className="mt-6 flex flex-wrap gap-5 text-sm"><Link href="/en/pricing" className="underline underline-offset-4">Service pricing</Link><Link href="/en/case-studies" className="underline underline-offset-4">Real projects</Link><Link href="/en/contact" className="underline underline-offset-4">Request a quote</Link></nav>
  </section>}
  {kind==="websites"&&<section className="mt-16 rounded-2xl border border-white/15 p-7 md:p-10">
   <h2 className="text-2xl">What is included in a business website?</h2>
   <p className="mt-5 leading-8 text-white/75">The starting point is the desired customer action: request a quote, call the business or book a service. I then map pages, content hierarchy, responsive layouts and the technical implementation to that goal rather than recommending a large website by default.</p>
   <div className="mt-6 grid gap-5 md:grid-cols-3">
    <article><h3 className="text-xl">Content and layout</h3><p className="mt-3 leading-7 text-white/70">Clear service explanations, navigation, mobile-first layouts and prominent enquiry routes.</p></article>
    <article><h3 className="text-xl">Implementation</h3><p className="mt-3 leading-7 text-white/70">Contact forms, lead delivery, technical SEO and optional integrations selected for the agreed scope.</p></article>
    <article><h3 className="text-xl">Launch checks</h3><p className="mt-3 leading-7 text-white/70">Responsive testing, redirects, crawlable pages, sitemap and functioning enquiry forms. Ongoing maintenance is scoped separately.</p></article>
   </div>
   <p className="mt-6 leading-7 text-white/75">Review <Link className="underline underline-offset-4" href="/en/projects/starcars">StarCars</Link> and <Link className="underline underline-offset-4" href="/en/projects/motomizer">Motomizer</Link>, compare <Link className="underline underline-offset-4" href="/en/packages">packages</Link> and <Link className="underline underline-offset-4" href="/en/pricing">individual prices</Link>, or <Link className="underline underline-offset-4" href="/en/contact">request a quote</Link>.</p>
  </section>}
  {kind==="crm"&&<section className="mt-16 rounded-2xl border border-white/15 p-7 md:p-10">
   <h2 className="text-2xl">B-CRM: an example of a tailored sales workflow</h2>
   <p className="mt-5 leading-8 text-white/75">B-CRM brings incoming leads, assigned salespeople, follow-up tasks and status updates into one process. Managers have different visibility and editing permissions from sales representatives. These are examples of implemented functionality, not a fixed feature bundle promised for every project.</p>
   <div className="mt-6 grid gap-5 md:grid-cols-3">
    <article><h3 className="text-xl">Map the process</h3><p className="mt-3 leading-7 text-white/70">Document lead sources, ownership rules, sales stages and reporting before designing the interface. Sometimes an off-the-shelf CRM is the better fit.</p></article>
    <article><h3 className="text-xl">Integrate the tools</h3><p className="mt-3 leading-7 text-white/70">Connect website forms, Meta Lead Ads, Google services and other APIs where they actually reduce manual work.</p></article>
    <article><h3 className="text-xl">Build safely</h3><p className="mt-3 leading-7 text-white/70">Role-based access, workflow tests, incremental rollout and clear scoping of integrations and ongoing support.</p></article>
   </div>
   <p className="mt-6 leading-7 text-white/75">See <Link className="underline underline-offset-4" href="/en/projects/reenergy-crm">how Re-Energy uses B-CRM</Link>, check <Link className="underline underline-offset-4" href="/en/pricing">indicative pricing</Link> and <Link className="underline underline-offset-4" href="/en/contact">describe your process</Link>.</p>
  </section>}
  <section className="mt-16 border-t border-white/15 pt-12">
   <h2 className="text-2xl">Project scope</h2><p className="mt-4 max-w-3xl leading-8 text-white/75">{service.scope}</p>
   {kind==="marketing"&&<p className="mt-5 leading-7 text-white/75">See the <Link className="underline underline-offset-4" href="/en/case-studies/re-energy-meta-ads">Re-Energy System Meta Ads case study</Link> for campaign results.</p>}
   {kind==="crm"&&<p className="mt-5 leading-7 text-white/75">Explore the <Link href="/case-studies/b-crm" className="underline underline-offset-4">B-CRM demonstration</Link> and its lead management features.</p>}
  </section>
  <div className="mt-16 flex flex-wrap items-center gap-5">
   <Link href="/en/contact" className="brand-action rounded-lg px-6 py-4 text-black">Book a conversation</Link>
   <Link href={service.original} className="text-sm text-white/75 underline underline-offset-4">Read in Polish</Link>
  </div>
 </main>;
}
