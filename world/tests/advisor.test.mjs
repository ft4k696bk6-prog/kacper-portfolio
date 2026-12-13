import { test } from 'node:test'
import assert from 'node:assert/strict'
import { advise, feedback } from '../src/ops/advisor.ts'
import { createGame, reduce, summarize, modules, total } from '../src/ops/engine.ts'
import { atDecision } from '../src/ops/history.ts'

const email = { type: 'channel', channel: 'email', on: true }
const connect = (from, to) => ({ type: 'link', from, to })
const repair = connect('crm', 'assign')
const classify = (id, intent) => ({ type: 'classify', id, intent })
const run = (g, ...actions) => actions.reduce(reduce, g)
function move(g, action, success = true) {
  const next = reduce(g, action)
  for (const pl of [true, false]) {
    const f = feedback(g, next, action, pl)
    assert.equal(f.error, !success, JSON.stringify([action, f]))
    assert.ok(f.text.length > 0 && f.text.length <= 46, f.text)
  }
  return next
}

for (const scenario of [0, 1, 2])
  test(
    'Guidance finishes scenario ' + (scenario + 1) + ' in either language without a stored tutorial index',
    () => {
      let game = createGame(scenario),
        pending = -1
      const steps = new Set()
      for (let turn = 0; turn < 40; turn++) {
        const snapshot = structuredClone(game)
        const step = advise(game, true, pending)
        const en = advise(game, false, pending)
        assert.deepEqual(game, snapshot)
        assert.deepEqual(step.action, en.action)
        assert.equal(step.key, en.key)
        assert.deepEqual(
          step.choices?.map((c) => c.action),
          en.choices?.map((c) => c.action),
        )
        assert.ok(!steps.has(step.key), step.key)
        steps.add(step.key)
        for (const s of [step, en]) {
          assert.ok(s.title.length <= 40 && s.cta.length <= 26 && s.detail.length <= 60, JSON.stringify(s))
          assert.equal(s.panel, summarize(game, false).next)
          assert.equal(s.id, game.messages.find((m) => !m.done)?.id)
        }
        if (step.kind === 'done') break
        assert.equal([step.action, step.select, step.choices].filter((item) => item != null).length, 1)
        if (step.select != null) {
          assert.equal(step.index, step.select)
          pending = step.select
          continue
        }
        let action = step.action
        if (step.choices) {
          assert.ok(step.choices.length <= 3)
          if (step.kind === 'mapping') action = step.choices.find((c) => c.detail.includes('@')).action
          if (step.kind === 'classify')
            action = step.choices.find(
              (c) => c.action.intent === (scenario === 1 ? 'automation' : 'support'),
            ).action
          if (step.kind === 'staff') action = step.choices[0].action
        }
        if (step.kind === 'budget') {
          assert.equal(total(action.lines), 6500)
          assert.equal(total(game.messages[0].quote.lines), 7200)
        }
        if (step.kind === 'wire') {
          assert.equal(step.index, pending + 1)
          assert.equal(action.from, modules[pending])
          assert.equal(action.to, modules[step.index])
        }
        game = move(game, action)
        pending = -1
      }
      assert.ok(summarize(game, false).won)
      assert.equal(advise(atDecision(game, 0), true, -1).key, advise(createGame(scenario), true, -1).key)
    },
  )

test('All ports are recoverable after a bad route, including an unrelated pending source', () => {
  for (let index = 0; index < modules.length - 1; index++) {
    const source = modules[index]
    const wrong = modules[(index + 2) % modules.length]
    let game = move(createGame(0), repair)
    game = move(game, connect(source, wrong), false)
    game = move(game, email)
    if (source === 'task') game = move(game, { type: 'contact', id: 1 })
    const a = advise(game, true, (index + 1) % 5)
    assert.equal(a.select, index)
    assert.equal(a.index, index)
    const next = advise(game, true, a.select)
    assert.equal(next.index, index + 1)
    assert.deepEqual(next.action, connect(source, modules[index + 1]))
    const fixed = move(game, next.action)
    assert.equal(advise(fixed, true, -1).kind, source === 'task' ? 'approve' : 'contact')
  }
})

test('Bad choices remain repairable and a new fault does not turn a success into an error', () => {
  let game = createGame(2)
  const fieldStep = advise(game, false, -1)
  game = move(game, fieldStep.choices.find((c) => c.label === 'form.name').action, false)
  assert.equal(advise(game, true, -1).kind, 'mapping')
  game = move(game, { type: 'mapping', field: 'contact' })
  assert.equal(advise(game, true, -1).kind, 'wire')
  game = move(createGame(1), classify(1, 'website'), false)
  assert.equal(advise(game, true, -1).kind, 'classify')
  game = move(game, classify(1, 'automation'))
  assert.equal(advise(game, true, -1).kind, 'staff')
  move(game, { type: 'approve', id: 1 }, false)
  move(game, { type: 'contact', id: 1 }, false)
  move(game, { type: 'retry', id: 1 }, false)
})

test('Offer both a roster change and one-off manually assigned alternatives', () => {
  const game = reduce(createGame(1), classify(1, 'automation'))
  const step = advise(game, true, -1)
  assert.equal(game.team[step.index].id, 'ola')
  assert.equal(step.choices.length, 3)
  for (const { action } of step.choices) {
    const ready = move(game, action)
    assert.equal(advise(ready, true, -1).kind, 'contact')
    assert.equal(ready.rule, game.rule)
  }
  const overloaded = run(
    createGame(0),
    email,
    repair,
    { type: 'contact', id: 1 },
    { type: 'staff', id: 'jan', capacity: 1 },
    { type: 'assign', id: 1, staff: 'ola' },
    { type: 'assign', id: 2, staff: 'jan' },
    { type: 'rule', rule: 'fixed', fixed: 'jan' },
    { type: 'staff', id: 'ola', available: false },
  )
  const blocked = advise(overloaded, true, -1)
  assert.equal(blocked.kind, 'staff')
  const more = blocked.choices[0].action
  assert.deepEqual(more, { type: 'staff', id: 'jan', capacity: 2 })
  assert.equal(advise(move(overloaded, more), true, -1).kind, 'approve')
})

test('Even manually edited maximum quantities can be repaired and require distinct save and approval steps', () => {
  const lines = Array.from({ length: 12 }, (_, i) => ({ qty: 1000, price: 1000000, name: 'service ' + i }))
  const game = run(createGame(0), email, repair, { type: 'contact', id: 1 }, { type: 'quote', id: 1, lines })
  const proposal = advise(game, false, -1).action
  assert.equal(proposal.lines.length, lines.length)
  assert.ok(total(proposal.lines) <= 6000)
  assert.ok(proposal.lines.every((l) => l.price >= 1 && l.qty >= 1))
  const saved = move(game, proposal)
  assert.equal(saved.messages[0].quote.approved, false)
  assert.equal(advise(saved, false, -1).kind, 'approve')
})
