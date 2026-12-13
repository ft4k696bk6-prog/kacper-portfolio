import test from 'node:test'
import assert from 'node:assert/strict'
import {
  freshSurge,
  sourceRecord,
  scaled,
  surgeAction,
  surgeStats,
  surgePreview,
  totals,
  count,
  orgNames,
  agents,
} from '../src/orch/surge.ts'
const start = { type: 'start' },
  run = { type: 'run' },
  step = { type: 'step' }
const configure = (patch) => ({ type: 'configure', patch })
const scale = configure({ workers: scaled(), backup: true })
const restore = configure({ breaker: true, backup: true })
const approve = { type: 'review', reject: [] }
const play = (m, ...actions) => actions.reduce((s, a) => surgeAction(s, m, a), freshSurge())
const timeline = (r, id) => r.jobs.find((j) => j.id === id).trace
const sum = (r) => r.jobs.reduce((n, j) => n + j.trace.reduce((s, e) => s + e.cost, 0), 0)
test('Surge creates actual agent tasks for 82 synthetic events and exposes bounded packet samples', () => {
  const s = play(8, start)
  assert.equal(s.wave.jobs.length, 82)
  assert.deepEqual(
    ['message', 'comment', 'lead', 'post', 'report', 'incident'].map(
      (k) => s.wave.jobs.filter((j) => j.kind === k).length,
    ),
    [40, 15, 12, 8, 4, 3],
  )
  const stats = surgeStats(s, 8)
  assert.equal(stats.alarm, true)
  assert.equal(stats.packets.length, 24)
  assert.equal(stats.packets[0].status, 'retry')
  for (const p of stats.packets) {
    assert(agents.includes(p.agent) && orgNames[p.brand])
    assert(s.wave.jobs.some((j) => j.id === p.id && j.brand === p.brand && j.status === p.status))
  }
  assert.equal(surgeStats(s, 7).packets.length, 0)
})
test('SLA failure, manual overprovisioning and recovery preserve idempotency', () => {
  const r = play(8, start, run)
  assert.equal(r.wave.reason, 'limit')
  const s = surgeAction(surgeAction(r, 8, scale), 8, run)
  assert.equal(s.wave.state, 'review')
  assert.deepEqual(s.wave.jobs, play(8, scale, run).wave.jobs)
  assert.equal(count(s.wave, 'duplicate'), 2)
  assert.equal(count(s.wave, 'approval'), 20)
  assert(!s.wave.receipts.some((k) => k.endsWith('#commit')))
  const rejected = s.wave.jobs.find((j) => j.kind === 'lead')
  const approved = surgeAction(s, 8, { type: 'review', reject: [rejected.id] })
  assert.equal(approved.wave.state, 'won')
  assert.equal(count(approved.wave, 'rejected'), 1)
  assert.equal(totals(approved.wave).approved, 19)
  assert(!approved.wave.receipts.includes(rejected.key + '#commit'))
  assert.deepEqual(surgeAction(approved, 8, approve), approved)
  assert.deepEqual(surgeAction(approved, 8, run), approved)
})
test('No batch approval or queue continuation can bypass QA, or modify other stages before review', () => {
  const s = play(8, start)
  assert.deepEqual(surgeAction(s, 8, approve), s)
  const q = play(8, start, scale, run)
  assert.equal(q.wave.state, 'review')
  assert.deepEqual(surgeAction(q, 8, run), q)
  assert.deepEqual(surgeAction(q, 8, step), q)
  assert.deepEqual(surgeAction(q, 8, configure({ budget: 12 })), q)
  for (const j of q.wave.jobs.filter((j) => j.status === 'approval')) {
    assert.equal(j.trace.at(-1).agent, 'qa')
  }
  assert.equal(totals(q.wave).processed, 62)
  assert.equal(totals(q.wave).backlog, 20)
  assert.equal(totals(q.wave).fixed, 1)
  assert.equal(sum(q.wave), q.wave.cost)
})
test('Budget ceiling prevents dispatch, and resume after funding changes the result', () => {
  const s = play(8, configure({ budget: 10 }), start)
  assert.equal(s.wave.reason, 'budget')
  assert(s.wave.cost <= 10)
  const recovered = surgeAction(
    surgeAction(s, 8, configure({ workers: scaled(), budget: 610, backup: true })),
    8,
    run,
  )
  assert.equal(recovered.wave.state, 'review')
  assert.equal(sum(recovered.wave), recovered.wave.cost)
})
test('Brand-scoped labels, routing priority, worker limits and model selections affect trials', () => {
  const setup = { ...freshSurge().wave.policy, workers: scaled(), backup: true }
  const basic = surgePreview(setup, false)
  const batch = surgePreview({ ...setup, batch: true }, false)
  const cached = surgePreview({ ...setup, batch: true, cache: true }, false)
  assert(batch.cost < basic.cost && batch.elapsed < basic.elapsed)
  assert(cached.hits > 0 && cached.cost < batch.cost)
  assert(surgePreview({ ...setup, model: 'deep', budget: 1500 }, false).cost > basic.cost)
  assert(surgePreview({ ...setup, model: 'light' }, false).rechecks > 0)
  assert.equal(surgePreview({ ...setup, capacity: 1 }, false).reason, 'limit')
  const priority = play(8, configure({ priority: 'brand' }), step).wave
  assert(
    priority.jobs.filter((j) => j.trace.length && j.kind !== 'incident').every((j) => j.brand === 'energy'),
  )
  const paused = play(8, scale, configure({ hold: true }), run).wave
  assert(paused.jobs.filter((j) => j.kind === 'report' || j.kind === 'comment').every((j) => !j.trace.length))
  assert.equal(paused.reason, 'paused')
  const cachedRun = play(8, configure({ ...setup, batch: true, cache: true }), run).wave
  for (const j of cachedRun.jobs.filter((j) => j.trace.some((e) => e.event === 'cached'))) {
    assert(
      cachedRun.jobs.some(
        (other) =>
          other.brand === j.brand &&
          other.kind === j.kind &&
          other.topic === j.topic &&
          other.trace.some((e) => e.event === 'inbox'),
      ),
    )
  }
})
test('Every completed task respects dependencies, timelines, costs and tenant boundaries', () => {
  const s = play(8, start, scale, run, approve)
  assert.equal(s.wave.state, 'won')
  const served = new Set()
  for (const j of s.wave.jobs) {
    assert(j.key.startsWith(j.brand + '/'))
    if (j.status === 'duplicate') continue
    assert(!served.has(j.key))
    served.add(j.key)
    const qa = j.trace.findIndex((e) => e.agent === 'qa')
    assert(qa > 0)
    if (['lead', 'post'].includes(j.kind)) assert(qa < j.trace.findIndex((e) => e.event === 'approve'))
    for (let i = 1; i < j.trace.length; i++) assert(j.trace[i].at >= j.trace[i - 1].at)
  }
  assert.equal(served.size, 80)
  assert.equal(totals(s.wave).processed, 82)
  assert.equal(new Set(s.wave.receipts).size, s.wave.receipts.length)
  assert.deepEqual(s, JSON.parse(JSON.stringify(s)))
})
test('Failed API, missed ACK, retry limits, escalation, DLQ redrive, shared idempotency receipts', () => {
  const s = play(9, start)
  assert.equal(s.fault.reason, 'dead')
  assert.equal(s.fault.jobs.filter((j) => j.status === 'failed').length, 8)
  assert(s.fault.jobs.every((j) => j.tries === 3))
  assert.equal(s.fault.receipts.length, 1)
  assert.equal(timeline(s.fault, 'C-001')[0].status, 504)
  const escalation = surgeAction(s, 9, { type: 'escalate', id: 'C-001' })
  assert.equal(timeline(escalation.fault, 'C-001').at(-1).event, 'escalate')
  assert.deepEqual(surgeAction(escalation, 9, { type: 'escalate', id: 'C-001' }), escalation)
  const recovered = surgeAction(surgeAction(escalation, 9, restore), 9, run)
  assert.equal(recovered.fault.state, 'won')
  assert.equal(recovered.fault.receipts.length, 8)
  assert.equal(new Set(recovered.fault.receipts).size, 8)
  assert.equal(totals(recovered.fault).duplicates, 1)
  assert.equal(totals(recovered.fault).fixed, 8)
  assert.equal(sum(recovered.fault), recovered.fault.cost)
  assert(timeline(recovered.fault, 'C-001').some((e) => e.event === 'replay' && e.via === 'fallback'))
  assert.deepEqual(surgeAction(recovered, 9, { type: 'retry', id: 'C-001' }), recovered)
})
test('Breaker and fallback are separate controls. Adaptive recovery can instead pace the primary route', () => {
  for (const patch of [{}, { backup: true }, { breaker: true }]) {
    assert.equal(play(9, configure(patch), run).fault.state, 'failed')
  }
  const policy = { backoff: true, timeout: 2, retries: 4, rate: 2 }
  const a = play(9, configure(policy), run).fault
  assert.equal(a.state, 'won')
  assert.deepEqual(
    timeline(a, 'C-001')
      .filter((e) => e.via)
      .map((e) => e.at),
    [1, 5, 9],
  )
  const concurrent = play(
    9,
    configure({ ...policy, rate: 8, workers: { ...a.policy.workers, crm: 8 } }),
    run,
  ).fault
  assert.deepEqual(
    timeline(concurrent, 'C-001')
      .filter((e) => e.via)
      .map((e) => e.at),
    [1, 2, 4, 8],
  )
  assert.equal(play(9, configure({ ...policy, timeout: 1 }), run).fault.state, 'failed')
  assert.equal(play(9, configure({ ...policy, retries: 1 }), run).fault.state, 'failed')
  const over = play(9, configure({ ...policy, rate: 4 }), run).fault
  assert(over.jobs.some((j) => j.trace.some((e) => e.status === 429)))
})
test('Step replay is deterministic; trial comparison and cumulative metrics survive JSON persistence', () => {
  const a = play(8, start, { type: 'baseline' }, scale, run, approve)
  let s = play(8, start, { type: 'baseline' }, scale)
  for (let i = 0; i < 20; i++) s = surgeAction(s, 8, step)
  s = surgeAction(s, 8, approve)
  assert.deepEqual(s.wave.jobs, a.wave.jobs)
  assert.deepEqual(s.baselines.wave.workers, freshSurge().wave.policy.workers)
  const o = [start, restore, run].reduce((r, c) => surgeAction(JSON.parse(JSON.stringify(r)), 9, c), a)
  const z = surgeStats(o, 10)
  assert.equal(z.backlog, 0)
  assert.equal(z.processed, 90)
  assert.equal(z.approved, 20)
  assert.equal(z.duplicates, 3)
  assert.equal(z.errors, 9)
  assert.equal(z.cost, sum(o.wave) + sum(o.fault))
  assert.equal(z.elapsed, o.wave.tick + o.fault.tick)
  assert.equal(z.alarm, false)
  assert.deepEqual(o.wave, a.wave)
})
test('Same-key redeliveries preserve their original brand and source payload', () => {
  for (const en of [true, false]) {
    const jobs = play(8, start).wave.jobs
    const seen = new Map()
    for (const j of jobs) {
      const source = sourceRecord(j, en)
      assert.equal(j.brand, source.tenant)
      assert(source.message && source.source && source.topic)
      if (seen.has(j.key)) assert.deepEqual(seen.get(j.key), source)
      seen.set(j.key, source)
    }
    assert.equal(seen.size, 80)
  }
})
test('Deterministic policy sweep keeps budget, retry and completion bounds', () => {
  for (let z = 0; z < 80; z++) {
    const m = z % 2 ? 8 : 9
    const c = {
      capacity: 1 + (z % 12),
      budget: 10 + 12 * z,
      workers: scaled(),
      cache: z % 3 === 0,
      breaker: z % 4 < 2,
      backup: z % 5 < 3,
      batch: z % 7 < 3,
      timeout: 1 + (z % 4),
      rate: 1 + (z % 8),
      retries: z % 6,
      backoff: z % 8 < 5,
      model: ['deep', 'light', 'adaptive'][z % 3],
    }
    const s = play(m, configure(c), run)
    const r = m === 8 ? s.wave : s.fault
    assert(r.cost <= r.policy.budget)
    assert.equal(sum(r), r.cost)
    assert(r.tick <= r.deadline)
    assert.equal(new Set(r.receipts).size, r.receipts.length)
    assert(r.jobs.every((j) => j.trace.filter((e) => e.via).length <= c.retries + 1))
    assert.deepEqual(totals(r), totals(play(m, configure(c), run)[m === 8 ? 'wave' : 'fault']))
  }
})
