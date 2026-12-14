import test from 'node:test'
import assert from 'node:assert/strict'
import { evidenceFor, implementationEvidence } from '../src/engineering/evidence.ts'

test('all case studies expose bilingual evidence and measurement boundaries', () => {
  const slugs = ['b-crm', 'cardevo', 'starcars', 'b-ai', 'portfolio', 'interactive-portfolio']
  assert.deepEqual(new Set(implementationEvidence.map(e => e.slug)), new Set(slugs))
  assert.equal(implementationEvidence.length, slugs.length)
  for (const slug of slugs) for (const en of [true, false]) {
    const e = evidenceFor(slug, en)
    for (const key of ['title', 'detail', 'limitation', 'measure']) assert.ok(e[key].trim())
    if (e.snapshot) {
      assert.ok(e.snapshot.source.trim())
      assert.ok(e.snapshot.scope.trim())
      assert.ok(e.snapshot.metrics.every(m => m.label.trim() && m.value.trim()))
    }
  }
  assert.equal(evidenceFor('missing', true), undefined)
})

test('production snapshots distinguish observed records from demo and configuration', () => {
  const crm = evidenceFor('b-crm', true).snapshot
  assert.deepEqual(crm.metrics.slice(0, 4).map(m => m.value), ['4,494', '51,697', '12,912', '12,157'])
  assert.match(crm.scope, /already included/)
  assert.match(evidenceFor('cardevo', true).snapshot.scope, /not establish a paying customer/)
  assert.match(evidenceFor('starcars', true).snapshot.scope, /n=4/)
  assert.equal(evidenceFor('b-ai', true).snapshot, undefined)
  assert.equal(evidenceFor('interactive-portfolio', true).snapshot, undefined)
})
