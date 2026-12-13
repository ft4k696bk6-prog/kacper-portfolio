import assert from 'node:assert/strict'
import { chromium, webkit, devices } from 'playwright'
import { playURL } from './fixture.mjs'

const mobile = !!process.env.MOBILE
const browser = mobile ? await webkit.launch() : await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--disable-webgl']
})
const page = await browser.newPage({
  ...(mobile ? devices['iPhone 14'] : { viewport: { width: 1440, height: 900 } }),
  deviceScaleFactor: 1, reducedMotion: 'reduce'
})
const errors = []
page.on('pageerror', e => errors.push(e.message))
page.setDefaultTimeout(20000)
await page.addInitScript(() => {
  sessionStorage.setItem('homecrew:visited', '1')
  localStorage.setItem('site-cookie-consent', 'rejected')
})

const shelf = page.locator('.image-books')
const books = shelf.locator('.project-book')
const selected = books.nth(1).locator('.project-book-toggle')
const dragged = books.nth(2)
const left = () => shelf.evaluate(el => el.scrollLeft)
const click = el => mobile ? el.tap() : el.click()
// Playwright WebKit supports native taps but has no long-press API.
const touch = (type, x, y) => dragged.evaluate((el, { type, x, y }) => {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.assign(event, { touches: type === 'touchend' ? [] : [{ clientX: x, clientY: y }] })
  return el.dispatchEvent(event)
}, { type, x, y })

try {
  await page.goto(new URL(process.env.EN ? '/en/' : '/', await playURL(page)).href)
  await page.waitForFunction(() => document.querySelector('.client-loop-track')?.style.transform)
  await click(selected)
  assert.equal(await selected.getAttribute('aria-expanded'), 'true')

  // Drag a different, collapsed spine. Dropping it must not select it.
  await dragged.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }))
  const before = await left()
  const box = await dragged.boundingBox()
  const x = box.x + box.width / 2, y = box.y + box.height / 2
  if (mobile) {
    await touch('touchstart', x, y)
    assert.ok(await touch('touchmove', x, y + 32), 'quick swipe stays native')
    await touch('touchend', x, y + 32)
    await touch('touchstart', x, y)
    await shelf.locator('[data-lifted]').waitFor()
    assert.equal(await touch('touchmove', x - 96, y), false)
  } else {
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x - 96, y, { steps: 4 })
  }
  assert.equal(await dragged.getAttribute('data-lifted'), 'true')
  if (mobile) await touch('touchend', x - 96, y)
  else await page.mouse.up()
  assert.equal(await dragged.getAttribute('data-lifted'), null)
  const after = await left()
  assert.ok(Math.abs(after - before - 96) <= 1, 'shelf follows drag')
  for (const mode of ['engineering', 'business']) {
    await click(page.locator('.perspectives > a').nth(mode === 'engineering' ? 1 : 0))
    await page.locator(`.view-theme[data-mode="${mode}"]`).waitFor()
    assert.equal(await selected.getAttribute('aria-expanded'), 'true')
    assert.equal(await left(), after)
  }
  await click(dragged.locator('.project-book-toggle'))
  assert.equal(await dragged.getAttribute('data-active'), 'true')
  assert.deepEqual(errors, [])
  console.log('PASS', mobile ? 'WebKit' : 'Chromium', 'shelf selection, drag and perspective round trip')
} finally {
  await browser.close()
}
