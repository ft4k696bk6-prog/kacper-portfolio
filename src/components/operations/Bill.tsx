"use client"
import { useState } from "react"
import { ArrowRight } from "lucide-react"
import { operationPath, type Region } from "@/content/operations"
import { languages } from "./workflow"

// Hold the old rate fixed when explaining volume. The rate change includes
// its interaction with the new quantity, to reconcile every cent on the bill.
export function Bill({lang}:{lang:Region}){
  const en=lang==="en",t=languages(en)
  const [quantity,change]=useState(120)
  const [price,set]=useState(1050)
  const usage=(quantity-100)*1000,rate=quantity*(price-1000),sum=usage+rate
  const currency=(n:number)=>new Intl.NumberFormat(en?"en-GB":"pl-PL",{minimumFractionDigits:n%100?2:0,maximumFractionDigits:2}).format(n/100)+(en?" PLN":" zł")
  const part=(n:number)=>(sum?n/sum*100:0)+"%"
  return <section className="work-bill">
    <div><h2>{t("Skąd wyższy rachunek?","Why did our bill go up?")}</h2><span>{t("Przykład","Example")}</span></div>
    <p>{t("Wcześniej 100 usług po 10 zł. Zmień wartości.","Previously 100 units at PLN 10. Try adjusting the figures.")}</p>
    <div role="status" aria-atomic="true" className="work-extra">
      <strong data-testid="change-cost" data-extra={sum}>+{currency(sum)}</strong>
      <span>+{new Intl.NumberFormat(en?"en-GB":"pl-PL",{maximumFractionDigits:2}).format(sum/1000)}%</span>
    </div>
    <div className="work-stripe" aria-hidden="true"><i style={{width:part(usage)}}/><i style={{width:part(rate)}}/></div>
    <label><span><b>{t("Liczba usług","Units")} · {quantity}</b>+{currency(usage)}</span>
      <input type="range" min={100} max={160} value={quantity} data-testid="work-volume"
        aria-label={t("Obecna liczba usług","Current volume")} onChange={e=>change(Number(e.target.value))}/></label>
    <label><span><b>{t("Stawka","Unit price")} · {currency(price)}</b>+{currency(rate)}</span>
      <input type="range" min={1000} max={1200} step={5} value={price} data-testid="work-unit"
        aria-label={t("Cena jednej usługi","Current unit price")} aria-valuetext={currency(price)} onChange={e=>set(Number(e.target.value))}/></label>
    <a href={operationPath(lang,"spend")}>{t("Prześledź zmianę kosztów","Review the cost breakdown")}<ArrowRight aria-hidden="true"/></a>
  </section>
}
