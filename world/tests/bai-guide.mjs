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
    const overflow = await page.evaluate(() => [...document.querySelectorAll('html,.ba-hero,.ba-proposal,.ba-replies,.ba-answer,.ba-toolbar,.ba-feed,.ba-chart-top,.ba-slot')]
      .filter(el => el.scrollWidth > el.clientWidth + 3).map(el => [el.className, el.scrollWidth, el.clientWidth]))
    assert.deepEqual(overflow, [], tag + name)
    if (process.env.SHOTS) {
      if (process.env.MOTION) await page.waitForTimeout(1000)
      await page.screenshot({path: process.env.SHOTS + '/' + tag + name + '.png'})
    }
  }
  const calls = []
  await page.route('**/api/b-ai', async route => {
    calls.push(route.request().postDataJSON())
    await route.fulfill({ json: {
      answer: t('Tak widzisz zajęte stoliki.', 'This shows occupied tables.'),
      proposal: { metric:'custom', name:t('Zajęte stoliki', 'Occupied tables'), colour:'amber', part:0, style:'area', size:'large' },
      edits: [{ op:'reset' }],
    } })
  })
  await page.goto(base + t('/b-ai/', '/en/b-ai/') + '#panel')
  await page.waitForSelector('.ba-cards[data-shown=true]')
  await page.evaluate(() => document.fonts.ready)
  await shot('panel')
  const before = await board()
  await page.locator('.ba-design').click()
  const choice = text => page.getByRole('button', { name:text, exact:true }).click()
  await page.waitForSelector('.ba-replies')
  await shot('intro')
  await choice(t('Jeszcze nie wiem', 'I’m not sure yet'))
  await choice(t('Pytania bez odpowiedzi', 'Unanswered questions'))
  await page.waitForSelector('.ba-proposal')
  await shot('preview')
  assert.deepEqual(await board(), before)
  assert.equal(calls.length, 0)
  await page.reload()
  await page.waitForSelector('.ba-proposal')
  const send = async input => {
    await page.locator('.ba-composer textarea').fill(input)
    await page.locator('.ba-send').click()
  }
  await send(t('Zielony', 'Green'))
  await page.waitForSelector('.ba-proposal')
  assert.equal(calls.length, 0)
  assert.deepEqual(await board(), before)
  await page.locator('.ba-composer textarea').fill(t('Zmień wykres na liczbę zajętych stolików', 'Change the chart to occupied tables'))
  await page.locator('.ba-send').click()
  await page.waitForSelector('.ba-proposal [data-style=area]')
  assert.deepEqual(await board(), before)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].guide, true)
  assert.equal(calls[0].draft.metric, 'messages')
  assert.equal(calls[0].draft.part, 2)
  assert.equal(calls[0].draft.colour, 'mint')
  if (width === 390) await send(t('Dodaj do panelu', 'Add to my dashboard'))
  else await page.locator('.ba-proposal .ba-light').click()
  assert.equal((await board()).cards.at(-1).size, 'large')
  await page.waitForFunction(() => {
    const box = document.querySelector('.ba-slot:last-child').getBoundingClientRect()
    return box.top < innerHeight * .55 && box.bottom > innerHeight * .45
  })
  await shot('saved')
  await page.waitForFunction(() => {
    const toast = document.querySelector('.ba-toast')?.getBoundingClientRect()
    const command = document.querySelector('.ba-command').getBoundingClientRect()
    return toast && toast.width && toast.left >= 0 && toast.right <= innerWidth && toast.bottom <= command.top
      && toast.top > 0 && toast.bottom <= innerHeight
  })
  await page.locator('.ba-toast button').first().click()
  assert.deepEqual(await board(), before)
  if (width === 1440 || width === 390) {
    await page.locator('.ba-design').click()
    await page.locator('.ba-replies').waitFor()
    await page.locator('#ba-command').fill(t('Powiększ wykres wiadomości', 'Enlarge the messages chart'))
    await page.locator('#ba-command').press('Enter')
    await page.waitForSelector('.ba-slot[data-card="1"][data-size="large"]')
    assert.equal(calls.length, 1)
    const full = { ...before, cards: [...before.cards, ...[6, 7, 8].map(id => ({ ...before.cards[0], id }))] }
    await page.evaluate(full => localStorage.setItem('bernecki:bai:dashboard:1', JSON.stringify(full)), full)
    await page.reload()
    await page.waitForSelector('.ba-slot[data-card="8"]')
    await page.locator('.ba-design').click()
    await choice(t('Prowadzę sklep', 'I run a shop'))
    await choice(t('Zwroty', 'Returns'))
    const save = page.locator('.ba-proposal .ba-light')
    assert.ok(await save.isDisabled())
    await send(t('Dodaj do panelu', 'Add to my dashboard'))
    assert.deepEqual(await board(), full)
    await shot('replace')
    await page.locator('.ba-proposal select').selectOption('8')
    await save.click()
    const replaced = await board()
    assert.equal(replaced.cards.length, 8)
    assert.deepEqual(replaced.cards.slice(0, 7), full.cards.slice(0, 7))
    assert.equal(replaced.cards[7].metric, 'parcels')
    assert.equal(replaced.cards[7].part, 4)
    await page.locator('.ba-toast button').first().click()
    assert.deepEqual(await board(), full)
    assert.equal(calls.length, 1)

    // A regular conversation can include a preview too. A short change
    // refers to that preview until approval, even after a page refresh.
    await page.evaluate(() => localStorage.clear())
    await page.goto(base + t('/b-ai/', '/en/b-ai/') + '?preview#chat')
    await page.locator('.ba-mark canvas[data-ready]').waitFor()
    await send(t('Zaproponuj wykres dla sali restauracji', 'Suggest a chart for my dining room'))
    await page.waitForSelector('.ba-proposal [data-style=area]')
    assert.equal(calls[1].guide, undefined)
    await page.reload()
    await page.waitForSelector('.ba-proposal')
    await send(t('Zmień go na zielony', 'Make it green'))
    await page.waitForSelector('.ba-proposal')
    await send(t('Teraz liniowy', 'Now line'))
    await page.waitForSelector('.ba-proposal [data-style=line]')
    assert.deepEqual(await board(), before)
    await shot('regular')
    await send(t('Dodaj go do panelu', 'Add it to the dashboard'))
    const saved = (await board()).cards.at(-1)
    assert.equal(saved.metric, 'custom')
    assert.equal(saved.name, t('Zajęte stoliki', 'Occupied tables'))
    assert.equal(saved.colour, 'mint')
    assert.equal(saved.style, 'line')
    assert.equal(calls.length, 2)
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
