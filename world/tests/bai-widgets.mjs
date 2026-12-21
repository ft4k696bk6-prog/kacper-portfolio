import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { playURL } from './fixture.mjs'

const browser = process.env.WEBKIT
  ? await webkit.launch({ executablePath: process.env.WK_PATH })
  : await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--disable-webgl'] })
const errors = []
async function test(width, height, en) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 701, isMobile: width < 701,
    reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' })
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(7500)
  const base = new URL(await playURL(page)).origin
  const label = (pl, english) => en ? english : pl
  const tag = width + '-' + label('pl', 'en')
  const board = () => page.evaluate(() => JSON.parse(localStorage.getItem('bernecki:bai:dashboard:1')))
  const shot = async name => {
    const overflow = await page.evaluate(() => [...document.querySelectorAll('html,.ba-slot,.ba-chart-top,.ba-cards,.ba-toolbar,.ba-editor')]
      .filter(el => el.scrollWidth > el.clientWidth + 3).map(el => [el.className, el.scrollWidth, el.clientWidth]))
    assert.deepEqual(overflow, [], tag + name)
    if (process.env.SHOTS) await page.screenshot({path: process.env.SHOTS + '/' + tag + '-' + name + '.png'})
  }
  const first = page.locator('.ba-slot[data-card="1"]')
  const grip = first.locator('.ba-grab')
  const to = page.locator('.ba-slot[data-card="2"]')
  await page.goto(base + (en ? '/en/b-ai/' : '/b-ai/') + '#panel')
  await page.waitForSelector('.ba-cards[data-shown=true]')
  await page.evaluate(() => document.fonts.ready)
  await shot('initial')
  await first.evaluate(node => node.scrollIntoView({block:'start', behavior:'instant'}))
  await page.evaluate(() => window.scrollBy({top:-110, behavior:'instant'}))
  const a = await grip.boundingBox()
  const b = await to.boundingBox()
  const x = a.x + a.width / 2, y = a.y + a.height / 2
  const tx = b.x + b.width / 2, ty = Math.min(height - 48, b.y + 60)
  const touch = width < 701 && !process.env.WEBKIT
  if (touch) {
    const cdp = await page.context().newCDPSession(page)
    const send = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 2, radiusX: 4, radiusY: 4 }] })
    await send('touchStart', x, y)
    for (let i = 1; i <= 8; i++) await send('touchMove', x + (tx - x) * i / 8, y + (ty - y) * i / 8)
    await page.waitForSelector('.ba-floating-widget')
    await shot('drag')
    await send('touchEnd', tx, ty)
  } else {
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(tx, ty, { steps: 9 })
    await page.waitForSelector('.ba-floating-widget')
    if (b.y > ty) await page.waitForSelector('[data-card="1"]:nth-child(2)[data-drag=true]')
    await shot('drag')
    await page.mouse.up()
  }
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('bernecki:bai:dashboard:1')).cards[1].id === 1)
  await page.waitForSelector('.ba-floating-widget', { state:'detached' })
  assert.equal(await page.locator('dialog').count(), 0)
  await grip.press('Home')
  assert.equal((await board()).cards[0].id, 1)
  await first.locator('.ba-resize').click()
  assert.equal((await board()).cards[0].size, 'small')
  await shot('small')
  await first.locator('.ba-resize').click()
  assert.equal((await board()).cards[0].size, 'medium')
  await first.locator('.ba-resize').click()
  assert.equal((await board()).cards[0].size, 'large')
  await shot('large')
  await page.reload()
  await page.waitForSelector('[data-card="1"][data-size="large"]')
  await page.locator('.ba-toolbar > .ba-icon').first().click()
  assert.equal((await board()).cards[0].size, 'medium')
  await first.locator('.ba-chart').click()
  await page.locator('.ba-sizes button').nth(1).click()
  await page.locator('.ba-editor button[type=submit]').click()
  assert.equal((await board()).cards[0].size, 'small')
  await page.locator('#ba-command').fill(label('Powiększ wykres wiadomości', 'Enlarge the messages chart'))
  await page.locator('#ba-command').press('Enter')
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('bernecki:bai:dashboard:1')).cards[0].size === 'large')
  await page.close()
  console.log('Passed', tag, touch ? 'touch' : 'mouse')
}
try {
  for (const [width, height] of [[1440,900],[390,844],[320,640],[768,1024],[844,390]]) {
    for (const en of [false,true]) await test(width, height, en)
  }
  assert.deepEqual(errors, [])
} finally { await browser.close() }
