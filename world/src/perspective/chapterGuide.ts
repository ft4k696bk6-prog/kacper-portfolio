import { engineeringPath } from '../engineering/bridge.ts'
import { nameFor, projects, tx } from '../museum/registry.ts'
import { experiencePath } from '../routes.ts'

// Initial HTML for direct chapter requests. The game takes over the same root
// once its module loads. With JavaScript off the project links remain usable.
type Guide = {
  example: string
  links: [href: string, label: string][]
}

const guides: Record<string, Guide> = {
  '/world/': {
    example: 'Możesz zacząć od dowolnego rozdziału. W B-CRM obsłużysz pierwsze zapytanie, a w The Final Core połączysz sześć dzielnic we wspólny system.',
    links: [
      ['/b-crm/', '01 · B-CRM · Obsługa zapytań i ofert'],
      ['/cardevo/', '02 · Cardevo · Karty lojalnościowe'],
      ['/starcars/', '03 · StarCars · Import samochodu'],
      ['/re-energy/', '04 · Re-Energy · Bilans energii'],
      ['/orchestrator/', '05 · B-AI · Koordynacja agentów'],
      ['/museum/', '06 · Engineering Museum · Architektura projektów'],
      ['/final/', '07 · The Final Core · Systems United'],
      ['/engineering/express/', 'Recruiter Express · Sześć projektów dla rekrutera'],
      ['/engineering/technical/', 'Technical Overview · Katalog technologii i kodu'],
    ],
  },
  '/b-crm/': {
    example: 'Zacznij od wiadomości od Anny. Przygotuj wycenę i sprawdź pozycje przed akceptacją. W dzienniku możesz porównać stan kolejki przed decyzją i po niej.',
    links: [
      ['/engineering/b-crm/', 'Jak B-CRM wykrywa duplikaty przy imporcie CSV'],
      ['/case-studies/b-crm', 'Od kontaktu handlowca do realizacji umowy'],
      ['/narzedzia/kalkulator-roi-crm', 'Kalkulator zwrotu z wdrożenia CRM'],
    ],
  },
  '/cardevo/': {
    example: 'W symulacji możesz ponownie zatwierdzić ten sam numer zakupu. Sprawdź, dlaczego na karcie gościa pojawi się tylko jedna pieczątka.',
    links: [
      ['/engineering/cardevo/', 'Jak Cardevo obsługuje odbiór nagrody przy dwóch kasach'],
      ['/case-studies/cardevo', 'Zapis karty w Apple Wallet i Google Wallet przez kod QR'],
    ],
  },
  '/starcars/': {
    example: 'Porównaj dwie oferty, zanim wejdziesz na aukcję. Tańszy egzemplarz może wymagać droższej naprawy. Gra używa przykładowych kursów, stawek i terminów.',
    links: [
      ['/engineering/starcars/', 'Jak kalkulator StarCars uwzględnia kurs NBP i progi prowizji'],
      ['/case-studies/starcars', 'Od kalkulacji importu do zapytania klienta'],
      ['/oferta/kalkulator-wyceny-na-strone', 'Kalkulator wyceny na stronie firmy'],
    ],
  },
  '/re-energy/': {
    example: 'Wyłącz piekarnik i porównaj wykresy. W kolejnym eksperymencie sprawdź, jak długo energia zgromadzona w baterii wystarczy do zasilania lodówki i oświetlenia podczas awarii.',
    links: [
      ['/realizacje/reenergy-crm', 'Wdrożenie CRM dla zespołu Re-Energy System'],
      ['/case-studies/re-energy-meta-ads', 'Pozyskiwanie zapytań o instalacje z kampanii Meta Ads'],
    ],
  },
  '/orchestrator/': {
    example: 'Zmień treść szkicu tuż przed akceptacją i prześledź w dzienniku, jak wraca do weryfikacji. Wynik symulacji zostaje w przeglądarce.',
    links: [
      ['/engineering/b-ai/', 'Jak B-AI łączy wiadomości i zadania w CRM'],
      ['/case-studies/b-ai', 'B-AI dla firm na komputerze i telefonie'],
      ['/integracja-wiadomosci-dla-firm', 'Obsługa wiadomości z kilku kanałów w firmie'],
    ],
  },
  '/museum/': {
    example: 'Na mapie technologii wybierz React, żeby znaleźć powiązane projekty. W laboratorium kodu możesz zmienić dane wejściowe i porównać wyniki funkcji używanych w grze.',
    links: [
      ['/engineering/technical/', 'Przegląd techniczny bez sceny 3D'],
      ['/engineering/', 'Mapa kompetencji i diagramy architektury'],
      ['/final/', 'The Final Core · Połączenie systemów'],
    ],
  },

  '/final/': {
    example: 'Gdy synchronizacja karty Wallet się opóźnia, w kolejce pozostaje zależne od niej zadanie. Sprawdź w dzienniku, które pozostałe szkice możesz już przekazać do oceny.',
    links: [
      ['/engineering/interactive-portfolio/', 'Jak działa kolejka zadań w The Final Core'],
      ['/case-studies/interactive-portfolio', 'Przebieg misji i decyzje gracza w The Final Core'],
      ['/engineering/express/', 'Recruiter Express · Przegląd projektów dla rekrutera'],
    ],
  },

}

function guideFor(path: string) {
  const guide = guides[path]
  if (!guide) throw new Error('Missing chapter guide for ' + path)
  return guide
}

function escape(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

export function chapterGuide({path,title,description}: {path:string;title:string;description:string}): string {
  if (path.includes('/engineering/')) {
    const en = path.startsWith('/en/')
    const mode = path.endsWith('/express/') ? 'express' : 'technical'
    const records = projects.filter(p => engineeringPath(en, mode, p.id) !== path)
    const items = records.map(p => {
      const href = engineeringPath(en, 'technical', p.id)
      return `<article><h2><a href="${escape(href)}">${escape(nameFor(p, en))}</a></h2><p>${escape(tx(p.problem, en))}</p></article>`
    }).join('')
    return `<main lang="${en ? 'en' : 'pl'}" style="max-width:740px;margin:auto;padding:5vh 5vw;color:#e8eff8;font:16px/1.6 system-ui,sans-serif">
      <nav><a href="${engineeringPath(en)}">Engineering</a> · <a href="${engineeringPath(en, 'express')}">Recruiter Express</a> · <a href="${engineeringPath(en, 'technical')}">Technical Overview</a> · <a href="${experiencePath}">World</a></nav>
      <h1>${escape(title)}</h1><p>${escape(description)}</p>${items}
    </main>`
  }
  const { example, links } = guideFor(path)
  const hub = path === '/world/'
  const entries = [...links]
  if (!hub && !entries.some(([href]) => href === '/world/')) {
    entries.push(['/world/', 'Bernecki World · Wszystkie rozdziały'])
  }
  if (path !== experiencePath && !entries.some(([href]) => href === experiencePath)) {
    entries.push([experiencePath, 'The Final Core · Mapa dzielnic'])
  }
  const list = entries.map(([href, label]) =>
    `<li><a style="display:block;padding:10px 0;color:#9cdaff;text-underline-offset:4px" href="${escape(href)}">${escape(label)}</a></li>`
  ).join('')
  return `<main lang="pl" style="max-width:660px;margin:auto;padding:6vh 5vw;background:#06090e;color:#e8eff8;font:16px/1.6 system-ui,sans-serif">
    <p style="color:#9cdaff">Kacper Bernecki · Bernecki World</p>
    <h1 style="font-size:clamp(26px,5vw,42px);line-height:1.13">${escape(title)}</h1>
    <p>${escape(description)}</p>
    <p>${escape(example)}</p>
    <nav aria-label="${hub ? 'Rozdziały i katalogi' : 'Powiązane projekty i mapa'}"><ul style="padding:0;list-style:none">${list}</ul></nav>
    <noscript><p>Włącz JavaScript, aby korzystać z interaktywnego widoku. Odnośniki do projektów działają też bez niego.</p></noscript>
  </main>`
}
