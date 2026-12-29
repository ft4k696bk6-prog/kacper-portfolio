"use client";

import { useEffect, useState } from "react";

const copy = {
  pl: { title: "404 – Nie znaleziono strony", home: "Wróć na stronę główną", link: "/" },
  en: { title: "404 – Page not found", home: "Back to homepage", link: "/en" },
} as const;

type Locale = keyof typeof copy;

export default function NotFound() {
  const [locale, setLocale] = useState<Locale>("pl");
  useEffect(() => {
    if (/^\/(en|uk)(?:\/|$)/.test(window.location.pathname)) setLocale("en");
  }, []);
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  const t = copy[locale];
  return (
    <main className="site-page kb-error" lang={locale}>
      <header className="kb-e-header">
        <a className="kb-e-brand" href={t.link} aria-label={`bernecki.dev — ${t.home}`}><img src="/favicon.svg" alt="" width="34" height="34"/><span>bernecki.dev</span></a>
        <div className="kb-e-lang" aria-label="Language"><button type="button" aria-pressed={locale === "pl"} onClick={() => setLocale("pl")}>PL</button><button type="button" aria-pressed={locale === "en"} onClick={() => setLocale("en")}>EN</button><noscript><a href="/en">English</a></noscript></div>
      </header>
      <section className="kb-e-stage" aria-label={t.title}>
        <h1 className="kb-e-number" aria-label={t.title}>404</h1>
        <a className="kb-e-return" href={t.link}><svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 12H4m6-6-6 6 6 6"/></svg>{t.home}</a>
      </section>
      <div className="kb-e-balance" aria-hidden="true"/>
    </main>
  );
}
