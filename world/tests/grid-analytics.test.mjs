import test from 'node:test'
import assert from 'node:assert/strict'
import { factory, plantDefaults, interventions, storageTest } from '../src/grid/analytics-model.ts'
import { slots } from '../src/grid/campaign.ts'
import { defaults, dt, weatherTypes } from '../src/grid/engine.ts'

test('Each storage incident starts stalled and requires one effective intervention', () => {
  const keys = ['link', 'rule', 'storage', 'power', 'array']
  for (let i = 0; i < keys.length; i++) {
    const broken = storageTest(i)
    assert.equal(broken.frame.charge, 0)
    assert.equal(broken.passed, false)
    const working = interventions.filter((id) => storageTest(i, id).passed)
    assert.deepEqual(working, [keys[i]])
    const solved = storageTest(i, keys[i])
    assert(solved.frame.charge > 0)
    assert(solved.frame.soc > solved.frame.startSoc)
    assert.deepEqual(storageTest(i), broken)
  }
})
test('Adding roof slots in the diagnostic lab preserves the selected modules', () => {
  const old = [4, 5, 0]
  assert.deepEqual(slots({ ...defaults(), panels: old }, 5), [4, 5, 0, 1, 2])
  assert.deepEqual(slots({ ...defaults(), panels: old }, 2), [4, 5])
  assert.deepEqual(old, [4, 5, 0])
})
test('Industrial dispatch preserves energy including losses and respects battery ratings', () => {
  for (const weather of weatherTypes)
    for (const shift of [true, false])
      for (const limit of [80, 170, 230]) {
        const plant = factory({ ...plantDefaults, battery: true, weather, shift, limit })
        assert.equal(plant.rows.length, 96)
        for (const row of plant.rows) {
          assert(row.soc >= 25 - 1e-8 && row.soc <= 250 + 1e-8)
          assert(row.charge <= 75 && row.discharge <= 75)
          assert(Math.abs((row.net + row.pv - row.gross) * dt + row.before - row.soc - row.loss) < 1e-8)
          assert.equal(row.charge * row.discharge, 0)
          assert(row.apparent >= Math.abs(row.net))
        }
      }
})
test('Peak shaving, shift scheduling, reactive compensation and off-shift alerts use different signals', () => {
  const baseline = factory(plantDefaults)
  assert(baseline.peak.imported > plantDefaults.limit)
  assert(baseline.alert)
  const battery = factory({ ...plantDefaults, battery: true })
  const shifted = factory({ ...plantDefaults, shift: true })
  const corrected = factory({ ...plantDefaults, compensate: true })
  const stopped = factory({ ...plantDefaults, stopLeak: true })
  assert(battery.peak.imported < baseline.peak.imported)
  assert(shifted.peak.imported < baseline.peak.imported)
  assert.equal(
    shifted.rows.reduce((s, r) => s + r.gross, 0),
    baseline.rows.reduce((s, r) => s + r.gross, 0),
  )
  assert.equal(corrected.imported, baseline.imported)
  assert(corrected.maxKVA.apparent < baseline.maxKVA.apparent)
  assert.equal(stopped.alert, undefined)
  assert(Math.abs(baseline.imported - stopped.imported - 42 * 3) < 1e-6)
})
