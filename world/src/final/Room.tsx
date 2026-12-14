import { engineeringPath } from '../engineering/bridge'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Check, ChevronRight, RotateCcw, X, Play } from 'lucide-react'
import {
  type Game,
  type Action,
  type Module,
  type District,
  type Scenario,
  labels,
  owners,
  stageNames,
  scenarios,
  scenarioNames,
  modules,
  upstream,
  issue,
  options,
  stats,
  brands,
} from './engine'
import { guide, steps, number } from './controller'
import { resolveQuality } from '../quality'
import { sites, nodes, siteFor, districtName, path, fileMode } from './map'
import { tx, techName, findProject } from '../museum/registry'
export type Panel =
  | 'mission'
  | 'map'
  | 'settings'
  | 'about'
  | 'scenarios'
  | 'reset'
  | 'network'
  | 'module'
  | 'queue'
  | 'job'
  | 'logs'
  | 'incident'
  | 'repair'
  | 'review'
  | 'edit'
  | 'district'
  | 'architecture'
  | 'terminal'
  | 'results'
type Props = {
  g: Game
  en: boolean
  sound: boolean
  motion: boolean
  panel: Panel
  open: (p: Panel) => void
  close: () => void
  replay: () => void
  returnToCore: () => void
  secret: () => void
  chooseJob: (id: string) => void
  review: (id: string) => void
  route: (id: string) => void
  chooseModule: (m: Module) => void
  visit: (d: District) => void
  remember: (d: District) => void
  xray: (d: District) => void
  job: string
  module: Module
  target: District
  confirm: Scenario
  scenario: (s: Scenario) => void
  begin: (s: Scenario) => void
  quality: string
  graphics: (s: string) => void
  volume: number
  setAudio: (b: boolean, v?: number) => void
  animate: (v: boolean) => void
  lang: (v: boolean) => void
  send: (...actions: Action[]) => Game
  seen: string[]
}
import { identity } from '../work'
import { projects, technologies, states, type Tech } from '../museum/registry'
const titles: Record<Panel, string> = {
  mission: 'Systems United',
  map: 'Mapa świata~World map',
  settings: 'Ustawienia~Settings',
  about: 'O symulacji~About the simulation',
  scenarios: 'Wybierz scenariusz~Choose scenario',
  reset: 'Nowa misja?~New mission?',
  network: 'Połączenia~Connections',
  module: 'Moduł~Module',
  queue: 'Zdarzenia~Events',
  job: 'Ślad zdarzenia~Event trace',
  logs: 'Dziennik zdarzeń~Event log',
  incident: 'Diagnoza~Diagnosis',
  repair: 'Reguły naprawy~Recovery policies',
  review: 'Decyzja człowieka~Human approval',
  edit: 'Edytuj szkic~Edit draft',
  district: 'Dzielnica~District',
  architecture: 'Developer Vision',
  terminal: 'Developer Terminal',
  results: 'Systemy połączone~Systems united',
}
const agentNames = { inbox: 'Inbox Agent', crm: 'CRM Agent', qa: 'QA Agent' }
type Agent = keyof typeof agentNames
function Console({ g, en, secret }: Pick<Props, 'g' | 'en' | 'secret'>) {
  const t = (s: string) => tx(s, en),
    [history, set] = useState([
      'BERNECKI.DEV  /  LOCAL v7.0\n' + t('Wpisz help, aby zobaczyć polecenia.~Type help to list commands.'),
    ]),
    input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    input.current?.focus()
    input.current?.scrollIntoView({ block: 'nearest' })
  }, [history])
  function run(cmd: string) {
    const lines = modules.map((m) => t(labels[m]) + ' ← ' + (g.wires[m] ? t(labels[g.wires[m]!]) : '—'))
    const replies: Record<string, string> = {
      help: 'whoami  projects  stack  architecture  contact  status  clear\n# systems need to un_te',
      whoami: 'Kacper Bernecki · ' + identity.site + '\n' + t(findProject('world').role),
      projects: projects.map((p) => p.name + ' / ' + t(states[p.status])).join('\n'),
      architecture:
        lines.join('\n') +
        '\n' +
        nodes
          .map((n) => n.project.name + ' · ' + n.project.layers.map((l) => t(l.title)).join(' → '))
          .join('\n'),
      stack: technologies
        .map((x) => t(x.label) + ' · ' + x.projects.map((p) => p.name).join(', '))
        .join('\n'),
      contact: Object.values(identity).join('\n'),
      status: [
        t(steps[guide(g).phase]),
        t(scenarioNames[g.scenario]),
        ...g.jobs.map((j) => j.id + ' ' + t(stageNames[j.status]) + ' ' + j.stage),
        'tick ' + g.tick + ' / ' + g.logs.length + ' logs',
      ].join('\n'),
    }
    if (cmd === 'unite') return secret()
    set((old) =>
      cmd === 'clear'
        ? []
        : old
            .slice(-20)
            .concat(
              '› ' +
                cmd +
                '\n' +
                (Object.hasOwn(replies, cmd)
                  ? replies[cmd]
                  : t('Nieznane polecenie. Wpisz help.~Unknown command. Type help.')),
            ),
    )
  }
  return (
    <div className="fc-console">
      <pre>{history.join('\n\n')}</pre>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const s = input.current!
          run(s.value.trim().toLowerCase())
          s.value = ''
        }}
      >
        <i>›</i>
        <input
          ref={input}
          aria-label={t('Polecenie~Command')}
          data-command
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          maxLength={54}
        />
        <button aria-label="Enter">
          <ArrowRight />
        </button>
      </form>
    </div>
  )
}
export default function Room(p: Props) {
  const {
    g,
    panel,
    en,
    open,
    close,
    chooseJob,
    chooseModule,
    visit,
    job,
    module: m,
    target,
    confirm,
    scenario,
    quality,
    graphics,
    sound,
    volume,
    setAudio,
    motion,
    animate,
    lang,
    begin,
    send,
    route,
    review,
    seen,
    replay,
    xray,
  } = p
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = box.current!
    el.showModal()
    return () => el.close()
  }, [])
  const t = (s: string) => tx(s, en),
    name = (x: District) => districtName(x, en)
  const aim = guide(g),
    stat = stats(g),
    j = g.jobs.find((a) => a.id === job)!,
    bad = g.jobs[5],
    stage = t(steps[aim.phase])
  const proj = findProject(target),
    site = siteFor(target)
  const hasAgent = m === 'ai' || m === 'crm' || m === 'qa'
  const [from, source] = useState<Module | ''>(
      (g.wires[m] && g.wires[g.wires[m]!] ? g.wires[m]! : undefined) ??
        (!g.wires[upstream[m]] || ['offer', 'gate', 'monitor'].includes(m) ? '' : upstream[m]),
    ),
    [agent, assign] = useState<Agent | ''>(hasAgent ? (g.wires[m] ? g.agents[m] : '') : 'inbox')
  const [text, change] = useState(j ? t(j.draft) : ''),
    [err, warning] = useState('')
  const logList = (logs: Game['logs']) => (
    <div className="fc-list fc-logs">
      {logs
        .slice()
        .reverse()
        .map((l, i) => (
          <details key={i}>
            <summary>
              <small>
                {'T' + number(l.at)} · {l.job || 'SYS'} / {t(labels[l.module])}
                {l.code ? ' · ' + l.code : ''}
              </small>
              <span>{t(l.text)}</span>
            </summary>
            <pre>{JSON.stringify(l.payload, null, 2)}</pre>
          </details>
        ))}
    </div>
  )
  function list(
    button: string,
    fn: () => void,
    hint = '',
    icon: ReactNode = <ChevronRight />,
    selected = false,
  ) {
    return (
      <button key={button} className="fc-item" data-selected={selected} onClick={fn}>
        <span>
          {t(button)}
          {hint && <small>{t(hint)}</small>}
        </span>
        {icon}
      </button>
    )
  }
  const technical = fileMode ? '/technical/' : engineeringPath(en, 'technical')
  const express = fileMode ? '/express/' : engineeringPath(en, 'express')
  const link = (title: string, to: string) => (
    <a className="fc-item" href={path(to)}>
      {t(title)}
    </a>
  )
  const note = (s: string) => <p>{t(s)}</p>
  const eyebrow = (s: string) => <small>{t(s)}</small>
  const tech = (keys: Tech[]) => (
    <div className="fc-chips">
      {keys.map((k) => (
        <a key={k} href={path(technical + '?technology=' + k)}>
          {techName(k, en)}
        </a>
      ))}
    </div>
  )
  function split(items: string[], current: string, select: (s: string) => void) {
    return (
      <div className="fc-split">
        {items.map((a) => (
          <button key={a} aria-pressed={a === current} onClick={() => select(a)}>
            {t(a)}
          </button>
        ))}
      </div>
    )
  }
  function power(val: boolean, set: (b: boolean) => void) {
    const yes = 'Wł.~On',
      no = 'Wył.~Off'
    return split([yes, no], val ? yes : no, (s) => set(s === yes))
  }
  const action = (title: string, fn: () => void, enabled = true) => (
    <button data-next disabled={!enabled} className="fc-main" onClick={fn}>
      {t(title)}
      <ArrowRight />
    </button>
  )
  let title = t(titles[panel]),
    body: ReactNode = null,
    buttons: ReactNode = null
  const hint = issue(g),
    invalid = (n: Game) => {
      if ((n.logs.at(-1)?.code || 0) >= 400) {
        warning(t(n.notice))
        return true
      }
      return false
    }
  const flow = (
    <div className="fc-path">
      {modules.slice(1).map((x) => {
        const before = g.wires[x]
        return (
          <span key={x} data-on={!!before && before === upstream[x]}>
            {before ? t(labels[before]) : '—'} → {t(labels[x])}
          </span>
        )
      })}
    </div>
  )
  switch (panel) {
    case 'settings':
      body = (
        <>
          {eyebrow('Język~Language')}
          {split(['PL', 'EN'], en ? 'EN' : 'PL', (v) => lang(v === 'EN'))}
          {eyebrow('Jakość grafiki~Graphics quality')}
          {split(['Auto', 'Performance', 'Balanced', 'Ultra'], quality, graphics)}
          {quality === 'Auto' && <small>{t('Aktywny profil~Active profile')} · {resolveQuality(quality)}</small>}
          {eyebrow('Animacje i kamera~Animation & camera')}
          {power(motion, animate)}
          {eyebrow('Dźwięk~Audio')}
          {power(sound, setAudio)}
          <label>
            {t('Głośność~Volume')} · {Math.round(volume * 100)}%
            <input
              type="range"
              min="0"
              max="1"
              step=".01"
              value={volume}
              onChange={(e) => setAudio(sound, +e.target.value)}
            />
          </label>
          {list(titles.scenarios, () => open('scenarios'), scenarioNames[g.scenario])}
          {list(titles.about, () => open('about'))}
        </>
      )
      break
    case 'map':
      body = (
        <>
          <div className="fc-list fc-direct">
            {sites.map((s) => (
              <button
                key={s.id}
                className="fc-item"
                onClick={() => {
                  visit(s.id)
                  close()
                }}
              >
                <i style={{ background: s.color }} />
                {name(s.id)}
                <ChevronRight />
              </button>
            ))}
            {sites.map(s => <a key={s.id} aria-label={t('Otwórz~Open')+' '+name(s.id)} href={path('/'+s.route+'/')}>{t('Otwórz~Open')} <ArrowRight/></a>)}
          </div>
          {link('Atlas 3D~3D atlas', '/world/')}
          {list('Wróć do centrali~Back to core', p.returnToCore)}
          {link('Engineering · W skrócie~Engineering · Recruiter Express', express)}
          {link('Engineering · Projekty i kod~Engineering · Projects and code', technical)}
        </>
      )
      break
    case 'mission':
      body = (
        <>
          {eyebrow(t(scenarioNames[g.scenario]) + ' · 3–5 min')}
          <ol>
            {steps.map((s, i) => (
              <li data-now={i === aim.phase} key={s}>
                <b>{i < aim.phase ? '✓' : number(i + 1)}</b>
                {t(s)}
              </li>
            ))}
          </ol>
          {note(aim.description)}
          {list(titles.scenarios, () => open('scenarios'))}
          {list(titles.about, () => open('about'))}
          {link('Engineering · W skrócie~Engineering · Recruiter Express', express)}
        </>
      )
      buttons = action(g.phase === 'done' ? 'Wynik~Results' : 'Wróć do rdzenia~Back to core', () =>
        g.phase === 'done' ? open('results') : close(),
      )
      break
    case 'about':
      body = (
        <>
          {eyebrow('BERNECKI WORLD / 07')}
          {note(
            'Wszystkie zdarzenia, połączenia między firmami i kalkulacje to lokalna symulacja. Decyzje zostają na tym urządzeniu. Żadne dane nie trafią do klientów.~All events, links across businesses and calculations are simulated locally. Decisions stay on this device. No data reaches customers.',
          )}
          {note(
            'Niebieskie pasma przenoszą dane. Żółte impulsy przy Re-Energy pokazują energię z paneli PV, gdy kalkulator obliczy produkcję.~Blue paths carry data. Yellow pulses at Re-Energy show local solar power when production has been calculated.',
          )}
          {eyebrow('Sterowanie~Controls')}
          {note(
            'Obracaj miasto przeciągnięciem lub klawiszami WASD. Zbliżaj gestem szczypania lub kółkiem myszy. R centruje kamerę, M otwiera mapę, V przełącza Developer Vision. Dotknij kryształu, by otworzyć terminal.~Drag or use WASD to orbit the city. Pinch or scroll to zoom. R resets, M opens the map and V toggles Developer Vision. Tap the crystal to open the terminal.',
          )}
          <p>
            <a
              target="_blank"
              rel="noreferrer"
              href="https://github.com/bmwcarit/digital-car-3d/tree/6261f53b5ac63c6686039d106fbbbfb693339d72/G05"
            >
              BMW X5 2018 (G05) © BMW Car IT
            </a>{' '}
            ·{' '}
            <a target="_blank" rel="noreferrer" href="https://creativecommons.org/licenses/by/4.0/">
              CC BY 4.0
            </a>{' '}
            · {t('konwersja, materiały i kompresja~conversion, materials and compression')} — Bernecki World
          </p>
          {link('Engineering Museum', '/museum/')}
          {link('The Architect · Kacper Bernecki', express)}
        </>
      )
      break
    case 'scenarios':
      body = (
        <>
          {note(
            'Wybierz problem, który pojawi się w trzeciej fazie.~Choose the incident for the third phase.',
          )}
          {scenarios.map((s, i) => (
            <button
              key={s}
              className="fc-item"
              data-selected={g.scenario === s}
              data-scenario={s}
              onClick={() => {
                if (!g.tick) begin(s)
                else {
                  scenario(s)
                  open('reset')
                }
              }}
            >
              <b>{number(i + 1)}</b>
              {t(scenarioNames[s])}
              <ChevronRight />
            </button>
          ))}
        </>
      )
      break
    case 'reset':
      body = (
        <>
          {eyebrow(scenarioNames[confirm])}
          {note(
            'Rozpoczniesz finał od początku. Zastąpisz tylko zapis rozdziału 07.~Start the finale from scratch. Only the Chapter 07 save will be replaced.',
          )}
        </>
      )
      buttons = (
        <>
          <button onClick={close}>{t('Anuluj~Cancel')}</button>
          <button data-confirm data-next className="fc-main" onClick={() => begin(confirm)}>
            {t('Zacznij od nowa~Restart')}
            <RotateCcw />
          </button>
        </>
      )
      break
    case 'network':
      body = (
        <>
          {eyebrow(number(aim.ready) + ' / 08 · ' + stage)}
          <div className="fc-list">
            {modules.map((x, i) => {
              const prev = g.wires[x],
                legal = prev === upstream[x] && hint?.module !== x
              return (
                <button
                  className="fc-item"
                  key={x}
                  data-selected={hint?.module === x}
                  onClick={() =>
                    x === 'core' ? open('terminal') : g.phase === 'connect' ? chooseModule(x) : open('logs')
                  }
                >
                  <b>{number(i + 1)}</b>
                  <span>
                    {t(labels[x])}
                    <small>
                      {x === 'core'
                        ? 'Developer Terminal'
                        : prev
                          ? t(labels[prev]) + ' → ' + t(labels[x])
                          : t('Odłączono~Disconnected')}
                    </small>
                  </span>
                  {legal ? <Check /> : <ChevronRight />}
                </button>
              )
            })}
          </div>
          {list(titles.logs, () => open('logs'))}
        </>
      )
      break
    case 'module':
      title = t(labels[m])
      body = (
        <>
          {eyebrow(name(owners[m]) + ' · ' + number(modules.indexOf(m) + 1) + ' / 08')}
          {note(
            !g.wires[upstream[m]]
              ? 'Najpierw podłącz poprzedni moduł.~Connect the preceding module first.'
              : hint?.module === m
                ? hint.hint
                : 'Wybierz moduł, który będzie dostarczał dane.~Choose the module that will supply data.',
          )}
          <label>
            {t('Źródło danych~Data source')}
            <select
              data-from
              value={from}
              onChange={(e) => {
                source(e.target.value as Module)
                warning('')
              }}
            >
              <option value="" disabled>
                {t('Wybierz źródło~Choose a source')}
              </option>
              {modules
                .filter((k) => k !== m && !!g.wires[k])
                .map((k) => (
                  <option key={k} value={k}>
                    {t(labels[k])}
                  </option>
                ))}
            </select>
          </label>
          {hasAgent && (
            <label>
              {t('Agent wykonawczy~Assigned agent')}
              <select
                data-agent
                value={agent}
                onChange={(e) => {
                  assign(e.target.value as Agent)
                  warning('')
                }}
              >
                <option value="" disabled>
                  {t('Wybierz agenta~Choose an agent')}
                </option>
                {Object.entries(agentNames).map(([v, n]) => (
                  <option key={v} value={v}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="fc-path">
            <span data-on>{from ? t(labels[from]) : '?'}</span>→<span data-on>{t(labels[m])}</span>
          </div>
          {g.wires[m] && (
            <button
              className="fc-muted"
              onClick={() => {
                send({ type: 'off', module: m })
                close()
              }}
            >
              {t('Odłącz moduł~Disconnect module')}
            </button>
          )}
        </>
      )
      buttons = action(
        'Połącz~Connect',
        () => {
          if (!from || !agent) return
          const actions: Action[] = []
          if (hasAgent && agent !== g.agents[m]) actions.push({ type: 'agent', module: m, agent })
          const n = send(...actions, { type: 'wire', module: m, from })
          if (!invalid(n)) close()
        },
        !!from && !!agent,
      )
      break
    case 'queue':
      body = (
        <>
          {eyebrow(stage)}
          {!g.jobs.length ? (
            note(
              'Połącz moduły i uruchom system, aby przyjąć sześć zdarzeń.~Connect the modules and start the system to receive six events.',
            )
          ) : (
            <div className="fc-list">
              {g.jobs.map((o) => (
                <button
                  key={o.id}
                  className="fc-item"
                  data-selected={o.priority}
                  onClick={() => chooseJob(o.id)}
                >
                  <b>{o.id}</b>
                  <span>
                    {t(o.title)}
                    <small>
                      {brands[o.brand]} · {t(stageNames[o.status])}
                      {o.priority ? ' ↑' : ''}
                    </small>
                  </span>
                  <ChevronRight />
                </button>
              ))}
            </div>
          )}
          {list(titles.logs, () => open('logs'))}
        </>
      )
      if (!g.jobs.length) buttons = action('Zobacz moduły~View modules', () => open('network'))
      break
    case 'logs':
      body = (
        <>
          {eyebrow('T' + number(g.tick) + ' · ' + stage)}
          {g.logs.length
            ? logList(g.logs)
            : note('Brak operacji. Połącz pierwszy moduł.~No operations yet. Connect the first module.')}
        </>
      )
      buttons = action(titles.queue, () => open('queue'))
      break
    case 'job':
      title = t(j.title)
      body = (
        <>
          {eyebrow(j.id + ' · ' + brands[j.brand] + ' / ' + t(stageNames[j.status]))}
          {note(j.input)}
          <div className="fc-path">
            {Array.from(new Set(j.trace.map((a) => a.module))).map((m) => (
              <span data-on key={m}>
                {t(labels[m])}
              </span>
            ))}
          </div>
          {eyebrow(t(labels[j.stage]) + ' / ' + j.agent)}
          {j.draft && <blockquote>{t(j.draft)}</blockquote>}
          {['run', 'repair', 'collapse'].includes(g.phase) &&
            ['running', 'blocked', 'failed', 'queued'].includes(j.status) && (
              <button
                aria-pressed={j.priority}
                className="fc-item"
                onClick={() => send({ type: 'priority', id: job })}
              >
                {t(
                  j.priority
                    ? 'Przywróć zwykły priorytet~Restore normal priority'
                    : 'Nadaj priorytet~Raise priority',
                )}{' '}
                ↑
              </button>
            )}
          <details>
            <summary>{t('Dane zdarzenia~Event data')}</summary>
            <pre>{JSON.stringify(j.data, null, 2)}</pre>
          </details>
          {logList(j.trace)}
        </>
      )
      buttons = (
        <>
          <button onClick={() => open('queue')}>{t('Kolejka~Queue')}</button>
          {j.status === 'review' && g.phase === 'control'
            ? action('Oceń szkic~Review draft', () => review(job))
            : action('Śledź trasę~Trace route', () => route(job))}
        </>
      )
      break
    case 'incident':
      body = (
        <>
          {eyebrow(t(scenarioNames[g.scenario]) + ' · ' + brands[bad.brand])}
          <blockquote>{t(g.notice)}</blockquote>
          <div className="fc-path">
            {g.jobs
              .filter((x) => ['blocked', 'failed'].includes(x.status))
              .map((x) => (
                <span key={x.id}>
                  {x.id} · {t(stageNames[x.status])}
                </span>
              ))}
          </div>
          <pre>{JSON.stringify(bad.trace.at(-1)?.payload, null, 2)}</pre>
          {logList(bad.trace)}
          {list(titles.queue, () => open('queue'))}
        </>
      )
      buttons = action('Skonfiguruj naprawę~Configure recovery', () => {
        send({ type: 'step' })
        open('repair')
      })
      break
    case 'repair':
      body = (
        <>
          {eyebrow(scenarioNames[g.scenario])}
          {note([...bad.trace].reverse().find((x) => x.code >= 400)?.text || bad.input)}
          <div className="fc-list">
            {options(g).map((o) => (
              <button
                key={o.key}
                data-fix={o.key}
                aria-pressed={g.policies.includes(o.key)}
                className="fc-item"
                onClick={() => {
                  warning('')
                  send({ type: 'fix', key: o.key })
                }}
              >
                <span>
                  {t(o.title)}
                  <small>{t(o.hint)}</small>
                </span>
                <i>{g.policies.includes(o.key) && <Check />}</i>
              </button>
            ))}
          </div>
          <details>
            <summary>{t('Odpowiedź usługi~Service response')}</summary>
            <pre>{JSON.stringify([...bad.trace].reverse().find((x) => x.code >= 400)?.payload, null, 2)}</pre>
          </details>
        </>
      )
      buttons = action('Ponów test~Retry test', () => {
        const n = send({ type: 'step' })
        if (n.recovered) close()
        else warning(t(n.notice))
      })
      break
    case 'review':
      title = t(j.title)
      body = (
        <>
          {eyebrow(brands[j.brand] + ' · ' + t('Szkic lokalny~Local draft'))}
          <blockquote>{t(j.draft)}</blockquote>
          <details>
            <summary>{t('Zapytanie i dane~Request and data')}</summary>
            {note(j.input)}
            <pre>{JSON.stringify(j.data, null, 2)}</pre>
          </details>
          {note(
            'Decyzja dotyczy tylko symulacji. Niczego nie wyślemy.~This decision only affects the simulation. Nothing will be sent.',
          )}
        </>
      )
      buttons = (
        <>
          <button data-edit onClick={() => open('edit')}>
            {t('Popraw~Edit')}
          </button>
          <button
            data-reject
            onClick={() => {
              send({ type: 'reject', id: job })
              close()
            }}
          >
            {t('Odrzuć~Reject')}
          </button>
          {action('Zatwierdź~Approve', () => {
            send({ type: 'approve', id: job })
            close()
          })}
        </>
      )
      break
    case 'edit':
      body = (
        <>
          <label>
            {brands[j.brand]} · {text.length} / 320
            <textarea
              value={text}
              rows={6}
              maxLength={320}
              onChange={(e) => {
                change(e.target.value)
                warning('')
              }}
            />
          </label>
          {note(
            'Minimum 12 znaków. Zachowaj dane w obrębie jednej firmy.~At least 12 characters. Keep the data within one business.',
          )}
        </>
      )
      buttons = (
        <>
          <button onClick={() => open('review')}>{t('Anuluj~Cancel')}</button>
          {action('Sprawdź szkic~Check draft', () => {
            const n = send({ type: 'edit', id: job, text })
            if (!invalid(n)) open('review')
          })}
        </>
      )
      break
    case 'district':
      title = name(target)
      body = (
        <>
          {eyebrow(proj.category)}
          {note(proj.problem)}
          {note(proj.role)}
          {list('Developer Vision', () => {
            p.remember(target)
            xray(target)
          })}
          {g.jobs
            .filter((x) => x.district === target)
            .map((x) => list(t(x.title), () => chooseJob(x.id), stageNames[x.status]))}
          {link('Engineering · Architektura i kod~Engineering · Architecture and code', technical + '?project=' + target)}
        </>
      )
      buttons = (
        <a className="fc-main" href={path('/' + site.route + '/')} data-destination={'/' + site.route + '/'}>
          {t('Otwórz rozdział~Open chapter')}
        </a>
      )
      break
    case 'architecture':
      body = (
        <>
          <label>
            {t('Węzeł~Node')}
            <select
              value={target}
              onChange={(e) => {
                const x = e.target.value as District
                p.remember(x)
                visit(x)
              }}
            >
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.project.name}
                </option>
              ))}
            </select>
          </label>
          {eyebrow(states[proj.status])}
          {proj.layers.map((l, i) => (
            <details key={i} open={!i}>
              <summary>
                {number(i + 1)} · {t(l.title)}
              </summary>
              {note(l.detail)}
              {tech(l.tech)}
              {l.ref && l.ref.startsWith('https://') && (
                <a href={l.ref} target="_blank" rel="noreferrer">
                  {t('Źródło~Source')}
                </a>
              )}
            </details>
          ))}
          {eyebrow('Połączenia gry · symulacja~Game links · simulation')}
          {flow}
          {list(titles.queue, () => open('queue'), stage)}
          {list(titles.logs, () => open('logs'), g.logs.length + ' / ' + t('operacje~operations'))}
          {note(
            'Moduły i połączenia między firmami są częścią gry. Źródła dotyczą poszczególnych projektów.~Cross-company connections and modules are game mechanics. Sources describe individual projects.',
          )}
          {proj.sources
            .filter((x) => x.startsWith('https://'))
            .map((url, i) => (
              <a key={url} target="_blank" rel="noreferrer" className="fc-item" href={url}>
                {number(i + 1)} · {new URL(url).hostname}
              </a>
            ))}
        </>
      )
      buttons = (
        <a className="fc-main" href={path('/museum/?view=layers&project=' + target)}>
          {t('Eksponat w muzeum~Museum exhibit')}
        </a>
      )
      break
    case 'results':
      body = (
        <>
          {eyebrow(
            t('Twój wynik · symulacja~Your result · simulation') + ' / ' + t(scenarioNames[g.scenario]),
          )}
          <dl>
            {[
              ['Obsłużone zdarzenia~Handled events', stat.events],
              ['Ukończone procesy~Completed processes', stat.finished],
              ['Wykryte błędy~Detected errors', stat.errors],
              ['Naprawione integracje~Restored integrations', stat.recovered],
              ['Zablokowane operacje~Blocked operations', stat.denied],
              ['Zatwierdzone~Approved', stat.approved],
              ['Odrzucone~Rejected', stat.rejected],
              ['Edytowane~Edited', stat.edited],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{t(String(k))}</dt>
                <dd>{number(+v)}</dd>
              </div>
            ))}
          </dl>
          {eyebrow('Użyte mechanizmy~Mechanisms used')}
          {note(stat.mechanisms.map(t).join(' · '))}
          {!!seen.length && (
            <>
              {eyebrow('Technologie w Developer Vision~Explored with Developer Vision')}
              {tech(seen as Tech[])}
            </>
          )}
          {list(titles.queue, () => open('queue'))}
          <button data-replay className="fc-item" onClick={replay}>
            {t('Obejrzyj finał ponownie~Replay finale')}
            <Play />
          </button>
          <button data-new className="fc-item" onClick={() => open('scenarios')}>
            {t('Nowa misja~New mission')}
            <RotateCcw />
          </button>
          {list('Wróć do centrali~Back to core', p.returnToCore)}
        </>
      )
      buttons = (
        <a className="fc-main" href={path(express)}>
          {t('Poznaj autora~Meet the architect')}
        </a>
      )
      break
    case 'terminal':
      body = <Console g={g} en={en} secret={p.secret} />
      break
  }
  return (
    <dialog
      ref={box}
      className="fc-room"
      aria-labelledby="fc-caption"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === box.current) close()
      }}
      data-panel={panel}
    >
      <article>
        <header>
          <div>
            <small>FINAL CORE &nbsp; / &nbsp; 07</small>
            <h2 id="fc-caption">{title}</h2>
          </div>
          <button data-close aria-label={t('Zamknij~Close')} onClick={close}>
            <X />
          </button>
        </header>
        <section>{body}</section>
        {err && <div role="alert">{err}</div>}
        {buttons && <footer>{buttons}</footer>}
      </article>
    </dialog>
  )
}
