import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  RotateCcw,
} from 'lucide-react'
import type { Config } from './engine'
import type { Mapping } from '../ops/engine'
import { blank, download, key, load, local, money, number, price, route, type Intake } from './opsgrid'
import './opsgrid.css'

type BusinessProps = { config: Config; en: boolean; done: (summary: string) => void }

export function Operations({ config, en, done }: BusinessProps) {
  const t = local(en)
  const [i, set] = useState<Intake>(() => load(config))
  const form = useRef<HTMLDivElement>(null)
  const q = useMemo(() => price(i, config, en), [i, config, en])
  const { account, amount, e, c, signature, lines, match } = q
  const stale = i.step === 3 && i.signed !== signature
  const step = stale ? 2 : i.step
  const title = [
    t('Zapytanie', 'Enquiry'),
    'B-CRM',
    t('Wyceń projekt', 'Price the project'),
    t('Oferta zatwierdzona', 'Quote approved'),
  ][step]
  const annual = Number(i.annual)
  const valid = !!i.alias.trim() && Number.isInteger(annual) && annual >= 300 && annual <= 100000
  const pv = number(q.panels, en) + ' kWp'
  const capacity = number(c.capacity, en) + ' kWh'
  const amountText = money(amount, en)
  const owner = account.owner ?? '—'
  const source = i.channel === 'www' ? 'WWW' : 'Meta Ads'
  const deadline = '+' + i.hours + ' h'
  const next = (p: Partial<Intake>) =>
    set((prev) => ({ ...prev, ...p, scheduled: undefined, signed: p.signed ?? '' }))
  const remaining = i.hours - i.elapsed
  const reminder =
    remaining === 0
      ? t('Termin teraz', 'Due now')
      : remaining < 0
        ? t('Po terminie od ', 'Overdue by ') + Math.abs(remaining) + ' h'
        : t('Pozostało ', 'Due in ') + remaining + ' h'
  const topic =
    i.need === 'solar'
      ? 'PV'
      : i.need === 'storage'
        ? t('PV z magazynem', 'PV with storage')
        : t('PV z rezerwą awaryjną', 'PV with backup')
  const draft =
    t('Dzień dobry! Proponujemy instalację PV o mocy ', 'Hello! We suggest a PV array rated at ') +
    pv +
    (c.capacity > 0 ? t(' i magazyn ', ' with a ') + capacity + (en ? ' battery' : '') : '') +
    t('. Wstępny koszt to ', '. Our initial estimate is ') +
    amountText +
    t('. Czy możemy umówić oględziny?', '. Can we schedule a site visit?')
  const summary = [
    i.alias.trim() + ' · ' + source,
    'B-CRM → ' + owner + ' · ' + deadline,
    pv + ' / ' + capacity + ' · ' + amountText,
  ].join(' · ')
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(i))
    } catch {}
  }, [i])
  useEffect(() => {
    // Dialog may have scrolled on a short screen. Reset just its scroll port on step changes.
    for (let p = form.current?.parentElement; p && p !== document.body; p = p.parentElement) {
      if (p.scrollTop) p.scrollTop = 0
      if (p.tagName === 'DIALOG') break
    }
  }, [step])
  const advance = () => {
    if (!valid || !account.valid) return
    if (step === 3 && i.signed === signature) {
      // Due time is relative to the beginning of the local demonstration.
      const saved: Intake = { ...i, scheduled: { owner, due: i.elapsed + i.hours, job: 'visit' } }
      try {
        localStorage.setItem(key, JSON.stringify(saved))
      } catch {}
      done(summary)
      return
    }
    if (step === 2 && match) {
      next({ step: 3, signed: signature })
      return
    }
    if (step < 2) next({ step: step === 0 ? 1 : 2 })
  }
  return (
    <div ref={form} className="gb-root" data-business={step + 1}>
      <div className="gb-head">
        {step > 0 && (
          <button
            type="button"
            className="gb-square"
            aria-label={t('Wstecz', 'Back')}
            onClick={() => next({ step: (step - 1) as Intake['step'] })}
          >
            <ArrowLeft />
          </button>
        )}
        <div>
          <small>DEMO · 0{step + 1} / 04</small>
          <h3>{title}</h3>
        </div>
        {step === 3 && <CheckCircle2 />}
      </div>
      <div className="gb-rail" aria-hidden="true">
        {[0, 1, 2, 3].map((n) => (
          <i key={n} className={n <= step ? 'gb-ok' : ''} />
        ))}
      </div>
      <div className="gb-main" key={step}>
        {step === 0 && (
          <>
            <div className="gb-cols">
              <label>
                {t('Fikcyjny alias', 'Demo alias')}
                <input
                  maxLength={28}
                  autoComplete="off"
                  value={i.alias}
                  onChange={(ev) => next({ alias: ev.target.value })}
                />
              </label>
              <label>
                {t('Źródło', 'Source')}
                <select
                  value={i.channel}
                  onChange={(ev) => next({ channel: ev.target.value as Intake['channel'] })}
                >
                  <option value="www">WWW</option>
                  <option value="meta">Meta Ads</option>
                </select>
              </label>
            </div>
            <label>
              {t('Temat zapytania', 'Request')}
              <select
                value={i.need}
                onChange={(ev) =>
                  next({
                    need: ev.target.value as Intake['need'],
                    offer: ev.target.value === 'solar' ? 'solar' : 'project',
                  })
                }
              >
                <option value="solar">{t('Tylko fotowoltaika', 'PV only')}</option>
                <option value="storage" disabled={!config.capacity}>
                  {t('PV z magazynem', 'PV with storage')}
                </option>
                <option value="backup" disabled={!config.capacity}>
                  {t('PV z rezerwą awaryjną', 'PV with backup')}
                </option>
              </select>
            </label>
            <label>
              {t('Zużycie domu bez auta · kWh/rok', 'Home use excluding EV · kWh/year')}
              <input
                inputMode="numeric"
                min={300}
                max={100000}
                type="number"
                step={1}
                value={i.annual}
                onChange={(ev) => next({ annual: ev.target.value })}
              />
            </label>
            {!valid ? (
              <p role="alert" className="gb-warn">
                {t(
                  'Podaj alias i 300–100 000 kWh w pełnych jednostkach.',
                  'Use a demo alias and 300–100,000 whole kWh.',
                )}
              </p>
            ) : (
              <p>
                {t(
                  'Użyj fikcyjnych danych. Zostaną na tym urządzeniu.',
                  'Use sample data. It stays on this device.',
                )}
              </p>
            )}
          </>
        )}
        {step === 1 && (
          <>
            <div className="gb-note">
              <span>
                {source} → B-CRM · {i.alias.trim()}
              </span>
              <strong>
                {topic} · {number(annual, en)} kWh
              </strong>
            </div>
            <div className="gb-cols">
              <label>
                {t('Handlowiec', 'Sales rep')}
                <select value={i.rep} onChange={(ev) => next({ rep: ev.target.value as Intake['rep'] })}>
                  <option value="auto">Auto · {route({ ...i, rep: 'auto' }).owner}</option>
                  <option value="jan">Jan</option>
                  <option value="ola">Ola</option>
                </select>
              </label>
              <label>
                {t('Kontakt za', 'Follow up in')}
                <select
                  value={i.hours}
                  onChange={(ev) => next({ hours: Number(ev.target.value) as Intake['hours'] })}
                >
                  {[2, 24, 48].map((n) => (
                    <option key={n} value={n}>
                      {n} h
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p className="gb-line" role="status">
              <Bell />
              <span>
                {owner} · {t('Potwierdź zakres', 'Confirm scope')}
                <br />
                <span className={remaining <= 0 ? 'gb-overdue' : ''}>{reminder}</span>
              </span>
            </p>
            <button
              type="button"
              className="gb-advance"
              onClick={() => next({ elapsed: (i.elapsed + 24) % 96 })}
            >
              {i.elapsed === 72 ? t('Cofnij zegar', 'Reset clock') : t('Sprawdź po 24 h', 'Check after 24 h')}
            </button>
          </>
        )}
        {step === 2 && (
          <>
            {stale && (
              <p role="alert" className="gb-warn">
                {t('Projekt się zmienił. Sprawdź nową kwotę.', 'Project changed. Review the new estimate.')}
              </p>
            )}
            <label>
              {t('Zakres', 'Scope')} · {i.alias.trim()}
              <select value={i.offer} onChange={(ev) => next({ offer: ev.target.value as Intake['offer'] })}>
                <option value="project">{t('Projekt z gry', 'Your design')}</option>
                {config.capacity > 0 && (
                  <option value="solar">{t('Wariant bez magazynu', 'No storage')}</option>
                )}
              </select>
            </label>
            <div className="gb-costs">
              {lines.map((line) => (
                <div key={line.name}>
                  <span>{line.name}</span>
                  <b>{money(line.price, en)}</b>
                </div>
              ))}
              <div className="gb-total">
                <span>{t('Suma demo', 'Demo total')}</span>
                <b>{amountText}</b>
              </div>
            </div>
            <p>
              {t('Pobór z sieci', 'Grid imports')} · {number(Math.round(e.imported), en)} kWh/{t('rok', 'yr')}
            </p>
            {!match && (
              <p role="alert" className="gb-warn">
                {q.panels === 0
                  ? t('Najpierw dodaj panele na dachu.', 'First add panels to the roof.')
                  : i.need === 'solar'
                    ? t(
                        'Klient chce samo PV. Wybierz wariant bez magazynu.',
                        'PV only requested. Select no storage.',
                      )
                    : i.offer === 'solar'
                      ? t(
                          'Klient chce magazyn. Wybierz projekt z gry.',
                          'Storage requested. Select your design.',
                        )
                      : t(
                          'Brak aktywnego zasilania awaryjnego lub magazynu. Zmień projekt lub wróć do zapytania.',
                          'No active backup or storage. Change the project or return to the enquiry.',
                        )}
              </p>
            )}
          </>
        )}
        {step === 3 && (
          <>
            <div className="gb-note">
              <span>
                {t('Szkic lokalny', 'Local draft')} · {i.alias.trim()}
              </span>
              <p>{draft}</p>
            </div>
            <button type="button" className="gb-secondary" onClick={() => download(i, q, en)}>
              <Download />
              {t('Pobierz ofertę demo', 'Download demo quote')} · HTML
            </button>
            <p className="gb-line">
              <Bell />
              {owner} ·{' '}
              {i.scheduled ? t('Wizyta w zadaniach', 'Visit scheduled') : t('Umów wizytę', 'Arrange visit')} ·{' '}
              {deadline}
            </p>
            <p>
              {t('Wiadomość i przypomnienie pozostają w grze.', 'The draft and reminder stay in the game.')}
            </p>
          </>
        )}
      </div>
      <button
        type="button"
        className="gb-primary"
        onClick={advance}
        disabled={!account.valid || !valid || (step === 2 && !match)}
      >
        {
          [
            t('Utwórz lead w CRM', 'Create CRM lead'),
            t('Przelicz ofertę', 'Calculate quote'),
            t('Zatwierdź ofertę', 'Approve quote'),
            i.scheduled
              ? t('Pokaż wynik', 'See results')
              : t('Zapisz zadanie i zakończ', 'Save task and finish'),
          ][step]
        }
        {step < 2 ? <ArrowRight /> : <Check />}
      </button>
    </div>
  )
}

export const softwareNodes = [
  { id: 'web', label: 'WordPress', pl: 'WordPress' },
  { id: 'forms', label: 'Forms', pl: 'Formularze' },
  { id: 'crm', label: 'B-CRM', pl: 'B-CRM' },
  { id: 'server', label: 'Next.js', pl: 'Next.js' },
  { id: 'db', label: 'PostgreSQL', pl: 'PostgreSQL' },
  { id: 'api', label: 'API', pl: 'API' },
  { id: 'routing', label: 'Routing', pl: 'Przydział' },
  { id: 'calc', label: 'Calculator', pl: 'Kalkulator' },
  { id: 'offer', label: 'Quote', pl: 'Oferta' },
  { id: 'ai', label: 'AI assistant', pl: 'Asystent AI' },
]

type DetailProps = { en: boolean; config: Config; id: string }

function flow({ en, config, id }: DetailProps) {
  const t = local(en)
  const web = 'https://re-energysystem.pl/'
  const crm = 'https://bernecki.dev/realizacje/reenergy-crm'
  const site = 'https://bernecki.dev/realizacje/reenergy-strona'
  const demo = 'https://bernecki.dev/case-studies/b-crm'
  const q = price(blank(config), config, en)
  const usage = config.annual
  const node = (
    name: string,
    src: string,
    text: string,
    edges: string,
    input: object,
    output: object,
    code: string,
  ) => ({ name, src, text, edges, input, output, code })
  switch (id) {
    case 'web':
      return node(
        'WordPress · Elementor',
        site,
        t(
          'Serwis Re-Energy przedstawia instalacje i kieruje do kontaktu. WordPress i Elementor są widoczne w publicznym kodzie strony. Dostawca hostingu tej witryny pozostaje niepotwierdzony.',
          'The Re-Energy site explains installations and directs visitors to get in touch. Public markup identifies WordPress and Elementor. The website host is unconfirmed.',
        ),
        'WWW → Contact Form 7',
        { page: 'PV' },
        { request: 'estimate' },
        "const request = { request: 'estimate' }",
      )
    case 'forms':
      return node(
        'Contact Form 7 · Meta Ads',
        web,
        t(
          'Na stronie działa formularz kontaktowy. Kampanie reklamowe są dodatkowym źródłem zapytań. Sposób przekazania pól do CRM nie został publicznie potwierdzony.',
          'The site provides a contact form. Ad campaigns supply additional enquiries. The field transport to the CRM has not been publicly documented.',
        ),
        'WWW / Meta → B-CRM',
        q.account.payload,
        { records: q.account.rows },
        'const email = form.contact',
      )
    case 'server':
      return node(
        'Next.js · Vercel',
        demo,
        t(
          'W publicznym demo B-CRM React i TypeScript obsługują interfejs. Serwerowe procedury Next.js kontrolują dane i operacje administracyjne. Demo działa na Vercel. Hosting instalacji klienta pozostaje niepotwierdzony.',
          'The public B-CRM demo uses React and TypeScript for the interface. Next.js server handlers check data and admin actions. The demo runs on Vercel. The customer installation host is unconfirmed.',
        ),
        'React → Next.js → PostgreSQL',
        { annual: usage },
        { valid: usage > 0 },
        'const valid = Number.isFinite(annual) && annual > 0',
      )
    case 'db':
      return node(
        'PostgreSQL · Supabase Auth',
        demo,
        t(
          'Demo B-CRM uwierzytelnia użytkowników w Supabase Auth. Zasady RLS w PostgreSQL ograniczają dostęp do rekordów według roli i użytkownika.',
          'The B-CRM demo uses Supabase Auth to authenticate users. PostgreSQL row-level policies limit access by role and account.',
        ),
        'Auth → RLS → CRM',
        { role: 'sales', own: true },
        { access: true },
        "const access = role === 'manager' || own",
      )
    case 'api':
      return node(
        'Next.js Route Handlers',
        demo,
        t(
          'W demo B-CRM logika serwerowa weryfikuje żądania. Publiczny opis nie potwierdza połączenia z urządzeniami OZE. Tu możesz odtworzyć błąd mapowania formularza.',
          'In the B-CRM demo, server handlers validate requests. No hardware connection is publicly confirmed. Try the field-mapping failure below.',
        ),
        'Form → API → CRM',
        q.account.payload,
        { rows: q.account.rows },
        'const lead = { email: form.contact }',
      )
    case 'routing':
      return node(
        t('Przypisanie i zadania', 'Ownership and tasks'),
        crm,
        t(
          'Wdrożenie łączy zgłoszenie z opiekunem. Handlowiec ustala kolejny kontakt. Gra wybiera najmniej zajętą osobę z dostępnej puli lub wskazanego opiekuna. To przykładowa reguła gry.',
          'In the rollout, each enquiry is assigned an owner. Sales reps schedule follow-ups. The game routes to the least busy available rep or a fixed owner. That rule is a simulation.',
        ),
        'B-CRM → ' + t('Kalendarz', 'Calendar'),
        { rule: 'least' },
        { rep: q.account.owner, hours: 24 },
        'const rep = free.sort((a,b) => a.load - b.load)[0]',
      )
    case 'calc':
      return node(
        t('Kalkulator ofertowy', 'Quote calculator'),
        demo,
        t(
          'Demo B-CRM udostępnia kalkulatory ofert. W tej grze moc, pojemność i koszty pochodzą z Twojej konfiguracji. Ceny są demonstracyjne.',
          'The B-CRM demo has quote calculators. The game uses your configuration and simulated prices for the array, battery and equipment.',
        ),
        'B-CRM → kWp / kWh → ' + t('Wycena', 'Quote'),
        { pv_kWp: q.panels, storage_kWh: config.capacity },
        { pln: Math.round(q.amount) },
        'const amount = pv * pvPrice + capacity * batteryPrice + extras',
      )
    case 'offer':
      return node(
        t('Podgląd i wydruk', 'Preview and print'),
        demo,
        t(
          'Demo B-CRM ma podgląd oferty i wydruk do PDF. Gra po akceptacji człowieka tworzy dokument HTML do pobrania. Szkic wiadomości zostaje na urządzeniu.',
          'The B-CRM demo previews quotes and prints to PDF. Following human approval, the game creates a downloadable HTML quote. The draft stays on your device.',
        ),
        'CRM → ' + t('Akceptacja', 'Approval') + ' → HTML',
        { approved: true },
        { format: 'html', sent: false },
        'if (approved) prepareLocalFile()',
      )
    case 'ai':
      return node(
        t('Asystent Re-Energy', 'Re-Energy assistant'),
        web,
        t(
          'Asystent na stronie pomaga we wstępnym wyborze i pozwala poprosić o kontakt z doradcą. Model, dostawca AI i sposób integracji z CRM pozostają niepotwierdzone. Gra stosuje wybór tematu w formularzu.',
          'The site assistant provides initial guidance and offers to request an adviser. The AI provider, model and CRM connection remain unverified. The game uses a form topic.',
        ),
        t('Pytanie → doradca', 'Question → adviser'),
        { topic: 'PV' },
        { review: true },
        "const review = topic === 'PV'",
      )
    default:
      return node(
        t('Obsługa leadów', 'Lead handling'),
        crm,
        t(
          'W Re-Energy wdrożono B-CRM. Zespół prowadzi w nim zapytania ze strony i reklam, aktualizuje statusy i planuje zadania. Widok menedżera umożliwia kontrolę pracy handlowców.',
          'Re-Energy deployed B-CRM. The team handles website and ad enquiries, updates statuses and schedules tasks. A manager view supports team oversight.',
        ),
        'WWW / Meta → B-CRM → ' + t('Handlowiec', 'Rep'),
        { source: 'www' },
        { record: 'EV-04', owner: q.account.owner },
        'const task = { owner: lead.owner, hours: 24 }',
      )
  }
}

export function SoftwareDetail(props: DetailProps) {
  const { en, config, id } = props
  const n = useMemo(() => flow(props), [id, config, en])
  const t = local(en)
  return (
    <div className="gb-root gb-dev">
      <small>
        {n.src.endsWith('/b-crm')
          ? t('Potwierdzone w demo B-CRM', 'Confirmed in the B-CRM demo')
          : t('Re-Energy · potwierdzone', 'Re-Energy · verified')}
      </small>
      <h3>{n.name}</h3>
      <p>{n.text}</p>
      <p className="gb-line">{n.edges}</p>
      {id === 'api' && <MappingLab en={en} config={config} />}
      <details>
        <summary>{t('Przykład edukacyjny · JSON i kod', 'Teaching example · JSON and code')}</summary>
        <p>{t('Dane symulacji i przykładowy JavaScript.', 'Simulated data and illustrative JavaScript.')}</p>
        <pre>{JSON.stringify({ input: n.input, output: n.output }, null, 2) + '\n\n' + n.code}</pre>
      </details>
      <a className="gb-source" href={n.src} target="_blank" rel="noreferrer">
        {t('Źródło', 'Source')} · {new URL(n.src).hostname}
        <ExternalLink />
      </a>
    </div>
  )
}

function MappingLab({ config, en }: Omit<DetailProps, 'id'>) {
  const t = local(en)
  const [field, select] = useState<Mapping>('email')
  const [result, run] = useState(() => route(blank(config), 'email'))
  return (
    <div className="gb-lab">
      <small>{t('Test lokalny · B-CRM', 'Local test · B-CRM')}</small>
      <pre>{JSON.stringify(result.payload, null, 2)}</pre>
      <p role="status" className={result.valid ? 'gb-line' : 'gb-warn'}>
        {result.valid
          ? t('Zapisano lead · 1 rekord', 'Lead saved · 1 record')
          : result.fault + ' · ' + t('brak leada', 'no lead')}
      </p>
      <label>
        {t('Które pole zawiera adres e-mail?', 'Which field holds the email address?')}
        <select value={field} onChange={(ev) => select(ev.target.value as Mapping)}>
          <option value="email">email</option>
          <option value="name">name</option>
          <option value="contact">contact</option>
        </select>
      </label>
      <button type="button" className="gb-secondary" onClick={() => run(route(blank(config), field))}>
        <RotateCcw />
        {t('Ponów próbę', 'Try again')}
      </button>
    </div>
  )
}
