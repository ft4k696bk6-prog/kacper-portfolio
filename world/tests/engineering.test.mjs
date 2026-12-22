import { test } from 'node:test'
import assert from 'node:assert/strict'
import { caseStudies, caseSlugs, caseMeta } from '../src/engineering/projects.ts'
import { findProject, projectImage } from '../src/museum/registry.ts'
import { evidenceFor } from '../src/engineering/evidence.ts'
import { competenceMap } from '../src/engineering/profile.ts'

test('Engineering, Express and the catalogue share the current B-AI product and localised dashboard', () => {
  const project = findProject('b-ai')
  assert.equal(project.status, 'live')
  for (const en of [false, true]) {
    const hero = caseStudies(en)[0]
    assert.equal(hero.slug, 'b-ai')
    const screenshot = '/bai/showcase/' + (en ? 'en' : 'pl') + '-desktop-panel.jpg'
    assert.equal(hero.proof, en ? '/en/b-ai/' : '/b-ai/')
    assert.equal(hero.image.src, screenshot)
    assert.equal(caseMeta('b-ai', en).image, screenshot)
    assert.equal(projectImage(project, en), screenshot)
    assert.equal(projectImage(project, en, 1), screenshot.replace('panel.jpg', 'chat.jpg'))
    assert.match(hero.intro, /CRM/)
    const relevant = competenceMap(en).flatMap(group => group.items).filter(item => item.slug === 'b-ai')
    assert.doesNotMatch(JSON.stringify([hero, relevant, evidenceFor('b-ai', en)]), /prototyp|bai-orchestrator|World simulation|Symulacja World/i)
  }
})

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
