import test from 'node:test'
import assert from 'node:assert/strict'
import {
  newCrm,
  markStop,
  setRule,
  denied,
  ready,
  completed,
  newPlan,
  validPlan,
  preview,
  savePlan,
  errors,
  createDebug,
  repair,
} from '../src/star/sideEngine.ts'

test('A withdrawal blocks contact even when the rule would still allow it', () => {
  let c = newCrm()
  assert.deepEqual(denied(c), [5])
  assert.equal(ready(c), false)
  assert.equal(ready(setRule(c, 'deal')), false)
  c = setRule({ ...c, selected: 5 }, 'consent')
  assert.equal(ready(c), true)
  const p = { ...newPlan(c, false), owner: 'Ada', draft: 'fake' }
  assert.equal(preview(c, p, false), '')
  assert.equal(savePlan(c, p), c)
  assert.equal(completed(c), false)
})

test('Staff, follow-up delay, guest budget and explicit confirmation affect the simulated task', () => {
  const c = setRule({ ...newCrm(), selected: 3 }, 'consent')
  const plan = newPlan(c, true)
  assert.equal(validPlan(c, plan), false)
  plan.owner = 'Ola'
  assert.equal(validPlan(c, plan), true)
  assert.equal(validPlan(c, { ...plan, days: 0 }), false)
  assert.equal(validPlan(c, { ...plan, days: 31 }), false)
  assert.equal(validPlan(c, { ...plan, days: 1.9 }), false)
  assert.equal(validPlan(c, { ...plan, owner: 'Unknown' }), false)
  assert.equal(validPlan(c, { ...plan, reminder: '  ' }), false)
  assert.equal(validPlan(c, { ...plan, alternative: 2 }), false)
  assert.match(preview(c, plan, true), /99000/)
  const d = preview(c, plan, false)
  assert.match(d, /BMW X3/)
  assert.equal(savePlan(c, plan), c)
  const saved = savePlan(c, { ...plan, draft: d })
  assert.equal(completed(saved), true)
  assert.equal(saved.plans[3].owner, 'Ola')
  const next = markStop(saved)
  assert.equal(next.plans[3], undefined)
  assert.deepEqual(next.blocked, [5, 3])
  assert.equal(completed(next), false)
})

test('All five contactable guests get distinct local drafts and independent tasks', () => {
  let c = setRule(newCrm(), 'consent')
  const drafts = new Set()
  for (let n = 0; n < 5; n++) {
    c = { ...c, selected: n }
    const plan = { ...newPlan(c, false), owner: 'Robert' }
    const draft = preview(c, plan, false)
    assert.ok(draft)
    drafts.add(draft)
    c = savePlan(c, { ...plan, draft })
  }
  assert.equal(drafts.size, 5)
  assert.equal(Object.keys(c.plans).length, 5)
  assert.equal(completed(c), true)
  const x = setRule(c, 'never')
  assert.equal(completed(x), false)
  assert.deepEqual(denied(x), [5])
})

test('Five independent CRM incidents check every proposed repair and deduplicate replays', () => {
  const fixes = {
    mapping: 'map',
    missing: 'restore',
    format: 'phone',
    network: 'reconnect',
    duplicate: 'reuse',
  }
  for (const fault of errors) {
    const original = createDebug(fault)
    assert.ok(original.status >= 400)
    assert.equal(original.solved, false)
    assert.equal(original.steps.length, 7)
    for (const candidate of Object.values(fixes)) {
      const result = repair(original, candidate)
      assert.equal(result.solved, candidate === fixes[fault])
      assert.equal(original.attempts, 0)
      if (!result.solved) {
        assert.equal(
          result.db.some((row) => row.notified),
          false,
        )
        assert.equal(repair(result, fixes[fault]).solved, true)
        continue
      }
      assert.equal(result.db.length, 1)
      assert.equal(result.db[0].owner, 'Ola')
      assert.equal(result.db[0].notified, true)
      const duplicate = repair(repair(result))
      assert.deepEqual(duplicate.db, result.db)
      assert.equal(duplicate.code, 'REPLAY_CACHED')
      assert.equal(duplicate.status, 200)
    }
  }
})
