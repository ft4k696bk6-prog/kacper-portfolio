"use client";

import Link from "next/link";
import { Bot, BriefcaseBusiness, Globe2, Megaphone, PackageSearch } from "lucide-react";
import { OfferPaths } from "./OfferPaths";
import styles from "./BusinessHome.module.css";

// Both language versions of the enquiry form use the same service IDs.
const services = [
  [Globe2, "Strona internetowa lub sklep"],
  [BriefcaseBusiness, "CRM i aplikacja"],
  [Bot, "AI i automatyzacja"],
  [Megaphone, "Marketing i reklamy"],
  [BriefcaseBusiness, "Rozwój biznesu"],
  [PackageSearch, "Rozwój biznesu"],
] as const;
type Offer = readonly [title: string, description: string, href: string];

export function OfferCards({ offers, english }: { offers: readonly Offer[]; english: boolean }) {
  const contact = english ? "/en/contact?service=" : "/kontakt?usluga=";
  return <div className={`offer-card-grid ${styles.offers}`}>
    {offers.map(([title, description, href], i) => {
      const [Icon, service] = services[i];
      return <details key={title} className={`offer-card ${styles.offer}`}>
        <summary className="offer-card-summary">
          <Icon size={20} strokeWidth={1.6} aria-hidden />
          {title}
          <span aria-hidden>+</span>
        </summary>
        <div>
          <p>{description}</p>
          <OfferPaths index={i} english={english}/>
          <div className={styles.actions}>
            <Link href={href} className={styles.primary}>{english ? "Explore service" : "Poznaj ofertę"}</Link>
            <Link className="offer-card-contact" href={contact + encodeURIComponent(service)}>{english ? "Request a quote" : "Zapytaj o wycenę"}</Link>
          </div>
        </div>
      </details>
    })}
  </div>
}
