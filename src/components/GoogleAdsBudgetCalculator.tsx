"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { exampleCampaign, searchBudget, type CampaignAssumptions } from "@/lib/search-budget";

type Metric = keyof CampaignAssumptions;
const fields: Metric[] = ["budget", "cpc", "conversion", "close", "management", "margin"];
const units = ["PLN", "EUR", "USD", "GBP"];
const initial = () => Object.fromEntries(fields.map(key => [key, String(exampleCampaign[key])])) as Record<Metric, string>;
const parse = (input: string) => input.trim() && /^\d+(?:[.,]\d{0,2})?$/.test(input.trim()) ? Number(input.replace(",", ".")) : NaN;

export function GoogleAdsBudgetCalculator({ en }: { en: boolean }) {
  const uid = useId();
  const t = (pl: string, english: string) => en ? english : pl;
  const [values, setValues] = useState(initial);
  const [currency, setCurrency] = useState("PLN");
  const locale = t("pl-PL", "en-GB");
  const money = (value: number | null) => value === null ? "—" : new Intl.NumberFormat(locale,
    { style: "currency", currency, maximumFractionDigits: 2 }).format(value);
  const count = (value: number) => value > 0 && value < 0.01 ? t("< 0,01", "< 0.01") :
    new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value);
  const input = Object.fromEntries(fields.map(key => [key,parse(values[key])])) as CampaignAssumptions;
  const model = searchBudget(input);
  const names: Record<Metric, [string,string]> = {
    budget: [t("Budżet na kliknięcia", "Monthly ad spend"), t("Kwota wydawana w Google Ads.", "The amount paid to Google Ads.")],
    cpc: [t("Średni koszt kliknięcia (CPC)", "Average cost per click (CPC)"), t("Przyjmij własną stawkę za kliknięcie.", "Use your actual or assumed click cost.")],
    conversion: [t("Od kliknięcia do kontaktu", "Click to enquiry"), t("Ile osób na 100 klikających wysyła zapytanie?", "How many of 100 clicks turn into enquiries?")],
    close: [t("Od kontaktu do zakupu", "Enquiry to sale"), t("Ile osób na 100 pytających kupuje?", "How many of 100 enquiries lead to a sale?")],
    management: [t("Miesięczny koszt obsługi", "Monthly management fee"), t("Wpisz zero, jeśli rozliczasz tylko reklamę.", "Leave at zero to model media spend alone.")],
    margin: [t("Marża na jednym kliencie", "Contribution per customer"), t("Cena minus koszt realizacji. Zero pomija ten krok.", "Revenue less fulfilment costs. Leave at zero to skip.")],
  };
  return <section className="campaign" aria-label={t("Parametry kampanii", "Campaign assumptions")}>
    <div>
      <div className="resource-controls">
        <label>{t("Waluta", "Currency")}
          <select value={currency} onChange={event => setCurrency(event.target.value)}>
            {units.map(unit => <option key={unit}>{unit}</option>)}
          </select>
        </label>
        <button type="button" onClick={()=>{setValues(initial());setCurrency("PLN");}}>{t("Przywróć przykład","Reset example")}</button>
      </div>
      <p className="resource-note">{t("Zmiana waluty ustawia jednostkę. Wpisz wszystkie kwoty w tej samej walucie.", "The currency selector sets the unit. Enter all values in the same currency.")}</p>
      <div className="campaign-fields">
        {fields.map(key=>{
          const [name, hint] = names[key];
          const min = key === "cpc" ? 0.01 : 0;
          const rate = key === "conversion" || key === "close";
          const max = rate ? 100 : key === "cpc" ? 100000 : 10000000;
          const invalid = !(input[key] >= min && input[key] <= max);
          const id = uid + "-" + key;
          return <div key={key}>
            <label htmlFor={id}>{name}</label>
            <p id={id+"-hint"}>{hint}</p>
            <div className="campaign-number">
              <input id={id} type="text" inputMode="decimal" maxLength={14} autoComplete="off" spellCheck={false}
                aria-invalid={invalid} aria-describedby={id+"-hint "+id+"-unit"+(invalid ? " "+id+"-error" : "")}
                value={values[key]} onChange={event=>setValues({...values,[key]:event.target.value})}/>
              <span id={id+"-unit"}>{rate ? "%" : currency}</span>
            </div>
            {invalid && <p className="resource-error" id={id+"-error"}>{t("Zakres od ", "Enter a value from ")}{count(min)}{t(" do ", " to ")}{count(max)}{t(", do 2 miejsc po przecinku.", ", up to 2 decimal places.")}</p>}
          </div>;
        })}
      </div>
    </div>
    <div className="resource-card campaign-outcome">
      <h2>{t("Miesiąc kampanii", "Monthly estimate")}</h2>
      <div role="status" aria-atomic="true">
        {!model ? <p>{t("Popraw zaznaczone pola, żeby przeliczyć wynik.", "Check the highlighted fields to see the estimate.")}</p> : <>
          <p className="campaign-total">{t("Koszt pozyskania klienta (CAC)", "Cost per customer (CAC)")}<strong>{money(model.cac)}</strong></p>
          <dl>
            {[
              [t("Kliknięcia","Clicks"),count(model.clicks)],
              [t("Zapytania","Enquiries"),count(model.leads)],
              [t("Klienci","Customers"),count(model.customers)],
              [t("Reklamy i obsługa","Ads and fees"),money(model.total)],
              [t("Koszt zapytania (CPL)","Cost per lead (CPL)"),money(model.cpl)],
              ...(model.surplus !== null ? [
                [t("Marża po kosztach kampanii","Contribution after campaign costs"),money(model.surplus)],
                [t("Zakupy do pokrycia kosztów","Purchases to break even"),count(model.target!)],
              ] : []),
            ].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          {model.cac === null && <p>{t("Bez zakupu nie da się wyliczyć kosztu klienta.", "Cost per customer is undefined when there are no sales.")}</p>}
        </>}
      </div>
      <p className="resource-note">{t("Ułamki to średnie z wielu podobnych miesięcy. Marża pomija podatki i pozostałe koszty firmy.", "Fractions represent averages over similar months. Contribution excludes taxes and other overheads.")}</p>
      <Link href={t("/google-ads-dla-firm","/en/services/google-ads")}>{t("Sprawdź zakres obsługi Google Ads","See Google Ads management options")}</Link>
    </div>
  </section>;
}
