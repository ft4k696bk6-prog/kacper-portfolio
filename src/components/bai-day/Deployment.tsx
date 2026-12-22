"use client"

import { useState } from 'react'
import { Drawer } from '@base-ui/react/drawer'
import { ArrowDown, BadgeCheck, CalendarDays, Check, ChevronRight, ClipboardList, Coffee, Download, FileSearch, FolderLock, Headphones, Inbox, Layers3, Mail, MessageSquare, Package, PencilRuler, Workflow } from 'lucide-react'
import { baiEvent } from '@/lib/bai/analytics'
import { Trial } from './Trial'
import { subjects, type Subject } from './model'
import { localPlan, plans, sequence } from './plans'
import { Change, Header, More, Sheet, Tag, useDay } from './shared'

export function Scope(){
  const {t,recordings}=useDay()
  return <section className="day-chapter" id="stan" tabIndex={-1}>
    <Header eyebrow={t('Wdrożenie B-AI','B-AI implementation')} title={t('Co dostaje Twój zespół?','What does your team get?')}/>
    <div className="day-scope">
      {[
        {icon:BadgeCheck,h:t('Cyfrowi pracownicy','Digital employees'),tone:'mint',
          p:t('B-AI przejmuje uzgodnione zadania. Handlowiec dostaje gotową ofertę, dyspozytor listę zagrożonych dostaw, a właściciel raport o marży.','B-AI handles agreed tasks. A salesperson gets a quote, a dispatcher sees deliveries at risk and an owner gets a margin report.')},
        {icon:FileSearch,h:t('Twoje dane i reguły','Your data and rules'),tone:'blue',
          p:t('Łączymy Twoje programy, konfigurujemy role i określamy, kiedy B-AI może działać samodzielnie. Płatności, rabaty lub zmiany tras mogą wymagać zgody wskazanej osoby.','We connect your tools, set permissions and define when B-AI can act independently. Payments, discounts or route changes can require a named approver.')},
        {icon:PencilRuler,h:t('Uruchomienie i opieka','Launch and support'),tone:'lilac',
          p:t('Uruchamiamy uzgodniony zakres, szkolimy zespół i przekazujemy panel z historią działań. W wycenie oddzielamy konfigurację, zużycie usług i utrzymanie.','We launch the agreed workflows, train your team and provide a dashboard with an activity log. Your quote separates setup, usage and support.')},
      ].map(({icon:Icon,h,p,tone})=><article key={tone} data-tone={tone}><Icon size={28} strokeWidth={1.6} aria-hidden/><h3>{h}</h3><p>{p}</p>
        {tone==='mint'&&<a href={recordings} className="day-link">{t('Zobacz ekran B-AI','See B-AI in use')}<ArrowDown size={16} aria-hidden/></a>}
      </article>)}
    </div>
    <div className="day-library">
      <More title={t('Jak sprawa przechodzi między działami?','How do teams share a case?')} icon={Workflow}>
        <p>{t('RMA-024 jest kluczem do historii zgłoszenia. Status pochodzi z rejestru serwisu, termin odpowiedzi z potwierdzonych danych sprawy, a rezerwacja towaru z magazynu. Zmiana ma czas, źródło i autora. Powtórzenie tego samego zdarzenia nie powinno utworzyć drugiego zlecenia.','RMA-024 links the case history. The repair register supplies the status, the verified case record supplies the response deadline and inventory provides reservations. Each change has a time, source and author. Replaying a single event should never create another job.')}</p>
        <p>{t('W projekcie osobne role odpowiadają za odczyt, przypisanie zadania, przygotowanie szkicu i kontrolę terminu. Każda ma ograniczony dostęp. Sprzeczne informacje trafiają do kolejki z oryginałem. Osoba uprawniona zatwierdza zmianę, a dziennik zachowuje decyzję i jej powód.','Separate roles handle reading, routing, drafting and deadline checks. Each works with limited access. Conflicting updates go to a review queue with the source record. An authorised person approves changes. A log keeps the decision and the reason.')}</p>
      </More>
      <More title={t('Restauracja. Który stolik czeka?','Restaurant. Which table is waiting?')} icon={Coffee}>
        <p>{t('Stolik 6 czeka na obsługę. W tej symulacji sygnał daje ręczny wpis kelnera. Po sprawdzeniu dostępu źródłem może być kasa POS albo system rezerwacji. Zespół potwierdza podejście i aktualizuje przewidywaną godzinę zwolnienia.','Table 6 is waiting for service. A manual entry from staff starts the example. An eligible POS or reservation system could supply the event. Staff confirm the visit and update the estimated time the table will be free.')}</p>
        <p>{t('Gość otwiera menu przez NFC lub kod QR. Zamówienie z wiadomości czeka na potwierdzenie kuchni. Karta powracającego gościa z kartę Wallet i App Clip na obsługiwanym urządzeniu to osobne opcje. Menu i treść posta przed publikacją sprawdza kierownik.','A guest opens the menu via NFC or a QR code. The kitchen confirms an order from a message. A Wallet loyalty pass and an App Clip on supported devices are separate options. A manager reviews menu changes and social posts before publication.')}</p>
        <p>{t('Zdarzenia ze stolików wystarczą do takiej próby. Ewentualna analiza obrazu wymaga osobnego uzasadnienia, oceny prywatności i zgody na zakres. Operator weryfikuje sygnał bez rozpoznawania osób i przypisywania winy.','Table events are sufficient for this trial. Any use of video requires separate justification, a privacy assessment and approval of the scope. An operator reviews a signal without identifying people or assigning blame.')}</p>
      </More>
      <More title={t('Usługi. Od zapytania do terminu','Services. From enquiry to appointment')} icon={CalendarDays}>
        <p>{t('Po zgłoszeniu usterki doradca dostaje opis, zakres i propozycję wyceny. Po jej zatwierdzeniu klient wybiera termin z aktualnego kalendarza. Gdy termin znika, pracownik proponuje kolejny. Zadanie wraca do tej samej sprawy po wizycie.','A service request becomes a brief, a scope and a suggested quote. After approval, the customer picks an available time. If that slot disappears, staff offer another. Follow-up stays on the same case after the visit.')}</p>
        <p>{t('Na infolinii najpierw sprawdzamy prawo do sprawy. Po potwierdzeniu konsultant otrzymuje jej kontekst. Usługi głosowe, rezerwacja i przypomnienia wymagają uzgodnienia z dostawcami.','On the phone, confirm the caller’s right to the case before passing context to a colleague. Voice services, booking and reminders require provider checks.')}</p>
      </More>
      <More title={t('Spotkania i podpowiedzi dla zespołu','Meetings and team assistance')} icon={Headphones}>
        <p>{t('Za wiedzą i zgodą uczestników asystent może zestawić ustalenia z zaakceptowanym zakresem oferty. Na przykład przypomni o brakującym terminie montażu. Prowadzący wybiera, co zapisać, komu pokazać notatkę i kiedy ją usunąć. Bez zgody pozostają ręczne ustalenia.','With participants informed and consenting, an assistant can compare decisions with an approved quote and flag a missing installation date. The host chooses what to save, who can read the notes and when to delete them. Without consent the host takes notes manually.')}</p>
      </More>
      <More title={t('Oferta, strona i publikacja z akceptacją','A quote, a landing page and an approved post')} icon={Layers3}>
        <p>{t('Czy to właściwy wariant i czy cena nadal obowiązuje? Handlowiec potwierdza dostępność, minimalną marżę i datę oferty. Te same zatwierdzone pola mogą zasilić kartę produktu, stronę kampanii i szkic posta. Przed wypuszczeniem materiału redaktor wybiera wersję, język, kanał i termin.','Is the variant correct and the price still valid? Sales checks availability, the margin floor and quote validity. The same approved fields can supply a product page, a campaign page and a draft post. An editor chooses the version, language, channel and release time.')}</p>
      </More>
    </div>
  </section>
}

const topics=Object.keys(subjects) as Subject[]
const icons={claims:MessageSquare,parcels:Package,invoices:Inbox}

function Takeaway(){
  const {en,t,subject,copy}=useDay()
  const [saved,save]=useState(false)
  function download(){
    const file=new Blob(['\ufeff',localPlan(en,subject)],{type:'text/plain;charset=utf-8'})
    const url=URL.createObjectURL(file)
    const link=document.createElement('a')
    link.href=url
    link.download='B-AI-'+(en?'plan-en-':'plan-pl-')+subject+'.txt'
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(()=>URL.revokeObjectURL(url),20000)
    save(true)
    baiEvent('bai_setup_download','setup')
  }
  return <div className="day-takeaway">
    <Tag tone="lilac" icon={ClipboardList}>{copy(subjects[subject])}</Tag>
    <h3>{t('Wystarczą trzy zdania','Three sentences are enough')}</h3>
    <ol>{[
      t('Kiedy zaczyna się sprawa i gdzie to widzicie?','What starts the work and where do you see it?'),
      t('W którym miejscu ktoś dziś czeka albo przepisuje dane?','Where do people wait or enter the same data twice?'),
      t('Kto sprawdza wynik i po czym pozna poprawę?','Who checks the result and how would they recognise an improvement?'),
    ].map((text,i)=><li key={i}><span>{i+1}</span>{text}</li>)}</ol>
    <p>{t('Na podstawie tego opisu ustalimy zakres i przygotujemy wycenę wdrożenia oraz miesięcznych kosztów.','We use this outline to define the work and quote setup and monthly costs.')}</p>
    <button className="day-light" data-testid="download-plan" onClick={download}><Download size={18} aria-hidden/>{t('Pobierz plan wdrożenia','Download deployment plan')}</button>
    <Drawer.Close className="day-outline" nativeButton={false}
      render={<a href={en?'/en/b-ai/#contact':'/b-ai/#contact'}/>}>
      <Mail size={17} aria-hidden/>{t('Kontakt w B-AI','Contact B-AI')}
    </Drawer.Close>
    <p className="day-note" role="status">{saved?t('Przygotowano plik TXT na tym urządzeniu. Żadne zapytanie nie zostało wysłane.','Your TXT file has been prepared on this device. No enquiry has been sent.'):t('Plan zapiszesz u siebie jako plik TXT. Na początek wystarczy opis bez danych klientów.','Save the plan as a local TXT file. Start with a brief description without customer data.')}</p>
  </div>
}

export function Deployment(){
  const {t,subject,choose,copy}=useDay()
  const plan=plans[subject]
  return <section className="day-chapter" id="wdrozenie" tabIndex={-1}>
    <Header id="pilot" eyebrow={t('Wdrożenie','Implementation')} title={t('Jak wygląda wdrożenie w firmie?','How does deployment work?')}>
      {t('Zobacz trzy przykładowe zakresy. Możemy objąć jednym wdrożeniem kilka działów i podłączyć kolejne procesy.','Explore three example scopes. One deployment can serve several teams and expand to include more workflows.')}
    </Header>
    <div className="day-plan day-module" data-local="plan">
      <div className="day-plan-left">
        <fieldset><legend>{t('Co dziś zajmuje Wam czas?','What takes up your time today?')}</legend>
          {topics.map(key=>{
            const Icon=icons[key]
            return <label key={key} data-chosen={subject===key}>
              <input type="radio" name="setup" checked={key===subject} value={key} data-testid={'plan-'+key} onChange={()=>choose(key)}/>
              <Icon size={20} aria-hidden/>{copy(subjects[key])}
              <span>{key===subject?<Check size={19} aria-hidden/>:<ChevronRight size={17} aria-hidden/>}</span>
            </label>
          })}
        </fieldset>
        <p className="day-note"><FolderLock size={19} aria-hidden/>{t('Plan zmienia się tylko u Ciebie. Dostęp do danych ustalamy osobno, za zgodą właściciela procesu.','This plan changes only in your browser. The process owner approves any data access separately.')}</p>
        <Trial key={subject}/>
      </div>
      <div className="day-schedule" data-testid="plan-output" data-plan={subject}>
        <Tag icon={ClipboardList}>{t('Plan wdrożenia','Deployment plan')}</Tag>
        <h3 aria-live="polite"><Change id={subject}>{copy(plan.title)}</Change></h3>
        <ol>{sequence.map(([key,title],i)=><li key={key}>
          <div className="day-index">0{i+1}</div><div><strong>{copy(title)}</strong><p>{copy(plan[key])}</p></div>
        </li>)}</ol>
        <Sheet label={t('Przygotuj się do wyceny','Prepare for a quote')} title={t('Wycena wdrożenia','Implementation quote')} className="day-light"
          about={t('Przygotuj krótki opis. Nie podawaj nazwisk, numerów zamówień ani haseł.','Prepare a short description. Leave out names, order numbers and passwords.')}><Takeaway/></Sheet>
      </div>
    </div>
  </section>
}
