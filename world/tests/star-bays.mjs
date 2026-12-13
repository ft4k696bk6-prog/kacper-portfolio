import assert from 'node:assert/strict'
import {
  createGame,
  reduce,
  total,
  parts,
  lots,
  leads,
  routes,
  damageFor,
  repairs,
} from '../src/star/engine.ts'

const command = (g, type, extra = {}) => reduce(g, { type, ...extra })
const cash = (n) => Math.round(n * 100) / 100
function estimate(id = 0, mode = 'required', seed = 2026) {
  let g = ['analyze', 'clarify', 'crm'].reduce((g, type) => command(g, type), createGame(seed))
  g = command(command(g, 'select', { id }), 'inspect')
  for (const d of lots[id].damage)
    g = command(g, 'mark', { part: d.part, choice: mode === 'required' ? d.required : mode })
  return command(g, 'calculate')
}
function purchase(input = estimate()) {
  let g = command(command(input, 'offer'), 'limit', { value: 1e6 })
  for (let n = 0; n < 12 && g.auction.status === 'open'; n++) g = command(g, 'bid')
  assert.equal(g.auction.status, 'won')
  return command(g, 'buy')
}
function ship(game, id = 0, alternative = false) {
  let g = command(game, 'route', { id })
  assert.equal(g.shipping.route, id)
  for (let i = 0; i < 20 && g.mission === 6; i++) {
    if (g.shipping.event) {
      assert.equal(command(g, 'move').last.code, 'halt')
      g = command(g, 'resolve', { alternative })
    } else g = command(g, 'move')
  }
  assert.equal(g.mission, 7)
  assert.equal(g.shipping.stage, 6)
  return g
}
function approveDocs(g) {
  for (const doc of g.docs) g = command(g, 'check', { id: doc.id, fix: doc.fault ?? 'verify' })
  assert.ok(g.docs.every((d) => d.status === 'verified' && d.actual === d.expected))
  return command(g, 'documents')
}

import { chromium, webkit } from 'playwright'
import { playURL } from './fixture.mjs'
let g = approveDocs(ship(purchase()))
g = command(g, 'approve')
const cinema = !!process.env.CINEMA
const browser = process.env.WEBKIT?await webkit.launch():await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  for (const w of (cinema?[390]:[375,430,1280])) {
    const p = await browser.newPage({
      viewport: { width: w, height: w === 375 ? 667 : w === 430 ? 932 : 780 },
      isMobile: w < 600,
      hasTouch: true,
      reducedMotion: cinema?'no-preference':'reduce',
    })
    const issues = []
    p.on('pageerror', (e) => issues.push(e.message))
    p.on('console', (e) => {
      if (e.type() === 'error') issues.push(e.text())
    })
    const url = new URL(process.env.HTML ? '#/starcars/' : '/starcars/', await playURL(p)).href
    await p.addInitScript((g) => {
      localStorage.setItem('bw:star.ch03.v1', JSON.stringify(g))
      localStorage.setItem('bw:star.active', 'true')
    }, g)
    p.setDefaultTimeout(45000)
    await p.goto(url)
    await p.locator('.cd-cta').tap()
    await p.locator('[data-mission="9"] .sc-reset').waitFor()
    const shot = async (n) => {
      await p.waitForTimeout(900)
      await p.screenshot({ path: '/tmp/sc-bay' + w + n + '.jpg', quality: 90 })
    }
    if(cinema){await shot('reveal');await p.waitForTimeout(3800)}
    await shot('final')
    await p.locator('.cd-nav button').first().tap()
    await p.locator('.sc-bay').first().waitFor()
    await shot('map')
    const n = await p.locator('.sc-bay').evaluateAll((a) =>
      a.map((el) => {
        const b = el.getBoundingClientRect()
        return [
          Math.round(b.x + 22),
          Math.round(b.y + 22),
          el.contains(document.elementFromPoint(b.x + 22, b.y + 22)),
        ]
      }),
    )
    console.log(w, n)
    assert(n.every((x) => x[2]))
    await p.locator('.sc-bay').nth(3).tap()
    await p.locator('.cd-cta').tap()
    await p.locator('[data-mission="4"] .sc-reset').waitFor()
    await shot('cost')
    assert.deepEqual(issues, [])
    await p.close()
  }
} finally {
  await browser.close()
}
