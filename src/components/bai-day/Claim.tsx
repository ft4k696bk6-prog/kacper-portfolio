"use client"

import { useState } from 'react'
import { AlarmClock, ArrowRight, Camera, Check, ChevronRight, ClipboardCheck, FileCheck, History, Mail, MessageSquare, PackageMinus, ScanLine, ShieldCheck, ShoppingBag } from 'lucide-react'
import { motion } from 'framer-motion'
import { caseId, intake, money, queue, steps } from './model'
import { Header, Hint, More, Sheet, Switcher, Tag, useDay } from './shared'
import { AccessScenario, SyncWidget } from './Ticket'
import { textOf } from '@/lib/bai/appliance'

function Queue(){
  const {t,en,copy,still}=useDay()
  const [sort,set]=useState<'time'|'action'>('action')
  return <section className="day-module day-queue" aria-label={t('Porównaj kolejki','Compare queues')}>
    <div className="day-between">
      <div className="day-clock"><AlarmClock size={17} aria-hidden/>{t('Poranna kolejka · 7 gru, 08:40','Morning queue · 7 Dec, 08:40')}</div>
      <Tag tone="neutral">{t('Dane przykładowe','Sample data')}</Tag>
    </div>
    <div className="day-queue-list">
      <Switcher group="order" labels={{time:t('Przed · ostatni e-mail','Before · latest email'),action:t('Po · termin odpowiedzi','After · reply due')}} value={sort} select={set} label={t('Sposób sortowania','Sort by')}
        render={mode=><p className="day-note">{mode==='time'?
          t('Ponaglenie wraca na górę skrzynki. Trzeba otworzyć starszy wątek, żeby dostrzec jutrzejszy termin.','A follow-up jumps to the top. You need to reopen an older conversation to spot tomorrow’s deadline.'):
          t('Najpierw odpowiedź z bliskim terminem. Zdenerwowany klient dostaje osobne zadanie dla opiekuna.','The urgent deadline comes first. The upset customer gets a separate follow-up task.')}</p>}/>
      <ol data-testid="priority">
        {queue(sort==='action').map(row=>{
          const quiet=row.id===caseId
          return <motion.li key={row.id} layout={still?false:'position'} transition={{type:'spring',stiffness:360,damping:34}} data-case={row.id} data-urgent={quiet}>
            <div className="day-case-top">
              <strong>{row.id}</strong>
              <span>{copy(row.label)}</span>
              <Tag tone={quiet?'gold':'neutral'}>{quiet?t('Odpowiedź jutro','Reply tomorrow'):t('Do 13 gru','Due 13 Dec')}</Tag>
            </div>
            <p>{copy(row.msg)}</p>
            <div className="day-case-meta">
              <span>{t('Wiek','Age')} <b>{row.age===1?t('1 dzień','1 day'):t('13 dni','13 days')}</b></span>
              <span>{t('Zakup','Order')} <b>{money(en,row.value)}</b></span>
              <span>{t('Ton','Tone')} <b>{quiet?t('Spokojny','Calm'):t('Zniecierpliwiony','Upset')}</b></span>
              <span>{t('Ostatni e-mail','Last email')} <b>{quiet?t('2 dni temu','2 days ago'):t('5 min temu','5 min ago')}</b></span>
            </div>
          </motion.li>
        })}
      </ol>
    </div>
    <div className="day-inline"><Hint label={t('Skąd data odpowiedzi?','Where does this date come from?')}>{t('Termin pochodzi z rejestru dla konkretnego trybu sprawy. Brak numeru lub części nie rozpoczyna odliczania od nowa.','The deadline comes from the record for this claim type. Missing details or components do not restart the clock.')}</Hint>
      <span>{t('Liczy się termin odpowiedzi. Naprawa i odbiór mają własne daty.','The response deadline is separate from repair and collection dates.')}</span>
    </div>
  </section>
}

const intakeIcons=[ScanLine,ShoppingBag,Camera,PackageMinus,ClipboardCheck]
export function Intake(){
  const {t,state,copy,dispatch}=useDay()
  const n=state.received
  return <div className="day-receiving">
    <div className="day-between"><strong>{t('Oględziny w punkcie','Intake inspection')}</strong><span>{n} / {intake.length}</span></div>
    <ol>
      {intake.map((line,i)=>{
        const Icon=i<n?Check:intakeIcons[i]
        return <li key={line.action[1]} data-complete={i<n} aria-current={i===n?'step':undefined}>
          <Icon size={16} aria-hidden/>{copy(i<n?line.result:line.action)}
        </li>
      })}
    </ol>
    {n<intake.length?<button className="day-light" data-testid="receive" onClick={()=>dispatch({type:'intake'})}>{copy(intake[n].action)}<ChevronRight size={17} aria-hidden/></button>:
      <div className="day-report" role="status"><FileCheck size={18} aria-hidden/><span>{t('Protokół RMA-024 · Z-714. Obudowa bez widocznych pęknięć, brak tacki. Do sprawdzenia przez serwis.','Report RMA-024 · Z-714. No visible cracks in the casing. Drip tray missing. Requires service inspection.')}</span></div>}
    <p className="day-note">{t('Pokaz na telefonie. Bez dostępu do aparatu i zdjęć. Stan ocenia pracownik.','Simulated phone workflow. No camera or photos accessed. Staff assess the condition.')}</p>
  </div>
}

function Reply(){
  const {t,state,dispatch}=useDay()
  return <div className="day-response">
    <p>{t('Zgłoszenie z formularza sklepu przyszło e-mailem 24 listopada. O 08:40 szkic trafia do opiekuna.','The store form arrived by email on 24 November. At 08:40 a draft goes to the case owner.')}</p>
    <blockquote>{t('„Ekspres dotarł do punktu. Sprawdzimy jego stan z serwisem. Do 8 grudnia wrócimy z odpowiedzią na reklamację.”','“Your coffee machine has arrived. We will check its condition with the repair centre and reply to your claim by 8 December.”')}</blockquote>
    <p>{t('Podstawą są e-mail, potwierdzenie przyjęcia i termin w rejestrze. To informacja o postępie. O decyzji i treści formalnej odpowiedzi decyduje uprawniona osoba.','Sources include the email, intake receipt and registered deadline. This is a progress update. An authorised person decides the outcome and the wording of the formal response.')}</p>
    <button className="day-outline" aria-pressed={state.reply} data-testid="review-draft" onClick={()=>dispatch({type:'reply'})}>
      {state.reply?<><Check size={17} aria-hidden/>{t('Przypisano do oceny','Assigned for review')}</>:t('Przekaż szkic opiekunowi','Refer the draft to the owner')}</button>
    <p className="day-note" role="status">{state.reply?t('Historia pokazu · szkic w ocenie. Nic nie wysłano. Termin odpowiedzi pozostaje otwarty.','Demo history · draft under review. Nothing sent. The reply is still due.'):t('Wysyłka wyłączona.','Sending is off.')}</p>
  </div>
}
export function Journey(){
  const {t,copy,dispatch,state,en}=useDay()
  const observed=state.note?textOf(state.note,en):null
  const index=state.step
  return <section className="day-module day-journey" data-testid="journey" aria-label={t('Przebieg sprawy','Case timeline')}>
    <div className="day-between">
      <span className="day-clock"><History size={17} aria-hidden/>{caseId} · {t('przebieg','timeline')}</span>
      <button className="day-text" onClick={()=>dispatch({type:'reset'})}>{t('Od początku','Reset')}</button>
    </div>
    {observed&&<p className="day-note" data-testid="day-observation"><b>{t('Notatka ze zgłoszenia','Reported symptom')} · {observed.part}</b><br/>{observed.symptom}. {observed.question}</p>}
    <div className="day-timeline">
      {steps.map((s,i)=><button key={s.time} data-tone={s.tone} aria-pressed={i===index} data-testid={'phase-'+i}
          onClick={()=>dispatch({type:'show',step:i})}>
        <span>{s.time}</span><b aria-hidden/>{copy(s.label)}
      </button>)}
    </div>
    <p className="day-current" aria-live="polite">{copy(steps[index].note)}</p>
    <More title={t('Zobacz, co robi pracownik','See what staff do')} icon={ScanLine}>
      <Intake/>
      <p>{t('Po potwierdzeniu protokołu opiekun uzgadnia termin z serwisem. O 10:00 magazyn dostaje przypomnienie przed odbiorem przesyłki. Bez skanu przewoźnika status pozostaje bez zmian.','After sign-off, the case owner contacts the repair centre. At 10:00 the warehouse gets a collection reminder. Without a carrier scan, the status stays put.')}</p>
    </More>
    <More title={t('Kto odpowiada klientowi?','Who replies to the customer?')} icon={Mail}><Reply/></More>
    <More title={t('Co jeśli karta się spóźnia?','What if the pass updates late?')} icon={ShieldCheck}><SyncWidget/></More>
    <p className="day-note">{t('Wybór godziny odtwarza gotowy przykład z potwierdzeniami pracowników. Karta i panel u góry pokazują wybrany etap.','Choose a time to replay the example, including staff approvals. The pass and team panel above reflect your selection.')}</p>
  </section>
}

export function Claim(){
  const {t,goToRole}=useDay()
  return <section className="day-chapter" id="sprawa" tabIndex={-1}>
    <Header eyebrow={t('01   /   Reklamacje','01   /   Claims')} title={t('Najpilniejsza sprawa jest niżej w skrzynce.','The most urgent case is further down the inbox.')}>
      {t('Pięć minut temu ktoś ponaglił obsługę. W sprawie ekspresu od dwóch dni jest cisza, a jutro mija termin odpowiedzi. Porównaj obie kolejki.','A reminder came in five minutes ago. Beneath it is a quiet email about a coffee machine. Its reply is due tomorrow.')}
    </Header>
    <div className="day-two"><Queue/><Journey/></div>
    <div className="day-challenge">
      <span className="day-mark"><MessageSquare size={22} aria-hidden/></span>
      <div><h3>{t('„Pisałem mailem. Mogę zapytać tutaj?”','“I emailed you. Can I follow up here?”')}</h3>
        <p>{t('Ktoś na Instagramie zna numer sprawy. Sprawdź, co zobaczy, zanim potwierdzi swoje konto.','An Instagram user knows the case number. See what they can learn before they verify their account.')}</p></div>
      <Sheet title={t('Powrót innym kanałem','Switching channels')} about={t('Widok klienta · symulacja bez połączenia z kontem','Customer view · simulated, no account connection')}
        label={t('Sprawdź Instagram','Test Instagram')} icon={ShieldCheck}><AccessScenario/></Sheet>
    </div>
    <button className="day-link" onClick={()=>goToRole('support')}>{t('Zobacz podział korespondencji','See inbox routing')}<ArrowRight size={17} aria-hidden/></button>
  </section>
}
