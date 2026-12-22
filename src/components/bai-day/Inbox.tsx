"use client"

import { useState } from 'react'
import { ArrowRight, BadgeCheck, CircleHelp, FileText, Inbox, LockKeyhole, Mail, MoonStar, ShieldCheck, TriangleAlert, Users } from 'lucide-react'
import { More, Sheet, Tag, useDay } from './shared'
import { departments, type Copy, type Role } from './model'
import { AccessScenario } from './Ticket'

type Letter = {
  ref:string
  title:Copy
  recipient:Role|null
  reason:Copy
  original:Copy
  next:Copy
}
const examples:Letter[]=[
  {ref:'FV-78',title:['Faktura za przesyłki','Carrier invoice'],recipient:'finance',
   reason:['Numer faktury, dane sprzedawcy i odniesienia do listów przewozowych.','Invoice number, supplier details and shipment references.'],
   original:['„W załączeniu rozliczenie przesyłek P-318, P-319 i P-320.”','“Attached is the statement for parcels P-318, P-319 and P-320.”'],
   next:['Księgowość porówna dokument z umową i pomiarami magazynu.','Finance compares the original with the contract and warehouse measurements.']},
  {ref:'HR-03',title:['Zgłoszenie do pracy','Job application'],recipient:'hr',
   reason:['Wiadomość dotyczy rekrutacji. Widok ograniczony do kadr.','Job application. Only HR can see the contents.'],
   original:['„Przesyłam zgłoszenie na stanowisko w punkcie przyjęć.”','“I am applying for the role at the intake desk.”'],
   next:['Kadry sprawdzają cel i czas przechowywania. Nie ma automatycznego przekazywania CV.','HR checks the purpose and retention period. The CV is never auto-forwarded.']},
  {ref:'RMA-024',title:['Reklamacja ekspresu','Coffee machine claim'],recipient:'support',
   reason:['Opis usterki oraz zweryfikowane powiązanie z zamówieniem Z-714.','Fault description and a verified link to order Z-714.'],
   original:['„Ekspres nie podaje wody. Proszę o pomoc.”','“My coffee machine won’t dispense water. Could you help?”'],
   next:['Wiadomość zostaje przy sprawie w CRM. Zespół sprawdza termin i przygotowuje odpowiedź.','The email stays with the CRM case. Staff check the deadline and draft a reply.']},
  {ref:'W-30',title:['Propozycja współpracy','Partnership enquiry'],recipient:'sales',
   reason:['Prośba o warunki współpracy i sprzedaż hurtową.','The sender asks about wholesale and partnership terms.'],
   original:['„Czy mają Państwo ofertę dla małych kawiarni?”','“Do you have trade terms for independent cafés?”'],
   next:['Handlowiec sprawdza zapotrzebowanie i zatwierdza warunki.','Sales checks requirements and approves the terms.']},
  {ref:'S-04',title:['Podejrzenie spamu','Suspected spam'],recipient:null,
   reason:['Domena nadawcy nie zgadza się z danymi dostawcy. Wiadomość pozostaje w kwarantannie.','The sender’s domain does not match the supplier record. The email stays in quarantine.'],
   original:['„Zmieniliśmy rachunek. Proszę użyć nowego numeru od dziś.”','“Our bank details have changed. Please use the new account from today.”'],
   next:['Osoba uprawniona sprawdza sprawę innym znanym kanałem. Bez kasowania i bez zmiany rachunku.','An authorised reviewer checks through a known, separate channel. Nothing is deleted or updated.']},
  {ref:'Q-15',title:['Niejasna prośba','Ambiguous request'],recipient:null,
   reason:['„Korekta” może dotyczyć dokumentu lub zawartości zamówienia. Brakuje powiązania.','“Correction” could mean a document or an order. No link has been verified.'],
   original:['„Czy mogę jeszcze prosić o korektę?”','“Could I still request a correction?”'],
   next:['Dyżurny dopyta o zakres bez ujawniania informacji z innych wątków.','A reviewer asks for clarification without revealing information from another thread.']},
]
export type MailLog = Partial<Record<string,string>>
export function InboxView({history,assign}:{history:MailLog;assign:(ref:string)=>void}){
  const {job,t,copy,goToRole}=useDay()
  const items=job==='support'?examples:examples.filter(x=>x.recipient===job)
  const [picked,select]=useState(0)
  const item=items[picked]||items[0]
  if (!item) return null
  const to=item.recipient
  const quarantine=item.ref==='S-04'
  const allowed=to?to===job:job==='support'
  const sent=!!history[item.ref]
  const target=(letter:Letter)=>letter.recipient?copy(departments[letter.recipient]):letter.ref==='S-04'?t('Kwarantanna','Quarantine'):t('Do oceny','Review')
  return <section className="day-work">
    <div className="day-work-head">
      <div><h3>{job==='support'?t('Jeden adres, różne uprawnienia','One inbox, different permissions'):job==='hr'?t('Zamknięta kolejka kadr','Restricted HR queue'):t('Oryginał ze skrzynki','Original email')}</h3>
        <p>{t('Wiadomość zachowuje jeden identyfikator. Zmienia się osoba, która ma się nią zająć.','The reference stays the same as responsibility moves between people.')}</p>
      </div>
      <Tag tone="lilac" icon={Inbox}>{t('Skrzynka · pokaz','Inbox · demo')}</Tag>
    </div>
    <div className={'day-mail-grid'+(items.length===1?' one':'')}>
      {items.length>1&&<div className="day-mails" role="group" aria-label={t('Przykładowe wiadomości','Sample emails')}>
        {items.map((m,i)=>{
          const I=m.recipient==='hr'?LockKeyhole:m.recipient==='finance'?FileText:m.recipient==='sales'?Users:m.ref==='S-04'?TriangleAlert:m.recipient?Mail:CircleHelp
          return <button key={m.ref} aria-pressed={i===picked} onClick={()=>select(i)} data-testid={'mail-'+m.ref}>
            <I size={18} aria-hidden/><span>{copy(m.title)}<small>{target(m)}</small></span>{history[m.ref]?<BadgeCheck size={17} aria-label={t('W ocenie','Pending review')}/>:<ArrowRight size={15} aria-hidden/>}
          </button>
        })}
      </div>}
      <div className="day-letter" data-testid="original">
        <div className="day-between"><strong>{item.ref}</strong><Tag tone={to?'blue':'gold'}>{target(item)}</Tag></div>
        <h4>{copy(item.title)}</h4>
        {allowed?<blockquote>{copy(item.original)}</blockquote>:<p className="day-sealed"><LockKeyhole size={17} aria-hidden/>{t('Oryginał zobaczy wyłącznie właściwy dział.','Only the assigned team can open the original.')}</p>}
        <div className="day-copy"><h5>{t('Dlaczego tutaj?','Why here?')}</h5><p>{copy(item.reason)}</p><p>{copy(item.next)}</p></div>
        <div className="day-controls">
          <button className="day-outline" aria-pressed={sent} data-testid="route" onClick={()=>assign(item.ref)}>
            {sent?t('Przekazano do oceny','Sent for review'):quarantine?t('Zleć kontrolę','Request a check'):t('Przypisz do oceny','Assign for review')}
          </button>
          {to&&!allowed&&<button className="day-link" onClick={()=>goToRole(to)}>{t('Widok działu','Department view')}<ArrowRight size={16} aria-hidden/></button>}
        </div>
        <div role="status" className="day-note">
          {sent?t('Historia · odebrano → sprawdzono regułę → zadanie czeka na człowieka. Oryginał pozostał na miejscu.','History · received → rule checked → awaiting a person. The original stayed in place.'):t('Historia · odebrano → proponowana kolejka. Nic nie wysłano ani nie usunięto.','History · received → suggested queue. Nothing sent or deleted.')}
        </div>
      </div>
    </div>
    {job==='support'&&<NightShift/>}
    {job==='hr'&&<p className="day-note">{t('Próba nie zawiera CV. Wdrożenie wymaga osobnego zakresu dostępu, rejestru otwarć i zasad usuwania danych. O wyborze kandydatów decydują ludzie.','This simulation has no CVs. A deployment needs separate access controls, an access log and retention rules. People make recruitment decisions.')}</p>}
  </section>
}

function NightShift(){
  const {t}=useDay()
  const replies=[
    [t('Termin wysyłki','Shipping time'),t('„Czy paczka wyjdzie jutro?”','“Will my parcel ship tomorrow?”'),t('Szablon z zatwierdzonej tabeli dostaw podaje zwykłe godziny wysyłek. Bez potwierdzenia zamówienia nie ujawniamy jego stanu.','An approved delivery table supplies the usual dispatch times. Order details stay private pending verification.')],
    [t('Usterka','Fault'),t('„Z ekspresu czuć spaleniznę. Co odkręcić?”','“The machine smells burnt. What should I take apart?”'),t('Przerwij użytkowanie i skorzystaj z serwisu. Obsługa sprawdzi instrukcję dla potwierdzonego modelu. Bez prób demontażu i zdalnej diagnozy.','Stop using the appliance and contact a service centre. Staff check the manual for the verified model. No remote diagnosis or disassembly instructions.')],
    [t('Spór o zwrot','Dispute'),t('„Żądam przelewu za zwrot jeszcze dziś.”','“I want my refund today.”'),t('W nocy powstaje szkic i zadanie z terminem. Rano uprawniona osoba sprawdza zgłoszenie, dowód odesłania i płatność przed decyzją.','A draft and a dated task are prepared overnight. In the morning, an authorised reviewer checks the request, proof of return and payment before deciding.')],
  ]
  const [idx,choose]=useState(0)
  return <>
    <More title={t('23:48 · Co może poczekać do rana?','23:48 · What can wait until morning?')} icon={MoonStar}>
      <div className="day-choices">{replies.map(([label],i)=><button key={i} aria-pressed={idx===i} onClick={()=>choose(i)}>{label}</button>)}</div>
      <div className="day-exchange" role="status"><span>{replies[idx][1]}</span><p>{replies[idx][2]}</p></div>
      <Sheet title={t('Sprawdź kanał kontaktu','Check a contact channel')} about={t('Próba weryfikacji bez danych osobowych','Verification demo without personal details')} label={t('Wypróbuj infolinię','Try the phone route')} icon={ShieldCheck}><AccessScenario start="phone"/></Sheet>
    </More>
    <p className="day-note">{t('Do pomiaru · liczba zamkniętych spraw bez kolejnego kontaktu o ten sam problem przez 7 dni podzielona przez wszystkie zamknięte sprawy z pełnym okresem obserwacji.','Measure cases closed without repeat contact about the same issue for 7 days, divided by all cases with a full 7-day observation window.')}</p>
  </>
}
