import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { playURL } from './fixture.mjs'

const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || undefined,
  args: ['--disable-webgl'],
})
try {
  for (const [width, height, en] of [[320, 640, false], [390, 844, true], [1440, 900, false]]) {
    const phone = width < 600
    const page = await browser.newPage({
      viewport: {width, height}, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce',
    })
    await page.addInitScript(pl => localStorage.setItem('bw:pl', JSON.stringify(pl)), !en)
    const origin = await playURL(page)
    const open = async slug => page.goto(new URL('/' + slug + '/', origin).href)
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('request', r => { if (!['GET', 'HEAD'].includes(r.method())) errors.push(r.method()) })
    page.setDefaultTimeout(7500)
    const click = async selector => {
      const button = page.locator(selector).first()
      if (phone) await button.tap()
      else await button.click()
    }
    const photo = async name => {
      if (!process.env.SHOTS) return
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(720)
      await page.screenshot({path: process.env.SHOTS + '/' + name + '-' + width + '.jpg'})
    }
    await open('final')
    await page.locator('.fc-flat').waitFor({state:'attached'})
    await page.evaluate(() => document.fonts.ready)
    await photo('fallback')
    const routes = ['b-crm','orchestrator','cardevo','re-energy','starcars','museum']
    for (const [index, slug] of routes.entries()) {
      await click('.fc-foot [data-nav="0"]')
      const row = page.locator('.fc-direct a').nth(index)
      assert.equal(await row.getAttribute('href'), '/' + slug + '/')
      await click('.fc-direct button:nth-child(' + (index + 1) + ')')
      const readout = page.locator('.fc-instrument strong')
      const before = await readout.innerText()
      await page.locator('#test-drive').press('End')
      assert.notEqual(await readout.innerText(), before)
      assert.equal(await page.locator('.fc-dials button:visible').count(), 0)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false)
      if (!index) await photo('probe')
    }
    await click('.fc-probe output a')
    await page.waitForURL(/\/technical\/\?technology=/)
    await page.locator('.tm-person').first().waitFor({state:'attached'})
    await photo('technical')
    await open('final')
    await click(process.env.HTML ? '.fc-express' : '.site-nav .perspectives a:nth-child(2)')
    await page.waitForURL(new URL((en ? '/en' : '') + '/engineering/', origin).href)
    await click('.kb-modes a[href$="/express/"]')
    await page.locator('.rx-author').first().waitFor({state:'attached'})
    assert.equal(await page.locator('canvas').count(), 0)
    await photo('express')
    for (const slug of ['orchestrator', 're-energy']) {
      await open(slug)
      await click('.bw-trigger')
      const outcome = page.locator('.bw-experiment p')
      if (slug === 'orchestrator') {
        await click('.bw-pair button')
        for (let i=0; i<4; i++) await click('.bw-next')
        assert.match(await outcome.innerText(), /CRM/)
        await click('.bw-next')
        assert.match(await page.locator('.bw-experiment').innerText(), /retried|ponowiono/)
        await click('.bw-next')
        await click('.bw-next')
        assert.match(await outcome.innerText(), /Nic nie wysłano|Nothing was sent/)
      } else {
        await page.locator('#roof-count').press('End')
        const sunny = await outcome.innerText()
        await click('.bw-pair button:last-child')
        assert.notEqual(await outcome.innerText(), sunny)
      }
      await photo(slug)
      await page.keyboard.press('Escape')
      await page.locator('dialog[open]').waitFor({state:'detached'})
      assert.ok(await page.locator('.bw-trigger').evaluate(el => el === document.activeElement), slug + ' lost focus')
    }
    assert.deepEqual(errors, [])
    console.log(width, en ? 'EN' : 'PL', 'PASS · 6 probes, technical, express, retry and PV without WebGL')
    await page.close()
  }
} finally {
  await browser.close()
}
