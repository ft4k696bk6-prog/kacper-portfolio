import { ArrowRight, ChevronDown, Clock3 } from 'lucide-react'
import { operationPath } from '@/content/operations'
import type { delayedSchedule } from '@/lib/bai/buyer'

// A worked example, independent of customer data. No send action.
export default function ScheduleNote({kind, en}: {
  kind: NonNullable<ReturnType<typeof delayedSchedule>>
  en: boolean
}) {
  const title = kind === 'appointments' ? (en ? 'Courier' : 'Kurier')
    : kind === 'routes' ? (en ? 'Delivery' : 'Dostawa')
    : (en ? 'Next visit' : 'Kolejna wizyta')
  const note = kind === 'appointments'
    ? (en ? 'Reception sees the new delivery estimate of 14:55. Check with the courier before moving the 14:45 appointment.'
      : 'Recepcja widzi nową godzinę dostawy 14:55. Zanim przesunie wizytę z 14:45, powinna potwierdzić termin z kurierem.')
    : kind === 'routes'
    ? (en ? 'Dock 3 is booked until 14:45. Check whether the warehouse can accept a delivery at 14:55. Keep the route unchanged until they confirm.'
      : 'Rampa 3 jest zarezerwowana do 14:45. Ustal z magazynem, czy przyjmie dostawę o 14:55. Do tego czasu zachowaj obecną trasę.')
    : (en ? 'We expect to arrive at 14:55. Would that still work for you? We can arrange another time if needed.'
      : 'Dzień dobry, spodziewamy się dotrzeć o 14:55. Czy ta godzina nadal Państwu odpowiada? W razie potrzeby ustalimy inny termin.')
  return <section className="ba-schedule" data-testid="schedule-example">
    <div><Clock3 size={15}/>{title}<small>{en ? 'Example' : 'Przykład'}</small></div>
    <div className="ba-schedule-time">
      <span>{en ? 'Planned' : 'Plan'}<b>14:30</b></span>
      <ArrowRight size={17}/>
      <span>{en ? 'Expected' : 'Prognoza'}<b>14:55</b></span>
      <strong>+25 min</strong>
    </div>
    <details>
      <summary>
        {kind === 'field'
          ? (en ? 'Preview customer message' : 'Zobacz szkic wiadomości')
          : (en ? 'What should staff check?' : 'Co sprawdza zespół?')}
        <ChevronDown size={16}/>
      </summary>
      <p>{note}</p>
      <a href={operationPath(en ? 'en' : 'pl', kind)}>
        {en ? 'See the workflow' : 'Zobacz przebieg pracy'} <ArrowRight size={14}/>
      </a>
    </details>
  </section>
}
