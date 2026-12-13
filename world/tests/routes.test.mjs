import { test } from 'node:test'
import assert from 'node:assert/strict'
import { route, portfolioMeta, canPrefetch, districtPaths } from '../src/routes.ts'
import { places } from '../src/data.ts'

test('Hub district identifiers keep their original direct links', () => {
  assert.deepEqual(places.map(p => '/' + p[5] + '/'), districtPaths)
  assert.deepEqual(districtPaths.map(path=>route(path).scene), ['hub','card','ops','star','grid','orch','hub'])
  assert.equal(route('/technical/').scene, 'technical')
  assert.equal(route('/express/').scene,'express')
  assert.equal(route('/final/').scene,route('/final-core').scene)
  assert.equal(route('/orchestrator/').scene,route('/b-ai').scene)
  assert.equal(route('/case-studies/b-crm'),null)
})

test('All four portfolio links have independent SEO and reciprocal equivalents', () => {
  const paths = ['/', '/en/', '/engineering/', '/en/engineering/']
  const pages = paths.map(p => portfolioMeta(route(p)))
  // The published Business sitemap and /en/ document both use /en as canonical.
  assert.deepEqual(pages.map(page => new URL(page.canonical).pathname),['/', '/en', '/engineering/', '/en/engineering/'])
  assert.deepEqual(portfolioMeta(route('/en')), pages[1])
  for(const meta of pages) {
    for(const url of [meta.enURL,meta.plURL]){
      const other = portfolioMeta(route(new URL(url).pathname))
      assert.equal(other.plURL,meta.plURL)
      assert.equal(other.enURL,meta.enURL)
    }
  }
  assert.notEqual(pages[0].title,pages[2].title)
  assert.notEqual(pages[1].description,pages[3].description)
})

test('Prefetch is limited by network, data saving, number of cores and memory', () => {
  const device = { deviceMemory: 8, hardwareConcurrency: 8 }
  assert(canPrefetch(device))
  assert(!canPrefetch({...device, hardwareConcurrency: 2}))
  assert(!canPrefetch({...device, deviceMemory: 2}))
  for (const connection of [{saveData:true}, {effectiveType:'slow-2g'}, {effectiveType:'3g'}, {downlink:0.5}])
    assert(!canPrefetch({...device,connection}))
})
