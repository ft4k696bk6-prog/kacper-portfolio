export const identity = {
  site: 'https://bernecki.dev',
  mail: 'kacper@bernecki.dev',
  github: 'https://github.com/ft4k696bk6-prog',
  linkedin: 'https://www.linkedin.com/in/kacper-bernecki/',
}

// Screenshot filenames correspond to the public project gallery at bernecki.dev.
// The linked case studies document roles and separate deployments from tests.
export function selectedWork(pl: boolean) {
  const local = identity.site + (pl ? '' : '/en')
  return [
    {
      id: 1,
      title: 'Cardevo',
      image: 'cardevo-website-r2',
      role: pl ? 'Wprowadzenie produktu na rynek' : 'Product launch',
      summary: pl
        ? 'Przy kasie gość skanuje kod QR i zapisuje kartę lojalnościową w telefonie. Pracowałem nad ofertą, stronami prezentującymi produkt, ścieżką zapisu oraz demonstracjami dla różnych branż.'
        : 'At checkout, a guest scans a QR code to save a loyalty card to their phone. I worked on the offer, product pages, sign-up flow and demos for different industries.',
      tech: 'Next.js · Apple Wallet · Google Wallet · QR',
      live: 'https://cardevo.pl/',
      study: local + '/case-studies/cardevo',
    },
    {
      id: 2,
      title: 'B-CRM',
      image: 'bcrm-admin-dashboard',
      role: pl ? 'Autorski system CRM' : 'Custom CRM',
      summary: pl
        ? 'Zbudowałem CRM, w którym handlowiec prowadzi kontakt do podpisania umowy, a biuro przejmuje realizację. Publiczne demo pokazuje, jak zmieniają się zadania i dostęp do danych zależnie od roli.'
        : 'I built a CRM where sales reps manage a lead through signing, then hand the work over to operations. The public demo shows how each role changes the tasks and data a user can access.',
      tech: 'Next.js · TypeScript · Supabase Auth · PostgreSQL',
      live: 'https://demo-crm.bernecki.dev/login',
      study: identity.site + '/case-studies/b-crm',
      plOnly: true,
    },
    {
      id: 3,
      title: 'StarCars',
      image: 'starcars-live-current',
      role: pl ? 'Kalkulator importu aut' : 'Vehicle import calculator',
      summary: pl
        ? 'Cena na aukcji to tylko część kosztu importu. Na stronie StarCars kalkulator pobiera kurs dolara z NBP, dolicza transport i opłaty, a klient może dołączyć wyliczenie do zapytania.'
        : 'The auction price is only part of the import cost. The calculator on StarCars uses the Polish central bank’s dollar rate, adds shipping and fees, and lets the buyer attach the estimate to an enquiry.',
      tech: 'React · TypeScript · Three.js · GSAP · NBP API',
      live: 'https://star-cars.us/',
      study: identity.site + '/case-studies/starcars',
      plOnly: true,
    },
    {
      id: 4,
      title: 'Re-Energy System',
      image: 'reenergy-website-live',
      role: pl ? 'Wdrożenie CRM i kampanie' : 'CRM rollout & campaigns',
      summary: pl
        ? 'Połączyłem pozyskiwanie zapytań o fotowoltaikę z pracą handlowców. Wdrożony B-CRM przydziela zgłoszenia z kampanii i strony. Handlowiec aktualizuje status i planuje kolejny kontakt.'
        : 'I connected the solar enquiry process to the sales team’s daily work. B-CRM assigns enquiries from the website and campaigns to reps who update the status and schedule follow-ups.',
      tech: pl ? 'B-CRM · Meta Ads · Formularze' : 'B-CRM · Meta Ads · Lead forms',
      live: 'https://re-energysystem.pl/',
      study: pl ? identity.site + '/realizacje/reenergy-crm' : local + '/projects/reenergy-crm',
    },
    {
      id: 5,
      title: 'B-AI',
      role: pl ? 'Automatyzacja AI w fazie testów' : 'AI automation in testing',
      summary: pl
        ? 'W testach B-AI odczytał część wiadomości z Gmaila i mediów społecznościowych oraz zapisał szkice odpowiedzi i postów. Przekazywanie spraw między agentami w tym świecie 3D to lokalna symulacja.'
        : 'In tests, B-AI read a subset of Gmail and social messages and saved drafts of replies and posts. The agent handoffs in this 3D world are a local simulation.',
      tech: pl ? 'Gmail · Social media · Akceptacja przez człowieka' : 'Gmail · Social media · Human review',
      study: local + '/case-studies/b-ai',
    },
  ]
}
