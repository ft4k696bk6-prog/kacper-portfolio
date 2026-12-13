import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { playURL } from './fixture.mjs'
const useWeb = process.env.WEBKIT
const b = useWeb
  ? await webkit.launch()
  : await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--disable-webgl', '--no-sandbox'] })
try {
  for (const [w, h] of [
    [375, 667],
    [390, 844],
    [430, 932],
    [1440, 900],
  ]) {
    if (process.env.W && !process.env.W.split(',').includes(String(w))) continue
    const p = await b.newPage({
      viewport: { width: w, height: h },
      isMobile: w < 600,
      hasTouch: w < 600,
      reducedMotion: 'reduce',
    })
    const issues = []
    p.on('pageerror', (err) => issues.push(err.message))
    p.on('console', (m) => {
      if (m.type() === 'error') issues.push(m.text().slice(0, 200))
    })
    p.setDefaultTimeout(17000)
    const url = await playURL(p)
    const entry = new URL('/museum/', url)
    const move = async (mode) => {
      entry.search = '?view=' + mode
      await p.goto(process.env.HTML ? url + '#/museum/' + entry.search : entry.href, { timeout: 35000 })
      await p.locator('.ml-panel[data-mode=' + mode + ']').waitFor()
    }
    const shot = async (n) => {
      await p.waitForTimeout(useWeb ? 400 : 90)
      if (!process.env.NOSHOT)
        await p.screenshot({
          path: '/tmp/museum-live-' + (useWeb ? 'webkit-' : 'chromium-') + w + '-' + n + '.jpg',
          quality: 92,
          timeout: 30000,
        })
    }
    const check = async (label) => {
      const out = await p.evaluate(() => {
        const root = document.querySelector('.ml-scroll'),
          primary = document.querySelector('.ml-main'),
          r = primary.getBoundingClientRect()
        return {
          page: document.documentElement.scrollWidth > innerWidth + 1,
          scroller: root.scrollWidth > root.clientWidth + 1,
          main: primary.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)),
          frame: root.offsetHeight,
        }
      })
      if (out.page || out.scroller || !out.main) issues.push([label, out])
    }
    const click = async (selector) => {
      const el = p.locator(selector).first()
      if (w < 600) await el.tap()
      else await el.click()
    }
    const main = async () => {
      await check('main')
      await click('.ml-main')
    }
    const back = () => click('.ml-secondary')
    const tap = (i) => click('.ml-tabs button:nth-child(' + i + ')')
    const sel = async (v, index = 0) => p.locator('.ml-panel select').nth(index).selectOption(v)
    try {
      await move('code')
      await p.waitForSelector('.ml-main')
      await shot('crm')
      await check('crm')
      for (const code of ['crm', 'wallet', 'car', 'solar', 'ai', 'dedup']) {
        await sel(code)
        await tap(2)
        await check(code + 'src')
        const src = await p.locator('.ml-code').innerText()
        assert(src.length > 100, src)
        if (code === 'ai') await shot('ai')
        await main()
        await p.locator('.ml-flag').waitFor()
        await main()
      }
      await move('api')
      await shot('api')
      await main()
      assert.match(await p.locator('.ml-flag').innerText(), /201/)
      await back()
      await click('.ml-switch')
      await main()
      assert.match(await p.locator('.ml-flag').innerText(), /401/)
      await main()
      await click('.ml-switch')
      await sel('1')
      await sel('lead-3', 1)
      await main()
      assert.match(await p.locator('.ml-flag').innerText(), /200/)
      await back()
      await sel('4')
      await main()
      await main()
      assert.match(await p.locator('.ml-flag').innerText(), /429/)
      await main()
      await main()
      assert.match(await p.locator('.ml-flag').innerText(), /200/)
      await move('database')
      await shot('db')
      await main()
      await main()
      await p.locator('.ml-panel input').fill('Edited')
      await main()
      assert.match(await p.locator('.ml-flag').innerText(), /wykonana/)
      await click('.ml-row button:has-text("Dodaj")')
      await p.locator('.ml-panel input').fill('Edited')
      await main()
      assert.match(await p.locator('.ml-flag').innerText(), /istnieje/)
      await back()
      await click('.ml-row button:has-text("SELECT")')
      await p.locator('.ml-panel input').fill('ZZZ')
      await main()
      await main()
      await p.locator('.ml-panel input').fill('Edited')
      await main()
      await main()
      await back()
      await sel('2')
      await sel('audit', 1)
      await sel('execution', 1)
      await p.locator('.ml-panel select').nth(1).waitFor()
      await move('debug')
      await shot('challenge')
      await main()
      await click('.ml-stack button:last-child')
      await main()
      assert.equal(await p.locator('.ml-flag').getAttribute('data-ok'), 'true')
      await main()
      await main()
      const setRange = async (n, v) =>
        p
          .locator('input[type=range]')
          .nth(n)
          .evaluate((b, v) => {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(b, v)
            b.dispatchEvent(new Event('input', { bubbles: true }))
          }, v)
      await setRange(0, 3)
      await click('.ml-switch')
      await click('.ml-switch:last-of-type')
      await main()
      assert.equal(await p.locator('.ml-flag').getAttribute('data-ok'), 'true')
      await main()
      await main()
      await shot('perf')
      await setRange(0, 1)
      await setRange(1, 500)
      await setRange(3, 100)
      await click('.ml-switch')
      await click('.ml-switch:last-of-type')
      await main()
      assert.equal(await p.locator('.ml-flag').getAttribute('data-ok'), 'true')
      await click('.ml-head button')
      await p.locator('.mu[data-mode="hall"]').first().waitFor({ state: 'attached', timeout: 12000 })
      await click('[data-room=labs]')
      await click('dialog button:has-text("API Laboratory")')
      await p.locator('.ml-panel[data-mode=api]').waitFor()
      await check('nav')
      assert.deepEqual(issues, [])
      console.log(w, 'OK', issues)
    } catch (e) {
      console.log(
        'FAILED',
        w,
        e.message.slice(0, 320),
        issues,
        (await p.locator('body').innerText()).slice(-180),
      )
      await shot('failed')
      throw e
    } finally {
      await p.close()
    }
  }
} finally {
  await b.close()
}
