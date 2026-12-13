import type { Action, Game, Mission } from './schema.ts'
import { T, leads } from './leads.ts'
import { lots, defaults, total, parts, repairs, validCosts, round } from './cost.ts'
import { idle, open, advance } from './auction.ts'
import { emptyShipping, routes, eventAt, resolveEvent } from './logistics.ts'
import { buildDocuments } from './records.ts'

export type * from './schema.ts'
export { leads } from './leads.ts'
export { lots, total, parts, repairs, defaults, damageFor } from './cost.ts'
export { routes } from './logistics.ts'

export function createGame(seed = 2026): Game {
  return {
    mission: 1,
    seed: seed >>> 0,
    lead: 0,
    analyzed: false,
    clarified: false,
    crm: '',
    budget: leads[0].budget,
    lot: 0,
    parts: {},
    costs: defaults(0),
    plan: null,
    auction: idle(),
    scope: '',
    plannedCosts: null,
    surprise: 0,
    status: 'Nowy',
    shipping: emptyShipping(),
    docs: [],
    approved: false,
    delivered: false,
    logs: [],
    last: { ...T('Nowe zapytanie', 'New enquiry'), code: 'new', seq: 0, ok: true },
  }
}

const stages: Record<Action['type'], Mission[]> = {
  lead: [1],
  analyze: [1],
  clarify: [1],
  crm: [1],
  select: [2],
  inspect: [2],
  mark: [3],
  calculate: [3],
  cost: [4, 8],
  budget: [4],
  offer: [4],
  limit: [5],
  bid: [5],
  hold: [5],
  withdraw: [5],
  retry: [5],
  buy: [5],
  route: [6],
  move: [6],
  resolve: [6],
  check: [7],
  documents: [7],
  scope: [8],
  approve: [8],
  deliver: [8],
  back: [2, 3, 4, 5, 6, 7, 8, 9],
}

function restartBid(g: Game) {
  g.auction = open(g)
  g.costs.price = g.auction.bid
}

// Roll back only derived records. Inspections, assumptions and choices before
// the requested checkpoint remain available along with the entire audit log.
function back(g: Game, mission: Mission) {
  g.mission = mission
  g.delivered = false
  g.approved = false
  if (mission === 8) {
    g.shipping.stage = 6
    return
  }
  g.scope = ''
  if (mission === 7) {
    g.shipping.stage = 6
    g.docs = buildDocuments(g)
    return
  }
  g.docs = []
  g.shipping = emptyShipping()
  if (g.plannedCosts) g.costs = { ...g.plannedCosts }
  if (mission === 6) {
    g.costs.price = g.auction.bid
    g.surprise = round(Math.max(0, repairs(g, true) - g.costs.repairs))
    return
  }
  g.status = 'Oferta'
  g.surprise = 0
  if (mission === 5) {
    restartBid(g)
    return
  }
  g.status = 'Nowy'
  g.auction = idle()
  g.plan = null
  g.plannedCosts = null
  if (mission === 1) g.crm = ''
}

export function reduce(previous: Game, a: Action): Game {
  const g = structuredClone(previous)
  function log(code: string, pl: string, en: string, ok = true) {
    const event = { seq: g.last.seq + 1, code, pl, en, ok }
    if (['cost', 'scope', 'limit', 'budget'].includes(code) && g.last.code === code) g.logs.pop()
    g.logs.push(event)
    if (g.logs.length > 200) g.logs.shift()
    g.last = event
    return g
  }
  const fail = (code: string, pl: string, en: string) => log(code, pl, en, false)
  const bad = () => fail('invalid', 'Sprawdź dane wejściowe', 'Check input values')
  const lead = leads[g.lead],
    lot = lots[g.lot],
    s = g.shipping,
    b = g.auction
  if (!Object.hasOwn(stages, a.type) || !stages[a.type].includes(g.mission))
    return fail('stage', 'Ten etap jest nieaktywny', 'This stage is not active')
  switch (a.type) {
    case 'lead':
      if (!Number.isInteger(a.id) || !leads[a.id]) return bad()
      if (a.id !== g.lead) {
        const { logs, last } = g
        Object.assign(g, createGame(g.seed), { lead: a.id, budget: leads[a.id].budget, logs, last })
      }
      return log('lead', 'Wybrano zapytanie · ' + leads[a.id].name, 'Selected enquiry · ' + leads[a.id].name)
    case 'analyze':
      g.analyzed = true
      g.clarified = g.clarified || !lead.missing.length
      return g.clarified
        ? log('analyzed', 'Wymagania kompletne', 'Requirements complete')
        : log(
            'incomplete',
            'Brakujące dane · ' + lead.missing.length,
            'Missing fields · ' + lead.missing.length,
          )
    case 'clarify':
      if (!g.analyzed) return fail('analyze', 'Najpierw przeanalizuj wiadomość', 'Analyze the message first')
      g.clarified = true
      return log('clarified', 'Klient uzupełnił dane w grze', 'Guest details confirmed in game')
    case 'crm':
      if (!g.analyzed || !g.clarified)
        return fail('missing', 'Uzupełnij wymagania przed zapisem', 'Confirm requirements before saving')
      g.crm = 'SC-' + (3001 + g.lead)
      g.mission = 2
      return log('crm', 'Utworzono lead · ' + g.crm, 'Lead created · ' + g.crm)
    case 'select':
      if (!Number.isInteger(a.id) || !lots[a.id]) return bad()
      if (g.lot !== a.id) {
        g.lot = a.id
        g.costs = defaults(a.id)
        g.parts = {}
      }
      return log('lot', 'Wybrano auto · ' + lots[a.id].city, 'Lot selected · ' + lots[a.id].city)
    case 'inspect':
      g.mission = 3
      return log('inspect', 'Stanowisko inspekcji · ' + lot.city, 'Inspection bay · ' + lot.city)
    case 'mark':
      if (!parts.includes(a.part) || !['skip', 'repair', 'replace'].includes(a.choice)) return bad()
      g.parts[a.part] = a.choice
      g.costs.repairs = repairs(g)
      return log('mark', 'Naprawy · ' + g.costs.repairs + ' zł', 'Repairs · ' + g.costs.repairs + ' PLN')
    case 'calculate':
      if (!Object.keys(g.parts).length)
        return fail('inspection', 'Sprawdź przynajmniej jeden obszar', 'Inspect at least one area')
      g.mission = 4
      return log('calculate', 'Wycena wstępna gotowa', 'Estimate prepared')
    case 'cost': {
      if (
        !validCosts(a.patch) ||
        (g.mission === 8 && Object.keys(a.patch).some((key) => !['fee', 'reserve', 'repairs'].includes(key)))
      )
        return bad()
      const patch = Object.fromEntries(
        Object.entries(a.patch).map(([k, v]) => [
          k,
          k === 'fx' || k === 'euro' ? Math.round(v * 10000) / 10000 : round(v),
        ]),
      )
      Object.assign(g.costs, patch)
      g.approved = false
      if (g.mission === 8) g.surprise = round(Math.max(0, repairs(g, true) - g.costs.repairs))
      return log('cost', 'Kosztorys przeliczony', 'Cost estimate updated')
    }
    case 'budget':
      if (!Number.isFinite(a.value) || a.value < 1 || a.value > 10000000) return bad()
      g.budget = round(a.value)
      return log('budget', 'Budżet zmieniony w symulacji', 'Simulated budget updated')
    case 'offer':
      g.plan = total(g)
      g.plannedCosts = { ...g.costs }
      g.status = 'Oferta'
      g.mission = 5
      restartBid(g)
      return log('offer', 'Oferta wstępna zapisana', 'Initial offer recorded')
    case 'retry':
      if (b.status === 'open')
        return fail('open', 'Zakończ rundę albo zrezygnuj', 'Complete the round or withdraw')
      g.seed = (g.seed + 1) >>> 0
      restartBid(g)
      return log('retry', 'Nowa runda licytacji', 'Fresh auction round')
    case 'limit':
      if (b.status !== 'open' || !Number.isFinite(a.value) || a.value < 0 || a.value > 1000000) return bad()
      b.limit = Math.floor(a.value)
      return b.limit > total(g).maxBid
        ? log('risk', 'Limit przekracza bezpieczny pułap', 'Cap above the safe maximum')
        : log('limit', 'Zapisano limit', 'Cap saved')
    case 'hold':
    case 'bid': {
      if (b.status !== 'open') return fail('closed', 'Ta aukcja jest zamknięta', 'Auction closed')
      const amount = a.type === 'bid' ? (a.amount ?? b.bid + b.step) : null
      if (amount !== null) {
        if (!Number.isSafeInteger(amount) || amount < b.bid + b.step) return bad()
        if (amount > b.limit)
          return fail(
            'limit',
            'Limit osiągnięty. Zmień go lub zrezygnuj.',
            'Limit reached. Adjust it or withdraw.',
          )
      }
      advance(g, amount)
      if ((b.status as string) === 'lost')
        return log('lost', 'Wygrywa konkurent · ' + b.leader, 'Rival wins · ' + b.leader)
      if ((b.status as string) === 'won')
        return log(
          'won',
          'Wygrywasz · ' + b.bid + ' ' + lot.currency,
          'Winning bid · ' + b.bid + ' ' + lot.currency,
        )
      return log(
        'bid',
        b.leader + ' podbija do ' + b.bid + ' ' + lot.currency,
        b.leader + ' raises to ' + b.bid + ' ' + lot.currency,
      )
    }
    case 'withdraw':
      if (b.status !== 'open') return fail('closed', 'Aukcja zamknięta', 'Auction closed')
      b.status = 'withdrawn'
      return log('withdrawn', 'Rezygnacja bez zakupu', 'Walked away without purchase')
    case 'buy':
      if (b.status !== 'won')
        return fail('auction', 'Najpierw wygraj aukcję', 'Win the auction before booking transport')
      g.mission = 6
      g.status = 'Deal'
      g.surprise = round(Math.max(0, repairs(g, true) - g.costs.repairs))
      return g.surprise
        ? log(
            'surprise',
            'Pominięte naprawy · +' + g.surprise + ' zł',
            'Unplanned repairs · +' + g.surprise + ' PLN',
          )
        : log('buy', 'Kupiono w symulacji', 'Purchased in simulation')
    case 'route': {
      const route = routes(g)[a.id]
      if (!Number.isInteger(a.id) || !route?.available || s.stage !== 0)
        return fail('route', 'Niedostępny wariant', 'Route unavailable')
      s.route = route.id
      s.days = route.days
      s.extra = route.cost
      return log('route', 'Zarezerwowano · ' + route.port, 'Route booked · ' + route.port)
    }
    case 'move':
      if (s.route < 0) return fail('route', 'Najpierw wybierz trasę', 'Choose a route first')
      if (s.event) return fail('halt', 'Odpowiedz na zdarzenie', 'Resolve the event first')
      s.stage++
      s.event = eventAt(g)
      if (s.event) return log('incident', s.event.message.pl, s.event.message.en)
      if (s.stage === 6) {
        g.mission = 7
        g.docs = buildDocuments(g)
        return log('arrived', 'Auto w Polsce. Sprawdź dokumenty.', 'In Poland. Check documents.')
      }
      return log('move', 'Etap trasy · ' + s.stage + '/6', 'Transit stage · ' + s.stage + '/6')
    case 'resolve':
      if (!s.event || typeof a.alternative !== 'boolean') return bad()
      resolveEvent(g, a.alternative)
      return log('resolved', 'Plan dostawy zaktualizowany', 'Delivery plan updated')
    case 'check': {
      const doc = g.docs[a.id]
      if (!Number.isInteger(a.id) || !doc) return bad()
      if (doc.status === 'verified') return fail('verified', 'Dokument już zatwierdzony', 'Already verified')
      if (a.fix === 'escalate') {
        doc.status = 'escalated'
        return log('escalated', 'Do oceny specjalisty', 'Referred for review')
      }
      if (a.fix !== (doc.fault ?? 'verify'))
        return fail('fault', 'Dane nadal są niespójne', 'Check the discrepancy again')
      doc.actual = doc.expected
      doc.status = 'verified'
      return log('verified', 'Sprawdzono · ' + doc.title.pl, 'Verified · ' + doc.title.en)
    }
    case 'documents':
      if (!g.docs.length || g.docs.some((doc) => doc.status === 'pending'))
        return fail('pending', 'Pozostały dokumenty do sprawdzenia', 'Documents still pending')
      g.mission = 8
      return log('documents', 'Weryfikacja zakończona', 'Document review complete')
    case 'scope':
      if (typeof a.value !== 'string') return bad()
      g.scope = a.value.slice(0, 500)
      g.approved = false
      return log('scope', 'Zmieniono zakres', 'Scope changed')
    case 'approve':
      g.approved = true
      return log('approved', 'Oferta zatwierdzona. Szkic gotowy.', 'Offer approved. Draft ready.')
    case 'deliver':
      if (!g.approved) return fail('approval', 'Zatwierdź ofertę', 'Approve the offer')
      g.delivered = true
      s.stage = 7
      g.mission = 9
      return log('delivered', 'Auto przekazane · Warszawa', 'Car delivered · Warsaw')
    case 'back':
      if (!Number.isInteger(a.mission) || a.mission < 1 || a.mission >= g.mission) return bad()
      back(g, a.mission)
      return log('back', 'Powrót do etapu ' + a.mission, 'Returned to stage ' + a.mission)
  }
}
