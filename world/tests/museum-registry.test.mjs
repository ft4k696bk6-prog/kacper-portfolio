import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import {
  areas,
  families,
  findProject,
  github,
  history,
  nameFor,
  norm,
  projects,
  search,
  site,
  states,
  technologies,
  techName,
  tx,
} from '../src/museum/registry.ts'
import { arcade, toolbox } from '../src/museum/toolbox.ts'
import { identity } from '../src/work.ts'

function unique(entries, label) {
  assert.equal(new Set(entries).size, entries.length, label)
}
function localized(value) {
  assert.ok(value.trim())
  assert.ok(value.split('~').every((s) => s.trim()))
  for (const en of [false, true]) assert.ok(tx(value, en).trim())
}
// Keep this suite offline. Link reachability and the evidence behind the URLs
// are verified separately. Internal labels must never turn into public links.
function publicUrl(value) {
  const url = new URL(value)
  assert.equal(url.protocol, 'https:')
  assert.equal(url.username + url.password + url.port, '')
  assert.match(url.hostname, /^(?:[a-z0-9-]+\.)+[a-z]{2,}$/)
  assert.doesNotMatch(url.hostname, /\.(?:local|internal|localhost|test|invalid)$/)
  for (const key of url.searchParams.keys())
    assert.doesNotMatch(key, /token|secret|signature|api.?key|password/i)
  return url
}
const ids = (rows) => rows.map((p) => p.id)
const uniqueId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

test('The project registry preserves distinct identities, roles, project phases and entry points', () => {
  unique(ids(projects), 'duplicate project id')
  unique(
    projects.map((p) => p.name),
    'duplicate display name',
  )
  for (const p of projects) {
    assert.match(p.id, uniqueId)
    assert.equal(findProject(p.id), p)
    for (const en of [true, false]) assert.ok(nameFor(p, en).trim())
    for (const value of [p.problem, p.role, p.category]) localized(value)
    assert.ok(Object.hasOwn(states, p.status), p.id)
    assert.ok(p.area.length, p.id)
    unique(p.area, p.id)
    for (const key of p.area) assert.ok(Object.hasOwn(areas, key), key)
    assert.ok(p.layers.length >= 2, p.id)
    for (const layer of p.layers) {
      localized(layer.title)
      localized(layer.detail)
      unique(layer.tech, p.id + ' / ' + layer.title)
    }
  }
  for (const game of ['b-crm', 'cardevo', 'starcars', 're-energy', 'b-ai']) {
    assert.equal(projects.filter((p) => p.game === game).length, 1, game)
  }
  assert.equal(projects.filter((p) => p.status === 'world').length, 1)
  assert.equal(findProject('world').status, 'world')
  assert.equal(findProject('world').game, 'final')
  assert.ok(!projects.some((p) => p.id === 'a4g'), 'No evidence that A4G is an authored project')
})

test('All source links are public addresses and implementation claims retain their evidence boundaries', () => {
  for (const value of [identity.site, identity.github, identity.linkedin]) publicUrl(value)
  assert.equal(identity.github, github)
  assert.equal(identity.site, site)
  for (const p of projects) {
    if (p.status !== 'world') assert.ok(p.sources.length, p.id)
    unique(p.sources, p.id)
    for (const source of p.sources) publicUrl(source)
    if (p.url) publicUrl(p.url)
    if (p.status === 'live') assert.ok(p.url, p.id)
    if (p.repo) {
      assert.equal(publicUrl(p.repo).hostname, 'github.com')
      assert.ok(p.repo.startsWith(github + '/'))
      assert.ok(p.sources.includes(p.repo))
      if (p.tech.includes('git'))
        assert.ok(p.layers.some((l) => l.ref === p.repo + '/blob/main/.github/workflows/ci.yml'))
    }
    for (const { ref } of p.layers) {
      if (!ref || ref === 'internal') continue
      publicUrl(ref)
      assert.ok(p.sources.includes(ref), p.id)
    }
    if (p.status === 'oss') {
      assert.ok(p.sources.some((url) => /^https:\/\/github\.com\/[^/]+\/[^/]+\/pull\/\d+$/.test(url)))
      assert.equal(p.repo, undefined, 'An upstream PR does not confer ownership')
    }
  }
})

test('Every technology edge originates in a project layer and maps back to exactly the same projects', () => {
  unique(ids(technologies), 'duplicate technology id')
  for (const p of projects) {
    const fromLayers = new Set(p.layers.flatMap((layer) => layer.tech))
    unique(p.tech, p.id)
    assert.deepEqual(new Set(p.tech), fromLayers, p.id)
    assert.deepEqual(new Set(ids(technologies.filter((t) => t.projects.includes(p)))), fromLayers, p.id)
  }
  for (const t of technologies) {
    assert.match(t.id, uniqueId)
    assert.ok(Object.hasOwn(families, t.family), t.id)
    localized(t.label)
    for (const en of [true, false]) assert.equal(techName(t.id, en), tx(t.label, en))
    assert.ok(t.projects.length, t.id)
    unique(ids(t.projects), t.id)
    const matching = projects.filter((p) => p.layers.some((l) => l.tech.includes(t.id)))
    assert.deepEqual(new Set(ids(t.projects)), new Set(ids(matching)), t.id)
    assert.deepEqual(ids(search('', '', t.id)), ids(matching))
  }
})

test('Project search composes area, status, technology and accent-insensitive text without inventing matches', () => {
  assert.equal(norm('  ŁĄCZNOŚĆ  '), 'lacznosc')
  assert.deepEqual(ids(search('  ')), ids(projects))
  assert.deepEqual(search('nonexistentProjectExample0123456789'), [])
  assert.deepEqual(search('', '', '__unknown__'), [])
  assert.ok(search('LEASINGU kalkulator').some((p) => p.id === 'leasing'))
  for (const p of projects) {
    for (const en of [false, true]) assert.ok(search(nameFor(p, en)).includes(p), p.id)
    for (const key of p.tech) assert.ok(search(p.name, p.area[0], key, p.status).includes(p), p.id)
  }
  for (const area of Object.keys(areas)) {
    assert.deepEqual(ids(search('', area)), ids(projects.filter((p) => p.area.includes(area))))
    for (const state of Object.keys(states)) {
      assert.deepEqual(
        ids(search('', area, '', state)),
        ids(projects.filter((p) => p.area.includes(area) && p.status === state)),
      )
    }
  }
})

test('Milestones are ordered and cite either an actual source of that project or a pinned commit in its repository', () => {
  unique(
    history.map((h) => h.id + ' ' + h.date + ' ' + h.label),
    'duplicate event',
  )
  let prev = ''
  for (const event of history) {
    const p = projects.find((p) => p.id === event.id)
    assert.ok(p, event.id)
    localized(event.label)
    assert.equal(new Date(event.date).toISOString().slice(0, 10), event.date)
    assert.ok(event.date >= prev, event.id)
    prev = event.date
    const url = publicUrl(event.url)
    if (url.pathname.includes('/commit/')) {
      assert.ok(p.repo && event.url.startsWith(p.repo + '/commit/'))
      assert.match(url.pathname, /\/commit\/[a-f0-9]{40}$/)
    } else assert.ok(p.sources.includes(event.url), event.id)
  }
})

test('Museum media is local, nonempty, recognisable and owned by a registry entry', () => {
  const files = new Set(projects.flatMap((p) => p.images))
  assert.ok(files.size)
  for (const path of files) {
    assert.match(path, /^\/[\w/-]+\.(?:jpe?g|webp|png)$/)
    const raw = readFileSync(new URL('../public' + path, import.meta.url))
    assert.ok(raw.length > 256, path)
    if (path.endsWith('.webp')) assert.equal(raw.toString('ascii', 8, 12), 'WEBP', path)
    else if (path.endsWith('.png')) assert.equal(raw.toString('ascii', 1, 4), 'PNG', path)
    else assert.deepEqual([...raw.slice(0, 3)], [255, 216, 255], path)
  }
  for (const file of readdirSync(new URL('../public/museum/', import.meta.url))) {
    if (file.endsWith('.webp')) assert.ok(files.has('/museum/' + file), file)
  }
})

test('The tools and arcade collections deep link to unique modules without counting them again as projects', () => {
  for (const [id, rows] of [
    ['games', arcade],
    ['tools', toolbox],
  ]) {
    const parent = projects.find((p) => p.id === id)
    assert.ok(parent && parent.url)
    unique(
      rows.map((r) => r.url),
      id,
    )
    unique(
      rows.map((r) => r.name),
      id,
    )
    assert.ok(rows.length)
    for (const item of rows) {
      assert.ok(item.name.trim())
      const url = publicUrl(item.url)
      assert.equal(url.origin, site)
      assert.ok(item.url.startsWith(parent.url + '#') || item.url.startsWith(parent.url + '/'), id)
      assert.ok(!projects.some((p) => p.url === item.url), item.name)
    }
  }
})
