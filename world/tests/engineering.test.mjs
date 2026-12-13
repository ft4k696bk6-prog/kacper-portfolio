import { test } from 'node:test'
import assert from 'node:assert/strict'
import { caseStudies, caseSlugs } from '../src/engineering/projects.ts'
import { competenceMap } from '../src/engineering/profile.ts'

test('each map entry has a stable, unique anchor and a case study in both languages', () => {
  const links = en => competenceMap(en).flatMap(group => group.items)
  const pl = links(false), en = links(true)
  assert.equal(new Set(pl.map(item => item.id)).size, pl.length)
  assert.deepEqual(pl.map(({id, slug}) => [id, slug]), en.map(({id, slug}) => [id, slug]))
  for (const entry of [...pl,...en]) {
    assert(caseSlugs.includes(entry.slug), entry.name)
    assert(entry.text.trim(), entry.name)
  }
  for (const name of ['OpenAI','Anthropic · Claude','OpenAI Codex','Google Gemini','MCP']) {
    assert(pl.some(item => item.name === name), name)
  }
})

test('localized diagrams have matching stages, examples, decisions and limits', () => {
  const english = caseStudies(true)
  for (const [i,study] of caseStudies(false).entries()) {
    const other = english[i]
    assert.equal(other.url, '/en' + study.url)
    for (const key of ['scenario','sample','decision','limit']) {
      assert(study[key] && other[key])
      assert.notEqual(study[key], other[key])
    }
    for (const key of ['flow','parallel']) {
      assert.equal(study[key]?.length, other[key]?.length)
      for (const row of [...(study[key] ?? []), ...(other[key] ?? [])]) assert(row.title && row.detail)
    }
  }
})
