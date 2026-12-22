"use client"

import { lazy, Suspense, useState, useRef, useEffect } from 'react'
import { ArrowDown, ArrowRight, BadgeCheck, Boxes, ChartNoAxesColumn, Check, ChevronRight, Clock, FileText, Info, PackageCheck, Receipt, ShieldCheck, ShoppingBag, Truck } from 'lucide-react'
import { Intake } from './Claim'
import { campaigns, contribution, parcels, purchase, quote, reconcile, suppliers } from './accounts'
import { caseId, money, number, read, steps } from './model'
import { DataTable, Hint, More, Switcher, Tag, useDay } from './shared'
const MarginChart=lazy(()=>import('./MarginChart'))

export function Invoice(){
  const {t,en}=useDay()
  const [kind,pick]=useState<'extra'|'total'|'missing'|'clean'>('extra')
  const [review,send]=useState(false)
  const rows=parcels.map((p,i)=>i!==1?p:kind==='clean'?{...p,billed:1340}:kind==='missing'?{...p,kg:0}:p)
  const billed=kind==='total'?4260:kind==='clean'?3820:4160
  const result=reconcile(rows,billed)
  const cost=(n:number)=>money(en,n/100,2)
  const gap=result?result.difference+result.mathError:null
  return <section className="day-work">
    <div className="day-work-head">
      <div><h3>{t('Czy dopłata wynika z umowy?','Does the contract justify the surcharge?')}</h3>
        <p>{t('Na fakturze FV-78 są dwie dopłaty za gabaryt. Magazyn zarejestrował tylko jedną paczkę dłuższą niż 50 cm.','Invoice FV-78 includes two size surcharges. Only one parcel measured more than 50 cm in the warehouse.')}</p>
      </div>
      <Tag icon={Receipt} tone="lilac">FV-78 · {t('próba','sample')}</Tag>
    </div>
    <Switcher group="charge" labels={{extra:t('Dopłata','Surcharge'),total:t('Błąd sumy','Wrong total'),missing:t('Brak wagi','No weight'),clean:t('Po korekcie','Corrected')}} value={kind}
      select={key=>{pick(key);send(false)}} label={t('Przypadek kontrolny','Test case')}
      render={()=><div className="day-bill" data-testid="invoice">
        <div className="day-summary">
          <div><small>{t('Na fakturze netto','Invoice excl. tax')}</small><strong>{cost(billed)}</strong></div>
          <div><small>{t('Według umowy','Under the contract')}</small><strong>{result?cost(result.expected):'—'}</strong></div>
          <div data-tone={gap===0?'mint':'gold'}><small>{t('Do wyjaśnienia','To investigate')}</small><strong data-testid="invoice-gap">{gap===null?t('Brak danych','Missing data'):cost(gap)}</strong></div>
        </div>
        <DataTable label={t('Rozliczenie trzech przesyłek','Three parcel charges')} columns={[t('Paczka','Parcel'),t('Pomiar w cm','Size in cm'),t('Masa','Weight'),t('Umowa','Contract'),t('Pozycja','Billed')]}
          rows={rows.map(p=>{const price=quote(p);return [p.id,p.dimensions.join(' × '),p.kg?number(en,p.kg,1)+' kg':'—',price?cost(price.total):'—',
            <span key={p.id} className={p.billed===price?.total?'':'day-warn'}>{cost(p.billed)}</span>]})}/>
        <div className="day-insight" role="status">
          <Info size={19} aria-hidden/>
          <p>{!result?t('Brakuje masy P-319. Poproś magazyn o pomiar przed rozliczeniem.','Weight missing for P-319. Request a warehouse reading before reconciliation.'):
            gap===0?t('W przykładowej korekcie przewoźnik usunął dopłatę. Kwoty są zgodne. Rozliczenie wymaga akceptacji.','The carrier removed the surcharge in this sample correction. The amounts match. Payment still requires sign-off.'):
            t('P-319 mieści się w limicie. Do wyjaśnienia zostaje 3,40 zł za gabaryt.','P-319 is within the limit. The PLN 3.40 size surcharge needs review.')+
            (result.mathError?t(' Dodatkowo suma pozycji jest o 1,00 zł niższa od kwoty dokumentu.',' The invoice total is also PLN 1.00 higher than the sum of its lines.'):'')}</p>
        </div>
        <div className="day-controls">
          <button data-testid="review-invoice" className="day-outline" aria-pressed={review} onClick={()=>send(true)}>{review?<><Check size={16} aria-hidden/>{t('Do akceptacji w pokazie','Under review in demo')}</>:t('Przygotuj dla księgowości','Prepare for finance')}</button>
          <a className="day-link" href="#paczki">{t('Porównaj kartony','Compare cartons')}<ArrowDown size={16} aria-hidden/></a>
        </div>
        {review&&<p role="status" className="day-note">{t('Powstało zadanie dla księgowości z odniesieniem do oryginału, umowy i pomiarów. Bez zmian w fakturze, bez księgowania i przelewu.','Finance has a task linked to the original, the contract and the measurements. The invoice is untouched. Nothing posted or paid.')}</p>}
      </div>}/>
    <More title={t('Co wchodzi do ceny przewozu?','What is in the delivery price?')} icon={Truck}>
      <p>{t('Umowny przykład netto do 5 kg i 60 cm. Kurier kosztuje 12,60 zł z osobną dopłatą paliwową 0,80 zł. Najdłuższy bok powyżej 50 cm dodaje 3,40 zł, niestandard 5 zł. Oba kartony są regularne. Innej usługi ani wagi gabarytowej nie wyceniamy tą samą regułą.','Illustrative net terms for parcels up to 5 kg and 60 cm. Courier service costs PLN 12.60 plus PLN 0.80 fuel. A side over 50 cm adds PLN 3.40. Irregular shapes add PLN 5. Both boxes are regular. Other services and volumetric weight need their own rules.')}</p>
      <p>{t('P-320 to zwrot za 8 zł z paliwem w cenie. Zarejestrowana reklamacja przewozowa czeka na wynik. Nie odejmujemy z góry spodziewanego uznania.','P-320 is a PLN 8 return, fuel included. A separate carrier claim is pending. No credit is assumed.')}</p>
    </More>
    <More title={t('Gotówka, pobrania i zwroty','Cash, collections and refunds')} icon={ShoppingBag}>
      <DataTable label={t('Przykład uzgodnienia','Settlement example')} columns={[t('Źródło','Source'),t('Wartość','Amount'),t('Kontrola','Check')]} rows={[
        [t('Odbiór w punkcie','Counter sale'),money(en,260),t('Gotówka 250 zł. Sprawdź zamknięcie kasy.','PLN 250 counted. Check the till close.')],
        [t('Pobranie','Cash on delivery'),money(en,480),t('Sprawdź przelew lub potrącenie w rozliczeniu.','Check for a transfer or a settlement offset.')],
        [t('Płatność online','Online payment'),money(en,380),t('Operator 375 zł i 5 zł prowizji. Kwoty zgodne.','PLN 375 paid out plus PLN 5 fee. Amounts match.')],
        [t('Zwrot towaru','Item returned'),money(en,160),t('Przyjęcie w magazynie. Brak potwierdzenia przelewu.','Warehouse receipt only. Refund unverified.')],
      ]}/>
      <p>{t('Przy odstąpieniu oddzielamy złożenie oświadczenia, dowód odesłania, przyjęcie przesyłki i zwrot pieniędzy. Koszt transportu i stan towaru mogą zmienić marżę.','For a withdrawal, distinguish the notice, proof of posting, receipt of goods and the refund. Shipping and product condition can affect margin.')}</p>
    </More>
    <More title={t('E-paragon, KSeF i eksporty','Digital receipts, KSeF and exports')} icon={FileText}>
      <p>{t('E-paragon wymaga zgodnego systemu fiskalnego i obsługiwanej kasy. Fakturę w KSeF obsługujemy odrębnie, po nadaniu właściwych uprawnień. Przyjęcie pliku nie potwierdza zgodności rachunkowej.','Polish electronic receipts require a compatible fiscal register and software. Invoices in Poland’s KSeF system use separate permissions. Acceptance of an invoice file does not confirm its arithmetic.')}</p>
      <p>{t('Księgowość zatwierdza wyjaśnienia i sposób korekty. Zakres eksportu do raportu lub ewidencji zależy od firmy i jej systemu. Bez automatycznych podpisów i porad księgowych.','Finance approves the explanation and any correction. Exports follow the business’s reporting requirements and system. No automatic signatures or accounting advice.')}</p>
    </More>
  </section>
}

export function Supply(){
  const {t,en}=useDay()
  const [need,setNeed]=useState(12)
  const rows=suppliers.map(row=>({...row,...purchase(row,need)}))
  const preferred=rows.filter(s=>s.available).sort((a,b)=>a.cash-b.cash)[0]
  return <section className="day-work">
    <div className="day-work-head"><div><h3>{t('Tańsza sztuka, większy wydatek','Lower unit price, higher cash outlay')}</h3>
      <p>{t('Filtr F-24. Trzy oferty z dozwolonych cenników. Zmień liczbę sztuk i sprawdź wpływ minimum zakupowego.','Filter F-24. Three quotes from approved suppliers. Change the quantity to see how minimum order sizes affect the decision.')}</p></div>
      <Tag icon={Boxes}>F-24 · {t('netto','excl. tax')}</Tag>
    </div>
    <div className="day-choices" role="group" aria-label={t('Potrzeba zakupu','Required quantity')}>{[12,24].map(n=><button key={n} aria-pressed={need===n} onClick={()=>setNeed(n)}>{n} {t('sztuk','units')}</button>)}</div>
    <DataTable label={t('Porównanie po SKU','Comparison by SKU')} columns={[t('Dostawca','Supplier'),t('Cena','Unit price'),t('Stan / min.','Stock / min.'),t('Dostawa','Delivery'),t('Płatność','Terms'),t('Zwrot','Return'),t('Wydatek','Outlay')]}
      rows={rows.map(r=>[r.name,money(en,r.price),r.stock+' / '+r.min,money(en,r.fee)+' · '+r.days+t(' dn.',' d'),r.terms+t(' dn.',' d'),r.returns?r.returns+t(' dn.',' d'):'—',r.available?money(en,r.cash):t('Brak','Short')])}/>
    <div className="day-insight" role="status"><BadgeCheck size={19} aria-hidden/><p>{t('Najmniej gotówki potrzeba u dostawcy ','Lowest initial outlay with supplier ')}{preferred.name} · {money(en,preferred.cash)}.
      {' '}{need===12?t('U A zostałoby osiem sztuk na zapasie. C ma tylko cztery.','A would leave eight spare units. C has only four.'):t('Tylko A może dostarczyć 24 sztuki z dostępnego stanu.','Only A can supply 24 units from available stock.')}</p></div>
    <p className="day-note">{t('Porównanie z autoryzowanych ofert z 7 grudnia, 08:15. Kupiec potwierdza wariant, termin, możliwość zwrotu i warunki kredytu. Przy braku aktualnej ceny pyta dostawcę. Nie złożono zamówienia.','Sample approved quotes from 7 December, 08:15. Purchasing confirms the exact variant, availability, return rights and credit terms. A missing price needs a fresh quote. No order has been placed.')}</p>
    <Stock/>
  </section>
}

export function Stock(){
  const {t,en}=useDay()
  return <More title={t('24 filtry bez sprzedaży i powtarzająca się usterka','24 idle filters and a recurring fault')} icon={Boxes}>
    <p>{t('Inny wariant, F-21, nie sprzedał się od 60 dni. 24 sztuki po 37 zł to ','A different variant, F-21, has had no sales in 60 days. 24 units at PLN 37 tie up ')}<strong>{money(en,24*37)}</strong>{t(' w zapasie według kosztu zakupu. Sprawdź rezerwacje i kolejną dostawę przed domówieniem.',' at cost. Check reservations and incoming deliveries before reordering.')}</p>
    <p>{t('Z partii E7-B wróciły 3 z 40 sprzedanych urządzeń z opisem „brak przepływu”, wobec 1 z 42 z poprzedniej partii w takim samym okresie użytkowania. Serwis sprawdza numery seryjne i powtórne zgłoszenia. To sygnał do oględzin.','Three of 40 units sold from batch E7-B came back with a “no flow” report, compared with one of 42 from the previous batch over the same usage period. Service checks serials and repeat claims before drawing conclusions.')}</p>
  </More>
}

export function Warehouse(){
  const {t,state,copy}=useDay()
  return <section className="day-work">
    <div className="day-work-head"><div><h3>{t('Co zdąży do odbioru kuriera?','What will make the courier pickup?')}</h3>
      <p>{t('Magazyn rozdziela rezerwacje, wydania i zwroty. Liczby pochodzą z przykładowego rejestru stanów z 08:30.','Reservations, dispatches and returns are separate events in the sample 08:30 stock ledger.')}</p></div><Tag icon={PackageCheck}>{t('Magazyn','Warehouse')}</Tag></div>
    <DataTable label={t('Kolejka wydań','Dispatch queue')} columns={[t('Zlecenie','Order'),t('Kanał','Channel'),t('Kolejny krok','Next step'),t('Termin','Due')]} rows={[
      [caseId,t('Serwis','Service'),copy(steps[state.step].label),steps[state.step].time],
      ['Z-715',t('Sklep','Webshop'),t('2 szt. zarezerwowane · pakowanie','2 reserved · pack'),'11:00'],
      ['Z-716','Marketplace',t('Brak wariantu · potwierdź dostawę','Variant unavailable · check inbound date'),'10:00'],
      ['Z-717',t('Odbiór','Collection'),t('Jedna paczka · sprawdź płatność','1 parcel · check payment'),'15:00'],
    ]}/>
    <More title={t('Przyjęcie RMA-024 na telefonie','Intake on a phone · RMA-024')} icon={ShieldCheck} open><Intake/></More>
    <Stock/>
    <More title={t('Dostawa i korekta stanu','Inbound stock and adjustments')} icon={Truck}>
      <p>{t('Dostawca zapowiada 12 filtrów F-24. Magazyn przeliczył 11. Jedna sztuka do wyjaśnienia, 11 do zatwierdzenia. Dopiero potwierdzone przyjęcie zmienia dostępność sklepu.','The supplier listed 12 F-24 filters. Staff counted 11. One is under review and 11 await approval. Only confirmed receipts change store availability.')}</p>
    </More>
    <a className="day-link" href="#paczki">{t('Zobacz, co zmienia karton','See the effect of packaging')}<ArrowDown size={16} aria-hidden/></a>
  </section>
}

export function Product(){
  const {t,goToRole}=useDay()
  const [model,choose]=useState<'unknown'|'E7'|'E5'|'other'>('unknown')
  const [fresh,set]=useState(true)
  const [draft,prepare]=useState(false)
  const [alt,offer]=useState(false)
  const selected=model==='E7'||model==='E5'
  const compatible=selected&&model==='E7'
  const available=compatible&&fresh
  return <section className="day-work">
    <div className="day-work-head">
      <div><h3>{t('„Czy ten filtr pasuje do mojego ekspresu?”','“Will this filter fit my coffee machine?”')}</h3>
        <p>{t('Pytanie pochodzi z karty produktu. Znamy dokładnie wybrany filtr. Brakuje modelu urządzenia.','The question comes from a product page. We know the selected filter. We still need the machine model.')}</p>
      </div>
      <Tag icon={ShoppingBag}>{t('Katalog próbny','Sample catalogue')}</Tag>
    </div>
    <div className="day-product">
      <div className="day-product-sheet">
        <span className="day-mark"><ShoppingBag size={21} aria-hidden/></span>
        <strong>{t('Filtr F-24 · biały','F-24 filter · white')}</strong>
        <p>SKU F-24-W<br/>GTIN 2000000000244 · {t('przykład','sample')}</p>
        <dl>{[[t('Na stanie','On hand'),8],[t('Rezerwacje','Reserved'),7],[t('Dostępne','Available'),1]].map(([label,n])=><div key={label}><dt>{label}</dt><dd>{fresh?n:'—'}</dd></div>)}</dl>
        <button className="day-text" aria-pressed={!fresh} onClick={()=>{set(!fresh);prepare(false)}}>{fresh?t('Zasymuluj nieaktualny stan','Simulate stale stock'):t('Przywróć odczyt z 08:30','Restore the 08:30 reading')}</button>
      </div>
      <div>
        <h4>{t('Jaki model widnieje na tabliczce?','What model is on the label?')}</h4>
        <div className="day-choices" role="group" aria-label={t('Model ekspresu','Machine model')}>
          {(['E7','E5','other'] as const).map(s=><button key={s} onClick={()=>{choose(s);prepare(false);offer(false)}} aria-pressed={model===s}>{s==='other'?t('Inny','Another model'):s}</button>)}
        </div>
        <div className="day-copy" role="status">
          {model==='unknown'?t('Dopytam o oznaczenie, zanim polecę część.','I’ll check the model before recommending a part.'):
          model==='other'?t('Nie mam potwierdzenia w katalogu. Dobór przejmie specjalista.','The catalogue cannot confirm a match. A specialist will check.'):
          !compatible?t('Katalog E5 wskazuje F-21. Wariant F-24 nie pasuje. Sprzedawca sprawdzi dostępność właściwej wersji i zaktualizuje ofertę.','The E5 catalogue lists F-21. F-24 does not fit. Sales will verify the correct variant and update the quote.'):
          !fresh?t('F-24 pasuje do E7. Stan jest nieaktualny. Zespół potwierdzi dostępność przed złożeniem oferty.','F-24 fits the E7. The stock record is stale. Staff will check availability before quoting.'):
          t('Katalog E7 potwierdza F-24. Mogę zaproponować jedną dostępną sztukę. Przy większej liczbie sprawdzę dostawę.','The E7 catalogue confirms F-24. One unit is available. I’ll check the next delivery for a larger order.')}
        </div>
        {selected&&<button className="day-outline" aria-pressed={draft} onClick={()=>prepare(true)}>
          {available?t('Przygotuj ofertę na 1 sztukę','Draft a quote for 1 unit'):t('Poproś o sprawdzenie','Request a check')}</button>}
        {draft&&<p role="status" className="day-note">{available?t('Próbna oferta · 65 zł netto przy koszcie 41 zł. Przy rabacie 10 zł marża wyniosłaby 14 zł, poniżej ustalonego minimum 15 zł. Rabat czeka na zgodę handlowca.','Sample quote · PLN 65 before tax at a cost of PLN 41. With PLN 10 off, the remaining PLN 14 falls below the PLN 15 minimum. The discount needs approval.'):t('Zadanie dla sprzedawcy · bez obietnicy dostawy.','A task for sales. No delivery promise made.')}</p>}
      </div>
    </div>
    <More title={t('Brak towaru i powrót do klienta','When a product is unavailable')} icon={Clock}>
      <p>{t('Z-702 · klient pytał o czarny F-24 do E7. Termin kontaktu minął w piątek. Wersja czarna ma stan zero.','Z-702 · the customer asked for a black F-24 for the E7. Follow-up was due on Friday. The black version is out of stock.')}</p>
      <div className="day-controls"><button className="day-outline" onClick={()=>offer(true)}>{t('Zobacz propozycję odpowiedzi','See the suggested reply')}</button></div>
      {alt&&<p className="day-note" role="status">{fresh?t('„Mamy biały filtr do modelu E7. Czy odpowiada ten kolor, czy sprawdzić termin dostawy czarnego?” Przed wysyłką handlowiec potwierdza wariant, stan i zgodę na kontakt.','“We have the white filter for the E7. Would that colour work, or shall I check when the black one is due?” Sales confirms the variant, stock and contact permission first.'):t('Bez aktualnego stanu sprzedawca najpierw sprawdzi dostępność.','Sales verifies stock before suggesting an alternative.')}</p>}
    </More>
    <More title={t('Sklep i marketplace','Webshop and marketplace')} icon={Boxes}>
      <p>{t('Shoper, WooCommerce i marketplace to możliwe źródła po sprawdzeniu dostępu. Łączymy wariant, SKU i GTIN z numerem zamówienia w danym kanale. Przy braku jednoznacznego dopasowania pracownik potwierdza produkt i właściwego sprzedawcę.','Shoper, WooCommerce and marketplaces are potential sources, subject to access. Match each variant, SKU and GTIN to the channel’s order reference. Staff verify the product and seller whenever the match is ambiguous.')}</p>
      <button className="day-link" onClick={()=>goToRole('buying')}>{t('Zobacz zakupy F-24','See purchasing for F-24')}<ArrowRight size={16} aria-hidden/></button>
    </More>
  </section>
}

export function Marketing({compact=false}:{compact?:boolean}){
  const {t,en,goToRole}=useDay()
  const anchor=useRef<HTMLDivElement>(null)
  const [visible,show]=useState(false)
  useEffect(()=>{
    const node=anchor.current
    if(!node||typeof IntersectionObserver==='undefined'){show(true);return}
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){show(true);observer.disconnect()}
    },{rootMargin:'320px'})
    observer.observe(node)
    return ()=>observer.disconnect()
  },[])
  const [metric,change]=useState<'net'|'sales'>('net')
  const [draft,choose]=useState<'post'|'page'|'offer'>('post')
  const labels=[t('Sprzedaż netto','Sales excl. tax'),t('Zwroty','Refunds'),t('Koszt towaru','Cost of goods'),t('Wysyłki i powroty','Shipping and returns'),t('Reklamy','Ad spend'),t('Marża po kosztach','Contribution')]
  const items=campaigns.map(c=>[c.sales,c.refunds,c.cost,c.delivery,c.spend,contribution(c)])
  return <section className={'day-work day-campaign'+(compact?' compact':'')}>
    <div className="day-work-head">
      <div><h3>{t('Większa sprzedaż. Ile zostaje?','Higher sales. What’s left?')}</h3>
        <p>{t('Dwie kampanie sklepu · listopad, po rozliczeniu zwrotów do 7 grudnia.','Two November campaigns, with returns recorded through 7 December.')}</p>
      </div>
      <Tag icon={ChartNoAxesColumn} tone="lilac">{t('Przykład netto','Excl. tax · demo')}</Tag>
    </div>
    <div className="day-charts">
      <div>
        <div className="day-choices" role="group" aria-label={t('Metryka kampanii','Campaign metric')}>
          {(['sales','net'] as const).map(k=><button data-testid={'campaign-'+k} key={k} aria-pressed={k===metric} onClick={()=>change(k)}>{k==='sales'?t('Sprzedaż','Sales'):t('Marża','Contribution')}</button>)}
        </div>
        <div className="day-plot" ref={anchor}>
          {visible&&<Suspense fallback={<div className="day-chart-wait">{t('Wczytuję wykres…','Loading chart…')}</div>}><MarginChart metric={metric}/></Suspense>}
        </div>
        <dl className="day-values" aria-live="polite">
          {campaigns.map(c=><div key={c.ref}><dt>{c.ref} · {read(en,c.label)}</dt><dd>{money(en,metric==='sales'?c.sales:contribution(c))}</dd></div>)}
        </dl>
      </div>
      <div className="day-memo">
        <span className="day-clock">{t('Po porównaniu','Comparison')}</span>
        <strong>{t('K-02 zostawia o 4 500 zł więcej','K-02 contributes PLN 4,500 more')}</strong>
        <p>{t('K-01 ma wyższy ROAS, 8,40 wobec 7,11. Po zwrotach, koszcie sprzedanego towaru, transporcie i reklamie zostaje 1 400 zł wobec 5 900 zł w K-02.','K-01 has higher ROAS, 8.40 against 7.11. After refunds, goods sold, shipping and ads it leaves PLN 1,400, compared with PLN 5,900 for K-02.')}</p>
        {compact&&<button className="day-link" onClick={()=>goToRole('marketing')}>{t('Sprawdź wyliczenie','Check the calculation')}<ChevronRight size={16} aria-hidden/></button>}
      </div>
    </div>
    {!compact&&<>
      <DataTable label={t('Podstawa obliczenia marży','Contribution calculation')} columns={[t('Pozycja','Item'),'K-01','K-02']} rows={labels.map((label,i)=>[label,...items.map(v=>money(en,v[i]))])}/>
      <div className="day-inline"><Hint label={t('Jak liczony jest ROAS?','How is ROAS calculated?')}>{t('Sprzedaż przypisana kampanii przed zwrotami podzielona przez koszt reklam. W tej symulacji K-01 to 42 000 / 5 000.','Attributed sales before returns divided by ad spend. In this example K-01 is 42,000 / 5,000.')}</Hint>
        {t('Marża kwotowa przed kosztami stałymi. Koszt towaru uwzględnia pozycje, które wróciły do sprzedaży.','Contribution before fixed costs. Cost of goods accounts for returned items put back on sale.')}</div>
      <More title={t('Co ogranicza porównanie?','What limits this comparison?')} icon={Info}>
        <p>{t('Sklep jest źródłem zamówień i zwrotów. Wydatki pochodzą z systemu reklamowego. GA4 pomaga przypisać wizytę, jeśli pozwalają na to zgody i identyfikatory. Różne okna atrybucji, podwójne przypisania i późne zwroty mogą zmienić wynik. Zamówienia bez powiązania pozostają osobno.','The shop supplies orders and returns. Ad platforms supply spend. GA4 helps attribute visits where consent and identifiers allow. Different attribution windows, double counting and later returns can change the comparison. Unmatched orders stay separate.')}</p>
      </More>
      <More title={t('Od oferty do publikacji','From offer to publication')} icon={FileText}>
        <Switcher group="draft" labels={{post:t('Post','Post'),page:t('Strona produktu','Product page'),offer:t('Landing oferty','Campaign page')}} value={draft} select={choose} label={t('Typ szkicu','Draft type')} render={kind=>
          <div className="day-copy"><p>{kind==='post'?t('„Jaki masz model ekspresu? Sprawdź oznaczenie przed zamówieniem filtra.”','“Which coffee machine do you have? Check the model before ordering your filter.”'):
            kind==='page'?t('„Filtr F-24 pasuje do E7. Dla E5 sprawdź wariant F-21.”','“F-24 fits the E7. For E5 see the F-21 variant.”'):t('„Dobierz filtr w dwóch krokach. Wybierz model i sprawdź dostępny kolor.”','“Find a filter in two steps. Choose your model and check available colours.”')}</p>
          <p>{t('Szkic na podstawie katalogu próbnego. Właściciel treści sprawdza ofertę, konto, cenę i dostępność przed publikacją.','Draft based on the sample catalogue. The editor checks the offer, account, price and stock before publishing.')}</p></div>}/>
      </More>
    </>}
  </section>
}
