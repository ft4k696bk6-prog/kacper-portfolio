import { chromium } from 'playwright'
import { playURL, openFromCore } from './fixture.mjs'
import assert from 'node:assert/strict'
const errors = []
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'],
})
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const base = new URL(await playURL(p)).origin
  p.setDefaultTimeout(7500)
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('creating WebGL context')) errors.push(m.text())
  })
  const link = async (s) => p.locator(s).first().tap()
  const step = async () => link('.cd-cta')
  const close = () => link('.cd-sheet header button')
  const game = () => p.evaluate(() => JSON.parse(localStorage['bw:cd.ch02.v1']))
  await p.goto(base + '/b-crm/')
  await p.locator('.pilot-act').waitFor()
  await link('.worldlink')
  await openFromCore(p, 'Cardevo', 'cardevo')
  await p.waitForURL('**/cardevo/')
  await link('.cd-marker')
  console.log('B-CRM → World → Cardevo')
  await p.locator('.cd-fields input').fill('Mała czarna')
  await link('.cd-fields .cd-pair button:last-child')
  await step()
  await step()
  await p.locator('.cd-fields input').fill('Croissant')
  await step()
  await step()
  await link('.cd-task>.cd-pair button:last-child')
  await step()
  assert.equal((await game()).last.code, 'program')
  await link('.cd-task>.cd-pair button:first-child')
  await step()
  const rect = await p.locator('.cd-sign canvas').boundingBox()
  assert.ok(
    rect.width < 390 && rect.x >= 0 && rect.y >= 0 && rect.y + rect.height < 844,
    JSON.stringify(rect),
  )
  const preview = await p.locator('.cd-sign canvas').getAttribute('data-preview')
  assert.ok(preview.startsWith(base + '/pass.html#'))
  await p.goto(preview)
  await p.locator('.cd-pass h2').waitFor()
  assert.equal(await p.locator('.cd-pass h2').innerText(), 'Mała czarna')
  await p.evaluate(() => { window.passDocument = document })
  await link('.cd-pass a')
  await p.locator('.cd-cta').waitFor()
  assert.equal(new URL(p.url()).pathname, '/cardevo/')
  assert(await p.evaluate(() => document === window.passDocument))
  await step()
  await step()
  assert.equal((await game()).customers[0].wallet, 'apple')
  console.log('QR, pass URL, wrong and right programs, Apple Wallet')
  const test = async (n) => {
    await link('.cd-fields .cd-pair:last-child button:last-child')
    await link('dialog .cd-list button:nth-child(' + n + ')')
  }
  await test(2)
  assert.equal((await game()).last.code, 'card')
  await test(1)
  assert.equal((await game()).online, false)
  await step()
  await step()
  await test(4)
  assert.equal((await game()).last.code, 'locked')
  await step()
  await link('.cd-fields .cd-pair button:nth-child(2)')
  await step()
  await step()
  assert.deepEqual(
    (await game()).customers.map((c) => c.stamps),
    [1, 1, 0],
  )
  console.log('Offline and recovery, wrong card, early redemption and guest switching')
  await link('.cd-dev')
  await p.locator('.graph-chip').first().waitFor()
  assert.equal(await p.locator('.graph-chip').count(), 12)
  for (let i = 0; i < 12; i++) {
    await p.locator('.graph-chip').nth(i).tap()
    await p.locator('dialog pre').first().waitFor()
    await close()
  }
  await link('.cd-nav button:nth-child(3)')
  for (let i = 0; i < 12; i++) {
    await step()
    await close()
    await link('.cd-pager button:last-child')
  }
  await link('.cd-nav button:nth-child(4)')
  for (let i = 0; i < 7; i++) {
    await step()
    assert.equal(await p.locator('dialog article').count(), 2)
    await close()
    await link('.cd-pager button:last-child')
  }
  await link('.cd-back')
  console.log('12 nodes, 12 gallery items, 7 Wallet Lab topics')
  await link('.cd-tools button[aria-label="Ustawienia"]')
  await p.locator('dialog select').first().selectOption('EN')
  await link('.cd-nav button:last-child')
  await link('a.cd-out[href="/en"]')
  await p.locator('html[lang="en"] .perspectives').waitFor({ timeout: 30000 })
  await p.goto(base + '/cardevo/')
  assert.equal(await p.locator('.cd-cta').textContent(), 'Serve next visit')
  await link('.cd-nav button:nth-child(2)')
  await link('dialog .cd-pair button:last-child')
  await link('dialog .cd-primary')
  await p.locator('.cd-intro').waitFor()
  assert.ok(await p.evaluate(() => localStorage['bw:crm.v3.0'] != null))
  assert.equal((await game()).mission, 1)
  console.log('Navigation, project, language, resume and isolated restart')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
