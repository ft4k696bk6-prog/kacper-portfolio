import { useEffect, useState, type ReactNode } from 'react'
import {
  Ban,
  CalendarClock,
  PhoneMissed,
  Layers3,
  FileJson,
  MessageSquare,
  UserRound,
  SlidersHorizontal,
  BadgeCheck,
  RefreshCcw,
  FileText,
  Search,
  Inbox,
  ChevronLeft,
} from 'lucide-react'
import { read, write } from '../data'
import type { Context } from './shared'
import {
  leads,
  staff,
  alternatives,
  completed,
  ready,
  denied,
  newCrm,
  setRule,
  markStop,
  newPlan,
  validPlan,
  preview,
  savePlan,
  errors,
  createDebug,
  repair,
  type Crm,
  type Plan,
  type Debug,
  type Repair,
  type Stop,
} from './sideEngine'
import './side.css'

export type SideProps = Context
type State = { crm: Crm; lab: Debug }
const key = 'star.side.v1'
const label = (en: boolean) => (a: string, b: string) => (en ? b : a)
const topics = (en: boolean) =>
  en
    ? ['Form', 'API request', 'Validation', 'Backend', 'Database', 'Assignment', 'Notification']
    : ['Formularz', 'Żądanie API', 'Walidacja', 'Backend', 'Baza', 'Przypisanie', 'Powiadomienie']
const leadStatus = (en: boolean, id: number) =>
  en ? ['Missed call', 'Offer', 'Call back', 'New', 'Call back', 'Offer'][id] : leads[id].status
const finance = (n: number, en: boolean) =>
  n.toLocaleString(en ? 'en-US' : 'pl-PL') + ' ' + (en ? 'PLN' : 'zł')
const names = (en: boolean): Record<Repair, string> =>
  en
    ? {
        restore: 'Restore budget',
        phone: 'Normalise phone number',
        map: 'Map the model field',
        reconnect: 'Reconnect the service',
        reuse: 'Match the existing record',
      }
    : {
        restore: 'Przywróć budżet',
        phone: 'Popraw format telefonu',
        map: 'Zmapuj pole modelu',
        reconnect: 'Przywróć połączenie',
        reuse: 'Połącz z istniejącym rekordem',
      }
const choices = (en: boolean): Record<Stop, string> =>
  en
    ? { never: 'Never', deal: 'Only after a deal', consent: 'On withdrawal of consent' }
    : { never: 'Nigdy', deal: 'Tylko po zawarciu umowy', consent: 'Po wycofaniu zgody' }

function DraftEditor({
  c,
  en,
  save,
  cancel,
}: {
  c: Crm
  en: boolean
  save: (p: Plan) => void
  cancel: () => void
}) {
  const t = label(en)
  const person = leads[c.selected]
  const [p, edit] = useState(c.plans[c.selected] || newPlan(c, en))
  const [review, check] = useState(!!c.plans[c.selected])
  const change = (patch: Partial<Plan>) => edit({ ...p, ...patch })
  const valid = validPlan(c, p)
  return (
    <form
      className="scs-form"
      onSubmit={(e) => {
        e.preventDefault()
        if (!valid) return
        if (review) {
          if (p.draft.trim()) save(p)
          return
        }
        change({ draft: preview(c, p, en) })
        check(true)
      }}
    >
      <div>
        <small>
          {person.name} · {person.model} · {finance(person.budget, en)}
        </small>
        <p>{person.reason[Number(en)]}</p>
      </div>
      {review ? (
        <>
          <p>
            {p.owner} · {t('Za', 'In')} {p.days} {p.days === 1 ? t('dzień', 'day') : t('dni', 'days')} ·{' '}
            {p.reminder}
          </p>
          <label>
            {t('Szkic AI · lokalna symulacja', 'AI draft · local simulation')}
            <textarea
              required
              value={p.draft}
              rows={4}
              maxLength={420}
              onChange={(e) => change({ draft: e.target.value })}
            />
          </label>
          <p>
            {t(
              'Zapiszesz zadanie i szkic bez wysyłki do klienta.',
              'This saves a task and draft. Nobody is contacted.',
            )}
          </p>
          <div className="scs-pair">
            <button type="button" onClick={() => check(false)}>
              <ChevronLeft />
              {t('Zmień', 'Edit')}
            </button>
            <button type="submit" className="cd-primary" disabled={!valid || !p.draft.trim()}>
              {t('Zapisz w CRM', 'Save to CRM')}
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="scs-inputs">
            <label>
              {t('Opiekun', 'Owner')}
              <select value={p.owner} required onChange={(e) => change({ owner: e.target.value })}>
                <option value="">{t('Wybierz', 'Choose')}</option>
                {staff.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <label>
              {t('Za ile dni?', 'Days until due')}
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={30}
                value={p.days || ''}
                required
                onChange={(e) => change({ days: +e.target.value })}
              />
            </label>
          </div>
          <label>
            {t('Przypomnienie', 'Reminder')}
            <input
              type="text"
              maxLength={70}
              value={p.reminder}
              required
              onChange={(e) => change({ reminder: e.target.value })}
            />
          </label>
          <label>
            {t('Inny samochód · demo', 'Other vehicle · demo')}
            <select value={p.alternative} onChange={(e) => change({ alternative: +e.target.value })}>
              <option disabled={c.selected === 4} value="-1">
                {t('Bez zamiennika', 'No alternative')}
              </option>
              {alternatives.map((a, i) => (
                <option key={a.name} value={i} disabled={a.price > person.budget || a.name === person.model}>
                  {a.name} · {finance(a.price, en)}
                </option>
              ))}
            </select>
          </label>
          <button className="cd-primary" disabled={!valid} type="submit">
            {t('Ułóż szkic', 'Create draft')}
          </button>
          <button type="button" onClick={cancel}>
            <Ban />
            {t('Oznacz rezygnację', 'Mark as opted out')}
          </button>
        </>
      )}
    </form>
  )
}

function Trace({ d, en }: { d: Debug; en: boolean }) {
  const t = label(en)
  return (
    <div className="scs-form">
      <small>
        {t('Lokalny symulator', 'Local simulation')} · HTTP {d.status}
      </small>
      <div>
        {d.steps.map((v, i) => (
          <div key={i} className="scs-log" data-fail={v === d.code && !d.solved}>
            <span>{topics(en)[i]}</span>
            <code>{v}</code>
          </div>
        ))}
      </div>
      <strong>{t('Dane formularza', 'Form data')}</strong>
      <pre>{JSON.stringify(d.source, null, 2)}</pre>
      <strong>{t('Żądanie', 'Request')} · JSON</strong>
      <pre>{JSON.stringify(d.input, null, 2)}</pre>
      <strong>{t('Odpowiedź', 'Response')}</strong>
      <pre>
        {JSON.stringify({ status: d.status, code: d.code, model: d.mapped ? d.input.model : null }, null, 2)}
      </pre>
      <strong>
        {t('Baza demonstracyjna', 'Local database')} · {d.db.length}
      </strong>
      <pre>{JSON.stringify(d.db, null, 2)}</pre>
      <strong>{t('Dziennik prób', 'Retry log')}</strong>
      <pre>{d.history.join('\n')}</pre>
    </div>
  )
}
function Contacts({ c, en, select }: { c: Crm; en: boolean; select: (i: number) => void }) {
  const t = label(en)
  const icons = [PhoneMissed, FileText, MessageSquare, Layers3, Search, UserRound]
  return (
    <section className="scs-desk" aria-label="Demo CRM">
      <div className="scs-meta">
        <span>
          <Inbox />
          CRM · DEMO
        </span>
        <span>
          {t('Zadania', 'Tasks')} {Object.keys(c.plans).length}
        </span>
      </div>
      <div className="scs-grid">
        {leads.map((person, i) => {
          const stop = c.blocked.includes(i),
            plan = c.plans[i]
          const Icon = stop ? Ban : plan ? BadgeCheck : icons[i]
          return (
            <button
              key={i}
              data-paused={stop}
              data-planned={!!plan}
              aria-pressed={i === c.selected}
              onClick={() => select(i)}
            >
              <span className="scs-who">
                <Icon />
                {person.name}
              </span>
              <span className="scs-state">
                {stop
                  ? t('Brak zgody', 'Opted out')
                  : plan
                    ? plan.owner + ' · +' + plan.days + 'd'
                    : leadStatus(en, i)}
              </span>
              <span className="scs-car">{person.model}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export function useSide(
  p: SideProps,
  area: 'crm' | 'lab' | 'other',
): {
  title: string
  hint: string
  controls: ReactNode
  action: string
  run: () => void
  disabled?: boolean
  scene: ReactNode
  solved: boolean
  crmSolved: boolean
  labSolved: boolean
  blocked?: number
  active?: number
} {
  const { en, detail, close } = p
  const t = label(en)
  const [state, apply] = useState<State>(() => {
    const s = read<State | null>(key, null)
    return s?.crm?.blocked?.includes(5) && s?.lab?.steps?.length === 7
      ? s
      : { crm: newCrm(), lab: createDebug() }
  })
  const c = state.crm,
    d = state.lab
  const [fix, choose] = useState<Repair | null>(null)
  const crm = (next: Crm) => apply((old) => ({ ...old, crm: next }))
  const lab = (next: Debug) => {
    apply((old) => ({ ...old, lab: next }))
    choose(null)
  }
  useEffect(() => {
    write(key, state)
  }, [state])
  const info = {
    crmSolved: completed(c),
    labSolved: d.solved,
    solved: area === 'crm' ? completed(c) : d.solved,
  }
  if (area === 'crm') {
    const stopped = c.blocked.includes(c.selected)
    const eligible = leads.findIndex((_, i) => !c.blocked.includes(i))
    const pick = (i: number) => crm({ ...c, selected: i })
    const rules = () =>
      detail(
        t('Kiedy zatrzymać kontakt?', 'When should outreach stop?'),
        <div className="scs-form">
          <p>
            {t(
              'Sprawdź, czy kolejka pomija osoby, które zrezygnowały. Gra zawsze blokuje wysyłkę.',
              'Check whether the queue skips people who opted out. The game blocks all sending.',
            )}
          </p>
          {(Object.keys(choices(en)) as Stop[]).map((k) => (
            <button
              key={k}
              aria-pressed={k === c.stop}
              onClick={() => {
                const next = setRule(c, k)
                crm({ ...next, selected: ready(next) && stopped && eligible !== -1 ? eligible : c.selected })
                close()
              }}
            >
              {choices(en)[k]}
            </button>
          ))}
        </div>,
      )
    const guest = leads[c.selected]
    const stop = () =>
      detail(
        t('Wycofanie zgody', 'Withdrawal of consent'),
        <div className="scs-form">
          <p>
            {guest.name} ·{' '}
            {t(
              'Usuniesz zaplanowane przypomnienie i wykluczysz tę osobę z dalszego kontaktu.',
              'This removes the reminder and excludes this person from outreach.',
            )}
          </p>
          <button
            onClick={() => {
              crm(markStop(c))
              close()
            }}
          >
            <Ban />
            {t('Potwierdź rezygnację', 'Confirm opt-out')}
          </button>
        </div>,
      )
    const edit = () =>
      detail(
        t('Zadanie CRM', 'CRM task'),
        <DraftEditor
          c={c}
          en={en}
          cancel={stop}
          save={(plan) => {
            crm(savePlan(c, plan))
            close()
          }}
        />,
      )
    const queue = () =>
      detail(
        t('Kolejka kontaktów', 'Contact queue'),
        <div className="scs-form">
          <small>{t('Symulacja reguł i szkiców', 'Rule and draft simulation')}</small>
          <p>
            {t('Warunek zatrzymania', 'Stop rule')} · {choices(en)[c.stop]}
          </p>
          {leads.map((lead, i) => (
            <button
              key={i}
              onClick={() => {
                pick(i)
                close()
              }}
              className="scs-row"
            >
              <span>{lead.name}</span>
              {denied(c).includes(i)
                ? t('Błąd reguły', 'Rule error')
                : c.blocked.includes(i)
                  ? t('Zablokowany', 'Blocked')
                  : c.plans[i]
                    ? c.plans[i].owner + ' · +' + c.plans[i].days + 'd'
                    : leadStatus(en, i)}
            </button>
          ))}
          <p>
            {t(
              'Etapy CRM odpowiadają kodowi StarCars. Osoby, przypomnienia, reguła automatyczna i szkice są przykładowe.',
              'The stages match StarCars CRM code. People, reminders, rule automation and drafts are examples.',
            )}
          </p>
          <a className="cd-out" href="/b-crm/">
            {t('Przejdź do B-CRM', 'Explore B-CRM')}
          </a>
        </div>,
      )
    const plan = c.plans[c.selected]
    const meta = guest.name + ' · ' + guest.reason[Number(en)]
    const miss = denied(c)
      .map((i) => leads[i].name)
      .join(', ')
    const all = eligible === -1
    const task = all
      ? {
          title: t('Kolejka pusta', 'No eligible leads'),
          hint: t('Wszyscy zrezygnowali z kontaktu.', 'Everyone has opted out.'),
          action: t('Przywróć dane ćwiczenia', 'Reset exercise'),
          run: () => crm(newCrm()),
        }
      : !c.checked
        ? {
            title: t('Kto czeka na kontakt?', 'Who needs a follow-up?'),
            hint: t('Sprawdź automatyzację dla 6 leadów.', 'Test the rule on 6 leads.'),
            action: t('Sprawdź regułę', 'Check rule'),
            run: () => crm({ ...c, checked: true, selected: denied(c)[0] ?? c.selected }),
          }
        : !ready(c)
          ? {
              title: t('Kontakt bez zgody', 'Consent missing'),
              hint:
                miss + ' · ' + t('Reguła dopuszcza próbę kontaktu.', 'The rule allows a contact attempt.'),
              action: t('Napraw regułę', 'Fix rule'),
              run: rules,
            }
          : stopped
            ? {
                title: t('Kontakt zablokowany', 'Contact blocked'),
                hint: meta,
                action: t('Wybierz aktywny lead', 'Choose active lead'),
                run: () => pick(eligible),
              }
            : plan
              ? {
                  title: t('Zadanie zapisane', 'Reminder saved'),
                  hint:
                    guest.name +
                    ' · ' +
                    plan.owner +
                    ' · +' +
                    plan.days +
                    'd · ' +
                    t('Szkic bez wysyłki', 'Draft only'),
                  action: t('Wróć do kampanii', 'Return to campaign'),
                  run: () => p.go('play'),
                }
              : {
                  title: guest.name + ' · ' + guest.model,
                  hint: guest.reason[Number(en)] + ' · ' + finance(guest.budget, en),
                  action: t('Przygotuj kontakt', 'Prepare follow-up'),
                  run: edit,
                }
    return {
      ...info,
      ...task,
      scene: <Contacts c={c} en={en} select={pick} />,
      controls: (
        <div className="scs-form">
          <div className="cd-pair">
            <button onClick={rules}>
              <SlidersHorizontal />
              {t('Reguła', 'Rule')}
            </button>
            <button onClick={queue}>
              <CalendarClock />
              {t('Kolejka', 'Queue')}
            </button>
          </div>
          {ready(c) && !stopped && (
            <button onClick={plan ? edit : stop}>
              {plan ? <FileText /> : <Ban />}
              {plan ? t('Pokaż szkic', 'Show draft') : t('Oznacz rezygnację', 'Mark as opted out')}
            </button>
          )}
        </div>
      ),
    }
  }
  const inspect = () => detail(t('Przebieg zgłoszenia', 'Request trace'), <Trace d={d} en={en} />)
  const options = () =>
    detail(
      t('Wybierz poprawkę', 'Choose a fix'),
      <div className="scs-form">
        <code>
          HTTP {d.status} · {d.code}
        </code>
        {(Object.keys(names(en)) as Repair[]).map((k) => (
          <button
            key={k}
            aria-pressed={k === fix}
            onClick={() => {
              choose(k)
              close()
            }}
          >
            {names(en)[k]}
          </button>
        ))}
      </div>,
    )
  const cases = () =>
    detail(
      t('Zgłoszenia testowe', 'Demo submissions'),
      <div className="scs-form">
        <p>
          {t(
            'Wybór rozpoczyna nową próbę w osobnej bazie demonstracyjnej.',
            'Each case starts a fresh local database.',
          )}
        </p>
        {errors.map((e, i) => (
          <button
            key={e}
            onClick={() => {
              lab(createDebug(e))
              close()
            }}
          >
            {i + 1} · {createDebug(e).code}
          </button>
        ))}
      </div>,
    )
  const idx = d.steps.indexOf(d.code)
  const problem = topics(en)[idx]
  return {
    ...info,
    scene: null,
    active: d.solved ? 6 : d.blocked,
    blocked: d.solved ? undefined : d.blocked,
    title: d.solved ? t('Lead w CRM', 'Lead in CRM') : t('Brakuje leada', 'Missing lead'),
    hint: d.solved
      ? (d.code === 'REPLAY_CACHED'
          ? t('Powtórka bez duplikatu', 'No duplicate on replay')
          : t('Zapis i przypisanie', 'Saved and assigned')) +
        ' · ' +
        d.db.length +
        ' × ' +
        d.db[0].owner
      : (d.attempts ? t('Błąd pozostał · ', 'Still blocked · ') : '') + problem + ' · HTTP ' + d.status,
    action: d.solved
      ? t('Wróć do kampanii', 'Return to campaign')
      : fix
        ? t('Ponów zgłoszenie', 'Retry submission')
        : t('Wybierz poprawkę', 'Choose a fix'),
    run: d.solved ? () => p.go('play') : fix ? () => lab(repair(d, fix)) : options,
    controls: (
      <div className="scs-controls">
        <div className="cd-pair">
          <button
            className="scs-trace"
            onClick={inspect}
            aria-label={t('Logi, JSON i baza', 'Logs, JSON and database')}
          >
            <FileJson />
            {d.code}
          </button>
          <button aria-label={t('Inny błąd', 'New case')} title={t('Inny błąd', 'New case')} onClick={cases}>
            <Layers3 />
          </button>
        </div>
        {d.solved ? (
          <button onClick={() => lab(repair(d))}>
            <RefreshCcw />
            {t('Powtórz żądanie', 'Replay request')}
          </button>
        ) : fix ? (
          <button onClick={options}>
            <SlidersHorizontal />
            {names(en)[fix]}
          </button>
        ) : null}
      </div>
    ),
  }
}
