"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { guideEnquiryPath } from "@/content/guide-services";
import { readBudgetAmount, websiteBudget, websiteExample, type WebsiteCosts } from "@/lib/website-budget";
import "./website-budget.css";

function price(amount: number, en: boolean) {
  const full = Math.floor(amount / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, en ? "," : "\u00a0");
  const rest = amount % 100;
  const value = full + (rest ? (en ? "." : ",") + String(rest).padStart(2, "0") : "");
  return en ? "PLN " + value : value + " zł";
}

export function WebsiteBudget({ en, tip }: { en: boolean; tip: string }) {
  const t = (pl: string, english: string) => en ? english : pl;
  const [values, set] = useState<WebsiteCosts>(websiteExample);
  const result = websiteBudget(values);
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = section.current;
    if (!node || !("IntersectionObserver" in window)) return;
    // Keep the floating chat launcher clear of the amount fields on smaller screens.
    const observer = new IntersectionObserver(([entry]) => {
      node.toggleAttribute("data-wb-visible", entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const money = (amount: number | undefined) => amount === undefined ? "—" : price(amount, en);
  const service = t("/tworzenie-stron-internetowych", "/en/services/websites");
  function field(key: keyof WebsiteCosts, label: string) {
    const value = values[key] ?? "";
    const bad = readBudgetAmount(value) === null;
    return <label className="wb-field">
      <span>{label}</span>
      <input inputMode="decimal" autoComplete="off" maxLength={24} value={value}
        aria-invalid={bad} aria-describedby={bad ? "wb-help" : undefined}
        onChange={event => set({ ...values, [key]: event.target.value })} />
    </label>;
  }
  return <section ref={section} className="wb-cost" id="budget" aria-labelledby="wb-title">
    <h2 id="wb-title">{t("Ile zapłacisz przez dwa lata?", "What will the first two years cost?")}</h2>
    <p>{tip}</p>
    <div className="wb-presets" role="group" aria-label={t("Przykładowy koszt wykonania", "Example build prices")}>
      {(["1900", "3900"] as const).map((value, i) =>
        <button type="button" key={value} aria-pressed={readBudgetAmount(values.launch) === Number(value) * 100}
          onClick={() => set({ ...values, launch: value })}>
          {i === 0 ? "Landing page" : t("Strona firmowa", "Business website")}
        </button>)}
      <button type="button" onClick={() => set(websiteExample)}>{t("Przywróć przykład", "Reset example")}</button>
    </div>
    <div className="wb-inputs">
      {field("launch", t("Wykonanie strony", "Build price"))}
      {field("annual", t("Opłaty roczne", "Annual fees"))}
      {field("monthly", t("Obsługa miesięczna", "Monthly support"))}
    </div>
    <label className="wb-check">
      <input type="checkbox" checked={values.renewal !== null}
        onChange={event => set({ ...values, renewal: event.target.checked ? values.annual : null })} />
      {t("Po roku zmieni się opłata roczna", "Annual fees change at renewal")}
    </label>
    {values.renewal !== null && field("renewal", t("Opłaty roczne w drugim roku", "Annual fees in year two"))}
    {!result && <p className="wb-help" id="wb-help" role="alert">
      {t("Podaj kwoty od 0 do 1 000 000 zł, maksymalnie z dwoma miejscami po przecinku.",
        "Enter amounts between PLN 0 and PLN 1,000,000 with up to two decimal places.")}
    </p>}
    <div className="wb-output" aria-live="polite" aria-atomic="true">
      <div>{t("Pierwszy rok", "First year")}<strong>{money(result?.first)}</strong></div>
      <div>{t("Drugi rok", "Second year")}<strong>{money(result?.second)}</strong></div>
      <div>{t("Łącznie za 24 miesiące", "Total for 24 months")}<strong>{money(result?.total)}</strong></div>
    </div>
    <p className="wb-fine">{t(
      "Kwoty netto w złotych. Opłaty za domenę, hosting i obsługę są przykładowe. Obliczenia zostają w tej karcie przeglądarki.",
      "All amounts are in PLN before VAT. Domain, hosting and support charges are examples. Your entries stay in this tab."
    )}</p>
    <Link className="wb-quote" href={guideEnquiryPath(service, en)}>
      {t("Poproś o wycenę strony", "Request a website quote")}
    </Link>
  </section>;
}
