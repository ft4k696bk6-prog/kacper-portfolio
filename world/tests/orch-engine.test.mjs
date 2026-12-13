import test from 'node:test'
import assert from 'node:assert/strict'
import {
  add,
  brands,
  classify,
  configure,
  correct,
  current,
  draftFor,
  examples,
  gate,
  initial,
  next,
  ready,
  reviewRoute,
  roles,
  run,
  terminal,
} from '../src/orch/engine.ts'

const enable = { online: true, linked: true, grant: true }
function wired() {
  const s = initial()
  for (const r of ['inbox', 'crm', 'qa']) configure(s, r, enable)
  s.wired = true
  return s
}
const commits = (s) => Object.values(s.leads).flat()
const queued = (s) => Object.values(s.queue).flat()
function pending(s, k = 0, custom) {
  const j = add(s, k, 1, custom)
  run(s, j)
  assert.equal(j.stage, 'gate')
  return j
}
function noCommit(s) {
  assert.deepEqual(s.sent, [])
  assert.deepEqual(commits(s), [])
}

test('Inbox needs installation, a link, permission, wiring and an enabled source before ingestion', () => {
  const s = initial(),
    j = add(s, 1, 1)
  for (const [reason, patch] of [
    ['install', { online: true }],
    ['link', { linked: true }],
    ['permission', { grant: true }],
  ]) {
    assert.equal(ready(s, 'inbox'), reason)
    run(s, j)
    assert.equal(j.stage, 'receive')
    assert.equal(j.reason, reason)
    configure(s, 'inbox', patch)
  }
  run(s, j)
  assert.equal(j.reason, 'wire')
  s.wired = true
  s.sources[j.source] = false
  run(s, j)
  assert.equal(j.reason, 'channel')
  assert.deepEqual(queued(s), [])
  s.sources[j.source] = true
  run(s, j)
  assert.equal(j.stage, 'crm')
  assert.equal(j.reason, 'install')
  configure(s, 'crm', enable)
  run(s, j)
  assert.equal(j.stage, 'qa')
  assert.equal(j.reason, 'install')
  configure(s, 'qa', enable)
  run(s, j)
  assert.equal(j.stage, 'gate')
  assert.equal(j.reason, '')
  assert(j.retry >= 3)
  noCommit(s)
  configure(s, 'inbox', { online: false })
  assert(!s.team.inbox.grant && !s.team.inbox.linked)
})

test('All seven channel fixtures classify into intended tenants, including CRM automation vs cars', () => {
  const s = wired()
  for (const [channel, text, ...expected] of examples) {
    const found = classify(s, text)
    assert.deepEqual(found.intents, expected, channel)
    assert(found.lead, channel)
  }
  assert.deepEqual(classify(s, examples[2][1]).fields, ['15 kWh'])
  assert.equal(classify(s, examples[2][1]).urgent, true)
  s.fast = 'salonu'
  s.leadWords = 'magazyn'
  s.keywords.cardevo = 'stempel'
  const result = classify(s, examples[1][1])
  assert(result.urgent && !result.lead)
  assert.deepEqual(result.intents, [])
})

test('Stepping and running to the human gate produce identical results, with deterministic audit costs', () => {
  const a = wired(),
    b = wired(),
    job = add(a, 2, 1)
  for (const stage of ['classify', 'route', 'crm', 'draft', 'qa', 'gate']) {
    next(a, job, true)
    assert.equal(job.stage, stage)
    noCommit(a)
  }
  assert.equal(current(a, 1), job)
  assert.equal(job.brand, 'energy')
  assert.match(job.assigned, /ENERGY/)
  assert(job.urgent && job.due < 3600 + a.ticks)
  assert(job.draft.includes(draftFor('energy', true)))
  const copy = add(b, 2, 1)
  run(b, copy, true)
  assert.deepEqual(a, b)
  for (const r of roles) {
    gate(a, job, 'approve', r)
    assert.equal(job.stage, 'gate')
    assert.equal(job.reason, 'human')
    assert(!job.approved)
    noCommit(a)
  }
  gate(a, job, 'approve', 'human')
  assert.equal(job.stage, 'done')
  assert(job.approved && terminal(job))
  assert.equal(current(a, 1), undefined)
  assert.deepEqual(a.sent, [job.msg])
  assert.deepEqual(commits(a), a.leads.energy)
  assert.equal(a.leads.energy[0].request, job.id)
  assert.equal(
    job.paid,
    job.history.reduce((total, x) => total + x.cost, 0),
  )
  assert(job.history.every((x, i, all) => x.at > (i === 0 ? job.start : all[i - 1].at)))
  const snapshot = structuredClone(a)
  gate(a, job, 'approve', 'human')
  next(a, job)
  assert.deepEqual(a, snapshot)
})

test('Bad routing and invalid human override cannot put StarCars data in Cardevo', () => {
  const s = wired(),
    j = add(s, 0, 3)
  s.routing.starcars = 'cardevo'
  run(s, j)
  assert.equal(j.stage, 'review')
  assert.equal(j.reason, 'isolation')
  reviewRoute(s, j, 'cardevo')
  assert.equal(j.stage, 'review')
  assert.deepEqual(queued(s), [])
  noCommit(s)
  s.routing.starcars = 'starcars'
  correct(s, j)
  run(s, j)
  assert.equal(j.stage, 'gate')
  assert.deepEqual(s.queue.starcars, [j.id])
  assert.deepEqual(queued(s), [j.id])
  gate(s, j, 'approve', 'human')
  assert.equal(s.leads.starcars.length, 1)
  assert.deepEqual(commits(s), s.leads.starcars)
})

test('Ambiguous, unknown and manually routed messages wait for an authorized human choice', () => {
  const s = wired()
  for (const i of [5, 2, 0]) {
    if (i === 0) s.manual = true
    const j = add(s, i, i, i === 2 ? { source: 'Gmail', text: 'Hi', scope: ['energy'] } : undefined)
    run(s, j)
    assert.equal(j.stage, 'review')
    gate(s, j, 'approve', 'human')
    assert.equal(j.stage, 'review')
    assert(!queued(s).includes(j.id))
    reviewRoute(s, j, j.scope.at(-1))
    run(s, j)
    assert.equal(j.stage, 'gate')
    assert.deepEqual(s.queue[j.scope.at(-1)], [j.id])
    gate(s, j, 'approve', 'human')
  }
  assert.equal(s.sent.length, 3)
  assert.equal(commits(s).length, 2)
  assert.equal(s.leads.energy.length, 0)
})

test('An Inbox scoped only to Dev cannot ingest, classify or queue a StarCars message', () => {
  const s = wired(),
    j = add(s, 0, 1)
  configure(s, 'inbox', { allow: ['dev'] })
  run(s, j)
  assert.equal(j.reason, 'scope')
  assert.equal(j.stage, 'receive')
  assert.deepEqual(j.fields, undefined)
  assert.deepEqual(queued(s), [])
  noCommit(s)
  configure(s, 'inbox', { allow: ['starcars'] })
  run(s, j)
  assert.equal(j.stage, 'gate')
})

test('CRM and QA scopes guard their own steps and allow a corrected retry', () => {
  const s = wired(),
    j = add(s, 1, 1)
  for (const r of ['crm', 'qa']) configure(s, r, { allow: ['energy'] })
  run(s, j)
  assert.equal(j.stage, 'crm')
  assert.equal(j.reason, 'scope')
  assert.equal(j.assigned, undefined)
  configure(s, 'crm', { allow: ['cardevo'] })
  run(s, j)
  assert.equal(j.stage, 'qa')
  assert.equal(j.reason, 'scope')
  noCommit(s)
  configure(s, 'qa', { allow: ['cardevo'] })
  run(s, j)
  assert.equal(j.stage, 'gate')
})

test('A pending approval revalidates grants, scopes, source, wiring and queue membership at commit', () => {
  for (const r of ['inbox', 'crm', 'qa']) {
    for (const deny of [{ grant: false }, { allow: ['energy'] }, { linked: false }]) {
      const s = wired(),
        j = pending(s)
      configure(s, r, deny)
      gate(s, j, 'approve', 'human')
      assert.equal(j.stage, 'gate')
      noCommit(s)
      configure(s, r, { ...enable, allow: [...brands] })
      gate(s, j, 'approve', 'human')
      assert.equal(j.stage, 'done')
    }
  }
  for (const revoke of [
    (s, j) => (s.sources[j.source] = false),
    (s) => (s.wired = false),
    (s, j) => (j.scope = []),
    (s) => (s.queue.starcars = []),
  ]) {
    const s = wired(),
      j = pending(s)
    revoke(s, j)
    gate(s, j, 'approve', 'human')
    assert.equal(j.stage, 'gate')
    noCommit(s)
  }
})

test('Editing returns to QA. Short, unfilled or cross-brand drafts cannot be approved', () => {
  for (const text of [
    '?',
    'Proponuję [MODEL] dziś',
    'Dla klienta {name}',
    'Dziękujemy za kontakt z Cardevo.',
  ]) {
    const s = wired(),
      j = pending(s)
    gate(s, j, 'edit', 'human', text)
    assert.equal(j.stage, 'qa')
    gate(s, j, 'approve', 'human')
    run(s, j)
    assert.equal(j.stage, 'qa')
    assert.equal(j.reason, 'quality')
    noCommit(s)
    gate(s, j, 'edit', 'human', 'Proszę podać rocznik Audi.')
    run(s, j)
    assert.equal(j.stage, 'gate')
    gate(s, j, 'approve', 'human')
    assert.equal(j.stage, 'done')
  }
})

test('Research has its own permission, adds context and still needs QA and approval', () => {
  const s = wired(),
    j = pending(s)
  gate(s, j, 'research', 'human')
  assert.equal(j.stage, 'gate')
  assert.equal(j.reason, 'permission')
  configure(s, 'research', { ...enable, allow: ['energy'] })
  gate(s, j, 'research', 'human')
  assert.equal(j.stage, 'gate')
  configure(s, 'research', { allow: ['starcars'] })
  gate(s, j, 'research', 'human')
  assert.equal(j.stage, 'qa')
  const report = JSON.parse(j.history.at(-1).info)
  assert.deepEqual(report.known, j.fields)
  assert.equal(report.missing, 'year')
  run(s, j)
  assert.equal(j.stage, 'gate')
  gate(s, j, 'return', 'human')
  assert.equal(j.stage, 'draft')
  run(s, j)
  gate(s, j, 'reject', 'human')
  gate(s, j, 'approve', 'human')
  assert.equal(j.stage, 'rejected')
  noCommit(s)
  const retry = pending(s)
  gate(s, retry, 'approve', 'human')
  assert.equal(commits(s).length, 1)
})

test('Ingestion dedup and idempotent approval independently stop replays, including after reload', () => {
  for (const dedup of [true, false]) {
    const before = wired()
    before.dedup = dedup
    const j = pending(before)
    gate(before, j, 'approve', 'human')
    const s = JSON.parse(JSON.stringify(before))
    const replay = add(s, 0, 2)
    run(s, replay)
    assert.equal(replay.stage, dedup ? 'duplicate' : 'gate')
    gate(s, replay, 'approve', 'human')
    assert.equal(replay.stage, 'duplicate')
    assert(!replay.approved)
    assert.equal(s.sent.length, 1)
    assert.equal(commits(s).length, 1)
  }
})

test('Repeated customer references reuse the same agent within one brand but never across brands', () => {
  const s = wired()
  const lead = (scope, text) => pending(s, 0, { scope: [scope], text, ref: 'DEMO-SHARED', source: 'Gmail' })
  const car = lead('starcars', 'Ile kosztuje import BMW?')
  gate(s, car, 'approve', 'human')
  const follow = lead('starcars', 'Ile kosztuje import Audi?')
  assert.equal(follow.assigned, car.assigned)
  gate(s, follow, 'approve', 'human')
  const energy = lead('energy', 'Ile kosztuje magazyn energii?')
  assert.notEqual(energy.assigned, car.assigned)
  gate(s, energy, 'approve', 'human')
  assert.equal(s.leads.energy.length, 1)
  assert.equal(s.leads.starcars.length, 1)
  assert.equal(s.sent.length, 3)
})

test('Inspector replays preserve the identity of a built-in message with an explicit reference', () => {
  const s = wired(),
    a = pending(s, 0)
  gate(s, a, 'approve', 'human')
  const j = add(s, a.trial, a.run, { text: a.text, ref: a.ref, scope: a.scope, source: a.source })
  run(s, j)
  assert.equal(j.stage, 'duplicate')
  assert.equal(s.sent.length, 1)
})

test('Operators can discard a QA-blocked edit without bypassing validation', () => {
  const s = wired(),
    a = pending(s, 0)
  gate(s, a, 'edit', 'human', '?')
  run(s, a)
  assert.equal(a.reason, 'quality')
  gate(s, a, 'approve', 'human')
  noCommit(s)
  gate(s, a, 'reject', 'human')
  assert.equal(a.stage, 'rejected')
  noCommit(s)
})
