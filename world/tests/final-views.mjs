import { webkit, chromium } from 'playwright'
import { playURL } from './fixture.mjs'
import { createGame, reduce, modules, upstream } from '../src/final/engine.ts'
import assert from 'node:assert/strict'
const states = { start: createGame() }
let g = modules.reduce(
  (g, module) => reduce(g, { type: 'wire', module, from: upstream[module] }),
  states.start,
)
const next = () => reduce(g, { type: 'step' })
g = next()
states.run = g
while (g.phase === 'run') g = next()
states.fail = g
g = next()
for (const key of ['retry', 'backoff']) g = reduce(g, { type: 'fix', key })
g = next()
g = next()
states.control = g
for (const j of g.jobs.filter((j) => j.status === 'review')) g = reduce(g, { type: 'approve', id: j.id })
assert.equal(g.phase, 'done')
states.done = g
const b = process.env.FLAT
  ? await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--disable-webgl', '--no-sandbox'] })
  : await webkit.launch()
const errors = []
try {
  for (const width of (process.env.W || '390,1440').split(',').map(Number)) {
    const height = { 375: 667, 390: 844, 430: 932, 768: 1024, 1440: 900, 1366: 768 }[width] || 800
    const p = await b.newPage({
      viewport: { width, height },
      isMobile: width < 500,
      hasTouch: width < 500,
      reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce',
    })
    const url = new URL(process.env.HTML ? '#/final/' : '/final/', await playURL(p)).href
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 200))
    })
    p.on('pageerror', (e) => errors.push(e.message))
    const shot = async (n) => {
      await p.waitForTimeout(process.env.FLAT ? 60 : 450)
      await p.screenshot({ path: '/tmp/fc' + width + n + '.jpg', quality: 92 })
      console.log(width, n)
    }
    const click = async (s) => p.locator(s).first().click({ timeout: 15000 })
    await p.addInitScript((states) => {
      const id = sessionStorage.getItem('frame') || 'start'
      localStorage.setItem(
        'bw:united.v1',
        JSON.stringify({ game: states[id], started: id !== 'start', tech: [] }),
      )
    }, states)
    for (const state of (process.env.FRAMES || 'start,run,fail,control,done').split(',')) {
      if (p.url() !== 'about:blank') await p.evaluate((k) => sessionStorage.setItem('frame', k), state)
      if (p.url() === 'about:blank') {
        await p.goto(url)
        if (state !== 'start') {
          await p.evaluate((k) => sessionStorage.setItem('frame', k), state)
          await p.reload()
        }
      } else await p.reload()
      await p.waitForSelector(process.env.FLAT ? '.fc-flat' : 'canvas[data-ready]')
      await p.evaluate(() => document.fonts.ready)
      await shot(state)
      if (state === 'start') {
        await click('[data-main]')
        await shot('first')
        await click('[data-main]')
        await shot('wire')
        await click('[data-next]')
        await shot('ai')
        await click('[data-nav="4"]')
        await shot('vision')
        await click('[data-main]')
        await shot('layers')
      }
      if (state === 'run') {
        await click('[data-nav="3"]')
        await shot('queue')
        await click('[data-panel="queue"] .fc-item')
        await shot('job')
        await click('[data-next]')
        await shot('trace')
      }
      if (state === 'fail') {
        await click('[data-main]')
        await shot('incident')
        await click('[data-next]')
        await shot('repair')
        await click('[data-next]')
        await shot('retry')
      }
      if (state === 'control') {
        await click('[data-main]')
        await shot('review')
        await click('[data-edit]')
        await shot('edit')
      }
      if (state === 'done' && process.env.MOTION) {
        await click('[data-main]')
        await click('[data-replay]')
        for (let i = 0; i < 6; i++) {
          if (!(await p.locator('.fc-film').count())) break
          await shot('take' + i)
          await p.waitForTimeout(960)
        }
        await p.locator('[data-replay]').waitFor({ timeout: 60000 })
        await shot('summary')
        await click('[data-close]')
        await click('.fc-head .fc-icon')
        await p.locator('.fc-head .fc-icon.on').waitFor({ timeout: 10000 })
        await click('.fc-head .fc-icon.on')
        await click('.fc-head .fc-icon:last-of-type')
        await click('.fc-split button:text-is("EN")')
        await click('[data-close]')
        assert.equal(await p.locator('html').getAttribute('lang'), 'en')
        await click('[data-nav="0"]')
        await click('button.fc-item:has-text("StarCars")')
        await p.waitForTimeout(1600)
        await shot('focus')
        await click('[data-main]')
        await p.locator('[data-panel="district"] a[href$="/starcars/"]').waitFor()
        await click('[data-close]')
        await click('.fc-more')
        await click('[data-nav="4"]')
        await p.waitForTimeout(1600)
        await shot('xray')
      } else if (state === 'done') {
        await click('[data-main]')
        await shot('results')
        await click('[data-replay]')
        await shot('logo')
      }
    }
    await p.close()
  }
} finally {
  await b.close()
}
assert.deepEqual(errors, [])
