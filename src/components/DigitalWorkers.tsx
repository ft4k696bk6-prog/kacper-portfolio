"use client";

import { useState } from "react";
import { CalendarDays, ClipboardList, MessageCircle, Package, RotateCcw } from "lucide-react";
import { trackAutomationContact } from "@/lib/lead-analytics";
import { baiEvent } from "@/lib/bai/analytics";
import { effort, minutesLimit, passEstimate, validWorkload, volumeLimit, workerTasks, type WorkerTask } from "@/lib/bai/planner";
import { outcomePath } from "@/content/bai-outcomes";
import { digitalEmployees } from "@/content/digital-employees";
import "./digital-workers.css";

const icons = { support: MessageCircle, sales: ClipboardList, orders: Package, booking: CalendarDays };

export function DigitalWorkers({ en }: { en: boolean }) {
  const page = digitalEmployees[en ? "en" : "pl"];
  const t = (pl: string, english: string) => en ? english : pl;
  const [task, select] = useState<WorkerTask>(workerTasks[0]);
  const [fields, edit] = useState<string[]>(() => workerTasks[0].initial.map(String));
  const [adjusted, adjust] = useState(false);
  function choose(next: WorkerTask) {
    select(next);
    edit(next.initial.map(String));
    adjust(false);
  }
  const numbers = fields.map(value => value.trim() ? Number(value) : NaN);
  const input = validWorkload(numbers) ? numbers : null;
  const result = input && effort(input);
  const hours = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return [h || !m ? h.toLocaleString(en ? "en-GB" : "pl-PL") + " h" : "", m ? m + " min" : ""].filter(Boolean).join(" ");
  };
  const labels = [
    t("Spraw na miesiąc", "Cases a month"),
    t("Teraz, min/sprawę", "Now, min/case"),
    t("Cel, min/sprawę", "Goal, min/case"),
  ];
  const url = (en ? "/en" : "") + "/b-ai/";
  return <header className="dw-hero">
    <div className="dw-copy">
      <div className="dw-kicker">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/bai/orbit.svg" alt="" width="34" height="34" />
        {t("B-AI na zamówienie", "Custom B-AI implementation")}
      </div>
      <h1>{page.h1}</h1>
      <p>{page.intro}</p>
      <div className="dw-links">
        <a href={url + "#contact"} onClick={() => trackAutomationContact("workers", "hero")}>{t("Indywidualna wycena", "Get a custom quote")}</a>
        <a href="#zastosowania">{t("Zobacz 6 zastosowań", "See 6 use cases")}</a>
        <a className="dw-outcomes-link" href={outcomePath("hub",en?"en":"pl")}>{t("Wybierz 10 konkretnych rezultatów", "Choose 10 specific outcomes")}</a>
      </div>
    </div>
    <section className="dw-planner" aria-labelledby="dw-time">
      <h2 id="dw-time">{t("Ile czasu zajmuje to zespołowi?", "How much time does it take?")}</h2>
      <div className="dw-tabs" role="group" aria-label={t("Wybierz zadanie", "Choose a task")}>
        {workerTasks.map(item => {
          const Icon = icons[item.id];
          return <button type="button" key={item.id} aria-pressed={task === item}
            onClick={() => { if (task !== item) choose(item); }}>
            <Icon size={18} aria-hidden />{item.name[en ? 1 : 0]}
          </button>;
        })}
      </div>
      <p className="dw-example">{task.outcome[en ? 1 : 0]}</p>
      <div className="dw-status">
        <span>{adjusted ? t("Twoje założenia", "Your assumptions") : t("Przykładowe dane", "Example figures")}</span>
        <button type="button" onClick={() => choose(task)}><RotateCcw size={14} aria-hidden />{t("Przywróć", "Reset")}</button>
      </div>
      <div className="dw-fields">
        {fields.map((value, i) => <label key={i}>
          <span>{labels[i]}</span>
          <input type="number" step={1} min={i === 2 ? 0 : 1} max={i === 0 ? volumeLimit : i === 1 ? minutesLimit : numbers[1] || minutesLimit}
            value={value} inputMode="numeric" aria-describedby={input ? undefined : "dw-warning"}
            onChange={event => {
              const next = event.currentTarget.value;
              edit(prev => prev.map((v, j) => i === j ? next : v));
              adjust(true);
            }} />
        </label>)}
      </div>
      <div className="dw-result" aria-live="polite" aria-atomic="true">
        {result ? <>
          <div className="dw-plot">
            <div><span>{t("Teraz", "Now")}</span><i aria-hidden/><strong>{hours(result.before)}</strong></div>
            <div><span>{t("Cel", "Goal")}</span><i aria-hidden style={{ width: result.after / result.before * 100 + "%" }}/><strong>{hours(result.after)}</strong></div>
          </div>
          <p><strong>{hours(result.difference)}</strong> {t("różnicy miesięcznie", "monthly difference")}</p>
        </> : <p id="dw-warning" role="alert">{t(
          "Wpisz liczby całkowite. Liczba spraw od 1 do 50 000, obecny czas od 1 do 180 min. Cel od zera do obecnego czasu.",
          "Use whole numbers. Enter 1 to 50,000 cases, 1 to 180 minutes now and a goal between zero and the current time."
        )}</p>}
      </div>
      <p className="dw-note">{t("Porównaj ten cel z wynikiem po wdrożeniu. Różnica to liczba spraw razy zmiana czasu obsługi.", "Compare this target with actual results after launch. The difference is case volume multiplied by the change in handling time.")}</p>
      <a className="dw-ask" href={url + "#ask-" + task.id} onClick={() => {
        if (input) passEstimate(task, input);
        baiEvent("bai_try", "workers");
      }}>
        <MessageCircle size={18} aria-hidden/>
        {input ? t("Użyj tych liczb w czacie B-AI", "Use these figures in B-AI chat") : t("Zapytaj B-AI bez liczb", "Ask B-AI without figures")}
      </a>
      <small>{t("Pytanie możesz zmienić przed wysłaniem.", "You can edit the question before sending.")}</small>
    </section>
  </header>;
}
