import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  auth,
  begin,
  check,
  configure,
  edit,
  factoryStats,
  firms,
  freshFactory,
  insert,
  kinds,
  makeModule,
  remove,
  retryFrom,
  step,
} from '../src/orch/factory.ts'
const ready = () => configure(freshFactory(), 3, { next: 4 })
const execute = (state, answer = 'yes') => {
  let s = state
  for (let i = 0; i < 100; i++) {
    if (!s.run || (s.run.stage !== 'running' && s.run.stage !== 'approval')) return s
    s = step(s, s.run.stage === 'approval' ? answer : undefined)
  }
  throw Error('Run did not terminate')
}

test('Factory validates detached modules, trigger count, cycles, broken references and invalid ports', () => {
  const empty = freshFactory()
  assert.equal(begin(empty).run.issue, 'detached')
  const s = ready()
  assert.equal(check(s.nodes), undefined)
  assert.equal(begin(remove(s, 1)).run.issue, 'trigger')
  assert.equal(begin(insert(s, 1, 'trigger')).run.issue, 'trigger')
  assert.equal(begin(configure(s, 8, { next: 1 })).run.issue, 'cycle')
  assert.equal(begin(configure(s, 4, { next: 99 })).run.issue, 'orphan')
  assert.equal(begin(configure(s, 4, { other: 1 })).run.issue, 'port')
  assert.equal(begin(insert(s, 3, 'condition')).run.issue, 'branches')
  const invalid = configure(insert(s, 3, 'api'), 9, { other: 4 })
  assert.equal(begin(invalid).run.issue, 'handler')
  assert.equal(begin(invalid).stats.cost, 0)
})
test('Factory delivers four independent tenants, verifies brand and deduplicates replayed writes', () => {
  let s = ready()
  for (let i = 0; i < 4; i++) {
    const wrong = execute(begin(configure(configure(s, 1, { option: i }), 3, { option: 1 + ((i + 1) % 4) })))
    assert.equal(wrong.run.issue, 'tenant')
    assert.equal(wrong.run.payload.company, undefined)
    assert.equal(wrong.run.payload.lead, undefined)
    assert.equal(wrong.run.payload.draft, undefined)
    assert.deepEqual(wrong.ledger, s.ledger)
    s = execute(begin(configure(s, 1, { option: i })))
    assert.equal(s.run.stage, 'success')
    assert(s.run.payload.draft.includes(firms[i]))
    assert.equal(execute(begin(configure(s, 1, { option: i }), true)).run.stage, 'success')
    assert.equal(s.ledger.length, i + 1)
    assert.deepEqual(
      s.ledger.filter((k) => k.startsWith(firms[i])),
      [s.run.payload.stored],
    )
  }
  const replay = execute(begin(s))
  assert.deepEqual(replay.ledger, s.ledger)
  assert.equal(replay.run.log.at(-1).note, 'duplicate')
  assert.deepEqual(factoryStats(replay), {
    nodes: 8,
    runs: 5,
    cost: 80,
    duplicates: 1,
    approved: 5,
    errors: 0,
  })
})
test('Explicit human review is mandatory for every version, even after retry or rollback', () => {
  let s = begin(ready())
  for (let i = 0; i < 20; i++) s = step(s)
  assert.equal(s.run.stage, 'approval')
  assert.equal(step(s), s)
  assert.deepEqual(s.ledger, [])
  const declined = step(s, 'no')
  assert.equal(declined.run.stage, 'rejected')
  assert.equal(step(declined, 'yes'), declined)
  assert.deepEqual(declined.ledger, [])
  const success = execute(step(s, 'yes'))
  assert.equal(success.ledger.length, 1)
  const retry = retryFrom(success, 1, 7)
  assert.equal(retry.run.node, 7)
  assert.equal(step(retry).run.stage, 'approval')
  assert.equal(execute(retry, 'no').stats.approved, 1)
  assert.equal(execute(begin(remove(ready(), 7))).run.issue, 'gate')
  assert.equal(execute(begin(remove(ready(), 6))).run.issue, 'quality')
  assert.equal(execute(begin(insert(ready(), 7, 'social'))).run.issue, 'gate')
  assert.equal(execute(begin(insert(ready(), 6, 'email'))).run.issue, 'quality')
})
test('Grant checks run before a module reads or mutates a CRM proposal', () => {
  for (const kind of kinds.filter(auth)) {
    const s = ready()
    const existing = s.nodes.find((n) => n.kind === kind)
    const proposal = existing ? s : insert(s, 4, kind)
    const denied = configure(proposal, existing?.id || 9, { grant: false })
    const result = execute(begin(denied))
    assert.equal(result.run.issue, 'permission')
    assert.deepEqual(result.ledger, [])
    const last = result.run.log.at(-1)
    assert.deepEqual(last.input, last.output)
    assert.equal(last.cost, 0)
  }
})
test('The condition routes by urgency and changes output, virtual delay and cost', () => {
  let s = configure(insert(ready(), 4, 'condition'), 9, { option: 1 })
  s = insert(s, 9, 'social', 'other')
  s = configure(s, 10, { next: 6 })
  s = insert(s, 10, 'delay')
  const cold = execute(begin(s)),
    hot = execute(begin(configure(s, 1, { option: 1 })))
  assert.equal(cold.run.stage, 'success')
  assert.equal(hot.run.stage, 'success')
  assert(cold.run.payload.draft.startsWith('#'))
  assert(!hot.run.payload.draft.startsWith('#'))
  assert(cold.elapsed > hot.elapsed)
  assert(cold.stats.cost > hot.stats.cost)
  assert(!cold.run.log.some((e) => e.kind === 'email'))
  assert(!hot.run.log.some((e) => e.kind === 'social'))
})
test('API failures obey bounded retry budgets and use an explicit fallback path', () => {
  let s = configure(insert(ready(), 3, 'api'), 9, { option: 2, retries: 100 })
  const failed = execute(begin(s))
  assert.equal(failed.run.issue, 'unavailable')
  assert.deepEqual(
    failed.run.log.filter((e) => e.id === 9).map((e) => e.end - e.at),
    [6, 8, 12, 4],
  )
  assert.equal(failed.ledger.length, 0)
  const transient = execute(begin(configure(s, 9, { option: 1 })))
  assert.equal(transient.run.stage, 'success')
  assert.deepEqual(
    transient.run.log.filter((e) => e.id === 9).map((e) => e.output.response),
    [503, 200],
  )
  s = configure(insert(s, 9, 'handler', 'other'), 10, { next: 4 })
  const cached = execute(begin(s))
  assert.equal(cached.run.stage, 'success')
  assert.equal(cached.run.payload.source, 'Local cache')
  assert.equal(execute(begin(configure(s, 10, { option: 1 }))).run.issue, 'escalated')
})
test('Optional modules, schedule, analytics and immutable traces persist in bounded execution history', () => {
  let s = ready()
  for (const k of ['webhook', 'message', 'schedule', 'analytics']) s = insert(s, 1, k)
  const original = JSON.stringify(s)
  let result = execute(begin(s))
  assert.equal(result.run.stage, 'success')
  assert.equal(result.run.payload.origin, 'Webhook')
  assert(result.run.payload.analysis)
  assert(result.elapsed > 300)
  assert.equal(JSON.stringify(s), original)
  const replay = execute(retryFrom(result, 1, 2))
  assert.equal(replay.run.stage, 'success')
  assert.equal(replay.ledger.length, 1)
  for (let i = 0; i < 10; i++) result = execute(begin(result))
  assert.equal(result.history.length, 5)
  assert.equal(result.serial, 11)
  assert.equal(edit(result, s.nodes).run, undefined)
  assert.equal(result.stats.duplicates, 10)
})
test('Paused runs and approval prompts survive JSON restore without crossing a gate or duplicating a write', () => {
  const restore = (s) => JSON.parse(JSON.stringify(s))
  let s = begin(ready())
  for (let i = 0; i < 7; i++) s = restore(step(s))
  assert.equal(s.run.stage, 'approval')
  for (let i = 0; i < 6; i++) s = restore(step(s))
  assert.equal(s.run.stage, 'approval')
  assert.equal(step(s, 'unexpected'), s)
  assert.deepEqual(s.ledger, [])
  const rerouted = configure(s, 3, { option: 2 })
  assert.equal(rerouted.run, undefined)
  assert.equal(execute(begin(rerouted)).run.issue, 'tenant')
  const granted = restore(step(s, 'yes'))
  const changed = restore(granted)
  changed.run.payload.draft = 'Other draft'
  assert.equal(step(changed).run.issue, 'gate')
  assert.deepEqual(step(changed).ledger, [])
  const saved = restore(step(granted))
  assert.equal(saved.run.stage, 'success')
  assert.deepEqual(step(saved), saved)
  const retry = restore(retryFrom(saved, 1, 7))
  assert.equal(step(retry).run.stage, 'approval')
  assert.deepEqual(execute(retry).ledger, saved.ledger)
  assert.equal(execute(retry).stats.duplicates, 1)
})
test('One human decision only authorizes one database operation', () => {
  const twoWrites = configure(insert(ready(), 8, 'database'), 9, { option: 1 })
  const blocked = execute(begin(twoWrites))
  assert.equal(blocked.run.issue, 'gate')
  assert.equal(blocked.ledger.length, 1)
  assert.equal(blocked.stats.approved, 1)
  const reviewed = execute(begin(insert(twoWrites, 8, 'approval')))
  assert.equal(reviewed.run.stage, 'success')
  assert.equal(reviewed.ledger.length, 2)
  assert.equal(reviewed.stats.approved, 2)
})
test('Duplicate node IDs and normal edges leading into a failure handler are invalid', () => {
  const s = ready()
  assert.equal(check([...s.nodes, { ...s.nodes[1] }]).error, 'orphan')
  assert.equal(check(insert(s, 4, 'handler').nodes).error, 'noerror')
  const api = insert(s, 3, 'api')
  const wrong = configure(insert(api, 9, 'handler', 'other'), 9, { next: 10 })
  assert.equal(check(wrong.nodes).error, 'noerror')
})
test('Retrying historical output does not silently re-enable a revoked permission', () => {
  const saved = execute(begin(ready()))
  for (const id of [4, 5, 6, 7, 8]) {
    const revoked = configure(saved, id, { grant: false })
    const replay = execute(retryFrom(revoked, 1, 7))
    assert.equal(replay.run.issue, 'permission')
    assert.equal(replay.run.node, id)
    assert.equal(replay.stats.duplicates, 0)
    assert.deepEqual(replay.ledger, saved.ledger)
    assert.equal(saved.nodes.find((n) => n.id === id).grant, true)
  }
})
