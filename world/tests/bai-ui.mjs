// Exercise the built, hydrated site. All adviser replies here are simulated,
// so this suite can never spend provider credits or send a real enquiry.
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { playURL } from './fixture.mjs'

const browser = process.env.WEBKIT
  ? await webkit.launch({ executablePath: process.env.WK_PATH })
  : await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--disable-webgl'] })
const errors = []
const board = p => p.evaluate(() => JSON.parse(localStorage.getItem('bernecki:bai:dashboard:1')))
const expectShape = (p, value) => p.waitForSelector('#chat .ba-emblem[data-shape="' + value + '"]')
const btn = (p, name) => p.getByRole('button', { name, exact: true })
async function send(p, q) {
  const count = await p.locator('.ba-answer').count()
  const input = p.locator('.ba-composer textarea')
  await input.fill(q)
  await p.locator('.ba-send').click()
  await p.locator('.ba-answer').nth(count).waitFor()
}
async function check(p, name) {
  const issues = await p.evaluate(() => {
    const bad = []
    const width = document.documentElement.clientWidth
    if (document.documentElement.scrollWidth > width + 1) bad.push('horizontal overflow')
    for (const el of document.querySelectorAll('.ba-header, .ba-hero .ba-composer, .ba-chart, .ba-gallery, .ba-thread-head, .ba-prompts, .ba-mark, .ba-command, dialog[open]')) {
      const r = el.getBoundingClientRect()
      if (r.x < -1 || r.right > width + 1 || (!el.matches('.ba-mark') && el.scrollWidth > el.clientWidth + 3)) bad.push([el.className, r.x, r.right, el.clientWidth, el.scrollWidth])
    }
    for (const el of document.querySelectorAll('.ba svg [fill^="url"], .ba svg [mask^="url"]')) {
      const ref = el.getAttribute('mask') || el.getAttribute('fill')
      if (!document.getElementById(ref.slice(5, -1))) bad.push(ref)
    }
    return bad
  })
  assert.deepEqual(issues, [], name + ': ' + JSON.stringify(issues))
  if (process.env.SHOTS) await p.screenshot({path: process.env.SHOTS + '/' + name + '.png'})
}
async function exercise(en, width, height) {
  const phone = width < 701
  const p = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone,
    locale: en ? 'en-GB' : 'pl-PL', reducedMotion: 'reduce' })
  p.setDefaultTimeout(7500)
  p.on('pageerror', err => errors.push(err.message))
  p.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text().slice(0, 250)) })
  const base = new URL(await playURL(p)).origin
  const calls = []
  await p.route('**/api/b-ai', async route => {
    const req = route.request().postDataJSON()
    calls.push(req)
    const change = /salon/i.test(req.messages.at(-1).content)
    const reply = change
      ? { answer: 'OK', edits: [{ op: 'add', metric: 'bookings', colour: 'cyan' }, { op: 'move', id: 6, index: 0 }], showBoard: true }
      : { answer: (en ? 'I can check stock and answer customers on Instagram.' : 'Mogę sprawdzić dostępność i odpowiedzieć klientom na Instagramie.') + '\n\n' +
        (en ? 'A member of your team can approve an exception. ' : 'Wyjątki może zatwierdzić osoba z Twojego zespołu. ').repeat(19) +
        '\n\n- **Instagram**\n- Facebook\n\n' + (en ? 'Which channel first?' : 'Od którego kanału zaczniemy?'), contact: true }
    await route.fulfill({ json: reply })
  })
  const path = en ? '/en/b-ai/' : '/b-ai/'
  const loc = (pl, english) => en ? english : pl
  const tag = width + (en ? '-en-' : '-pl-')
  await p.goto(base + path)
  await p.waitForSelector('.ba-mark canvas[data-ready]')
  await p.evaluate(() => document.fonts.ready)
  await p.waitForFunction(() => !!localStorage.getItem('bernecki:bai:dashboard:1'))
  assert.equal(await p.locator('h1').count(), 1)
  assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'), 'https://bernecki.dev' + path)
  assert.equal(await p.locator('link[hreflang]').count(), 2)
  assert.equal(await p.locator('.ba-chart').count(), 5)
  assert.equal(await p.locator('[class*="mascot"], [class*="companion"], .portfolio-shell, .bw-portal').count(), 0)
  await check(p, tag + 'intro')
  await p.getByTestId('open-chat').click()
  await p.locator('#chat .ba-mark canvas[data-ready]').waitFor()
  await p.locator('#chat .ba-mark').click()
  await expectShape(p, 'brain')
  await p.locator('#chat .ba-mark').press('ArrowRight')
  await expectShape(p, 'bulb')
  await btn(p, loc('Kształty B-AI', 'B-AI shapes')).click()
  assert.equal(await p.locator('.ba-gallery button').count(), 52)
  await check(p, tag + 'gallery')
  await btn(p, loc('Latarka', 'Torch')).click()
  await expectShape(p, 'torch')
  const field = p.locator('.ba-composer textarea')
  for (const [q, name] of [[loc('Mam pomysł', 'An idea'), 'bulb'], [loc('Ty idioto!', 'You idiot!'), 'alert'], ['Cardevo', 'wallet']]) {
    await field.fill(q)
    await expectShape(p, name)
  }
  await field.fill('')
  assert.deepEqual(calls, [])
  if (await btn(p, 'Menu').isVisible()) {
    await btn(p, 'Menu').click()
    await p.locator('.ba-menu nav').getByRole('button', {name: loc('Panel sterowania','Dashboard'),exact:true}).click()
  } else await p.locator('.ba-header nav').getByRole('button', {name: loc('Panel sterowania','Dashboard'),exact:true}).click()
  await p.waitForSelector('.ba-cards[data-shown=true]')
  await check(p, tag + 'panel')
  const first = p.locator('.ba-cards .ba-chart').first()
  if (!phone) {
    await first.locator('.ba-timeline').hover()
    assert.match(await first.locator('.ba-tooltip').innerText(), /\d/)
    await p.mouse.move(20, 20)
    await first.focus()
    await first.press('ArrowRight')
    await first.locator('.ba-tooltip').waitFor()
    await first.press('Enter')
  } else await first.tap()
  await p.locator('.ba-editor[open]').waitFor()
  await check(p, tag + 'editor')
  await p.locator('.ba-editor select').nth(1).selectOption('2')
  await btn(p, loc('Linia', 'Line')).click()
  await btn(p, loc('Turkus', 'Cyan')).click()
  await p.locator('.ba-editor input[type=text]').fill('Support')
  await p.locator('.ba-editor input[type=number]').fill('73')
  await p.locator('.ba-editor select').last().selectOption({ value: '1' })
  await p.locator('.ba-editor button[type=submit]').click()
  await p.waitForFunction(() => document.querySelectorAll('.ba-cards .ba-slot')[1].dataset.card === '1')
  assert.equal((await board(p)).cards[1].total, 73)
  assert.match(await p.locator('.ba-cards .ba-chart').nth(1).innerText(), /Support/)
  await p.locator('.ba-toolbar > .ba-icon').first().click()
  assert.equal((await board(p)).cards[0].id, 1)
  await p.locator('.ba-toolbar .ba-add-chart').click()
  await p.locator('.ba-editor select').first().selectOption('custom')
  await p.locator('.ba-editor input[type=text]').fill('Via web')
  await p.locator('.ba-editor input[type=number]').fill('218')
  await p.locator('.ba-editor button[type=submit]').click()
  await p.locator('.ba-slot[data-card="6"]').waitFor()
  await p.locator('.ba-slot[data-card="6"] .ba-chart').click()
  await p.locator('.ba-editor-actions .ba-text').click()
  await p.locator('.ba-editor .ba-confirm button').first().click()
  await p.locator('.ba-slot[data-card="6"]').waitFor({ state: 'detached' })
  await p.locator('.ba-range button').last().click()
  assert.equal((await board(p)).days, 30)
  await p.locator('.ba-toolbar > .ba-icon').last().click()
  assert.equal((await board(p)).days, 14)
  await p.locator('.ba-command input').fill(loc('Pokaż umowy jako niebieskie słupki', 'Show contracts as blue bars'))
  await p.locator('.ba-command button').click()
  await p.waitForSelector('.ba-answer')
  assert.equal((await board(p)).cards[2].colour, 'blue')
  await p.locator('.ba-toast button').last().click()
  await send(p, loc('Ile paczek do spakowania?', 'How many parcels to pack?'))
  assert.match(await p.locator('.ba-answer p').last().innerText(), /49/)
  await send(p, '2 + 2?')
  assert.match(await p.locator('.ba-answer p').last().innerText(), /B-AI/)
  assert.equal(calls.length, 0)
  await send(p, loc('Czy odpowiesz moim klientom na Instagramie?', 'Can you reply to customers on Instagram?'))
  assert.equal(calls.length, 1)
  assert.equal(calls[0].language, en ? 'en' : 'pl')
  assert.equal(calls[0].messages.length, 7)
  assert.ok(calls[0].messages.every(m => Object.keys(m).length === 2))
  assert.equal(await p.locator('.ba-answer li').count(), 2)
  assert.equal(await p.locator('.ba-answer strong').innerText(), 'Instagram')
  assert.doesNotMatch(await p.locator('.ba-answer').last().innerText(), /\*\*/)
  assert.equal(await p.locator('.ba-answer-actions button[aria-haspopup="dialog"]').count(), 1)
  await check(p, tag + 'chat')
  await send(p, loc('Dopasuj panel do salonu z nowym wykresem rezerwacji na początku.', 'Build a dashboard for a salon with a new bookings chart first.'))
  await p.waitForSelector('.ba-cards .ba-slot[data-card="6"]')
  assert.ok(calls[1].messages.at(-2).content.endsWith(loc('Od którego kanału zaczniemy?', 'Which channel first?')))
  assert.ok(calls[1].messages.reduce((n, m) => n + m.content.length, 0) <= 3600)
  assert.equal((await board(p)).cards[0].metric, 'bookings')
  await p.locator('.ba-toast button').last().click()
  await p.locator('.ba-thread-head button').last().click()
  await p.locator('.ba-greeting').waitFor()
  await p.locator('.ba-composer .ba-text').click()
  const history = p.locator('.ba-history')
  await history.locator('.ba-thread .ba-icon').first().click()
  await history.locator('form input').fill('Test Inbox')
  await history.locator('form button[type=submit]').click()
  await history.locator('input[type=search]').fill('inbox')
  await check(p, tag + 'history')
  await history.locator('.ba-thread > button').first().click()
  await p.locator('.ba-feed').waitFor()
  await p.reload()
  await p.waitForSelector('.ba-feed')
  assert.equal((await board(p)).cards[0].metric, 'bookings')
  assert.equal(await p.locator('.ba-answer').count(), 5)
  await send(p, loc('A teraz na zielono', 'Now make it green'))
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('bernecki:bai:dashboard:1')).cards[0].colour === 'mint')
  await send(p, loc('Przenieś go na koniec', 'Move it to the end'))
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('bernecki:bai:dashboard:1')).cards.at(-1).metric === 'bookings')
  await p.reload()
  await p.locator('.ba-feed').waitFor()
  await send(p, loc('Cofnij ostatnią zmianę', 'Undo last change'))
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('bernecki:bai:dashboard:1')).cards[0].metric === 'bookings')
  assert.equal(calls.length, 2)
  await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await p.locator('.ba-thread-head button').first().click()
  await history.locator('.ba-thread .ba-icon').last().click()
  await history.locator('.ba-confirm button').first().click()
  await history.locator('.ba-empty').waitFor()
  await p.keyboard.press('Escape')
  await p.waitForSelector('.ba-greeting')
  await p.locator('.ba-prompts button').nth(2).click()
  await check(p, tag + 'layouts')
  await p.locator('.ba-layouts .ba-dialog-content > button').nth(2).click()
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('bernecki:bai:dashboard:1')).cards[0].metric === 'revenue')
  assert.equal((await board(p)).cards[1].metric, 'bookings')
  await p.locator('.ba-toolbar > .ba-icon').first().click()
  assert.equal((await board(p)).cards[0].metric, 'bookings')
  for (let i = 0; i < 7; i++) {
    await p.locator('.ba-options button').nth(i).click()
    assert.equal(await p.locator('.ba-options [aria-pressed=true]').innerText(), await p.locator('.ba-story h3').innerText())
  }
  await p.locator('.ba-options button').nth(4).click()
  await check(p, tag + 'wallet')
  await p.locator('.ba-locale').click()
  await p.waitForFunction(lang => document.documentElement.lang === lang, en ? 'pl' : 'en')
  await p.locator('.ba-locale').click()
  await p.waitForFunction(lang => document.documentElement.lang === lang, en ? 'en' : 'pl')
  assert.equal(new URL(p.url()).pathname, path)
  assert.equal(await p.locator('.ba-header .ba-actions .ba-light').getAttribute('aria-haspopup'), 'dialog')
  assert.equal(calls.length, 2)
  await p.close()
  console.log('passed', tag, browser.version())
}
// The dashboard is shared. The active chat and undo history are tab-local.
// Closing a thread in one tab must not resurrect it in another.
async function twoTabs() {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const first = await context.newPage()
  const second = await context.newPage()
  for (const p of [first, second]) {
    p.setDefaultTimeout(7500)
    const url = new URL(await playURL(p))
    await p.route('**/api/b-ai', r => r.abort())
    await p.goto(url.origin + '/b-ai/#chat')
    await p.waitForSelector('.ba-mark canvas[data-ready]')
  }
  await send(first, 'Pokaż wiadomości jako niebieskie słupki za 7 dni.')
  await second.waitForFunction(() => document.querySelector('.ba-range [aria-pressed=true]')?.textContent.includes('7'))
  await second.locator('.ba-greeting').waitFor()
  await second.locator('.ba-composer .ba-text').click()
  await second.locator('.ba-history .ba-thread > button').first().click()
  await second.locator('.ba-feed').waitFor()
  await send(second, 'A teraz na zielono')
  await first.waitForFunction(() => document.querySelectorAll('.ba-answer').length === 2)
  await first.waitForFunction(() => document.querySelector('.ba-toolbar > .ba-icon')?.disabled)
  assert.equal((await board(first)).cards[0].colour, 'mint')
  await second.locator('.ba-thread-head button').first().click()
  await second.locator('.ba-history .ba-thread .ba-icon').last().click()
  await second.locator('.ba-history .ba-confirm button').first().click()
  await first.locator('.ba-greeting').waitFor()
  await first.reload()
  await first.locator('#chat .ba-mark canvas[data-ready]').waitFor()
  assert.equal(await first.evaluate(() => localStorage.getItem('bernecki:bai:history:1')), null)
  await context.close()
  console.log('passed two tabs', browser.version())
}
try {
  await twoTabs()
  for (const [en,w,h] of [[false,1440,900], [true,390,844], [false,320,640], [true,768,1024]]) {
    await exercise(en,w,h)
  }
  assert.deepEqual(errors, [])
} catch (error) {
  console.error(errors)
  const p = browser.contexts().at(-1)?.pages().at(-1)
  if (p && process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/failure.png' })
  throw error
} finally { await browser.close() }
