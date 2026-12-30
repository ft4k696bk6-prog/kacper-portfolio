import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ArrowRight, ShieldCheck, Wrench, CheckCircle2 } from "lucide-react";
import { rescueAlternates, rescueContact, rescueContent, rescueKeys, rescueOrigin, rescuePath, type RescueKey, type RescueLang } from "@/content/ai-rescue";
import "./services.css";
import "./ai-rescue.css";

export function rescueMetadata(key: RescueKey, lang: RescueLang): Metadata {
  const page=rescueContent[key][lang]; const url=rescueOrigin+rescuePath(key,lang);
  return {title:{absolute:page.title}, description:page.description, alternates:{canonical:url,languages:rescueAlternates(key)},
    openGraph:{title:page.title,description:page.description,url,type:"website",locale:lang==="pl"?"pl_PL":"en_US",alternateLocale:lang==="pl"?"en_US":"pl_PL",images:[rescueOrigin+"/api/share-image?view=business&lang="+lang+"&v=20261214-2"]},
    robots:{index:true,follow:true}};
}

const prices = {
  pl: [
    ["01", "Diagnoza", "490 zł", "Jeden zgłoszony incydent. Odtworzenie, ustalenie prawdopodobnej przyczyny, ryzyka, zalecenia i propozycja dalszej wyceny."],
    ["02", "Naprawa", "od 1 490 zł", "Uzgodniony zestaw poprawek, test konkretnego działania i opis zmian. Zakres potwierdzamy po diagnozie."],
    ["03", "Stabilizacja", "od 2 900 zł", "Szerszy zakres: uzgodnione testy regresji, obsługa wyjątków, instrukcja utrzymania i plan bezpiecznego wdrożenia."],
  ],
  en: [
    ["01", "Diagnosis", "PLN 490", "One reported incident. Reproduction, likely cause, risks, recommendations and a proposal for the next step."],
    ["02", "Repair", "From PLN 1,490", "Agreed corrections, a test of the affected action and change notes. Confirmed after diagnosis."],
    ["03", "Stabilisation", "From PLN 2,900", "Wider scope: agreed regression tests, error handling, maintenance notes and a safe deployment plan."],
  ],
} as const;

export function AiRescuePage({keyName,lang}:{keyName:RescueKey;lang:RescueLang}) {
  const en=lang==="en"; const t=(pl:string,english:string)=>en?english:pl;
  const page=rescueContent[keyName][lang]; const url=rescueOrigin+rescuePath(keyName,lang); const hub=rescuePath("hub",lang); const contact=rescueContact(keyName,lang);
  const nav = [[t("Usługi","Services"),en?"/en/services":"/uslugi"],...(keyName==="hub"?[]:[[rescueContent.hub[lang].label,hub]]),[page.label,rescuePath(keyName,lang)]];
  const provider={"@type":"Person","@id":rescueOrigin+"/#person",name:"Kacper Bernecki",url:rescueOrigin};
  const schema={"@context":"https://schema.org","@graph":[
    {"@type":"WebPage","@id":url+"#webpage",url,name:page.title,description:page.description,inLanguage:en?"en":"pl-PL",isPartOf:{"@id":rescueOrigin+"/#website"},mainEntity:{"@id":url+"#service"}},
    {"@type":"Service","@id":url+"#service",name:page.label,description:page.intro,url,provider,areaServed:{"@type":"Country",name:en?"Poland":"Polska"},serviceType:page.label},
    {"@type":"BreadcrumbList",itemListElement:nav.map(([name,path],i)=>({"@type":"ListItem",position:i+1,name,item:rescueOrigin+path}))},
    {"@type":"FAQPage",mainEntity:page.faq.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}}))},
  ]};
  const related=keyName==="hub"?rescueKeys.filter(k=>k!=="hub"):["hub" as const,...rescueKeys.filter(k=>k!=="hub"&&k!==keyName)];
  return <main className="site-page svc rescue-page" lang={lang} data-ai-rescue={keyName}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
    <div className="svc-shell">
      <nav className="svc-crumb" aria-label={t("Ścieżka nawigacji","Breadcrumb")}>
        {nav.map(([name,href],i)=><span className="rescue-crumb-item" key={href}>{i>0&&<span aria-hidden="true"> / </span>}{i===nav.length-1?<span aria-current="page">{name}</span>:<Link href={href}>{name}</Link>}</span>)}
      </nav>
      <header className="svc-intro rescue-intro">
        <div>
          <p className="svc-over rescue-kicker"><Wrench size={15} aria-hidden="true"/>{t("Kacper Bernecki · naprawa istniejących projektów","Kacper Bernecki · repair existing projects")}</p>
          <h1>{page.h1}</h1>
          <p className="svc-lead">{page.intro}</p>
          <div className="svc-actions"><Link href={contact} data-rescue-contact="hero">{t("Zgłoś problem","Describe the issue")} <ArrowUpRight size={17} aria-hidden="true"/></Link><a href="#ceny">{t("Zobacz ceny","See pricing")}</a></div>
          <p className="rescue-note"><ShieldCheck size={17} aria-hidden="true"/>{t("Zdalnie · najpierw diagnoza, potem decyzja o zmianach","Remote · diagnose first, then agree changes")}</p>
        </div>
        <section className="svc-brief rescue-brief" aria-labelledby="rescue-brief-title">
          <div className="rescue-brief-head"><span>{t("Pierwszy etap","First step")}</span><span className="rescue-tag"><span aria-hidden="true"/>{t("Jeden problem","One issue")}</span></div>
          <h2 id="rescue-brief-title">{t("Diagnoza", "Diagnosis")}</h2>
          <div className="rescue-amount">{t("490 zł","PLN 490")} <small>{t("netto · orientacyjnie","net · indicative")}</small></div>
          <p>{page.diagnosis}</p>
          <ol>{page.checks.map((check,i)=><li key={check}><span aria-hidden="true">0{i+1}</span>{check}</li>)}</ol>
          <div className="rescue-deliverable"><CheckCircle2 size={17} aria-hidden="true"/>{t("Wynik: raport i kolejny krok do decyzji","Result: findings and a decision-ready next step")}</div>
        </section>
      </header>
      <section className="svc-related rescue-symptoms" aria-labelledby="rescue-fit">
        <p className="svc-over">{t("Rozpoznaj swój problem","Recognise the symptom")}</p>
        <h2 id="rescue-fit">{t("Co przestało działać?","What stopped working?")}</h2>
        <div className="rescue-grid">{page.symptoms.map(([title,text],i)=><article key={title}><span className="rescue-card-index">0{i+1}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>
      <section className="svc-split rescue-accept" aria-labelledby="rescue-test"><div><p className="svc-over">{t("Nie kolejny prompt","Beyond another prompt")}</p><h2 id="rescue-test">{t("Sprawdzamy, czy naprawa działa.","Verify that the fix actually works.")}</h2><p>{page.acceptance}</p><Link className="rescue-text-link" href={page.guide[0]}>{page.guide[1]} <ArrowRight size={16} aria-hidden="true"/></Link></div><div><h3>{t("Co przygotować do diagnozy?","What should I prepare?")}</h3><p>{page.preparation}</p><p className="svc-decision">{page.limit}</p></div></section>
      <section className="svc-related rescue-pricing" id="ceny" aria-labelledby="rescue-price-title"><p className="svc-over">{t("Orientacyjna wycena","Indicative pricing")}</p><h2 id="rescue-price-title">{t("Zacznij od jednego problemu.","Start with one issue.")}</h2><p>{t("Proponowane stawki za pracę netto. Zakres, koszt i termin potwierdzamy przed zamówieniem. Hosting, API, licencje i stała opieka są oddzielne. Pierwsze zgłoszenie nie zamawia płatnej pracy.","Indicative net service fees. Scope, price and timing are confirmed before ordering. Hosting, APIs, licences and ongoing support are separate. An enquiry does not place a paid order.")}</p>
        <div className="rescue-grid rescue-price-grid">{prices[lang].map(([n,title,price,description],i)=><article key={n} className={i===0?"rescue-price-first":""}><span className="rescue-card-index">{n}</span><h3>{title}</h3><div className="rescue-price-value">{price}</div><span className="rescue-price-caption">{t("netto · orientacyjnie","net · indicative")}</span><p>{description}</p></article>)}</div>
        <div className="svc-subnav"><Link href={en?"/en/pricing":"/cennik"}>{t("Pełny cennik usług","Other service prices")}</Link><Link href={en?"/en/packages":"/pakiety"}>{t("Pakiety usług","Service packages")}</Link></div>
      </section>
      <section className="svc-split" aria-labelledby="rescue-proof"><div><p className="svc-over">{t("Sprawdź moje doświadczenie","Review my work")}</p><h2 id="rescue-proof">{t("Kod, integracje i działające projekty.","Code, integrations and working projects.")}</h2><p>{t("Poniżej przykład mojego zakresu technicznego. Nie przedstawiam go jako historii realizacji tej konkretnej usługi naprawczej ani obietnicy identycznego wyniku.","This is an example of my technical work, not a case study of this specific repair service or a promise of the same outcome.")}</p></div><div><Link className="svc-evidence" href={page.evidence[0]}><span>{page.evidence[1]}</span></Link><Link className="svc-evidence" href={page.broader[0]}><span>{page.broader[1]}</span></Link></div></section>
      <section className="svc-related" aria-labelledby="rescue-related"><h2 id="rescue-related">{t("Wybierz właściwy zakres naprawy","Choose the right repair")}</h2><div className="svc-grid rescue-related-grid">{related.map(k=><Link key={k} href={rescuePath(k,lang)}>{rescueContent[k][lang].label}</Link>)}</div></section>
      {keyName==="hub"&&<section className="svc-related" aria-label={t("Nowe automatyzacje","New automations")}><div className="svc-grid rescue-related-grid"><Link href={en?"/en/services/digital-employees/results":"/cyfrowi-pracownicy/rezultaty"}>{t("Nie naprawiasz awarii? Wybierz nowy rezultat B-AI","Not repairing a fault? Choose a new B-AI outcome")}</Link></div></section>}
      <section className="svc-split" aria-labelledby="rescue-faq"><div><p className="svc-over">FAQ</p><h2 id="rescue-faq">{t("Zanim zgłosisz awarię","Before reporting an issue")}</h2></div><div>{page.faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
      <section className="svc-close"><div><h2>{t("Opisz, co miało działać.","Tell me what should have happened.")}</h2><p>{t("Nie musisz jeszcze znać przyczyny. Pracujemy na uzgodnionym zakresie, a o kosztach i zmianach decydujesz przed rozpoczęciem.","You do not need to know the cause yet. We agree the scope, cost and changes before starting.")}</p><p className="svc-sign">Kacper Bernecki · Bernecki.dev</p></div><Link href={contact} data-rescue-contact="bottom">{t("Zgłoś problem","Describe the issue")} <ArrowUpRight size={17} aria-hidden="true"/></Link></section>
    </div>
  </main>;
}
