"use client"

import { useState } from 'react'
import { BadgeCheck, CircleAlert, FlaskConical, RotateCcw, ShieldCheck } from 'lucide-react'
import { subjects } from './model'
import { exercise } from './trial'
import { DataTable, More, Sheet, Tag, useDay } from './shared'

function TrialContent(){
  const {en,t,subject,copy}=useDay()
  const [picked,select]=useState<number|null>(null)
  const [ready,set]=useState(false)
  const trial=exercise(en,subject)
  const matched=picked===trial.safe
  const label=t('Wszystkie pozycje przykładu','All sample entries')
  return <div className="day-trial" data-testid="trial">
    <Tag icon={ShieldCheck} tone="lilac">{copy(subjects[subject])}</Tag>
    <p>{trial.source}</p>
    <p>{trial.instruction}</p>
    {!ready?<button className="day-light" data-testid="load-sample" onClick={()=>set(true)}>
      {t('Sprawdź dane próbne','Check sample data')}</button>:<>
      <More title={label}>
        <DataTable label={label} columns={trial.columns} rows={trial.rows}/>
      </More>
      <h3>{trial.prompt}</h3>
      <div className="day-rules">{trial.options.map((text,i)=><button key={i} data-testid={'trial-rule-'+i}
          aria-pressed={i===picked} onClick={()=>select(i)}><span>{i===0?'A':'B'}</span>{text}</button>)}</div>
      <div role="status" data-testid="trial-status" data-status={matched?'review':picked!==null?'stopped':'waiting'}>
        {matched?<div className="day-trial-result">
          <dl>{trial.outcomes.map(({label,value})=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          <p>{trial.result}</p>
          <p className="day-note"><BadgeCheck size={17} aria-hidden/>{t('Wynik dla 12 przykładów. Po wdrożeniu zespół widzi źródło i powód każdej decyzji.','Result for 12 examples. After deployment your team can see the source and reason for each decision.')}</p>
        </div>:picked!==null?<div className="day-held"><CircleAlert size={18} aria-hidden/>{trial.reason}</div>:
          <p className="day-note">{t('Wybór dotyczy tylko tej próby.','Your choice only applies to this sample.')}</p>}
      </div>
      {picked!==null&&<button className="day-text" data-testid="trial-reset" onClick={()=>{select(null);set(false)}}>
        <RotateCcw size={15} aria-hidden/>{t('Zacznij od początku','Start again')}</button>}
    </>}
  </div>
}

export function Trial(){
  const {t}=useDay()
  return <Sheet title={t('12 przykładowych spraw','12 sample cases')} icon={FlaskConical} className="day-outline"
    label={t('Sprawdź na 12 przykładach','Try 12 sample records')}
    about={t('Fikcyjne dane z jednego źródła. Tylko odczyt na tym urządzeniu, bez połączenia z kontem.','Fictional data from one source. Read-only, on this device. No account is connected.')}>
      <TrialContent/>
  </Sheet>
}
