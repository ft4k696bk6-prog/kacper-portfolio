import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  ArrowLeft,
  BadgeCheck,
  BookOpenCheck,
  BrainCircuit,
  CalendarClock,
  ChartNoAxesCombined,
  Check,
  CircleUserRound,
  Clock3,
  Database,
  FilePenLine,
  GitBranch,
  History,
  Info,
  Link2,
  Mail,
  MessageSquare,
  Network,
  Pause,
  Pencil,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  ShieldCheck,
  SkipForward,
  Trash2,
  TriangleAlert,
  Undo2,
  Unplug,
  Webhook,
  X,
  Zap,
} from 'lucide-react'
import {
  auth,
  begin,
  retryFrom,
  check,
  configure,
  edit,
  freshFactory,
  insert,
  kinds,
  morePort,
  remove,
  step,
  type Execution,
  type FactoryState,
  type Module,
  type Kind,
  seeds,
} from './factory'
import { words } from './factoryText'
import './factory.css'

type Props = {
  en: boolean
  value: FactoryState
  onChange: (s: FactoryState) => void
  done: () => void
  close: () => void
}
const icons: Record<Kind, typeof Zap> = {
  trigger: Zap,
  webhook: Webhook,
  message: MessageSquare,
  classifier: BrainCircuit,
  agent: ShieldCheck,
  condition: GitBranch,
  router: Network,
  database: Database,
  crm: CircleUserRound,
  delay: Clock3,
  schedule: CalendarClock,
  api: Unplug,
  approval: BadgeCheck,
  email: Mail,
  social: FilePenLine,
  analytics: ChartNoAxesCombined,
  handler: TriangleAlert,
}
type Popup = 'edit' | 'history' | 'add' | 'reset' | 'run' | 'data' | 'help'
const money = (r: Execution) => r.cost + ' u · ' + (r.end - r.start) + ' s'
function useBoard() {
  const ref = useRef<HTMLDivElement>(null)
  const [size, resize] = useState([375, 340])
  useLayoutEffect(() => {
    const el = ref.current!
    const observer = new ResizeObserver(() => resize([el.clientWidth, el.clientHeight]))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return { ref, w: size[0], h: size[1] }
}
function Dialog({ close, title, children }: { close: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="of-dialog"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <article>
        <header>
          <h2>{title}</h2>
          <button aria-label="×" onClick={close}>
            <X />
          </button>
        </header>
        <div className="of-scroll">{children}</div>
      </article>
    </dialog>
  )
}

export default function Factory({ en, value: s, onChange, done, close }: Props) {
  const { labels, t, names, name, port, options } = words(en)
  const { nodes, run: r } = s
  const [auto, play] = useState(false),
    [popup, show] = useState<Popup>(),
    [wire, connect] = useState<'next' | 'other'>(),
    [selected, pin] = useState(3),
    [historyId, view] = useState(0),
    [past, remember] = useState<Module[]>()
  const { ref, w, h } = useBoard()
  const target = nodes.find((x) => x.id === selected) || nodes[0]
  const issue = check(nodes)
  const lesson =
    nodes.length === 8 &&
    nodes[2].kind === 'router' &&
    !nodes[2].next &&
    nodes[3].kind === 'crm' &&
    issue?.error === 'detached'
  const active = wire
    ? target?.id
    : r?.node || (lesson ? nodes[2].id : issue?.id || nodes.find((a) => a.kind === 'trigger')?.id)
  const allRuns = r ? [r, ...s.history] : s.history
  const inspection = allRuns.find((a) => a.id === historyId) || allRuns[0]
  const stage = wire ? 'wire' : r?.stage || 'edit'
  const dispatch = (next: FactoryState) => onChange(next)
  const patch = (next: FactoryState) => {
    if (s.nodes !== next.nodes) remember(s.nodes)
    play(false)
    show(undefined)
    connect(undefined)
    dispatch(next)
  }
  const editNode = (id: number) => {
    if (wire && target) {
      if (id !== target.id) patch(configure(s, target.id, { [wire]: id }))
      return
    }
    pin(id)
    play(false)
    show('edit')
  }
  const inspect = (id: number) => {
    view(id)
    play(false)
    show('run')
  }
  const open = (id: Popup) => {
    play(false)
    show(id)
  }
  const advance = (continuous: boolean) => {
    const next = r?.stage === 'running' ? step(s) : step(begin(s, en))
    play(continuous && next.run?.stage === 'running')
    dispatch(next)
  }
  // A single, cancellable dispatch per beat. Paused and hidden views never advance.
  const send = useRef(onChange)
  send.current = onChange
  useLayoutEffect(() => {
    if (!auto || !r || r.stage !== 'running' || popup || wire) return
    const timer = setInterval(
      () => {
        if (!document.hidden) {
          const next = step(s)
          if (next.run?.stage !== 'running') play(false)
          send.current(next)
          clearInterval(timer)
        }
      },
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 85 : 425,
    )
    return () => clearInterval(timer)
  }, [auto, s, r, popup, wire])
  const cols = w >= 710 ? 4 : 3
  const width = Math.max(w, Math.min(cols, nodes.length) * 98)
  const rows = Math.max(1, Math.ceil(nodes.length / cols)),
    height = Math.max(h, rows * 94 + 10)
  const rowH = (height - 10) / rows
  const cellW = (width - 12) / cols
  const position = (i: number) => {
    const row = Math.floor(i / cols)
    const col = row % 2 ? cols - 1 - (i % cols) : i % cols
    return {
      x: Math.round((col + 0.5) * cellW + 6 + (row % 2 ? -1 : 1) * Math.min(16, cellW * 0.056)),
      y: Math.round((row + 0.5) * rowH - 4),
    }
  }
  const scale = Math.max(0.78, Math.min(1.42, cellW / 132, rowH / 125))
  const marker = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!popup && !wire && marker.current && ref.current) {
      const el = ref.current
      const node = marker.current
      if (node.offsetTop < el.scrollTop + 40 || node.offsetTop > el.scrollTop + el.clientHeight - 58)
        el.scrollTo({ top: node.offsetTop - el.clientHeight / 2, behavior: 'instant' })
    }
  }, [active, popup, wire])
  const nodeName = (n: Module) => String(n.id).padStart(2, '0') + ' · ' + name(n)
  const label = (id?: number) => {
    const a = nodes.find((n) => n.id === id)
    return a ? nodeName(a) : t('Koniec', 'End')
  }
  const graph = (a: Module, b: Module, extra = false, ghost = false) => {
    const from = position(nodes.indexOf(a)),
      to = position(nodes.indexOf(b))
    const far = Math.abs(nodes.indexOf(a) - nodes.indexOf(b)) > 1
    const y = Math.min(45, rowH * 0.4)
    const path = far
      ? 'M' +
        from.x +
        ',' +
        from.y +
        'L' +
        (from.x + 26) +
        ',' +
        (from.y - y) +
        ' H' +
        (to.x - 26) +
        ' L' +
        to.x +
        ',' +
        to.y
      : 'M' + from.x + ',' + from.y + ' L' + to.x + ',' + to.y
    const live = r?.log.some((x) => x.id === a.id && x.next === b.id)
    const recent = r?.log.at(-1)?.id === a.id && r.node === b.id
    const vertical = Math.abs(from.y - to.y) > 20
    return (
      <g
        key={a.id + '-' + b.id + Number(extra)}
        className={'of-wire ' + (ghost ? 'of-dotted' : live ? 'of-live' : '')}
        data-branch={extra}
      >
        <path d={path} className="of-rail" />
        <path d={path} className="of-path" />
        {(!vertical || rowH >= 102) && (
          <g
            transform={
              'translate(' +
              (from.x + to.x) * 0.5 +
              ' ' +
              ((from.y + to.y) * 0.5 - (far ? y : vertical ? -9 : 0)) +
              ')'
            }
          >
            {ghost ? null : (
              <path
                d="M-4 -5L2 0L-4 5"
                stroke="currentColor"
                strokeWidth="2"
                transform={
                  'rotate(' + (!far && vertical ? (to.y > from.y ? 90 : -90) : to.x > from.x ? 0 : 180) + ')'
                }
              />
            )}
          </g>
        )}
        {recent && (
          <circle key={r?.log.length} className="of-chip" r="4">
            <animateMotion dur=".39s" repeatCount="1" path={path} fill="freeze" />
          </circle>
        )}
      </g>
    )
  }
  const reset = () => patch(edit(s, freshFactory().nodes))
  const detail = (log: Execution) => (
    <>
      <div className="of-pair">
        <b>
          #{log.id} · {labels[log.stage]}
        </b>
        <span>{money(log)}</span>
      </div>
      {log.issue && <p className="of-alert">{labels[log.issue]}</p>}
      {log.log.map((a, i) => (
        <details key={i} className="of-detail">
          <summary>
            {i + 1} · {names[a.kind]}
            <b>{labels[a.note]}</b>
          </summary>
          <p>
            {a.owner} · {a.at}–{a.end} s · {a.cost} u · {t('Próba', 'Attempt')} {a.try}
          </p>
          <button onClick={() => patch(retryFrom(s, log.id, i))}>
            <Redo2 />
            {a.input.approved
              ? t('Ponów od akceptacji', 'Retry from approval')
              : t('Ponów od tego kroku', 'Retry from this step')}
          </button>
          <pre>{JSON.stringify({ input: a.input, output: a.output }, null, 2)}</pre>
        </details>
      ))}
      {log.stage === 'approval' && <pre>{JSON.stringify(log.payload, null, 2)}</pre>}
      <button
        onClick={() => {
          patch(edit(s, log.graph))
        }}
      >
        <RotateCcw />
        {t('Wczytaj graf tej próby', 'Restore this graph')}
      </button>
    </>
  )
  const targetLog = r?.log.filter((a) => a.id === target?.id)
  function menu() {
    switch (popup) {
      case 'reset':
        return (
          <>
            <p>
              {t(
                'Przywrócisz układ początkowy. Lokalne rekordy i historia zostaną zachowane.',
                'Restore the initial layout. Local records and history are retained.',
              )}
            </p>
            <button className="of-hot" onClick={reset}>
              <RotateCcw />
              {t('Przywróć układ', 'Restore layout')}
            </button>
          </>
        )
      case 'help':
        return (
          <>
            <p>
              {t(
                'Połącz wyzwalacz, klasyfikator, router i CRM. Potem dodaj szkic, kontrolę QA, akceptację i lokalny zapis.',
                'Connect a trigger, classifier, router and CRM. Add a draft, QA review, approval and local storage.',
              )}
            </p>
            <p>
              {t(
                'Dotknij dowolnego węzła, aby zmienić jego dane i połączenia. Dodanie modułu wstawia go za wybranym węzłem. Zmiana grafu zatrzymuje bieżącą próbę.',
                'Tap a node to change its settings and links. Insert a module after the selected node. Edits stop the current test.',
              )}
            </p>
            <p>
              {t(
                'Czas i koszt są umowne. Każdy moduł trwa 1 s plus koszt w jednostkach u. Opóźnienia i ponowienia dodają czas wirtualny. Powtórzenie tego samego zdarzenia nie dodaje drugiego rekordu.',
                'Virtual processing time is 1 s plus the cost in simulated units u. Delays and retries add virtual time. Repeated events do not create duplicate records.',
              )}
            </p>
            <button onClick={() => open('reset')}>
              <RotateCcw />
              {t('Przywróć układ', 'Restore layout')}
            </button>
          </>
        )
      case 'history':
        return (
          <>
            <p>{t('Ostatnie wykonania · czas symulowany', 'Recent executions · simulated time')}</p>
            {allRuns.length > 1 && (
              <div className="of-pair">
                <b>
                  #{allRuns[0].id} − #{allRuns[1].id}
                </b>
                <span>
                  {allRuns[0].cost - allRuns[1].cost} u ·{' '}
                  {allRuns[0].end - allRuns[0].start - allRuns[1].end + allRuns[1].start} s
                </span>
              </div>
            )}
            {allRuns.map((a) => (
              <button key={a.id} onClick={() => inspect(a.id)}>
                #{a.id} · {labels[a.stage]}
                <span>{money(a)}</span>
              </button>
            ))}
            {!allRuns.length && (
              <p>{t('Uruchom test, by zobaczyć przebieg.', 'Run a test to review its steps.')}</p>
            )}
            <div className="of-pair">
              <b>{t('Rekordy', 'Records')}</b>
              <span>{s.ledger.length}</span>
            </div>
            {s.ledger.map((x) => (
              <code key={x}>{x}</code>
            ))}
            <button onClick={() => open('reset')}>
              <RotateCcw />
              {t('Przywróć układ', 'Restore layout')}
            </button>
          </>
        )
      case 'run':
        return inspection && detail(inspection)
      case 'data':
        return targetLog?.length ? (
          targetLog.map((x, i) => <pre key={i}>{JSON.stringify(x, null, 2)}</pre>)
        ) : (
          <pre>
            {JSON.stringify({ module: target, origin: r?.node === target?.id ? r?.payload : null }, null, 2)}
          </pre>
        )
      case 'add':
        return (
          <>
            <p>{target ? t('Za modułem ', 'After ') + name(target) : t('Pierwszy moduł', 'First module')}</p>
            <div className="of-library">
              {kinds.map((k) => {
                const Icon = icons[k]
                return (
                  <button
                    key={k}
                    disabled={k === 'trigger' && nodes.some((n) => n.kind === 'trigger')}
                    onClick={() => {
                      if (k === 'trigger')
                        return patch(
                          edit(s, [{ ...insert(s, 0, k).nodes.at(-1)!, next: nodes[0]?.id }, ...nodes]),
                        )
                      patch(
                        insert(
                          s,
                          target?.id || 0,
                          k,
                          k === 'handler' && target?.kind === 'api' ? 'other' : 'next',
                        ),
                      )
                    }}
                  >
                    <Icon />
                    {k === 'agent' ? 'AI Agent' : names[k]}
                  </button>
                )
              })}
            </div>
          </>
        )
      case 'edit':
        return (
          target && (
            <>
              <button onClick={() => show('data')}>
                <BookOpenCheck />
                {t('Wejście i wynik', 'Input and result')}
              </button>
              <label>
                {target.kind === 'trigger'
                  ? t('Wiadomość testowa', 'Test message')
                  : t('Konfiguracja', 'Configuration')}
                <select
                  value={target.option}
                  disabled={options[target.kind].length < 2}
                  onChange={(e) => {
                    remember(s.nodes)
                    dispatch(configure(s, target.id, { option: +e.target.value }))
                  }}
                >
                  {options[target.kind].map((text, i) => (
                    <option value={i} key={i}>
                      {text}
                    </option>
                  ))}
                </select>
              </label>
              {target.kind === 'trigger' && <p>{seeds[target.option]?.[+en]}</p>}
              {target.kind === 'api' && (
                <label>
                  {t('Limit ponowień', 'Retry limit')}
                  <select
                    value={target.retries}
                    onChange={(e) => {
                      remember(s.nodes)
                      dispatch(configure(s, target.id, { retries: +e.target.value }))
                    }}
                  >
                    {[0, 1, 2, 3].map((i) => (
                      <option key={i}>{i}</option>
                    ))}
                  </select>
                </label>
              )}
              {auth(target) && (
                <button
                  aria-pressed={target.grant}
                  onClick={() => {
                    remember(s.nodes)
                    dispatch(configure(s, target.id, { grant: !target.grant }))
                  }}
                >
                  <ShieldCheck />
                  {t('Uprawnienie', 'Permission')} ·{' '}
                  {target.grant ? t('aktywne', 'enabled') : t('brak', 'denied')}
                </button>
              )}
              {(['next', 'other'] as const).slice(0, morePort(target.kind) ? 2 : 1).map((key) => (
                <div key={key} className="of-plug">
                  <label>
                    {port(target, key === 'other')}
                    <select
                      value={target[key] || 0}
                      onChange={(e) => {
                        remember(s.nodes)
                        dispatch(configure(s, target.id, { [key]: +e.target.value || undefined }))
                      }}
                    >
                      <option value="0">{t('Koniec', 'End')}</option>
                      {nodes
                        .filter((n) => n.id !== target.id)
                        .map((a) => (
                          <option key={a.id} value={a.id}>
                            {nodeName(a)}
                          </option>
                        ))}
                    </select>
                  </label>
                  <button
                    title={t('Wybierz na planszy', 'Pick on the board')}
                    onClick={() => {
                      connect(key)
                      show(undefined)
                    }}
                  >
                    <Link2 />
                  </button>
                </div>
              ))}
              <div className="of-pair">
                <button disabled={nodes.length >= 24} onClick={() => open('add')}>
                  <Plus />
                  {t('Dodaj za', 'Insert after')}
                </button>
                <button onClick={() => patch(remove(s, target.id))}>
                  <Trash2 />
                  {t('Usuń', 'Remove')}
                </button>
              </div>
              <button className="of-hot" onClick={() => show(undefined)}>
                <Check />
                {t('Gotowe', 'Done')}
              </button>
            </>
          )
        )
    }
  }

  const icon = (Icon: typeof Zap, tooltip: string, click: () => void, disabled = false) => (
    <button type="button" aria-label={tooltip} title={tooltip} disabled={disabled} onClick={click}>
      <Icon />
    </button>
  )
  const cause = issue?.error || r?.issue
  let status = t('Przepływ gotowy do testu', 'Flow ready for testing'),
    hint = t('Dotknij węzła, by zmienić połączenia.', 'Tap a node to edit connections.'),
    action = t('Uruchom test', 'Run test'),
    go = () => advance(true),
    Action = Play
  let other: ReactNode = icon(SkipForward, t('Wykonaj krok', 'Run one step'), () => advance(false))
  if (wire) {
    status = name(target) + ' · ' + port(target, wire === 'other')
    hint = t('Dotknij kolejnego węzła na planszy.', 'Select the next node on the board.')
    action = t('Anuluj łączenie', 'Cancel connection')
    go = () => connect(undefined)
    Action = X
    other = null
  } else if (lesson) {
    status = t('Brakuje połączenia', 'Missing link')
    hint = t('Przekaż wynik routera do agenta CRM.', 'Route the message to the CRM agent.')
    action = t('Połącz Router z CRM', 'Connect Router to CRM')
    go = () => patch(configure(s, nodes[2].id, { next: nodes[3].id }))
    Action = Link2
    other = icon(Pencil, t('Zmień połączenie', 'Edit connection'), () => editNode(nodes[2].id))
  } else if (cause) {
    const faulty = issue?.id || r?.node
    status = labels[cause]
    hint = faulty ? label(faulty) : t('Brak wyzwalacza', 'Missing trigger')
    action = faulty ? t('Edytuj moduł', 'Edit module') : t('Dodaj moduł', 'Add module')
    go = () => (faulty ? editNode(faulty) : open('add'))
    Action = Pencil
    other = icon(RotateCcw, t('Przywróć układ', 'Restore layout'), () => open('reset'))
  } else if (r?.stage === 'approval') {
    status = t('Zatwierdź lokalny zapis', 'Approve local write')
    hint = r.payload.draft || ''
    action = t('Zatwierdź zapis', 'Approve write')
    Action = Check
    go = () => {
      dispatch(step(s, 'yes'))
      play(true)
    }
    other = icon(X, t('Odrzuć', 'Reject'), () => dispatch(step(s, 'no')))
  } else if (r?.stage === 'running') {
    status = label(r.node)
    hint = '#' + r.id + ' · ' + r.payload.tenant + ' · ' + money(r)
    action = auto ? t('Wstrzymaj', 'Pause') : t('Wznów', 'Resume')
    go = () => play(!auto)
    Action = auto ? Pause : Play
    other = icon(SkipForward, t('Wykonaj krok', 'Run one step'), () => advance(false))
  } else if (r?.stage === 'success') {
    status = r.log.some((x) => x.note === 'duplicate')
      ? labels.duplicate
      : t('Zapisano szkic w bazie', 'Draft saved locally')
    hint = r.payload.tenant + ' · ' + r.log.length + ' ' + t('operacji', 'steps') + ' · ' + money(r)
    action = t('Zakończ misję', 'Finish mission')
    go = done
    Action = Check
    other = icon(Redo2, t('Powtórz test', 'Replay test'), () => advance(true))
  } else if (r?.stage === 'rejected') {
    status = t('Odrzucono szkic', 'Draft rejected')
    hint = t('Zapis zatrzymany. Zmień szkic lub ponów test.', 'Write blocked. Edit the draft or retry.')
  }
  const titles: Record<Popup, string> = {
    edit: target ? nodeName(target) : '',
    add: t('Wstaw moduł', 'Insert module'),
    reset: t('Przywróć układ', 'Restore layout'),
    history: t('Historia wykonań', 'Execution history'),
    run: t('Przebieg', 'Execution') + ' #' + historyId,
    data: t('Dane modułu', 'Module data'),
    help: 'Automation Factory',
  }
  return (
    <div className="of-root" data-stage={stage}>
      <div className="of-controls">
        {icon(ArrowLeft, t('Powrót', 'Back'), close)}
        <div>
          <small>{t('Misja 04 · symulacja', 'Mission 04 · simulation')}</small>
          <strong>Automation Factory</strong>
        </div>
        {icon(
          Plus,
          t('Dodaj moduł', 'Add module'),
          () => {
            pin(active || 0)
            open('add')
          },
          nodes.length >= 24,
        )}
        {icon(History, t('Historia wykonań', 'Execution history'), () => open('history'))}
        {icon(Info, t('Zasady', 'Rules'), () => open('help'))}
      </div>
      <div className="of-canvas" ref={ref}>
        <div className="of-board" style={{ width, height, '--of-size': scale * 70 + 'px' } as CSSProperties}>
          <svg className="of-wires" width={width} height={height} aria-hidden="true">
            {nodes.flatMap((a) =>
              [a.next, a.other].map((id, i) => {
                const b = nodes.find((x) => x.id === id)
                return b ? graph(a, b, !!i) : null
              }),
            )}
            {lesson && graph(nodes[2], nodes[3], false, true)}
          </svg>
          {lesson && !wire && (
            <button
              className="of-socket"
              title={action}
              aria-label={action}
              onClick={go}
              style={{
                left: (position(2).x + position(3).x) / 2,
                top: (position(2).y + position(3).y) / 2 + (cols === 3 ? 9 : 0),
              }}
            >
              <Plus />
            </button>
          )}
          {nodes.map((a, i) => {
            const point = position(i),
              Icon = icons[a.kind]
            const focused = active === a.id
            const past = r?.log.some((x) => x.id === a.id)
            const error = (r?.stage === 'failed' && focused) || !a.grant
            const color = error
              ? '#ff8b7b'
              : past && !focused
                ? '#93ebc4'
                : focused || (lesson && i === 3)
                  ? '#ffb260'
                  : '#abd9fc'
            return (
              <button
                type="button"
                key={a.id}
                ref={focused ? marker : undefined}
                data-id={a.id}
                data-running={focused && auto}
                data-focus={focused}
                className="of-node"
                style={{ left: point.x, top: point.y, '--of-tone': color } as CSSProperties}
                onClick={() => editNode(a.id)}
                aria-label={nodeName(a)}
              >
                <span className="of-unit">
                  <i />
                  <i />
                  <i />
                  <i />
                  <Icon />
                </span>
                <span className="of-label">
                  {name(a)}
                  {error ? <TriangleAlert /> : past ? <Check /> : null}
                </span>
              </button>
            )
          })}
        </div>
      </div>
      <div className="of-next">
        <div className="of-progress">
          <div role="status">
            <strong>{status}</strong>
            <p>{hint}</p>
          </div>
          {r
            ? icon(BookOpenCheck, t('Sprawdź dane', 'Inspect data'), () => inspect(r.id))
            : past
              ? icon(Undo2, t('Cofnij zmianę', 'Undo edit'), () => patch(edit(s, past)))
              : null}
        </div>
        <div className="of-acts">
          {other}
          <button type="button" className="of-primary" onClick={go}>
            <Action />
            {action}
          </button>
        </div>
      </div>
      {popup && (
        <Dialog key={popup} title={titles[popup]} close={() => show(undefined)}>
          {menu()}
        </Dialog>
      )}
    </div>
  )
}
