import { chromium } from 'playwright'
import { playURL } from './fixture.mjs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'],
})
const issues = []
try {
  const p = await browser.newPage({ hasTouch: true, isMobile: true, reducedMotion: 'reduce' })
  p.on('pageerror', (err) => issues.push(err.message))
  const origin = new URL(await playURL(p)).origin
  p.setDefaultTimeout(7500)
  for (const [width, height] of [
    [1440, 900],
    [375, 667],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1024, 768],
    [812, 375],
    [667, 375],
  ]) {
    await p.setViewportSize({ width, height })
    await p.goto(origin + '/cardevo/')
    await p.locator('.cd-cta').waitFor()
    await p.evaluate(() => document.fonts.ready)
    for (const name of ['intro', 'studio', 'design', 'reward', 'note', 'select', 'qr']) {
      const result = await p.evaluate(() => {
        const el = document.querySelector('.cd-cta'),
          b = el.getBoundingClientRect()
        const clipped = [
          ...document.querySelectorAll(
            '.cd-task button,.cd-task input,.cd-title, .cd-nav button,.cd-sign, .cd-cta, .cd-viewtools button',
          ),
        ]
          .map((e) => {
            const a = e.getBoundingClientRect()
            if (
              a.width &&
              (!e.contains(document.elementFromPoint(a.x + a.width / 2, a.y + a.height / 2)) ||
                a.height < 43.95 ||
                a.width < 43.95)
            )
              return e.className || e.innerText
          })
          .filter(Boolean)
        return {
          x: b.x + b.width / 2,
          y: b.y + b.height / 2,
          clipped,
          overflow: document.documentElement.scrollWidth > innerWidth || scrollY !== 0,
        }
      })
      if (result.clipped.length || result.overflow) issues.push([width, name, result])
      if (name === 'intro' || name === 'design' || name === 'qr')
        await p.screenshot({ path: '/tmp/final-' + width + '-' + name + '.jpg', quality: 90 })
      await p.touchscreen.tap(result.x, result.y)
      await p.waitForTimeout(70)
    }
    console.log(width, 'checked')
    await p.evaluate(() => localStorage.clear())
  }
  assert.deepEqual(issues, [])
} finally {
  await browser.close()
}
