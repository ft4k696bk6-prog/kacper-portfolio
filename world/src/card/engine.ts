import type { Game, Action, Program, Rules, Mission, Customer, Geo } from './schema.ts'
import { simulate } from './economy.ts'
import { attemptRepair, createIncident } from './incident.ts'
export type * from './schema.ts'
export { simulate }

export function createGame(pl = true): Game {
  const name = 'Luma Café'
  const program: Program = {
    name,
    type: 'stamps',
    color: '#C6ED3E',
    logo: 'cup',
    background: 'coffee',
    goal: 5,
    reward: pl ? 'Kawa gratis' : 'Free coffee',
    message: pl ? 'Za każdą kawę jesteś bliżej nagrody.' : 'Every coffee brings you closer to a reward.',
  }
  const last = { seq: 0, code: 'ready', ok: true, pl: 'Kawiarnia otwarta', en: 'Café open' }
  const customers = ['Ola', 'Adam', 'Nina'].map<Customer>((name, id) => ({
    id,
    name,
    cardId: '',
    wallet: id === 2 ? 'google' : 'apple',
    stamps: 0,
    rewards: 0,
    version: 0,
  }))
  return {
    mission: 1,
    business: { name, staff: [{ id: 'B01', name: 'Jan' }], locations: ['Rynek', 'Park'] },
    program,
    version: 0,
    versions: {},
    qr: 'idle',
    customers,
    selected: 0,
    verified: false,
    online: true,
    order: '',
    tx: [],
    rules: { price: 16, cost: 6, goal: program.goal, promo: 'none', rewardCost: 6 },
    trials: [],
    chosen: -1,
    geo: {
      active: false,
      location: 0,
      route: 0,
      distance: 350,
      inside: false,
      entries: 0,
      exits: 0,
      message: pl ? 'Jesteś blisko Luma Café. Czas na kawę?' : 'Near Luma Café. Coffee break?',
    },
    update: {},
    pending: [],
    incident: null,
    solved: [],
    logs: [],
    last,
  }
}

function clamp(value: number, min: number, max: number, fallback: number, precision = 1) {
  return Number.isFinite(value)
    ? Math.max(min, Math.min(max, Math.round(value * precision) / precision))
    : fallback
}

function settings(program: Program, patch: Partial<Program>, update = false): Program {
  const p = { ...program, ...patch }
  return {
    name: update ? program.name : p.name.slice(0, 32),
    color: update || !/^#[a-f0-9]{6}$/i.test(p.color) ? program.color : p.color,
    type: update ? program.type : p.type,
    logo: update ? program.logo : p.logo,
    goal: update ? program.goal : clamp(p.goal, 2, 12, program.goal),
    reward: p.reward.slice(0, 40),
    background: p.background,
    message: p.message.slice(0, 96),
  }
}

function parameters(old: Rules, patch: Partial<Rules>) {
  const r = { ...old, ...patch }
  return {
    goal: clamp(r.goal, 2, 12, old.goal),
    price: clamp(r.price, 1, 100, old.price, 100),
    cost: clamp(r.cost, 0, 100, old.cost, 100),
    rewardCost: clamp(r.rewardCost, 0, 100, old.rewardCost, 100),
    promo: r.promo,
  }
}

const stages: Record<Action['type'], Mission[]> = {
  design: [1],
  publish: [1],
  share: [2],
  scan: [2],
  issue: [2],
  select: [3],
  verify: [3],
  online: [3],
  stamp: [3],
  next: [3],
  redeem: [3],
  history: [3],
  rules: [4],
  simulate: [4],
  choose: [4],
  geo: [5],
  finishGeo: [5],
  edit: [6],
  broadcast: [6],
  deliver: [6],
  debug: [6, 7, 8],
  fix: [7],
}

export function reduce(previous: Game, action: Action): Game {
  const g = structuredClone(previous)
  function log(code: string, pl: string, en: string, ok = true) {
    const event = { seq: g.last.seq + 1, code, ok, pl, en }
    if (['design', 'edit', 'rules', 'move'].includes(code) && g.last.code === code) g.logs.pop()
    g.logs.push(event)
    if (g.logs.length > 150) g.logs.shift()
    g.last = event
    return g
  }
  const fail = (code: string, pl: string, en: string) => log(code, pl, en, false)
  const offline = () => fail('offline', 'Brak połączenia. Przywróć sieć.', 'Offline. Reconnect to retry.')
  const invalidCard = () => fail('card', 'Karta nie pasuje do klienta', 'This card belongs to someone else')
  if (!stages[action.type].includes(g.mission))
    return fail('stage', 'Ten etap jest nieaktywny', 'This stage is inactive')
  const customer = g.customers[g.selected]
  const paid = g.tx.some((t) => t.id === g.order)
  const newOrder = () => {
    g.order = 'TX-' + (1001 + g.tx.length)
  }
  switch (action.type) {
    case 'design':
      g.program = settings(g.program, action.patch)
      g.rules.goal = g.program.goal
      return log('design', 'Podgląd zaktualizowany', 'Preview updated')
    case 'publish':
      if (!g.program.name.trim() || !g.program.reward.trim()) {
        return fail('fields', 'Uzupełnij nazwę i nagrodę', 'Enter a name and a reward')
      }
      g.program.name = g.program.name.trim()
      g.versions[++g.version] = { ...g.program }
      g.mission = 2
      return log('published', 'Program gotowy do wydania', 'Program ready to issue')
    case 'share':
      if (action.name !== g.program.name)
        return fail('program', 'Wybierz własny program', 'Choose your program')
      g.qr = 'shared'
      return log('shared', 'Kod QR na ladzie', 'QR ready at the counter')
    case 'scan':
      if (g.qr !== 'shared') return fail('qr', 'Najpierw udostępnij kod QR', 'Share the QR code first')
      g.qr = 'scanned'
      return log('scanned', 'Kod rozpoznany. Wybierz Wallet.', 'QR scanned. Choose a Wallet.')
    case 'issue':
      if (g.qr !== 'scanned') return fail('scan', 'Zeskanuj kod', 'Scan the QR code')
      customer.wallet = action.wallet
      for (const c of g.customers) {
        c.cardId = 'CD-' + (1501 + c.id)
        c.version = g.version
      }
      newOrder()
      g.mission = 3
      return log('issued', 'Karta dodana. Dołącza dwoje gości.', 'Card saved. Two more guests join.')
    case 'select':
      if (!g.customers[action.id]) return fail('customer', 'Nieznany klient', 'Unknown customer')
      if (paid && action.id !== g.selected) newOrder()
      g.selected = action.id
      g.verified = false
      return log(
        'selected',
        'Wybrano klienta · ' + g.customers[action.id].name,
        'Guest · ' + g.customers[action.id].name,
      )
    case 'online':
      g.online = action.value
      return g.online
        ? log('online', 'Połączenie przywrócone', 'Connection restored')
        : log('disconnect', 'Tryb offline', 'Offline mode')
    case 'verify':
      g.verified = false
      if (!g.online) return offline()
      if (action.cardId !== customer.cardId) return invalidCard()
      g.verified = true
      return log('verified', 'Karta zweryfikowana · ' + customer.name, 'Card verified · ' + customer.name)
    case 'stamp': {
      if (!g.online) return offline()
      if (!g.verified) return fail('verify', 'Zweryfikuj kartę', 'Verify the card')
      const id = action.id ?? g.order
      const prior = g.tx.find((t) => t.id === id)
      if (prior) {
        if (prior.customer !== g.selected || prior.kind !== 'purchase') return invalidCard()
        return fail(
          'duplicate',
          id + ' już zapisano · saldo ' + prior.balance,
          id + ' already posted · balance ' + prior.balance,
        )
      }
      if (id !== g.order) return fail('order', 'Nieznany numer zamówienia', 'Unknown receipt')
      customer.stamps++
      g.tx.push({
        id,
        customer: g.selected,
        kind: 'purchase',
        amount: g.rules.price,
        balance: customer.stamps,
      })
      if (customer.stamps >= g.program.goal)
        return log('unlocked', 'Nagroda odblokowana!', 'Reward unlocked!')
      const count = ' · ' + customer.stamps + '/' + g.program.goal
      return log(
        'stamp',
        (g.program.type === 'points' ? '+1 punkt' : '+1 pieczątka') + count,
        (g.program.type === 'points' ? '+1 point' : '+1 stamp') + count,
      )
    }
    case 'next':
      if (!paid) return fail('pending', 'Dokończ bieżący zakup', 'Complete the current purchase')
      newOrder()
      return log('next', customer.name + ' wraca po kawę', customer.name + ' returns for coffee')
    case 'redeem':
      if (!g.online) return offline()
      if (!g.verified) return fail('verify', 'Zweryfikuj kartę', 'Verify the card')
      if (customer.stamps < g.program.goal) {
        const left = g.program.goal - customer.stamps
        return fail('locked', 'Brakuje do nagrody · ' + left, 'Still needed · ' + left)
      }
      customer.stamps -= g.program.goal
      customer.rewards++
      g.tx.push({
        id: 'RW-' + (1001 + g.tx.length),
        kind: 'reward',
        customer: g.selected,
        balance: customer.stamps,
        amount: -g.rules.rewardCost,
      })
      return log('redeemed', 'Nagroda wydana · ' + customer.name, 'Reward redeemed · ' + customer.name)
    case 'history':
      if (!g.customers.some((c) => c.rewards))
        return fail('reward', 'Najpierw wydaj nagrodę', 'Redeem a reward first')
      if (!g.online) return offline()
      g.mission = 4
      return log('history', 'Historia zakupów potwierdzona', 'Purchase history confirmed')
    case 'rules':
      g.rules = parameters(g.rules, action.patch)
      return log('rules', 'Założenia zapisane', 'Rules saved')
    case 'simulate':
      if (action.slot === 1 && !g.trials[0]) return fail('first', 'Najpierw uruchom wariant A', 'Run A first')
      g.trials[action.slot] = simulate(g.rules, g.customers).trial
      if (action.slot === 0 && !g.trials[1]) g.rules.goal = g.rules.goal === 10 ? 5 : 10
      return log('trial', 'Symulacja zakończona · 14 dni', '14 days simulated')
    case 'choose': {
      const [a, b] = g.trials
      if (!a || !b || (Object.keys(a.rules) as (keyof Rules)[]).every((k) => a.rules[k] === b.rules[k])) {
        return fail('compare', 'Porównaj dwa różne warianty', 'Compare two different versions')
      }
      g.chosen = action.slot
      g.rules = { ...g.trials[g.chosen].rules }
      const played = simulate(g.rules, g.customers)
      g.tx.push(...played.tx)
      g.customers = played.customers
      g.program.goal = g.rules.goal
      g.versions[g.version] = { ...g.program }
      g.mission = 5
      return log('chosen', 'Wariant wdrożony w grze', 'Trial applied to the simulation')
    }
    case 'geo': {
      const old = g.geo
      const geo: Geo = { ...old, ...action.patch }
      g.geo = geo
      geo.distance = clamp(geo.distance, 0, 400, old.distance)
      geo.message = geo.message.slice(0, 96)
      geo.inside = geo.active && geo.distance <= 200
      if (old.location !== geo.location) {
        geo.entries = geo.exits = 0
        return log('location', 'Nowa strefa · 200 m', 'New area · 200 m')
      }
      if (old.active !== geo.active)
        return geo.active
          ? log('active', 'Strefa aktywna · 200 m', 'Area active · 200 m')
          : log('inactive', 'Strefa wyłączona', 'Area disabled')
      if (geo.inside && !old.inside) {
        geo.entries++
        return log('enter', 'Wejście do strefy · demo Wallet', 'Entered area · Wallet demo')
      }
      if (!geo.inside && old.inside) {
        if (geo.entries) geo.exits++
        return log('exit', 'Klient opuszcza strefę', 'Guest left the area')
      }
      return log('move', 'Odległość · ' + geo.distance + ' m', 'Distance · ' + geo.distance + ' m')
    }
    case 'finishGeo':
      if (!g.geo.entries || !g.geo.exits)
        return fail('cross', 'Wejdź do strefy i wyjdź z niej', 'Enter and leave the area')
      g.mission = 6
      return log('tested', 'Test strefy zakończony', 'Area tested')
    case 'edit': {
      if (g.pending.length) return fail('busy', 'Dokończ wysyłkę', 'Complete delivery first')
      const draft = settings(g.program, { ...g.update, ...action.patch }, true)
      g.update = { reward: draft.reward, message: draft.message, background: draft.background }
      return log('edit', 'Szkic aktualizacji', 'Update drafted')
    }
    case 'broadcast': {
      if (g.pending.length) return fail('busy', 'Dokończ wysyłkę', 'Complete delivery first')
      const next = { ...g.program, ...g.update }
      if (!next.reward.trim()) return fail('empty', 'Podaj nagrodę', 'Enter a reward')
      if (
        next.reward === g.program.reward &&
        next.message === g.program.message &&
        next.background === g.program.background
      ) {
        return fail('unchanged', 'Najpierw zmień treść karty', 'Change the card content first')
      }
      g.program = next
      g.versions[++g.version] = { ...next }
      g.update = {}
      g.pending = g.customers.filter((c) => c.cardId && c.version < g.version).map((c) => c.id)
      return log(
        'queued',
        'Aktualizacja w kolejce · ' + g.pending.length,
        'Updates queued · ' + g.pending.length,
      )
    }
    case 'deliver': {
      const ids = g.pending.filter((id) => g.customers[id].wallet === action.wallet)
      if (!ids.length) return fail('none', 'Brak oczekujących kart', 'No cards pending')
      ids.forEach((id) => {
        g.customers[id].version = g.version
      })
      g.pending = g.pending.filter((id) => !ids.includes(id))
      return action.wallet === 'apple'
        ? log('apple', 'Apple · pobrano nowy pakiet', 'Apple · new pass fetched')
        : log('google', 'Google · zaktualizowano obiekt', 'Google · object updated')
    }
    case 'debug':
      if (g.version < 2 || g.pending.length)
        return fail('queue', 'Dokończ aktualizację', 'Finish updating cards')
      g.mission = 7
      g.incident = createIncident(g, action.fault ?? 'queue')
      return log('incident', 'Zakup bez zmiany salda', 'Purchase missing from card')
    case 'fix':
      if (!g.incident) return fail('missing', 'Brak zgłoszenia', 'No incident')
      g.incident = attemptRepair(g, g.incident, action.fix)
      if (!g.incident.solved)
        return fail('unresolved', 'Problem trwa · ' + g.incident.code, 'Still blocked · ' + g.incident.code)
      g.mission = 8
      return log('solved', 'Saldo zgodne · jedna transakcja', 'Balance verified · one credit')
  }
}
