import { useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowRight,
  Bot,
  Check,
  ChevronRight,
  CircleAlert,
  Database,
  FileCheck2,
  FileText,
  Inbox,
  ListChecks,
  Mail,
  MessageCircle,
  Minus,
  PhoneCall,
  Plus,
  Printer,
  RotateCw,
  Save,
  UserRoundCheck,
  X,
} from 'lucide-react'
import { channels, intents, load, modules, total } from './engine'
import type { Action, Channel, Game, Intent, Line, Mapping, Message, Module, Panel, Rule } from './engine'
import './controls.css'

type Props = {
  initialId?: number
  game: Game
  pl: boolean
  panel: Panel
  send: (action: Action) => void
  open: (panel: Panel) => void
}
type Context = Props & { lang: 'en' | 'pl'; t: (en: string, pl: string) => string }
const sourceIcon = { email: Mail, form: FileText, chat: MessageCircle }
const portIcon = {
  inbox: Inbox,
  ai: Bot,
  crm: Database,
  assign: UserRoundCheck,
  task: ListChecks,
  offer: FileText,
}
const sourceName = (c: Channel, { t }: Context) =>
  ({ email: 'E-mail', form: t('Web form', 'Formularz'), chat: t('Chat', 'Czat') })[c]
const intentName = (i: Intent, { t }: Context) =>
  ({
    website: t('Website', 'Strona WWW'),
    automation: t('Automation', 'Automatyzacja'),
    support: t('Support', 'Wsparcie'),
  })[i]
const portName = (m: Module, { t }: Context) =>
  ({
    inbox: t('Inbox', 'Skrzynka'),
    ai: 'AI',
    crm: 'CRM',
    assign: t('Assignment', 'Przydział'),
    task: t('Task', 'Zadanie'),
    offer: t('Offer', 'Oferta'),
  })[m]
const panelName = (p: Panel, { t }: Context) =>
  ({
    inbox: t('Inbox', 'Skrzynka'),
    integrations: t('Integrations', 'Integracje'),
    flow: t('Workflow', 'Przepływ'),
    team: t('Team', 'Zespół'),
    offers: t('Quotes', 'Oferty'),
    logs: t('Logs', 'Logi'),
  })[p]
const money = (value: number, pl: boolean) =>
  (pl ? String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') : value.toLocaleString('en-US')) + ' PLN'

function Diagnostic({ ctx, message }: { ctx: Context; message?: Message }) {
  const { lang, panel, open, game } = ctx
  const m = message ?? game.messages.find((m) => m.fault?.panel === panel)
  if (!m?.fault) return null
  return (
    <div className="opx-fault">
      <strong>
        <CircleAlert />#{m.id} · {m.fault.reason[lang]}
      </strong>
      <p>{m.fault.fix[lang]}</p>
      {m.fault.panel !== panel && (
        <button className="opx-link" onClick={() => open(m.fault!.panel)}>
          {panelName(m.fault.panel, ctx)}
        </button>
      )}
    </div>
  )
}

function Integrations(ctx: Context) {
  const { game, pl, t, send } = ctx
  const sample =
    game.messages.find((m) => m.channel === 'form' && !m.done) ??
    game.messages.find((m) => m.channel === 'form')
  return (
    <>
      <h3>
        {t('Input channels', 'Kanały wejściowe')}{' '}
        <small>
          {channels.filter((c) => game.channels[c]).length} / {channels.length}
        </small>
      </h3>
      <div className="opx-sheet">
        {channels.map((channel) => {
          const Icon = sourceIcon[channel]
          const enabled = game.channels[channel]
          const waiting = game.messages.filter((m) => !m.done && m.channel === channel).length
          return (
            <button
              className="opx-source"
              data-action={'channel-' + channel}
              key={channel}
              aria-pressed={enabled}
              onClick={() => send({ type: 'channel', channel, on: !enabled })}
            >
              <Icon />
              <span>
                {sourceName(channel, ctx)}
                <small>
                  {t('Open', 'Otwarte')} · {waiting}
                </small>
              </span>
              <b>{enabled ? t('Connected', 'Połączono') : t('Connect', 'Połącz')}</b>
              <i />
            </button>
          )
        })}
      </div>
      <Diagnostic ctx={ctx} />
      <h3>{t('Map form fields', 'Mapowanie formularza')}</h3>
      <p>
        {t(
          'Choose the field that contains the sender’s email address. Only valid addresses enter the CRM.',
          'Wybierz pole zawierające adres e-mail nadawcy. CRM przyjmie tylko poprawny adres.',
        )}
      </p>
      {sample && (
        <div className="opx-sheet opx-raw">
          <small>
            {t('Incoming form', 'Dane formularza')} · #{sample.id}
          </small>
          {Object.entries(sample.payload).map(([field, value]) => (
            <div key={field} data-active={field === game.mapping}>
              <code>{field}</code>
              <span>{value}</span>
            </div>
          ))}
        </div>
      )}
      <label className="opx-field">
        {pl ? 'Źródło dla CRM.email' : 'Source for CRM.email'}
        <select
          data-action="mapping"
          value={game.mapping}
          onChange={(e) => send({ type: 'mapping', field: e.target.value as Mapping })}
        >
          {['email', 'contact', 'name'].map((k) => (
            <option key={k} value={k}>
              form.{k}
            </option>
          ))}
        </select>
      </label>
    </>
  )
}

function Workflow(ctx: Context) {
  const { game, t, send } = ctx
  const connected = (m: Module) => game.links.find(([from]) => m === from)?.[1]
  return (
    <>
      <h3>
        {t('Connect modules', 'Połącz moduły')}{' '}
        <small>
          {game.links.length} / {modules.length - 1}
        </small>
      </h3>
      <p>
        {t(
          'Each output feeds one input. Select a destination to route data immediately. Choose the empty port to disconnect.',
          'Każde wyjście prowadzi do jednego wejścia. Wybierz cel, by od razu przekazać dane. Puste gniazdo rozłącza moduły.',
        )}
      </p>
      <div className="opx-rack">
        {modules.map((m, i) => {
          const target = connected(m)
          const Icon = portIcon[m]
          return (
            <div
              className="opx-port"
              key={m}
              data-state={!target ? 'empty' : target === modules[i + 1] ? 'ok' : 'warn'}
            >
              <small>0{i + 1}</small>
              <Icon />
              <b>{portName(m, ctx)}</b>
              {i < modules.length - 1 ? (
                <>
                  <ArrowRight />
                  <select
                    data-action={'link-' + m}
                    aria-label={t('Output of ', 'Wyjście z modułu ') + portName(m, ctx)}
                    value={target ?? ''}
                    onChange={(e) =>
                      send(
                        e.target.value
                          ? { type: 'link', from: m, to: e.target.value as Module }
                          : { type: 'unlink', from: m },
                      )
                    }
                  >
                    <option value="">{t('Empty port', 'Puste gniazdo')}</option>
                    {modules
                      .filter((to) => to !== m)
                      .map((to) => (
                        <option key={to} value={to}>
                          {portName(to, ctx)}
                        </option>
                      ))}
                  </select>
                </>
              ) : (
                <small>{t('END', 'KONIEC')}</small>
              )}
            </div>
          )
        })}
      </div>
      <Diagnostic ctx={ctx} />
      <h3>
        {t('AI confidence threshold', 'Próg pewności AI')} <output>{game.threshold}%</output>
      </h3>
      <p>
        {t(
          'A local keyword model scores new messages. Below this threshold you decide in the inbox. Existing categories stay unchanged.',
          'Lokalny symulator ocenia słowa kluczowe w nowych zgłoszeniach. Poniżej progu decydujesz w skrzynce. Przypisane kategorie pozostają bez zmian.',
        )}
      </p>
      <label className="opx-gauge">
        <span>50%</span>
        <input
          data-action="threshold"
          type="range"
          min={50}
          max={100}
          value={game.threshold}
          aria-label={t('AI confidence threshold', 'Próg pewności AI')}
          onChange={(e) => send({ type: 'threshold', value: e.target.valueAsNumber })}
        />
        <span>100%</span>
      </label>
      {game.messages
        .filter((m) => !m.done && m.email)
        .map((m) => (
          <div key={m.id} className="opx-score">
            <span>#{m.id}</span>
            <b>
              {m.manual && m.intent
                ? intentName(m.intent, ctx)
                : intentName(m.prediction, ctx) + ' · ' + m.confidence + '%'}
            </b>
            <small>
              {m.manual
                ? t('Manual', 'Ręcznie')
                : m.intent
                  ? 'Auto'
                  : m.stage === 'ai'
                    ? t('Review', 'Sprawdź')
                    : t('Queued', 'Czeka')}
            </small>
          </div>
        ))}
    </>
  )
}

function status(m: Message, ctx: Context) {
  const { t } = ctx
  if (m.done) return t('Closed', 'Zamknięte')
  if (m.fault) return portName(m.stage, ctx)
  if (m.quote) return t('Quote', 'Oferta')
  if (m.task && !m.contacted) return t('Contact', 'Kontakt')
  return portName(m.stage, ctx)
}

function Contact({ ctx, m }: { ctx: Context; m: Message }) {
  const { send, t, game } = ctx
  const owner = game.team.find((s) => s.id === m.owner)
  return (
    <>
      <div className="opx-task">
        <PhoneCall />
        <div>
          <b>
            {m.intent === 'support'
              ? t('Resolve the request', 'Rozwiąż zgłoszenie')
              : t('Confirm requirements', 'Potwierdź wymagania')}
          </b>
          <p>
            {owner?.name} · {m.name}
          </p>
        </div>
      </div>
      <button
        className="opx-main"
        data-action={'contact-' + m.id}
        onClick={() => send({ type: 'contact', id: m.id })}
      >
        <Check />
        {t('Mark as contacted', 'Potwierdź kontakt')}
      </button>
    </>
  )
}

function Mailbox(ctx: Context) {
  const { game, lang, pl, t, send, open } = ctx
  const [picked, set] = useState<number | undefined>(ctx.initialId)
  const m =
    game.messages.find((row) => row.id === picked) ??
    game.messages.find((row) => !row.done && row.fault?.panel === 'inbox') ??
    game.messages.find((row) => !row.done) ??
    game.messages[0]
  if (!m) return <p>{t('No incoming messages.', 'Brak wiadomości.')}</p>
  const id = m.id
  const owner = game.team.find((s) => s.id === m.owner)
  return (
    <>
      <h3>
        {t('Requests', 'Zgłoszenia')}{' '}
        <small>
          {game.messages.filter((row) => !row.done).length} {t('open', 'otwarte')}
        </small>
      </h3>
      <div className="opx-sheet">
        {game.messages.map((row) => {
          const Icon = sourceIcon[row.channel]
          return (
            <button
              key={row.id}
              className="opx-mail"
              data-action={'message-' + row.id}
              aria-pressed={row.id === id}
              onClick={() => set(row.id)}
            >
              <Icon />
              <span>
                {row.name}
                <small>
                  #{row.id} · {sourceName(row.channel, ctx)} · {row.time}
                </small>
              </span>
              <b data-tone={row.fault ? 'warn' : row.done ? 'ok' : ''}>
                {row.fault ? <CircleAlert /> : row.done ? <Check /> : null}
                {status(row, ctx)}
              </b>
            </button>
          )
        })}
      </div>
      <article key={id} className="opx-letter">
        <b>{m.name}</b>
        {m.email && <small>{m.email}</small>}
        <p>{m.body[lang]}</p>
        {m.budget != null && (
          <small>
            {t('Budget', 'Budżet')} · {money(m.budget, pl)}
          </small>
        )}
        {m.lead && (
          <div className="opx-owner">
            <Database /> CRM #{id} <span>{owner?.name ?? t('Unassigned', 'Bez opiekuna')}</span>
          </div>
        )}
      </article>
      <Diagnostic ctx={ctx} message={m} />
      {!m.done && m.task && !m.contacted && <Contact ctx={ctx} m={m} />}
      {m.quote && !m.fault && (
        <button className="opx-main" onClick={() => open('offers')}>
          <FileText />
          {t('View quotes', 'Zobacz oferty')}
          <ChevronRight />
        </button>
      )}
      {m.email && !m.contacted && !m.done && (
        <>
          <h3>
            {t('Classify request', 'Klasyfikacja zgłoszenia')}{' '}
            <small>{m.manual ? t('Manual', 'Ręcznie') : 'AI'}</small>
          </h3>
          <p>
            {t('AI suggestion', 'Sugestia AI')} · {intentName(m.prediction, ctx)} ({m.confidence}%)
          </p>
          <label className="opx-field">
            {t('Manual decision', 'Decyzja ręczna')}
            <select
              data-action="classify"
              value={m.manual ? m.intent : ''}
              onChange={(e) => send({ type: 'classify', id, intent: e.target.value as Intent })}
            >
              <option value="" disabled>
                {t('Choose a category', 'Wybierz kategorię')}
              </option>
              {intents.map((i) => (
                <option key={i} value={i}>
                  {intentName(i, ctx)}
                </option>
              ))}
            </select>
          </label>
        </>
      )}
      {m.fault && (
        <button onClick={() => send({ type: 'retry', id })}>
          <RotateCw />
          {t('Retry request', 'Ponów przetwarzanie')}
        </button>
      )}
    </>
  )
}

function Team(ctx: Context) {
  const { t, game, send, open } = ctx
  const queue = game.messages.filter((m) => !m.done && (m.stage === 'assign' || m.task || m.owner))
  return (
    <>
      <h3>{t('Lead routing', 'Przydział leadów')}</h3>
      <label className="opx-field">
        {t('Rule for unassigned leads', 'Reguła dla wolnych leadów')}
        <select
          data-action="rule"
          value={game.rule}
          onChange={(e) => send({ type: 'rule', rule: e.target.value as Rule })}
        >
          <option value="least">{t('Lowest workload', 'Najmniejsze obciążenie')}</option>
          <option value="skill">{t('Match by specialty', 'Według specjalizacji')}</option>
          <option value="fixed">{t('One account manager', 'Stały opiekun')}</option>
        </select>
      </label>
      {game.rule === 'fixed' && (
        <label className="opx-field">
          {t('Account manager', 'Opiekun')}
          <select
            data-action="fixed"
            value={game.fixed}
            onChange={(e) => send({ type: 'rule', rule: 'fixed', fixed: e.target.value })}
          >
            {game.team.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} · {s.available ? load(game, s.id) + '/' + s.capacity : t('Offline', 'Poza pracą')}
              </option>
            ))}
          </select>
        </label>
      )}
      <Diagnostic ctx={ctx} />
      <h3>{t('Active cases per person', 'Sprawy na osobę')}</h3>
      <p>
        {t(
          'Changing the rule keeps current owners. Taking someone off duty or reducing their limit can move their open cases.',
          'Zmiana reguły zachowuje obecnych opiekunów. Wyłączenie dyżuru lub zmniejszenie limitu może przenieść otwarte sprawy.',
        )}
      </p>
      <div className="opx-sheet">
        {game.team.map((s) => {
          const used = load(game, s.id)
          return (
            <section className="opx-person" key={s.id}>
              <div className="opx-row">
                <span>
                  <b>{s.name}</b>
                  <small>{intentName(s.skill, ctx)}</small>
                </span>
                <button
                  data-action={'staff-' + s.id}
                  role="switch"
                  aria-checked={s.available}
                  aria-label={s.name + ' · ' + t('On duty', 'Dyżur')}
                  onClick={() => send({ type: 'staff', id: s.id, available: !s.available })}
                >
                  {s.available ? t('On duty', 'Na dyżurze') : t('Off duty', 'Poza pracą')} <i />
                </button>
              </div>
              <div className="opx-row">
                <div className="opx-meter" data-busy={used >= s.capacity}>
                  {Array.from({ length: s.capacity }, (_, i) => (
                    <i key={i} data-fill={i < used} />
                  ))}
                </div>
                <div className="opx-stepper">
                  <button
                    data-action={'decrease-' + s.id}
                    aria-label={s.name + ' · ' + t('Lower limit', 'Zmniejsz limit')}
                    disabled={s.capacity <= 1}
                    onClick={() => send({ type: 'staff', id: s.id, capacity: s.capacity - 1 })}
                  >
                    <Minus />
                  </button>
                  <output>
                    {used} / {s.capacity}
                  </output>
                  <button
                    data-action={'increase-' + s.id}
                    aria-label={s.name + ' · ' + t('Raise limit', 'Zwiększ limit')}
                    disabled={s.capacity >= 5}
                    onClick={() => send({ type: 'staff', id: s.id, capacity: s.capacity + 1 })}
                  >
                    <Plus />
                  </button>
                </div>
              </div>
            </section>
          )
        })}
      </div>
      <h3>
        {t('Open tasks', 'Otwarte zadania')} <small>{queue.length}</small>
      </h3>
      {!queue.length && (
        <p>
          {t(
            'Requests appear here once they reach routing.',
            'Sprawy pojawią się tu po przejściu do przydziału.',
          )}
        </p>
      )}
      {queue.map((m) => (
        <section key={m.id} className="opx-card">
          <b>
            #{m.id} · {m.name}
          </b>
          <label className="opx-field">
            {t('Assigned to', 'Opiekun')}
            {m.intent && ' · ' + intentName(m.intent, ctx)}
            <select
              data-action={'assign-' + m.id}
              value={m.owner ?? ''}
              onChange={(e) => send({ type: 'assign', id: m.id, staff: e.target.value })}
            >
              <option value="" disabled>
                {t('Choose owner', 'Wybierz osobę')}
              </option>
              {game.team.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} · {s.available ? load(game, s.id) + '/' + s.capacity : t('Off duty', 'Poza pracą')}
                </option>
              ))}
            </select>
          </label>
          {m.task && !m.contacted && <Contact ctx={ctx} m={m} />}
          {m.quote && (
            <button onClick={() => open('offers')}>
              <FileText />
              {t('View quotes', 'Zobacz oferty')}
              <ChevronRight />
            </button>
          )}
        </section>
      ))}
    </>
  )
}

function Document({ ctx, m, lines }: { ctx: Context; m: Message; lines: Line[] }) {
  const { t, game, pl } = ctx
  const assigned = game.team.find((s) => s.id === m.owner)
  return createPortal(
    <article className="opx-print">
      <div>
        <b>B-CRM / {t('Sales quote', 'Oferta handlowa')}</b> <span>BW-{m.id} · DEMO</span>
      </div>
      <h1>
        {t('Quote for', 'Oferta ·')} {m.name}
      </h1>
      <p>{m.email}</p>
      <p>
        {t('Prepared by', 'Opiekun')} · {assigned?.name}
      </p>
      <table>
        <thead>
          <tr>
            <th>{t('Service', 'Usługa')}</th>
            <th>{t('Qty', 'Liczba')}</th>
            <th>{t('Unit price', 'Cena jednostkowa')}</th>
            <th>{t('Amount', 'Wartość')}</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={i}>
              <td>{l.name}</td>
              <td>{l.qty}</td>
              <td>{money(l.price, pl)}</td>
              <td>{money(l.qty * l.price, pl)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th colSpan={3}>{t('Total', 'Razem')}</th>
            <th>{money(total(lines), pl)}</th>
          </tr>
        </tfoot>
      </table>
      <p>
        {t(
          'Simulation only. This document contains fictional data and is not a binding offer.',
          'Symulacja. Dokument zawiera fikcyjne dane i nie stanowi wiążącej oferty.',
        )}
      </p>
    </article>,
    document.body,
  )
}

function Editor({ ctx, m }: { ctx: Context; m: Message }) {
  const { t, send, pl } = ctx
  const quote = m.quote!
  const [draft, setDraft] = useState<Line[]>()
  const lines = draft ?? quote.lines
  const dirty = JSON.stringify(lines) !== JSON.stringify(quote.lines)
  const valid =
    lines.length > 0 &&
    lines.length <= 12 &&
    lines.every(
      (l) =>
        l.name.trim() &&
        l.name.length <= 80 &&
        Number.isInteger(l.price) &&
        l.price > 0 &&
        l.price <= 1e6 &&
        Number.isInteger(l.qty) &&
        l.qty > 0 &&
        l.qty <= 1000,
    )
  const update = (index: number, patch: Partial<Line>) =>
    setDraft(lines.map((line, i) => (i === index ? { ...line, ...patch } : line)))
  const price = total(lines)
  const excess = price - (m.budget ?? Infinity)
  return (
    <>
      {quote.approved && (
        <div className="opx-done">
          <FileCheck2 />
          {t('Approved locally', 'Zatwierdzono lokalnie')} · BW-{m.id}
        </div>
      )}
      <div className="opx-quote">
        <div>
          <small>{t('Total', 'Razem')}</small>
          <b>{valid ? money(price, pl) : '—'}</b>
        </div>
        {m.budget != null && (
          <div>
            <small>{t('Budget', 'Budżet')}</small>
            <b>{money(m.budget, pl)}</b>
          </div>
        )}
      </div>
      {!valid ? (
        <p data-tone="warn">
          {t(
            'Use a name, 1–1,000 units and a unit price of 1–1,000,000 PLN. Whole numbers only.',
            'Podaj nazwę, 1–1000 sztuk i cenę 1–1 000 000 PLN. Tylko liczby całkowite.',
          )}
        </p>
      ) : (
        excess > 0 && (
          <p data-tone="warn">
            {t('Reduce the quote by at least', 'Obniż wycenę o co najmniej')} {money(excess, pl)}.
          </p>
        )
      )}
      {lines.map((l, i) =>
        quote.approved ? (
          <div className="opx-item" key={i}>
            <b>{l.name}</b>
            <span>
              {l.qty} × {money(l.price, pl)}
            </span>
          </div>
        ) : (
          <div className="opx-card" key={i}>
            <div className="opx-row">
              <label className="opx-field">
                {t('Service', 'Usługa')} {i + 1}
                <input value={l.name} maxLength={80} onChange={(e) => update(i, { name: e.target.value })} />
              </label>
              <button
                aria-label={t('Remove item ', 'Usuń pozycję ') + (i + 1)}
                disabled={lines.length === 1}
                onClick={() => setDraft(lines.filter((_, k) => i !== k))}
              >
                <X />
              </button>
            </div>
            <div className="opx-row">
              <label className="opx-field">
                {t('Units', 'Liczba')}
                <input
                  data-action="qty"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={1000}
                  value={l.qty || ''}
                  onChange={(e) => update(i, { qty: Number(e.target.value) })}
                />
              </label>
              <label className="opx-field">
                {t('Unit price', 'Cena za sztukę')} · PLN
                <input
                  data-action="price"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={1000000}
                  value={l.price || ''}
                  onChange={(e) => update(i, { price: Number(e.target.value) })}
                />
              </label>
            </div>
          </div>
        ),
      )}
      {!quote.approved && (
        <>
          <button
            disabled={lines.length >= 12}
            onClick={() => setDraft([...lines, { name: '', qty: 1, price: 0 }])}
          >
            <Plus />
            {t('Add item', 'Dodaj pozycję')}
          </button>
          {dirty && (
            <>
              <p>
                {t(
                  'Save the edited lines before leaving this quote.',
                  'Zapisz pozycje przed wyjściem z tej oferty.',
                )}
              </p>
              <div className="opx-row">
                <button onClick={() => setDraft(undefined)}>{t('Discard', 'Odrzuć')}</button>
                <button
                  className="opx-main"
                  data-action="save"
                  disabled={!valid}
                  onClick={() => {
                    send({
                      type: 'quote',
                      id: m.id,
                      lines: lines.map((l) => ({ ...l, name: l.name.trim() })),
                    })
                    setDraft(undefined)
                  }}
                >
                  <Save />
                  {t('Save quote', 'Zapisz ofertę')}
                </button>
              </div>
            </>
          )}
        </>
      )}
      {valid && (
        <div className="opx-letter">
          <small>
            {t('Email preview', 'Podgląd e-maila')} · BW-{m.id}
          </small>
          <b>{m.email}</b>
          <p>
            {t(
              'Hello, thank you for your inquiry. We’ve prepared a breakdown of the work and pricing below.',
              'Dzień dobry, dziękujemy za zapytanie. Poniżej przedstawiamy zakres prac i wycenę.',
            )}
          </p>
          {lines.map((l, i) => (
            <p key={i}>
              {l.qty} × {l.name} — {money(l.price * l.qty, pl)}
            </p>
          ))}
          <p>
            {t('The total is', 'Łączna wartość to')} {money(price, pl)}.{' '}
            {t('Please let us know if this works for you.', 'Czy możemy przyjąć taki zakres?')}
          </p>
        </div>
      )}
      {!quote.approved ? (
        <button
          className="opx-main"
          data-action="approve"
          disabled={!valid || dirty}
          onClick={() => send({ type: 'approve', id: m.id })}
        >
          <FileCheck2 />
          {t('Approve quote', 'Zatwierdź ofertę')}
        </button>
      ) : (
        <>
          <Document ctx={ctx} m={m} lines={quote.lines} />
          <button className="opx-main" data-action="print" onClick={() => window.print()}>
            <Printer />
            {t('Print or save PDF', 'Drukuj lub zapisz PDF')}
          </button>
        </>
      )}
      <p>{t('Demo only. No email will be sent.', 'Tryb demo. Wiadomość nie zostanie wysłana.')}</p>
    </>
  )
}

function Quotes(ctx: Context) {
  const { game, t, open } = ctx
  const quotes = game.messages.filter((m) => m.quote)
  const [picked, set] = useState<number>()
  const m = quotes.find((m) => m.id === picked) ?? quotes.find((m) => !m.done) ?? quotes[0]
  if (!m)
    return (
      <>
        <p>
          {t(
            'No quotes yet. Connect the task output to quotes and confirm a sales call. Support requests close without a quote.',
            'Nie ma jeszcze ofert. Połącz wyjście zadania z ofertą i potwierdź kontakt handlowy. Zgłoszenia wsparcia zamykają się bez wyceny.',
          )}
        </p>
        <button onClick={() => open('team')}>
          <ListChecks />
          {t('Open tasks', 'Otwórz zadania')}
        </button>
      </>
    )
  return (
    <>
      <label className="opx-field">
        {t('Quote', 'Oferta')}
        <select data-action="quote" value={m.id} onChange={(e) => set(Number(e.target.value))}>
          {quotes.map((q) => (
            <option key={q.id} value={q.id}>
              BW-{q.id} · {q.name} · {q.done ? t('Approved', 'Zatwierdzono') : t('Draft', 'Szkic')}
            </option>
          ))}
        </select>
      </label>
      {m.fault && m.fault.panel !== 'offers' ? (
        <Diagnostic ctx={ctx} message={m} />
      ) : (
        <Editor key={m.id} ctx={ctx} m={m} />
      )}
    </>
  )
}

export default function Controls(props: Props) {
  const { pl, panel, game } = props
  const ctx: Context = { ...props, lang: pl ? 'pl' : 'en', t: (en, polish) => (pl ? polish : en) }
  const View = {
    inbox: Mailbox,
    integrations: Integrations,
    flow: Workflow,
    team: Team,
    offers: Quotes,
    logs: null,
  }[panel]
  const last = game.events[0]
  if (!View) return null
  return (
    <div key={game.scenario + '-' + panel} className="opx">
      {last?.level === 'error' && !last.text.en.startsWith('#') && last.panel === panel && (
        <div className="opx-fault" role="alert">
          <strong>
            <CircleAlert />
            {last.text[ctx.lang]}
          </strong>
          <p>{last.detail[ctx.lang]}</p>
        </div>
      )}
      <View {...ctx} />
    </div>
  )
}
