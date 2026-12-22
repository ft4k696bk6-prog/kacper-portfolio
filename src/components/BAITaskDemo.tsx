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

// These enquiries are fictional. Changing the source invalidates the previous review.
const enquiries = {
  Gmail: {
    pl: ["Potrzebujemy 12 ekspresów do dwóch biur. Kiedy można je zainstalować?", "Brakuje daty i podziału sprzętu między lokalizacje", "CRM · wycena instalacji dla dwóch biur", "Ustal termin i liczbę urządzeń w każdym biurze."],
    en: ["We need 12 coffee machines for two offices. When can you install them?", "Date and quantities per site are missing", "CRM · quote for two office installations", "Check the required date and the unit count at each office."],
  },
  Instagram: {
    pl: ["Czy filtr ze zdjęcia pasuje do mojego E7?", "Są dwie wersje mocowania", "CRM · dobór filtra do E7", "Poproś o oznaczenie wersji przed potwierdzeniem zakupu."],
    en: ["Will the filter in this photo fit my E7?", "There are two fittings", "CRM · match a filter to the E7", "Ask for the model revision before confirming the part."],
  },
  Facebook: {
    pl: ["Gdzie mogę oddać ekspres w sobotę?", "Brakuje lokalizacji", "CRM · przyjęcie do serwisu", "Ustal miejscowość i potwierdź godziny punktu."],
    en: ["Where can I drop off my machine on Saturday?", "The customer’s location is missing", "CRM · service intake", "Ask for their town and confirm the collection point’s hours."],
  },
  Allegro: {
    pl: ["Zamówiłem dwa zestawy, a dostałem jeden. Kiedy będzie drugi?", "Potrzebna jest weryfikacja zamówienia", "CRM · rozbieżność w dostawie", "Sprawdź liczbę paczek i potwierdź zawartość z magazynem."],
    en: ["I ordered two sets but only received one. When will the second arrive?", "The order needs checking", "CRM · delivery discrepancy", "Check the parcel count and verify contents with the warehouse."],
  },
};
const feeds = Object.keys(enquiries) as (keyof typeof enquiries)[];

export function BAITaskDemo({ lang, project = false }: { lang: AutomationLanguage; project?: boolean }) {
  const choices = project ? feeds : brands;
  const [source, setSource] = useState(choices[0]);
  const example = project ? enquiries[source as keyof typeof enquiries]?.[lang] : undefined;
  const ui = example ? {
    ...copy[lang],
    account: lang === "pl" ? "Skąd przyszło zapytanie?" : "Where did the enquiry come from?",
    instruction: example[0], quality: example[1], record: example[2], task: example[3],
    hint: lang === "pl" ? "Ćwiczenie na przykładowych wiadomościach. Zatwierdzenie zmienia tylko ten ekran." : "These are sample enquiries. Approving a task only changes this page.",
  } : copy[lang];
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
            <select className="rounded-lg border border-white/25 bg-[#161920] p-2 text-white" data-testid={project ? "crm-source" : undefined} value={source} onChange={(event) => {
              setSource(event.target.value);
              if (project) setOwner(["Allegro","Facebook"].includes(event.target.value) ? 1 : 0);
              setStage("brief");
            }}>
              {choices.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <p className="my-4 text-sm leading-6">{ui.instruction}</p>
          <button type="button" data-testid={project ? "crm-review" : undefined} className="min-h-11 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black" onClick={() => setStage("review")}>{ui.run}</button>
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
              <button type="button" data-testid={project ? "crm-approve" : undefined} disabled={stage === "approved"} className="mt-4 min-h-11 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black disabled:opacity-55" onClick={() => setStage("approved")}>{ui.approve}</button>
            </div>
          )}
          <p role="status" className="mt-3 flex items-start gap-2 text-sm text-white/85">
            {stage === "approved" && <><Check size={18} className="shrink-0" aria-hidden="true" />{ui.done} {ui.teams[owner]} ({source}).</>}
          </p>
        </div>
      </div>
      <p className="mt-4 text-xs leading-5 text-white/65">{ui.hint}</p>
    </div>
  );
}
