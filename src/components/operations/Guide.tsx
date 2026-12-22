import { shipmentPlan, dimensionLabel } from "@/lib/bai/parcel"
import { ArrowLeft, ChevronRight, LayoutDashboard, MessageCircle, Rotate3d } from "lucide-react"
import { operationPath, workflowIndex, type AreaKey, type Region } from "@/content/operations"
import { stories } from "@/content/operating-stories"
import { automationRoutes } from "@/content/automation-routes"
import { languages, structured, name } from "./workflow"
import { Directory, department, WorkLink } from "./Directory"
import { TestDesk, Measure } from "./Lab"
import "./guide.css"

const scenes={
  hiring:["dokumenty kadrowe","personnel records"],
  cases:["kolejka reklamacji","claim priority"],quality:["usterki urządzeń","device faults"],bill:["kontrola faktury","invoice review"],
  packing:["koszt paczki","parcel cost"],campaign:["marża kampanii","campaign margin"],payments:["rozliczenie wpłat","payment matching"],
  quote:["oferta handlowa","sales quote"],mailroom:["wspólna skrzynka","shared inbox"],stock:["wybór dostawcy","supplier choice"],
}
function ShippingResult({lang,id}:{lang:Region;id:AreaKey}){
  const en=lang==="en",t=languages(en),product=(en?"/en":"")+"/b-ai/"
  const {load,present,summary,total,recommendation}=shipmentPlan
  if(!recommendation||!load)return null
  const currency=(n:number)=>new Intl.NumberFormat(en?"en-GB":"pl-PL",{style:"currency",currency:"PLN"}).format(n/100)
  const title=id==="parcels"?t("Którą dopłatę można wyeliminować?","Which surcharge could go away?"):
    id==="routes"?t("Co sprawdzić przed załadunkiem?","What else can we check before loading?"):
    id==="transport"?t("Co poza trasą wpływa na koszt transportu?","What else affects transport costs?"):
    t("Jaki karton proponuje B-AI?","Which box does B-AI recommend?")
  return <section className="work-unit" data-testid="work-shipping" id="cost">
    <div className="work-intro"><div><p className="work-kicker">{t("Rekomendacja B-AI · dane przykładowe","B-AI recommendation · sample data")}</p>
      <h2>{title}</h2></div>
      <p>{t("B-AI łączy historię nadań z fakturami przewoźnika. Po podłączeniu A4G może uwzględnić też ceny i marże. Sam dobiera rozmiar i liczy efekt, uwzględniając czas pakowania, dopłaty, wypełnienie i ryzyko uszkodzenia.",
        "B-AI matches shipment records with carrier invoices. Connecting A4G can add costs and margins. B-AI selects the box and calculates the difference automatically, accounting for labour, surcharges, padding and damage risk.")}</p>
    </div>
    <div className="work-three">
      <div><span>{t("Powtarzalny ładunek","Common load")}</span><h3>{dimensionLabel(load)}</h3><p>{summary.matched} {t("z","of")} {total} {t("paczek ma ten sam wymiar i standardowe zabezpieczenie.","parcels have these dimensions and use standard protection.")}</p></div>
      <div><span>{t("Proponowany karton","Suggested box")}</span><h3>{dimensionLabel(recommendation.carton.outside)}</h3><p>{t("Zastępuje karton","Replaces the")} {dimensionLabel(present.outside)}{t(". Pozostaje miejsce na zabezpieczenie."," box with space to spare for padding.")}</p></div>
      <div><span>{t("Potencjalna różnica netto · 30 dni","Estimated net difference · 30 days")}</span>
      <h3>{currency(recommendation.subtotal)}</h3><p>{currency(recommendation.delta)} {t("na paczce przed kosztami wdrożenia i utrzymania.","per shipment before setup and running costs.")}</p></div>
    </div>
    <div className="work-links"><a className="work-pill light" href={product+"#paczki"}>{t("Zobacz, jak B-AI wybrał rozmiar","See how B-AI picked the size")}</a></div>
  </section>
}

export function Guide({lang,id}:{lang:Region;id?:AreaKey}){
  const en=lang==="en",t=languages(en),hub=operationPath(lang),product=(en?"/en":"")+"/b-ai/"
  const story=id&&stories[id][lang],entry=id&&workflowIndex[id]
  const shipping=id&&["packaging","parcels","transport","routes"].includes(id)
  const chat=product+(id?"#ask-work-"+id:"")
  return <main lang={lang} className="work-guide">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured(lang,id)).replace(/</g,"\\u003c")}}/>
    <div className="work-shell">
      {id&&story&&entry?<article data-section={entry.domain}>
        <div className="work-path"><a href={hub}><ArrowLeft aria-hidden="true"/>{name(lang)}</a><ChevronRight aria-hidden="true"/>{department(en)[entry.domain]}</div>
        <div className="work-head">
          <div className="work-lead">
            <h1>{story.title}</h1>
            <h2>{story.question}</h2><p>{story.reply}</p>
            <div className="work-links">
              <a href={chat} data-testid="work-ask" className="work-pill light"><MessageCircle aria-hidden="true"/>{t("Zapytaj B-AI","Ask B-AI")}</a>
              <a className="work-pill" href="#cost">{shipping?t("Pokaż rekomendację","See recommendation"):t("Policz koszt","Estimate cost")}</a>
            </div>
          </div>
          <TestDesk key={id} lang={lang} id={id}/>
        </div>
        <section className="work-unit">
          <div className="work-intro"><div>
            <p className="work-kicker">{t("Wdrożenie na zamówienie","Custom implementation")}</p>
            <h2>{t("Od czego zacząć?","Where to start")}</h2></div>
            <p>{story.scope}</p></div>
          <div className="work-three">
            {[[t("Dane wejściowe","Inputs"),story.source],[t("Kto decyduje","Decision owner"),story.owner],[t("Jak ocenić efekt","What to measure"),story.measure]].map(([label,body],i)=>
              <div key={label}><span>0{i+1}</span><h3>{label}</h3><p>{body}</p></div>)}
          </div>
          <div className="work-try">
            <div><span aria-hidden="true" className="work-orbit"/>
              <div><span>{t("Powiązany przykład na planszy","Related workspace example")}</span>
                <h3>B-AI · {scenes[entry.scene][en?1:0]}</h3></div>
            </div>
            <a className="work-pill" href={product+(en?"?workflow=":"?proces=")+entry.scene+"#przestrzen"} data-testid="work-see"><LayoutDashboard aria-hidden="true"/>{t("Otwórz planszę","Open workspace")}</a>
          </div>
          {(id==="claims"||id==="repairs")&&<div className="work-try work-inspect">
            <div><Rotate3d size={32} aria-hidden="true"/>
              <div><span>{t("Przyjęcie sprzętu do serwisu","Service intake")}</span>
                <h3>{t("Klient wskazuje usterkę na modelu","A customer points to the problem")}</h3>
                <p>{t("Wskaż część ekspresu. Sprawdź, jaki opis i pytanie zobaczy serwis w zgłoszeniu.",
                  "Pick a part on the coffee machine and check the symptom and follow-up question in the ticket.")}</p></div>
            </div>
            <a className="work-pill" href={product+(en?"?workflow=":"?proces=")+"cases&view=3d#przestrzen"} data-testid="service-example">
              {t("Wypróbuj model 3D","Try the 3D model")}
            </a>
          </div>}
        </section>
        <section className="work-unit">
          <p className="work-kicker">{entry.name[lang]}</p><h2>{t("Sześć sytuacji z pracy zespołu","Six situations your team may face")}</h2>
          <div className="work-examples">
            {story.examples.map(([caseTitle,explanation])=><div key={caseTitle}><h3>{caseTitle}</h3><p>{explanation}</p></div>)}
          </div>
        </section>
        {shipping?<ShippingResult lang={lang} id={id}/>:<Measure key={id} id={id} lang={lang}/>}
        <section className="work-unit" id="faq">
          <div className="work-intro"><div><p className="work-kicker">{t("Przed decyzją","Before you decide")}</p>
            <h2>{t("Kiedy wystarczy obecny program?","When is the current software enough?")}</h2></div>
            <div className="work-faq"><p>{story.skip}</p>
              {story.faq.map(([q,a])=><details key={q}><summary>{q}<ChevronRight aria-hidden="true"/></summary><p>{a}</p></details>)}
            </div>
          </div>
        </section>
        <section className="work-unit">
          <div className="work-index"><h2>{t("Powiązane procesy","Related workflows")}</h2><a href={hub}>{t("Wszystkie procesy","All workflows")}</a></div>
          <div className="work-list work-related">
            {story.related.map(i=><WorkLink key={i} id={i} lang={lang}/>)}
          </div>
        </section>
      </article>:<>
        <Directory lang={lang}/>
        <section className="work-unit"><div className="work-intro"><div><p className="work-kicker">{t("Wybór rozwiązania","Choosing a solution")}</p>
          <h2>{t("Gotowy program czy wdrożenie na zamówienie?","Off the shelf or custom software?")}</h2></div>
          <p>{t("Do wystawiania faktur czy drukowania etykiet zwykle wystarczy gotowy program. Kiedy ktoś codziennie przenosi dane między pocztą, magazynem i księgowością, warto sprawdzić, czy systemy da się połączyć. W Bernecki.dev zaczynam od jednej czynności i ustalam z zespołem, po czym poznamy poprawę.",
            "Standard software often covers invoicing and label printing. When someone copies data between the inbox, warehouse and finance every day, check which systems can work together. At Bernecki.dev I start with one task and agree with the team how to measure improvement.")}</p>
        </div>
        <div className="work-try">
          <div><span aria-hidden="true" className="work-orbit"/><div><span>{t("Sprawdź samodzielnie","Try it yourself")}</span>
            <h3>{t("Od wiadomości do odbioru sprzętu","From first message to collection")}</h3></div></div>
          <a className="work-pill" href={product+(en?"?workflow=map":"?proces=mapa")+"#przestrzen"}><LayoutDashboard aria-hidden="true"/>{t("Otwórz planszę","Open workspace")}</a>
        </div>
        </section>
      </>}
      <section className="work-end">
        <h2>{t("Opowiedz o jednej sprawie","Walk me through one case")}</h2>
        <p>{t("Wystarczą nazwy narzędzi i krótki opis tego, co zespół robi ręcznie. Pomiń dane klientów.","The names of your tools and one manual step are enough. Leave customer details out.")}</p>
        <div className="work-links"><a className="work-pill light" href={chat}><MessageCircle aria-hidden="true"/>{t("Wypróbuj czat","Try the chat")}</a>
          <a className="work-pill" href={product+"#contact"}>{t("Indywidualna wycena","Request a quote")}</a></div>
      </section>
      <footer><span>Kacper Bernecki · 22.12.2026</span>
        <a href={automationRoutes.case[lang]}>{t("Projekt B-AI","B-AI project")}</a>
        <a href={automationRoutes.workers[lang]}>{t("Cyfrowi pracownicy","Digital workers")}</a>
        <a href={automationRoutes.process[lang]}>{t("Automatyzacja procesów","Process automation")}</a></footer>
    </div>
  </main>
}
