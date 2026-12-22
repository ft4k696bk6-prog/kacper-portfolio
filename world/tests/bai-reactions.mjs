// Exercises the production client, with controlled response timing and no
// model calls. Set SHOTS for before/after image evidence.
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { playURL } from './fixture.mjs'

const browser = process.env.WEBKIT
  ? await webkit.launch({ executablePath: process.env.WK_PATH })
  : await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--disable-webgl'] })
const errors = []
const sizes = [[1440, 900], [390, 844], [320, 640], [768, 1024], [844, 390]]
async function exercise(width, height, en, still) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 701, isMobile: width < 701,
    locale: en ? 'en-GB' : 'pl-PL', reducedMotion: still ? 'reduce' : 'no-preference' })
  page.on('pageerror', err => errors.push(err.message))
  page.setDefaultTimeout(7500)
  const base = new URL(await playURL(page)).origin
  const t = (pl, english) => en ? english : pl
  const tag = [width, t('pl', 'en'), still ? 'still' : 'move'].join('-')
  const shot = async name => {
    const overflow = await page.evaluate(() => [...document.querySelectorAll('html,dialog[open],.ba-create,.ba-studio,.ba-library .ba-dialog-content')]
      .filter(el => el.scrollWidth > el.clientWidth + 2).map(el => [el.className, el.scrollWidth, el.clientWidth]))
    assert.deepEqual(overflow, [], tag + '-' + name)
    if (process.env.SHOTS) {
      if (!still) await page.waitForTimeout(930)
      await page.screenshot({ path: process.env.SHOTS + '/' + tag + '-' + name + '.png' })
    }
  }
  const main = page.locator('.ba-center > .ba-emblem')
  const shape = name => page.waitForSelector('.ba-center > .ba-emblem[data-shape="' + name + '"]')
  const btn = name => page.getByRole('button', { name, exact: true })
  const field = page.locator('.ba-composer textarea')
  const open = () => btn(t('Kształty B-AI', 'B-AI shapes')).click()
  const use = () => btn(t('Użyj znaku', 'Use shape')).click()
  const calls = []
  let respond
  let arrived
  await page.route('**/api/b-ai', async route => {
    const req = route.request().postDataJSON()
    calls.push(req)
    const result = await new Promise(resolve => { respond = resolve; arrived() })
    await route.fulfill({ json: result }).catch(() => {})
  })
  await page.goto(base + t('/b-ai/', '/en/b-ai/') + '#chat')
  await page.waitForSelector('.ba-mark canvas[data-ready]')
  await page.evaluate(() => document.fonts.ready)
  await shape('orbit')
  await open()
  assert.equal(await page.locator('.ba-gallery button').count(), 52)
  await btn(t('Generuj', 'Generate')).click()
  await page.waitForSelector('.ba-stage [data-shape=flow]')
  await btn(t('Losuj bryłę', 'Generate another')).click()
  await btn(t('Mięta', 'Mint')).click()
  await shot('generator')
  await use()
  await shape('flow')
  assert.equal(await main.getAttribute('data-colour'), 'mint')
  await open()
  await btn(t('Rysuj', 'Draw')).click()
  const pad = page.locator('.ba-paper > svg')
  await pad.scrollIntoViewIfNeeded()
  const r = await pad.boundingBox()
  const path = [[.11, .33], [.32, .67], [.5, .28], [.67, .67], [.89, .33], [.8, .8], [.20, .8], [.11, .33]]
  for (const [i, [x, y]] of path.entries()) {
    await page.mouse.move(r.x + x * r.width, r.y + y * r.height, { steps: i ? 6 : 1 })
    if (!i) await page.mouse.down()
  }
  await page.mouse.up()
  await page.waitForSelector('.ba-stage [data-shape=sketch]')
  await shot('pad')
  await use()
  await shape('sketch')
  await shot('sketch')
  await open()
  await btn(t('Napis', 'Text')).click()
  await page.locator('#ba-word').fill('B-AI')
  await page.waitForSelector('.ba-stage [data-shape=word]')
  await shot('lettering')
  await use()
  await shape('word')
  for (const [text, name] of [[t('Szukam roweru', 'Find a bike'), 'torch'], [t('Porównaj', 'Compare'), 'brain'],
    ['🦋', 'glyph'], ['B-AI', 'word'], [t('Dzięki', 'Thanks'), 'heart'], [t('Wykres', 'Chart'), 'chart']]) {
    await field.fill(text)
    await shape(name)
  }
  assert.equal(calls.length, 0)
  for (const [question, name] of [[t('Mam trudny problem w firmie', 'My business has a problem'), 'bulb'],
    [t('Znajdź sposób na kolejki', 'Find a way to reduce queues'), 'torch'],
    [t('Porównaj dwa warianty', 'Compare the two options'), 'brain']]) {
    const requested = new Promise(resolve => { arrived = resolve })
    await field.fill(question)
    await page.locator('.ba-send').click()
    await page.locator('.ba-thinking').waitFor()
    await shape(name)
    await requested
    await shot('pending-' + name)
    assert.ok(respond)
    respond({ answer: t('Proponuję zacząć tutaj.', 'I suggest starting here.'), symbol: '🐢' })
    respond = undefined
    await page.locator('.ba-thinking').waitFor({ state: 'hidden' })
    await shape('glyph')
  }
  assert.equal(calls.length, 3)
  assert.ok(calls.every(req => req.messages.every(m => Object.keys(m).length === 2)))
  assert.equal(await page.evaluate(() =>
    JSON.parse(localStorage.getItem('bernecki:bai:history:1'))?.[0]?.messages?.at(-1)?.symbol
  ), '🐢')
  await page.reload()
  await shape('glyph')
  await main.locator('button[aria-label*="🐢"]').waitFor()
  assert.ok((await main.locator('button').getAttribute('aria-label')).includes('🐢'))
  await shot('restored')
  await page.close()
  console.log('Passed', tag)
}
try {
  for (const [i, [width, height]] of sizes.entries()) {
    if (process.env.QUICK && i > 1) continue
    for (const en of [false, true]) await exercise(width, height, en, process.env.MOTION ? false : true)
  }
  assert.deepEqual(errors, [])
} finally { await browser.close() }
