import { freePlay } from './fixture.mjs'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'],
})
const issues = []
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  page.on('pageerror', (e) => issues.push(e.message))
  await page.goto(await freePlay(page))
  await page.locator('.ops-next').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
  const sizes = [
    '360x640',
    '375x667',
    '375x812',
    '390x844',
    '430x932',
    '768x1024',
    '1024x1366',
    '568x320',
    '667x375',
    '844x390',
    '932x430',
    '768x580',
    '924x660',
    '960x720',
    '1024x768',
    '1192x720',
    '1280x720',
    '1366x768',
    '1440x900',
    '1440x700',
    '1920x1080',
    '2560x1080',
  ]
  for (let scenario = 0; scenario < 3; scenario++) {
    await page.locator('.chapter').click()
    await page.locator('dialog .pick').nth(scenario).click()
    for (const size of sizes) {
      const [width, height] = size.split('x').map(Number)
      await page.setViewportSize({ width, height })
      const result = await page.evaluate(() => {
        const errors = []
        const nodes = [...document.querySelectorAll('.task,.live-time,.opbar,.opfoot,.hotspots .station')]
        const boxes = nodes
          .map((n) => [n.className, n.getBoundingClientRect()])
          .filter(([_, b]) => b.width > 0)
        for (const [i, [cls, box]] of boxes.entries()) {
          if (
            box.left < -0.1 ||
            box.right > innerWidth + 0.1 ||
            box.top < -0.1 ||
            box.bottom > innerHeight + 0.1
          )
            errors.push(cls + ' overflows')
          for (const [name, b] of boxes.slice(0, i)) {
            const dx = Math.min(b.right, box.right) - Math.max(b.left, box.left)
            const dy = Math.min(b.bottom, box.bottom) - Math.max(b.top, box.top)
            if (dx > 0 && dy > 0)
              errors.push(cls + ' x ' + name + ' ' + Math.round(dx) + ' ' + Math.round(dy))
          }
        }
        return errors
      })
      if (result.length) issues.push([scenario, size, ...result])
    }
  }
  console.log('HUD', 3 * sizes.length, 'layouts', JSON.stringify(issues))
} finally {
  await browser.close()
}
assert.equal(issues.length, 0)
