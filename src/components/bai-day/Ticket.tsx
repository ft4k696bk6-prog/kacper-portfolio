"use client"

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowDown, ArrowRight, BatteryFull, Check, ChevronLeft, ChevronRight, CircleCheck, CircleDashed,
  Coffee, Inbox, LockKeyhole, Mail, MessageSquare, Package, Pause, Play, RefreshCw, RotateCcw, Send,
  ShieldCheck, Signal, Truck, Wifi, Wrench, type LucideIcon,
} from 'lucide-react'
import { automationRoutes } from '@/content/automation-routes'
import { Iphone } from './vendor/Iphone'
import { Change, Sheet, Tag, useDay } from './shared'
import { cardStage, caseId, customerReply, startAccess, steps, type Channel } from './model'

const icons:LucideIcon[]=[Inbox,Truck,Wrench,Package,CircleCheck]

function VerifiedStatus({channel}:{channel:Channel}){
  const {t,copy,state}=useDay()
  const [access,set]=useState(startAccess(channel))
  const {identity,permission}=access
  const reply=customerReply(access,state.step)
  return <section className="day-verification" aria-label={t('Próba dostępu','Access check')} data-testid="check-view">
    <div className="day-steps">
      {[t('Tożsamość','Identity'),t('Prawo do sprawy','Case access'),t('Kanał','Channel')].map((step,i)=>{
        const ok=[identity,permission,access.channelAllowed][i]
        return <Tag key={step} tone={ok?'mint':'neutral'} icon={ok?Check:CircleDashed}>{step}</Tag>
      })}
    </div>
    <div className="day-exchange" role="status">
      <span>{t('„Co z moim zgłoszeniem?”','“What’s happening with my case?”')}</span>
      {reply.state==='unmatched'?<p>{t('Nie udało się potwierdzić konta. Samo imię, zdjęcie biletu lub numer sprawy nie wystarczy. Użyj linku wysłanego na adres z zamówienia.','We could not verify this account. A name, a pass image or a reference number is insufficient. Use the link sent to the email address on the order.')}</p>:
       reply.state==='review'?<p>{t('Tożsamość potwierdzona. Nie znaleźliśmy powiązania z zamówieniem. Obsługa musi je sprawdzić. Nie połączyliśmy rekordów.','Identity confirmed. The order link is missing. Staff need to check it. No records have been merged.')}</p>:
       reply.state==='blocked'?<p>{t('Brak możliwości odpowiedzi w tej rozmowie. Wiadomość może pozostać w folderze Prośby. Po weryfikacji otwórz stronę sprawy.','A reply is unavailable in this thread. The message may remain in Requests. Use the verified case page instead.')}</p>:
       <p><ShieldCheck size={18} aria-hidden/> {reply.number} · {copy(reply.current.label)}<br/>{t('Stan z 7 grudnia','Last updated 7 December')} · {reply.current.time}</p>}
    </div>
    <div className="day-controls">
      {reply.state==='unmatched'&&<button className="day-light" data-testid="verify-person" onClick={()=>set({...access,identity:true})}>
        {t('Symuluj potwierdzenie tożsamości','Simulate identity check')}</button>}
      {reply.state==='review'&&<button className="day-light" data-testid="verify-right" onClick={()=>set({...access,permission:true})}>
        {t('Pokaż pozytywną weryfikację przez obsługę','Show a successful staff check')}</button>}
      {reply.state==='blocked'&&<button className="day-light" data-testid="verify-link" onClick={()=>set({...access,channel:'link',channelAllowed:true})}>
        {t('Otwórz potwierdzony link w pokazie','Open verified demo link')}</button>}
      {identity&&<button className="day-outline" onClick={()=>set(startAccess(channel))}>{t('Ponów próbę','Try again')}</button>}
    </div>
    <p className="day-note">{t('To symulacja bez logowania. Wdrożenie wymaga sprawdzenia powiązania konta, uprawnienia do konkretnej sprawy i zasad danego kanału. Karta Wallet nie identyfikuje konta Meta.','This example has no sign-in. A deployment must check the account link, access to the specific case and the rules of the channel. A Wallet pass cannot verify a Meta account.')}</p>
  </section>
}

export function AccessScenario({start='instagram'}:{start?:Channel}){
  const {t}=useDay()
  const [from,pick]=useState<Channel>(start)
  const channels:Record<Channel,string>={instagram:'Instagram', messenger:'Messenger',mail:'E-mail',form:t('Formularz','Form'),phone:t('Infolinia','Phone'),link:t('Strona sprawy','Case page')}
  return <>
    <label className="day-select">{t('Skąd wraca klient?','Where did the customer get in touch?')}
      <select value={from} onChange={e=>pick(e.target.value as Channel)}>
        {Object.entries(channels).map(([v,n])=><option key={v} value={v}>{n}</option>)}
      </select>
    </label>
    <VerifiedStatus key={from} channel={from}/>
    {from==='phone'&&<p className="day-note">{t('Po weryfikacji konsultant przejmuje rozmowę z kontekstem. Gdy weryfikacja się nie uda, dostaje jedynie prośbę o bezpieczny kontakt.','A verified handoff includes case context. If verification fails, the operator sees only a request for a secure callback.')}</p>}
  </>
}
export function VerifyLink({compact=false}:{compact?:boolean}){
  const {t}=useDay()
  return <Sheet title={t('Dostęp do sprawy','Access to your case')}
    about={t('Wariant przykładowy. Nie wpisuj żadnych danych.','Example only. No personal details required.')}
    label={t('Bezpieczny link','Secure link')} className={compact?'day-pass-link':'day-outline'} icon={LockKeyhole}>
    <AccessScenario start="link"/>
  </Sheet>
}
export function ProgressLine({active}:{active:number}){
  return <div className="day-progress" aria-hidden>{steps.map((s,i)=><i key={s.time} data-done={i<=active}/>)}</div>
}

export function Wallet({platform}:{platform:'apple'|'google'}){
  const {t,copy,state}=useDay()
  const index=cardStage(state),step=steps[index],Icon=icons[index]||RefreshCw
  const label=step?copy(step.label):t('Czekam na dane','Waiting for data')
  const brand=platform==='apple'?'Apple Wallet':'Google Wallet'
  return <Iphone>
    <div className="day-wallet" data-kind={platform}>
      <div className="day-signal" aria-hidden><span>{steps[state.step].time}</span><span><Signal/><Wifi/><BatteryFull/></span></div>
      <div className="day-pass-title"><span>{brand}</span><span>{t('Przykład','Sample')}</span></div>
      <div className="day-pass" data-tone={step?.tone||'neutral'}>
        <div className="day-pass-art">
          <div className="day-pass-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/bai/orbit.svg" width={26} height={26} alt=""/>B-AI
          </div>
          <div className="day-pass-stamp" aria-hidden><Icon strokeWidth={1.6}/></div>
          <div className="day-ref">{t('Numer sprawy','Case number')}</div>
          <strong>{caseId}</strong>
        </div>
        <div className="day-pass-content">
          <span>{t('Status','Status')}</span>
          <div data-testid="wallet-label"><Change id={index}>{label}</Change></div>
          <ProgressLine active={index}/>
          <p data-testid="wallet-time">{step?t('7 gru','7 Dec')+' · '+step.time:t('Brak aktualizacji','No update yet')}</p>
        </div>
        <div className="day-perf"/>
        <VerifyLink compact/>
      </div>
      <div className="day-wallet-foot" data-lag={state.delayed}>
        {state.delayed?<RefreshCw aria-hidden/>:<LockKeyhole aria-hidden/>}
        <span>{state.delayed?t('Opóźniona aktualizacja','Update delayed'):t('Bez danych osobowych','No personal details')}</span>
      </div>
      <div className="day-home" aria-hidden/>
    </div>
  </Iphone>
}

function StagePanel(){
  const {t,copy,state,dispatch}=useDay()
  const {step}=state,s=steps[step]
  const last=step===steps.length-1
  return <section className="day-console" aria-label={t('Panel zespołu','Team dashboard')}>
    <div className="day-console-head"><span className="day-dot"/>{t('Panel zespołu','Team dashboard')}<span>{t('Pokaz','Demo')}</span></div>
    <div className="day-console-name">
      <span className="day-mark"><Coffee size={21} strokeWidth={1.7} aria-hidden/></span>
      <div><strong>{t('Ekspres do kawy','Coffee machine')}</strong><span>{caseId}</span></div>
    </div>
    <div className="day-console-body" data-tone={s.tone} data-testid="team-state">
      <small>{copy(s.by)+' · '+s.time}</small>
      <div className="day-console-status" aria-live="polite" aria-atomic="true">
        <Change id={step}>{copy(s.label)}</Change>
      </div>
      <div className="day-next-note">{copy(s.todo)}</div>
      <ProgressLine active={step}/>
      <div className="day-step-nav">
        <button className="day-icon" disabled={step===0} aria-label={t('Poprzedni etap','Previous step')} onClick={()=>dispatch({type:'show',step:step-1})}>
          <ChevronLeft size={17} aria-hidden/></button>
        <span>{step+1} / {steps.length}</span>
        <button className="day-next" onClick={()=>dispatch(last?{type:'reset'}:{type:'show',step:step+1})} data-testid="next-stage">
          {last?t('Powtórz','Replay'):t('Dalej','Next')}
          {last?<RotateCcw size={15} aria-hidden/>:<ChevronRight size={16} aria-hidden/>}
        </button>
      </div>
    </div>
  </section>
}

function PhoneScene(){
  const {t}=useDay()
  const [platform,set]=useState<'apple'|'google'>('apple')
  return <div className="day-stage">
    <div className="day-stage-center">
      <StagePanel/>
      <Wallet platform={platform}/>
    </div>
    <div className="day-phones" role="group" aria-label={t('Wygląd przykładowej karty','Sample pass style')}>
      {(['apple','google'] as const).map(k=><button key={k} aria-pressed={k===platform} onClick={()=>set(k)}>
        {k==='apple'?'Apple Wallet':'Google Wallet'}
      </button>)}
    </div>
  </div>
}

export function Hero({pause,system}:{pause:()=>void;system:boolean}){
  const {en,t,still,assign,choose}=useDay()
  return <>
    <header className="day-hero">
      <div className="day-promise">
        <div className="day-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/bai/orbit.svg" width={35} height={35} alt=""/>
          <strong>B-AI</strong><span aria-hidden/><Link href={automationRoutes.author[en?'en':'pl']}>Kacper Bernecki</Link>
          <button className="day-motion" aria-pressed={still} disabled={system} title={system?t("Ustawienie urządzenia","Device preference"):undefined} onClick={pause}>{still?<Play size={14} aria-hidden/>:<Pause size={14} aria-hidden/>}
          {still?t('Mniej ruchu','Less motion'):t('Ogranicz ruch','Reduce motion')}</button>
        </div>
        <h2>{t('Klient zna status.','Customers know the status.')} <span>{t('Firma wie, co zrobić dalej.','Your team knows what’s next.')}</span></h2>
        <p>{t('B-AI zbiera informacje ze sklepu, skrzynki i serwisu. Pokazuje, kto ma wykonać następny krok i ile zostało czasu.','B-AI checks orders, emails and repair updates. See who needs to act and by when.')}</p>
        <div className="day-controls">
          <a className="day-light" href="#sprawa" onClick={()=>choose('claims')}>{t('Prześledź reklamację','Follow a claim')}<ArrowDown size={18} aria-hidden/></a>
          <a className="day-link" href="#wdrozenie">{t('Plan wdrożenia','Deployment plan')}<ArrowRight size={16} aria-hidden/></a>
        </div>

      </div>
      <PhoneScene/>
    </header>
    <nav className="day-start" aria-label={t('Trzy sprawy do sprawdzenia','Three tasks to explore')}>
      {[
        {icon:Mail,href:'#sprawa',name:t('Która sprawa jest pilna?','Which case needs me first?'),label:t('Reklamacje','Claims')},
        {icon:MessageSquare,href:'#dzialy',name:t('Do kogo trafi faktura?','Who should receive this invoice?'),label:t('Jedna skrzynka','Shared inbox')},
        {icon:Package,href:'#paczki',name:t('Ile kosztuje ten karton?','What does this carton cost?'),label:t('Paczki','Parcels')},
      ].map(({icon:Icon,name,label,href})=><a href={href} key={href} onClick={()=>{
        choose(href==='#sprawa'?'claims':href==='#paczki'?'parcels':'invoices')
        if(href==="#dzialy") assign("support")
      }}><Icon size={22} strokeWidth={1.6} aria-hidden/><span><small>{label}</small>{name}</span><ChevronRight size={17} aria-hidden/></a>)}
    </nav>
  </>
}

export function SyncWidget(){
  const {t,state,dispatch,copy}=useDay()
  const current=steps[state.step],cached=steps[cardStage(state)]
  return <div className="day-pair" data-testid="sync-demo">
    <article>
      <span><Send size={16} aria-hidden/>{t('Panel i strona po weryfikacji','Dashboard and verified page')}</span>
      <strong data-testid="source-label">{copy(current.label)}</strong>
      <small>{t('7 grudnia','7 December')} · {current.time}</small>
    </article>
    <article data-lag={state.delayed}>
      <span><RefreshCw size={16} aria-hidden/>{t('Karta klienta','Customer pass')}</span>
      <strong data-testid="cache-label">{cached?copy(cached.label):t('Czekam na dane','Waiting for data')}</strong>
      <small>{cached?t('7 grudnia','7 December')+' · '+cached.time:t('Brak aktualizacji','No update yet')}</small>
    </article>
    <div className="day-controls">
      <button data-testid="delay" className="day-outline" aria-pressed={state.delayed} onClick={()=>dispatch({type:state.delayed?'sync':'delay'})}>{state.delayed?t('Odśwież kartę','Refresh pass'):t('Opóźnij aktualizację','Delay the update')}</button>
      <VerifyLink/>
    </div>
    <p role="status" className="day-note">{state.delayed?t('Telefon może pokazać starszy etap. Klient może wrócić przez zweryfikowaną stronę lub poprosić o e-mail na potwierdzony adres.','The pass may be stale. Use the verified case page or request an email to the confirmed address.'):
      t('Karta jest dodatkiem. Odpowiedź na reklamację klient dostaje osobno na trwałym nośniku. Dostarczenie alertu zależy też od telefonu i ustawień.','The pass is optional. The formal response is delivered separately in a durable format. Notifications depend on the device and settings.')}</p>
  </div>
}
