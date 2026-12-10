import type { CaseStudyItem } from "./case-studies";

export const cardevoCasePath = { pl: "/case-studies/cardevo", en: "/en/case-studies/cardevo" } as const;

const images = {
  site: "/images/projects/cardevo-website-r2.jpg",
  wallet: "/images/projects/cardevo-coffee-wallet.jpg",
};
const project = {
  slug:"cardevo",
  liveUrl:"https://cardevo.pl/",
  repoUrl:"https://github.com/sagan-dev/figma-cardevo/pull/40",
  stack:["Apple Wallet", "Google Wallet", "QR", "Next.js"],
};

export const cardevoPl: CaseStudyItem = {
  ...project,
  title:"Cardevo — od pomysłu do karty lojalnościowej w telefonie",
  subtitle:"Jak pomagaliśmy wprowadzić na rynek programy lojalnościowe, które klient dodaje do Apple Wallet lub Portfela Google bez instalowania osobnej aplikacji.",
  summary:"Wejście produktu na rynek: oferta, ścieżka od skanu QR do dodania karty oraz dema branżowe.",
  status:"Działający produkt · dostępna demonstracja",
  liveLabel:"Zobacz Cardevo",
  images:[
    {src:images.site,alt:"Rzeczywisty zrzut cardevo.pl: cyfrowe karty programu lojalnościowego, 29 listopada 2026"},
    {src:images.wallet,alt:"Oficjalny przykład karty pieczątkowej Coffee Club w Cardevo"},
  ],
  problem:"Papierową kartę łatwo zgubić, a instalacja osobnej aplikacji dokłada krok przy kasie. Właściciel lokalu potrzebuje krótkiego zapisu i jasnych zasad programu.",
  goal:"Pokazać, jak klient może zapisać kartę bezpośrednio w portfelu telefonu, a firma dopasować program do sposobu obsługi gości.",
  roles:[
    {name:"Mój udział",description:"Pracowałem nad ofertą, stronami prezentującymi produkt, ścieżką zapisu i demonstracjami dla konkretnych branż."},
    {name:"Właściciel lokalu",description:"Wybiera zasady i wygląd karty oraz udostępnia klientom kod QR."},
    {name:"Gość",description:"Skanuje kod i dodaje kartę do portfela, który już ma w telefonie."},
  ],
  features:["Dodanie karty do Apple Wallet lub Portfela Google po zeskanowaniu kodu QR.","Warianty programu: pieczątki, kupony i karty podarunkowe.","Publiczne demonstracje bez udostępniania prywatnych paneli."],
  decisions:["Pokazanie działania na przykładzie karty i ścieżki gościa, zamiast wyłącznie opisu funkcji.","Rozdzielenie gotowej oferty, demonstracji i obsługi programu w firmie."],
  learned:["Przy pierwszym kontakcie z produktem ważniejsze jest pokazanie, co zrobi gość przy kasie, niż wymienienie wszystkich typów kart."],
  next:[],
  limitations:"Platforma Wallet i integracje powstawały zespołowo. Materiały pokazują demonstracje produktu i nie są deklaracją sprzedaży ani liczby klientów.",
};

export const cardevoEn: CaseStudyItem = {
  ...project,
  title:"Cardevo — taking a digital loyalty card from idea to market",
  subtitle:"How we brought loyalty programmes to market that customers can add to Apple Wallet or Google Wallet without installing another app.",
  summary:"Product launch work: positioning, the path from QR scan to card enrolment, and demos for different industries.",
  status:"Live product · demo available",
  liveLabel:"Visit Cardevo",
  images:[
    {src:images.site,alt:"Screenshot of the live Cardevo website showing sample loyalty passes, 29 November 2026"},
    {src:images.wallet,alt:"Official Coffee Club stamp card example in Cardevo"},
  ],
  problem:"Paper cards get lost, and downloading a separate app adds friction at the counter. Businesses need a short sign-up flow and clear programme rules.",
  goal:"Show how a customer can save a card directly to their phone wallet and how a business can tailor the programme to the way it serves customers.",
  roles:[
    {name:"My contribution",description:"I worked on the offer, the product website, the enrolment journey and tailored demos for several industries."},
    {name:"Business owner",description:"Chooses the programme rules and card design and shares a QR code with customers."},
    {name:"Customer",description:"Scans the code and adds the card to the wallet already on their phone."},
  ],
  features:["Apple Wallet or Google Wallet enrolment via a QR scan.","Programme options include stamps, coupons and gift cards.","Public demos without exposing private dashboards."],
  decisions:["Show the customer journey on a working card example rather than only listing features.","Keep the public offer, card demo and in-business programme operations separate."],
  learned:["When someone first sees the product, showing what a customer does at the counter matters more than listing every kind of card."],
  next:[],
  limitations:"The Wallet platform and its integrations were a team effort. Screens show product examples, not evidence of sales or customer counts.",
};
