import { useState } from 'react'
import {
  Braces,
  ChevronDown,
  ChevronsRight,
  Database,
  FileCheck2,
  FlaskConical,
  Monitor,
  Network,
  Workflow,
  Webhook,
} from 'lucide-react'
import type { Game, Message } from './engine'
import './developer.css'

type Props = { game: Game; pl: boolean; node: number; setNode: (n: number) => void }
const study = 'https://bernecki.dev/case-studies/b-crm'

// Each fragment targets the exact Polish text on the public case study. The
// inspector below works exclusively with the local game, never the CRM.
function architecture(pl: boolean) {
  return [
    {
      icon: Monitor,
      name: 'Frontend',
      short: pl ? 'Widok' : 'View',
      title: pl ? 'Ekrany zależne od roli' : 'Role-based views',
      tech: 'React · TypeScript · Next.js · Tailwind CSS',
      anchor: 'Aplikacja oddziela pracę sprzedaży',
      detail: pl
        ? 'Rola wyznacza ekran startowy. Handlowiec prowadzi swoje sprawy, a po podpisaniu umowy zespół realizacji ma osobne widoki.'
        : 'A user’s role determines their starting page. Sales reps work on assigned leads. After signing, the operations team uses separate views.',
      probe: pl ? 'Co pokazać przy tej wiadomości?' : 'Which status should the message show?',
    },
    {
      icon: Network,
      name: 'API',
      short: 'API',
      title: pl ? 'Odczyt i walidacja' : 'Data access and validation',
      tech: 'Supabase Auth · Next.js Route Handlers',
      anchor: 'Dane są czytane przez klienta Supabase',
      detail: pl
        ? 'Aplikacja odczytuje dane przez klienta Supabase. Wybrane operacje administratora i walidacja po stronie serwera korzystają z procedur obsługi żądań Next.js.'
        : 'The app reads data through the Supabase client. Next.js route handlers cover selected admin operations and server-side validation.',
      probe: pl ? 'Jakie pole gra odczyta jako e-mail?' : 'Which field will the game read as email?',
    },
    {
      icon: Database,
      name: pl ? 'Baza danych' : 'Database',
      short: pl ? 'Dane' : 'Data',
      title: pl ? 'Dostęp do rekordów' : 'Record access',
      tech: 'PostgreSQL · Supabase · Row Level Security',
      anchor: 'Pliki SQL Supabase dla schematu',
      detail: pl
        ? 'Pliki SQL opisują schemat, zasady dostępu do poszczególnych wierszy i oddzielenie danych demonstracyjnych od produkcyjnych.'
        : 'SQL files define the schema, policies controlling access to individual rows, and isolation between demo and production data.',
      probe: pl
        ? 'Czy w grze powstał już lead? null oznacza brak rekordu.'
        : 'Has the game created a lead? null means there is no record yet.',
    },
    {
      icon: Workflow,
      name: pl ? 'Logika biznesowa' : 'Business logic',
      short: pl ? 'Reguły' : 'Rules',
      title: pl ? 'Wspólne reguły uprawnień' : 'Shared permission rules',
      tech: 'TypeScript · Vitest',
      anchor: 'Logika ról jest scentralizowana',
      detail: pl
        ? 'Wspólne funkcje sprawdzają role i uprawnienia. Starsze nazwy też działają. System rozpoznaje „sales” jako handlowca i „manager” jako menadżera.'
        : 'Shared functions handle roles and permissions, including older role names. For example, “sales” maps to a sales rep and “manager” to a team manager.',
      probe: pl
        ? 'Czy pewność klasyfikacji osiąga próg gry? Ręczna decyzja jest niezależna.'
        : 'Does confidence meet the game threshold? Manual review is separate.',
    },
    {
      icon: Webhook,
      name: pl ? 'Webhooki' : 'Webhooks',
      short: pl ? 'Hooki' : 'Hooks',
      title: pl ? 'Przekazywanie zdarzeń' : 'Event delivery',
      tech: pl ? 'KSeF · podgląd danych faktury' : 'KSeF · invoice data preview',
      anchor: 'Podgląd paczki/payloadu KSeF',
      detail: pl
        ? 'W B-CRM Demo można sprawdzić dane faktury bez wysyłania ich do KSeF. Publiczny opis projektu nie potwierdza obsługi webhooków.'
        : 'B-CRM Demo previews invoice data without sending it to the Polish e-invoicing system. The public case study does not confirm webhook support.',
      probe: pl
        ? 'Wybierz wiadomość, by zobaczyć jej etap w przykładowym webhooku. Nic nie jest wysyłane.'
        : 'Pick a message to preview its stage in a sample webhook. Nothing is sent.',
    },
  ]
}

// Keep each displayed TypeScript example alongside its read-only evaluation.
// No dynamic code execution, database calls or network requests.
function inspect(game: Game, msg: Message, node: number) {
  switch (node) {
    case 1: {
      const field = msg.channel === 'form' ? game.mapping : 'email'
      return {
        code: `const field = msg.channel === 'form'
  ? game.mapping : 'email'
return { field, value:
  msg.payload[field] ?? null }`,
        result: { field, value: msg.payload[field] ?? null },
      }
    }
    case 2:
      return {
        code: `return msg.lead ? {
  id: msg.id,
  owner: msg.owner ?? null,
  task: msg.task
} : null`,
        result: msg.lead ? { id: msg.id, owner: msg.owner ?? null, task: msg.task } : null,
      }
    case 3:
      return {
        code: `const confidence = msg.confidence
const threshold = game.threshold
return { confidence, threshold,
  pass: confidence >= threshold }`,
        result: {
          confidence: msg.confidence,
          threshold: game.threshold,
          pass: msg.confidence >= game.threshold,
        },
      }
    case 4:
      return {
        code: `return {
  event: 'message.snapshot',
  id: msg.id,
  stage: msg.stage
}`,
        result: { event: 'message.snapshot', id: msg.id, stage: msg.stage },
      }
    default:
      return {
        code: `const badge = msg.fault?.code ??
  (msg.done ? 'closed' : msg.stage)
return { id: msg.id, badge }`,
        result: { id: msg.id, badge: msg.fault?.code ?? (msg.done ? 'closed' : msg.stage) },
      }
  }
}

export default function Developer({ game, pl, node, setNode }: Props) {
  const [picked, setPicked] = useState<number>()
  const layers = architecture(pl)
  const layer = layers[node] ?? layers[0]
  const msg =
    game.messages.find((m) => m.id === picked) ?? game.messages.find((m) => m.fault) ?? game.messages[0]
  const probe = msg && inspect(game, msg, node)

  return (
    <div className="dv">
      <nav className="dv-nav" aria-label={pl ? 'Warstwy systemu' : 'System layers'}>
        {layers.map(({ icon: Icon, name, short }, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={i === node}
            title={name}
            aria-label={short === name ? name : short + ' · ' + name}
            onClick={() => setNode(i)}
          >
            <Icon size={18} />
            {short}
          </button>
        ))}
      </nav>
      <section className="dv-doc" aria-live="polite">
        <div className="dv-row">
          <span className="dv-kicker">
            <FileCheck2 size={15} />
            B-CRM DEMO
          </span>
          <a href={study + '#:~:text=' + encodeURIComponent(layer.anchor)} target="_blank" rel="noreferrer">
            {pl ? 'Źródło' : 'Source (PL)'}
          </a>
        </div>
        <h3>{layer.title}</h3>
        <p>{layer.detail}</p>
        <div className="dv-tech">{layer.tech}</div>
      </section>
      <section className="dv-local">
        <div className="dv-row">
          <span className="dv-kicker">
            <FlaskConical size={15} />
            {pl ? 'Gra · symulacja lokalna' : 'Game · local simulation'}
          </span>
          <Braces size={16} />
        </div>
        {probe ? (
          <>
            <label className="dv-picker">
              <select
                aria-label={pl ? 'Wiadomość w grze' : 'Game message'}
                value={msg.id}
                onChange={(e) => setPicked(Number(e.target.value))}
              >
                {game.messages.map((m) => (
                  <option key={m.id} value={m.id}>
                    #{m.id} · {m.name} / {m.channel}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} />
            </label>
            <p>{layer.probe}</p>
            <div className="dv-sample">
              <pre>
                <code>
                  {probe.code.split('\n').map((line, i) => (
                    <span className="dv-line" key={i}>
                      <span aria-hidden="true">{i + 1}</span>
                      <span>{line}</span>
                    </span>
                  ))}
                </code>
              </pre>
              <output aria-live="polite">
                <ChevronsRight aria-hidden="true" size={16} />
                <code>{JSON.stringify(probe.result, null, 2)}</code>
              </output>
            </div>
          </>
        ) : (
          <p>{pl ? 'Brak wiadomości w tym scenariuszu.' : 'No messages in this scenario.'}</p>
        )}
      </section>
      <a className="dv-link" href="https://demo-crm.bernecki.dev/login" target="_blank" rel="noreferrer">
        {pl ? 'Zobacz aplikację B-CRM Demo' : 'Open the B-CRM Demo app'}
      </a>
    </div>
  )
}
