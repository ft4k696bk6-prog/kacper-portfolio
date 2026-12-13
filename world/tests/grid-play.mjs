import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { playURL } from './fixture.mjs'
const web = !!process.env.WEBKIT,
  gpu = web || !!process.env.GL
const b = web
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: '/usr/bin/chromium',
      args: ['--no-sandbox', gpu ? '--enable-unsafe-swiftshader' : '--disable-webgl'],
    })
const issues = []
try {
  for (const w of (process.env.W || '375,390,430,1440').split(',').map(Number)) {
    const h = w === 375 ? 667 : w === 390 ? 844 : w === 430 ? 932 : w === 768 ? 1024 : w === 1440 ? 900 : 800
    const p = await b.newPage({
      viewport: { width: w, height: h },
      isMobile: w < 600,
      hasTouch: w < 600,
      locale: 'pl-PL',
      reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce',
    })
    const url = await playURL(p),
      file = (process.env.PREFIX || (gpu ? 'eg' : 'plain')) + w
    p.on('pageerror', (err) => {
      console.log('error', String(err).slice(0, 200))
      issues.push(String(err).slice(0, 200))
    })
    p.on('console', (m) => {
      if (m.type() === 'error') {
        console.log(m.text().slice(0, 250))
        issues.push(m.text().slice(0, 250))
      }
    })
    p.on('response', (r) => {
      if (r.status() >= 400) issues.push([r.status(), r.url().slice(0, 98)])
    })
    p.setDefaultTimeout(45000)
    const click = async (selector) => {
      let l = typeof selector === 'string' ? p.locator(selector).first() : selector
      await l.waitFor()
      await l.click()
    }
    const g = () => p.evaluate(() => JSON.parse(localStorage['bw:grid.v1']))
    const action = async () => {
      const btn = p.locator('.eg-cta')
      await btn.waitFor()
      const ok = await btn.evaluate((b) => {
        const r = b.getBoundingClientRect()
        return (
          b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) &&
          r.bottom <= innerHeight + 0.01
        )
      })
      assert(ok, 'CTA out of reach')
      await click(btn)
    }
    const snap = async (suffix) => {
      await p.waitForTimeout(gpu ? 440 : 100)
      assert(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        'horizontal overflow',
      )
      await p.screenshot({ path: '/tmp/' + file + suffix + '.jpg', quality: 94 })
      console.log(file, suffix)
    }
    const exit = () => click('dialog[open] header button')
    try {
      await p.goto(new URL(process.env.HTML ? '#/re-energy/' : '/re-energy/', url).href)
      await p.locator('.eg-cta').waitFor()
      if (gpu) await p.locator('.eg-world canvas[data-ready]').waitFor()
      await snap('home')
      if (process.env.SHORT) continue
      await action()
      await snap('loads')
      await click('.eg-picker button:last-child')
      assert.equal((await g()).c.devices.oven, false)
      await action()
      await snap('slots')
      await action()
      await snap('solar')
      await click('.eg-adjust')
      await snap('panel')
      await click('.eg-tiles button:first-child')
      assert.equal((await g()).c.panels.length, 13)
      await click('.eg-tiles button:first-child')
      await click('.eg-stick')
      await action()
      await click('.eg-clouds button:nth-child(4)')
      await snap('rain')
      await click('.eg-clouds button:first-child')
      await action()
      await action()
      assert.equal((await g()).c.capacity, 10)
      await snap('battery')
      await action()
      await snap('ems')
      await click('.eg-picker button:last-child')
      assert.equal((await g()).c.exportFirst, true)
      await action()
      await snap('rules')
      await click('.eg-stick')
      await click('.eg-picker button:last-child')
      await action()
      await click('.eg-picker button:last-child')
      await action()
      await snap('ev')
      await action()
      await snap('before')
      await action()
      await snap('failure')
      assert.equal((await g()).report.ok, false)
      await action()
      await click('dialog[open] .eg-main')
      await snap('backUp')
      for (const x of [0, 1, 2]) await click(p.locator('.eg-switch').nth(x))
      await click('.eg-stick')
      await snap('success')
      assert.equal((await g()).report.ok, true)
      await action()
      await action()
      await snap('annual')
      await click('.ga-primary')
      await action()
      for (let i = 0; i < 4; i++) {
        await snap('offer' + i)
        await click('.gb-primary')
      }
      await snap('final')
      assert.equal((await g()).reached, 10)
      await exit()
      await click('.eg-task .eg-actions button:last-child')
      await snap('industrial')
      await action()
      await snap('plant')
      await exit()
      await p.reload()
      await p.locator('.eg[data-m="10"]').waitFor()
      await click('.cd-tools button:last-of-type')
      await click(p.locator('dialog').getByText('Zacznij od nowa', { exact: true }))
      await click('.eg-main')
      await p.locator('.eg[data-m="1"]').waitFor()
      assert.equal((await g()).c.panels.length, 0)
      console.log(w, 'passed')
    } catch (e) {
      console.log('FAIL', file, String(e).slice(0, 520))
      await snap('error')
      throw e
    } finally {
      await p.close()
    }
  }
} finally {
  await b.close()
}
assert.deepEqual(issues, [])
