import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { playURL } from './fixture.mjs'

const browser = process.env.WEBKIT
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
      args: ['--no-sandbox', '--disable-webgl'],
    })
try {
  for (const [width, height] of [
    [375, 667],
    [390, 844],
    [430, 932],
    [1440, 900],
  ]) {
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
      if (r.status() >= 400) errors.push([r.status(), r.url()])
    })
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error' && !/creating WebGL context/i.test(m.text())) errors.push(m.text())
    })
    p.setDefaultTimeout(18000)
    const hit = async (selector) => {
      const elem = p.locator(selector).first()
      if (mobile) await elem.tap()
      else await elem.click()
    }
    const shot = async (label) => {
      if (process.env.SHOTS)
        await p.screenshot({ path: '/tmp/world-' + label + '-' + width + '.jpg', quality: 92 })
    }
    for (const [target, route, destination] of [
      ['header button[aria-label="Technical Overview"]', '/technical/', '.tm-person'],
      ['.atlas nav button:has-text("Engineering Museum")', '/museum/', '.mu-cta'],
      ['.atlas nav button:has-text("Technical Overview")', '/technical/', '.tm-person'],
    ]) {
      await p.goto(start)
      await p.locator('dialog[open], #viewport canvas').first().waitFor({ state: 'attached' })
      if (await p.locator('dialog[open]').count()) await hit('dialog[open] .modalhead button')
      if (target.startsWith('header')) {
        await p.evaluate(() => document.fonts.ready)
        await shot('main')
        const blocked = await p.locator('header button, .mapbtn').evaluateAll((elements) =>
          elements
            .filter((e) => {
              const r = e.getBoundingClientRect()
              if (!r.width || !r.height) return false
              return !e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
            })
            .map((e) => e.getAttribute('aria-label') || e.textContent),
        )
        assert.deepEqual(blocked, [], width + 'px overlapping navigation')
      } else {
        await hit('.mapbtn')
        await p.locator(target).scrollIntoViewIfNeeded()
        await shot('map')
      }
      await hit(target)
      await p.waitForURL((u) => (process.env.HTML ? u.hash.slice(1) : u.pathname) === route)
      await p.locator(destination).first().waitFor({ state: 'attached' })
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    }
    console.log(width, 'World header → Technical, atlas → Museum and Technical OK')
    assert.deepEqual(errors, [])
    await p.close()
  }
} finally {
  await browser.close()
}
