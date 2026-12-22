import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { playURL } from './fixture.mjs'
import { access } from 'node:fs/promises'
import groups from '../../src/lib/bai/photos.json' with { type: 'json' }

assert.equal(Object.keys(groups).length, 52)
for (const photos of Object.values(groups)) {
  assert.ok(photos.length >= 3)
  for (const {image, creator, title, url, terms} of photos) {
    await access('dist' + image)
    assert.ok(creator && title)
    assert.match(url, /^(https:\/\/(commons\.wikimedia\.org\/wiki\/File:|www\.pexels\.com\/photo\/)|\/case-studies\/cardevo)/)
    assert.match(terms, /^https:\/\/(creativecommons\.org|www\.pexels\.com|cardevo\.pl)\//)
  }
}
const browser = process.env.WEBKIT
  ? await webkit.launch({ executablePath: process.env.WK_PATH })
  : await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--disable-webgl'] })
const errors = []
async function exercise(en, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 701, isMobile: width < 701, reducedMotion: 'reduce' })
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(7500)
  const base = new URL(await playURL(page)).origin
  const t = (pl, english) => en ? english : pl
  const tag = width + t('-pl-', '-en-')
  const shot = async name => {
    const overflow = await page.evaluate(() => [...document.querySelectorAll('html,.ba-references,.ba-viewer,.ba-answer,.ba-feed,.ba-photo-strip')]
      .filter(el => el.scrollWidth > el.clientWidth + 3).map(el => [el.className, el.scrollWidth, el.clientWidth]))
    assert.deepEqual(overflow, [], tag + name)
    if (process.env.SHOTS) await page.screenshot({path: process.env.SHOTS + '/' + tag + name + '.png'})
  }
  const external = []
  let calls = 0
  page.on('request', req => {
    const url = new URL(req.url())
    if (url.protocol.startsWith('http') && url.origin !== base) external.push(url.hostname)
  })
  await page.route('**/api/b-ai', async route => {
    calls++
    const bakery = calls === 1
    await route.fulfill({ json: {
      answer: bakery ? t('Zaproponuję odbiór pieczywa o wybranej porze i odbiorę zamówienia z wyprzedzeniem. Które wypieki znikają u Ciebie najszybciej?',
        'I’d suggest timed collections and advance orders. Which bakes sell out first?') : t('Karta ze stemplami w telefonie.', 'A digital stamp card.'),
      symbol: bakery ? '🥐' : 'https://example.test/invalid.svg', reference: bakery ? 'bakery' : '../invalid', articlePhoto: bakery ? 3 : 999,
    } })
  })
  await page.goto(base + t('/b-ai/', '/en/b-ai/') + '#chat')
  await page.waitForSelector('.ba-mark canvas[data-ready]')
  const send = async input => {
    await page.locator('.ba-composer textarea').fill(input)
    await page.locator('.ba-send').click()
  }
  await send(t('Znajdź inspiracje dla piekarni', 'Find inspiration for a bakery'))
  const strip = page.locator('.ba-references').last()
  await strip.waitFor()
  await page.waitForFunction(() => [...document.querySelectorAll('.ba-photo-strip img')].every(i => i.complete && i.naturalWidth))
  assert.equal(await strip.locator('img').count(), 3)
  assert.equal(await strip.locator('img').first().getAttribute('src'), groups.bakery[3].image)
  await strip.locator('.ba-from-article').waitFor()
  assert.equal(await page.locator('.ba-source').getAttribute('href'), 'https://en.wikipedia.org/wiki/Bakery')
  await shot('research')
  await strip.locator('.ba-photo-strip button').first().click()
  const modal = page.locator('.ba-viewer')
  await modal.waitFor()
  await modal.locator('.ba-photo-controls button').last().click()
  assert.equal(await modal.locator('img').getAttribute('src'), groups.bakery[0].image)
  await shot('viewer')
  await page.keyboard.press('Escape')
  await send(t('Pokaż mi zdjęcia kart Cardevo', 'Show me photos of Cardevo passes'))
  await page.waitForSelector('.ba-references[data-passes=true]')
  await strip.locator('.ba-photo-strip button').first().click()
  await modal.waitFor()
  assert.equal(await modal.locator('a').count(), 0)
  assert.match(await modal.locator('.ba-credits').innerText(),/Apple Wallet · Google Wallet/)
  assert.equal(await page.locator('.ba-source').count(), 1)
  await shot('cardevo')
  assert.deepEqual(external, [])
  await page.close()
  console.log('Passed', tag)
}
try {
  for (const [width, height] of [[1440,900],[390,844],[320,640],[768,1024],[844,390]]) {
    for (const en of [false,true]) await exercise(en, width, height)
  }
  assert.deepEqual(errors, [])
} finally { await browser.close() }
