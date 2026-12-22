import { read, subjects, type Copy, type Subject } from './model'

// Every plan is local. These are sample boundaries, not permissions to fetch customer files.
type Plan={title:Copy;source:Copy;test:Copy;rule:Copy;metric:Copy;stop:Copy}
export const plans:Record<Subject,Plan>={
  claims:{
    title:['Wspólna kolejka reklamacji i terminów','One queue for claims and deadlines'],
    source:['Podłączamy formularz, wiadomości i rejestr serwisu. Łączymy je z zakupem po potwierdzonym numerze sprawy.','We connect forms, messages and the service register, then match the purchase using a verified case ID.'],
    test:['B-AI porządkuje zgłoszenia według najbliższego terminu, wskazuje braki i przygotowuje odpowiedź z aktualnym statusem.','B-AI orders cases by deadline, flags gaps and drafts a reply using the latest status.'],
    rule:['Opiekun potwierdza termin. Serwis zatwierdza diagnozę, a klient może śledzić postęp na karcie w telefonie.','The handler confirms the deadline. The repair team approves the diagnosis, and the customer can track progress on a phone pass.'],
    metric:['Panel pokazuje czas odpowiedzi, terminy zagrożone i sprawy bez opiekuna.','The dashboard tracks response time, approaching deadlines and unassigned cases.'],
    stop:['Nieustalony termin trafia do pilnego sprawdzenia. Rozbieżne dane zamówienia blokują ujawnienie statusu.','Missing deadlines trigger urgent review. Conflicting order details prevent status disclosure.'],
  },
  parcels:{
    title:['Dobór opakowań i kontrola dopłat','Box selection and surcharge checks'],
    source:['Łączymy pomiary magazynu, historię nadań, umowy z kurierami i koszty dostępne w ERP lub A4G.','We connect warehouse scans, dispatch records, carrier terms and cost data available in your ERP or A4G.'],
    test:['B-AI wykrywa powtarzalne wymiary, wybiera pasujący karton i podaje kwotę możliwej zmiany kosztu dla tej grupy wysyłek.','B-AI finds recurring load sizes, selects a suitable carton and estimates the total impact for that group.'],
    rule:['Magazyn zatwierdza zabezpieczenie. Zakupy decydują o zamówieniu, a rozliczenia sprawdzają dopłaty.','Warehouse staff approve protection, procurement decides on stock and finance checks carrier fees.'],
    metric:['Porównujemy pełny koszt dostarczonej paczki, czas pakowania i odsetek szkód dla tych samych produktów.','We compare cost per delivered item, packing time and damage rates for the same products.'],
    stop:['Bez pomiaru lub właściwej taryfy B-AI wyłącza przesyłkę z prognozy i wskazuje brakujące dane.','If a scan or tariff is missing, B-AI excludes the shipment from the forecast and shows what is missing.'],
  },
  invoices:{
    title:['Od wpływu faktury do akceptacji kosztu','From receiving an invoice to approving the cost'],
    source:['Łączymy firmową skrzynkę, KSeF i zamówienia w ERP. Dostęp do dokumentów zależy od roli w zespole.','We connect email, the invoice register and ERP orders. Document access depends on the team member’s role.'],
    test:['B-AI łączy kopie faktury, sprawdza zamówienie i odbiór, a potem wskazuje osobę odpowiedzialną za zakup.','B-AI matches invoice copies, checks the purchase and receipt, then routes the document to the buyer.'],
    rule:['Opiekun potwierdza dostawę. Księgowość zatwierdza księgowanie, a wypłata wymaga upoważnienia.','The buyer confirms delivery. Finance approves posting and payment requires authorisation.'],
    metric:['Mierzymy czas do akceptacji, liczbę korekt i wartość potwierdzonych duplikatów.','We measure approval time, corrections and the value of confirmed duplicates.'],
    stop:['Różnica w kwocie lub zmiana rachunku zatrzymuje dokument do wyjaśnienia przez finanse.','A balance mismatch or bank account change places the document on hold for finance.'],
  }
}
export const sequence=[
  ['source',['Źródła danych','Data sources']],
  ['test',['Praca B-AI','What B-AI handles']],
  ['rule',['Decyzje zespołu','Team decisions']],
  ['metric',['Pomiar efektu','Measuring impact']],
  ['stop',['Obsługa wyjątków','Handling exceptions']]
] as const
export function localPlan(en:boolean,subject:Subject){
  const plan=plans[subject]
  const line=(p:Copy)=>read(en,p)
  return [
    'B-AI   /   Bernecki.dev',
    line(['Plan wdrożenia','Implementation plan'])+'   ·   '+line(subjects[subject]),
    line(plan.title),
    ...sequence.map(([key,title],i)=>(i+1)+'. '+line(title)+'\n'+line(plan[key])),
    line(['Na pierwszą rozmowę wystarczy krótki opis bez danych klientów. Ustalimy zakres dostępu, sposób pomiaru i kryteria odbioru z właścicielem procesu.','Start with a short description without customer data. We agree access, measures and acceptance criteria with the process owner.']),
    line(['W wycenie oddzielamy uruchomienie, zużycie usług i bieżące wsparcie.','Your quote separates setup, usage and ongoing support.']),
    line(['Ten dokument powstał w przeglądarce. Nie wysłano danych ani zapytania.','Created in your browser. No data or enquiry was sent.'])
  ].join('\n\n')+'\n'
}
