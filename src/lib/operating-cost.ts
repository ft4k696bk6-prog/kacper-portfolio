import type { Story } from "../content/workflow-types"
import { operationPath, type AreaKey, type Region } from "../content/operations"

// Volume, current minutes, minutes with review, cost/hour, running cost,
// genuinely avoided monthly expenditure, setup outlay. Monetary rows use cents.
export function priceTime(values:string[]){
  if(values.length!==7||values.some(x=>!/^\d{1,8}(?:[.,]\d{1,2})?$/.test(x.trim())))return null
  const [count,before,after,rate,running,avoided,setup]=values.map(x=>Number(x.trim().replace(",",".")))
  if(!Number.isInteger(count)||count<=0||count>10_000_000||Math.max(before,after)>100_000||rate>100_000)return null
  const cents=(x:number)=>Math.round(x*100)
  const hours=count*(cents(before)-cents(after))/6000
  const labour=cents(hours*rate)/100
  const net=cents(avoided)-cents(running)
  return {hours,labour,cash:net/100,months:net>0?Math.ceil(cents(setup)/net):null}
}

export const costingLabels=(en:boolean)=>en
  ? ["Items per month","Minutes per item now","Target minutes including review","Full cost per hour","Monthly running costs","Monthly spending avoided","One-off setup cost"]
  : ["Liczba spraw miesięcznie","Minuty na sprawę dziś","Cel w minutach z kontrolą","Pełny koszt godziny","Utrzymanie miesięcznie","Wydatki uniknięte miesięcznie","Uruchomienie jednorazowo"]

export function labNotes(id:AreaKey,lang:Region,story:Story,values:string[]){
  const en=lang==="en",t=(p:string,e:string)=>en?e:p,amounts=priceTime(values)
  const units=costingLabels(en)
  const num=(n:number)=>new Intl.NumberFormat(en?"en-GB":"pl-PL",{maximumFractionDigits:2}).format(n)
  return [story.title,"https://bernecki.dev"+operationPath(lang,id),"",story.question,story.reply,"",story.scope,
    t("Dane wejściowe","Inputs"),story.source,t("Kto decyduje","Decision owner"),story.owner,"",
    t("Trzy próby na przykładowych danych","Three tests with sample data"),
    ...story.trials.flatMap((r,i)=>[(i+1)+". "+r.label,r.input,r.reaction,""]),
    t("Pomiar","How to measure"),story.measure,"",
    t("Założenia do sprawdzenia · PLN","Assumptions to verify · PLN"),
    ...(amounts?[...units.map((u,i)=>u+" · "+values[i]),"",
      t("Zmiana czasu pracy w godz.","Hours released")+" · "+num(amounts.hours),
      t("Wartość czasu w PLN","Time value in PLN")+" · "+num(amounts.labour),
      t("Zmiana gotówki miesięcznie w PLN","Monthly cash benefit in PLN")+" · "+num(amounts.cash),
      t("Pełne miesiące do zwrotu","Whole months to payback")+" · "+(amounts.months===null?t("Brak dodatniego przepływu","No positive cash benefit"):num(amounts.months)),
      t("Różnica czasu × liczba spraw ÷ 60. Do przepływu wliczamy tylko uniknięte wydatki pomniejszone o utrzymanie. Czas pozostaje osobno.",
        "Time difference × volume ÷ 60. Only avoided costs less running costs count towards payback. Time is tracked separately.")]:
      [t("Do uzupełnienia. Podaj kompletne wartości przed wykonaniem obliczeń.","Complete the missing inputs before calculating.")]),
    "",t("To przykład do porównania z rzeczywistymi danymi firmy. Koszt uruchomienia i utrzymania wymaga oddzielnej wyceny.",
      "This is a test scenario. Setup and running costs need a separate quote."),"","Kacper Bernecki · Bernecki.dev"].join("\n")
}
