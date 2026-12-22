"use client"
import { useState } from "react"
import { CalendarRange, ChartPie, FileArchive, Factory, DraftingCompass, Users, Phone, MapPinned, Forklift, PackageOpen, Handshake, FileSignature, Building2, IdCard, ArrowRight, BadgeEuro, Boxes, ChartNoAxesCombined, CircleHelp, ClipboardCheck,
  FileClock, FileInput, Headset, Inbox, PackageCheck, ReceiptText, RefreshCcw,
  Search, ShoppingBag, Truck, Wallet, Wrench, X } from "lucide-react"
import { areaKeys, operationPath, workflowIndex, type AreaKey, type Domain, type Region } from "@/content/operations"
import { stories } from "@/content/operating-stories"
import { Bill } from "./Bill"
import { languages, guideName } from "./workflow"
import { Orbit } from "lucide-react"

export const symbol={
  claims:Headset,returns:RefreshCcw,invoices:ReceiptText,payments:Wallet,parcels:Truck,contracts:FileClock,spend:BadgeEuro,
  acquisition:Handshake,transport:Truck,routes:MapPinned,packaging:PackageOpen,quotes:FileSignature,production:Factory,
  field:Forklift,appointments:CalendarRange,hr:Users,documentation:FileArchive,projects:Building2,reporting:ChartPie,
  loyalty:IdCard,calls:Phone,design:DraftingCompass,
  repairs:Wrench,inventory:Boxes,margin:ChartNoAxesCombined,inbox:Inbox,quality:ClipboardCheck,buying:ShoppingBag,orders:PackageCheck,leads:FileInput
}

export const department=(en:boolean)=>{
  const t=languages(en)
  return {all:t("Wszystkie","All"),support:t("Obsługa i zespół","Support & people"),finance:t("Finanse","Finance"),
    sales:t("Sprzedaż","Sales"),supply:t("Operacje i logistyka","Operations & logistics")}
}

const terms: Record<AreaKey,string>={
  acquisition:"b2b pozyskiwanie nowych klientów leady generowanie leadów prospecting marketing sprzedaż CRM leads sales growth",
  transport:"logistyka transport przewozy spedycja spedytor kierowca kierowcy przewoźnicy TMS GPS dispatch truck freight",
  routes:"optymalizacja trasy rozwożenie kurierzy dojazd dojazdy samochody flota ciężarówka logistyka drops fleet routing",
  packaging:"opakowanie karton paczki paczek dopłata gabaryt przesyłki kurier magazyn logistyka A4G box shipping cost packaging",
  quotes:"ofertowanie wycena wyceny kalkulacja cennik oferty CPQ pricing proposal quotation",
  production:"moc produkcyjna fabryka hala maszyny linia zmiany materiały MRP planowanie harmonogram produkcja staffing plant",
  field:"serwisantów serwisanci monterzy harmonogram grafik instalatorzy dojazdy serwis CRM field technician",
  appointments:"wizyty rezerwacje przypomnienia salon gabinet wolne terminy SMS kalendarz booking appointment reminder",
  hr:"zasoby ludzkie HR dokumenty pracowników onboard szkolenia nowa praca wdrożenie kadry",
  documentation:"dokumenty dokumentacja zatwierdzenie podpis elektroniczny obieg dokumentów DMS workflow",
  projects:"budowa budownictwo budowlana budowlane ekipom prace inwestycje kosztorys kontrola kosztów projektu contractor budget",
  reporting:"zarząd raportowanie koszty raporty sprzedaż marża Power BI analityka rentowność zarządczy financial KPIs",
  loyalty:"Cardevo gastronomia restauracja kawiarnia punkty karty lojalność stały klient Apple Google Wallet",
  calls:"recepcjonistka recepcjonista telefony telefoniczna bot telefoniczny voicebot call center IVR",
  design:"produkt kreatywne kreator kreatywność sklep druk personalizacja 3D wizualizacja configurator",

  claims:"pretensje reklamacje rma terminy skargi e-mail zwlekanie allegro gwarancja warranty complaints deadlines odnaleźć sprawę",
  returns:"paczki etykiety refunds pieniędzy magazyn płatności",
  repairs:"naprawy agd rtv pogwarancyjne serwis części warsztat warsztaty status work orders warranty",
  spend:"koszty wydatki optymalizacja oszczędności analiza finansowa dlaczego wzrosly podwyżki ceny expenses saving revenue",
  contracts:"umowy termin wypowiedzenia abonamenty umowa aneks płacę renewals licences",
  payments:"zaległości monity windykacja wpłaty płatności przypomnienia kontrahenci faktury faktur bank overdue receivables reconciliation",
  invoices:"ai faktury faktur kosztowe księgowanie fakturowanie akceptacja rachunki ksef ocr księgowość zakupowe accounts payable purchase order",
  parcels:"przepłacam pakowanie koszty paczki przesyłki cenniki dhl inpost dpd shipping packaging carriers",
  inventory:"towar zapasy magazyny stany sklep allegro integracja wms zapas stock available overselling",
  buying:"zaopatrzenie zakupy koszty zamówienia do dostawcy hurtownia dostawy purchase order",
  quality:"jakość wady produkcja usterki dane produkcyjne jakość reklamacje do dostawcy serie batch issues",
  leads:"sprzedaż kontakt leady obsługa leadów crm integracja formularz wycena klienci sales leads forms",
  inbox:"poczta facebook instagram sklep wiadomości messenger bot chatbot odpowiadanie odpisywanie mail maile niemcy emails customer service",
  margin:"marża zysk allegro sklep koszty prowizja reklamy roas raport sprzedaży rentowność ecommerce ad costs profit profitability",
  orders:"zamówienia handel sklep program do ofertowania klient b2b przepisywanie pdf zamówień zamówienia wholesale"
}
const plain=(s:string)=>s.toLowerCase().replace(/ł/g,"l").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim()
function matches(id:AreaKey,lang:Region,q:string){
  const story=stories[id][lang]
  const tokens=plain(q).split(" ").filter(word=>word&&!/^(ai|b|jak|po|na|do|z|a|program|programy|system|aplikacja|automatyzacja|obslugi|dla|firm|the|of|to|a|for|and|software)$/.test(word))
  const pool=plain([workflowIndex[id].name[lang],story.title,story.description,story.question,story.source,...story.examples.flat(),terms[id]].join(" "))
  return tokens.every(word=>pool.includes(word.length>5?word.slice(0,-1):word))
}

export function WorkLink({id,lang}:{id:AreaKey;lang:Region}){
  const Icon=symbol[id],story=stories[id][lang],entry=workflowIndex[id]
  return <a className="work-link" data-work-card={id} href={operationPath(lang,id)} data-section={entry.domain}>
    <span className="work-icon" aria-hidden="true"><Icon/></span>
    <div><h3>{story.title}</h3><p>{story.question}</p></div><ArrowRight aria-hidden="true"/>
  </a>
}

export function Directory({lang}:{lang:Region}){
  const en=lang==="en",t=languages(en),labels=department(en)
  const [selected,choose]=useState<Domain|"all">("all")
  const [search,update]=useState("")
  const shown=areaKeys.filter(key=>(selected==="all"||workflowIndex[key].domain===selected)&&matches(key,lang,search))
  const reset=()=>{update("");choose("all")}
  return <section className="work-dir" aria-labelledby="topics">
    <div className="work-searchblock">
        <header className="work-cover">
          <p className="work-kicker"><Orbit aria-hidden="true"/>Bernecki.dev · B-AI</p>
          <h1>{guideName(lang)}</h1>
          <p>{t("Wybierz problem, który wraca co tydzień. Sprawdź trudny przypadek, policz koszt pracy i zobacz, kiedy wystarczy lepiej wykorzystać obecny program.",
            "Pick a problem that comes up every week. Test an exception, estimate the cost of the work and see when your existing tools are enough.")}</p>
        </header>
    <div className="work-query"><Search aria-hidden="true"/>
      <input type="search" autoComplete="off" data-testid="work-search" value={search} onChange={e=>update(e.target.value)}
        placeholder={t("Szukaj, np. transport, KSeF, oferty","Search, e.g. shipping, invoices, returns")}
        aria-label={t("Znajdź proces lub problem","Find a workflow or problem")}/>
      {search&&<button type="button" onClick={reset} data-testid="work-clear" aria-label={t("Wyczyść wyszukiwanie","Clear search")}><X/></button>}
    </div>
    <div className="work-filter" role="group" aria-label={t("Dział firmy","Department")}>
      {(Object.keys(labels) as (Domain|"all")[]).map(key=><button type="button" key={key} aria-pressed={selected===key}
        data-testid={"work-filter-"+key} onClick={()=>choose(key)}>{labels[key]}</button>)}
    </div>
    </div>
    <Bill lang={lang}/>
    <div className="work-results">
    <div className="work-index"><h2 id="topics">{t("Co chcesz usprawnić?","Where could work run better?")}</h2>
      <span role="status">{t("Wyniki","Results")} · {shown.length} / {areaKeys.length}</span></div>
    <div className="work-list" id="list">
      {shown.map(key=><WorkLink key={key} id={key} lang={lang}/>)}
    </div>
    {!shown.length&&<div className="work-empty"><CircleHelp aria-hidden="true"/>
      <p>{t("Nie ma takiego przykładu w tym wyborze. Spróbuj krótszego hasła lub opisz swój przypadek w czacie.","No match in this selection. Try a shorter search or describe the problem in chat.")}</p>
      <button onClick={reset}>{t("Pokaż wszystkie","Show all")}</button>
      <a href={(en?"/en":"")+"/b-ai/#chat"}>{t("Otwórz czat","Open chat")}</a></div>}
    </div>
  </section>
}
