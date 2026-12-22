import {useState} from 'react'
import {Clock3,Download} from 'lucide-react'
import {words} from '@/components/bai-day/model'
import {workflowIndex} from '@/content/operations'
import {type Context, type estimateTime} from '@/lib/bai/journey'
import {episodes} from '@/lib/bai/factory'
import {printMetric} from '@/lib/bai/buyer'
import './workload.css'

type Props={en:boolean;estimate:NonNullable<ReturnType<typeof estimateTime>>;context:Context}
const round=(n:number)=>Math.round(n*100)/100
export function Workload({en,estimate,context}:Props){
  const t=words(en)
  const [share,set]=useState(75)
  const {count,minutes,fee}=estimate
  const proposed=round(minutes*share/100)
  const now=count*minutes/60,later=count*proposed/60
  const hours=round(now-later)
  const amount=fee?round((now-later)*fee):undefined
  const format=(n:number)=>new Intl.NumberFormat(en?'en-GB':'pl-PL',{maximumFractionDigits:2}).format(n)
  const cash=(v:number)=>en?'PLN '+format(v):format(v)+' zł'
  const unit=t(' godz.',' h'),value=(v:number)=>format(round(v))+unit
  const issue=context.invoice==='issue'
  const name=issue?t('Szkic faktury sprzedaży','Draft sales invoice'):
    context.area?workflowIndex[context.area].name[en?'en':'pl']:episodes(en)[context.example].title
  const label=hours<0?t('Dodatkowy czas','Extra time needed'):t('Odzyskany czas','Time released')
  const note=t('Wartość czasu. Aby policzyć oszczędność, sprawdź, które wydatki znikną i jaki będzie koszt obsługi.',
    'This values staff time. Estimate cash savings separately from expenses avoided and running costs.')
  const caption=t('Testowy czas na sprawę','Trial time per task')
  function download(){
    const aim=printMetric(context.example,context,en)
    const text=['Bernecki.dev  /  B-AI',name,'',
      t('Założenia do sprawdzenia','Assumptions to verify'),t('Liczba spraw','Items')+'  ·  '+format(count),
      t('Dziś','Today')+'  ·  '+format(minutes)+' min × '+format(count)+' = '+value(now),
      t('Wariant','Scenario')+'  ·  '+format(proposed)+' min × '+format(count)+' = '+value(later),
      label+'  ·  '+value(Math.abs(hours)),...(fee&&amount!==undefined?[
        t('Stawka za godzinę','Hourly cost')+'  ·  '+cash(fee),
        t('Wartość różnicy czasu','Value of time difference')+'  ·  '+cash(amount),
      ]:[]),'',note,'',t('Jak sprawdzić wynik','How to check the estimate'),
      t('1. Wybierz zwykłe sprawy i wyjątki bez danych osobowych.','1. Pick a mix of routine and unusual cases without personal information.'),
      t('2. Zmierz pracę przed zmianą i po niej, razem z kontrolą i poprawkami.','2. Measure work before and after the change, including reviews and corrections.'),
      t('3. Porównajmy ','3. Compare ')+aim+'.',
      t('4. Ustal, kto ma prawo zatwierdzić wynik i kiedy przerwać proces.','4. Agree who can approve the outcome and when to pause the process.'),
      '',t('Symulacja dla podanej liczby spraw. Potwierdź wolumen i okres przed wyceną.','This is a simulation for the volume entered. Check volume and period before asking for a quote.')
    ].join('\r\n')
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}))
    link.download=en?'B-AI-trial.txt':'B-AI-proba.txt'
    link.click()
    window.setTimeout(()=>URL.revokeObjectURL(link.href),10000)
  }
  return <section className="ba-workload" data-down={hours<0} aria-label={t('Symulacja czasu pracy','Workload simulation')}>
    <div className="ba-work-what"><Clock3 aria-hidden/>{t('Symulacja','Simulation')}<span>·</span><span>{name}</span></div>
    <div className="ba-work-summary" role="status" aria-atomic="true">
      <div><small>{label}</small><b data-testid="workload-hours" data-change={hours}>{value(Math.abs(hours))}</b></div>
      {amount!==undefined&&<div><small>{t('Wartość czasu','Time value')}</small><b data-testid="workload-cost" data-change={amount}>{cash(amount)}</b></div>}
    </div>
    <div className="ba-work-bars">
      {[now,later].map((v,i)=><div key={i}>
        <span>{i?t('Wariant','Scenario'):t('Dziś','Today')}</span>
        <i aria-hidden><span style={{width:Math.min(100,v/now*80)+'%'}}/></i>
        <span>{value(v)}</span>
      </div>)}
    </div>
    <label>
      <span>{caption}<b>{format(proposed)} min</b></span>
      <input type="range" min={0} max={125} step={5} value={share} data-testid="workload-after"
        aria-label={caption} aria-valuetext={format(proposed)+' min'} onChange={e=>set(e.target.valueAsNumber)}/>
    </label>
    <p>{t('Wlicz sprawdzanie i poprawki. Różnica czasu nie oznacza jeszcze niższych wydatków.',
      'Include review and rework. A change in hours alone does not reduce costs.')}</p>
    <button className="ba-outline" type="button" onClick={download} data-testid="workload-report"><Download/>{t('Pobierz założenia','Download assumptions')}</button>
  </section>
}
