import Link from "next/link";
import { operationsExamples } from "@/content/operations-examples";
import { scenarioCities, scenarioUrl } from "@/content/operations-paths";
import type { ScenarioKey } from "@/lib/operations-models";
import "./operations.css";

const subjects: { title: string[]; keys: ScenarioKey[] }[] = [
  { title: ["Sprzedaż i wyceny", "Sales and quotes"], keys: ["warszawa","kielce","wroclaw","bydgoszcz","opole","szczecin"] },
  { title: ["Rezerwacje i grafiki", "Bookings and scheduling"], keys: ["lublin","gdansk","torun","krakow","olsztyn","katowice"] },
  { title: ["Sklep i magazyn", "Ecommerce and inventory"], keys: ["poznan","bialystok","lodz","rzeszow","zielona-gora","gorzow-wielkopolski"] },
];

export function OperationsDirectory({ en }: { en: boolean }) {
  const i = en ? 1 : 0;
  return <section className="ops-directory" id={en ? "examples" : "przyklady"}>
    <h2>{en ? "What could you improve in your business?" : "Co można usprawnić w Twojej firmie?"}</h2>
    <p>{en
      ? "Try a practical calculator with your own figures. Each example explores a different business in Poland. I work remotely, so you can use any example wherever you are."
      : "Wybierz zadanie i podstaw swoje liczby w kalkulatorze. Każde miasto to inny przykład. Pracuję zdalnie, więc z każdego rozwiązania możesz skorzystać w całej Polsce."}</p>
    <div className="ops-groups">{subjects.map(({title,keys}) => <div key={title[0]}>
      <h3>{title[i]}</h3>
      <ul>{keys.map(key => <li key={key}><Link href={scenarioUrl(key,en)}>
        <span>{operationsExamples[key].topic[i]}</span>
        <small>{scenarioCities.find(city => city.key === key)?.name}</small>
      </Link></li>)}</ul>
    </div>)}</div>
  </section>;
}
