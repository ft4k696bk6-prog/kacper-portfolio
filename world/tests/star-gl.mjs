import { chromium } from 'playwright'
import { playURL } from './fixture.mjs'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
const errors = []
try {
  for (const width of (process.env.W || '1440,390').split(',').map(Number)) {
    const p = await b.newPage({
      viewport: { width, height: width > 600 ? 900 : 844 },
      isMobile: width < 600,
      hasTouch: width < 600,
      reducedMotion: 'reduce',
    })
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
      if (m.type() === 'warning') console.log(m.text().slice(0, 100))
    })
    p.on('pageerror', (e) => errors.push(String(e)))
    p.setDefaultTimeout(20000)
    const url = await playURL(p)
    await p.goto(new URL(process.env.HTML ? '#/starcars/' : '/starcars/', url).href)
    const shot = async (n) => {
      await p.waitForTimeout(540)
      await p.screenshot({ path: '/tmp/scgl' + width + n + '.jpg', quality: 92 })
      console.log(width, n)
    }
    const click = async (selector) => p.locator(selector).first().click()
    const cta = () => click('.cd-cta')
    await p.locator('.cd-intro').waitFor()
    await shot('home')
    await click('.cd-mapshot')
    await p.locator('.sc-reset').waitFor()
    await p.waitForTimeout(1000)
    await shot('garage')
    await click('.sc-shop div:last-child button:nth-child(5)')
    await shot('explode')
    await click('.sc-shop div:last-child button:nth-child(4)')
    await shot('inside')
    await click('.sc-reset')
    await cta()
    await cta()
    await cta()
    await cta()
    await cta()
    await p.locator('[data-mission="2"]').waitFor()
    await shot('lot')
    await cta()
    await shot('inspect')
    await p.mouse.move(width * 0.65, width > 600 ? 440 : 264)
    await p.mouse.down()
    await p.mouse.move(width * 0.5, width > 600 ? 395 : 210, { steps: 3 })
    await p.mouse.up()
    await shot('orbit')
    await click('.sc-reset')
    for (let i = 0; i < 5 && (await p.locator('[data-mission="3"]').count()); i++) await cta()
    await shot('cost')
    await click('.cd-dev')
    await shot('dev')
    await p.close()
  }
  console.log(errors)
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
