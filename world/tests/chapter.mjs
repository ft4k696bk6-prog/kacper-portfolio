import { chromium } from 'playwright'
import { playURL } from './fixture.mjs'
import assert from 'node:assert/strict'
const gpu = process.env.GPU === '1'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', gpu ? '--enable-unsafe-swiftshader' : '--disable-webgl'],
})
const issues = []
async function play(width, height) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: width < 600,
    hasTouch: width < 600,
    reducedMotion: 'reduce',
  })
  const url = new URL(await playURL(page)).origin + '/cardevo/'
  page.on('pageerror', (err) => {
    console.error(err)
    issues.push(err.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('creating WebGL context')) {
      issues.push(m.text())
      console.log(m.text())
    }
  })
  page.setDefaultTimeout(4500)
  await page.goto(url)
  await page.locator('.cd-task').waitFor()
  const capture = async (name, delay = 0) => {
    await page.locator('.cd-loader').waitFor({ state: 'detached', timeout: 12000 })
    await page.waitForTimeout(delay || (gpu ? 400 : 150))
    await page.screenshot({
      path: '/tmp/cw' + (gpu ? 'gl' : '') + '-' + width + '-' + name + '.jpg',
      quality: 92,
      timeout: 15000,
    })
  }
  const enabled = async (selector) => {
    const loc = typeof selector === 'string' ? page.locator(selector).first() : selector
    await loc.waitFor()
    const b = await loc.boundingBox()
    const inView = await loc.evaluate((el) => {
      const b = el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))
    })
    assert.ok(
      b && b.x >= -1 && b.y >= -1 && b.x + b.width <= width + 1 && b.y + b.height <= height + 1 && inView,
      'Unreachable ' + selector + JSON.stringify(b),
    )
    const x = b.x + b.width / 2,
      y = b.y + b.height / 2
    if (width < 600) await page.touchscreen.tap(x, y)
    else await page.mouse.click(x, y)
    await page.waitForTimeout(70)
  }
  const cta = async () => {
    console.log(width, await page.locator('.cd-cta').textContent())
    await enabled('.cd-cta')
  }
  const snap = async (name) => {
    if (gpu || width === 375 || name === 'intro' || name === 'studio') await capture(name)
  }
  await snap('intro')
  await cta()
  await snap('studio')
  await page.locator('.cd-fields input').fill('Luma Club')
  await enabled('.cd-viewtools .cd-pair button:nth-child(2)')
  await cta()
  await snap('colours')
  await enabled('.swatches button:nth-child(3)')
  await enabled('.cd-viewtools>button')
  await snap('layers')
  await cta()
  await enabled('.cd-line.count button:first-child')
  await cta()
  await cta()
  await snap('qr1')
  await cta()
  await snap('qr')
  await cta()
  await snap('wallet')
  await cta()
  await snap('guest')
  await cta()
  await cta()
  await snap('stamp')
  await enabled('.cd-fields .cd-pair:last-child button:last-child')
  await enabled('dialog .cd-list button:nth-child(3)')
  const game = () => page.evaluate(() => JSON.parse(localStorage['bw:cd.ch02.v1']))
  assert.equal((await game()).last.code, 'duplicate')
  await cta()
  await cta()
  await cta()
  await cta()
  await cta()
  await snap('ledger')
  await enabled('dialog .cd-primary')
  await snap('economics')
  await cta()
  await cta()
  await snap('ab')
  await cta()
  await cta()
  await snap('radius')
  await cta()
  await snap('inside')
  await cta()
  await cta()
  await cta()
  await snap('season')
  await cta()
  await cta()
  await snap('broadcast')
  await cta()
  await cta()
  await cta()
  await snap('graph')
  await cta()
  await enabled(page.getByText('Uruchom kolejkę aktualizacji', { exact: true }))
  await cta()
  await snap('final')
  assert.equal((await game()).mission, 8)
  await cta()
  await snap('summary')
  await enabled('dialog header button')
  await enabled('.cd-nav button:nth-child(3)')
  await snap('gallery')
  await enabled('.cd-nav button:nth-child(4)')
  await snap('lab')
  await enabled('.cd-nav button:nth-child(1)')
  await snap('map')
  await cta()
  await page.reload()
  await page.locator('.cd-cta').waitFor()
  assert.equal((await game()).mission, 8)
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth === innerWidth && scrollY === 0),
    true,
  )
  await page.close()
}
try {
  for (const size of [
    [375, 667],
    [390, 844],
    [430, 932],
    [1440, 900],
  ]) {
    if (process.env.WIDTH && !process.env.WIDTH.split(',').includes(String(size[0]))) continue
    await play(...size)
  }
  assert.deepEqual(issues, [])
  console.log('Campaign passed.')
} finally {
  await browser.close()
}
