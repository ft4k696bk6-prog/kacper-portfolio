import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { playURL } from './fixture.mjs'

// Exercise the visible controls without WebGL, keyboard shortcuts, the help panel
// or automatic scrolling by the test runner. Real 3D interaction has a separate suite.
const onboarding = ['intro', 'channel', 'wire', 'wire', 'contact', 'approve', 'contact']
const sizes = [
  [375, 667],
  [390, 844],
  [430, 932],
  [1440, 900],
]

async function play(browser, width, height) {
  const mobile = width < 600
  const label = `${width} × ${height}`
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'reduce',
    locale: 'pl-PL',
  })
  const errors = []
  page.setDefaultTimeout(6000)
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (m) => {
    if (m.type() === 'error' && !/Error creating WebGL context/i.test(m.text())) errors.push(m.text())
  })
  const act = page.locator('.pilot-act')
  const win = page.locator('.ops-win')
  const choices = page.locator('dialog[open] .decision-option')
  const save = (scenario) =>
    page.evaluate((i) => JSON.parse(localStorage.getItem('bw:crm.v3.' + i)), scenario - 1)

  async function check(target) {
    await target.waitFor({ state: 'visible' })
    const result = await target.evaluate((button) => {
      const { x, y, width, height } = button.getBoundingClientRect()
      const cx = x + width / 2
      const cy = y + height / 2
      const hit = document.elementFromPoint(cx, cy)
      const root = document.scrollingElement
      return {
        text: button.innerText.trim(),
        cx,
        cy,
        width,
        height,
        fits: x >= -0.5 && y >= -0.5 && x + width <= innerWidth + 0.5 && y + height <= innerHeight + 0.5,
        accessible: button.contains(hit) && !button.disabled,
        scroll:
          scrollX !== 0 ||
          scrollY !== 0 ||
          root.scrollHeight > innerHeight + 1 ||
          root.scrollWidth > innerWidth + 1 ||
          (button.closest('dialog')?.scrollTop ?? 0) > 0,
      }
    })
    const reason = label + ' ' + JSON.stringify(result)
    assert.ok(result.text && result.fits && result.accessible && !result.scroll, reason)
    if (mobile) assert.ok(result.height >= 44 && result.width >= 44, reason)
    return result
  }

  async function press(target) {
    const { cx, cy } = await check(target)
    if (mobile) await page.touchscreen.tap(cx, cy)
    else await page.mouse.click(cx, cy)
    // Allow React effects (including saved state and native dialogs) to settle.
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
  }

  try {
    await page.goto(await playURL(page))
    await act.waitFor()
    await page.evaluate(() => document.fonts.ready)
    const count = width === 390 ? 3 : 1
    for (let scenario = 1; scenario <= count; scenario++) {
      const path = []
      let triedWrongCategory = false
      while (!(await win.isVisible()) && path.length < 26) {
        assert.equal(await page.locator('dialog[open]').count(), 0, 'Unexpected modal at ' + path.join(' / '))
        const kind = await act.getAttribute('data-kind')
        if (scenario === 1) assert.equal(kind, onboarding[path.length], label + ' ' + path.join(' / '))
        path.push(kind)
        await press(act)
        if (!(await choices.count())) continue
        // Inspect even unselected alternatives, including the lowest row on smaller phones.
        for (const option of await choices.all()) await check(option)
        const tryWrong = scenario === 2 && kind === 'classify' && !triedWrongCategory
        const value =
          kind === 'mapping'
            ? 'contact'
            : kind === 'classify'
              ? tryWrong
                ? 'website'
                : scenario === 2
                  ? 'automation'
                  : 'support'
              : null
        await press(
          value ? page.locator(`dialog[open] .decision-option[data-choice="${value}"]`) : choices.first(),
        )
        if (tryWrong) {
          triedWrongCategory = true
          assert.equal((await save(scenario)).messages[0].fault?.code, 'CATEGORY_website')
          assert.equal(await act.getAttribute('data-kind'), 'classify')
        }
      }
      assert.ok(await win.isVisible(), 'Unfinished mission ' + scenario + ' ' + path.join(' / '))
      if (scenario === 1) {
        assert.deepEqual(path, onboarding)
        assert.equal(await win.locator('.guide-toggle').getAttribute('aria-pressed'), 'true')
      }
      if (scenario === 2) assert.ok(triedWrongCategory)
      if (scenario === 3) assert.ok(path.includes('mapping') && path.includes('budget'))
      const { messages } = await save(scenario)
      assert.equal(messages.length, scenario + 1)
      assert.ok(
        messages.every(
          (m) => m.done && m.contacted && !m.fault && (m.intent === 'support' || m.quote?.approved),
        ),
      )
      const advance = win.locator('.ops-advance')
      await check(advance)
      console.log('PASS guided', label, 'scenario', scenario, path.join(' → '))
      if (scenario < count) {
        await press(advance)
        await win.waitFor({ state: 'hidden' })
      }
    }
    assert.deepEqual(errors, [])
  } catch (error) {
    console.error(label, errors, (await page.locator('body').innerText()).slice(0, 600))
    throw error
  } finally {
    await page.close()
  }
}

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'],
})
try {
  for (const [width, height] of sizes) await play(browser, width, height)
} finally {
  await browser.close()
}
