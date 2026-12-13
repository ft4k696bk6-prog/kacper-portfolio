import { createGame, reduce, total, type Mapping, type Line } from '../ops/engine.ts'
import { economics, type Config } from './engine.ts'

export const key = 'bw:grid.ops.v1'
export const local = (en: boolean) => (pl: string, eng: string) => (en ? eng : pl)
export const number = (n: number, en: boolean) =>
  n.toLocaleString(en ? 'en-GB' : 'pl-PL', { maximumFractionDigits: 2 })
export const money = (n: number, en: boolean) => number(Math.round(n), en) + (en ? ' PLN' : ' zł')
export const kWp = (c: Config) => (c.panels.length * c.watt) / 1000
export type Intake = {
  step: 0 | 1 | 2 | 3
  alias: string
  channel: 'www' | 'meta'
  need: 'solar' | 'storage' | 'backup'
  rep: 'auto' | 'jan' | 'ola'
  hours: 2 | 24 | 48
  annual: string
  elapsed: number
  baseAnnual: number
  scheduled?: { owner: string; due: number; job: 'visit' }
  offer: 'project' | 'solar'
  signed: string
}
export function blank(c: Config): Intake {
  return {
    step: 0,
    alias: 'Demo 04',
    channel: 'www',
    need: c.capacity ? 'storage' : 'solar',
    rep: 'auto',
    hours: 24,
    annual: String(c.annual),
    elapsed: 0,
    baseAnnual: c.annual,
    offer: 'project',
    signed: '',
  }
}
export function load(c: Config): Intake {
  try {
    const prev = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (
      !prev ||
      ![0, 1, 2, 3].includes(prev.step) ||
      typeof prev.alias !== 'string' ||
      prev.alias.length > 28 ||
      ![0, 24, 48, 72].includes(prev.elapsed) ||
      typeof prev.annual !== 'string' ||
      !['auto', 'jan', 'ola'].includes(prev.rep) ||
      !['storage', 'solar', 'backup'].includes(prev.need) ||
      !['project', 'solar'].includes(prev.offer) ||
      !['www', 'meta'].includes(prev.channel) ||
      ![2, 24, 48].includes(prev.hours)
    )
      return blank(c)
    if (prev.baseAnnual !== c.annual && Number(prev.annual) === prev.baseAnnual)
      prev.annual = String(c.annual)
    prev.baseAnnual = c.annual
    return prev
  } catch {
    return blank(c)
  }
}

// Run a fresh local B-CRM intake for a single synthetic website lead. The
// B-CRM scenario's website route is preset. Solar needs and quotes belong
// to this chapter, with no B-CRM session or user account involved.
export function route(i: Intake, mapping: Mapping = 'contact') {
  const crm = createGame(0)
  const m = crm.messages[0]
  m.name = i.alias.trim()
  m.channel = 'form'
  m.body = { pl: 'Zapytanie o fotowoltaikę', en: 'Solar enquiry' }
  m.payload = { name: m.name, contact: 'grid04@example.invalid' }
  m.manual = true
  m.intent = 'website'
  m.stage = 'inbox'
  delete m.email
  delete m.budget
  delete m.fault
  crm.events = [
    {
      id: 1,
      time: '09:00',
      text: m.body,
      detail: { pl: i.channel, en: i.channel },
      level: 'info',
      panel: 'inbox',
    },
  ]
  crm.channels.form = true
  crm.links.push(['crm', 'assign'])
  crm.team = crm.team.filter((rep) => ['jan', 'ola'].includes(rep.id))
  // In ties the campaign team is tried first for an ad, the website team for the site.
  if (i.channel === 'meta') crm.team.reverse()
  crm.rule = i.rep === 'auto' ? 'least' : 'fixed'
  if (i.rep !== 'auto') crm.fixed = i.rep
  const handoff = reduce(crm, { type: 'mapping', field: mapping })
  const record = handoff.messages[0]
  return {
    owner: handoff.team.find((s) => s.id === record.owner)?.name,
    valid: record.lead && record.task && !!record.owner && !record.fault,
    fault: record.fault?.code,
    rows: handoff.messages.filter((x) => x.lead).length,
    payload: m.payload,
  }
}

export function price(i: Intake, config: Config, en: boolean) {
  const t = local(en)
  const annual = Number(i.annual)
  const c = { ...config, annual: annual >= 300 && annual <= 100000 ? annual : config.annual }
  if (i.offer === 'solar') {
    c.capacity = 0
    c.backup = false
    c.isolated = false
  }
  const e = economics(c)
  const panels = kWp(c)
  const lines: Line[] = [
    { name: 'PV · ' + number(panels, en) + ' kWp', qty: 1, price: panels * c.pvPrice },
    {
      name: t('Magazyn', 'Battery') + ' · ' + number(c.capacity, en) + ' kWh',
      qty: 1,
      price: c.capacity * c.batteryPrice,
    },
    { name: t('Osprzęt', 'Equipment'), qty: 1, price: c.extras },
  ]
  const amount = total(lines)
  const backed = c.capacity > 0 && c.hybrid && c.backup && c.isolated && c.connected && c.discharge > 0
  const match =
    panels > 0 && (i.need === 'solar' ? c.capacity === 0 : c.capacity > 0 && (i.need === 'storage' || backed))
  // A changed project, lead, task, price or scope needs fresh human approval.
  const signature = JSON.stringify([
    c,
    i.alias,
    i.channel,
    i.rep,
    i.hours,
    i.need,
    i.offer,
    i.elapsed,
    amount,
  ])
  const account = route(i)
  return { e, c, amount, panels, lines, signature, account, match, backed }
}

export function download(i: Intake, quote: ReturnType<typeof price>, en: boolean) {
  if (!quote.match || !quote.account.valid || quote.signature !== i.signed) return
  const { c, e, lines, amount, account } = quote
  const t = local(en)
  const esc = (s: string) =>
    s
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;')
  const title = t('Domowy system energetyczny', 'Home energy system')
  const table = (rows: [string, string][]) =>
    '<table>' +
    rows.map(([k, v]) => '<tr><th>' + esc(k) + '</th><td>' + esc(v) + '</td></tr>').join('') +
    '</table>'
  const head =
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    title +
    '</title>'
  const css =
    '<style>*{box-sizing:border-box}body{max-width:780px;padding:5%;margin:auto;font:16px/1.5 system-ui;color:#172524}small{color:#087741;letter-spacing:1.2px;font-weight:650}h1{font-size:clamp(23px,5vw,36px);line-height:1.18}h2{font-size:18px;margin:26px 0 8px}table{width:100%;border-collapse:collapse}th,td{font-weight:400;text-align:left;padding:9px 0;border-bottom:1px solid #d5dad7}td{text-align:right;font-weight:600}p{overflow-wrap:anywhere}footer{margin-top:30px;font-size:13px;color:#425150}strong{font-size:20px}@media print{body{padding:0}}</style>'
  const body =
    '<small>BERNECKI WORLD &nbsp; / &nbsp; RE-ENERGY &nbsp; / &nbsp; DEMO 04</small><h1>' +
    title +
    '</h1><p>' +
    esc(i.alias.trim()) +
    ' · ' +
    t('Opiekun', 'Owner') +
    ' ' +
    esc(account.owner || '') +
    ' · ' +
    t('Kontakt za ', 'Follow-up in ') +
    i.hours +
    ' h</p>'
  const scope =
    '<h2>' +
    t('Zakres wyceny', 'Scope') +
    '</h2>' +
    table(lines.map((l) => [l.name, money(l.price, en)])) +
    '<p><strong>' +
    t('Razem', 'Total') +
    ' &nbsp; ' +
    money(amount, en) +
    '</strong></p>'
  const results =
    '<h2>' +
    t('Prognoza roczna w grze', 'Yearly projection in the game') +
    '</h2>' +
    table([
      [t('Profile domowe', 'Household profiles'), number(c.annual, en) + ' kWh'],
      [t('Produkcja PV', 'PV production'), number(e.pv, en) + ' kWh'],
      [t('Pobór z sieci', 'Grid imports'), number(e.imported, en) + ' kWh'],
      [t('Oddanie do sieci', 'Grid exports'), number(e.exported, en) + ' kWh'],
      [t('Bilans kosztów z utrzymaniem', 'Net cost including upkeep'), money(e.cost, en)],
      [t('Różnica wobec samej sieci', 'Savings vs grid only'), money(e.savings, en)],
      [t('Zakup i sprzedaż', 'Buy and sell'), number(c.buy, en) + ' / ' + number(c.sell, en) + ' PLN/kWh'],
    ])
  const end =
    '<footer>' +
    t(
      'Symulacja edukacyjna. Wszystkie ceny i prognozy są przykładowe. Wynik zależy od profili i pogody w grze. Zakres, warunki montażu, bezpieczeństwo i ceny wymagają indywidualnej weryfikacji. Dokument nie stanowi oferty handlowej.',
      'Educational simulation. All prices and forecasts are examples based on in-game profiles and weather. Scope, site conditions, safety and prices require individual verification. This document is not a commercial offer.',
    ) +
    '</footer>'
  const file = new Blob(
    [
      '<!doctype html><html lang="' + (en ? 'en' : 'pl') + '"><head>',
      head,
      css,
      '</head><body>',
      body,
      scope,
      results,
      end,
      '</body></html>',
    ],
    { type: 'text/html;charset=utf-8' },
  )
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = 'Energy-Grid-DEMO-04.html'
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
