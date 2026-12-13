import { useState } from 'react'
import { ChevronDown, FlaskConical, ShieldCheck, ShieldX, Waypoints } from 'lucide-react'
import { evidence, labels, sources } from './evidence'
import './evidence.css'
export { layers } from './evidence'

function Link({ href, label }: { href: string; label: string }) {
  return (
    <a className="op-link" target="_blank" rel="noopener noreferrer" href={href}>
      {label}
    </a>
  )
}
function Project({ en }: { en: boolean }) {
  const t = (pl: string, eng: string) => (en ? eng : pl)
  return (
    <div className="op-record">
      <span className="op-label">
        <Waypoints size={16} />
        Bernecki World · 05
      </span>
      <h3>The Orchestrator</h3>
      <p>
        {t(
          'B-AI to projekt własny Kacpra Berneckiego rozwijający B-Code. Pomaga organizować pracę przy Cardevo, StarCars, Re-Energy System i Bernecki.dev.',
          'B-AI is Kacper Bernecki’s own project, building on B-Code. It supports work across Cardevo, StarCars, Re-Energy System and Bernecki.dev.',
        )}
      </p>
      <section>
        <h4>{t('Co sprawdzono w B-AI', 'What B-AI tests confirmed')}</h4>
        <p>
          {t(
            'Częściowy odczyt Gmaila i wiadomości prywatnych, zapis szkicu odpowiedzi i czterech szkiców postów, podgląd oferty PDF oraz rozpoznanie ponowionego zlecenia. Test tego zlecenia zakończył się błędem dostępu do modelu.',
            'Partial Gmail and DM reads, saving one reply draft and four post drafts, a PDF quote preview and detecting a repeated job. That job failed during execution because model access was unavailable.',
          )}
        </p>
        <Link href={sources.bai} label={t('B-AI · opis i demo', 'B-AI · case study and demo')} />
      </section>
      <section>
        <h4>{t('A4G · osobny kontekst', 'A4G · separate context')}</h4>
        <p>
          {t(
            'A4G opisuje analizę danych sprzedaży, ERP i e-commerce pod kątem marży, klientów i zapasów. Dostępne źródła nie potwierdzają powiązania z B-AI ani autorstwa Kacpra. W grze nie ma połączenia z A4G.',
            'A4G describes analyzing sales, ERP and e-commerce data for margins, customer retention and inventory. Available sources do not establish a connection to B-AI or authorship by Kacper. The game has no A4G connection.',
          )}
        </p>
        <Link href={sources.a4g} label="A4G · a4g.io" />
      </section>
      <details>
        <summary>
          {t('Kompetencje i realizacje', 'Skills and delivered work')}
          <ChevronDown />
        </summary>
        <p>
          {t(
            'Projekt B-AI opisuje routing modeli, zarządzanie zadaniami i kontrolę kreacji. W innych realizacjach Kacper wdrożył przydzielanie zgłoszeń w Re-Energy przez B-CRM i automatyzację planowania postów Cardevo. Publiczny demonstrator B-CRM pokazuje interfejsy, role, walidację po stronie serwera i dostęp do danych.',
            'The B-AI design covers model routing, task management and creative review. Other work includes lead distribution in B-CRM for Re-Energy and automated Cardevo post planning. The public B-CRM demo shows interfaces, roles, server validation and data access.',
          )}
        </p>
        <div className="op-sources">
          <Link href={sources.portfolio} label="Bernecki.dev" />
          <Link href={sources.crm} label="B-CRM" />
        </div>
      </details>
      <section className="op-demo">
        <h4>
          <FlaskConical size={17} />
          {t('Symulacja lokalna', 'Local simulation')}
        </h4>
        <p>
          {t(
            'Ośmiu agentów, graf wykonania, ich wspólny CRM, reklamy i awarie to scenariusze gry. Reguły symulują decyzje AI na fikcyjnych danych. Aplikacja nie wysyła wiadomości, nie publikuje postów ani nie wydaje środków.',
            'The eight agents, execution graph, shared CRM, ads and outages are game scenarios. Rules simulate AI decisions on fictional data. The game sends no messages, publishes no posts and spends no money.',
          )}
        </p>
        <span className="op-tech">React · TypeScript · Three.js · WebGL</span>
      </section>
    </div>
  )
}

function TryCall({ en }: { en: boolean }) {
  const t = (pl: string, eng: string) => (en ? eng : pl)
  const [target, pick] = useState('cardevo')
  const [tested, run] = useState(false)
  const drafts = ['cardevo', 'energy', 'cardevo', 'cardevo']
  const allowed = target === 'cardevo'
  return (
    <section className="op-demo">
      <h4>{t('Próba lokalna · profil Cardevo', 'Local test · Cardevo profile')}</h4>
      <p>{t('Policz fikcyjne szkice wybranej marki.', 'Count sample drafts for the selected brand.')}</p>
      <div className="op-choices">
        {['cardevo', 'energy'].map((value, index) => (
          <button
            type="button"
            aria-pressed={target === value}
            onClick={() => {
              pick(value)
              run(false)
            }}
            key={value}
          >
            {index ? 'Re-Energy' : 'Cardevo'}
          </button>
        ))}
      </div>
      <button className="op-test" type="button" onClick={() => run(true)}>
        {t('Sprawdź zakres', 'Check scope')}
      </button>
      <div role="status">
        {tested && (
          <p className="op-result">
            {allowed ? <ShieldCheck /> : <ShieldX />}
            {allowed
              ? t('Liczba szkiców', 'Draft count') + ' · ' + drafts.filter((b) => b === target).length
              : t(
                  'Żądanie zatrzymane przed odczytem. Profil Cardevo nie ma dostępu do tej marki.',
                  'Stopped before reading. The Cardevo profile lacks access to that brand.',
                )}
          </p>
        )}
      </div>
    </section>
  )
}

export default function Evidence({ en, id }: { en: boolean; id: string }) {
  const row = evidence[id]
  const t = (pl: string, eng: string) => (en ? eng : pl)
  if (id === 'project' || !row) return <Project en={en} />
  const status = row.status
  const link =
    status === 'protocol'
      ? id === 'list' || id === 'call' || id === 'result'
        ? sources.tools
        : sources.mcp
      : status === 'crm'
        ? sources.crm
        : status === 'product'
          ? sources.portfolio
          : status === 'pilot' || status === 'design'
            ? sources.bai
            : null
  return (
    <div className="op-record">
      <span className="op-label" data-scope={status}>
        {labels[status][+en]} · {row.scope}
      </span>
      <h3>{row.name}</h3>
      <p>{row.body[+en]}</p>
      <section>
        <span className="op-label">{t('Przykładowy przepływ', 'Example flow')}</span>
        <div className="op-route">{row.route}</div>
      </section>
      {id === 'call' && <TryCall en={en} />}
      <details>
        <summary>
          {t('Przykład edukacyjny · JSON i kod', 'Learning example · JSON and code')}
          <ChevronDown />
        </summary>
        <div className="op-example">
          <small>{t('Wejście', 'Input')}</small>
          <pre>{JSON.stringify(row.input, null, 2)}</pre>
          <small>{t('Wynik', 'Output')}</small>
          <pre>{JSON.stringify(row.output, null, 2)}</pre>
          <small>{t('JavaScript · ilustracja reguły', 'JavaScript · illustrative rule')}</small>
          <pre>{row.example}</pre>
        </div>
      </details>
      {status === 'protocol' && (
        <p className="op-footnote">
          {t(
            'Lekcja protokołu. Połączenie tego węzła z B-AI pozostaje niezweryfikowane.',
            'Protocol lesson. This node’s integration with B-AI is unverified.',
          )}
        </p>
      )}
      {link && (
        <Link
          href={link}
          label={
            status === 'protocol'
              ? t('Dokumentacja MCP', 'MCP documentation')
              : status === 'crm'
                ? 'B-CRM · Case study'
                : status === 'product'
                  ? 'Bernecki.dev'
                  : 'B-AI · Case study'
          }
        />
      )}
    </div>
  )
}
