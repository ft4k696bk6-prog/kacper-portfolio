import {useRef,useState} from 'react'
import {Check,CheckCircle2,ClipboardList,Pencil,Trash2} from 'lucide-react'
import {baiEvent} from '@/lib/bai/analytics'
import {caseId} from '@/components/bai-day/model'
import {useDay} from '@/components/bai-day/shared'
import {Dialog} from './Dialog'
import {ProductView} from './ProductView'
import {machine,locations,textOf,type LocationKey,type Observation} from '@/lib/bai/appliance'
import './service.css'

interface NoteProps {note:Observation;tech:boolean}
export function ServiceNote({note,tech}:NoteProps){
  const {t,en}=useDay()
  const item=textOf(note,en)
  return <>
    <h3><ClipboardList/>{item.part}</h3>
    <p>{item.symptom}</p>
    <b>{t('Pytanie od serwisu','Service follow-up')}</b>
    <p>{item.question}</p>
    {tech&&<code>{caseId} · part={note.part} · symptom={note.index+1} · review=pending</code>}
  </>
}

interface Props {tech:boolean;close:()=>void}

export function ServiceSheet({tech,close}:Props) {
  const {t,en,state:{note},dispatch}=useDay()
  const save=(value:Observation|null)=>dispatch({type:'observation',note:value})
  const [part,setPart]=useState<LocationKey|null>(note?.part??null)
  const [choice,choose]=useState<Observation|null>(note??null)
  const [reset,turn]=useState(0)
  const [done,confirm]=useState(false)
  const [removed,clear]=useState(false)
  const top=useRef<HTMLHeadingElement>(null)
  const receipt=useRef<HTMLDivElement>(null)
  const question=choice?textOf(choice,en).question:null
  const i=en?1:0
  function select(id:LocationKey){
    turn(n=>n+1)
    if(part!==id)choose(null)
    setPart(id)
    clear(false)
    confirm(false)
  }
  function focus(received:boolean){
    requestAnimationFrame(()=>{
      const node=received?receipt.current:top.current
      node?.focus({preventScroll:true})
      node?.scrollIntoView({block:'nearest',behavior:'instant'})
    })
  }
  function remove(){
    save(null)
    choose(null)
    setPart(null)
    turn(n=>n+1)
    confirm(false)
    clear(true)
    focus(false)
  }
  return <Dialog en={en} title={t('Wskaż miejsce usterki','Point to the problem')} close={close} type="srv-sheet">
    <div className="srv-side">
      <ProductView part={part} select={select} reset={reset}/>
      <div className="srv-editor">
        <p className="srv-meta">{caseId} · {t('Przykład bez wysyłki','Demo only · Nothing sent')}</p>
        {done&&note?<div className="srv-result">
          <div className="srv-confirm" ref={receipt} tabIndex={-1} data-testid="service-confirmed">
            <h3><CheckCircle2/>{t('Notatka w sprawie','Note added to the case')}</h3>
            <div className="srv-copy"><ServiceNote tech={tech} note={note}/></div>
            <p>{t('Otwórz sprawę Zbigniewa w kolejce. Zespół znajdzie tam objaw i pytanie do klienta. Termin i status zostają bez zmian.','Open Zbigniew’s case in the queue. The team can see the symptom and the follow-up question. The deadline and status stay the same.')}</p>
          </div>
          <div className="srv-buttons">
            <button type="button" className="ba-light" onClick={close}>{t('Wróć na planszę','Back to workspace')}</button>
            <button type="button" className="srv-link" onClick={()=>{confirm(false);focus(false)}}><Pencil/>{t('Zmień','Edit')}</button>
          </div>
        </div>:<>
          <h3 tabIndex={-1} ref={top}>{t('Gdzie jest problem?','Where is the problem?')}</h3>
          <p className="srv-intro">{t('Obróć ekspres. Wybierz numer na modelu lub nazwę części.','Turn the machine. Select a number on the model or a part below.')}</p>
          <div className="srv-parts" role="group" aria-label={t('Część ekspresu','Machine part')}>
            {locations.map((k,n)=><button type="button" data-testid={'part-'+k} key={k} aria-pressed={k===part} onClick={()=>select(k)}>
              <span>{n+1}</span>{machine[k].label[i]}
            </button>)}
          </div>
          {part&&<>
            <h4>{t('Co zauważyłeś?','What did you notice?')}</h4>
            <div className="srv-symptoms" role="group" aria-label={t('Objaw','Symptom')}>
              {([0,1] as const).map(index=><button type="button" key={index} data-testid={'symptom-'+index}
                aria-pressed={choice?.index===index} onClick={()=>choose({part,index})}>
                <span>{choice?.index===index&&<Check/>}</span>{machine[part].symptoms[index].label[i]}
              </button>)}
            </div>
          </>}
          <div aria-live="polite">
            {question?<div className="srv-prompt">
              <b>{t('Pytanie od serwisu','Service follow-up')}</b>
              <p data-testid="service-question">{question}</p>
            </div>:<p className="srv-guidance">{removed?t('Notatkę usunięto z przykładu.','The sample note was removed.'):
              t('Do sprawy trafi opis objawu i pytanie. Przyczynę potwierdzi serwis.','The note records a symptom and a question. A technician checks the cause.')}</p>}
          </div>
          <div className="srv-buttons">
            <button type="button" className="ba-light" data-testid="service-save" disabled={!choice}
              onClick={()=>{if(choice){save(choice);baiEvent('bai_service_note');confirm(true);focus(true)}}}>
              {note?t('Zapisz zmianę','Save changes'):t('Dodaj notatkę do sprawy','Add note to case')}
            </button>
            {note&&<button type="button" className="srv-link" data-testid="service-remove" onClick={remove}><Trash2/>{t('Usuń notatkę','Delete note')}</button>}
          </div>
        </>}
      </div>
    </div>
  </Dialog>
}
