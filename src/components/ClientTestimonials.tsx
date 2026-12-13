"use client";

import Link from "next/link";
import { projectLink } from "@/content/project-links";
import Image from "next/image";
import { useRef, useState } from "react";
import { projectURL } from "@world/perspective/projectData";
import styles from "./BusinessHome.module.css";
import { useLanguage } from "@/contexts/LanguageContext";

type Testimonial = {
  company: string;
  projectPl: string;
  projectEn: string;
  quotePl: string;
  quoteEn: string;
  href: string;
  logo?: string;
};

const testimonials: Testimonial[] = [
  {
    company: "StarCars",
    projectPl: "Strona internetowa i import aut",
    projectEn: "Website and vehicle imports",
    quotePl: "Przy imporcie aut klient ma sporo pytań, zanim w ogóle zadzwoni. Strona porządkuje ofertę i pozwala sprawdzić orientacyjne koszty sprowadzenia samochodu. Mamy też przestrzeń, żeby rozwijać kolejne funkcje.",
    quoteEn: "People have plenty of questions before contacting a vehicle importer. The website explains our offer and lets them estimate import costs. It also gives us room to keep developing new features.",
    href: "/case-studies/starcars",
  },
  {
    company: "Re-Energy System",
    projectPl: "Strona firmowa i marketing",
    projectEn: "Company website and marketing",
    quotePl: "Nie chodziło nam o samą wizytówkę w internecie. Strona, reklamy i formularze mają wspierać pozyskiwanie zapytań od klientów. Doceniamy to, że rozwiązania są dopasowane do naszej branży i możemy je rozwijać wraz z firmą.",
    quoteEn: "We needed more than an online business card. Our website, advertising and forms are designed around customer enquiries. We value solutions tailored to our industry that can evolve with the business.",
    href: "/case-studies/re-energy-meta-ads",
  },
  {
    company: "Re-Energy System",
    projectPl: "B-CRM — system wdrożony w firmie",
    projectEn: "B-CRM — deployed in our company",
    quotePl: "Zależało nam, żeby handlowcy mieli porządek w kontaktach, a biuro widziało, co dzieje się po podpisaniu umowy. B-CRM łączy leady, zadania i realizację w jednym miejscu. Powstawał pod nasz sposób pracy, a nie według gotowego szablonu.",
    quoteEn: "We needed salespeople to stay on top of leads and our office to see what happens after a contract is signed. B-CRM brings contacts, tasks and delivery into one place. It was built around how our team works, not a generic template.",
    href: "/case-studies/b-crm",
    logo: "/images/brands/b-crm-logo.webp",
  },
  {
    company: "Motomizer",
    projectPl: "Prezentacja produktu i marki",
    projectEn: "Product and brand presentation",
    quotePl: "To nietypowy produkt i zależało nam, żeby od pierwszego spojrzenia było wiadomo, co go wyróżnia. Strona pokazuje warianty i najważniejsze funkcje w spójny sposób. Taki kierunek dobrze pasuje do rozwijania marki.",
    quoteEn: "Our product is unusual, so we wanted people to understand what makes it different at a glance. The site presents its variants and key features consistently, in a way that suits the brand we are building.",
    href: "/case-studies/motomizer",
  },
  {
    company: "Isto Kebab",
    projectPl: "Strona, menu i zamówienia",
    projectEn: "Website, menu and ordering",
    quotePl: "Chcieliśmy prostej rzeczy: żeby gość mógł szybko sprawdzić menu i wygodnie złożyć zamówienie, również przez telefon. Strona jest czytelna, a projekt ma własny charakter zamiast wyglądać jak kolejny gotowy szablon.",
    quoteEn: "We wanted something straightforward: customers should be able to check the menu and place an order easily, including on their phones. The website is clear and has its own character rather than looking like another template.",
    href: "/realizacje/isto-kebab-strona",
  },
  {
    company: "Gentlemen Barber Shop",
    projectPl: "Social media i komunikacja salonu",
    projectEn: "Social media and barbershop communication",
    quotePl: "W promocji salonu ważne jest, żeby materiały pasowały do jego stylu. Współpraca pomogła uporządkować komunikację w social mediach. Ustalenia były konkretne i bez zbędnego komplikowania prostych spraw.",
    quoteEn: "A barbershop's content needs to reflect its own style. The collaboration helped us bring more consistency to our social media communication. Decisions were straightforward, without overcomplicating simple things.",
    href: "/realizacje/gentlemen-social-media",
  },
];

const clientLogos: Record<string, string> = {
  StarCars: "/images/brands/starcars-testimonials.svg",
  "Re-Energy System": "/images/brands/re-energy.png",
  "Isto Kebab": "/images/brands/isto-kebab.svg",
  "Gentlemen Barber Shop": "/images/brands/gentlemen.webp",
};

export function ClientTestimonials() {
  const { lang } = useLanguage();
  const pl = lang === "pl";
  const list = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(0);

  function slideWidth() {
    const row = list.current;
    return row ? row.children[1].getBoundingClientRect().left - row.children[0].getBoundingClientRect().left : 0;
  }

  return (
    <section id="opinie" aria-labelledby="testimonials-title" className={styles.section}>
      <h2 id="testimonials-title">{pl ? "Opinie klientów" : "Client testimonials"}</h2>
      <div className={styles.reviews} ref={list} onScroll={event => {
        const width = slideWidth();
        if (width > 0) setSelected(Math.round(event.currentTarget.scrollLeft / width));
      }}>
        {testimonials.map(item => {
          const logo = item.logo ?? clientLogos[item.company];
          return (
            <article key={item.projectPl} className={styles.review}>
              <p>{pl ? item.projectPl : item.projectEn}</p>
              <blockquote>{pl ? `„${item.quotePl}”` : `“${item.quoteEn}”`}</blockquote>
              <Link href={projectURL(item.href, !pl)} aria-label={projectLink(item.href, item.company, lang)}>
                {item.company}
                <span aria-hidden>
                  {logo
                    ? <Image src={logo} alt="" width={100} height={40} sizes="100px"/>
                    : "MOTOMIZER"}
                </span>
              </Link>
            </article>
          );
        })}
      </div>
      <div className={styles.pager} role="group" aria-label={pl ? "Wybierz opinię" : "Choose a testimonial"}>
        {testimonials.map((item, i) => (
          <button key={item.projectPl} type="button" aria-pressed={i === selected}
            aria-label={`${item.company} · ${pl ? item.projectPl : item.projectEn}`}
            onClick={() => list.current?.scrollTo({ left: slideWidth() * i })}/>
        ))}
      </div>
    </section>
  );
}
