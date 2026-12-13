import { useState, type ReactNode } from 'react'
import {
  BadgeCheck,
  ShieldCheck,
  AlertTriangle,
  Pencil,
  Check,
  CalendarClock,
  ChevronDown,
  ArrowRight,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react'
import { Sheet } from './Sheet'
import {
  adFault,
  adMetrics,
  adRevision,
  approveAds,
  approvePosts,
  approved,
  approvedAds,
  businesses,
  channels,
  dispatchPosts,
  editAd,
  editPost,
  generate,
  issues,
  names,
  profiles,
  ready,
  recommend,
  rejectAds,
  rejectPosts,
  required,
  reviewAds,
  reviewPosts,
  selectAd,
  selectPost,
  shapes,
  sumBudget,
  type Business,
  type Campaign,
  type Post,
  type PostError,
  type StudioState,
} from './studio'
import './studio.css'

type Props = {
  en: boolean
  mission: number
  value: StudioState
  onChange: (v: StudioState) => void
  done: () => void
}
const assets: Record<Business, [string, string]> = {
  cardevo: ['/cardevo/luma.webp', '/cardevo-lockup.svg'],
  starcars: ['/star/showroom.jpg', '/star/brand/logo.svg'],
  energy: ['/grid/dusk.jpg', '/grid/logo.png'],
  dev: ['/operations.webp', '/mark.svg'],
}
const copy = (en: boolean) => (pl: string, eng: string) => (en ? eng : pl)
type T = ReturnType<typeof copy>
const err = (code: PostError, t: T) =>
  ({
    owner: t('Profil należy do innej marki.', 'Profile belongs to another brand.'),
    logo: t('Logo nie pasuje do marki.', 'Logo does not match the brand.'),
    format: t('Ten brief wymaga pionowej relacji.', 'This brief needs a vertical story.'),
    ratio: t('Kadr nie pasuje do formatu.', 'Crop does not match the format.'),
    time: t('Wybierz termin po zegarze gry.', 'Choose a date after the simulation clock.'),
    text: t('Brakuje treści publikacji.', 'Post copy is empty.'),
    duplicate: t('Wpis już jest w historii.', 'Already published locally.'),
  })[code]
const time = (d: string) => d.slice(8, 10) + '.' + d.slice(5, 7) + ' · ' + d.slice(11, 16)
function Pick({
  title,
  value,
  options,
  change,
}: {
  title: string
  value: string
  options: [string, string][]
  change: (v: string) => void
}) {
  return (
    <label>
      {title}
      <select value={value} onChange={(e) => change(e.target.value)}>
        {options.map(([id, n]) => (
          <option key={id} value={id}>
            {n}
          </option>
        ))}
      </select>
    </label>
  )
}
function Slider({
  title,
  value,
  min,
  max,
  change,
}: {
  title: string
  value: number
  min: number
  max: number
  change: (v: number) => void
}) {
  return (
    <label className="om-sl">
      <span>
        {title}
        <b>{value}</b>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        step={max > 60 ? 10 : 1}
        onChange={(e) => change(+e.target.value)}
      />
    </label>
  )
}
function Logo({ id }: { id: Business }) {
  return <img className={'om-logo om-' + id} alt={names[id]} src={assets[id][1]} />
}
function Preview({ post: p }: { post: Post }) {
  return (
    <div className="om-image" style={{ aspectRatio: p.ratio.replace(':', ' / ') }}>
      <img src={assets[p.owner][0]} alt={names[p.owner]} />
      <Logo id={p.logo} />
    </div>
  )
}
function Disclosure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details>
      <summary>
        {label}
        <ChevronDown />
      </summary>
      {children}
    </details>
  )
}
function Stage({
  children,
  disabled = false,
  run,
}: {
  children: ReactNode
  disabled?: boolean
  run: () => void
}) {
  return (
    <button disabled={disabled} onClick={run} className="oa-main oa-stick om-next">
      {children}
    </button>
  )
}
function Nav({
  items,
  open,
  index,
  badges,
  checked,
}: {
  items: Business[]
  open: (i: number) => void
  index: number
  badges: (string | null)[]
  checked: boolean
}) {
  return (
    <div className="om-nav">
      {items.map((id, i) => (
        <button
          aria-pressed={i === index}
          aria-label={names[id] + ' ' + (i + 1)}
          key={i}
          onClick={() => open(i)}
        >
          <Logo id={id} />
          {checked && <i className={badges[i] ? 'om-bad' : ''} />}
        </button>
      ))}
    </div>
  )
}
function StudioHistory({ s, m, t }: { s: StudioState; m: number; t: T }) {
  const rows = s.audit.filter((x) => x.mission === m)
  if (!rows.length) return null
  return (
    <Disclosure label={t('Ślad wykonania', 'Execution trace') + ' · ' + rows.length}>
      <div className="om-trace">
        {rows
          .slice()
          .reverse()
          .map((e) => (
            <p key={e.n} data-error={e.errors > 0}>
              <span>{'#' + e.n + ' · ' + names[e.business]}</span>
              <b>
                {e.action} · {e.cost} {t('j.', 'u.')}
              </b>
            </p>
          ))}
      </div>
    </Disclosure>
  )
}
function Media({
  value: s,
  onChange: set,
  en,
}: {
  value: StudioState
  onChange: (s: StudioState) => void
  en: boolean
}) {
  const t = copy(en),
    p = s.posts[s.selected],
    isChecked = ready(s),
    inQueue = approved(s),
    sent = !!s.published.length
  const qa = s.audit.some((e) => e.mission === 5 && e.action.startsWith('qa.'))
  const blockers = issues(s)
  const error = blockers[s.selected]
  const write = (d: Partial<Omit<Post, 'owner'>>) => set(editPost(s, d))
  const brands = businesses.map((id): [string, string] => [id, names[id]])
  function repair() {
    if (error === 'ratio') write({ ratio: required(p) })
    if (error === 'format') write({ format: 'story', ratio: '9:16' })
    if (error === 'owner' || error === 'logo') write({ logo: p.owner, account: p.owner })
    if (error === 'text') write({ text: generate(p) })
    if (error === 'time') write({ when: '2030-05-04T10:00' })
  }
  if (isChecked || sent)
    return (
      <div className="om-body">
        <div className="om-highlight">
          <ShieldCheck />
          <b>
            {sent
              ? t('Opublikowano lokalnie', 'Published locally')
              : inQueue
                ? t('Zaplanowano w grze', 'Scheduled locally')
                : t('QA zatwierdził cztery szkice', 'Four drafts passed QA')}
          </b>
        </div>
        <p>
          {sent
            ? t('Zegar gry', 'Game clock') + ' · ' + time(s.clock)
            : t('Dotknij wpisu, by sprawdzić treść.', 'Tap a post to review the copy.')}
        </p>
        {(sent ? s.published : s.posts).map((row) => (
          <details key={row.owner} className="om-summary">
            <summary>
              <Preview post={row} />
              <div>
                <b>{names[row.owner]}</b>
                <span>
                  {row.channel} · {row.language.toUpperCase()} · {row.ratio}
                </span>
                <span>{time(row.when)}</span>
              </div>
              <ChevronDown />
            </summary>
            <p>{row.text}</p>
          </details>
        ))}
        {(sent || inQueue) && <StudioHistory s={s} m={5} t={t} />}
        {!sent && (
          <button className="om-edit" onClick={() => set(rejectPosts(s))}>
            <Pencil />
            {t('Wróć do szkiców', 'Back to drafts')}
          </button>
        )}
      </div>
    )
  return (
    <div className="om-body">
      <Nav
        items={s.posts.map((a) => a.owner)}
        index={s.selected}
        open={(i) => set(selectPost(s, i))}
        badges={blockers}
        checked={qa}
      />
      <div className="om-line">
        <b>{names[p.owner]}</b>
        <span>{profiles[p.owner].audience[+en]}</span>
      </div>
      <div className="om-card" aria-live="polite">
        <Preview post={p} />
        <div>
          <small>
            {p.channel} · {p.ratio}
          </small>
          <p>{p.text}</p>
        </div>
      </div>
      {qa && error && (
        <div className="om-alert" role="alert">
          <strong>
            <AlertTriangle />
            {err(error, t)}
          </strong>
          <button className="om-repair" onClick={repair}>
            {error === 'ratio'
              ? t('Zmień kadr na ', 'Set crop to ') + required(p)
              : t('Dopasuj do briefu', 'Match the brief')}
          </button>
        </div>
      )}
      {qa && !error && (
        <div className="om-highlight">
          <Check />
          {t('Szkic gotowy do kontroli', 'Draft ready for review')}
        </div>
      )}
      <div className="om-fields">
        <Pick
          title={t('Kanał', 'Platform')}
          value={p.channel}
          options={channels.map((c) => [c, c])}
          change={(ch) => write({ channel: ch as Post['channel'] })}
        />
        <Pick
          title={t('Format', 'Format')}
          value={p.format}
          options={[
            ['feed', t('Post', 'Post')],
            ['story', t('Relacja', 'Story')],
            ['wide', t('Poziomy', 'Landscape')],
          ]}
          change={(f) => write({ format: f as Post['format'] })}
        />
      </div>
      <Disclosure label={t('Temat, język i styl', 'Topic, language and tone')}>
        <Pick
          title={t('Temat', 'Topic')}
          value={String(p.topic)}
          options={profiles[p.owner].ideas.map((a, i) => [String(i), a[+en]])}
          change={(i) => write({ topic: +i as 0 | 1 })}
        />
        <div className="om-fields">
          <Pick
            title={t('Język', 'Language')}
            value={p.language}
            options={[
              ['pl', 'PL'],
              ['en', 'EN'],
            ]}
            change={(v) => write({ language: v as Post['language'] })}
          />
          <Pick
            title={t('Styl', 'Tone')}
            value={p.tone}
            options={[
              ['guide', t('Porada', 'Advice')],
              ['invite', t('Zaproszenie', 'Invitation')],
            ]}
            change={(s) => write({ tone: s as Post['tone'] })}
          />
        </div>
        <label>
          {t('Szkic', 'Draft')}
          <textarea
            value={p.text}
            maxLength={360}
            rows={4}
            onChange={(e) => write({ text: e.target.value })}
          />
        </label>
      </Disclosure>
      <Disclosure label={t('Grafika i konto', 'Artwork and profile')}>
        <Pick
          title={t('Proporcje', 'Ratio')}
          value={p.ratio}
          options={shapes.map((k) => [k, k])}
          change={(r) => write({ ratio: r as Post['ratio'] })}
        />
        <div className="om-fields">
          <Pick
            title="Logo"
            value={p.logo}
            options={brands}
            change={(logo) => write({ logo: logo as Business })}
          />
          <Pick
            title={t('Konto', 'Profile')}
            value={p.account}
            options={brands}
            change={(account) => write({ account: account as Business })}
          />
        </div>
        <p>{t('Proporcje dotyczą tego briefu.', 'Aspect ratios reflect this brief.')}</p>
      </Disclosure>
      <Disclosure label={t('Termin', 'Schedule') + ' · ' + time(p.when)}>
        <label>
          {t('Zegar gry', 'Simulation clock') + ' · ' + time(s.clock)}
          <input type="datetime-local" value={p.when} onChange={(e) => write({ when: e.target.value })} />
        </label>
      </Disclosure>
      <p>
        {t(
          'Materiały demonstracyjne. Nic nie trafi na Twoje profile.',
          'Demo materials only. Nothing goes to your accounts.',
        )}
      </p>
    </div>
  )
}

function diagnosis(code: ReturnType<typeof adFault>, t: T) {
  if (!code) return t('Pomiar i CRM działają.', 'Tracking and CRM healthy.')
  return {
    limits: t('Sprawdź limity kosztów.', 'Check cost limits.'),
    audience: t('Wykluczono odbiorców. Zmień grupę docelową.', 'Audience excluded. Switch targeting.'),
    reach: t(
      'Mało leadów. Wybierz cel „Leady”, kreację z korzyścią i grupę lokalną.',
      'Few leads. Try Leads, benefit creative and local targeting.',
    ),
    twice: t(
      'Podwójne zliczanie. Włącz jedno zdarzenie na lead.',
      'Double counting. Record one event per lead.',
    ),
    lost: t('Brak pomiaru konwersji. Włącz zdarzenie.', 'Conversion signal missing. Enable tracking.'),
    crm: t('CRM pomija leady. Przywróć odbiór.', 'Missing leads in CRM. Reconnect it.'),
  }[code]
}
function adsTotal(ads: Campaign[]) {
  return ads.reduce((sum, c) => sum + adMetrics(c).received, 0)
}
function Ads({
  value: s,
  onChange: set,
  en,
}: {
  value: StudioState
  onChange: (s: StudioState) => void
  en: boolean
}) {
  const t = copy(en),
    r = s.proposal[s.adIndex],
    m = adMetrics(r),
    problem = adFault(r),
    read = !!s.adReview || approvedAds(s)
  const before = approvedAds(s) && s.previousAds ? s.previousAds : s.ads
  const budget = sumBudget(s.proposal),
    baseline = sumBudget(before)
  const write = (d: Partial<Omit<Campaign, 'owner'>>) => set(editAd(s, d))
  const showError = s.audit.filter((e) => e.mission === 6).at(-1)?.action === 'campaign.blocked'
  if (read)
    return (
      <div className="om-body">
        <div className="om-highlight">
          <ShieldCheck />
          <b>
            {approvedAds(s)
              ? t('Plan zatwierdzony', 'Plan approved')
              : t('Sprawdź zmiany budżetów', 'Check budget changes')}
          </b>
        </div>
        <p>{t('Jednostki i wyniki dotyczą wyłącznie gry.', 'All units and results are simulated.')}</p>
        <div className="om-line">
          <span>{t('Budżet · limit ', 'Budget · cap ') + s.cap}</span>
          <b>
            {baseline} → {budget}
          </b>
        </div>
        {s.proposal.map((a, i) => (
          <div className="om-campaign" key={i}>
            <Logo id={a.owner} />
            <div>
              <b>
                {names[a.owner]} · 0{i + 1}
              </b>
              <span>
                CRM · {adMetrics(before[i]).received} → {adMetrics(a).received}
              </span>
            </div>
            <b>
              {before[i].budget} → {a.budget}
            </b>
          </div>
        ))}
        {approvedAds(s) && <StudioHistory s={s} m={6} t={t} />}
        {!approvedAds(s) && (
          <button className="om-edit" onClick={() => set(rejectAds(s))}>
            <RotateCcw />
            {t('Odrzuć i cofnij', 'Reject and revert')}
          </button>
        )}
      </div>
    )
  return (
    <div className="om-body">
      <Nav
        items={s.ads.map((a) => a.owner)}
        open={(i) => set(selectAd(s, i))}
        index={s.adIndex}
        badges={s.proposal.map(adFault)}
        checked
      />
      <div className="om-line">
        <b>
          {names[r.owner]} · 0{s.adIndex + 1}
        </b>
        <span>
          {t('Plan demo', 'Demo plan')} · {budget}/{s.cap}
        </span>
      </div>
      <div className="om-metrics">
        {[
          [t('Odsłony', 'Views'), m.impressions],
          [t('Leady', 'Leads'), m.leads],
          [t('Sygnały', 'Events'), m.signals],
          ['CRM', m.received],
        ].map(([label, count]) => (
          <span key={label}>
            {label}
            <b>{Number(count).toLocaleString(en ? 'en-GB' : 'pl-PL')}</b>
          </span>
        ))}
      </div>
      <div className={problem || budget > s.cap ? 'om-alert' : 'om-highlight'} role="status">
        {problem || budget > s.cap ? <AlertTriangle /> : <Check />}
        {budget > s.cap
          ? t('Przekroczony limit. Zmniejsz budżet.', 'Over cap. Reduce spend.')
          : diagnosis(problem, t)}
      </div>
      {showError && <strong>{t('Kontrola zatrzymała plan.', 'Plan blocked.')}</strong>}
      <button className="om-recommend" onClick={() => set(recommend(s))}>
        <SlidersHorizontal />
        {t('Zastosuj 5 rekomendacji w szkicu', 'Apply 5 suggestions to draft')}
      </button>
      <div className="om-line">
        <span>{t('Leady w CRM · łącznie', 'Total CRM leads')}</span>
        <b>
          {adsTotal(s.ads)} → {adsTotal(s.proposal)}
        </b>
      </div>
      <Disclosure label={t('Budżet i koszt leada', 'Budget and lead cost')}>
        <Slider
          title={t('Budżet demo', 'Demo budget')}
          value={r.budget}
          min={50}
          max={400}
          change={(budget) => write({ budget })}
        />
        <Slider
          title={t('Założony koszt leada', 'Expected lead cost')}
          value={r.cost}
          min={5}
          max={50}
          change={(cost) => write({ cost })}
        />
      </Disclosure>
      <Disclosure label={t('Kreacja, cel i odbiorcy', 'Creative, goal and audience')}>
        <Pick
          title={t('Kreacja', 'Creative')}
          value={r.creative}
          options={[
            ['benefit', t('Korzyść', 'Benefit')],
            ['views', t('Widoczność', 'Visibility')],
          ]}
          change={(v) => write({ creative: v as Campaign['creative'] })}
        />
        <Pick
          title={t('Cel', 'Goal')}
          value={r.goal}
          options={[
            ['leads', t('Leady', 'Leads')],
            ['reach', t('Zasięg', 'Reach')],
          ]}
          change={(v) => write({ goal: v as Campaign['goal'] })}
        />
        <Pick
          title={t('Odbiorcy', 'Audience')}
          value={r.audience}
          options={[
            ['local', t('Lokalni', 'Local')],
            ['broad', t('Szeroka grupa', 'Broad')],
            ['excluded', t('Wykluczeni', 'Excluded')],
          ]}
          change={(v) => write({ audience: v as Campaign['audience'] })}
        />
      </Disclosure>
      <Disclosure label={t('Konwersje i CRM', 'Conversions and CRM')}>
        <Pick
          title={t('Sygnał konwersji', 'Conversion signal')}
          value={r.tracking}
          options={[
            ['once', t('Jeden na lead', 'One per lead')],
            ['lost', t('Wyłączony', 'Disabled')],
            ['twice', t('Podwójny', 'Double')],
          ]}
          change={(v) => write({ tracking: v as Campaign['tracking'] })}
        />
        <button onClick={() => write({ crm: !r.crm })} aria-pressed={r.crm}>
          CRM · {r.crm ? t('połączony', 'connected') : t('odłączony', 'offline')}
        </button>
      </Disclosure>
      <Disclosure label={t('Model symulacji', 'Simulation model')}>
        <p>
          {t(
            'Budżet podzielony przez koszt leada daje bazę. Mnożymy ją przez 10 kliknięć i 10% konwersji. Szeroka grupa lub kreacja zasięgowa zmniejsza jakość do 40% każda. Cel zasięgu daje ×1,5 kliknięcia i ×0,5 konwersji. Wykluczenie odbiorców zeruje wynik. Przyjmujemy 85 lub 280 odsłon na kliknięcie. Powyżej 2500 odsłon na lead QA zgłasza błąd. CRM usuwa powtórne sygnały. Rekomendacja przydziela po 80 j. na start, a potem dzieli resztę po 10 j. z preferencją dla niższego kosztu leada.',
            'Base = budget / cost per lead, with 10 clicks and 10% conversion. Broad targeting and visibility creative each scale quality by 0.4. Reach gives 1.5× clicks and 0.5× conversion. Excluded audiences yield zero. Each click costs 85 or 280 impressions. QA flags over 2,500 impressions per lead. CRM filters duplicates. The proposed allocation starts with 80 units per campaign and adds blocks of 10, favoring lower lead costs.',
          )}
        </p>
      </Disclosure>
    </div>
  )
}
export default function Studio({ en, mission, value: s, onChange: set, done }: Props) {
  const [isOpen, open] = useState(false)
  const t = copy(en),
    social = mission === 5,
    review = social ? ready(s) : !!s.adReview && s.adReview === adRevision(s),
    finished = social ? !!s.published.length : approvedAds(s)
  const queued = social && approved(s)
  const title = social ? t('Studio publikacji', 'Publishing studio') : t('Analiza reklam', 'Advertising')
  const recent = s.audit.at(-1)?.action
  const panelTitle =
    finished || queued
      ? title
      : review
        ? t('Brama akceptacji', 'Approval gate')
        : recent === 'qa.block' && social
          ? 'QA · ' + names[s.posts[s.selected].owner]
          : recent === 'campaign.blocked' && !social
            ? t('Plan zatrzymany', 'Plan blocked')
            : title
  const waiting = !finished && !queued && review
  const hint = waiting
    ? t(
        'Bramka wstrzymała operację. Sprawdź propozycję i zdecyduj.',
        'The gate paused this operation. Review and decide.',
      )
    : finished
      ? social
        ? t('4 wpisy w symulacji. Sprawdź sygnały reklamowe.', '4 simulated posts. Inspect ad signals.')
        : t(
            'Plan zatwierdzony. Kolejna decyzja czeka w bramce.',
            'Plan approved. A decision awaits at the gate.',
          )
      : social
        ? queued
          ? t(
              'Cztery szkice zatwierdzone. Przewiń czas do publikacji.',
              'Four approved drafts. Advance the clock to publish.',
            )
          : t('Przygotuj po jednym wpisie dla każdej marki.', 'Prepare one post per brand.')
        : t(
            'Znajdź błędy w pięciu kampaniach demo. Limit 800 j.',
            'Check five demo campaigns. Cap of 800 units.',
          )
  const main = waiting
    ? t('Sprawdź i zdecyduj', 'Review proposal')
    : finished
      ? social
        ? t('Przejdź do reklam', 'Review advertising')
        : t('Przejdź do bramki', 'Go to approval gate')
      : social
        ? queued
          ? t('Symuluj publikację', 'Simulate publishing')
          : t('Otwórz cztery briefy', 'Open four briefs')
        : t('Przeanalizuj kampanie', 'Analyze campaigns')
  const next = () => {
    if (!review) set(social ? reviewPosts(s) : reviewAds(s))
    else {
      set(social ? approvePosts(s, 'human') : approveAds(s, 'human'))
      open(false)
    }
  }
  return (
    <>
      <h1>{title}</h1>
      <p aria-live="polite">{hint}</p>
      <div className="oa-actions">
        <button
          className="oa-main"
          onClick={() => (finished ? done() : queued ? set(dispatchPosts(s)) : open(true))}
        >
          {main}
          <ArrowRight />
        </button>
        {(finished || queued) && (
          <button aria-label={title} onClick={() => open(true)}>
            <CalendarClock />
          </button>
        )}
      </div>
      {isOpen && (
        <Sheet en={en} title={panelTitle} close={() => open(false)}>
          {social ? <Media value={s} onChange={set} en={en} /> : <Ads value={s} onChange={set} en={en} />}
          {finished || queued ? (
            <Stage run={() => open(false)}>{t('Zamknij', 'Close')}</Stage>
          ) : (
            <Stage run={next}>
              {review ? (
                <>
                  <BadgeCheck />
                  {social
                    ? t('Zatwierdź 4 wpisy', 'Approve 4 posts')
                    : t('Zatwierdź budżety', 'Approve budgets')}
                </>
              ) : social ? (
                <>
                  <ShieldCheck />
                  {t('Sprawdź 4 szkice', 'Check 4 drafts')}
                </>
              ) : (
                t('Sprawdź plan', 'Validate plan')
              )}
            </Stage>
          )}
        </Sheet>
      )}
    </>
  )
}
