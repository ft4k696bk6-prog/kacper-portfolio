// Check a slow first visit and a denied paid request using only the local production build.
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { playURL } from './fixture.mjs'

const kit = process.env.WEBKIT === '1'
const browser = await (kit ? webkit : chromium).launch({
  executablePath: kit ? process.env.WK_PATH : process.env.CHROME || '/usr/bin/chromium',
})
try {
  for (const en of [false, true]) {
    const page = await browser.newPage({
      viewport: en ? {width: 1440, height: 900} : {width: 390, height: 844},
      isMobile: !en, hasTouch: !en, reducedMotion: 'reduce',
    })
    page.setDefaultTimeout(10500)
    const origin = new URL(await playURL(page)).origin
    assert.equal(origin, 'http://localhost')
    const clicks = []
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.route('**/api/**', route => {
      const url = new URL(route.request().url())
      clicks.push(url.pathname)
      return route.fulfill({ status: 403, json: { error: 'verification' } })
    })
    let allowScripts
    const blocked = new Promise(resolve => { allowScripts = resolve })
    await page.route('**/*.js', async route => { await blocked; await route.fallback() })
    try {
      await page.goto(origin + (en ? '/en/b-ai/' : '/b-ai/'), {waitUntil:'commit'})
      assert.equal(await page.locator('.ba-composer textarea').first().isVisible(),false)
      await page.getByTestId('open-chat').click({noWaitAfter:true})
      await page.waitForURL(url=>url.hash==='#chat',{waitUntil:'commit'})
      await page.locator('.ba-composer textarea').first().fill(en ? 'Field service' : 'Przewozy krajowe')
      const contact = page.locator('.ba-header .ba-actions .ba-light')
      await contact.waitFor()
      assert.equal(await contact.getAttribute('href'), '#contact')
      await contact.click({noWaitAfter:true})
      await page.waitForURL(url => url.hash === '#contact', {waitUntil:'commit'})
    } finally { allowScripts() }
    const modal = page.locator('dialog.ba-contact[open]')
    await modal.waitFor()
    assert.equal(await modal.locator('input[type=tel]').inputValue(), '')
    await modal.locator('header button').click()
    await page.locator('.ba-header .ba-actions .ba-light').click()
    await modal.waitFor()
    await page.keyboard.press('Escape')
    assert.deepEqual(clicks, [])

    const input = page.locator('.ba-composer textarea').first()
    assert.equal(await input.inputValue(), en ? 'Field service' : 'Przewozy krajowe')
    assert.equal(await page.locator('.ba-answer').count(), 0)
    await input.fill(en
      ? 'Our technicians have jobs across town. How can we see if they will be late to a customer?'
      : 'Mam flotę 12 samochodów, jeździmy na montaże mebli. Które terminy są zagrożone po opóźnieniu?')
    await page.locator('.ba-send').first().click()
    const reply = page.locator('.ba-answer').last()
    await reply.waitFor()
    assert.deepEqual(clicks, ['/api/b-ai'])
    assert.match(await reply.innerText(), en ? /example/i : /przykład/i)
    assert.ok((await reply.locator('.ba-prose').innerText()).length > 115)
    const estimate = reply.getByTestId('schedule-example')
    assert.ok(await estimate.isVisible())
    assert.equal(await reply.locator('.ba-references').count(), 0)
    assert.match(await estimate.innerText(), /14:55/)
    assert.match(await estimate.innerText(), /25 min/)
    await estimate.locator('summary').click()
    assert.match(await estimate.locator('p').innerText(), /14:55/)
    assert.equal((await estimate.locator('a').getAttribute('href')).startsWith(en ? '/en/business-software/' : '/programy-dla-firm/'), true)
    assert.ok(await reply.locator('.ba-replies button').count() >= 2)
    assert.ok(await reply.locator('button[aria-haspopup=dialog]').isVisible())
    await reply.locator('.ba-replies button').first().click()
    await page.locator('.ba-answer').nth(1).waitFor()
    assert.equal(clicks.length, 1, 'A prewritten follow-up should work without another paid request')
    await page.locator('.ba-answer button[aria-haspopup=dialog]').last().click()
    await modal.waitFor()
    assert.equal(await modal.locator('textarea').inputValue(), '')
    assert.deepEqual(errors, [])
    console.log(en ? 'EN' : 'PL', 'early contact, verification rejection and local follow-up OK')
    await page.close()
  }
} finally { await browser.close() }
