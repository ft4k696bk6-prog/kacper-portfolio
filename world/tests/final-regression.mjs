import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { playURL } from './fixture.mjs'

const routes = [
  ['The Final Core', 'final', '.fc-view'],
  ['Recruiter Express', 'express', '.rx-author'],
  ['B-CRM', 'b-crm', '.pilot-act'],
  ['Cardevo', 'cardevo', '.cd-task'],
  ['StarCars', 'starcars', '.cd-intro'],
  ['Re-Energy', 're-energy', '.eg-cta'],
  ['B-AI', 'orchestrator', '.oa-main'],
  ['Engineering Museum', 'museum', '.mu-cta'],
  ['Technical Overview', 'technical', '.tm-person'],
].filter(([, slug]) => !process.env.ROUTES || process.env.ROUTES.split(',').includes(slug))
assert(routes.length, 'Unknown ROUTES')
const browser = process.env.WEBKIT
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
      args: [
        '--no-sandbox',
        '--enable-precise-memory-info',
        process.env.GL ? '--enable-unsafe-swiftshader' : '--disable-webgl',
      ],
    })
try {
  for (const width of (process.env.W || '375,390,430,1440').split(',').map(Number)) {
    const height = { 375: 667, 390: 844, 430: 932, 1440: 900 }[width] || 800
    const mobile = width < 600
    const p = await browser.newPage({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: 'reduce',
    })
    const start = new URL(process.env.HTML ? '#/world/' : '/world/', await playURL(p)).href
    const errors = []
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push([r.status(), r.url().slice(0, 100)])
    })
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error' && !/creating WebGL context/i.test(m.text()))
        errors.push(m.text().slice(0, 180))
    })
    p.setDefaultTimeout(22000)
    const hit = (el) => (mobile ? el.tap() : el.click())
    const fit = async (label) => {
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      assert(overflow <= 1, label + ' horizontal overflow ' + overflow)
    }
    const repeats = Number(process.env.REPEAT || 1)
    for (let i = 0; i < repeats; i++) {
      const heap = {}
      for (const [title, slug, destination] of routes) {
        const label = width + 'px /world/ → /' + slug + '/'
        await p.goto(start)
        await p.locator('dialog[open], #viewport canvas').first().waitFor({ state: 'attached' })
        if (await p.locator('dialog[open]').count())
          await hit(p.locator('dialog[open] .modalhead button').first())
        await hit(p.locator('.mapbtn').first())
        const item = p.locator('.atlas nav button').filter({ hasText: title })
        await item.waitFor()
        await p.evaluate(() => document.fonts.ready)
        if (!i && title === routes[0][0]) {
          await fit('atlas')
          if (process.env.SHOTS)
            await p.screenshot({ path: '/tmp/final-regression-' + width + '.jpg', quality: 92 })
        }
        // Older exhibits are reachable through internal scrolling. Both new
        // shortcuts must fit without having to scroll the map or the page.
        if (slug !== 'final' && slug !== 'express') await item.scrollIntoViewIfNeeded()
        const reachable = await item.evaluate((el) => {
          const r = el.getBoundingClientRect()
          return (
            r.width >= 44 &&
            r.height >= 44 &&
            r.top >= 0 &&
            r.bottom <= innerHeight &&
            el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
          )
        })
        assert(reachable, label + ' touch target obstructed or undersized')
        await hit(item)
        const engineering = ['express', 'technical'].includes(slug) && !process.env.HTML
        const destinationPath = (engineering ? '/engineering/' : '/') + slug + '/'
        await p.waitForURL(
          (u) => (process.env.HTML ? u.hash.slice(1).split('?')[0] : u.pathname) === destinationPath,
        )
        await p.locator(destination).first().waitFor({ state: 'attached' })
        await fit(label)
        if (slug === 'express') assert.equal(await p.locator('canvas').count(), 0, 'Express loaded a canvas')
        if (slug === 'final') {
          const stage = p.locator('.fc-view')
          assert.equal(await stage.count(), 1)
          if (process.env.GL) {
            await p.locator('.fc-view[data-ready]').waitFor()
            const stats = await stage.evaluate((c) => ({ ...c.dataset }))
            console.log('Final scene', width, stats)
            assert(Number(stats.draws) > 0 && Number(stats.geometry) > 0)
          } else if (!process.env.WEBKIT) await p.locator('.fc-flat').waitFor({ state: 'attached' })
        }
        if (repeats > 1) heap[slug] = await p.evaluate(() => performance.memory?.usedJSHeapSize)
        assert.deepEqual(errors, [], label)
      }
      console.log(width, 'world →', routes.map((r) => r[1]).join(', '), 'OK')
      if (repeats > 1) console.log('JS heap samples (bytes, before GC), pass', i + 1, heap)
    }
    await p.close()
  }
} finally {
  await browser.close()
}
