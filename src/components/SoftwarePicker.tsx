"use client";

import { useState } from "react";
import Link from "next/link";
import { servicePath, type ServiceKey } from "@/content/service-routes";

type Suggestion = [route: ServiceKey, plTitle: string, enTitle: string, plDetail: string, enDetail: string];
const tasks: { label: string[]; existing: Suggestion; fresh: Suggestion }[] = [
  {
    label: ["Obsługa zapytań", "Customer enquiries"],
    existing: ["wdrozenie-crm", "Uporządkuj obecny CRM", "Configure your CRM",
      "Przejdźmy przez jedno zgłoszenie od formularza do oddzwonienia. Sprawdzimy zapis, opiekuna i termin kontaktu.",
      "Follow one enquiry from submission to callback. We’ll check that it was saved, assigned and given a follow-up date."],
    fresh: ["aplikacja-zamiast-excela", "Zacznij od wspólnej listy", "Start with one shared list",
      "Zanim zamówisz cały system, sprawdźmy na kilku zgłoszeniach, kto przejmuje sprawę i kiedy przekazuje ją dalej.",
      "Use a handful of enquiries to agree who owns each case and what triggers a handover before buying a full system."]
  },
  {
    label: ["Wyceny i oferty", "Quotes and proposals"],
    existing: ["program-do-ofertowania", "Sprawdź jedną wycenę", "Recreate one quote",
      "Porównamy ofertę handlowca z wynikiem z cennika. Osobno sprawdzimy rabat, który wymaga zgody.",
      "Compare a rep’s quote with the result from your price list. Test a discount requiring approval as a separate case."],
    fresh: ["kalkulator-wyceny-na-strone", "Pokaż klientowi szacunek", "Offer a price estimate",
      "Ustalmy trzy parametry wpływające na cenę i przypadek, w którym klient powinien poprosić o kontakt.",
      "Choose three inputs that affect the price and one exception where a customer should request a call."]
  },
  {
    label: ["Zamówienia", "Orders"],
    existing: ["integracje-api", "Połącz sklep i magazyn", "Connect orders and stock",
      "Na jednym zamówieniu sprawdzimy aktualizację stanu, ponowienie płatności i powtórne powiadomienie.",
      "Use one order to check a stock update, a payment retry and a duplicate notification."],
    fresh: ["sklepy-internetowe", "Sprawdź pierwsze zamówienie", "Test the first checkout",
      "Zaczniemy od jednego produktu, płatności, wysyłki i zwrotu. Potem rozszerzymy ofertę na cały katalog.",
      "Start with one product, payment, dispatch and return. Then expand the tested journey across your catalogue."]
  },
  {
    label: ["Produkt cyfrowy", "A digital product"],
    existing: ["dokonczenie-aplikacji", "Sprawdź, co da się zachować", "Review the existing app",
      "Odtworzymy jedną blokadę i porównamy koszt naprawy z wymianą wadliwego modułu.",
      "Reproduce one blocker and compare fixing it with replacing the failing module."],
    fresh: ["mvp-dla-startupow", "Przetestuj jedną funkcję", "Test one product feature",
      "Zaprośmy pierwszego użytkownika do wykonania zadania, które zdecyduje o kolejnej inwestycji.",
      "Give an early user the task that will tell you whether another investment is worthwhile."]
  }
];

export function SoftwarePicker({ en }: { en: boolean }) {
  const [task, select] = useState(0);
  const [existing, change] = useState(true);
  const [key, pl, english, desc, detail] = tasks[task][existing ? "existing" : "fresh"];
  return <section className="svc-brief sw-choice" aria-labelledby="software-start">
    <h2 id="software-start">{en ? "Where should I start?" : "Od czego zacząć?"}</h2>
    <fieldset>
      <legend>{en ? "What are you working on?" : "Co chcesz usprawnić?"}</legend>
      <div>{tasks.map(({ label }, i) => <button key={i} type="button" aria-pressed={i === task} onClick={() => select(i)}>{label[en ? 1 : 0]}</button>)}</div>
    </fieldset>
    <fieldset>
      <legend>{en ? "Do you have software for it?" : "Masz już do tego system?"}</legend>
      <div>{[true, false].map(v => <button key={String(v)} type="button" aria-pressed={existing === v} onClick={() => change(v)}>
        {v ? (en ? "Yes" : "Tak") : (en ? "Starting fresh" : "Zaczynam od zera")}
      </button>)}</div>
    </fieldset>
    <div className="sw-result" aria-live="polite" aria-atomic="true">
      <Link href={servicePath(key, en)}>{en ? english : pl}</Link>
      <p>{en ? detail : desc}</p>
    </div>
  </section>;
}
