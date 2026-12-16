import { webkit, chromium } from 'playwright'
import assert from 'node:assert/strict'
import { playURL } from './fixture.mjs'

// Use the split production bundle from dist with the network offline. No running server required.
// Each viewport plays a different incident from a completely new browser context.
const runs = {
  375: [667, 'http', 503, 'retry', 'backoff'],
  390: [844, 'tenant', 403, 'scope', 'route'],
  430: [932, 'duplicate', 409, 'dedup', 'merge'],
  1440: [900, 'permission', 403, 'deny', 'human'],
}
const engine = process.env.WEBKIT
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: '/usr/bin/chromium',
      args: ['--disable-webgl', '--no-sandbox'],
    })
const errors = []
try {
  for (const width of (process.env.W || '375,390,430,1440').split(',').map(Number)) {
    const [height, scenario, failure, first, second] = runs[width]
    const mobile = width < 600
    const p = await engine.newPage({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: 'reduce',
      locale: 'pl-PL',
    })
    p.setDefaultTimeout(process.env.WEBKIT ? 35000 : 10000)
    const issue = (s) => errors.push(width + ' · ' + s)
    p.on('pageerror', (err) => issue(err.message))
    p.on('console', (m) => {
      if (m.type() === 'error') issue(m.text().slice(0, 200))
    })
    p.on('response', (r) => {
      if (r.status() >= 400) issue(r.status() + ' ' + r.url().slice(0, 140))
    })
    p.on('request', (r) => {
      if (!['GET', 'HEAD'].includes(r.method())) issue('unexpected request ' + r.method())
    })
    const app = p.locator('.fc')
    const get = (s) => p.locator(s).first()
    const snapshot = () => p.evaluate(() => JSON.parse(localStorage.getItem('bw:united.v1')))
    const game = async () => (await snapshot()).game
    const mode = (name) => p.locator('.fc[data-mode="' + name + '"]').waitFor()
    const phase = (name) => p.locator('.fc[data-phase="' + name + '"]').waitFor()
    let actionCount = 0
    async function click(selector, fixed = true) {
      const el = get(selector)
      await el.waitFor({ state: 'visible' })
      if (fixed) {
        // Check before Playwright has a chance to scroll a hidden primary control into view.
        const info = await el.evaluate(async (button) => {
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
          const box = button.getBoundingClientRect()
          const under = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
          return {
            caption: button.textContent.trim().slice(0, 40) || button.getAttribute('aria-label'),
            visible:
              button.contains(under) &&
              box.y >= -1 &&
              box.bottom <= innerHeight + 1 &&
              box.left >= -1 &&
              box.right <= innerWidth + 1,
            blockedBy: under?.outerHTML.slice(0, 90),
            size: [Math.round(box.width), Math.round(box.height)],
            scroll: document.documentElement.scrollWidth > innerWidth + 1 || window.scrollY !== 0,
          }
        })
        if (!info.visible || info.scroll || (mobile && Math.min(...info.size) < 44))
          issue(selector + ' ' + JSON.stringify(info))
      }
      if (mobile) await el.tap()
      else await el.click()
      actionCount++
    }
    const main = () => click('button[data-main]')
    const next = () => click('button[data-next]')
    const close = () => click('button[data-close]')
    const dialog = () => get('dialog[open]').isVisible()
    const film = async () => {
      await mode('film')
      await click('.fc-film button')
      await mode('done')
      await get('[data-replay]').waitFor()
    }
    try {
      const base = await playURL(p)
      await p.goto(new URL(process.env.HTML ? '#/final/' : '/final/', base).href)
      await mode('hero')
      await get(process.env.WEBKIT ? 'canvas[data-ready]' : '.fc-flat').waitFor({ state: 'attached' })
      await p.evaluate(() => document.fonts.ready)
      assert.equal(await get(process.env.HTML ? '.fc-express' : '.site-nav .perspectives a:nth-child(2)').getAttribute('href'), process.env.HTML ? '#/express/' : (await p.locator('html').getAttribute('lang') === 'en' ? '/en' : '') + '/engineering/')
      // Developer Vision must be accessible without rendering a WebGL scene.
      await click('[data-nav="4"]')
      await mode('vision')
      await main()
      await get('dialog[open]').waitFor()
      assert((await snapshot()).tech.length > 0)
      const districts = ['b-crm', 'cardevo', 'starcars', 'energy', 'b-ai', 'world']
      for (const project of districts) {
        await get('dialog select').selectOption(project)
        const exhibit = (process.env.HTML ? '#' : '') + '/museum/?view=layers&project=' + project
        await get('dialog a[href="' + exhibit + '"]').waitFor()
      }
      await close()
      await click('.fc-more')
      await mode('hero')
      // Sentinel from a different chapter. Reset and replay must leave it untouched.
      await p.evaluate(() => localStorage.setItem('bw:crm.exploration', 'true'))
      if (scenario === 'http') await main()
      else {
        await click('.fc-more')
        await click('[data-scenario="' + scenario + '"]', false)
        if (await get('[data-confirm]').isVisible()) await click('[data-confirm]')
      }
      await mode('connect')
      assert.equal((await game()).scenario, scenario)

      const inputs = {
        queue: 'core',
        ai: 'queue',
        crm: 'ai',
        offer: 'crm',
        qa: 'offer',
        gate: 'qa',
        monitor: 'gate',
      }
      const agents = { ai: 'inbox', crm: 'crm', qa: 'qa' }
      for (const [module, from] of Object.entries(inputs)) {
        await main()
        if (module === 'ai') {
          assert(await get('button[data-next]').isDisabled())
          await get('select[data-agent]').selectOption('inbox')
          await get('select[data-from]').selectOption('core')
          await next()
          assert.equal((await game()).logs.at(-1).code, 422)
          assert(await dialog())
        }
        await get('select[data-from]').selectOption(from)
        if (module === 'crm') {
          await get('select[data-agent]').selectOption('qa')
          await next()
          assert.equal((await game()).logs.at(-1).code, 422)
          assert(await dialog())
        }
        if (agents[module]) await get('select[data-agent]').selectOption(agents[module])
        await next()
        assert.equal((await game()).wires[module], from)
      }
      await main()
      await phase('run')
      const batch = await game()
      assert.equal(batch.jobs.length, 6)
      assert(batch.jobs.every((j) => j.status === 'queued'))
      await click('[data-nav="3"]')
      await click('dialog.fc-room .fc-item:has-text("Automatyzacja")', false)
      await click('dialog.fc-room button[aria-pressed=false]', false)
      assert.equal((await game()).jobs[3].priority, true)
      await next()
      await mode('inspect')
      await click('.fc-more')
      await mode('run')
      for (let i = 0; i < 5; i++) {
        await main()
        if (i === 2) {
          const firstBatch = await game()
          assert.deepEqual(firstBatch.leads.dev, ['04'])
          assert.deepEqual(firstBatch.leads.cardevo, [])
        }
      }
      await phase('collapse')
      const stopped = await game()
      assert.equal(stopped.jobs[5].code, failure)
      assert(stopped.jobs.some((j) => j.status === 'blocked'))
      for (const j of stopped.jobs.slice(0, 5))
        assert.equal(j.brand === stopped.jobs[5].brand, j.status === 'blocked')
      await click('.fc-more')
      await click('.fc-logs summary:has-text("' + failure + '")', false)
      const request = JSON.parse(await get('.fc-logs details[open] pre').textContent())
      assert.equal(request.tenant, stopped.jobs[5].brand)
      await close()
      await main()
      await next()
      await phase('repair')
      if (!(await dialog())) await main()
      await click('[data-fix="' + first + '"]')
      await next()
      assert.equal((await game()).phase, 'repair')
      assert.equal((await game()).failures, 2)
      const before = await snapshot()
      await p.reload()
      await phase('repair')
      await get(process.env.WEBKIT ? 'canvas[data-ready]' : '.fc-flat').waitFor({ state: 'attached' })
      assert.deepEqual(await snapshot(), before)
      await main()
      await click('[data-fix="' + second + '"]')
      await next()
      await phase('run')
      await main()
      await phase('control')
      const repaired = await game()
      assert.equal(repaired.recovered, 1)
      assert.equal(repaired.jobs[4].data.stamps, 1)
      assert.equal(repaired.jobs.filter((j) => j.status === 'review').length, 4)
      assert.deepEqual(Object.values(repaired.outputs).flat(), [])
      await main()
      await click('[data-edit]')
      const input = get('dialog textarea')
      const revision = 'Prosimy o potwierdzenie stanu pojazdu przed aukcją.'
      await input.fill('To zamówienie dotyczy Cardevo.')
      await next()
      assert.equal((await game()).jobs[0].code, 422)
      assert.deepEqual((await game()).jobs[0].draft, repaired.jobs[0].draft)
      await input.fill(revision)
      await next()
      assert.equal((await game()).jobs[0].draft, revision)
      if (!(await dialog())) await main()
      await next()
      assert.deepEqual((await game()).outputs.starcars, [revision])
      if (!(await dialog())) await main()
      await click('[data-reject]')
      assert.equal((await game()).jobs[1].status, 'rejected')
      assert.deepEqual((await game()).outputs.cardevo, [])
      for (let i = 0; i < 2; i++) {
        if (!(await dialog())) await main()
        await next()
      }
      await film()
      const done = await game()
      assert.equal(done.phase, 'done')
      assert.equal(Object.values(done.outputs).flat().length, 3)
      const totals = (await p.locator('dialog dl dd').allTextContents()).map(Number)
      assert.deepEqual(totals, [6, 5, done.failures, done.recovered, done.denied, 3, 1, 1])
      await click('[data-replay]', false)
      await film()
      assert.deepEqual(await game(), done)
      await click('[data-new]', false)
      if (await get('[data-scenario="http"]').isVisible()) await click('[data-scenario="http"]', false)
      await click('[data-confirm]')
      await phase('connect')
      const fresh = await game()
      assert.deepEqual(fresh.jobs, [])
      assert.equal(fresh.failures, 0)
      assert.equal(await p.evaluate(() => localStorage.getItem('bw:crm.exploration')), 'true')
      // All terminal commands run inside the chapter, including the unknown-command path.
      if (mobile) await click('#pin-core')
      else await p.keyboard.press('Backquote')
      const command = get('input[data-command]')
      await command.waitFor()
      for (const [word, expected] of Object.entries({
        help: /whoami/,
        whoami: /Kacper Bernecki/,
        projects: /Cardevo/,
        stack: /TypeScript/,
        architecture: /B-CRM/,
        contact: /kacper@bernecki\.dev/,
        status: /tick 0/,
        test_invalid: /Nieznane polecenie/,
        clear: /^$/,
      })) {
        await command.fill(word)
        await command.press('Enter')
        const output = (await get('.fc-console pre').textContent()).split('› ' + word + '\n').at(-1)
        assert.match(output, expected, word + ' should return the configured output')
      }
      await command.fill('unite')
      await command.press('Enter')
      await click('.fc-secret')
      assert.deepEqual(await game(), fresh)
      console.log(width + '×' + height, scenario, actionCount + ' actions')
    } catch (error) {
      issue(error.message.slice(0, 800))
      console.error(
        width,
        await app.getAttribute('data-mode', { timeout: 300 }).catch(() => null),
        await p
          .locator('body')
          .innerText({ timeout: 300 })
          .then((s) => s.slice(-540))
          .catch(() => 'No body'),
      )
    } finally {
      await p.close()
    }
  }
} finally {
  await engine.close()
}
assert.deepEqual(errors, [])
