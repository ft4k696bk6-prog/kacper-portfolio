import { chromium } from 'playwright'
import { resolve } from 'node:path'
const url = 'http://localhost/b-crm-offline.html'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
const issues = []
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    reducedMotion: 'reduce',
    offline: true,
  })
  page.on('pageerror', (e) => {
    issues.push(e.message)
    console.log(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') issues.push(m.text().slice(0, 120))
  })
  page.on('request', (req) => {
    if (req.url() !== url && req.url().startsWith('http')) issues.push(req.url())
  })
  page.setDefaultTimeout(16000)
  await page.route(url, (route) =>
    route.fulfill({ path: resolve(process.argv[2] || './StarCars-World.html'), contentType: 'text/html' }),
  )
  await page.goto(url + '#/b-crm/')
  await page.locator('.screen canvas').waitFor()
  await page.locator('.pilot-act[data-kind="intro"]').click()
  await page.locator('.p-panel').click()
  await page.locator('[data-action="channel-email"]').click()
  await page.locator('[data-action="channel-email"][aria-pressed=true]').waitFor()
  await page.locator('.worldlink').click()
  await page.locator('.mapbtn').click()
  await page.locator('.atlas nav button:nth-child(3)').click()
  await page.locator('.pilot-act[data-kind=wire]').waitFor()
  await page.locator('.p-panel').click()
  await page.locator('.stationbar [data-panel=integrations]').click()
  await page.locator('[data-action="channel-email"][aria-pressed=true]').waitFor()
  console.log('PASS offline WebGL, game, world, return, save')
} finally {
  await browser.close()
  console.log(issues)
}
assert.deepEqual(issues, [])
