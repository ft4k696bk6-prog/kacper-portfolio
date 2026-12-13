import { chromium, webkit } from 'playwright'
import { playURL } from './fixture.mjs'
import assert from 'node:assert/strict'
const web = !!process.env.WEBKIT,
  browser = web
    ? await webkit.launch()
    : await chromium.launch({
        executablePath: '/usr/bin/chromium',
        args: ['--no-sandbox', '--disable-webgl'],
      })
const issues = []
try {
  const page = await browser.newPage({
    viewport: { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true,
    locale: 'pl-PL',
    reducedMotion: 'reduce',
  })
  const url = await playURL(page)
  page.on('console', (m) => {
    if (m.type() === 'error') issues.push(m.text().slice(0, 200))
  })
  page.on('pageerror', (m) => issues.push(m.message.slice(0, 180)))
  page.setDefaultTimeout(16000)
  const hit = (s) => page.locator(s).first().tap()
  const close = () => hit('dialog[open] header button')
  await page.goto(new URL(process.env.HTML ? '#/b-ai/' : '/b-ai/', url).href, { timeout: 35000 })
  await hit('.oa-packet')
  await hit('dialog .oa-main')
  await hit('.cd-tools button:last-of-type')
  await page.locator('dialog select').first().selectOption('en')
  await close()
  assert.match(await page.locator('.oa-actions .oa-main').textContent(), /Add CRM/)
  await hit('.cd-nav button:nth-child(5)')
  assert.match(await page.locator('dialog').textContent(), /A4G/)
  await close()
  await hit('.cd-dev')
  await hit('[data-layer=mcp]')
  await hit('[data-node=call]')
  await hit('dialog .op-test')
  const one = await page.locator('.op-result').innerText()
  await hit('dialog .op-choices button:last-child')
  await hit('dialog .op-test')
  assert.notEqual(await page.locator('.op-result').innerText(), one)
  await close()
  await hit('.ot-close')
  await hit('.oa-camera button:first-child')
  await hit('.oa-sync')
  await close()
  await hit('.oa-camera button:last-child')
  if (web) {
    await page.waitForSelector('canvas[data-ready]')
    await page.mouse.move(205, 240)
    await page.mouse.down()
    await page.mouse.move(87, 158, { steps: 5 })
    await page.mouse.up()
    await page.locator('canvas').focus()
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('Home')
  }
  await hit('.cd-nav button:first-child')
  await hit('dialog a[href$="/world/"]')
  await page.locator('.game').waitFor({ state: 'attached', timeout: 35000 })
  await page.locator('dialog[open], #viewport canvas').first().waitFor({ state: 'attached' })
  if (await page.locator('dialog[open]').count()) await hit('dialog[open] .modalhead button')
  await hit('.mapbtn')
  await hit('.atlas button:has-text("B-AI")')
  await page.waitForSelector('.oa-actions .oa-main', { timeout: 35000 })
  assert.match(await page.locator('.oa-actions .oa-main').textContent(), /Add CRM/)
  console.log('Settings, EN, project, MCP, map, world round-trip, saved team OK')
  assert.deepEqual(issues, [])
} catch (e) {
  console.log(issues)
  throw e
} finally {
  await browser.close()
}
