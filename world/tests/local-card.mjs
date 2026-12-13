import { chromium } from 'playwright'
import { resolve } from 'node:path'
const url = 'http://localhost/cardevo-world.html'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'],
})
const issues = []
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    offline: true,
  })
  p.on('pageerror', (err) => {
    issues.push(err.message)
    console.error(err.message)
  })
  p.on('request', (req) => {
    if (!req.url().startsWith(url) && /^https?:/.test(req.url())) issues.push(req.url().slice(0, 100))
  })
  p.setDefaultTimeout(7500)
  await p.route(url, (route) =>
    route.fulfill({ path: resolve('StarCars-World.html'), contentType: 'text/html' }),
  )
  await p.goto(url+"#/cardevo/")
  await p.locator('.cd-marker').tap()
  await p.locator('.cd-device canvas').waitFor()
  await p.locator('.cd-nav button').first().tap()
  await p.locator('.cd-pair a').last().tap()
  await p.locator('.pilot-act').waitFor()
  await p.locator('.worldlink').tap()
  await p.locator('dialog.portfolio[open]').waitFor()
  await p.keyboard.press('Escape')
  await p.locator('button.mapbtn').tap()
  await p.locator('.atlas nav button').nth(1).tap()
  await p.locator('.cd-device canvas').waitFor()
  assert.equal(await p.locator('.cd').getAttribute('data-step'), '1')
  assert.deepEqual(issues, [])
  console.log('PASS standalone Cardevo → B-CRM → World → Cardevo')
} finally {
  await browser.close()
}
