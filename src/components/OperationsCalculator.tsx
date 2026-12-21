"use client";

import { useId, useState } from "react";
import { readParameter } from "@/lib/local-number";
import { evaluateModel, getModel, type Parameter, type ScenarioKey } from "@/lib/operations-models";

function format(value: number, en: boolean, unit: string, precision?: number) {
  const max = precision ?? (unit === "PLN/EUR" || unit === "PLN/km" ? 4 : 2);
  const number = new Intl.NumberFormat(en ? "en-GB" : "pl-PL", {
    minimumFractionDigits: unit === "PLN" || unit === "EUR" ? 2 : 0,
    maximumFractionDigits: max,
  }).format(value);
  return number + (unit === "%" ? "%" : unit ? " " + unit : "");
}

function range(field:Parameter, en:boolean) {
  const minimum = format(field.min,en,"",field.decimals);
  const maximum = format(field.max,en,"",field.decimals);
  const limits = minimum + " – " + maximum + ". ";
  if (!field.decimals) return limits + (en ? "Whole numbers only." : "Tylko liczby całkowite.");
  return limits + (en ? "Up to " + field.decimals + " decimal places." : "Do " + field.decimals + " miejsc po przecinku.");
}

function scenarioHint(key:ScenarioKey, values:number[], result:number[], en:boolean) {
  if (key === "gdansk") {
    const slots = (en ? ["10 am","2 pm","5 pm"] : ["10.00","14.00","17.00"]).filter((_,i) => values[i]>=values[3]);
    return slots.length ? (en ? "The group fits at " : "Grupa zmieści się o ") + slots.join(en ? " or " : " lub ") + "."
      : en ? "No single departure can take this group." : "Na żadnym rejsie nie ma miejsca dla całej grupy.";
  }
  if (key === "olsztyn" && result[0]>result[2])
    return en ? "Even full occupancy would fall short. Revisit costs or the room rate."
      : "Nawet pełne obłożenie nie wystarczy. Sprawdź koszty lub cenę noclegu.";
  if (key === "warszawa" && result[0]>0) {
    const perPerson = Math.floor(values[3] / values[1]);
    return perPerson ? (en ? "Minimum callers needed to finish on time" : "Minimalna liczba osób potrzebna do obsługi w terminie") + " · " + Math.ceil(values[0]/perPerson)
      : en ? "A single call takes longer than the response window." : "Jedna rozmowa trwa dłużej niż czas na kontakt.";
  }
  if (key === "krakow" && result[0]<0)
    return en ? "Direct payments cost more with these fees." : "Przy tych stawkach płatności bezpośrednie kosztują więcej.";
  if (key === "lodz" && result[0]<0)
    return en ? "The proposed process adds work." : "Po zmianie obsługa zajmie więcej czasu.";
  if (key === "rzeszow" && values[3]<=result[0])
    return en ? "Reorder point reached. Check incoming deliveries." : "Stan osiągnął próg lub jest niższy. Sprawdź dostawy w drodze.";
  if (key === "zielona-gora") {
    const labels = en ? ["juice","syrup","boxes"] : ["sok","syrop","pudełka"];
    return (en ? "Limiting stock" : "Zapas ograniczający liczbę zestawów") + " · " +
      labels.filter((_,i)=>(i===0? Math.floor(values[0]/2):values[i])===result[0]).join(", ");
  }
  return "";
}

export function OperationsCalculator({scenario,en,question,rule}:{
  scenario:ScenarioKey; en:boolean; question:string; rule:string;
}) {
  const i = en ? 1 : 0;
  const t = (pl:string,eng:string) => en ? eng : pl;
  const { fields, metrics } = getModel(scenario);
  const id = useId();
  const defaults = fields.map(field => String(field.value).replace(".",en ? "." : ","));
  const [inputs,setInputs] = useState(defaults);
  const [copied,setCopied] = useState("");
  const values = inputs.map((text,j) => readParameter(text,fields[j].decimals));
  const { errors,reason,result } = evaluateModel(scenario,values);
  const edited = values.some((value,j) => value !== fields[j].value);
  const hint = result && scenarioHint(scenario,values,result,en);
  const readout = result && metrics.map((metric,j) => format(result[j],en,metric.unit));
  const summary = readout ? [
    question,
    ...fields.map((field,j)=>field.label[i]+" · "+format(values[j],en,field.unit,field.decimals)),
    "",
    ...metrics.map((metric,j)=>metric.label[i]+" · "+readout[j]),
    hint || "", rule,
  ].filter(Boolean).join("\n") : "";

  const change = (newValues:string[]) => {
    setInputs(newValues);
    setCopied("");
  };
  async function copy() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied("ok");
    } catch {
      setCopied("manual");
    }
  }

  return <section className="resource-card ops-calc" aria-labelledby={id}>
    <h2 id={id}>{question}</h2>
    <p>{t("Wpisz własne liczby. Obliczenia zostają w tej karcie przeglądarki.",
          "Try your own numbers. Calculations stay in this browser tab.")}</p>
    <div className="ops-workspace">
      <div className="ops-fields">{fields.map((field,j) => {
        const inputId = id+"-input-"+j;
        const explainId = inputId+"-error";
        return <div key={inputId}>
          <label htmlFor={inputId}>{field.label[i]}{field.unit && <span> ({field.unit})</span>}</label>
          <input type="text" autoComplete="off" maxLength={24} id={inputId}
            inputMode={field.decimals ? "decimal" : "numeric"} value={inputs[j]} spellCheck={false}
            aria-invalid={errors[j]} aria-describedby={errors[j] ? explainId : undefined}
            onChange={event => change(inputs.map((text,n) => n===j ? event.target.value : text))} />
          {errors[j] && <small id={explainId}>{range(field,en)}</small>}
        </div>;
      })}</div>
      <div className="ops-out" aria-live="polite" aria-atomic="true">
        <small>{edited ? t("Twoje obliczenie","Your calculation") : t("Przykładowe dane","Example values")}</small>
        {readout ? <dl>{metrics.map((metric,j) => <div key={metric.label[0]}>
          <dt>{metric.label[i]}</dt><dd>{readout[j]}</dd>
        </div>)}</dl> : <p>{reason?.[i] || t("Sprawdź zaznaczone pola, aby zobaczyć wynik.","Check the highlighted fields to see a result.")}</p>}
        {hint && <p>{hint}</p>}
      </div>
    </div>
    <div className="resource-controls">
      <button type="button" className="resource-primary" disabled={!result} onClick={copy}>
        {t("Kopiuj obliczenia","Copy calculation")}
      </button>
      <button type="button" onClick={()=>change(defaults)}>{t("Przywróć przykład","Reset example")}</button>
    </div>
    <div role="status">{copied === "ok" && <p>{t("Skopiowano dane, wynik i założenia.","Inputs, results and assumptions copied.")}</p>}</div>
    {copied === "manual" && <label className="ops-manual">{t("Zaznacz i skopiuj obliczenia","Select and copy the calculation")}
      <textarea rows={7} readOnly value={summary} onFocus={event=>event.target.select()} />
    </label>}
    <div className="ops-rule"><h3>{t("Jak liczę wynik","How the calculation works")}</h3><p>{rule}</p></div>
  </section>;
}
