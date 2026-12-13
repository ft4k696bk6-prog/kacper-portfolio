import { experiencePath } from '../routes'
import { useState, type ReactNode } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  SquareCode,
  BookOpen,
  Layers3,
  History,
  RotateCcw,
  Globe2,
  ChartNoAxesCombined,
  FileText,
  CodeXml,
  FlaskConical,
} from 'lucide-react'
import { gallery, screens } from './gallery'
import { architecture, lab } from './knowledge'
import type { Context, Task, Text } from './Early'
import { Ledger, walletName } from './Early'
import { compareTrials, rerunDebug, showCustomers } from './Later'
export type Area = 'play' | 'map' | 'gallery' | 'lab' | 'dev'
export const missions = [
  'Build Your Card',
  'One Scan',
  'The First Stamp',
  'Loyalty Economics',
  'The Invisible Radius',
  'Update Every Wallet',
  'Debug the Wallet',
]
export function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="cd-out" href={href} target="_blank" rel="noreferrer">
      {children}
      <ExternalLink size={16} />
    </a>
  )
}
function Study({ en, initial }: { en: boolean; initial: number }) {
  const topics = lab(en)
  const [i, choose] = useState(initial)
  const topic = topics[i]
  return (
    <>
      <select aria-label={en ? 'Topic' : 'Temat'} value={i} onChange={(e) => choose(+e.target.value)}>
        {topics.map((o, k) => (
          <option value={k} key={k}>
            {o.title}
          </option>
        ))}
      </select>
      {(['apple', 'google'] as const).map((w) => (
        <article key={w}>
          <h3>{walletName(w)}</h3>
          <p>{topic[w]}</p>
          {topic[w === 'apple' ? 'appleSnippet' : 'googleSnippet'] && (
            <>
              <small>{en ? 'Cardevo code · excerpt' : 'Kod Cardevo · fragment'}</small>
              <pre>{topic[w === 'apple' ? 'appleSnippet' : 'googleSnippet']}</pre>
            </>
          )}
          <Out href={w === 'apple' ? topic.appleUrl : topic.googleUrl}>
            {en ? 'Documentation' : 'Dokumentacja'}
          </Out>
          {i === 0 && (
            <figure>
              <img loading="lazy" src={screens[w]} alt={walletName(w)} />
              <figcaption>
                <Out href={w === 'apple' ? screens.appleSource : screens.googleSource}>
                  {en ? 'Vendor example' : 'Wzór z dokumentacji'} · {walletName(w)}
                </Out>
                {w === 'google' && <Out href={screens.googleLicense}>CC BY 4.0</Out>}
              </figcaption>
            </figure>
          )}
        </article>
      ))}
    </>
  )
}
function NodeDetails({ en, i, inspect }: { en: boolean; i: number; inspect: (k: number) => void }) {
  const ns = architecture(en),
    node = ns[i]
  return (
    <>
      <small>{node.status}</small>
      <h3>{node.tech}</h3>
      <p>{node.problem}</p>
      <p>{node.role}</p>
      <h4>{en ? 'Data flow' : 'Przepływ danych'}</h4>
      <p>{node.flow}</p>
      <div className="cd-wrap">
        {node.links.map((key) => {
          const idx = ns.findIndex((n) => n.id === key)
          return (
            <button key={key} onClick={() => inspect(idx)}>
              {ns[idx].title}
            </button>
          )
        })}
      </div>
      {node.snippet && (
        <>
          <h4>{en ? 'Cardevo code · excerpt' : 'Kod Cardevo · fragment'}</h4>
          <pre>{node.snippet}</pre>
        </>
      )}
      <h4>{en ? 'Game example · JSON' : 'Przykład gry · JSON'}</h4>
      <pre>{JSON.stringify(JSON.parse(node.payload), null, 2)}</pre>
      <Out href={node.url}>{en ? 'Product and documentation' : 'Produkt i dokumentacja'}</Out>
    </>
  )
}
export function Project({ t, go }: { t: Text; go: (a: Area) => void }) {
  return (
    <>
      <img className="cd-logo" src="/cardevo-lockup.svg" alt="Cardevo" />
      <h3>Don’t build another app. Build a reason to return.</h3>
      <p>
        {t(
          'Kacper Bernecki tworzy Cardevo, platformę do wydawania i aktualizowania kart w Apple Wallet i Google Wallet. Klient dodaje kartę z linku lub kodu QR.',
          'Kacper Bernecki builds Cardevo, a platform for issuing and updating passes in Apple Wallet and Google Wallet. Customers use a link or QR code to save a pass.',
        )}
      </p>
      <Out href="https://cardevo.pl/">{t('Zobacz prawdziwe Cardevo', 'Visit Cardevo')}</Out>
      <div className="cd-pair">
        <button onClick={() => go('dev')}>
          <CodeXml />
          {t('Architektura', 'Architecture')}
        </button>
        <button onClick={() => go('lab')}>
          <FlaskConical />
          Wallet Lab
        </button>
      </div>
      <p>
        {t(
          'Luma Café, klienci, transakcje, wyniki i reakcje telefonów są elementami lokalnej symulacji. Podglądy ilustrują działanie portfeli. Wygląd na urządzeniu zależy od systemu.',
          'Luma Café, guests, transactions, results and phone responses belong to a local simulation. The previews illustrate how Wallet works. Actual layouts depend on the device.',
        )}
      </p>
      {(['wallet', 'showcase', 'staff'] as const).map((w, i) => (
        <figure key={w}>
          <img loading="lazy" src={screens[w]} alt={w} />
          <figcaption>
            <Out
              href={
                screens[w === 'wallet' ? 'walletSource' : w === 'showcase' ? 'showcaseSource' : 'staffSource']
              }
            >
              {
                [
                  'Cardevo · Coffee Club',
                  t('Realizacja Cardevo', 'Cardevo example'),
                  'Cardevo Obsługa · App Store',
                ][i]
              }
            </Out>
          </figcaption>
        </figure>
      ))}
      <a className="cd-out" href={t('/', '/en')}>
        <FileText />
        {t('Portfolio Kacpra', 'Kacper’s portfolio')}
      </a>
    </>
  )
}
export function explore(
  p: Context,
  area: Area,
  idx: number,
  pick: (idx: number) => void,
  go: (a: Area) => void,
  reset: () => void,
) {
  const { game: g, en, detail, close } = p
  const t: Text = (pl, eng) => (en ? eng : pl)
  function study(i: number) {
    detail('Wallet Lab', <Study en={en} initial={i} />)
  }
  function inspect(i: number) {
    pick(i)
    detail(architecture(en)[i].title, <NodeDetails key={i} en={en} i={i} inspect={inspect} />)
  }
  function pager(names: string[]) {
    const n = names.length
    return (
      <div className="cd-line cd-pager">
        <button aria-label={t('Wstecz', 'Previous')} onClick={() => pick((idx + n - 1) % n)}>
          <ChevronLeft />
        </button>
        <button
          onClick={() =>
            detail(
              t('Wybierz pozycję', 'Choose an item'),
              <div className="cd-list">
                {names.map((name, j) => (
                  <button
                    key={j}
                    aria-pressed={idx === j}
                    onClick={() => {
                      pick(j)
                      close()
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>,
            )
          }
        >
          {idx + 1} / {n}
        </button>
        <button aria-label={t('Dalej', 'Next')} onClick={() => pick((idx + 1) % n)}>
          <ChevronRight />
        </button>
      </div>
    )
  }
  function summary() {
    const trial = g.trials[g.chosen]
    if (!trial) return
    const faults = en
      ? {
          network: 'Connection',
          validation: 'Amount',
          queue: 'Update queue',
          duplicate: 'Duplicate ID',
          card: 'Pass ID',
        }
      : {
          network: 'Połączenie',
          validation: 'Kwota',
          queue: 'Kolejka aktualizacji',
          duplicate: 'Duplikat ID',
          card: 'Numer karty',
        }
    detail(
      'Make Them Come Back',
      <>
        <small>{t('Rozdział ukończony · wyniki symulacji', 'Chapter complete · simulated results')}</small>
        <h3>{g.program.name}</h3>
        <p>
          {g.program.goal} × {g.rules.price} zł · {g.program.reward}
          <br />
          {t('Wariant', 'Variant')} {g.chosen ? 'B' : 'A'} · {g.geo.entries} ×{' '}
          {t('wejście w strefę', 'zone entry')} · Wallet v{g.version}
        </p>
        <div className="cd-line">
          <strong>
            {trial.stats.visits} {t('wizyt', 'visits')}
          </strong>
          <strong>
            {trial.stats.rewards} {t('nagród', 'rewards')}
          </strong>
          <strong>
            {t('Marża', 'Margin')} {trial.stats.margin.toFixed(2)} zł
          </strong>
        </div>
        <button onClick={() => compareTrials(p)}>
          <ChartNoAxesCombined />
          {t('Porównaj wyniki', 'Compare results')}
        </button>
        <button onClick={() => showCustomers(p)}>
          <Layers3 />
          {t('Karty klientów', 'Customer passes')}
        </button>
        <p>
          {t('Usunięte usterki', 'Resolved incidents')} · {g.solved.map((k) => faults[k]).join(', ')}
        </p>
        <p>
          {t(
            'W grze prześledzisz pracę systemów .NET, PostgreSQL, APNs i Google Wallet API. Cardevo Kacpra Berneckiego wykorzystuje je do obsługi cyfrowych kart.',
            'Follow .NET, PostgreSQL, APNs and Google Wallet API at work. Kacper Bernecki’s Cardevo uses them to manage digital passes.',
          )}
        </p>
        <Out href="https://cardevo.pl/">{t('Zobacz prawdziwe Cardevo', 'Visit Cardevo')}</Out>
        <div className="cd-list">
          <button onClick={() => go('dev')}>
            <SquareCode />
            {t('Zobacz architekturę', 'View architecture')}
          </button>
          <button onClick={() => go('lab')}>
            <BookOpen />
            {t('Przeglądaj technologie', 'Explore technologies')}
          </button>
          <button onClick={() => rerunDebug(p)}>{t('Inny incydent', 'Another incident')}</button>
          <button onClick={reset}>
            <RotateCcw />
            {t('Zagraj ponownie', 'Play again')}
          </button>
          <a href={experiencePath}>
            <Globe2 />
            Bernecki World
          </a>
          <a href="/b-crm/">B-CRM</a>
        </div>
      </>,
    )
  }
  function logs() {
    detail(
      t('Dziennik zdarzeń', 'Event log'),
      <>
        {g.version > 0 && g.customers[0].cardId && (
          <button onClick={() => detail(t('Transakcje', 'Transactions'), <Ledger game={g} en={en} />)}>
            <History />
            {t('Transakcje', 'Transactions')}
          </button>
        )}
        {g.logs.length === 0 && <p>{en ? g.last.en : g.last.pl}</p>}
        {g.logs
          .slice()
          .reverse()
          .map((e) => (
            <div key={e.seq} className="cd-line">
              <code style={!e.ok ? { color: '#ffad81' } : {}}>
                {e.seq} · {e.code}
              </code>
              <span>{en ? e.en : e.pl}</span>
            </div>
          ))}
      </>,
    )
  }
  function task(): Task {
    if (area === 'gallery') {
      const c = gallery[idx]
      return {
        title: en ? c.en : c.pl,
        hint: en ? c.descriptionEn : c.description,
        action: t('Zobacz zastosowanie', 'View example'),
        run: () =>
          detail(
            en ? c.en : c.pl,
            <>
              <small>
                {c.verified
                  ? 'Cardevo · ' + t('oficjalny projekt', 'official design')
                  : t('Wizualizacja w grze', 'In-game illustration')}
              </small>
              {c.example && <img src={c.example} alt={c.en} />}
              {c.art && (
                <details className="cd-art">
                  <summary>{t('Obejrzyj warstwy projektu', 'See design layers')}</summary>
                  {c.logo && <img src={c.logo} alt={t('Znak', 'Logo')} />}
                  <img src={c.art} alt={t('Grafika karty', 'Pass artwork')} />
                </details>
              )}
              <p>{en ? c.descriptionEn : c.description}</p>
              <Out href={c.source || 'https://cardevo.pl/'}>Cardevo</Out>
            </>,
          ),
        controls: pager(gallery.map((c) => (en ? c.en : c.pl))),
        progress: (idx + 1) / gallery.length,
      }
    }
    if (area === 'lab') {
      const topics = lab(en)
      return {
        title: topics[idx].title,
        hint: t('Porównaj Apple Wallet i Google Wallet.', 'Compare Apple Wallet and Google Wallet.'),
        action: t('Porównaj rozwiązania', 'Compare platforms'),
        run: () => study(idx),
        controls: pager(topics.map((a) => a.title)),
        progress: (idx + 1) / topics.length,
      }
    }
    if (area === 'dev') {
      const ns = architecture(en)
      return {
        title: ns[idx].title,
        hint: ns[idx].tech,
        controls: pager(ns.map((n) => n.title)),
        action: t('Zbadaj węzeł', 'Inspect node'),
        run: () => inspect(idx),
        progress: (idx + 1) / ns.length,
      }
    }
    if (area === 'map')
      return {
        title: 'Luma Café',
        hint: t('Obróć miasto lub wybierz miejsce.', 'Rotate the city or choose a destination.'),
        controls: (
          <div className="cd-pair">
            <a href={experiencePath}>Bernecki World</a>
            <a href="/b-crm/">B-CRM</a>
          </div>
        ),
        action: t('Wróć do gry', 'Resume game'),
        run: () => go('play'),
        progress: 1,
      }
    return {
      title: 'Make Them Come Back',
      hint: t(
        'Twoja kawiarnia działa. Wszystkie karty są aktualne.',
        'Your café is running. All passes are up to date.',
      ),
      controls: (
        <div className="cd-pair">
          <button onClick={() => rerunDebug(p)}>{t('Inna usterka', 'New fault')}</button>
          <button onClick={() => compareTrials(p)}>{t('Wyniki A/B', 'Results A/B')}</button>
        </div>
      ),
      action: t('Zobacz podsumowanie', 'View summary'),
      run: summary,
      progress: 1,
    }
  }
  return { task, logs, summary, inspect, study }
}
