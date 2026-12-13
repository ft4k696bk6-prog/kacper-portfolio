import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createGame, reduce, summarize, logs, total, load, classify } from '../src/ops/engine.ts'

const email = { type: 'channel', channel: 'email', on: true }
const chat = { type: 'channel', channel: 'chat', on: true }
const repair = { type: 'link', from: 'crm', to: 'assign' }
const mapping = { type: 'mapping', field: 'contact' }
const contact = (id) => ({ type: 'contact', id })
const approve = (id) => ({ type: 'approve', id })
const category = (id, intent) => ({ type: 'classify', id, intent })
const run = (g, ...actions) => actions.reduce(reduce, g)
function winner(game, expected) {
  const summary = summarize(game, false)
  assert.equal(summary.blocked, 0)
  assert.equal(summary.unread, 0)
  assert.equal(summary.progress, expected)
  assert.equal(summary.total, expected)
  assert.equal(summary.won, true)
  assert.ok(game.team.every((s) => load(game, s.id) === 0))
  assert.ok(
    game.messages.every(
      (m) => m.done && m.contacted && m.owner && (m.intent === 'support' ? !m.quote : m.quote.approved),
    ),
  )
}

test('First commission: disconnected email, wrong edge, retries, quote and support', () => {
  const start = createGame(0)
  assert.equal(start.messages[0].fault.panel, 'integrations')
  const snapshot = structuredClone(start)
  const broken = run(start, email, { type: 'link', from: 'crm', to: 'task' })
  assert.deepEqual(start, snapshot)
  assert.equal(broken.messages[0].stage, 'crm')
  assert.match(broken.messages[0].fault.reason.en, /Wrong route/)
  const ready = run(broken, repair, { type: 'retry', id: 1 })
  assert.equal(ready.messages[0].task, true)
  assert.equal(ready.events.filter((e) => e.text.en.includes('CRM record saved')).length, 1)
  const sale = reduce(ready, contact(1))
  assert.equal(total(sale.messages[0].quote.lines), 4800)
  assert.equal(sale.messages[1].intent, 'support')
  const game = run(JSON.parse(JSON.stringify(sale)), approve(1), contact(2))
  winner(game, 14)
  const en = logs(game, false),
    pl = logs(game, true)
  assert.notEqual(en[0].text, pl[0].text)
  assert.ok(en.every((l, i) => !i || en[i - 1].id > l.id))
  assert.equal(en[0].time, '09:07')
  assert.equal(reduce(game, contact(2)).events[0].level, 'error')
})

test('Three channels: classifier uncertainty, offline specialist, missing quote path', () => {
  const start = createGame(1)
  assert.equal(start.messages[0].confidence, 66)
  assert.equal(start.messages[0].fault.code, 'LOW_CONFIDENCE')
  const auto = reduce(start, { type: 'threshold', value: 66 })
  assert.equal(auto.messages[0].intent, 'automation')
  assert.equal(auto.messages[0].manual, false)
  const wrong = reduce(start, category(1, 'website'))
  assert.match(wrong.messages[0].fault.code, /CATEGORY/)
  const corrected = reduce(wrong, category(1, 'automation'))
  assert.equal(corrected.messages[0].fault.panel, 'team')
  assert.equal(corrected.messages[1].fault.panel, 'integrations')
  const partial = run(corrected, { type: 'staff', id: 'ola', available: true }, chat, contact(1))
  assert.equal(partial.messages[0].owner, 'ola')
  assert.equal(partial.messages[0].fault.panel, 'flow')
  assert.equal(partial.messages[1].owner, 'ewa')
  assert.equal(partial.messages[0].quote, undefined)
  const game = run(
    partial,
    { type: 'link', from: 'task', to: 'offer' },
    approve(1),
    contact(2),
    contact(3),
    approve(3),
  )
  winner(game, 22)
})

test('Migration incident: webhook, AI false positive, routing, overload and budget rejection', () => {
  const start = createGame(2)
  assert.equal(start.messages[0].fault.code, 'BAD_MAPPING_email')
  const miswired = run(start, mapping, chat, repair)
  assert.equal(miswired.messages[0].email, miswired.messages[0].payload.contact)
  assert.equal(miswired.messages[0].fault.panel, 'team')
  assert.equal(miswired.messages[1].prediction, 'automation')
  assert.match(reduce(miswired, { type: 'threshold', value: 50 }).messages[1].fault.code, /CATEGORY/)
  const loaded = run(miswired, { type: 'rule', rule: 'least' }, category(2, 'support'))
  assert.match(loaded.messages[2].fault.code, /CAPACITY/)
  const started = reduce(loaded, contact(1))
  const rejected = reduce(started, approve(1))
  assert.equal(rejected.events[0].level, 'error')
  assert.equal(rejected.messages[0].done, false)
  const lines = structuredClone(rejected.messages[0].quote.lines)
  assert.equal(total(lines), 7200)
  lines[1].qty = 1
  const corrected = reduce(rejected, { type: 'quote', id: 1, lines })
  lines[1].qty = 100
  assert.equal(total(corrected.messages[0].quote.lines), 5100)
  const free = run(corrected, approve(1), contact(2))
  assert.equal(free.messages[2].task, true)
  const game = run(free, contact(3), approve(3), contact(4), approve(4))
  winner(game, 30)
})

test('Manual ownership, capacity and staff reassignment preserve a pending quote', () => {
  const g = run(createGame(0), email, repair, { type: 'assign', id: 1, staff: 'ewa' }, contact(1))
  assert.equal(g.messages[0].owner, 'ewa')
  const reassigned = reduce(g, { type: 'staff', id: 'ewa', available: false })
  assert.notEqual(reassigned.messages[0].owner, 'ewa')
  assert.deepEqual(reassigned.messages[0].quote, g.messages[0].quote)
  assert.equal(reduce(reassigned, { type: 'assign', id: 1, staff: 'ewa' }).events[0].level, 'error')
  const offline = run(
    reassigned,
    { type: 'staff', id: 'jan', available: false },
    { type: 'staff', id: 'ola', available: false },
  )
  assert.equal(offline.messages[0].owner, undefined)
  assert.equal(reduce(offline, approve(1)).events[0].level, 'error')
  const restored = reduce(offline, { type: 'staff', id: 'jan', available: true, capacity: 2 })
  assert.equal(load(restored, 'jan'), 2)
  const limited = reduce(restored, { type: 'staff', id: 'jan', capacity: 1 })
  assert.equal(load(limited, 'jan'), 1)
  winner(run(limited, approve(1), contact(2)), 14)
})

test('Invalid values cannot skip the human checkpoints or corrupt an existing quote', () => {
  const g = run(createGame(0), email, repair)
  assert.equal(reduce(g, approve(1)).events[0].level, 'error')
  const q = reduce(g, contact(1))
  const invalid = [
    { type: 'threshold', value: 101 },
    { type: 'link', from: 'crm', to: 'crm' },
    { type: 'rule', rule: 'fixed', fixed: 'no-such-id' },
    { type: 'classify', id: 1, intent: 'support' },
    { type: 'staff', id: 'jan', capacity: 0 },
    { type: 'quote', id: 1, lines: [] },
    { type: 'quote', id: 1, lines: [{ name: ' ', qty: 1, price: 5 }] },
    { type: 'quote', id: 1, lines: [{ name: 'CRM', qty: 0.1, price: 5 }] },
    { type: 'quote', id: 1, lines: [{ name: 'CRM', qty: 1, price: NaN }] },
  ]
  for (const action of invalid) {
    const changed = reduce(q, action)
    assert.equal(changed.events[0].level, 'error')
    assert.deepEqual(changed.messages, q.messages)
  }
  assert.equal(classify('Błąd hasła, proszę o pomoc').prediction, 'support')
})

test('Bad configuration is recoverable without restarting or discarding a case', () => {
  let seed = 414
  function pick(items) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return items[seed % items.length]
  }
  for (const scenario of [0, 1, 2]) {
    let g = createGame(scenario)
    for (let i = 0; i < 50; i++) {
      const m = pick(g.messages)
      const action = pick([
        { type: 'threshold', value: pick([50, 100]) },
        { type: 'channel', channel: pick(['form', 'email', 'chat']), on: pick([true, false]) },
        { type: 'link', from: pick(['crm', 'inbox', 'task']), to: pick(['assign', 'task', 'ai', 'offer']) },
        { type: 'mapping', field: pick(['contact', 'name', 'email']) },
        { type: 'staff', id: pick(g.team).id, available: pick([true, false]), capacity: 1 },
        category(m.id, pick(['website', 'automation', 'support'])),
        contact(m.id),
        approve(m.id),
      ])
      g = reduce(g, action)
      for (const s of g.team) assert.ok(load(g, s.id) <= (s.available ? s.capacity : 0))
      assert.ok(g.messages.every((x) => !x.task || (x.lead && x.owner && !x.done)))
    }
    const clean = createGame(scenario)
    g = run(
      g,
      email,
      chat,
      { type: 'channel', channel: 'form', on: true },
      { type: 'mapping', field: scenario === 2 ? 'contact' : 'email' },
      { type: 'rule', rule: 'least' },
      { type: 'staff', id: 'jan', available: true, capacity: 5 },
      ...clean.links.map(([from, to]) => ({ type: 'link', from, to })),
      repair,
      { type: 'link', from: 'task', to: 'offer' },
    )
    const intents = [
      ['website', 'support'],
      ['automation', 'support', 'website'],
      ['automation', 'support', 'website', 'automation'],
    ][scenario]
    for (const [i, intent] of intents.entries()) {
      const id = i + 1
      if (g.messages[i].done) continue
      if (!g.messages[i].contacted) g = run(g, category(id, intent), contact(id))
      if (intent !== 'support')
        g = run(g, { type: 'quote', id, lines: [{ name: 'Design', qty: 1, price: 3000 }] }, approve(id))
    }
    winner(g, [14, 22, 30][scenario])
  }
})

import { atDecision } from '../src/ops/history.ts'
test('Simulation history can branch without copying future events or losing the original state', () => {
  const first = createGame(0)
  const second = reduce(first, email)
  const third = reduce(second, repair)
  const saved = JSON.parse(JSON.stringify(third))
  const prior = atDecision(saved, 1)
  assert.equal(prior.tick, second.tick)
  assert.deepEqual(prior.events, second.events)
  assert.deepEqual(prior.links, second.links)
  assert.deepEqual(reduce(prior, repair), third)
  assert.equal(atDecision(saved, 0).channels.email, false)
  const branch = reduce(prior, { type: 'link', from: 'crm', to: 'inbox' })
  assert.ok(branch.messages[0].fault)
  assert.deepEqual(saved, third)
  let many = branch
  for (let i = 0; i < 80; i++) many = reduce(many, email)
  assert.equal(many.history.length, 48)
  for (let i = 0; i < 48; i++) assert.ok(atDecision(many, i).events.length)
})
