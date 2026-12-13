import { chromium, webkit } from 'playwright'
import { playURL } from './fixture.mjs'
import assert from 'node:assert/strict'
const web = !!process.env.WEBKIT,
  gl = !!process.env.GL || web
const b = web
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: '/usr/bin/chromium',
      args: ['--no-sandbox', gl ? '--enable-unsafe-swiftshader' : '--disable-webgl'],
    })
const issues = []
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    locale: 'pl-PL',
    reducedMotion: 'reduce',
  })
  p.on('pageerror', (err) => issues.push(String(err).slice(0, 200)))
  p.on('console', (m) => {
    if (m.type() === 'error') issues.push(m.text().slice(0, 200))
  })
  p.on('response', (r) => {
    if (r.status() >= 400) issues.push([r.status(), r.url().slice(0, 98)])
  })
  p.setDefaultTimeout(23000)
  await p.addInitScript(() => {
    if (!localStorage.getItem('bw:pl')) localStorage.setItem('bw:pl', 'true')
  })
  const tap = async (selector) => p.locator(selector).first().tap()
  const exit = () => tap('dialog[open] header button')
  const url = await playURL(p),
    file = '/tmp/inputs-' + (gl ? 'GL' : '2D')
  const snap = async (id) => {
    await p.waitForTimeout(300)
    await p.screenshot({ path: file + id + '.jpg', quality: 90 })
  }
  const stored = () => p.evaluate(() => JSON.parse(localStorage['bw:grid.v1']))
  if (!gl) {
    await p.goto(new URL(process.env.HTML ? '#/re-energy/' : '/world/', url).href)
    if (process.env.HTML) await tap('.cd-brand')
    await p.locator('.offline .cta').waitFor()
    await tap('dialog.portfolio .modalhead button')
    await tap('.offline .cta')
    await tap('.atlas nav button:nth-child(5)')
    await p.locator('.eg-cta').waitFor()
    assert(p.url().includes('re-energy'))
    console.log('World → Grid')
  } else await p.goto(new URL(process.env.HTML ? '#/re-energy/' : '/re-energy/', url).href)
  const marker = '.eg-world .eg-target'
  await p.locator(marker).waitFor()
  if (gl) {
    await p.locator('.eg-world canvas[data-ready]').waitFor()
    const bounds = () => p.locator(marker).boundingBox()
    await p.evaluate(() => document.fonts.ready)
    const before = await bounds()
    await p.mouse.move(260, 340)
    await p.mouse.down()
    await p.mouse.move(95, 390, { steps: 4 })
    await p.mouse.up()
    await p.waitForFunction(
      (x) => Math.abs(document.querySelector('.eg-target').getBoundingClientRect().x - x) > 1,
      before.x,
    )
    await p.locator('.eg-world canvas').press('+')
    await snap('orbit')
    await tap('.eg-cam button:last-child')
    await snap('reset')
    console.log('marker before / reset', before.x, (await bounds()).x)
    await p.waitForFunction(
      (x) => Math.abs(document.querySelector('.eg-target').getBoundingClientRect().x - x) < 2,
      before.x,
    )
    console.log('Orbit, zoom, reset')
  }
  await tap(marker)
  await p.locator('.eg[data-view="cut"]').waitFor()
  assert((await stored()).read)
  await tap('.eg-cta')
  await p.locator('.eg[data-view="roof"]').waitFor()
  await snap('slots')
  if (gl) await p.touchscreen.tap(111, 375)
  else await tap('.ef-slots button:nth-child(4)')
  await p.waitForFunction(() => JSON.parse(localStorage['bw:grid.v1']).c.panels.length === 1)
  console.log('Roof hit', (await stored()).c.panels)
  await tap('.eg-picker button:last-child')
  assert.equal((await stored()).c.panels.length, 2)
  await tap('.cd-nav button:nth-child(4)')
  await p.getByText('Cofnij ostatnią zmianę').tap()
  assert.equal((await stored()).c.panels.length, 1)
  await tap('.cd-nav button:nth-child(4)')
  await tap('dialog .eg-gridlinks button:nth-child(5)')
  await tap('.eg-workflow summary')
  await p.locator('.eg-workflow select').first().selectOption('pv')
  await tap('.eg-workflow .eg-switch')
  assert.equal((await stored()).c.rule.enabled, true)
  await snap('ems')
  await exit()
  await tap('.eg-timeview')
  await tap('.eg-clouds button:last-child')
  await exit()
  assert.equal((await stored()).weather, 'winter')
  const t = (await stored()).tick
  await tap('.eg-tline button:last-child')
  await p.waitForFunction((t) => JSON.parse(localStorage['bw:grid.v1']).tick !== t, t)
  await tap('.eg-tline button:nth-child(2)')
  await tap('.eg-cam button:first-child')
  await tap('.eg-switch')
  await tap('.eg-gridlinks button:nth-child(3)')
  await p.locator('.eg[data-view="xray"]').waitFor()
  await snap('xray')
  await tap('.cd-nav button:last-child')
  await p.waitForFunction(
    () =>
      [...document.querySelectorAll('dialog img')].length === 3 &&
      [...document.querySelectorAll('dialog img')].every((i) => i.naturalWidth > 0),
  )
  await exit()
  await tap('.cd-tools button:last-of-type')
  await p.locator('dialog select:first-of-type').first().selectOption('en')
  await exit()
  assert((await p.locator('html').getAttribute('lang')) === 'en')
  await tap('.cd-nav button:nth-child(2)')
  await tap('.eg-mission')
  await tap('.cd-nav button:first-child')
  await tap('dialog a[href*="starcars"]')
  await p.locator('.star.cd-intro').waitFor()
  await snap('star')
  console.log('Undo, weather, timer, layers, sources, English, missions, map → StarCars')
  assert.deepEqual(issues, [])
} finally {
  await b.close()
}
