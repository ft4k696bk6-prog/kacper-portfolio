import { freePlay } from './fixture.mjs'
// Start the app separately. BASE_URL=http://localhost:3010 node tests/game.mjs
import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const baseURL = process.env.BASE_URL || 'http://localhost:3010'
const profiles = [
  { width: 1440, height: 900, lang: 'en' },
  { width: 375, height: 812, lang: 'pl' },
]

async function play(browser, { width, height, lang }) {
  const mobile = width < 600
  const label = `${width} × ${height} ${lang}`
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'reduce',
    baseURL,
    locale: lang === 'pl' ? 'pl-PL' : 'en-US',
  })
  const errors = new Set()
  let phase = 'start'
  let scenario = 1
  page.setDefaultTimeout(6000)
  page.on('pageerror', (e) => errors.add(e.stack || e.message))
  page.on('console', (m) => {
    if (m.type() !== 'error' || /THREE.WebGLRenderer: Error creating WebGL context/i.test(m.text())) return
    errors.add(m.text() + ' ' + m.location().url)
  })
  // Leave the mobile session entirely fresh to exercise the Polish default.
  if (lang === 'en') await page.addInitScript(() => localStorage.setItem('bw:pl', 'false'))

  const visible = (selector) => page.locator(selector).filter({ visible: true }).first()
  const action = (key) => visible(`[data-action="${key}"]`)
  const press = async (target) => (mobile ? target.tap() : target.click())
  const click = (key) => press(action(key))
  const select = (key, value) => action(key).selectOption(String(value))
  const win = visible('.ops-win')
  const fault = visible('.opx-fault')

  async function checkLayout(where) {
    const issues = await page.evaluate(async () => {
      await document.fonts.ready
      const root = document.documentElement
      const problems = []
      const items = document.querySelectorAll(
        '.ops-win, .opscroll, .opx-fault, .opx-sheet, [data-action], button[data-panel]',
      )
      for (const el of [root, ...items]) {
        const rect = el.getBoundingClientRect()
        if (!rect.width || !rect.height) continue
        if (el.scrollWidth > el.clientWidth + 2 && !el.matches('input,textarea')) {
          problems.push(
            `${el.dataset.action || el.dataset.panel || el.className || el.tagName} ${el.scrollWidth}px > ${el.clientWidth}px`,
          )
        }
      }
      return problems
    })
    for (const issue of issues) errors.add(`${where} · overflow · ${issue}`)
  }

  async function open(key) {
    phase = key
    const close = visible('.ops-close')
    const station = visible(`button[data-panel="${key}"]`)
    if ((await close.isVisible()) && !(await station.isVisible())) await press(close)
    if ((await station.getAttribute('data-here')) !== 'true') await press(station)
    const marker = {
      inbox: '.opx-mail',
      integrations: '.opx-source',
      flow: '.opx-port',
      team: '[data-action="rule"]',
      offers: '[data-action="quote"]',
      logs: '.journal details',
    }[key]
    await visible(marker).waitFor()
    await checkLayout(key)
  }

  async function connect(channel) {
    await open('integrations')
    const key = 'channel-' + channel
    assert.equal(await action(key).getAttribute('aria-pressed'), 'false')
    await click(key)
    assert.equal(await action(key).getAttribute('aria-pressed'), 'true')
  }
  async function classify(id, intent) {
    await open('inbox')
    await click('message-' + id)
    await select('classify', intent)
    assert.equal(await action('classify').inputValue(), intent)
  }
  async function contact(id) {
    await open('team')
    await click('contact-' + id)
    await action('contact-' + id).waitFor({ state: 'hidden' })
  }
  async function quote(id) {
    await open('offers')
    await select('quote', id)
    await action('approve').waitFor()
  }
  async function approve(id) {
    await quote(id)
    await click('approve')
  }
  async function advance(n) {
    phase = 'scenario ' + n + ' completed'
    await win.waitFor()
    assert((await win.innerText()).includes(`${n + 1} / ${n + 1}`))
    await checkLayout(phase)
    console.log(`PASS ${label} · ${phase}`)
    if (n < 3) {
      await press(win.locator('button.ops-advance'))
      await win.waitFor({ state: 'hidden' })
      scenario++
    }
  }

  try {
    await page.goto(await freePlay(page))
    await visible('button[data-panel="inbox"]').waitFor()
    await checkLayout('initial')

    // First commission. A deliberate routing error must be reversible.
    await open('inbox')
    assert.match(await action('message-1').innerText(), /Anna Mazur/i)
    assert.match(await action('message-1').innerText(), lang === 'pl' ? /Skrzynka/i : /Inbox/i)
    await connect('email')
    await open('flow')
    assert.equal(await action('link-crm').inputValue(), '')
    await select('link-crm', 'task')
    assert.match(await fault.innerText(), /Wrong route|Błędna trasa/i)
    await select('link-crm', 'assign')
    await fault.waitFor({ state: 'hidden' })
    await open('logs')
    const journal = page.locator('.journal')
    assert.match(await journal.locator('details summary').first().innerText(), /New task|Nowe zadanie/i)
    await press(journal.locator('button[aria-pressed]'))
    await journal.locator('input').fill('LINK_crm_task')
    assert.equal(await journal.locator('details').count(), 1)
    assert.match(await journal.locator('details p').innerText(), /LINK_crm_task/)
    await press(journal.locator('details button'))
    assert.equal(await action('link-crm').inputValue(), 'assign')
    await contact(1)
    await approve(1)
    await visible('.opx-done').waitFor()
    assert.match(await page.locator('.opx-print').textContent(), /Anna Mazur/i)
    await contact(2)
    await advance(1)

    // Three channels. Review low confidence, restore a specialist and repair the quote link.
    await classify(1, 'website')
    assert.match(await fault.innerText(), /Category mismatch|Niezgodność z treścią/i)
    await classify(1, 'automation')
    await open('team')
    await fault.waitFor()
    assert.equal(await action('staff-ola').getAttribute('aria-checked'), 'false')
    await click('staff-ola')
    assert.equal(await action('staff-ola').getAttribute('aria-checked'), 'true')
    await connect('chat')
    await contact(1)
    await open('flow')
    await fault.waitFor()
    await select('link-task', 'offer')
    await approve(1)
    await contact(2)
    await contact(3)
    await approve(3)
    await advance(2)

    // Migration incident. Restore the input schema, handle a bad AI prediction and
    // verify that a quote beyond the client's limit cannot close their request.
    await open('integrations')
    await fault.waitFor()
    await select('mapping', 'contact')
    await connect('chat')
    await open('flow')
    assert.equal(await action('link-crm').inputValue(), 'task')
    await select('link-crm', 'assign')
    await open('team')
    await select('rule', 'least')
    await classify(2, 'support')
    await open('team')
    assert.match(await fault.innerText(), /Capacity reached|Wyczerpany limit/i)
    await contact(1)
    await quote(1)
    await click('approve')
    await fault.waitFor()
    assert.match(await fault.innerText(), /Quote exceeds the budget|Wycena przekracza budżet/i)
    assert(!(await win.isVisible()))
    await checkLayout('quote validation')
    const qty = page.locator('[data-action="qty"]').nth(1)
    assert.equal(await qty.inputValue(), '2')
    await qty.fill('0')
    assert(await action('save').isDisabled())
    assert(await action('approve').isDisabled())
    await qty.fill('1')
    assert.match(await visible('.opx-quote').innerText(), /5[,\s]?100 PLN/)
    await click('save')
    await fault.waitFor({ state: 'hidden' })
    await click('approve')
    await contact(2)
    await contact(3)
    await approve(3)
    await contact(4)
    await approve(4)
    await advance(3)

    // A real reload should keep the final scenario and all completed records.
    await page.reload()
    await page.locator('[role="progressbar"][aria-valuenow="100"]').waitFor()
    await press(visible('.ops-next'))
    await win.waitFor()
  } catch (e) {
    errors.add(`scenario ${scenario} · ${phase} · ${e.stack || e.message}`)
  } finally {
    await page.close()
  }

  if (errors.size) throw new Error(`${label}\n${[...errors].join('\n')}`)
}

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'],
  headless: true,
})
try {
  const results = await Promise.allSettled(profiles.map((profile) => play(browser, profile)))
  for (const result of results) {
    if (result.status === 'rejected') {
      console.error(result.reason)
      process.exitCode = 1
    }
  }
} finally {
  await browser.close()
}
