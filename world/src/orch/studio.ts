// Synthetic creative and paid-media queues. Advancing a local clock is the only publication mechanism.
export const businesses = ['cardevo', 'starcars', 'energy', 'dev'] as const
export type Business = (typeof businesses)[number]
export const names: Record<Business, string> = {
  cardevo: 'Cardevo',
  starcars: 'StarCars',
  energy: 'Re-Energy',
  dev: 'Bernecki.dev',
}
export const channels = ['Instagram', 'Facebook', 'LinkedIn', 'TikTok'] as const
export const shapes = ['1:1', '4:5', '9:16', '16:9'] as const
type Bilingual = [string, string]
type Profile = { audience: Bilingual; ideas: [Bilingual, Bilingual]; call: Bilingual; detail: Bilingual }
export const profiles: Record<Business, Profile> = {
  cardevo: {
    audience: ['Właściciele lokali', 'Shop owners'],
    ideas: [
      ['Karta na pieczątki w telefonie', 'A digital stamp card'],
      ['Od kodu QR do Wallet', 'From QR code to Wallet'],
    ],
    detail: [
      'Klient skanuje kod przy ladzie i dodaje kartę do portfela. Przy kolejnym zakupie pokazuje ją na telefonie.',
      'Customers scan a code at the counter and add the pass to Wallet. On the next visit they show it on their phone.',
    ],
    call: ['Jaką nagrodę wybierzesz dla stałych gości?', 'What reward would your regulars enjoy?'],
  },
  starcars: {
    audience: ['Kupujący auto z USA', 'US car buyers'],
    ideas: [
      ['Ile kosztuje import samochodu', 'The cost of importing a car'],
      ['Co sprawdzić przed aukcją', 'Before you bid at auction'],
    ],
    detail: [
      'Do ceny samochodu dolicz opłaty aukcyjne, transport, podatki i rezerwę na naprawy.',
      'Budget for auction fees, shipping, taxes and repairs on top of the purchase price.',
    ],
    call: [
      'Podaj model i budżet. Przygotujemy wariant importu.',
      'Share your model and budget for an import scenario.',
    ],
  },
  energy: {
    audience: ['Właściciele domów', 'Homeowners'],
    ideas: [
      ['Energia z dachu po zachodzie słońca', 'Solar power after sunset'],
      ['Jak dobrać magazyn do domu', 'Sizing a home battery'],
    ],
    detail: [
      'Sprawdź, ile energii zużywa dom wieczorem. Zestaw to z produkcją paneli w ciągu dnia.',
      'Compare evening consumption at home with daytime solar production.',
    ],
    call: ['Przygotuj profil dobowy do konsultacji.', 'Bring a daily load profile to your consultation.'],
  },
  dev: {
    audience: ['Zespoły sprzedaży', 'Sales teams'],
    ideas: [
      ['Od formularza do CRM', 'From web form to CRM'],
      ['Mniej powtarzalnej pracy w sprzedaży', 'Less repetitive sales work'],
    ],
    detail: [
      'Jedno zapytanie może od razu trafić do opiekuna z terminem kontaktu. Szkic odpowiedzi czeka na Twoją decyzję.',
      'An enquiry can go straight to an owner with a follow-up date. A reply draft waits for your decision.',
    ],
    call: ['Który krok zajmuje Ci dziś najwięcej czasu?', 'Which step takes you the longest today?'],
  },
}
export type Post = {
  owner: Business
  account: Business
  logo: Business
  channel: (typeof channels)[number]
  topic: 0 | 1
  tone: 'guide' | 'invite'
  language: 'pl' | 'en'
  format: 'feed' | 'story' | 'wide'
  ratio: (typeof shapes)[number]
  when: string
  text: string
}
export function generate(p: Post) {
  const i = +(p.language === 'en'),
    profile = profiles[p.owner]
  const hook = profile.ideas[p.topic][i]
  const body = p.tone === 'invite' ? profile.call[i] : profile.detail[i]
  const tag =
    p.channel === 'Instagram'
      ? ' #' + names[p.owner].replace(/[.-]/g, '')
      : p.channel === 'LinkedIn'
        ? ' · ' + profile.audience[i]
        : ''
  return hook + (p.channel === 'TikTok' ? ' — ' : '. ') + body + tag
}
export function required(p: Post): Post['ratio'] {
  if (p.format === 'story') return '9:16'
  if (p.format === 'wide') return '16:9'
  return p.channel === 'Instagram' ? '4:5' : '1:1'
}
export const firstMinute = '2030-05-01T08:00'
export function initialPost(owner: Business, index: number): Post {
  const p: Post = {
    owner,
    account: owner,
    logo: owner,
    topic: 0,
    tone: index % 2 ? 'invite' : 'guide',
    language: 'pl',
    format: index === 1 ? 'story' : index === 2 ? 'wide' : 'feed',
    channel: channels[[0, 3, 1, 2][index]],
    ratio: '1:1',
    when: '2030-05-02T' + String(10 + index * 2) + ':00',
    text: '',
  }
  p.text = generate(p)
  if (index !== 1) p.ratio = required(p)
  return p
}
export type Campaign = {
  owner: Business
  budget: number
  cost: number
  creative: 'benefit' | 'views'
  audience: 'local' | 'broad' | 'excluded'
  goal: 'leads' | 'reach'
  tracking: 'once' | 'lost' | 'twice'
  crm: boolean
}
export type Audit = {
  n: number
  mission: 5 | 6
  action: string
  business: Business
  cost: number
  accepted: number
  errors: number
  duplicates: number
  processed: number
}
export type StudioState = {
  posts: Post[]
  selected: number
  checked: string
  allowed: string
  published: Post[]
  clock: string
  ads: Campaign[]
  proposal: Campaign[]
  adIndex: number
  cap: number
  adReview: string
  adApproved: string
  previousAds?: Campaign[]
  audit: Audit[]
}
export function freshStudio(): StudioState {
  const ads = Array.from({ length: 5 }, (_, i): Campaign => ({
    owner: businesses[i % 4],
    budget: [180, 220, 140, 110, 150][i],
    cost: [14, 21, 19, 17, 15][i],
    creative: i === 1 ? 'views' : 'benefit',
    audience: i === 0 ? 'excluded' : i === 1 ? 'broad' : 'local',
    goal: i === 1 ? 'reach' : 'leads',
    tracking: i === 2 ? 'twice' : i === 3 ? 'lost' : 'once',
    crm: i !== 4,
  }))
  return {
    posts: businesses.map(initialPost),
    selected: 0,
    checked: '',
    allowed: '',
    published: [],
    clock: firstMinute,
    ads,
    proposal: ads.map((c) => ({ ...c })),
    adIndex: 0,
    cap: 800,
    adReview: '',
    adApproved: '',
    audit: [],
  }
}
type LogMeta = Partial<Pick<Audit, 'errors' | 'duplicates' | 'processed' | 'accepted'>>
function record(
  s: StudioState,
  m: 5 | 6,
  action: string,
  patch: Partial<StudioState>,
  cost = 0,
  meta: LogMeta = {},
): StudioState {
  const next = { ...s, ...patch }
  const row: Audit = {
    n: s.audit.length + 1,
    mission: m,
    action,
    business: m === 5 ? next.posts[next.selected].owner : next.proposal[next.adIndex].owner,
    cost,
    errors: 0,
    duplicates: 0,
    accepted: 0,
    processed: 0,
    ...meta,
  }
  return { ...next, audit: [...s.audit, row] }
}
const signature = (p: Post) =>
  JSON.stringify([p.account, p.channel, p.text.trim().toLowerCase().replace(/\s+/g, ' '), p.format])
export const socialRevision = (s: StudioState) => JSON.stringify(s.posts)
export type PostError = 'owner' | 'logo' | 'format' | 'ratio' | 'time' | 'text' | 'duplicate'
export function postError(p: Post, s: StudioState, index: number): PostError | null {
  if (p.owner !== businesses[index] || p.owner !== p.account) return 'owner'
  if (p.logo !== p.owner) return 'logo'
  // Teaching constraints for the selected creative brief, not provider policy.
  if (p.channel === 'TikTok' && p.format !== 'story') return 'format'
  if (p.ratio !== required(p)) return 'ratio'
  if (!p.text.trim()) return 'text'
  if (
    s.published.some((other) => signature(other) === signature(p)) ||
    s.posts.slice(0, index).some((other) => signature(other) === signature(p))
  )
    return 'duplicate'
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(p.when) || p.when <= s.clock) return 'time'
  const date = new Date(p.when + 'Z')
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 16) !== p.when) return 'time'
  return null
}
export function issues(s: StudioState) {
  return s.posts.map((p, i) => postError(p, s, i))
}
export const ready = (s: StudioState) =>
  s.posts.length === businesses.length && s.checked === socialRevision(s) && !issues(s).some(Boolean)
export const approved = (s: StudioState) => ready(s) && s.allowed === s.checked
export function selectPost(s: StudioState, index: number) {
  return s.posts[index] ? record(s, 5, 'brief.select', { selected: index }) : s
}
export function editPost(s: StudioState, patch: Partial<Omit<Post, 'owner'>>) {
  if (s.published.length) return s
  const n = s.selected
  const p = { ...s.posts[n], ...patch, owner: businesses[n] }
  if ('language' in patch || 'tone' in patch || 'topic' in patch || 'channel' in patch) p.text = generate(p)
  return record(s, 5, 'draft.edit', {
    posts: s.posts.map((a, i) => (i === n ? p : a)),
    checked: '',
    allowed: '',
  })
}
export function reviewPosts(s: StudioState) {
  const errors = issues(s)
  const problem = errors.findIndex(Boolean)
  return record(
    s,
    5,
    problem < 0 ? 'qa.pass' : 'qa.block',
    {
      selected: problem < 0 ? s.selected : problem,
      checked: problem < 0 ? socialRevision(s) : '',
      allowed: '',
    },
    4,
    { duplicates: errors.filter((x) => x === 'duplicate').length, errors: errors.filter(Boolean).length },
  )
}
export function approvePosts(s: StudioState, actor: 'human' | 'agent') {
  if (actor !== 'human' || !ready(s)) return record(s, 5, 'approval.denied', {}, 0, { errors: 1 })
  if (approved(s)) return s
  return record(s, 5, 'publication.authorized', { allowed: s.checked }, 0, { accepted: s.posts.length })
}
export function rejectPosts(s: StudioState) {
  return record(s, 5, 'approval.rejected', { allowed: '', checked: '' })
}
export function dispatchPosts(s: StudioState) {
  if (!approved(s)) {
    const duplicates = issues(s).filter((k) => k === 'duplicate').length
    return record(s, 5, duplicates ? 'publication.duplicate' : 'publication.denied', {}, 0, {
      duplicates,
      errors: 1,
    })
  }
  const published = s.posts.slice().sort((a, b) => a.when.localeCompare(b.when))
  return record(
    s,
    5,
    'simulation.published',
    { published, clock: published.at(-1)!.when, allowed: '', checked: '' },
    4,
    { processed: published.length },
  )
}

export function adMetrics(a: Campaign) {
  // Fixed units for a single deterministic observation window. Rates are illustrative.
  const clicks = Math.floor((a.budget / a.cost) * 10 * (a.goal === 'reach' ? 1.5 : 1))
  const impressions = clicks * (a.creative === 'views' ? 280 : 85)
  const fit =
    (a.audience === 'broad' ? 0.4 : a.audience === 'excluded' ? 0 : 1) *
    (a.goal === 'reach' ? 0.5 : 1) *
    (a.creative === 'views' ? 0.4 : 1)
  const leads = Math.floor(clicks * fit * 0.1)
  const signals = a.tracking === 'lost' ? 0 : a.tracking === 'twice' ? leads * 2 : leads
  const received = a.crm ? Math.min(signals, leads) : 0
  return { impressions, clicks, leads, signals, received }
}
export function adFault(a: Campaign) {
  const m = adMetrics(a)
  if (
    !Number.isFinite(a.budget) ||
    !Number.isFinite(a.cost) ||
    a.budget < 50 ||
    a.budget > 400 ||
    a.cost < 5 ||
    a.cost > 50
  )
    return 'limits'
  if (a.audience === 'excluded') return 'audience'
  if (!m.leads || m.impressions > m.leads * 2500) return 'reach'
  if (m.signals > m.leads) return 'twice'
  if (m.signals < m.leads) return 'lost'
  if (m.received < m.leads) return 'crm'
  return null
}
export const adRevision = (s: StudioState) => JSON.stringify([s.proposal, s.cap])
export const sumBudget = (rows: Campaign[]) => rows.reduce((n, a) => n + a.budget, 0)
export const rejectedAd = (s: StudioState) =>
  s.proposal.findIndex((a, i) => a.owner !== s.ads[i].owner || adFault(a))
export const adReady = (s: StudioState) =>
  s.proposal.length === 5 && rejectedAd(s) === -1 && Number.isFinite(s.cap) && sumBudget(s.proposal) <= s.cap
export const approvedAds = (s: StudioState) =>
  adReady(s) && s.adApproved === adRevision(s) && JSON.stringify(s.ads) === JSON.stringify(s.proposal)
export function selectAd(s: StudioState, index: number) {
  return s.ads[index] ? record(s, 6, 'campaign.select', { adIndex: index }) : s
}
export function editAd(s: StudioState, patch: Partial<Omit<Campaign, 'owner'>>) {
  return record(s, 6, 'campaign.proposed', {
    proposal: s.proposal.map((a, i) => (i === s.adIndex ? { ...a, ...patch, owner: a.owner } : a)),
    adReview: '',
  })
}
export function recommend(s: StudioState) {
  // Allocate ten-unit blocks according to forecast yield after tracking repairs.
  const proposal = s.proposal.map((a): Campaign => ({
    ...a,
    budget: 80,
    goal: 'leads',
    audience: 'local',
    creative: 'benefit',
    tracking: 'once',
    crm: true,
  }))
  for (let units = 400; units + 10 <= Math.min(2000, s.cap); units += 10) {
    const choices = proposal.filter((a) => a.budget < 400)
    if (!choices.length) break
    const next = choices.reduce((a, b) => (a.budget * a.cost <= b.budget * b.cost ? a : b))
    next.budget += 10
  }
  return record(s, 6, 'campaign.recommendation', { proposal, adReview: '' }, 5)
}
export function reviewAds(s: StudioState) {
  const rejected = rejectedAd(s),
    ok = adReady(s)
  return record(
    s,
    6,
    ok ? 'campaign.reviewed' : 'campaign.blocked',
    { adReview: ok ? adRevision(s) : '', adIndex: rejected < 0 ? s.adIndex : rejected },
    2,
    { errors: ok ? 0 : 1 },
  )
}
export function rejectAds(s: StudioState) {
  return record(s, 6, 'campaign.rejected', { adReview: '', proposal: s.ads.map((a) => ({ ...a })) })
}
export function approveAds(s: StudioState, actor: 'human' | 'agent') {
  if (!adReady(s) || actor !== 'human' || s.adReview !== adRevision(s))
    return record(s, 6, 'spend.denied', {}, 0, { errors: 1 })
  if (approvedAds(s)) return s
  const duplicateSignals = s.ads.map(adMetrics).reduce((n, m) => n + Math.max(0, m.signals - m.leads), 0)
  return record(
    s,
    6,
    'spend.authorized',
    { previousAds: s.ads, ads: s.proposal.map((a) => ({ ...a })), adApproved: adRevision(s), adReview: '' },
    1,
    { processed: s.proposal.length, accepted: 1, duplicates: duplicateSignals },
  )
}

export function studioStats(s: StudioState, mission: number) {
  const isAd = mission === 6
  const gate = isAd ? !!s.adReview : ready(s) && !approved(s)
  const brand = isAd ? s.proposal[s.adIndex].owner : s.posts[s.selected].owner
  const agent = isAd
    ? s.adReview || s.audit.at(-1)?.action === 'campaign.recommendation'
      ? 'ads'
      : 'analytics'
    : s.published.length || approved(s)
      ? 'social'
      : s.checked || s.audit.at(-1)?.action === 'qa.block'
        ? 'qa'
        : 'content'
  const detail = isAd
    ? approvedAds(s)
      ? 'Media plan approved'
      : gate
        ? 'Spend review'
        : 'Campaign analytics'
    : s.published.length
      ? 'Published · demo'
      : approved(s)
        ? 'Scheduled'
        : gate
          ? 'Awaiting review'
          : 'Creative brief'
  const sums = s.audit.reduce(
    (a, e) => ({
      cost: a.cost + e.cost,
      processed: a.processed + e.processed,
      errors: a.errors + e.errors,
      duplicates: a.duplicates + e.duplicates,
      approved: a.approved + e.accepted,
    }),
    { cost: 0, processed: 0, errors: 0, duplicates: 0, approved: 0 },
  )
  return { ...sums, brand, agent, gate, detail }
}
