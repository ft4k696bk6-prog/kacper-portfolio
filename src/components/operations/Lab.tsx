"use client"
import { useState, useRef } from "react"
import { baiEvent } from "@/lib/bai/analytics"
import { ChevronRight, CircleCheck, Download, Pause, RefreshCcw, ScanSearch } from "lucide-react"
import { priceTime, labNotes, costingLabels } from "@/lib/operating-cost"
import { workflowIndex, type AreaKey, type Region } from "@/content/operations"
import { stories } from "@/content/operating-stories"
import { languages } from "./workflow"
import { symbol } from "./Directory"

type Props={lang:Region;id:AreaKey}
export function TestDesk({lang,id}:Props){
  const en=lang==="en",t=languages(en),story=stories[id][lang]
  const [picked,select]=useState(0)
  const {verdict,input,reaction}=story.trials[picked]
  const Signal={pass:CircleCheck,hold:Pause,check:ScanSearch}[verdict]
  const result={pass:t("Dalej","Proceed"),hold:t("Wstrzymaj","Hold"),check:t("Do sprawdzenia","Review")}[verdict]
  const Icon=symbol[id]
  const labels=[t("Dane","Input"),"B-AI",t("Decyzja","Decision")]
  return <section className="work-lab" data-state={verdict} data-testid="work-sim">
    <div className="work-test-title"><h2>{t("Sprawdź scenariusz","Test a scenario")}</h2><span>{t("Dane przykładowe","Sample data")}</span></div>
    <div className="work-picks" role="group" aria-label={t("Zmień dane przykładowe","Change sample data")}>
      {story.trials.map(({label,verdict:key},i)=><button type="button" key={key} data-testid={"trial-"+key}
        aria-pressed={i===picked} onClick={()=>{if(i!==picked)baiEvent('bai_work_trial');select(i)}}>{label}</button>)}
    </div>
    <div className="work-thread" aria-hidden="true">
      <div><span><Icon/></span>{labels[0]}</div><i/>
      <div><span className="work-orbit"/>{labels[1]}</div><i/>
      <div><span><Signal/></span>{labels[2]}</div>
    </div>
    <div aria-live="polite" aria-atomic="true">
      <div key={verdict} className="work-decision">
        <p>{input}</p>
        <div data-testid="outcome"><strong><Signal aria-hidden="true"/>{result}</strong><p>{reaction}</p></div>
      </div>
    </div>
    <noscript>{story.trials.slice(1).map(r=><p key={r.label}><b>{r.label}</b> {r.input} {r.reaction}</p>)}</noscript>
  </section>
}

export function Measure({lang,id}:Props){
  const en=lang==="en",t=languages(en),story=stories[id][lang]
  const init=()=>[...workflowIndex[id].sample,0,0,0].map(n=>en?String(n):String(n).replace(".",","))
  const [values,set]=useState(init)
  const started=useRef(false)
  const result=priceTime(values)
  const number=(n:number)=>new Intl.NumberFormat(en?"en-GB":"pl-PL",{maximumFractionDigits:2}).format(n)
  const money=(n:number)=>number(n)+(en?" PLN":" zł")
  function download(){
    const a=document.createElement("a")
    a.href=URL.createObjectURL(new Blob(["\ufeff"+labNotes(id,lang,story,values)],{type:"text/plain;charset=utf-8"}))
    a.download="B-AI-"+id+"-"+lang+".txt"
    a.click()
    baiEvent('bai_plan_download')
    setTimeout(()=>URL.revokeObjectURL(a.href),10000)
  }
  return <section className="work-unit work-calc" id="cost" data-testid="work-math">
    <div className="work-intro">
      <div><p className="work-kicker">{t("Kalkulator","Calculator")} · PLN</p>
        <h2>{t("Ile dziś kosztuje ten proces?","What does the work cost today?")}</h2></div>
      <p>{t("Zmień przykładowe wartości. W czasie po zmianie uwzględnij też kontrolę i poprawki. Kwoty wpisujesz lokalnie, bez wysyłania danych.","Edit the sample figures. Include review and rework in the target time. Your inputs stay on this device.")}</p>
    </div>
    <div className="work-columns">
      <div className="work-fields">
        {costingLabels(en).map((question,index)=><label key={index}>
          <span>{question}</span><input inputMode={index?"decimal":"numeric"} type="text" maxLength={14} autoComplete="off"
            value={values[index]} data-testid={"calc-"+index} onChange={e=>{
              if(!started.current){started.current=true;baiEvent('bai_calc_start')}
              set(values.map((v,i)=>i===index?e.target.value:v))
            }}/>
        </label>)}
        <button type="button" className="work-reset" onClick={()=>set(init())} data-testid="calc-reset"><RefreshCcw aria-hidden="true"/>{t("Przywróć przykład","Reset example")}</button>
      </div>
      <div className="work-summary">
        <div role="status" aria-atomic="true">
          {result?<><h3>{t("Czas odzyskany miesięcznie","Monthly hours released")}</h3>
            <strong>{number(result.hours)} {t("godz.","h")}</strong>
            <dl>
              <div><dt>{t("Koszt pracy dziś","Current labour cost")}</dt><dd>{money(Number(values[0].replace(",","."))*Number(values[1].replace(",","."))*Number(values[3].replace(",","."))/60)}</dd></div>
              <div><dt>{t("Wartość zmiany czasu","Value of time difference")}</dt><dd>{money(result.labour)}</dd></div>
              <div><dt>{t("Zmiana gotówki na miesiąc","Monthly cash benefit")}</dt><dd>{money(result.cash)}</dd></div>
              <div><dt>{t("Zwrot z wydatku","Cash payback")}</dt>
                <dd data-testid="payback" data-months={result.months??""}>{result.months===null?t("Brak nadwyżki","No surplus"):
                  result.months===0?t("Bez nakładu","No outlay"):number(result.months)+t(" mies."," mo.")}</dd></div>
            </dl></>:
            <p data-testid="cost-invalid">{t("Uzupełnij wszystkie pola. Liczba spraw musi być dodatnia i całkowita. W pozostałych polach podaj zero lub liczbę dodatnią z maksymalnie dwoma miejscami po przecinku.","Complete all fields. Use a positive whole number of cases. Other entries must be zero or positive with up to two decimals.")}</p>}
        </div>
        <p>{t("Do zwrotu liczymy wydatki, które rzeczywiście znikną, pomniejszone o utrzymanie. Wartość czasu pokazujemy osobno. Po wdrożeniu porównaj te założenia z rzeczywistymi danymi.","Payback uses spending you can eliminate, less running costs. Staff time is shown separately. Check these assumptions against actual results after launch.")}</p>
        <button className="work-pill light" type="button" onClick={download} data-testid="work-plan"><Download aria-hidden="true"/>{t("Pobierz plan pomiaru","Download measurement plan")}</button>
      </div>
    </div>
    <details className="work-equation"><summary><ChevronRight aria-hidden="true"/>{t("Jak liczymy wynik?","How is this calculated?")}</summary>
      <p>{t("Liczba spraw × różnica minut ÷ 60 daje zmianę czasu w godzinach. Mnożymy ją przez pełny koszt godziny. Okres zwrotu to koszt uruchomienia podzielony przez dodatnią miesięczną zmianę gotówki, zaokrąglony w górę. Zakładamy stałą skalę pracy i pełne miesiące. Koszty wdrożenia wymagają wyceny.","Multiply monthly volume by minutes saved and divide by 60. Multiply those hours by the full hourly cost. Divide setup costs by positive monthly cash benefit, rounded up to whole months. The model assumes stable volume throughout. Implementation costs need a separate quote.")}</p>
    </details>
  </section>
}
