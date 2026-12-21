"use client";

import { useId, useState } from "react";
import { RotateCcw } from "lucide-react";
import { finishes, sampleOrder, wardrobeEstimate, type Finish, type SampleOrder } from "@/lib/sample-quote";

const palettes: Record<Finish, string[]> = {
  linen: ["#eee8dc", "#cdc5b9", "#8d8479"],
  oak: ["#e8c99e", "#c89a66", "#825936"],
  graphite: ["#87898b", "#54575c", "#34373a"]
};

function Wardrobe({ order }: { order: SampleOrder }) {
  const { width, height, finish } = order;
  const fill = useId();
  const [light, middle, shadow] = palettes[finish];
  const w = width * .8, h = height * .8, depth = 46, n = Math.ceil(width / 60);
  const x = 200 - (w + depth) / 2, y = 273 - h;
  return <svg viewBox="0 0 400 326" aria-hidden="true" focusable="false" className="estimate-figure">
    <defs>
      <linearGradient id={fill} x1="0%" y1="0%" x2="105%" y2="15%">
        <stop stopColor={light}/><stop offset="1" stopColor={middle}/>
      </linearGradient>
    </defs>
    <g transform={'translate(' + x + ' ' + y + ')'} strokeLinejoin="round">
      <path d={'M0 '+h+' l46 -20 h'+w+' l36 13 -46 19 Z'} fill="#000" opacity=".38"/>
      <path d={'M0 0 l46 -20 h'+w+' l-46 20Z'} fill={light} stroke="#ffffff90"/>
      <path d={'M'+w+' 0 l46 -20 v'+h+' l-46 20 Z'} stroke={shadow} fill={shadow}/>
      <rect width={w} height={h} fill={shadow}/>
      {Array.from({ length:n }, (_, i) => <g key={i} transform={'translate(' + i * w / n + ' 0)'}>
        <rect x={.6} width={w/n-1.2} height={h-6} fill={'url(#'+fill+')'}/>
        {finish === "oak" && Array.from({length:7},(_,j) =>
          <path key={j} stroke="#542f17" opacity=".115" fill="none" strokeWidth={.55}
            d={'M'+((j+1)*w/n/8)+' 0 q'+((j%3)-1)*2+' '+ h/3+' 0 '+(h-6)}/>)}
        <rect x={i%2===0?w/n-5:3} y={h*.48} rx=".7" width="1.8" height={h*.19} fill="#272019"/>
      </g>)}
      <g stroke="#cbb58e" strokeWidth="1" opacity=".75">
        <path d={'M0 '+(h+14)+' v9 m0 -4.5 h'+w+' m0 -4.5 v9'}/>
        <path d={'M-15 0 h-9 m4.5 0 v'+h+' m-4.5 0 h9'}/>
      </g>
      <g fill="#f3e0c1" fontSize="14" fontFamily="inherit" textAnchor="middle">
        <text x={w/2} y={h+39}>{width} cm</text>
        <text transform={'translate(-29 '+h/2+') rotate(-90)'}>{height} cm</text>
      </g>
    </g>
  </svg>;
}

export function ExampleQuote({ en }: { en: boolean }) {
  const [order, set] = useState(sampleOrder);
  const result = wardrobeEstimate(order);
  const fmt = new Intl.NumberFormat(en ? "en-GB" : "pl-PL", { maximumFractionDigits: 2 });
  const price = (amount: number) => fmt.format(amount) + (en ? " PLN" : " zł");
  const t = (pl: string, english: string) => en ? english : pl;
  const slider = (key: "width" | "height", label: string, min: number, max: number) =>
    <label className="estimate-slider">
      <span>{label}</span><strong aria-hidden="true">{order[key]} cm</strong>
      <input type="range" min={min} max={max} step="5" value={order[key]}
        aria-valuetext={order[key] + " cm"} onChange={event => set({ ...order, [key]: Number(event.target.value) })}/>
    </label>;
  return <section id="demo" className="svc-related estimate" aria-labelledby="estimate-heading">
    <p className="svc-over">{t("Konfigurator produktu", "Product configurator")}</p>
    <h2 id="estimate-heading">{t("Wypróbuj wycenę szafy na wymiar", "Try a fitted wardrobe estimate")}</h2>
    <p>{t("Zmień wymiary, wykończenie i montaż. Stawki są przykładowe. Pokazują, jak działa kalkulator w sklepie meblowym.",
      "Change the dimensions, finish and installation. The sample rates illustrate how a furniture shop could quote an order.")}</p>
    <div className="estimate-box">
      <div className="estimate-preview">
        <Wardrobe order={order}/>
        <div className="estimate-amount" role="status" aria-atomic="true">
          <span>{result ? t("Przykładowa cena brutto", "Sample price including tax") : t("Poza cennikiem", "Outside the price list")}</span>
          <strong>{result ? price(result.total) : t("Wycena indywidualna", "Manual quote needed")}</strong>
        </div>
      </div>
      <div className="estimate-form">
        {slider("width",t("Szerokość","Width"),100,340)}
        {slider("height",t("Wysokość","Height"),180,280)}
        <fieldset><legend>{t("Wykończenie", "Finish")}</legend>
          <div className="estimate-finishes">{(Object.keys(finishes) as Finish[]).map(key =>
            <button type="button" key={key} aria-pressed={key === order.finish} onClick={() => set({ ...order, finish: key })}>
              <span style={{ backgroundColor: palettes[key][1] }}/>{finishes[key].label[en?1:0]}
            </button>
          )}</div>
        </fieldset>
        <label className="estimate-check">
          <input type="checkbox" checked={order.installation} onChange={event => set({...order, installation:event.target.checked})}/>
          {t("Montaż", "Installation")} (+{price(450)})
        </label>
        <div className="estimate-math">
          {result ? <p>{fmt.format(result.area)} m² × {price(result.rate)}/m²{result.fitting ? " + " + price(result.fitting) : ""} = <strong>{price(result.total)}</strong></p>
            : <p>{t("Powyżej 300 cm szerokości lub 260 cm wysokości sprzedawca musi potwierdzić konstrukcję i koszt.",
              "Above 300 cm wide or 260 cm high, a sales rep needs to confirm the construction and cost.")}</p>}
          <button type="button" onClick={() => set(sampleOrder)}><RotateCcw aria-hidden="true" size={16}/> {t("Przywróć przykład","Reset example")}</button>
        </div>
      </div>
    </div>
    <p className="estimate-caption">{t("W Twojej firmie ustalimy, które warianty można wycenić od razu. Przy nietypowym zleceniu handlowiec może dostać wymiary i wybór klienta do sprawdzenia.",
      "We agree which combinations your business can price instantly. For unusual orders, a sales rep can review the measurements and choices before quoting.")}</p>
  </section>;
}
