"use client";

import { useId, useState, type PointerEvent } from "react";
import { readParameter } from "@/lib/local-number";
import { compareOwnership, costLabels, currencies, exampleOffers, feeLimit, monthLimit, ownershipNames, seatLimit,
  type Currency, type ModelComparison } from "@/lib/ownership";

const initial = () => exampleOffers.map(plan=>plan.map(String));

function names(indexes:number[]) {
  return indexes.map(index=>"ABC"[index]).join(" + ");
}

function plot(values:number[],max:number) {
  return values.map((value,i)=>(i?"L":"M")+(i*600/(monthLimit-1)).toFixed(2)+" "+(210-value/max*196).toFixed(2)).join("");
}

function OwnershipResults({ model, months, setMonths, currency, en }:{
  model:ModelComparison; months:number; setMonths:(n:number)=>void; currency:Currency; en:boolean;
}) {
  const language=en?1:0;
  const t=(pl:string,eng:string)=>en?eng:pl;
  const { current,plans,sequence,periods }=model;
  const fmt=new Intl.NumberFormat(en?"en-GB":"pl-PL",{style:"currency",currency,currencyDisplay:"code",minimumFractionDigits:0,maximumFractionDigits:2});
  const price=(n:number)=>fmt.format(n/100);
  const max=Math.max(1,...sequence[monthLimit-1].amounts);
  const left=(months-1)*600/(monthLimit-1);
  const move=(event:PointerEvent<SVGSVGElement>)=>{
    const rect=event.currentTarget.getBoundingClientRect();
    const fraction=Math.min(1,Math.max(0,(event.clientX-rect.left)/rect.width));
    setMonths(1+Math.round(fraction*(monthLimit-1)));
  };
  return <section className="cost-results" aria-label={t("Porównanie kwot","Cost comparison")}>
    <div aria-live="polite" aria-atomic="true" className="cost-highlight">
      <div>
        <span>{t("Miesiąc","Month")} {months} · {current.best.length===1 ? t("Najniższy koszt","Lowest total") : t("Ten sam koszt minimalny","Tied for lowest cost")} {names(current.best)}</span>
        <strong>{price(current.low)}</strong>
      </div>
      <div>
        <span>{t("Różnica między skrajnymi ofertami","Gap between highest and lowest")}</span>
        <strong>{price(current.spread)}</strong>
      </div>
    </div>
    <div className="cost-lines">
      <h3>{t("Łączny koszt przy zakończeniu po wybranym miesiącu","Total cost if the contract ends after the selected month")}</h3>
      <p>{t("Wskaż miesiąc na wykresie lub przesuń suwak.","Select a month on the chart or move the slider.")}</p>
      <svg viewBox="0 0 600 224" preserveAspectRatio="none" aria-hidden="true"
        onPointerDown={event=>{
          if (!event.isPrimary || event.button!==0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          move(event);
        }}
        onPointerMove={event=>{ if(event.currentTarget.hasPointerCapture(event.pointerId)) move(event); }}>
        {[14,63,112,161,210].map(y=><line key={y} x1={0} y1={y} x2={600} y2={y} stroke="#ffffff22" vectorEffect="non-scaling-stroke" />)}
        {plans.map((_,k)=><path key={k} className={"cost-"+k} d={plot(sequence.map(month=>month.amounts[k]),max)}
          fill="none" stroke="currentColor" strokeDasharray={["","8 4","2 5"][k]} strokeWidth={2.6} vectorEffect="non-scaling-stroke" />)}
        <line x1={left} x2={left} y1="0" y2="224" stroke="#FFFFFF88" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
        {current.amounts.map((v,k)=><circle key={k} cx={left} cy={210-v/max*196} r={5} className={"cost-"+k} stroke="#111" fill="currentColor" />)}
      </svg>
      <input type="range" min="1" max={monthLimit} step="1" value={months} aria-label={t("Miesiąc porównania","Comparison month")}
        aria-valuetext={t("Miesiąc ","Month ")+months} onChange={event=>setMonths(Number(event.target.value))} />
      <div className="cost-labels"><span>1</span><span>{t("Miesiąc","Month")} {months}</span><span>{monthLimit}</span></div>
    </div>
    <ul className="cost-plans">{plans.map((plan,k)=><li className={"cost-"+k} key={k}>
      <span>{ownershipNames[k][language]}</span><strong>{price(current.amounts[k])}</strong>
      <small>{price(plan.monthly)} {t("miesięcznie","per month")}</small>
    </li>)}</ul>
    <div className="cost-periods">
      <h3>{t("Kiedy zmienia się najtańszy wariant?","When does the lowest-cost option change?")}</h3>
      <p>{t("Wybierz przedział, żeby sprawdzić jego pierwszy miesiąc.","Choose an interval to see the figures for its first month.")}</p>
      <div>{periods.map(({from,to,best})=><button type="button" key={from} aria-pressed={from<=months&&months<=to}
        onClick={()=>setMonths(from)}>
        {t("Mies.","Mo.")} {from===to ? from : from+"–"+to} · {names(best)}
      </button>)}</div>
    </div>
  </section>;
}

export function OwnershipPlanner({en}:{en:boolean}) {
  const id=useId();
  const t=(pl:string,eng:string)=>en?eng:pl;
  const i=en?1:0;
  const [values,setValues]=useState(initial);
  const [months,setMonths]=useState(36);
  const [people,setPeople]=useState("12");
  const [currency,setCurrency]=useState<Currency>("PLN");
  const [status,setStatus]=useState<""|"busy"|"error">("");
  const offers=values.map(plan=>plan.map(n=>readParameter(n,2)));
  const seats=readParameter(people,0);
  const seatError=!Number.isFinite(seats)||seats<1||seats>seatLimit;
  const model=compareOwnership(offers,seats,months);
  const download=async()=>{
    if(!model || status==="busy")return;
    setStatus("busy");
    try {
      const { ownershipWorkbook }=await import("@/lib/ownership-book");
      const data=ownershipWorkbook(offers,seats,months,currency,en);
      const blob=new Blob([new Uint8Array(data)],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
      const url=URL.createObjectURL(blob);
      const link=document.createElement("a");
      link.download=t("porownanie-ofert","software-comparison")+"-"+currency+"-"+months+".xlsx";
      link.href=url;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(()=>URL.revokeObjectURL(url),60000);
      setStatus("");
    } catch { setStatus("error"); }
  };
  return <section className="resource-card cost-planner" aria-labelledby={id}>
    <h2 id={id}>{t("Porównaj trzy oferty","Compare three quotes")}</h2>
    <p>{t("Zacznij od przykładu lub wpisz własne kwoty netto. Wartości są umowne i zostają w tej karcie do chwili pobrania pliku.",
      "Start with the example or use your own figures before tax. The sample amounts are illustrative. Your inputs stay in this tab until you download a copy.")}</p>
    <div className="cost-options">
      <label>{t("Liczba użytkowników","Users")}
        <input type="text" inputMode="numeric" autoComplete="off" maxLength={8} value={people}
          onChange={event=>setPeople(event.target.value)} aria-invalid={seatError} aria-describedby={seatError?id+"-seats":undefined}/>
        {seatError&&<small id={id+"-seats"}>{t("Podaj liczbę całkowitą od 1 do 10 000.","Enter a whole number from 1 to 10,000.")}</small>}
      </label>
      <label>{t("Wspólna waluta","Currency")}
        <select value={currency} onChange={event=>setCurrency(event.target.value as Currency)} aria-describedby={id+"-unit"}>
          {currencies.map(code=><option key={code}>{code}</option>)}
        </select>
      </label>
      <div>
        <span>{t("Okres w miesiącach","Months")}</span>
        <div className="cost-switch">{[12,24,36,60].map(n=><button key={n} type="button" aria-pressed={months===n} onClick={()=>setMonths(n)}>{n}</button>)}</div>
      </div>
    </div>
    <p id={id+"-unit"} className="cost-unit">{t("Zmiana waluty zmienia tylko oznaczenie. Użyj tego samego kursu dla wszystkich kwot.",
      "Changing the currency only relabels the figures. Convert all amounts at the same exchange rate before entering them.")}</p>
    <fieldset className="cost-inputs">
      <legend>{t("Koszty każdej oferty","Costs for each quote")}</legend>
      <div className="cost-header" aria-hidden="true">
        <span>{t("Kwoty netto","Before tax")} · {currency}</span>
        {ownershipNames.map((name,k)=><span key={k} className={"cost-"+k}>{name[i]}</span>)}
      </div>
      {costLabels.map((label,j)=><div className="cost-inputrow" key={j}>
        <span>{label[i]}</span>
        {offers.map((offer,k)=>{
          const invalid=!Number.isFinite(offer[j])||offer[j]<0||offer[j]>feeLimit;
          return <label key={k} className={"cost-"+k}>
            <span aria-hidden="true">{ownershipNames[k][i]}</span>
            <input type="text" autoComplete="off" maxLength={18} inputMode="decimal" value={values[k][j]}
              aria-label={ownershipNames[k][i]+", "+label[i]+" ("+currency+")"} aria-invalid={invalid} aria-describedby={invalid?id+"-fee":undefined}
              onChange={event=>setValues(values.map((v,n)=>n===k ? v.map((s,m)=>m===j ? event.target.value : s) : v))} />
          </label>;
        })}
      </div>)}
    </fieldset>
    {model ? <OwnershipResults model={model} months={months} setMonths={setMonths} currency={currency} en={en}/> :
      <p role="status" id={id+"-fee"}>{t("Sprawdź zaznaczone pola. Kwoty mogą wynosić od 0 do 10 000 000 z maksymalnie dwoma miejscami po przecinku.",
        "Check the highlighted fields. Amounts must be between 0 and 10,000,000 with up to two decimal places.")}</p>}
    <div className="resource-controls">
      <button type="button" className="resource-primary" disabled={!model||status==="busy"} onClick={download}>
        {status==="busy"?t("Tworzę arkusz…","Preparing spreadsheet…"):t("Pobierz swoje porównanie • Excel","Download your comparison • Excel")}
      </button>
      <button type="button" onClick={()=>{setPeople("12");setMonths(36);setValues(initial());setCurrency("PLN");setStatus("");}}>
        {t("Przywróć przykład","Reset example")}
      </button>
    </div>
    {status==="error"&&<p role="alert">{t("Nie udało się pobrać pliku. Skorzystaj z przykładowego arkusza poniżej.",
      "The download failed. Use the example workbook below.")}</p>}
  </section>;
}
