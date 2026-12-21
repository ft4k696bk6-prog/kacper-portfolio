// Each model answers one operational question. Demonstration inputs are
// independent of location and never represent statistics about a local market.
type Text = readonly [pl: string, en: string];
type Unit = "" | "PLN" | "EUR" | "%" | "min" | "h" | "kg" | "cm" | "km" | "PLN/km" | "EUR/km" | "PLN/EUR";
export type Parameter = { label: Text; value: number; unit: Unit; min: number; max: number; decimals: number };
type Measure = { label: Text; unit: Unit };
type Model = {
  fields: Parameter[];
  metrics: [Measure, Measure, Measure];
  evaluate: (values: number[]) => [number, number, number];
  validate?: (values: number[]) => Text | null;
};
const field = (pl:string,en:string,value:number,unit:Unit="",min=0,max=100000,decimals=0):Parameter =>
  ({label:[pl,en],value,unit,min,max,decimals});
const percent = (pl:string,en:string,value:number,min=0,max=100) => field(pl,en,value,"%",min,max,2);
const money = (pl:string,en:string,value:number,min=0) => field(pl,en,value,"PLN",min,1_000_000,2);
const measure = (pl:string,en:string,unit:Unit=""):Measure => ({label:[pl,en],unit});
const nonnegative = (n:number) => Math.max(n,0);
const up = (value:number) => Math.ceil(value - Number.EPSILON * Math.max(1,Math.abs(value))*2);

export const operationsModels = {
  warszawa: {
    fields: [field("Zapytania w kolejce","Enquiries in the queue",26),
      field("Czas jednej rozmowy","Time per call",4,"min",1,120),
      field("Osoby oddzwaniające","Available callers",3,"",1,1000),
      field("Czas na kontakt","Response window",30,"min",1,1440)],
    metrics: [measure("Poza wyznaczonym czasem","Calls beyond the time limit"),measure("Rozmowy w terminie","Calls completed in time"),measure("Czas na całą kolejkę","Time to clear the queue","min")],
    evaluate: ([queue,time,people,window]) => {
      const covered = Math.min(queue,people*Math.floor(window/time));
      return [queue-covered,covered,Math.ceil(queue/people)*time];
    },
  },
  krakow: {
    fields: [field("Sprzedane noclegi","Room nights sold",36),money("Cena za noc","Room rate per night",340),
      percent("Prowizja portalu","Booking platform fee",15),percent("Prowizja płatności na stronie","Direct payment fee",2)],
    metrics: [measure("Różnica opłat za sprzedaż","Difference in channel fees","PLN"),measure("Koszt pośrednika","Platform fees","PLN"),measure("Koszt płatności bezpośrednich","Direct payment fees","PLN")],
    evaluate: ([nights,rate,portal,direct]) => [nights*rate*(portal-direct)/100,nights*rate*portal/100,nights*rate*direct/100],
  },
  wroclaw: {
    fields: [money("Przygotowanie produkcji","Setup cost",360),money("Koszt jednej sztuki","Variable cost per unit",18),
      field("Wielkość partii","Batch size",50,"",1),percent("Marża w cenie sprzedaży","Target sales margin",25,0,95)],
    metrics: [measure("Cena jednostkowa netto","Unit price before tax","PLN"),measure("Koszt partii","Total production cost","PLN"),measure("Wartość oferty netto","Total quote before tax","PLN")],
    evaluate: ([setup,unit,quantity,rate]) => {
      const cost = setup + quantity*unit;
      const price = up(cost*10000/((100-rate)*quantity))/100;
      return [price,cost,price*quantity];
    },
  },
  poznan: {
    fields: [money("Wartość koszyka","Basket value",149),percent("Marża na towarze","Merchandise margin",30,0.01),
      money("Koszt przesyłki","Shipping cost",15),money("Marża po wysyłce, cel","Target contribution after shipping",35)],
    metrics: [measure("Próg darmowej dostawy","Free shipping threshold","PLN"),measure("Brakuje w koszyku","Additional spend needed","PLN"),measure("Obecna marża po wysyłce","Current contribution after shipping","PLN")],
    evaluate: ([basket,rate,shipping,target]) => {
      const threshold = up((shipping+target)*100/rate);
      return [threshold,nonnegative(threshold-basket),basket*rate/100-shipping];
    },
  },
  gdansk: {
    fields: [field("Wolne miejsca o 10.00","Seats left at 10 am",4),field("Wolne miejsca o 14.00","Seats left at 2 pm",7),
      field("Wolne miejsca o 17.00","Seats left at 5 pm",3),field("Osoby w grupie","Group size",5,"",1)],
    metrics: [measure("Rejsy dla całej grupy","Departures that fit the group"),measure("Najwięcej miejsc na jednym rejsie","Largest block of available seats"),measure("Wolne miejsca łącznie","Total free seats")],
    evaluate: ([a,b,c,people]) => [[a,b,c].filter(n=>n>=people).length,Math.max(a,b,c),a+b+c],
  },
  szczecin: {
    fields: [field("Długość trasy","Route length",250,"km",1),field("Stawka za kilometr","Price per kilometre",1.4,"EUR/km",0,10000,2),
      field("Opłaty drogowe","Tolls",28,"EUR",0,100000,2),field("Kurs przyjęty w ofercie","Quote exchange rate",4.3,"PLN/EUR",0.0001,100,4)],
    metrics: [measure("Wartość transportu w złotych","Transport quote in PLN","PLN"),measure("Kwota źródłowa","Original quote","EUR"),measure("Stawka z opłatami","Rate including tolls","PLN/km")],
    evaluate: ([distance,rate,tolls,fx]) => {
      const total=distance*rate+tolls;
      return [total*fx,total,total*fx/distance];
    },
  },
  lodz: {
    fields: [field("Zamówienia w miesiącu","Monthly orders",750),percent("Zamówienia ze zwrotem","Share of orders with a return",12),
      field("Czas dziś na jeden zwrot","Current handling time",8,"min",0,1440),field("Czas po zmianie","Proposed handling time",3,"min",0,1440)],
    metrics: [measure("Różnica czasu w miesiącu","Monthly time saved","h"),measure("Zwroty w miesiącu","Monthly returns"),measure("Obsługa po zmianie","Work after the change","h")],
    evaluate: ([orders,share,before,after]) => {
      const returns=orders*share/100;
      return [returns*(before-after)/60,returns,returns*after/60];
    },
  },
  katowice: {
    fields: [field("Czas pracy ekipy","Crew shift length",480,"min",1,1440),field("Praca na miejscu","Work per visit",60,"min",1,1440),
      field("Dojazd na jedną wizytę","Travel allowance per visit",25,"min",0,1440),field("Przerwa i odprawa","Breaks and briefing",30,"min",0,1440)],
    metrics: [measure("Pełne wizyty w czasie zmiany","Complete visits per shift"),measure("Czas przewidziany na przejazdy","Time allocated to travel","min"),measure("Pozostała rezerwa","Time remaining","min")],
    validate: ([shift,,,pause]) => pause>shift ? ["Przerwa przekracza długość zmiany.","Breaks cannot exceed the shift."] : null,
    evaluate: ([shift,work,travel,pause]) => {
      const visits=Math.floor((shift-pause)/(work+travel));
      return [visits,visits*travel,shift-pause-visits*(work+travel)];
    },
  },
  lublin: {
    fields: [field("Umówione wizyty","Scheduled appointments",150),percent("Odwołane terminy","Cancellation rate",12),
      percent("Odwołane terminy zajęte ponownie","Cancelled slots filled again",35),money("Wartość jednej wizyty","Revenue per visit",120)],
    metrics: [measure("Dodatkowo zajęte terminy","Rebooked slots"),measure("Wszystkie odwołania","Cancellations"),measure("Wartość ponownych rezerwacji","Rebooked sales value","PLN")],
    evaluate: ([visits,cancel,fill,price]) => {
      const lost=visits*cancel/100,filled=lost*fill/100;
      return [filled,lost,filled*price];
    },
  },
  rzeszow: {
    fields: [field("Zużycie dzienne","Daily demand",24,"",1),field("Dni do dostawy","Delivery lead time in days",6,"",0,365),
      field("Zapas bezpieczeństwa","Safety stock",25),field("Sztuki dostępne","Units available",110)],
    metrics: [measure("Próg zamówienia zapasu","Reorder point"),measure("Brakuje do progu","Units below threshold"),measure("Pokrycie w dniach","Days of supply")],
    evaluate: ([daily,days,buffer,stock]) => [daily*days+buffer,nonnegative(daily*days+buffer-stock),stock/daily],
  },
  bialystok: {
    fields: [field("Sztuki na zamówieniu","Units requested",138),field("Sztuki w opakowaniu","Units per case",12,"",1),money("Cena opakowania netto","Case price before tax",90)],
    metrics: [measure("Pełne opakowania do zakupu","Cases required"),measure("Sztuki ponad zamówienie","Extra units"),measure("Suma bez podatku","Total before tax","PLN")],
    evaluate: ([units,pack,price]) => {
      const cases=Math.ceil(units/pack);
      return [cases,cases*pack-units,cases*price];
    },
  },
  kielce: {
    fields: [field("Kontakty z wydarzenia","Contacts collected",160),percent("Kontakty wymagające rozmowy","Share needing a call",35),
      field("Rozmowa i notatka","Call and notes",12,"min",1,1440),field("Osoby w sprzedaży","Sales representatives",3,"",1,1000)],
    metrics: [measure("Czas najbardziej obciążonej osoby","Longest individual workload","h"),measure("Rozmowy do wykonania","Calls to make"),measure("Najwięcej rozmów na osobę","Largest individual call list")],
    evaluate: ([total,share,time,people]) => {
      const calls=Math.round(total*share/100),largest=Math.ceil(calls/people);
      return [largest*time/60,calls,largest];
    },
  },
  olsztyn: {
    fields: [field("Pokoje do wynajęcia","Rooms available",8,"",1,5000),field("Dni otwarcia","Open nights",30,"",1,366),
      money("Koszty stałe w tym okresie","Fixed costs over the period",18000),money("Marża z jednej nocy za pokój","Contribution per room night",145,0.01)],
    metrics: [measure("Noce potrzebne do pokrycia kosztów","Room nights to break even"),measure("Wymagane obłożenie","Required occupancy","%"),measure("Dostępne noclegi","Available room nights")],
    evaluate: ([rooms,days,fixed,contribution]) => {
      const nights = Math.ceil(Math.round(fixed*100)/Math.round(contribution*100));
      return [nights,nights*100/(rooms*days),rooms*days];
    },
  },
  opole: {
    fields: [field("Pozycje w katalogu","Products in the catalogue",42,"",1),field("Pozycje z tłumaczeniem","Products translated",34),
      field("Tłumaczenia zatwierdzone","Translations approved",29)],
    metrics: [measure("Gotowe do publikacji","Ready to publish","%"),measure("Brak tłumaczenia","Untranslated products"),measure("Do akceptacji","Awaiting review")],
    validate: ([items,translated,approved])=>translated>items||approved>translated ?
      ["Liczba zatwierdzonych pozycji musi być mniejsza lub równa liczbie tłumaczeń, a ta nie może przekraczać wielkości katalogu.",
       "Approved items cannot outnumber translations, and translations cannot outnumber products."] : null,
    evaluate: ([items,translated,approved]) => [approved*100/items,items-translated,translated-approved],
  },
  bydgoszcz: {
    fields: [field("Nakład w sztukach","Print run in pieces",2350),field("Użytki na arkuszu","Pieces per sheet",8,"",1,1000),
      percent("Zapas ponad nakład","Extra sheets allowance",4),money("Koszt arkusza","Cost per sheet",2.5)],
    metrics: [measure("Arkusze do przygotowania","Sheets to prepare"),measure("Arkusze zapasowe","Spare sheets"),measure("Koszt papieru","Paper cost","PLN")],
    evaluate: ([pieces,perSheet,rate,price]) => {
      const base=Math.ceil(pieces/perSheet), spare=up(base*rate/100);
      return [base+spare,spare,(base+spare)*price];
    },
  },
  torun: {
    fields: [field("Uczestnicy wycieczki","Visitors",61),field("Limit osób na przewodnika","Visitors per guide",25,"",1,5000),
      money("Koszt przewodnika","Fee per guide",350),money("Cena za osobę","Price per visitor",28)],
    metrics: [measure("Liczba przewodników","Guides required"),measure("Wolne miejsca w grupach","Unused places across groups"),measure("Wpływy po opłaceniu przewodników","Ticket sales less guide fees","PLN")],
    evaluate: ([visitors,limit,cost,ticket]) => {
      const guides=Math.ceil(visitors/limit);
      return [guides,guides*limit-visitors,visitors*ticket-guides*cost];
    },
  },
  "zielona-gora": {
    fields: [field("Butelki soku","Juice bottles",325),field("Butelki syropu","Syrup bottles",170),field("Pudełka","Gift boxes",180)],
    metrics: [measure("Kompletne zestawy","Complete gift sets"),measure("Pozostałe soki","Juice bottles left"),measure("Pozostałe syropy","Syrup bottles left")],
    evaluate: ([juice,syrup,boxes]) => {
      const packs=Math.min(Math.floor(juice/2),syrup,boxes);
      return [packs,juice-2*packs,syrup-packs];
    },
  },
  "gorzow-wielkopolski": {
    fields: [field("Długość","Length",80,"cm",1,1000),field("Szerokość","Width",50,"cm",1,1000),field("Wysokość","Height",45,"cm",1,1000),
      field("Waga rzeczywista","Actual weight",12,"kg",0.01,10000,2)],
    metrics: [measure("Waga do rozliczenia","Chargeable weight","kg"),measure("Waga gabarytowa","Volumetric weight","kg"),measure("Różnica wobec wagi rzeczywistej","Weight above scale reading","kg")],
    evaluate: ([length,width,height,actual]) => {
      const volume=length*width*height/5000, billable=Math.ceil(Math.max(actual,volume));
      return [billable,volume,billable-actual];
    },
  },
} satisfies Record<string, Model>;

export type ScenarioKey = keyof typeof operationsModels;
export function getModel(key: ScenarioKey): Model { return operationsModels[key]; }

export function evaluateModel(key: ScenarioKey, values:number[]) {
  const model=getModel(key);
  const fields=model.fields;
  const errors=fields.map(({min,max,decimals},index)=>{
    const value=values[index];
    return !Number.isFinite(value)||value<min||value>max||Math.abs(value-Number(value.toFixed(decimals)))>1e-8;
  });
  const invalid=errors.some(Boolean)||values.length!==fields.length;
  const reason=invalid ? null : model.validate?.(values) ?? null;
  const result=invalid || reason ? null : model.evaluate(values);
  return { errors, reason, result };
}

/** Accept either decimal separator and plain or grouped digits pasted from a table. */
export function readParameter(raw:string, decimals:number) {
  const clean = raw.trim().replace(/[\u00A0\u202F]/g," ");
  if(!/^(?:\d+|\d{1,3}(?: \d{3})+)(?:[,.]\d+)?$/.test(clean)) return NaN;
  if((clean.split(/[,.]/)[1]?.length ?? 0) > decimals) return NaN;
  return Number(clean.replace(/ /g,"").replace(",","."));
}
