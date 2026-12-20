import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { playURL } from './fixture.mjs'
const web = !!process.env.WEBKIT,
  gpu = web || !!process.env.GL
const b = web
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: '/usr/bin/chromium',
      args: ['--no-sandbox', gpu ? '--enable-unsafe-swiftshader' : '--disable-webgl'],
    })
const issues = []
try {
  for (const w of (process.env.W || '375,390,430,1440').split(',').map(Number)) {
    const h = { 375: 667, 390: 844, 430: 932, 1440: 900 }[w] || 800
    const p = await b.newPage({
      viewport: { width: w, height: h },
      isMobile: w < 600,
      hasTouch: w < 600,
      locale: 'pl-PL',
      reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce',
    })
    const url = await playURL(p),
      file = (process.env.PREFIX || (gpu ? 'gl' : 'oa')) + w
    p.setDefaultTimeout(9000)
    p.on('pageerror', (err) => issues.push(String(err).slice(0, 200)))
    p.on('console', (m) => {
      if (m.type() === 'error') issues.push(m.text().slice(0, 200))
    })
    p.on('response', (r) => {
      if (r.status() >= 400) issues.push([r.status(), r.url().slice(0, 100)])
    })
    const shot = async (n) => {
      if (process.env.NOSHOT) return
      await p.waitForTimeout(gpu ? 480 : 90)
      await p.screenshot({ path: '/tmp/' + file + n + '.jpg', quality: 92, timeout: 20000 })
    }
    const click = async (sel, check = true) => {
      const l = p.locator(sel).first()
      await l.waitFor({ state: 'visible' })
      if (process.env.MOTION) await p.waitForTimeout(330)
      const { label, visible, overflow } = await l.evaluate((b) => {
        const r = b.getBoundingClientRect()
        return {
          label: b.textContent.slice(0, 35),
          visible: b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)),
          overflow: document.documentElement.scrollWidth > innerWidth + 1,
        }
      })
      console.log(w, label || sel)
      if (overflow) issues.push([w, label, 'overflow'])
      if (check && !visible) issues.push([w, label, 'not directly visible'])
      if (w < 600) await l.tap()
      else await l.click()
    }
    const state = () => p.evaluate(() => JSON.parse(localStorage['bw:orch.1']))
    const main = () => click('.oa-actions .oa-main'),
      confirm = () => click('[data-action=confirm]'),
      close = () => click('dialog[open] header button')
    const step = async (n) => {
      for (let i = 0; i < n; i++) await main()
    }
    const grant = async (n) => {
      await step(n + 2)
      await click('dialog .oa-stick')
    }
    const review = async (n) => {
      for (let i = 0; i < n; i++) {
        await main()
        await confirm()
      }
    }
    const mission = (n) => p.waitForSelector('.oa[data-m="' + n + '"]')
    const surge = (id) => click('[data-surge="' + id + '"]')
    try {
      await p.goto(new URL(process.env.HTML ? '#/b-ai/' : '/orchestrator/', url).href, { timeout: 35000 })
      await mission(1)
      await p.waitForTimeout(gpu ? 1400 : 200)
      await shot('home')
      await click('.cd-dev')
      await p.waitForSelector('.ot-map')
      await shot('dev')
      await click('[data-layer=mcp]')
      await click('.ot-map [data-node]')
      await close()
      await click('.ot-close')
      await grant(3)
      await main()
      await click('dialog .oa-stick')
      await main()
      if (process.env.AUTO) {
        await click('.oa-options button')
        await p.waitForSelector('.oa-main:has-text("Przejrzyj")', { timeout: 20000 })
      } else await step(6)
      await shot('gate')
      await main()
      await shot('approve')
      await confirm()
      await main()
      await mission(2)
      await main()
      await shot('ports')
      await main()
      await shot('queue')
      await review(4)
      assert((await state()).s.jobs.some((j) => j.stage === 'duplicate'))
      await main()
      await mission(3)
      await grant(1)
      await step(2)
      await click('[data-brand=energy]')
      await click('[data-brand=cardevo]')
      await review(2)
      await main()
      await mission(4)
      await main()
      const fc = () => click('.of-primary'),
        stage = (s) => p.waitForSelector('.of-root[data-stage="' + s + '"]')
      await fc()
      await shot('factory')
      await fc()
      await stage('approval')
      await fc()
      await stage('success')
      await fc()
      await mission(5)
      await grant(2)
      const next = () => click('.om-next')
      await main()
      await next()
      await click('.om-repair')
      await next()
      await next()
      await main()
      await main()
      await mission(6)
      await grant(2)
      await main()
      await click('.om-recommend')
      await next()
      await next()
      await main()
      await mission(7)
      await step(3)
      await click('dialog button:has-text("Odrzuć")')
      assert((await state()).s.jobs.at(-1).stage === 'rejected')
      await main()
      await mission(8)
      await surge('start')
      await shot('load')
      for (const id of ['tune', 'scale', 'backup', 'run', 'review', 'approve', 'done']) await surge(id)
      await mission(9)
      for (const id of ['start', 'tune', 'breaker', 'backup', 'run', 'done']) await surge(id)
      await mission(10)
      await shot('final')
      await main()
      await shot('summary')
      await close()
      const data = await state()
      await p.reload({ timeout: 35000 })
      await mission(10)
      assert.deepEqual(await state(), data)
      await click('.cd-tools button:last-of-type')
      await click('dialog button:has-text("Reset rozdziału")', false)
      await click('dialog .oa-main')
      await mission(1)
      assert.equal((await state()).s.jobs.length, 0)
      console.log(w, 'OK')
    } catch (e) {
      console.log(
        'FAILED',
        w,
        issues,
        e.message.slice(0, 410),
        (await p.locator('body').innerText()).slice(-400),
      )
      await shot('failed')
      throw e
    } finally {
      await p.close()
    }
  }
} finally {
  await b.close()
}
assert.deepEqual(issues, [])
