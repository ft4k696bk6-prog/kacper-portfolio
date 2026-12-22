import { useState, type ReactNode } from 'react'
import { Check, ChevronRight, CircleDashed, Copy, Database, EyeOff, FileQuestion, Fingerprint, Inbox, LockKeyhole, Play, RotateCcw, ShieldCheck, TestTube2, X } from 'lucide-react'
import { emptyRun, inspection, localEvent, routeEvent, type Run } from '@/lib/bai/event'
import { useDay } from '@/components/bai-day/shared'
import { AccessScenario } from '@/components/bai-day/Ticket'
import { Dialog } from './Dialog'
import { useExample } from './StudioObjects'
import './simulation.css'

export function Verify({close}:{close:()=>void}){
  const {t,en}=useDay()
  return <Dialog en={en} title={t('Kto pyta o status?','Who is asking for an update?')} type="fc-sheet fc-access" close={close}>
    <div className="day fc-access-content"><AccessScenario/></div>
  </Dialog>
}

export function Inspector({trigger}:{trigger?:(start:()=>void)=>ReactNode}={}){
  const {example,scene}=useExample()
  const {en,t}=useDay()
  const [results,store]=useState<Partial<Record<typeof example,Run>>>({})
  const [visible,open]=useState(false)
  const run=results[example]||emptyRun
  const {status,round,queued}=run
  const manual=status==='missing'||status==='mismatch'
  const {source,id}=localEvent(example)
  const {field,expected,destination,missing}=inspection(example,en)
  const statusText={
    idle:t('Wybierz próbę','Select a test'),
    blocked:t('Wstrzymano dostęp','Access blocked'),
    missing:t('Brakuje danych','Missing data'),
    mismatch:t('Błędne powiązanie','Incorrect match'),
    duplicate:t('Pominięto duplikat','Skipped duplicate'),
    routed:t('Jedno zadanie w kolejce','One task in the queue'),
  }
  const descriptions={
    idle:t('Co się stanie, gdy źródło dostarczy ten sam wpis drugi raz? Uruchom próbę i powtórz ją.','What happens if the source delivers one record twice? Run it, then repeat.'),
    blocked:t('Ten nadawca nie ma dostępu. Przyjmujemy wyłącznie zdarzenia z uprawnionego źródła.','This sender lacks permission. Only authorised sources can submit events.'),
    missing,mismatch:missing,
    duplicate:t('Wpis o tym numerze z tego samego źródła już dotarł. Pozostaje jedno zadanie.','The same source already sent this reference. The queue still contains one task.'),
    routed:t('Zadanie jest gotowe do sprawdzenia. Powtórz ten sam wpis i porównaj licznik.','One item awaits review. Replay the record and check the count.'),
  }
  const done=status==='routed',repeat=status==='duplicate'
  const checks=[
    [t('Źródło','Source'),source+' · '+id,status==='idle'?null:status!=='blocked'],
    [t('Powiązanie','Match'),field+' = '+(status==='blocked'?'•••':manual?'null':expected),status==='idle'||status==='blocked'?null:!manual],
    [t('Kolejka','Queue'),destination,done?true:repeat?false:null],
  ] as const
  const test=(kind:'correct'|'missing'|'blocked')=>{
    const v=localEvent(example)
    if(kind==='missing')v.match=null
    if(kind==='blocked')v.allowed=false
    store(prev=>({...prev,[example]:routeEvent(prev[example]||emptyRun,v)}))
  }
  return <>
    {trigger?trigger(()=>open(true)):<button className="fc-rehearse" data-testid="event-test" aria-haspopup="dialog" onClick={()=>open(true)}>
      <TestTube2/><span>{t('Test zdarzenia','Test an event')}</span><code>{round?statusText[status]:scene.trace}</code><ChevronRight/>
    </button>}
    {visible&&<Dialog close={()=>open(false)} en={en} title={t('Test zdarzenia','Event test')} type="fc-inspector">
      <div className="fc-test-info"><span><Database/>{scene.title}</span><b>{t('Symulacja lokalna','Local simulation')}</b></div>
      <ol className="fc-checks">
        {checks.map(([name,code,ok],i)=>{
          const Icon=[Fingerprint,ShieldCheck,Inbox][i]
          const Mark=ok===true?Check:ok===false?repeat?Copy:X:CircleDashed
          return <li key={i} data-ok={String(ok)}><Icon/><span><b>{name}</b><code>{code}</code></span><Mark/></li>
        })}
      </ol>
      <div className="fc-outcome" aria-live="polite" data-testid="event-state" data-status={status} data-count={queued}>
        <div className="fc-number"><b>{queued}</b><span>{t('Zadania','Tasks')}</span></div>
        <div><small>{t('Próba','Run')} {String(round).padStart(2,'0')}</small>
          <strong>{statusText[status]}</strong>
          <p>{descriptions[status]}</p>
        </div>
      </div>
      <div className="fc-run-actions">
        <button data-testid="event-correct" className="ba-light" onClick={()=>test('correct')}>
          {queued?<Copy/>:<Play/>}{queued?t('Powtórz wpis','Replay event'):t('Kompletny wpis','Complete event')}
        </button>
        <button className="ba-outline" data-testid="event-missing" onClick={()=>test('missing')}><FileQuestion/>{t('Brak pola','Missing field')}</button>
        <button className="ba-outline" data-testid="event-blocked" onClick={()=>test('blocked')}><LockKeyhole/>{t('Brak dostępu','Unauthorised')}</button>
      </div>
      <div className="fc-inspector-foot">
        <span><EyeOff/>{t('Bez wysyłki i zmian w firmie','No external actions or messages')}</span>
        <button disabled={!round} onClick={()=>store(old=>({...old,[example]:emptyRun}))}><RotateCcw/>{t('Wyczyść','Clear')}</button>
      </div>
    </Dialog>}
  </>
}
