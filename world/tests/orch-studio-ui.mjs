import { chromium, webkit } from 'playwright'
import { playURL } from './fixture.mjs'
import assert from 'node:assert/strict'

// Seed only the prerequisites. Use real chapter HUD, dialog, state persistence and approval checks.
const browser = process.env.WEBKIT
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
      args: ['--disable-webgl', '--no-sandbox'],
    })
try {
  for (const [w, h] of [
    [375, 667],
    [390, 844],
    [430, 932],
    [1440, 900],
  ]) {
    if (process.env.WIDTH && !process.env.WIDTH.split(',').includes(String(w))) continue
    const p = await browser.newPage({
      viewport: { width: w, height: h },
      isMobile: w < 600,
      hasTouch: w < 600,
      reducedMotion: 'reduce',
    })
    const issues = []
    p.setDefaultTimeout(20000)
    p.on('pageerror', (e) => issues.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error' && !/creating WebGL context/i.test(m.text())) issues.push(m.text())
    })
    const url = await playURL(p)
    const snap = async (label) => {
      await p.waitForTimeout(330)
      await p.screenshot({ path: '/tmp/orch-studio-' + w + '-' + label + '.jpg', quality: 90 })
    }
    const click = async (selector) => {
      const btn = p.locator(selector).first()
      await btn.waitFor()
      await p.waitForTimeout(240)
      if (
        !(await btn.evaluate((b) => {
          const box = b.getBoundingClientRect()
          return b.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
        }))
      ) {
        await snap('blocked')
        throw Error('button blocked ' + selector + ' at ' + w)
      }
      if (w < 600) await btn.tap()
      else await btn.click()
    }
    const main = () => click('.oa-actions .oa-main')
    const next = () => click('.om-next')
    const studio = () => p.evaluate(() => JSON.parse(localStorage['bw:orch.1']).studio)
    await p.goto(new URL(process.env.HTML ? '#/b-ai/' : '/orchestrator/', url).href)
    await p.waitForFunction(() => localStorage['bw:orch.1'])
    await p.evaluate((en) => {
      const state = JSON.parse(localStorage['bw:orch.1'])
      state.m = 5
      state.reached = 5
      state.s.wired = true
      for (const agent of Object.values(state.s.team))
        Object.assign(agent, { online: true, linked: true, grant: true })
      localStorage.setItem('bw:pl', JSON.stringify(!en))
      localStorage.setItem('bw:orch.1', JSON.stringify(state))
    }, w === 390)
    await p.reload()
    await p.locator('[data-mission="5"]').waitFor()
    await main()
    await snap('media')
    await next()
    await snap('blockedqa')
    assert.equal((await studio()).allowed, '')
    await click('.om-repair')
    await next()
    await snap('approval')
    await next()
    assert.equal((await studio()).published.length, 0)
    await main()
    assert.equal((await studio()).published.length, 4)
    await main()
    await p.locator('[data-mission="6"]').waitFor()
    await main()
    await snap('ads')
    const mediaPlan = (await studio()).ads
    await click('.om-recommend')
    await next()
    await snap('budget')
    assert.deepEqual((await studio()).ads, mediaPlan)
    await next()
    assert.notDeepEqual((await studio()).ads, mediaPlan)
    await main()
    await p.locator('[data-mission="7"]').waitFor()
    assert.deepEqual(issues, [])
    console.log('Studio passed', w)
    await p.close()
  }
} finally {
  await browser.close()
}
