"use client"

import {ArrowRight, Box, Braces, ChartNoAxesCombined, CircleHelp, FileCheck2, Layers, MessagesSquare, MonitorPlay, Plus, ShieldCheck} from 'lucide-react'
import {productFaq} from '@/content/bai-product'
import {automationRoutes} from '@/content/automation-routes'
import {operationPath} from '@/content/operations'
import './ending.css'

export function ProductEnding({en, project=false, contact}:{en:boolean;project?:boolean;contact?:()=>void}){
  const t=(pl:string,english:string)=>en?english:pl
  const lang=en?'en':'pl'
  const product=(en?'/en':'')+'/b-ai/'
  const labels=[
    [Layers,t('Zadania i możliwości','Tasks and capabilities')],
    [ShieldCheck,t('Dane i uprawnienia','Data and permissions')],
    [FileCheck2,t('Cena i wdrożenie','Pricing and implementation')],
  ] as const
  const links=[
    [Box,t('Programy dla firm','Business software'),t('30 procesów krok po kroku','30 step-by-step workflows'),operationPath(lang)],
    [MessagesSquare,t('Cyfrowi pracownicy','Digital employees'),t('Role w Twojej firmie','Roles in your company'),automationRoutes.workers[lang]],
    [ChartNoAxesCombined,t('Koszty wdrożenia','Implementation costs'),t('Co wpływa na wycenę','What shapes your quote'),automationRoutes.cost[lang]],
    project
      ? [Braces,t('Dla zespołu IT','For your IT team'),t('Architektura B-AI','B-AI architecture'),(en?'/en':'')+'/engineering/b-ai/'] as const
      : [MonitorPlay,t('B-AI na filmie','Watch B-AI in action'),t('Komputer i telefon','Desktop and mobile'),automationRoutes.case[lang]+'#ekrany'] as const,
  ] as const
  return <div className="bai-outro">
    <section id="faq" aria-labelledby="outro-title" className="bo-questions">
      <div className="bo-lead">
        <span><CircleHelp size={17} aria-hidden/> {t('Przed wdrożeniem','Before you start')}</span>
        <h2 id="outro-title">{t('Pytania o B-AI','Questions about B-AI')}</h2>
        <nav aria-label={t('Tematy pytań','Question topics')}>
          {labels.map(([Icon,label],i)=><a key={label} href={'#faq-'+i}><Icon size={18} aria-hidden/>{label}</a>)}
        </nav>
      </div>
      <div className="bo-list">
        {labels.map(([,label],i)=><section id={'faq-'+i} key={label} tabIndex={-1} aria-labelledby={'topic-'+i}>
          <h3 id={'topic-'+i}>{label}</h3>
          {productFaq[lang].slice(i*4,i*4+4).map(([q,a])=><details key={q}>
            <summary>{q}<Plus size={19} aria-hidden/></summary>
            <p>{a}</p>
          </details>)}
        </section>)}
      </div>
    </section>
    <nav className="bo-links" aria-label={t('Wdrożenie i przykłady','Deployment and examples')}>
      {links.map(([Icon,title,subtitle,url])=><a href={url} key={url}>
        <Icon size={21} aria-hidden/><strong>{title}</strong><span>{subtitle}</span><ArrowRight size={17} aria-hidden/>
      </a>)}
    </nav>
    <section id="rozmowa" className="ba-end">
      <div className="bo-orbit" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/bai/orbit.svg" width="216" height="216" loading="lazy" alt=""/>
      </div>
      <div className="bo-pitch">
        <span>B-AI · {t('Gotowy do wdrożenia','Ready for deployment')}</span>
        <h2>{t('Co możemy przejąć w Twojej firmie?','What can we take off your team’s plate?')}</h2>
        <p>{t('Opowiedz, co regularnie zabiera Wam czas lub pieniądze. Wrócimy z propozycją zadań dla B-AI oraz wyceną wdrożenia i utrzymania.','Tell us what keeps costing your team time or money. We’ll suggest tasks B-AI can handle and quote separately for setup and ongoing support.')}</p>
        <div className={project?'bcs-end bo-actions':'bo-actions'}>
          <a className="bo-try" href={project?product+'#chat':'#chat'}>{t('Zapytaj B-AI','Ask B-AI')}<ArrowRight size={18} aria-hidden/></a>
          {contact?<button className="ba-light" type="button" onClick={contact} aria-haspopup="dialog">{t('Indywidualna wycena','Request a quote')}</button>:
            <a className="ba-light" href={product+'#contact'} aria-haspopup="dialog" onClick={e=>{
              if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.defaultPrevented)return
              const quote=document.querySelector<HTMLButtonElement>('.ba-workspace[data-project=true] .ba-header .ba-light')
              if(quote){e.preventDefault();quote.click()}
            }}>{t('Indywidualna wycena','Request a quote')}</a>}
        </div>
      </div>
    </section>
    {project&&<p className="bo-credit">Kacper Bernecki · {t('Aktualizacja 22 grudnia 2026','Updated 22 December 2026')}</p>}
  </div>
}
