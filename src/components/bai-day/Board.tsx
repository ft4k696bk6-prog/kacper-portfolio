"use client"

import { useState } from 'react'
import { Tabs } from '@base-ui/react/tabs'
import { Drawer } from '@base-ui/react/drawer'
import { motion } from 'framer-motion'
import {
  AlarmClock, ArrowUp, ArrowUpRight, Boxes, ChartNoAxesColumn, Check, ChevronDown, ChevronRight, CircleCheck,
  FileText, Headphones, History, Layers3, LayoutDashboard, LockKeyhole, Package, ReceiptText, ShoppingBag, SlidersHorizontal, Undo2, Users, Warehouse as Store,
} from 'lucide-react'
import { departments, initialJournal, permissions, planView, roles, steps, suggestion, tasks, updateView, type Arrangement, type Journal, type Role } from './model'
import { Header, Hint, More, Sheet, Tag, useDay } from './shared'
import { Invoice, Marketing, Product, Stock, Supply, Warehouse } from './Commercial'
import { InboxView, type MailLog } from './Inbox'
import './composer.css'

const roleIcon={owner:LayoutDashboard,operations:Store,finance:ReceiptText,buying:Boxes,support:Headphones,marketing:ChartNoAxesColumn,sales:ShoppingBag,hr:Users}
const taskIcon={claims:AlarmClock,fees:Package,bank:ReceiptText,stock:Boxes,batch:Layers3,follow:Headphones,margin:ChartNoAxesColumn,late:AlarmClock,restricted:LockKeyhole}

function Facts({view,preview=false}:{view:Arrangement;preview?:boolean}){
  const {job,copy,t,state,still,goToRole}=useDay()
  return <ul className={'day-facts'+(preview?' sample':'')} data-testid={preview?'proposed-tiles':'current-tiles'}>
    {view.ids.map(key=>{
      const task=tasks[key]
      const Icon=taskIcon[key]
      const destination=task.by
      const detail=key==='stock'?t('F-21 · 60 dni','F-21 · 60 days'):
        key==='claims'?task.ref+' · '+copy(steps[state.step].label):task.ref
      const open=destination!==job&&!preview
      const content=<>
        <span className="day-kpi-label"><Icon aria-hidden size={16}/>{copy(task.title)}</span>
        <strong>{task.amount}</strong>
        <span className="day-kpi-small">{detail}</span>
        {open&&<span className="day-kpi-route">{copy(departments[destination])}<ChevronRight aria-hidden size={14}/></span>}
      </>
      return <motion.li layout={still?false:'position'} key={key} transition={{type:'spring',stiffness:340,damping:34}} data-key={key} data-tone={key==='claims'||key==='late'?'gold':key==='fees'?'mint':'blue'}>
        {open?<button onClick={()=>goToRole(destination)}>{content}</button>:<div>{content}</div>}
      </motion.li>
    })}
  </ul>
}
function Summary({view}:{view:Arrangement}){
  const {copy,t}=useDay()
  return <span>{view.morning?t('Rano · ','Morning · '):''}{view.ids.map(k=>copy(tasks[k].title)).join(' · ')}</span>
}
function Editor({log,apply}:{log:Journal;apply:(v:Arrangement|'undo')=>void}){
  const {job,t,copy,still}=useDay()
  const example=copy(suggestion[job])
  const [draft,type]=useState(example)
  const [response,show]=useState<ReturnType<typeof planView>|'done'|'undone'|null>(null)
  function propose(){
    if(!draft.trim()) return
    show(planView(job,draft))
  }
  function change(v:Arrangement|'undo'){
    apply(v)
    show(v==='undo'?'undone':'done')
  }
  function compose(value:string){show(null);type(value)}
  const proposed=response!==null&&typeof response==='object'
  return <section className="day-editor" data-local="view" aria-label={t('Zmiana układu','Edit the view')}>
    <div className="day-work-head">
      <div>
        <h3>{t('Co chcesz widzieć rano?','What should you see each morning?')}</h3>
        <p>{t('Dopasuj karty tej roli. Pokażę zmianę przed zatwierdzeniem.','Customise the cards for this role. You’ll see a preview before anything changes.')}</p>
      </div>
      <Tag icon={LockKeyhole} tone="lilac">{t('Tylko w tej karcie','This tab only')}</Tag>
    </div>
    {/* Reuses the B-AI chat composer and Enter convention, with a local command handler. */}
    <form data-local="true" className="day-composer" onSubmit={e=>{e.preventDefault();propose()}}>
      <textarea rows={2} maxLength={240} value={draft} aria-label={t('Polecenie do panelu','Dashboard request')} data-testid="prompt"
        autoComplete="off" placeholder={example} onChange={e=>compose(e.target.value)}
        onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing&&!matchMedia('(pointer:coarse)').matches){e.preventDefault();propose()}}}/>
      <div className="day-compose-tools">
        <button type="button" className="day-text" onClick={()=>compose(example)}>{t('Wstaw przykład','Use example')}</button>
        <button type="button" className="day-text" onClick={()=>compose(t('Pokaż wszystko','Show all'))}>{t('Pełny widok','Full view')}</button>
        <button className="day-send" type="submit" disabled={!draft.trim()} data-testid="try-view" aria-label={t('Pokaż prywatny podgląd','Preview changes')}><ArrowUp aria-hidden/></button>
      </div>
    </form>
    <div className="day-chat-answer" role="status" aria-live="polite">
      {response!==null&&<motion.div initial={still?false:{opacity:0,y:6}} animate={{opacity:1,y:0}} transition={{duration:still?0:.19}} className="day-chat-return">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/bai/orbit.svg" width={26} height={26} alt="B-AI"/>
        <div>
          {proposed?<><strong>{t('Prywatny podgląd','Private preview')}</strong><p><Summary view={response}/></p></>:
           response==='denied'?t('Ta prośba przekracza uprawnienia roli. Układ i dostęp do danych pozostały bez zmian.','This request is outside the role’s permissions. The layout and data access are unchanged.'):
           response==='unknown'?t('Tutaj mogę filtrować widoczne karty. Użyj nazwy karty lub wstaw przykład.','I can filter the cards available here. Try a card name or use the example.'):
           response==='done'?t('Zmieniono widok powyżej. Możesz go cofnąć.','The view above has changed. You can undo it.'):
           t('Przywrócono poprzedni widok.','The previous view has been restored.')}
        </div>
      </motion.div>}
    </div>
    {proposed&&<>
      <Facts view={response} preview/>
      <div className="day-controls">
        <button className="day-light" data-testid="apply-view" onClick={()=>change(response)}><Check size={18} aria-hidden/>{t('Zastosuj widok','Apply view')}</button>
        <button className="day-outline" onClick={()=>show(null)}>{t('Anuluj','Cancel')}</button>
      </div>
    </>}
    <div className="day-between day-changes">
      <button className="day-text" data-testid="undo-view" disabled={!log.undo.length} onClick={()=>change('undo')}><Undo2 size={16} aria-hidden/>{t('Cofnij','Undo')}</button>
      <Sheet title={t('Historia zmian','Change history')} label={t('Historia','History')+' · '+log.entries.length} icon={History}
       about={t('Wpisy dla tej roli pozostają w tej karcie do odświeżenia.','Changes for this role stay in this tab until you refresh.')}>
        <ol className="day-log" data-testid="view-log">
          {log.entries.map((entry,i)=><li key={i}><strong>{entry.action==='undo'?t('Cofnięto','Undone'):t('Zatwierdzono','Approved')}</strong><Summary view={entry.view}/></li>)}
          <li>{t('Widok początkowy','Initial view')} · {copy(departments[job])}</li>
        </ol>
      </Sheet>
    </div>
    <p className="day-note">{t('Pokaz obsługuje tylko lokalne filtry. Nie wpisuj danych osobowych. Widok poranny nie tworzy harmonogramu ani nowych uprawnień.','Only local filters are supported. Leave out personal data. A morning view creates no schedule and grants no permissions.')}</p>
  </section>
}

function Owner(){
  const {t,state,copy,goToRole}=useDay()
  const info: [Role,string,string][]=[
    ['support', t('Odpowiedź do 8 grudnia','Reply due 8 December'),state.reply?t('Szkic przypisano do oceny','Draft submitted for review'):t('Sprawdź szkic dla RMA-024','Review the RMA-024 draft')],
    ['sales',t('Jeden kontakt po terminie','One overdue follow-up'),t('Z-702 · brak czarnego filtra','Z-702 · black filter unavailable')],
    ['finance', t('Dopłata poza umową','Unmatched surcharge'),t('FV-78 · sprawdź 3,40 zł','FV-78 · check PLN 3.40')],
  ]
  return <>
    <div className="day-decisions">
      <h3>{t('Kto wykonuje kolejny krok?','Who takes the next step?')}</h3>
      {info.map(([role,title,line])=><button key={role} onClick={()=>goToRole(role)}>
        <CircleCheck size={18} aria-hidden/><span>{title}<small>{line}</small></span><b>{copy(departments[role])}</b><ArrowUpRight size={17} aria-hidden/>
      </button>)}
    </div>
    <Stock/>
    <Marketing compact/>
  </>
}

export function Board(){
  const {job,assign,t,copy,still,expandedRole,expandRole}=useDay()
  const [logs,update]=useState<Partial<Record<Role,Journal>>>({})
  const [mail,change]=useState<MailLog>({})
  const log=logs[job]??initialJournal(job)
  const compact=log.now.morning||log.now.ids.length<permissions[job].length
  const apply=(v:Arrangement|'undo')=>{
    expandRole(null)
    update(prior=>({...prior,[job]:updateView(job,prior[job]??initialJournal(job),v)}))
  }
  const showMail=<InboxView history={mail} assign={ref=>change(prior=>({...prior,[ref]:job}))}/>
  const label=t('Wybierz dział','Choose a department')
  return <section className="day-chapter" id="dzialy" tabIndex={-1}>
    <Header eyebrow={t('02   /   Panel firmy','02   /   Team dashboard')} title={t('Ta sama sprawa, inny następny krok.','The same case, a different next step.')}>
      {t('Przełącz dział. Magazyn czeka na skan, księgowość sprawdza fakturę, a obsługa pilnuje odpowiedzi. Każdy pracuje na tej samej historii.','Switch departments. The warehouse needs a scan, finance checks the invoice and support tracks the reply. Each team works from the same history.')}
    </Header>
    <Tabs.Root value={job} onValueChange={v=>{if(roles.includes(v as Role))assign(v as Role)}} className="day-workspace">
      <div className="day-workbar">
        <span><LayoutDashboard size={18} aria-hidden/>{t('Dzień w firmie','Your working day')}</span>
        <span>{t('Pon. 7 gru 2026','Mon 7 Dec 2026')}</span>
        <Tag icon={LockKeyhole} tone="lilac">{t('Symulacja','Simulation')}</Tag>
      </div>
      <Tabs.List className="day-departments" aria-label={label}>
        {roles.map(k=>{
          const Icon=roleIcon[k]
          return <Tabs.Tab key={k} value={k} id={'day-role-'+k} aria-controls={'day-room-'+k} data-testid={'tab-'+k}><Icon size={16} aria-hidden/>{copy(departments[k])}</Tabs.Tab>
        })}
      </Tabs.List>
      <div className="day-mobile-role">
        <Sheet title={label} about={t('Przeglądasz fikcyjne dane. W firmie każdy widzi tylko zatwierdzone role.','You’re viewing synthetic data. In a real deployment, staff see only authorised roles.')}
          icon={SlidersHorizontal} label={copy(departments[job])+' · '+t('Zmień dział','Switch team')}>
          <div className="day-role-drawer">
            {roles.map(k=>{const Icon=roleIcon[k];return <Drawer.Close key={k} onClick={()=>assign(k)} data-testid={'switch-'+k} aria-pressed={k===job}><Icon size={20} aria-hidden/>{copy(departments[k])}{job===k&&<Check size={16} aria-hidden/>}</Drawer.Close>})}
          </div>
        </Sheet><ChevronDown size={18} aria-hidden/>
      </div>
      {roles.map(k=><Tabs.Panel keepMounted className="day-room" value={k} key={k} id={'day-room-'+k} aria-labelledby={'day-role-'+k}>{k===job&&
        <motion.div key={job} initial={still?false:{opacity:.86}} animate={{opacity:1}} transition={{duration:still?0:.18}}>
          <div className="day-between day-room-head">
            <h3>{copy(departments[job])}<span aria-hidden> · </span><span>{log.now.morning?t('poranek','morning'):t('dzisiaj','today')}</span></h3>
            <div className="day-clock">{t('Karty','Cards')} · {log.now.ids.length}
              <Hint label={t('Co liczymy?','What do we count?')}>{t('Każda karta liczy inny zbiór. Jedna sprawa może wymagać kilku czynności. Nie sumujemy tych liczb.','Cards represent separate sets. One case may need several actions, so these numbers should not be added together.')}</Hint>
            </div>
          </div>
          <Facts view={log.now}/>
          {compact&&<button type="button" className="day-outline day-detail-toggle" data-testid="room-details"
            aria-expanded={expandedRole===job} aria-controls={'day-details-'+job} onClick={()=>expandRole(expandedRole===job?null:job)}>
            {expandedRole===job?t('Ukryj szczegóły działu','Hide team details'):t('Pokaż szczegóły działu','Show team details')}
          </button>}
          <div className="day-room-content" id={'day-details-'+job} hidden={compact&&expandedRole!==job}>
            {job==='owner'&&<Owner/>}
            {job==='support'&&showMail}
            {job==='operations'&&<Warehouse/>}
            {job==='sales'&&<><Product/><More title={t('Zapytanie o współpracę','Partnership enquiry')} icon={FileText}>{showMail}</More></>}
            {job==='buying'&&<Supply/>}
            {job==='finance'&&<><Invoice/><More title={t('Zobacz oryginał FV-78 w skrzynce','See the original FV-78 email')} icon={FileText}>{showMail}</More></>}
            {job==='marketing'&&<Marketing/>}
            {job==='hr'&&showMail}
          </div>
          <Editor key={job} log={log} apply={apply}/>
        </motion.div>
      }</Tabs.Panel>)}
    </Tabs.Root>
  </section>
}
