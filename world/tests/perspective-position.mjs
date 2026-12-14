import assert from 'node:assert/strict'
import { chromium, webkit, devices } from 'playwright'
import { playURL } from './fixture.mjs'

const mobile = !!process.env.MOBILE, en = !!process.env.EN, motion = !!process.env.MOTION
const browser = mobile ? await webkit.launch() : await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--disable-webgl']
})
const page = await browser.newPage({
  ...(mobile ? devices['iPhone 14'] : {viewport: {width: 1440, height: 900}}),
  deviceScaleFactor: 1, reducedMotion: motion ? 'no-preference' : 'reduce'
})
const home = new URL(en ? '/en/' : '/', await playURL(page))
const errors = []
page.on('pageerror', err => errors.push(err.message))
page.setDefaultTimeout(10000)
await page.addInitScript(() => {
  localStorage.setItem('site-cookie-consent', 'rejected')
  sessionStorage.setItem('homecrew:visited', '1')
  window.offsetFromHeader = selector => document.querySelector(selector).getBoundingClientRect().top -
    document.querySelector('.site-nav').getBoundingClientRect().bottom - 18
})

const ready = async (engineering = false) => {
  await page.goto(home.href + (engineering ? 'engineering/' : ''))
  await page.waitForFunction(() => document.querySelector('.client-loop-track')?.style.transform)
  await page.evaluate(async () => { await document.fonts.ready })
}
const waitMode = async engineering => {
  await page.waitForSelector('.view-theme[data-mode="' + (engineering ? 'engineering' : 'business') + '"]')
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
}
const click = selector => mobile ? page.tap(selector) : page.click(selector)
const switchTo = async engineering => {
  await click('.perspectives > a:nth-child(' + (engineering ? 2 : 1) + ')')
  await waitMode(engineering)
}
const jump = (selector, offset, next) => page.evaluate(([selector, offset, next]) => {
  const y = window.offsetFromHeader(selector)
  const delta = next ? offset * (window.offsetFromHeader(next) - y) : offset
  scrollTo({top: scrollY + y + delta, behavior: 'instant'})
  return scrollY
}, [selector, offset, next])
const progress = (from, to) => page.evaluate(([from, to]) => {
  const y = window.offsetFromHeader(from)
  return -y / (window.offsetFromHeader(to) - y)
}, [from, to])
const near = (value, target, epsilon = 1) =>
  assert.ok(Math.abs(value - target) <= epsilon, 'Expected ' + target + ', got ' + value)
const currentY = () => page.evaluate(() => scrollY)
const atPlayground = async () => near(await page.evaluate(() => -window.offsetFromHeader('#playground')), 110)

try {
  await ready()
  const original = await jump('#services', 0.24, '#automations')
  await switchTo(true)
  near(await progress('#engineering-map', '#playground'), 0.24, 0.005)

  const before = await jump('#playground', 110)
  await switchTo(false)
  near(await currentY(), original)
  // Reflow above a saved section changes its absolute Y while it is hidden.
  await page.evaluate(() => { document.querySelector('#architecture details').open = true })
  const later = await jump('#automations', 42)
  await switchTo(true)
  await atPlayground()
  assert.ok(await currentY() > before, 'Architecture accordion did not cause reflow')

  await click('.menu-toggle')
  await page.waitForSelector('.menu-toggle[aria-expanded=true]')
  await page.waitForSelector('.directory-panel:not([inert])')
  assert.equal(await page.locator('dialog[open]').count(),0)
  await page.goBack()
  await page.waitForSelector('.menu-toggle[aria-expanded=false]')
  await page.waitForSelector('.directory-panel[inert]', {state:'attached'})
  await atPlayground()
  await page.goBack()
  await waitMode(false)
  near(await currentY(), later)
  await page.goBack()
  await waitMode(true)
  await atPlayground()
  await page.goBack()
  await waitMode(false)
  near(await currentY(), original)
  await page.goForward()
  await waitMode(true)
  await atPlayground()

  const shared = await jump('#projects', 80)
  await switchTo(false)
  near(await currentY(), shared)
  await page.evaluate(() => scrollTo({top: 0, behavior:'instant'}))
  await switchTo(true)
  near(await currentY(), 0)

  await ready(true)
  await jump('#playground', 0.21, '#experience')
  await switchTo(false)
  near(await progress('#automations', '#faq'), 0.21, 0.01)

  await ready()
  await page.evaluate(() => scrollTo({top: document.documentElement.scrollHeight, behavior:'instant'}))
  await switchTo(true)
  near(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY), 0)
  assert.deepEqual(errors, [])
  console.log('Position, reflow, history and shared sections passed', {mobile, en, motion})
} finally {
  await browser.close()
}
