import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { playURL } from './fixture.mjs'

const browser = process.env.WEBKIT
  ? await webkit.launch({ executablePath: process.env.WK_PATH })
  : await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--disable-webgl'] })
const errors = []
async function exercise(en, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 701, isMobile: width < 701,
    locale: en ? 'en-GB' : 'pl-PL', reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' })
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(7500)
  const base = new URL(await playURL(page)).origin
  const t = (pl, english) => en ? english : pl
  const tag = width + t('-pl-', '-en-')
  const board = () => page.evaluate(() => JSON.parse(localStorage.getItem('bernecki:bai:dashboard:1')))
  const shot = async name => {
    const overflow = await page.evaluate(() => [...document.querySelectorAll('html,.ba-hero,.ba-proposal,.ba-replies,.ba-answer,.ba-followup,.ba-feed,.ba-slot,.ba-ring-plot,.ba-legend')]
      .filter(el => el.scrollWidth > el.clientWidth + 3).map(el => [el.className, el.scrollWidth, el.clientWidth]))
    assert.deepEqual(overflow, [], tag + name)
    if (process.env.SHOTS) {
      if (process.env.MOTION) await page.waitForTimeout(900)
      await page.screenshot({path: process.env.SHOTS + '/' + tag + name + '.png'})
    }
  }
  const ask = t('Ile czasu wcześniej potwierdzasz rezerwacje?', 'How far ahead do you confirm bookings?')
  const calls = []
  const choices = [t('Dzień wcześniej', 'A day before'), t('Tego samego dnia', 'On the day')]
  await page.route('**/api/b-ai', async route => {
    calls.push(route.request().postDataJSON())
    await route.fulfill({ json: {
      answer: t('Wykres pomoże ustalić, do kogo zadzwonić przed otwarciem wypożyczalni.', 'Check who to call before opening the rental shop.') + '\n\n' + ask,
      proposal: { metric:'bookings', colour:'blue', part:2, style:'ring', size:'medium' }, choices,
    } })
  })
  await page.goto(base + t('/b-ai/', '/en/b-ai/') + '#chat')
  await page.waitForSelector('.ba-mark canvas[data-ready]')
  await page.evaluate(() => document.fonts.ready)
  const before = await board()
  await page.locator('.ba-composer textarea').fill(t('Zaproponuj wykres rezerwacji do potwierdzenia', 'Suggest a chart for pending bookings'))
  await page.locator('.ba-send').click()
  const draft = page.locator('.ba-proposal')
  await draft.waitFor()
  await page.locator('.ba-feed').evaluate(el => { el.scrollTop = el.scrollHeight })
  await shot('preview')
  const values = async root => {
    assert.equal(await root.locator('.ba-ring strong').innerText(), '38')
    assert.equal(await root.locator('.ba-ring small').innerText(), t('z 228', 'of 228'))
    assert.deepEqual(await root.locator('.ba-legend strong').allInnerTexts(), ['38', '178', '12'])
    assert.equal(await root.locator('.ba-arcs circle').count(), 3)
  }
  if (!process.env.BASELINE) {
    await values(draft)
    assert.equal(await page.locator('.ba-proposal + .ba-followup').innerText(), ask)
    assert.deepEqual(await page.locator('.ba-followup + .ba-replies button').allInnerTexts(), choices)
    if (width === 1440) {
      await page.getByRole('button', { name:choices[0], exact:true }).click()
      await page.waitForFunction(() => document.querySelectorAll('.ba-answer').length === 2)
      assert.equal(calls[1].messages.at(-1).content, choices[0])
      assert.ok(calls[1].messages.at(-2).content.endsWith(ask))
    }
  }
  assert.deepEqual(await board(), before)
  await draft.locator('.ba-light').click()
  await page.mouse.move(2, 2)
  const card = page.locator('.ba-slot[data-card="6"]')
  await card.waitFor()
  await page.waitForFunction(() => {
    const b = document.querySelector('.ba-slot[data-card="6"]').getBoundingClientRect()
    return b.top < innerHeight * .55 && b.bottom > innerHeight * .45
  })
  await shot('saved')
  if (!process.env.BASELINE) {
    await values(card)
    const chart = card.locator('.ba-chart')
    await chart.focus()
    await page.keyboard.press('ArrowRight')
    assert.equal(await card.locator('.ba-ring strong').innerText(), t('16,7%', '16.7%'))
    await page.keyboard.press('ArrowRight')
    assert.equal(await card.locator('.ba-ring strong').innerText(), t('78,1%', '78.1%'))
    await page.keyboard.press('Escape')
    await values(card)
    assert.equal((await board()).cards.at(-1).part, 2)
    if (width === 1440 || width === 390) {
      await page.reload()
      await card.waitFor()
      await values(card)
    }
    if (width === 1440 || width === 320 || width === 390) {
      const inputs = [
        ['revenue', 1], ['parcels', 3], ['messages', 2], ['orders', 1],
        ['wallet', 2], ['production', 1], ['bookings', 3], ['custom', 0],
      ]
      const cards = inputs.map(([metric, part], i) => ({
        id: i + 1, metric, part, colour: 'mint', size: 'small', style: 'ring',
        ...([0, 3, 7].includes(i) && { total: 9999999 }),
        ...(i === 7 && { name: t('Zwroty w ciągu ostatnich 12 godzin', 'Returns over the last 12 hours') }),
      }))
      await page.evaluate(cards => localStorage.setItem('bernecki:bai:dashboard:1', JSON.stringify({ cards, days: 14 })), cards)
      await page.goto(base + t('/b-ai/', '/en/b-ai/') + '?sizes=1#panel')
      await page.waitForSelector('.ba-slot[data-card="8"]')
      await page.evaluate(() => document.fonts.ready)
      await page.locator('.ba-slot').first().evaluate(n => n.scrollIntoView({block:'start',behavior:'instant'}))
      await page.evaluate(() => window.scrollBy(0, -80))
      await shot('amounts')
      const collisions = await page.locator('.ba-slot .ba-ring').evaluateAll(nodes =>
        nodes.filter(node => node.querySelector('strong').offsetWidth > node.offsetWidth * .6 + 2)
          .map(node => node.closest('.ba-slot').dataset.card))
      assert.deepEqual(collisions, [])
      assert.equal(await page.locator('.ba-slot:last-child .ba-arcs circle').count(), 3)
    }
  }
  await page.close()
  console.log('Passed', tag)
}
try {
  for (const [width, height] of [[1440,900],[390,844],[320,640],[768,1024],[844,390]]) {
    for (const en of [false,true]) await exercise(en, width, height)
  }
  assert.deepEqual(errors, [])
} finally { await browser.close() }
