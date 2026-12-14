import { useState } from 'react'
import { Check, ChevronDown, CircleAlert, Minus, Plus } from 'lucide-react'
import { logs, quoteDraft, total, type Game, type Line, type Message } from './engine'

function LocalTrace({ game, message, pl }: { game: Game; message: Message; pl: boolean }) {
  const t = (polish: string, english: string) => (pl ? polish : english)
  const prefix = '#' + message.id + ' ' + message.name + ' · '
  const entries = logs(game, pl)
    .filter((entry) => entry.messageId === message.id || (entry.messageId == null && entry.text.startsWith(prefix)))
    .reverse()
  const support = (message.intent ?? message.prediction) === 'support'
  const phases = [
    { label: t('Odbiór', 'Ingestion'), complete: !!message.email },
    { label: t('Klasyfikacja', 'Classification'), complete: !!message.intent },
    { label: 'CRM', complete: message.lead },
    { label: t('Przydział', 'Assignment'), complete: !!message.owner },
    { label: t('Kontakt', 'Contact'), complete: message.contacted },
    { label: support ? t('Zamknięcie', 'Resolution') : t('Akceptacja', 'Approval'), complete: message.done },
  ]
  const next = phases.findIndex((phase) => !phase.complete)
  const current = message.stage === 'offer' ? phases.length - 1 : next
  const fault = message.fault
  return (
    <>
      <ol className="op-trace-phases" aria-label={t('Etapy automatyzacji', 'Automation stages')}>
        {phases.map(({ label, complete }, index) => {
          const state = complete ? 'done' : index === current ? (fault ? 'blocked' : 'current') : 'waiting'
          const description = {done: t('gotowe', 'complete'), blocked: t('blokada', 'blocked'), current: t('w toku', 'in progress'), waiting: t('oczekuje', 'waiting')}[state]
          return (
            <li key={label} data-state={state} aria-current={index === current ? 'step' : undefined}>
              <span aria-hidden="true">{complete ? <Check /> : index + 1}</span>
              <span>{label}<small className="op-trace-sr"> · {description}</small></span>
            </li>
          )
        })}
      </ol>
      {fault && (
        <aside className="op-trace-fault">
          <CircleAlert aria-hidden="true" size={18} />
          <div>
            <strong>{pl ? fault.reason.pl : fault.reason.en}</strong>
            <p>{pl ? fault.fix.pl : fault.fix.en}</p>
          </div>
        </aside>
      )}
      <ol className="op-trace-entries" aria-label={t('Zdarzenia zgłoszenia', 'Enquiry events')}>
        {entries.map((entry) => (
          <li key={entry.id} data-level={entry.level}>
            <details>
              <summary>
                <time>{entry.time}</time>
                <strong>{entry.text.startsWith(prefix) ? entry.text.slice(prefix.length) : entry.text}</strong>
                <ChevronDown size={16} aria-hidden="true" />
              </summary>
              <p>{entry.detail}</p>
            </details>
          </li>
        ))}
      </ol>
    </>
  )
}

function QuoteComparison({ message, pl }: { message: Message; pl: boolean }) {
  const t = (polish: string, english: string) => (pl ? polish : english)
  const intent = message.intent ?? message.prediction
  const original = message.quote?.lines ?? (intent === 'support' ? [] : quoteDraft(intent))
  const [lines, setLines] = useState<Line[]>(() => original.map((line) => ({ ...line })))
  const money = new Intl.NumberFormat(pl ? 'pl-PL' : 'en-GB', { style: 'currency', currency: 'PLN', maximumFractionDigits: 0 })
  const budget = message.budget
  const difference = budget == null ? null : budget - total(lines)
  function change(index: number, step: number) {
    setLines((previous) => previous.map((line, i) => i === index ? { ...line, qty: Math.min(1000, Math.max(0, line.qty + step)) } : line))
  }
  if (!lines.length) return <p>{t('To zgłoszenie prowadzi do obsługi klienta bez etapu wyceny.', 'This enquiry goes to customer support without a quote.')}</p>
  return (
    <>
      <p className="op-trace-context">
        {message.quote
          ? t('Punktem wyjścia jest oferta z misji.', 'Starts from the quote in the mission.')
          : t('Wstępny wariant na podstawie kategorii zgłoszenia.', 'Starts from a provisional quote for the enquiry category.')}
        {' '}{t('Zmiana ilości działa tylko w tym porównaniu.', 'Quantity changes apply only to this comparison.')}
      </p>
      <dl className="op-trace-totals" aria-live="polite">
        <div><dt>{t('Wariant bazowy', 'Base quote')}</dt><dd>{money.format(total(original))}</dd></div>
        <div><dt>{t('Twój wariant', 'Your variant')}</dt><dd>{money.format(total(lines))}</dd></div>
      </dl>
      {budget !== undefined && difference !== null && (
        <div className="op-trace-budget" data-over={difference < 0} role="status">
          <span>{t('Budżet klienta', 'Customer budget')} · {money.format(budget)}</span>
          <strong>{difference === 0 ? t('Pełny budżet', 'Exact budget') :
            (difference < 0 ? t('Ponad budżet o ', 'Over budget by ') : t('W budżecie · rezerwa ', 'Within budget · remaining ')) + money.format(Math.abs(difference))}</strong>
        </div>
      )}
      <ul className="op-trace-lines">
        {lines.map(({ name, qty, price }, index) => (
          <li key={index}>
            <div><strong>{name}</strong><small>{money.format(price)} / {t('szt.', 'unit')}</small></div>
            <div className="op-trace-quantity">
              <button onClick={() => change(index, -1)} disabled={qty <= 0} aria-label={t('Zmniejsz ilość · ', 'Decrease quantity · ') + name}><Minus size={16} /></button>
              <output aria-label={t('Ilość · ', 'Quantity · ') + name}>{qty}</output>
              <button onClick={() => change(index, 1)} disabled={qty >= 1000} aria-label={t('Zwiększ ilość · ', 'Increase quantity · ') + name}><Plus size={16} /></button>
            </div>
          </li>
        ))}
      </ul>
      <button className="op-trace-restore" onClick={() => setLines(original)}
        disabled={lines.every((line, i) => line.qty === original[i].qty)}>
        {t('Przywróć wariant bazowy', 'Restore the base quote')}
      </button>
    </>
  )
}

export default function LeadTrace({ game, pl }: { game: Game; pl: boolean }) {
  const [selected, select] = useState(game.messages[0]?.id)
  const [view, setView] = useState<'events' | 'quote'>('events')
  const message = game.messages.find((item) => item.id === selected)
  const t = (polish: string, english: string) => (pl ? polish : english)
  if (!message) return <p>{t('Brak zgłoszeń w tym scenariuszu.', 'There are no enquiries in this scenario.')}</p>
  return (
    <div className="op-trace">
      <label>
        {t('Zgłoszenie', 'Enquiry')}
        <select value={selected} onChange={(event) => select(Number(event.target.value))}>
          {game.messages.map((item) => <option key={item.id} value={item.id}>#{item.id} · {item.name}</option>)}
        </select>
      </label>
      <div className="op-trace-switch" role="group" aria-label={t('Widok', 'View')}>
        <button aria-pressed={view === 'events'} onClick={() => setView('events')}>{t('Przepływ', 'Workflow')}</button>
        <button aria-pressed={view === 'quote'} onClick={() => setView('quote')}>{t('Porównaj wycenę', 'Compare quote')}</button>
      </div>
      <div className="op-trace-view" hidden={view !== 'events'}>
        <LocalTrace game={game} message={message} pl={pl} />
      </div>
      <div className="op-trace-view" hidden={view !== 'quote'}>
        <QuoteComparison key={message.id} message={message} pl={pl} />
      </div>
      <div className="op-trace-caption">{t('Symulacja lokalna · dane z bieżącej misji', 'Local simulation · data from the current mission')}</div>
    </div>
  )
}
