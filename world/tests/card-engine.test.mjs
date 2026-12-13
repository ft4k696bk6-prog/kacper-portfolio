import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame, reduce, simulate } from '../src/card/engine.ts'

function act(g, a, ok = true) {
  const submitted = typeof a === 'string' ? { type: a } : a
  const snapshot = structuredClone(g)
  const result = reduce(g, submitted)
  assert.deepEqual(g, snapshot, 'no input mutation')
  assert.equal(result.last.ok, ok, JSON.stringify([submitted, result.last]))
  assert.ok(result.last.en && result.last.pl)
  assert.equal(result.last.seq, g.last.seq + 1)
  assert.ok(new Set(result.tx.map((t) => t.id)).size === result.tx.length)
  return JSON.parse(JSON.stringify(result))
}

const run = (g, ...actions) => actions.reduce((state, action) => act(state, action), g)
const verify = (g, id = g.selected) => ({ type: 'verify', cardId: g.customers[id].cardId })
const walk = (distance) => ({ type: 'geo', patch: { distance } })
const active = { type: 'geo', patch: { active: true } }
const rules = (patch) => ({ type: 'rules', patch })
const A = { type: 'simulate', slot: 0 }
const B = { type: 'simulate', slot: 1 }
const join = (goal = 5, wallet = 'apple') =>
  run(
    createGame(),
    { type: 'design', patch: { goal } },
    'publish',
    { type: 'share', name: 'Luma Café' },
    'scan',
    { type: 'issue', wallet },
  )
const business = (goal = 5) => {
  let state = join(goal)
  state = run(state, verify(state), 'stamp')
  for (let i = 1; i < goal; i++) state = run(state, 'next', 'stamp')
  return run(state, 'redeem', 'history')
}
const geo = () => run(business(), A, B, { type: 'choose', slot: 0 })
const dashboard = () => run(geo(), active, walk(150), walk(250), 'finishGeo')
const queue = () =>
  run(dashboard(), { type: 'edit', patch: { reward: 'Matcha', background: 'season' } }, 'broadcast')
const apple = { type: 'deliver', wallet: 'apple' }
const google = { type: 'deliver', wallet: 'google' }
const updated = () => run(queue(), apple, google)

test('01/02 program persisted to named cards, QR only for the published program', () => {
  const p = {
    name: 'Mocha',
    reward: 'Iced coffee',
    goal: 3,
    color: '#369921',
    type: 'points',
    logo: 'bean',
    background: 'plain',
    message: 'One point per visit',
  }
  const game = act(createGame(false), { type: 'design', patch: p })
  assert.deepEqual(game.program, p)
  const bad = act(game, { type: 'design', patch: { name: '  ', goal: 0, color: 'no' } })
  assert.equal(bad.program.goal, 2)
  assert.equal(bad.program.color, p.color)
  assert.equal(act(bad, 'publish', false).mission, 1)
  const printed = act(game, 'publish')
  assert.equal(act(printed, 'scan', false).qr, 'idle')
  assert.equal(act(printed, { type: 'share', name: 'Wrong' }, false).qr, 'idle')
  const shared = act(printed, { type: 'share', name: p.name })
  assert.equal(act(shared, { type: 'issue', wallet: 'apple' }, false).customers[0].cardId, '')
  const saved = run(shared, 'scan', { type: 'issue', wallet: 'google' })
  assert.equal(saved.mission, 3)
  assert.equal(saved.customers[0].wallet, 'google')
  assert.deepEqual(saved.versions[1], p)
  assert.equal(new Set(saved.customers.map((c) => c.cardId)).size, 3)
  assert.deepEqual(act(saved, 'publish', false).program, p)
})

test('03 cashier validates owner, network and order IDs before mutating independent ledgers', () => {
  let g = join(2)
  g = act(g, verify(g, 1), false)
  assert.equal(g.verified, false)
  g = act(g, 'stamp', false)
  assert.equal(g.tx.length, 0)
  g = run(g, verify(g), { type: 'online', value: false })
  g = act(g, 'stamp', false)
  assert.equal(g.last.code, 'offline')
  assert.equal(g.tx.length, 0)
  const first = g.order
  g = run(g, { type: 'online', value: true }, 'stamp')
  g = act(g, 'stamp', false)
  assert.equal(g.last.code, 'duplicate')
  g = act(g, 'redeem', false)
  assert.equal(g.customers[0].stamps, 1)
  g = act(g, 'next')
  g = act(g, { type: 'stamp', id: first }, false)
  g = act(g, { type: 'stamp', id: 'unknown' }, false)
  g = run(g, 'stamp', 'redeem')
  assert.equal(g.customers[0].rewards, 1)
  assert.equal(g.customers[0].stamps, 0)
  g = act(g, 'redeem', false)
  g = act(g, { type: 'select', id: 1 })
  assert.equal(g.verified, false)
  g = run(g, verify(g), 'stamp')
  assert.deepEqual(
    g.customers.map((c) => c.stamps),
    [0, 1, 0],
  )
  assert.deepEqual(
    g.customers.map((c) => c.rewards),
    [1, 0, 0],
  )
  assert.deepEqual(
    g.tx.map((t) => t.customer),
    [0, 0, 0, 1],
  )
  g = act(g, { type: 'stamp', id: first }, false)
  assert.equal(g.last.code, 'card')
})

test('04 paired demand model computes marginal costs, opens new cards, and commits only chosen trial', () => {
  const base = business()
  const original = base.rules
  const trial = (rules) => simulate({ ...original, ...rules }, base.customers).trial
  const baseline = trial({})
  const higher = trial({ goal: 10 })
  assert.deepEqual(baseline, trial({}))
  assert.notDeepEqual(baseline.stats, higher.stats)
  assert.ok(baseline.stats.issued > 0 && baseline.stats.rewards > 0)
  assert.ok(trial({ price: 25 }).stats.visits < baseline.stats.visits)
  const costly = trial({ cost: original.cost + 1 })
  assert.equal(costly.stats.margin, baseline.stats.margin - baseline.stats.visits)
  assert.equal(
    trial({ rewardCost: original.rewardCost + 1 }).stats.margin,
    baseline.stats.margin - baseline.stats.rewards,
  )
  const cheap = trial({ price: 12.33, cost: 4.29, promo: 'discount', rewardCost: 4.77 })
  assert.equal(
    Math.round(100 * cheap.stats.margin),
    Math.round(cheap.stats.revenue * 100) - 429 * cheap.stats.visits - 477 * cheap.stats.rewards,
  )
  assert.equal(cheap.daily.length, 14)
  assert.ok(trial({ promo: 'double' }).stats.rewards > baseline.stats.rewards)
  const paired = run(base, A, B)
  assert.deepEqual(paired.trials, [baseline, higher])
  assert.deepEqual(paired.tx, base.tx)
  const identical = run(paired, rules(original), B)
  assert.equal(act(identical, { type: 'choose', slot: 1 }, false).mission, 4)
  const chosen = act(paired, { type: 'choose', slot: 1 })
  assert.equal(chosen.mission, 5)
  assert.equal(chosen.program.goal, 10)
  assert.equal(chosen.chosen, 1)
  assert.deepEqual(chosen.customers, simulate(higher.rules, base.customers).customers)
  assert.deepEqual(chosen.tx.slice(0, base.tx.length), base.tx)
})

test('05 location events require actual active crossings and do not replay for slider noise', () => {
  let g = run(geo(), walk(180), walk(250), active, walk(201))
  assert.equal(g.geo.entries, 0)
  g = run(g, walk(200), walk(190), walk(200))
  assert.equal(g.geo.entries, 1)
  assert.equal(g.geo.inside, true)
  assert.equal(act(g, 'finishGeo', false).mission, 5)
  g = act(g, walk(201))
  assert.equal(g.geo.exits, 1)
  g = act(g, { type: 'geo', patch: { location: 1, route: 1, message: 'Test' } })
  assert.equal(g.geo.entries, 0)
  assert.equal(g.geo.exits, 0)
  g = run(g, walk(99), walk(312), 'finishGeo')
  assert.equal(g.mission, 6)
  assert.equal(g.geo.message, 'Test')
})

test('06 platform updates move only targeted wallets, leaving old snapshots until delivery', () => {
  assert.equal(act(dashboard(), 'broadcast', false).version, 1)
  const pending = queue()
  assert.equal(pending.customers[0].version, 1)
  assert.equal(pending.versions[2].reward, 'Matcha')
  assert.notEqual(pending.versions[1].reward, 'Matcha')
  const partial = act(pending, google)
  assert.deepEqual(
    partial.customers.map((c) => c.version),
    [1, 1, 2],
  )
  assert.deepEqual(partial.pending, [0, 1])
  assert.equal(act(partial, 'debug', false).mission, 6)
  assert.deepEqual(act(partial, google, false).pending, [0, 1])
  const ready = act(partial, apple)
  assert.deepEqual(ready.pending, [])
  assert.deepEqual(
    ready.customers.map((c) => c.version),
    [2, 2, 2],
  )
})

test('07 all five incidents reject every wrong repair and accept only one reconciled credit', () => {
  const fixes = {
    validation: 'amount',
    card: 'lookup',
    duplicate: 'receipt',
    network: 'retry',
    queue: 'sync',
  }
  let g = updated()
  for (const [fault, correct] of Object.entries(fixes)) {
    const before = g.customers[0].stamps
    const n = g.tx.length
    g = act(g, { type: 'debug', fault })
    assert.equal(g.mission, 7)
    assert.equal(g.incident.solved, false)
    assert.equal(g.incident.balance, before + Number(fault === 'queue'))
    for (const fix of Object.values(fixes))
      if (fix !== correct) {
        g = act(g, { type: 'fix', fix }, false)
        assert.equal(g.mission, 7)
        assert.equal(g.customers[0].stamps, before)
        assert.equal(g.tx.length, n)
      }
    g = act(g, { type: 'fix', fix: correct })
    assert.equal(g.mission, 8)
    assert.equal(g.incident.solved, true)
    assert.equal(g.incident.balance, g.customers[0].stamps)
    assert.equal(g.incident.attempts, 5)
    assert.equal(g.incident.queue, 'delivered')
    assert.deepEqual(g.incident.payload, g.incident.receipt)
    assert.equal(g.customers[0].stamps, before + 1)
    assert.equal(g.tx.length, n + 1)
    assert.equal(act(g, { type: 'fix', fix: correct }, false).tx.length, n + 1)
  }
  assert.deepEqual(g.solved, Object.keys(fixes))
})
