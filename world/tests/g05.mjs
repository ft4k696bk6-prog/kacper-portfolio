import { chromium, webkit } from 'playwright'
import { playURL } from './fixture.mjs'
import assert from 'node:assert/strict'
const b = process.env.WEBKIT
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: '/usr/bin/chromium',
      args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
    })
const errors = []
try {
  for (const width of (process.env.W || '1440,390').split(',').map(Number)) {
    const p = await b.newPage({
      viewport: { width, height: width > 600 ? 900 : width === 375 ? 667 : width === 430 ? 932 : 844 },
      reducedMotion: 'reduce',
      isMobile: width < 600,
      hasTouch: width < 600,
      deviceScaleFactor: Number(process.env.DPR || 1),
    })
    const name = (process.env.PREFIX || 'g') + width
    p.setDefaultTimeout(45000)
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 200))
      if (m.type() === 'warning' || m.type() === 'error') console.log(m.text().slice(0, 200))
    })
    p.on('pageerror', (e) => {
      errors.push(String(e))
      console.log(String(e).slice(0, 300))
    })
    p.on('response', (r) => {
      if (!r.ok()) console.log(r.status(), r.url().slice(0, 150))
    })
    const url = await playURL(p)
    if (process.env.DIRECT) {
      await p.goto(new URL(process.env.HTML ? '?view=g05#/starcars/' : '/starcars/?view=g05', url).href)
    } else {
      await p.goto(new URL(process.env.HTML ? '#/starcars/' : '/starcars/', url).href)
      await p.locator('.cd-mapshot').click()
    }
    const canvas = p.locator('.sc-stage canvas[data-ready]')
    await canvas.or(p.locator('.sc-fallback')).waitFor({ state: 'attached' })
    assert.equal(await canvas.count(), 1, 'BMW model failed to load')
    console.log(await canvas.evaluate((c) => [c.width, c.height]), await p.locator('.sc-stage').boundingBox())
    const snap = async (suffix) => {
      await p.waitForTimeout(540)
      await p.screenshot({ path: '/tmp/' + name + suffix + '.jpg', quality: 98 })
      console.log(name, suffix)
    }
    await snap('garage')
    if (process.env.SHORT) {
      await p.close()
      continue
    }
    if (process.env.FULL) {
      await p.addStyleTag({
        content: `.cd.star{display:block!important;padding:0!important} .cd-scene,.sc-stage{position:absolute!important;inset:0!important;margin:0!important} .cd.star *:not(:has(.sc-stage)):not(.sc-stage):not(.sc-stage canvas){visibility:hidden!important} .sc-stage canvas{mask-image:none!important;visibility:visible!important}`,
      })
      await p.setViewportSize({ width, height: Math.round(width * 0.58) })
      console.log('full', await p.locator('.sc-stage').boundingBox())
    }
    const click = async (selector) => {
      const btn = p.locator(selector)
      if (process.env.FULL) await btn.evaluate((b) => b.click())
      else await btn.click()
    }
    for (const [i, title] of ['34', 'front', 'side', 'rear'].entries()) {
      const sel = '.sc-shots button:nth-child(' + (i + 1) + ')'
      await click(sel)
      assert.equal(await p.locator(sel).getAttribute('aria-pressed'), 'true')
      await snap(title)
    }
    if (!process.env.FULL) {
      await click('.sc-reset')
      const toggle = (i) => click('.sc-shop div:last-child button:nth-child(' + i + ')')
      for (const [i, k] of ['lamps', 'doors', 'hood', 'cabin', 'exploded', 'wire'].entries()) {
        await toggle(i + 1)
        await snap(k)
        await toggle(i + 1)
        if (i === 3) await toggle(2)
      }
      await click('.sc-shop div:first-child button:nth-child(3)')
      await snap('blue')
      await toggle(3)
      await click('.sc-motor')
      await p.locator('dialog[open] img').waitFor()
      await p.keyboard.press('Escape')
      await p.locator('dialog[open]').waitFor({ state: 'hidden' })
      await toggle(3)
      await p.locator('.sc-stage').focus()
      await p.keyboard.press('ArrowLeft')
      await p.keyboard.press('+')
      await p.keyboard.press('Home')
      await p.locator('.sc-shots button:first-child[aria-pressed=true]').waitFor()
    }
    await p.close()
  }
} finally {
  await b.close()
}
assert.deepEqual(errors, [])
