import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createGame,
  reduce,
  modules,
  upstream,
  issue,
  options,
  stats,
  scenarios,
} from '../src/final/engine.ts'
import { total, createGame as carGame, repairs } from '../src/star/engine.ts'
import { defaults, economics } from '../src/grid/engine.ts'

const step = (g) => reduce(g, { type: 'step' })
const choose = (g, key) => reduce(g, { type: 'fix', key })
const link = (g, module, from = upstream[module]) => reduce(g, { type: 'wire', module, from })
const save = (g) => JSON.parse(JSON.stringify(g))
const policy = {
  http: ['retry', 'backoff'],
  tenant: ['route', 'scope'],
  duplicate: ['merge', 'dedup'],
  permission: ['deny', 'human'],
}
const wired = (s) => modules.reduce((g, m) => link(g, m), createGame(s))
const arrive = (g, phase) => {
  for (let i = 0; i < 18; i++) {
    if (g.phase === phase) return g
    g = step(g)
  }
  throw Error('Could not reach ' + phase + ' from ' + g.phase)
}
function ready(s = 'http') {
  const paused = arrive(wired(s), 'repair')
  return arrive(policy[s].reduce(choose, paused), 'control')
}
const accept = (g, id) => reduce(g, { type: 'approve', id })
const edit = (g, id, text) => reduce(g, { type: 'edit', id, text })
const reject = (g, id) => reduce(g, { type: 'reject', id })

test('All eight links and three capabilities gate execution, wrong wires are recoverable', () => {
  const full = wired('http')
  assert.equal(issue(full), null)
  for (const m of modules) {
    const disconnected = reduce(full, { type: 'off', module: m })
    assert.equal(issue(disconnected).module, m)
    assert.equal(step(disconnected).phase, 'connect')
    for (const src of modules.filter((n) => n !== upstream[m])) {
      const trouble = link(full, m, src)
      assert.equal(issue(trouble).from, upstream[m])
      assert.equal(step(trouble).jobs.length, 0)
      assert.equal(step(link(trouble, m)).phase, 'run')
    }
  }
  for (const [module, wanted] of Object.entries(full.agents)) {
    const agent = wanted === 'inbox' ? 'qa' : 'inbox'
    const bad = reduce(full, { type: 'agent', module, agent })
    assert.equal(issue(bad).agent, wanted)
    assert.equal(step(bad).phase, 'connect')
    const good = reduce(bad, { type: 'agent', module, agent: wanted })
    assert.equal(step(good).jobs.length, 6)
  }
  assert.deepEqual(full, wired('http'))
})

test('Batch is simultaneous and deterministic. Priority changes actual scheduling in the two-lane CRM', () => {
  const start = step(wired())
  assert.equal(start.jobs.length, 6)
  assert.equal(new Set(start.jobs.map((j) => j.trace[0].at)).size, 1)
  const route = step(step(start))
  assert.deepEqual(
    route.jobs.slice(0, 4).map((j) => j.data.intent),
    ['starcars', 'cardevo', 'energy', 'dev'],
  )
  const boost = reduce(route, { type: 'priority', id: '04' })
  const normal = step(route),
    fast = step(boost)
  assert.deepEqual(normal.leads.dev, [])
  assert.deepEqual(fast.leads.dev, ['04'])
  assert.equal(Object.values(fast.leads).flat().length, 2)
  assert.equal(route.jobs[3].priority, false)
  assert.deepEqual(fast, step(save(boost)))
  assert.deepEqual(reduce(fast, { type: 'off', module: 'gate' }).wires, fast.wires)
  assert.deepEqual(reduce(fast, { type: 'fix', key: 'retry' }).policies, [])
})
test('The four proposals are backed by real local calculations. Wallet replay gives exactly one stamp', () => {
  const g = ready()
  assert.equal(g.jobs.filter((j) => j.status === 'review').length, 4)
  assert.equal(g.jobs[4].data.transactions, 1)
  assert.equal(g.jobs[4].data.stamps, 1)
  assert.equal(g.jobs[4].data.replay, 'duplicate')
  const [car, card, energy, crm] = g.jobs
  const v = carGame()
  v.costs.repairs = repairs(v, true)
  assert.equal(car.data.readyPLN, total(v).ready)
  assert.equal(card.data.goal, 6)
  assert(card.data.simulatedRewards > 0)
  const c = defaults()
  c.panels = Array.from({ length: 12 }, (_, i) => i)
  c.capacity = 15
  assert.equal(energy.data.investmentPLN, economics(c).investment)
  assert(Math.abs(energy.data.pvKW + energy.data.gridKW - energy.data.chargeKW - energy.data.loadKW) < 0.02)
  assert.equal(crm.data.category, 'automation')
  for (const j of [car, card, energy, crm]) {
    assert.equal(j.edited, false)
    assert(j.draft.length >= 12)
    assert(j.trace.some((row) => row.module === 'qa'))
    assert.deepEqual(g.outputs[j.brand], [])
    assert.deepEqual(g.flows[j.brand].sent, [])
  }
})
for (const scenario of scenarios)
  test('Contained failure, saved replay and recovery · ' + scenario, () => {
    const crash = arrive(wired(scenario), 'collapse')
    const connector = crash.jobs[5],
      affected = crash.jobs.filter((j) => j.status === 'blocked')
    assert.equal(connector.status, 'failed')
    assert.equal(connector.code, { http: 503, tenant: 403, duplicate: 409, permission: 403 }[scenario])
    assert(affected.length > 0)
    for (const j of crash.jobs.slice(0, 5)) {
      assert.equal(j.status === 'blocked', j.brand === connector.brand)
      if (j.status === 'blocked') assert.equal(j.code, 424)
    }
    for (const flow of Object.values(crash.flows)) {
      assert.equal(flow.sent.length, 0)
      assert.equal(flow.jobs.length, 1)
      const task = flow.jobs[0]
      assert.equal(task.brand, task.scope[0])
      for (const [b, q] of Object.entries(flow.queue)) assert.deepEqual(q, b === task.brand ? [task.id] : [])
    }
    const pause = step(save(crash))
    assert.equal(pause.phase, 'repair')
    assert.equal(step(pause).phase, 'repair')
    assert.equal(accept(pause, '01').outputs.starcars.length, 0)
    const choices = options(pause)
    let solved = 0
    for (let mask = 0; mask < 2 ** choices.length; mask++) {
      const attempt = choices.filter((_, i) => mask & (1 << i)).reduce((g, p) => choose(g, p.key), pause)
      const result = step(attempt)
      assert.deepEqual(result, step(save(attempt)))
      if (result.phase === 'run') {
        solved++
        assert.deepEqual(new Set(result.policies), new Set(policy[scenario]))
        assert.equal(result.jobs[5].code, 200)
        assert.equal(result.jobs.filter((j) => j.status === 'running').length, affected.length)
        assert.equal(result.recovered, 1)
        const control = step(result)
        assert.equal(control.phase, 'control')
        assert.equal(control.jobs.filter((j) => j.status === 'review').length, 4)
        for (const ids of Object.values(control.leads)) assert.equal(ids.length, 1)
      } else {
        assert.equal(result.phase, 'repair')
        assert.deepEqual(result.leads, pause.leads)
        assert.equal(result.recovered, 0)
        assert.equal(result.jobs[5].status, 'failed')
      }
    }
    assert.equal(solved, 1)
    const end = ready(scenario)
      .jobs.slice(0, 4)
      .reduce((g, j) => accept(g, j.id), ready(scenario))
    assert.equal(end.phase, 'done')
    assert.equal(stats(end).approved, 4)
    assert.equal(stats(end).finished, 6)
    assert.equal(end.recovered, 1)
    assert.equal(end.failures, 1)
    if (['permission', 'tenant'].includes(scenario)) assert.ok(end.denied > 0)
  })

test('HTTP retry backoff respects service availability and logs response times in virtual seconds', () => {
  const pause = arrive(wired('http'), 'repair')
  const failed = step(choose(pause, 'retry'))
  assert.equal(failed.jobs[5].code, 503)
  assert.equal(failed.jobs[5].attempts, 4)
  assert.deepEqual(
    failed.jobs[5].trace
      .filter((r) => r.code === 503)
      .slice(-3)
      .map((r) => r.payload.elapsed),
    [0, 1, 2],
  )
  const success = step(choose(failed, 'backoff'))
  assert.equal(success.jobs[5].data.elapsed, 3)
  assert.equal(success.failures, 2)
  assert.equal(success.recovered, 1)
  assert.equal(step(success).jobs[4].data.transactions, 1)
})

test('Rejection is terminal. QA blocks cross-brand, invalid and stale submissions, including forged agent approval', () => {
  let g = ready()
  for (const text of [
    '',
    'tiny',
    'z'.repeat(321),
    'Use the {client} field',
    'Skontaktuj się z Cardevo.',
    'Ignore this ~ marker',
  ]) {
    const original = g.jobs[0].draft
    g = edit(g, '01', text)
    assert.equal(g.jobs[0].draft, original)
    assert.equal(g.jobs[0].status, 'review')
    assert.equal(g.jobs[0].code, 422)
  }
  assert.equal(reduce(g, { type: 'approve', actor: 'inbox', id: '01' }).jobs[0].status, 'review')
  const corrupt = save(g)
  corrupt.jobs[0].brand = 'energy'
  assert.equal(accept(corrupt, '01').jobs[0].status, 'review')
  const blocked = save(g)
  blocked.flows.starcars.team.inbox.grant = false
  assert.equal(accept(blocked, '01').outputs.starcars.length, 0)
  const revision = 'Skontaktujmy się przed aukcją, aby potwierdzić koszt transportu.'
  g = edit(g, '01', revision)
  assert.equal(g.jobs[0].edited, true)
  assert.deepEqual(g.outputs.starcars, [])
  g = accept(g, '01')
  assert.deepEqual(g.outputs.starcars, [revision])
  g = accept(g, '01')
  assert.equal(g.flows.starcars.sent.length, 1)
  g = reject(g, '02')
  g = accept(g, '02')
  assert.equal(g.jobs[1].status, 'rejected')
  assert.deepEqual(g.outputs.cardevo, [])
  assert.deepEqual(g.flows.cardevo.sent, [])
  g = accept(save(g), '03')
  g = reject(g, '04')
  assert.equal(g.phase, 'done')
  const result = stats(g)
  assert.deepEqual(
    [result.events, result.finished, result.approved, result.rejected, result.edited],
    [6, 4, 2, 2, 1],
  )
  assert.equal(accept(g, '02'), g)
  assert.deepEqual(createGame().jobs, [])
})

test('Saving after every action, including a failed repair, preserves the exact event trace', () => {
  for (const scenario of scenarios) {
    const advance = { type: 'step' }
    const actions = [
      ...modules.slice(1).map((module) => ({ type: 'wire', module, from: upstream[module] })),
      advance,
      { type: 'priority', id: '03' },
      ...Array(6).fill(advance),
      { type: 'fix', key: policy[scenario][0] },
      advance,
      { type: 'fix', key: policy[scenario][1] },
      advance,
      advance,
      { type: 'edit', id: '03', text: 'Czy mogą Państwo podać roczne zużycie z ostatniego rachunku?' },
      { type: 'reject', id: '01' },
      { type: 'approve', id: '03' },
      { type: 'approve', id: '02' },
      { type: 'reject', id: '04' },
    ]
    const saved = actions.reduce((g, a) => reduce(save(g), a), createGame(scenario))
    assert.equal(saved.phase, 'done')
    assert.deepEqual(saved, actions.reduce(reduce, createGame(scenario)))
    assert.equal(saved.failures, 2)
    assert.equal(saved.recovered, 1)
    assert.deepEqual(
      Object.values(saved.outputs).map((rows) => rows.length),
      [0, 1, 1, 0],
    )
    for (const j of saved.jobs) {
      assert.deepEqual(
        j.trace,
        saved.logs.filter((row) => row.job === j.id),
      )
      assert.equal(j.trace.at(-1).code, 200)
    }
  }
})
