import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createGame,
  reduce,
  total,
  parts,
  lots,
  leads,
  routes,
  damageFor,
  repairs,
} from '../src/star/engine.ts'

const command = (g, type, extra = {}) => reduce(g, { type, ...extra })
const cash = (n) => Math.round(n * 100) / 100
function estimate(id = 0, mode = 'required', seed = 2026) {
  let g = ['analyze', 'clarify', 'crm'].reduce((g, type) => command(g, type), createGame(seed))
  g = command(command(g, 'select', { id }), 'inspect')
  for (const d of lots[id].damage)
    g = command(g, 'mark', { part: d.part, choice: mode === 'required' ? d.required : mode })
  return command(g, 'calculate')
}
function purchase(input = estimate()) {
  let g = command(command(input, 'offer'), 'limit', { value: 1e6 })
  for (let n = 0; n < 12 && g.auction.status === 'open'; n++) g = command(g, 'bid')
  assert.equal(g.auction.status, 'won')
  return command(g, 'buy')
}
function ship(game, id = 0, alternative = false) {
  let g = command(game, 'route', { id })
  assert.equal(g.shipping.route, id)
  for (let i = 0; i < 20 && g.mission === 6; i++) {
    if (g.shipping.event) {
      assert.equal(command(g, 'move').last.code, 'halt')
      g = command(g, 'resolve', { alternative })
    } else g = command(g, 'move')
  }
  assert.equal(g.mission, 7)
  assert.equal(g.shipping.stage, 6)
  return g
}
function approveDocs(g) {
  for (const doc of g.docs) g = command(g, 'check', { id: doc.id, fix: doc.fault ?? 'verify' })
  assert.ok(g.docs.every((d) => d.status === 'verified' && d.actual === d.expected))
  return command(g, 'documents')
}

test('SC · five demo channels, missing fields and CRM gating', () => {
  assert.equal(new Set(leads.map((l) => l.channel)).size, 5)
  assert.equal(leads[0].budget, 120000)
  const ids = new Set()
  for (const lead of leads) {
    assert.ok(lead.make === 'BMW' && lead.model === 'X5' && lead.budget > 0 && lead.deadline > 0)
    const start = createGame()
    let g = command(start, 'lead', { id: lead.id })
    assert.equal(command(g, 'crm').last.ok, false)
    g = command(g, 'analyze')
    assert.ok(g.analyzed)
    assert.equal(g.clarified, !lead.missing.length)
    if (lead.missing.length) {
      assert.equal(command(g, 'crm').last.code, 'missing')
      g = command(g, 'clarify')
    }
    const saved = command(g, 'crm')
    assert.equal(saved.mission, 2)
    assert.equal(saved.budget, lead.budget)
    assert.equal(saved.status, 'Nowy')
    ids.add(saved.crm)
    assert.equal(command(saved, 'crm').last.ok, false)
    assert.deepEqual(start, createGame())
  }
  assert.equal(ids.size, 5)
  const panorama = estimate(2)
  const camera = estimate(0)
  // Matching a sunroof request must not depend on the wording of its translated label.
  assert.equal(total({ ...panorama, lead: 1 }).risk, total(panorama).risk - 7)
  assert.equal(total({ ...camera, lead: 4 }).risk, total(camera).risk)
  assert.equal(total({ ...panorama, lead: 4 }).risk, total(panorama).risk + 5)
})

test('SC · each inspection zone, missed structural item, quote and actual costs', () => {
  assert.equal(parts.length, 7)
  for (const lot of lots)
    for (const part of parts) {
      const d = damageFor(lot, part)
      assert.ok(d.replace > d.repair && d.repair > 0)
    }
  const plan = estimate(1),
    under = estimate(1, 'skip')
  assert.equal(repairs(plan), 20500)
  assert.equal(under.costs.repairs, 0)
  assert.equal(total(plan).ready - total(under).ready, 20500)
  const bought = purchase(under)
  assert.equal(bought.surprise, 20500)
  assert.equal(bought.last.code, 'surprise')
  assert.equal(total(bought).ready, total(purchase(plan)).ready)
  const onlyRepair = purchase(estimate(1, 'repair'))
  assert.equal(onlyRepair.surprise, 13900)
  assert.equal(total(onlyRepair).ready, total(bought).ready)
})

test('SC · separate FX, delivered, preparation and individually rounded simulation taxes', () => {
  const g = command(estimate(), 'cost', {
    patch: {
      price: 15000,
      fx: 4,
      euro: 5,
      auction: 1000,
      inland: 500,
      ocean: 500,
      port: 100,
      broker: 300,
      duty: 10,
      excise: 5,
      vat: 20,
      road: 2000,
      fee: 3000,
      documents: 1000,
      repairs: 4000,
      reserve: 5500,
    },
  })
  const sum = total(g)
  assert.equal(sum.purchase, 60000)
  assert.equal(command(g, 'cost', { patch: { fee: 10.075 } }).costs.fee, 10.08)
  assert.equal(sum.port + sum.broker, 2000)
  assert.equal(sum.duty, 6800)
  assert.equal(sum.excise, 3740)
  assert.equal(sum.vat, 15708)
  assert.equal(sum.delivered, 102248)
  assert.equal(sum.ready, 111748)
  assert.equal(sum.remaining, 8252)
  for (const key of Object.keys(g.costs)) {
    const next = command(g, 'cost', { patch: { [key]: g.costs[key] + 1 } })
    assert.ok(total(next).ready > sum.ready, key)
    assert.equal(total(next).delivered === sum.delivered, ['repairs', 'reserve'].includes(key))
  }
})

test('SC · max bid respects cents and all input bounds', () => {
  for (const id of [0, 1, 2, 3])
    for (const fx of [0.11, 2.77, 3.9944, 20])
      for (const budget of [0.99, 3000, 120000, 300000]) {
        const g = command(estimate(id), 'cost', { patch: { fx } })
        const h = command(g, 'budget', { value: budget })
        if (budget < 1) {
          assert.equal(h.last.ok, false)
          continue
        }
        const price = total(h).maxBid
        const repriced = (n) => total({ ...h, costs: { ...h.costs, price: n } })
        if (price > 0) assert.ok(repriced(price).ready <= budget)
        if (price < 1e6) assert.ok(repriced(price + 1).ready > budget)
      }
  const g = estimate()
  for (const patch of [
    { fx: 0 },
    { euro: -1 },
    { duty: 101 },
    { fee: Infinity },
    { vat: NaN },
    { fee: '123' },
    { documents: -2 },
    { oops: 1 },
    null,
  ]) {
    const next = command(g, 'cost', { patch })
    assert.equal(next.last.ok, false)
    assert.deepEqual(next.costs, g.costs)
  }
})

test('SC · auction bidding, valid exit, loss, fresh rival limits and conscious overspend', () => {
  const g = command(estimate(), 'offer')
  assert.deepEqual(g, command(estimate(), 'offer'))
  assert.equal(g.plan.ready, 115659.35)
  assert.equal(g.plan.maxBid, 17350)
  assert.equal(g.auction.limit, 17250)
  const lost = command(command(g, 'hold'), 'hold')
  assert.equal(lost.auction.status, 'lost')
  assert.equal(command(lost, 'buy').mission, 5)
  assert.notDeepEqual(command(lost, 'retry').auction.rivals, g.auction.rivals)
  const leave = command(g, 'withdraw')
  assert.equal(leave.auction.status, 'withdrawn')
  assert.equal(command(leave, 'buy').last.ok, false)
  const alternate = command(command(leave, 'back', { mission: 2 }), 'select', { id: 1 })
  assert.equal(alternate.crm, g.crm)
  assert.equal(alternate.lot, 1)
  assert.equal(command(g, 'bid', { amount: g.auction.limit + 1 }).last.ok, false)
  assert.equal(command(g, 'bid', { amount: g.auction.bid }).last.ok, false)
  const premium = command(command(g, 'limit', { value: 30000 }), 'bid', { amount: 30000 })
  const buy = command(premium, 'buy')
  assert.equal(buy.mission, 6)
  assert.ok(total(buy).remaining < 0)
  assert.equal(buy.plan.ready, g.plan.ready)
  const defaultBuy = purchase()
  assert.equal(defaultBuy.auction.bid, 16000)
  assert.ok(total(defaultBuy).remaining > 0)
  assert.notEqual(purchase(estimate(0, 'required', 2027)).auction.bid, defaultBuy.auction.bid)
})

test('SC · varied route events and record faults across all ports, reproducible choices', () => {
  const incidents = new Set(),
    faults = new Set()
  for (const lot of lots)
    for (const seed of [2026, 2027, 2028, 2029, 2030]) {
      const start = purchase(estimate(lot.id, 'required', seed))
      for (const route of routes(start)) {
        if (!route.available) {
          assert.equal(command(start, 'route', { id: route.id }).last.ok, false)
          continue
        }
        const g = ship(start, route.id, false),
          h = ship(start, route.id, true)
        assert.ok(g.shipping.resolved.length)
        assert.equal(g.shipping.resolved.length, h.shipping.resolved.length)
        assert.ok(total(g).ready !== total(h).ready || g.shipping.days !== h.shipping.days)
        assert.equal(g.shipping.days, route.days + g.shipping.resolved.reduce((n, e) => n + e.days, 0))
        assert.equal(
          cash(total(g).ready - total(start).ready),
          cash(route.cost + g.shipping.resolved.reduce((n, e) => n + e.cost, 0)),
        )
        g.shipping.resolved.forEach((e) => incidents.add(e.kind))
        assert.equal(command(g, 'documents').last.code, 'pending')
        for (const doc of g.docs)
          if (doc.fault) {
            faults.add(doc.fault)
            assert.equal(command(g, 'check', { id: doc.id, fix: 'verify' }).last.ok, false)
            assert.equal(
              command(g, 'check', { id: doc.id, fix: 'escalate' }).docs[doc.id].status,
              'escalated',
            )
          }
        assert.equal(approveDocs(g).mission, 8)
      }
    }
  assert.deepEqual(incidents, new Set(['delay', 'document', 'surcharge', 'rate', 'reschedule']))
  assert.deepEqual(faults, new Set(['missing', 'incomplete', 'vin', 'client', 'duplicate']))
})

test('SC · approval invalidation, save roundtrip and reversible downstream decisions', () => {
  const bought = purchase(),
    arrived = ship(bought)
  let g = approveDocs(arrived)
  assert.equal(command(g, 'deliver').last.ok, false)
  g = command(g, 'approve')
  assert.equal(command(g, 'cost', { patch: { fx: 1 } }).last.ok, false)
  assert.equal(command(g, 'scope', { value: 'demo' }).approved, false)
  g = command(g, 'cost', { patch: { fee: 100 } })
  assert.equal(g.approved, false)
  g = command(command(g, 'approve'), 'deliver')
  assert.equal(g.shipping.stage, 7)
  assert.equal(g.mission, 9)
  assert.deepEqual(JSON.parse(JSON.stringify(g)), g)
  assert.equal(command(g, 'back', { mission: 8 }).shipping.stage, 6)
  assert.equal(command(g, 'back', { mission: 7 }).docs[0].status, 'pending')
  const reroute = command(g, 'back', { mission: 6 })
  assert.deepEqual(reroute.costs, bought.costs)
  assert.deepEqual(reroute.shipping, bought.shipping)
  const recalculated = command(g, 'back', { mission: 4 })
  assert.equal(total(recalculated).ready, g.plan.ready)
  assert.deepEqual(recalculated.parts, bought.parts)
  assert.equal(recalculated.crm, bought.crm)
  assert.equal(recalculated.delivered, false)
})
