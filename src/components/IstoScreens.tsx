"use client";

import { useState } from "react";
import Image from "next/image";

const shots = ["start","menu","choices"];
export function IstoScreens({ en }: { en: boolean }) {
  const [step, setStep] = useState(0);
  const [device, setDevice] = useState<"auto" | "390" | "1440">("auto");
  const t = (pl: string, english: string) => en ? english : pl;
  const labels = [t("Strona główna","Home"), t("Menu i koszyk","Menu and basket"), t("Wybór opcji","Meal options")];
  const alts = [
    t("Isto Kebab w Jabłonce. Przyciski Zamów, Zadzwoń i Menu obok zdjęcia dania.", "Isto Kebab in Jabłonka. Order, call and menu actions beside a photograph of the dish."),
    t("Menu Isto Kebab z cenami zestawów, koszykiem i informacją o dostępności zamówień.", "The Isto menu with meal prices, the basket and online ordering availability."),
    t("Konfiguracja zestawu. Wybór mięsa, rozmiaru, sosu i napoju przed dodaniem do koszyka.", "Meal options include meat, size, sauce and a drink before adding the item to the basket."),
  ];
  const shot = (size: string) => "/images/projects/isto/" + size + "-" + shots[step] + ".jpg";
  return <section className="isto-screens" aria-label={t("Zrzuty strony Isto Kebab", "Isto Kebab website screenshots")}>
    <div className="resource-controls">
      <div role="group" aria-label={t("Etap zamówienia","Order step")}>
        {labels.map((text,i)=><button key={text} type="button" onClick={()=>setStep(i)} aria-pressed={i===step}>{text}</button>)}
      </div>
      <label>{t("Widok","View")}
        <select value={device} onChange={event=>setDevice(event.target.value as typeof device)}>
          <option value="auto">{t("Automatyczny","Automatic")}</option>
          <option value="390">{t("Telefon","Mobile")}</option>
          <option value="1440">{t("Komputer","Desktop")}</option>
        </select>
      </label>
    </div>
    <figure className="isto-figure" data-device={device}>
      <picture>
        {device === "auto" && <source media="(max-width:680px)" srcSet={shot("390")} width="780" height="1688"/>}
        <Image src={shot(device === "390" ? "390" : "1440")} alt={alts[step]} unoptimized priority
          width={device === "390" ? 780 : 1440} height={device === "390" ? 1688 : 900}/>
      </picture>
      <figcaption>
        <span aria-live="polite">{step+1}/3 · {labels[step]} · {t("Isto Kebab, grudzień 2026","Isto Kebab, December 2026")}</span>
        <a href={shot("390")} target="_blank" rel="noopener noreferrer">{t("Pełny ekran telefonu","Full mobile screenshot")}</a>
        <a href={shot("1440")} target="_blank" rel="noopener noreferrer">{t("Pełny ekran komputera","Full desktop screenshot")}</a>
      </figcaption>
    </figure>
  </section>;
}
