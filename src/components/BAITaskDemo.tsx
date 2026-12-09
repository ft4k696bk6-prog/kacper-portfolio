"use client";

import { useState } from "react";
import { ArrowDown, Check, ClipboardList, Database, Sparkles } from "lucide-react";
import type { AutomationLanguage } from "@/content/automation-routes";

const brands = ["StarCars", "Re-Energy System", "Cardevo", "Bernecki.dev"];
const copy = {
  pl: {
    title: "Polecenie do B-AI",
    badge: "Symulacja · dane przykładowe",
    account: "Wybierz markę",
    instruction: "Przejrzyj nowe zapytanie. Przygotuj wpis do CRM i zadanie dla osoby z zespołu.",
    run: "Przygotuj podsumowanie i zadanie",
    quality: "Kontrola · brakuje terminu realizacji",
    record: "CRM · nowe zapytanie do uzupełnienia",
    task: "Zadanie · skontaktuj się i ustal termin",
    owner: "Osoba odpowiedzialna",
    teams: ["Zespół sprzedaży", "Zespół obsługi"],
    approve: "Zatwierdź przykładowe zadanie",
    done: "Zadanie w symulacji przypisano do",
    idle: "Po przygotowaniu wybierzesz opiekuna i zatwierdzisz zadanie.",
    hint: "Ten przykład nie łączy się z CRM ani z zespołami marek.",
  },
  en: {
    title: "Instruction to B-AI",
    badge: "Simulation · sample data",
    account: "Choose a brand",
    instruction: "Review a new enquiry. Prepare a CRM entry and a task for a teammate.",
    run: "Prepare summary and task",
    quality: "Review · delivery date is missing",
    record: "CRM · incomplete new enquiry",
    task: "Task · contact the customer to confirm timing",
    owner: "Task owner",
    teams: ["Sales team", "Customer service team"],
    approve: "Approve sample task",
    done: "In this simulation the task was assigned to",
    idle: "Choose a task owner and approve the task after review.",
    hint: "This example has no connection to a CRM or the teams listed.",
  },
};

export function BAITaskDemo({ lang }: { lang: AutomationLanguage }) {
  const ui = copy[lang];
  const [brand, setBrand] = useState(brands[0]);
  const [owner, setOwner] = useState(0);
  const [stage, setStage] = useState<"brief" | "review" | "approved">("brief");
  return (
    <div className="rounded-2xl border border-white/15 bg-[#111217] p-4 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{ui.title}</h3>
        <p className="text-xs text-white/65">{ui.badge}</p>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-white/15 p-4">
          <label className="grid gap-2 text-sm text-white/75">{ui.account}
            <select className="rounded-lg border border-white/25 bg-[#161920] p-2 text-white" value={brand} onChange={(event) => {
              setBrand(event.target.value);
              setStage("brief");
            }}>
              {brands.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <p className="my-4 text-sm leading-6">{ui.instruction}</p>
          <button type="button" className="min-h-11 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black" onClick={() => setStage("review")}>{ui.run}</button>
        </div>
        <div className="min-w-0 rounded-xl border border-white/15 bg-[#181a21] p-4">
          {stage === "brief" ? <p className="text-sm leading-6 text-white/75">{ui.idle}</p> : (
            <div className="bai-result-enter">
              <ol className="space-y-2 text-sm">
                <li className="flex items-center gap-2"><Sparkles size={16} aria-hidden="true" /> {ui.quality}</li>
                <li><ArrowDown size={16} aria-hidden="true" /></li>
                <li className="flex items-center gap-2"><Database size={16} aria-hidden="true" /> {ui.record}</li>
                <li className="flex items-center gap-2"><ClipboardList size={16} aria-hidden="true" /> {ui.task}</li>
              </ol>
              <label className="mt-4 grid gap-2 text-sm text-white/75">{ui.owner}
                <select className="rounded-lg border border-white/25 bg-[#161920] p-2 text-white" value={owner} onChange={(event) => {
                  setOwner(Number(event.target.value));
                  setStage("review");
                }}>
                  {ui.teams.map((team, index) => <option key={team} value={index}>{team}</option>)}
                </select>
              </label>
              <button type="button" disabled={stage === "approved"} className="mt-4 min-h-11 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black disabled:opacity-55" onClick={() => setStage("approved")}>{ui.approve}</button>
            </div>
          )}
          <p role="status" className="mt-3 flex items-start gap-2 text-sm text-white/85">
            {stage === "approved" && <><Check size={18} className="shrink-0" aria-hidden="true" />{ui.done} {ui.teams[owner]} ({brand}).</>}
          </p>
        </div>
      </div>
      <p className="mt-4 text-xs leading-5 text-white/65">{ui.hint}</p>
    </div>
  );
}
