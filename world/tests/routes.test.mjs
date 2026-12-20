import { test } from 'node:test'
import assert from 'node:assert/strict'
import { route, portfolioMeta, shareImageMeta, canPrefetch, districtPaths } from '../src/routes.ts'
import { places } from '../src/data.ts'

test('Hub district identifiers keep their original direct links', () => {
  assert.deepEqual(places.map(p => '/' + p[5] + '/'), districtPaths)
  assert.deepEqual(districtPaths.map(path=>route(path).scene), ['hub','card','ops','star','grid','orch','hub'])
  assert.equal(route('/technical/').scene, 'technical')
  assert.equal(route('/express/').scene,'express')
  assert.equal(route('/final/').scene,route('/final-core').scene)
  assert.equal(route('/orchestrator/').scene, 'orch')
  assert.equal(route('/b-ai').scene, 'bai')
  assert.equal(route('/en/b-ai/').scene, 'bai')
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

import { caseStudies, caseSlugs } from '../src/engineering/projects.ts'
import { projectLinks, engineeringPath, projectForCase, casePath, worldPath } from '../src/engineering/bridge.ts'
import { chapterMeta } from '../src/perspective/chapters.ts'
import { chapterGuide } from '../src/perspective/chapterGuide.ts'
import { projects } from '../src/museum/registry.ts'

test('Share cards keep the right view, language and image format across navigation', () => {
  for (const en of [false, true]) {
    for (const engineering of [false, true]) {
      const { image, canonical } = portfolioMeta({ en, engineering })
      const url = new URL(image, canonical)
      assert.equal(url.searchParams.get('view'), engineering ? 'engineering' : 'business')
      assert.equal(url.searchParams.get('lang'), en ? 'en' : 'pl')
      assert.ok(url.searchParams.get('v'))
      assert.deepEqual(shareImageMeta(image), { 'image:width': '1200', 'image:height': '630', 'image:type': 'image/jpeg' })
      if (engineering) {
        for (const scene of ['express', 'technical']) assert.equal(chapterMeta(scene, en).image, url.href)
      }
    }
  }
  assert.equal(shareImageMeta(chapterMeta('final').image)['image:type'], 'image/png')
  assert.deepEqual(shareImageMeta('/images/projects/cardevo-coffee-wallet.jpg'), {})
})

test('Business, Engineering and World preserve the project in both languages', () => {
  for (const en of [false, true]) {
    const prefix = en ? '/en' : ''
    for (const {slug, url, image} of caseStudies(en)) {
      const project = projectForCase(slug)
      const business = prefix + '/case-studies/' + slug
      assert.equal(casePath(en, project), url)
      assert.equal(projectLinks(url, en).business, business)
      assert.equal(projectLinks(business, en).engineering, url)
      assert.equal(projectLinks(business, en).world, worldPath(project))
      assert(route(worldPath(project).split('?')[0]))
      assert(projects.some(p => p.id === project))
      assert.match(image.src, /\.(jpg|webp)$/)
    }
    assert.equal(caseSlugs.length, 6)
    assert.equal(projectLinks('/case-studies/other',en), undefined)
    assert.equal(worldPath('energy'), '/re-energy/')
  }
})

test('Recruiter Express and Technical Overview have localized, canonical, readable Engineering routes', () => {
  for (const mode of ['express', 'technical']) {
    assert.equal(route('/' + mode + '/').scene, mode)
    for (const en of [false, true]) {
      const path = engineeringPath(en, mode)
      assert.equal(route(path).scene, mode)
      assert.equal(route(path).en, en)
      assert.equal(route(path).engineering, true)
      const meta = chapterMeta(mode, en)
      assert.equal(meta.canonical, 'https://bernecki.dev' + path)
      assert.equal(meta.languages[en ? 'en' : 'pl-PL'], meta.canonical)
      const html = chapterGuide(meta)
      assert.equal((html.match(/<article>/g) ?? []).length, mode === 'express' ? 6 : projects.length)
      assert(html.includes(engineeringPath(en, 'technical', 'cardevo')))
    }
  }
})
