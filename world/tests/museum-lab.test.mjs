import test from 'node:test'
import assert from 'node:assert/strict'
import {
  runExample,
  inputs,
  newSystem,
  handle,
  select,
  blank,
  save,
  makeTables,
  schemas,
  parentOf,
  childOf,
  duplicateTrial,
  retryTrial,
  heavy,
  perfTrial,
} from '../src/museum/lab.ts'

test('Code lab calls chapter functions with deterministic outcomes and input sensitivity', () => {
  const run = (k, v = {}) => runExample(k, { ...inputs(k, false), ...v }).output
  assert.equal(run('crm').prediction, 'automation')
  assert.equal(run('crm', { text: 'Potrzebuję pomocy, hasło nie działa!' }).prediction, 'support')
  assert.deepEqual(run('ai').intents, ['energy'])
  assert.deepEqual(run('ai', { text: 'CRM oraz fotowoltaika' }).intents, ['energy', 'dev'])
  assert.equal(run('solar', { a: 0 }).pv, 0)
  assert(run('solar').pv > run('solar', { weather: 'rain' }).pv)
  assert(run('wallet', { a: 2 }).rewards > run('wallet', { a: 10 }).rewards)
  assert(run('car').ready < run('car', { a: 26000 }).ready)
  assert.equal(run('dedup').accepted, 1)
  assert.equal(run('dedup', { check: false }).accepted, 2)
  assert.throws(() => run('wallet', { a: 0 }), /range/)
  assert.throws(() => run('car', { b: NaN }), /range/)
  assert.throws(() => run('solar', { a: 24 }), /range/)
})

const client = (method, body, id = 'lead-1', auth = true, parent = 'customer-1') => ({
  method,
  body,
  id,
  auth,
  parent,
})
test('HTTP POST, GET, PATCH and Wallet updates share local SQL state and preserve history', () => {
  const original = newSystem()
  const created = handle(original, client(0, 'Test A'))
  assert.equal(created.log[0].status, 201)
  assert.deepEqual(created.log[0].via, ['ui', 'api', 'logic', 'db'])
  assert.equal(original.db.lead.length, 2)
  const read = handle(created, client(1, '', 'lead-3'))
  assert.equal(read.log[0].result.record.name, 'Test A')
  const modified = handle(read, client(2, 'Test B', 'lead-3'))
  assert.equal(read.db.lead[2].name, 'Test A')
  assert.equal(select(modified.db, 'lead', 'test b')[0].rev, 2)
  const wallet = handle(modified, client(3, 'VIP', 'card-1'))
  assert.equal(wallet.db.card[0].name, 'VIP')
  assert.equal(wallet.db.card[0].rev, 2)
  assert.equal(wallet.log.length, 4)
  const blocked = handle(wallet, client(0, 'Test C'))
  assert.equal(blocked.log[0].status, 429)
  assert.deepEqual(blocked.db, wallet.db)
  assert.equal(handle({ ...blocked, clock: 0 }, client(0, 'Test C')).log[0].status, 201)
})
test('HTTP errors stop at their failing tier and repeated webhooks cannot duplicate receipts', () => {
  const s = newSystem()
  for (const [request, code, layer] of [
    [client(0, 'A', 'lead-1', false), 401, 'api'],
    [client(0, '   '), 400, 'logic'],
    [client(3, 'X', 'no-id'), 404, 'db'],
    [client(0, 'X', 'lead-1', true, 'customer-404'), 422, 'db'],
    [client(0, 'crm ALPHA'), 409, 'db'],
  ]) {
    const out = handle(s, request)
    assert.equal(out.log[0].status, code)
    assert.equal(out.log[0].via.at(-1), layer)
    assert.equal(out.db, s.db)
  }
  const request = client(4, 'e-004')
  const one = handle(s, request),
    two = handle(one, request)
  assert.equal(one.log[0].status, 202)
  assert.equal(two.log[0].status, 200)
  assert.equal(two.log[0].result.replay, true)
  assert.deepEqual(two.events, ['e-004'])
})
test('Every educational chain checks parent integrity, revisions, uniqueness and closure order', () => {
  const db = makeTables()
  for (const chain of schemas) {
    for (const [i, t] of chain.entries()) {
      assert.equal(parentOf(t), chain[i - 1])
      assert.equal(childOf(t), chain[i + 1])
      const prev = db[t][0]
      assert.equal(save(db, t, { ...prev, parent: 'missing' }).code, 422)
      assert.equal(save(db, t, { ...prev, name: '  ' }).code, 400)
      assert.equal(save(db, t, { ...prev, rev: 0 }).code, 412)
      assert.equal(save(db, t, { ...prev, id: '' }).code, 409)
      assert.equal(save(db, t, { ...prev, closed: true }).code, i === chain.length - 1 ? 200 : 423)
      const row = { ...blank(prev.parent), name: 'Example' }
      const ins = save(db, t, row)
      assert.equal(ins.code, 201)
      assert.equal(select(ins.db, t, 'AMPLE', prev.parent).length, 1)
      assert.equal(select(ins.db, t, 'AMPLE', 'unrelated').length, 0)
      assert.equal(save(ins.db, t, { ...ins.row, name: 'Edited' }).row.rev, 2)
    }
  }
  const closed = save(db, 'customer', { ...blank('org-1'), name: 'Archived', closed: true })
  assert.equal(save(closed.db, 'lead', { ...blank(closed.row.id), name: 'Child' }).code, 423)
})
test('Arena rejects false positive duplicate filters and unsafe replay after an ambiguous timeout', () => {
  assert.equal(duplicateTrial('none').ok, false)
  assert.equal(duplicateTrial('person').ok, false)
  assert.equal(duplicateTrial('event').ok, true)
  assert.equal(retryTrial(5, 'flat', true).ok, false)
  assert.equal(retryTrial(2, 'backoff', true).ok, false)
  assert.equal(retryTrial(3, 'backoff', false).ok, false)
  const recovered = retryTrial(3, 'backoff', true)
  assert(recovered.ok)
  assert.deepEqual(
    recovered.log.map((a) => [a.second, a.status, a.action]),
    [
      [0, 503, 'WAIT'],
      [1, 503, 'WAIT'],
      [3, 504, 'INSERT'],
      [7, 200, 'REPLAY'],
    ],
  )
})
test('Mobile workload model enforces pixel, memory and detail constraints separately', () => {
  assert(!perfTrial(heavy).ok)
  const lean = { ...heavy, scale: 1, objects: 500, animations: 100, effects: false, lazy: true }
  assert(perfTrial(lean).ok)
  assert(!perfTrial({ ...lean, size: 4096 }).ok)
  assert(!perfTrial({ ...lean, scale: 0.5 }).ok)
  assert(!perfTrial({ ...lean, animations: 0 }).ok)
  assert(!perfTrial({ ...lean, objects: 100 }).ok)
})
