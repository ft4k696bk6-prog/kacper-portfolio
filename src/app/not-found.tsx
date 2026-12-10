"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./not-found.module.css";

export default function NotFound() {
  const pathname = usePathname() ?? "/";
  const en = pathname === "/en" || pathname.startsWith("/en/");
  return (
    <main className={`site-page mx-auto min-h-[75vh] max-w-6xl px-5 pb-24 pt-40 md:px-8 md:pt-48 ${styles.page}`} lang={en ? "en" : "pl"}>
      <p className="page-eyebrow">{en ? "Navigation error" : "Błąd nawigacji"}</p>
      <h1 className="mt-6 max-w-3xl">
        <span className={styles.code} data-text="404">404</span>
        <span className={styles.headline}>{en ? "This page doesn't exist." : "Tej strony tu nie ma."}</span>
      </h1>
      <p className="page-intro mt-6 max-w-xl">
        {en ? "Check the address or return to my portfolio to explore projects, services and contact options." : "Sprawdź adres albo wróć do portfolio. Znajdziesz tam realizacje, ofertę i kontakt."}
      </p>
      <div className="mt-9 flex flex-wrap gap-3">
        <Link href={en ? "/en" : "/"} className="brand-action inline-flex px-5 py-3">{en ? "Back to homepage" : "Wróć do strony głównej"}</Link>
        <Link href={en ? "/en/case-studies" : "/case-studies"} className="brand-outline inline-flex rounded-lg px-5 py-3">{en ? "View projects" : "Zobacz realizacje"}</Link>
      </div>
    </main>
  );
}
