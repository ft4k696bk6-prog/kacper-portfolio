import { ArrowUpRight } from "lucide-react";

const contributions = [
  {
    name: "Windmill",
    number: 13073,
    href: "https://github.com/windmill-labs/windmill/pull/13073",
    summary: {
      pl: "Klient Python odczytuje i zapisuje postęp zadań w skonfigurowanym obszarze roboczym zamiast w domyślnym.",
      en: "The Python client now reads and writes job progress in its configured workspace rather than the default workspace.",
    },
  },
  {
    name: "Shopware Frontends",
    number: 2949,
    href: "https://github.com/shopware/frontends/pull/2949",
    summary: {
      pl: "Typy TypeScript w composables i szablonie React uwzględniają opcjonalny priorytet ładowania obrazów z CMS.",
      en: "TypeScript types in the composables and React starter now include the optional CMS image loading priority setting.",
    },
  },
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
          <h3 id="open-source">{english ? "Open-source contributions" : "Wkład w open source"}</h3>
          <ul aria-labelledby="open-source" className="mt-3 divide-y divide-white/15 border-y border-white/15">
            {contributions.map(({ name, number, href, summary }) => (
              <li key={href} className="py-2">
                <a className="inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" href={href}>
                  {name} #{number} <ArrowUpRight size={15} aria-hidden="true" />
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
