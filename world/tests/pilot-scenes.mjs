import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { playURL } from './fixture.mjs'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
const issues = []
try {
  for (const size of process.argv.slice(2).length ? process.argv.slice(2) : ['390x844', '1440x900']) {
    const [width, height] = size.split('x').map(Number)
    const mobile = width <= 932
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce',
      isMobile: mobile,
      hasTouch: mobile,
    })
    page.setDefaultTimeout(7500)
    page.on('pageerror', (m) => {
      issues.push(m.message)
      console.log(m.message)
    })
    page.on('console', (m) => {
      if (m.type() === 'error') issues.push(m.text())
    })
    const loc = (s) => page.locator(s).first()
    const press = async (s) => (mobile ? loc(s).tap() : loc(s).click())
    const snap = async (n) => {
      await page.waitForTimeout(process.env.MOTION ? 1700 : 440)
      await page.screenshot({ path: '/tmp/pilot-' + size + '-' + n + '.jpg', quality: 92 })
      const cs = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            document.querySelector('dialog[open]') ? 'dialog[open] button' : ' .pilot-act,#op-beacon',
          ),
        ].map((b) => {
          const r = b.getBoundingClientRect(),
            x = r.x + r.width / 2,
            y = r.y + r.height / 2
          return [
            b.id || b.innerText,
            Math.round(x),
            Math.round(y),
            b.contains(document.elementFromPoint(x, y)),
            b.dataset.edge,
          ]
        }),
      )
      console.log(size, n, JSON.stringify(cs))
      if (cs.some((c) => !c[3])) issues.push(size + n + ' covered')
    }
    await page.goto(await playURL(page))
    await loc('.screen canvas').waitFor()
    await snap('home')
    await press('.inbound')
    for (const phase of ['channel', 'wire1', 'wire2', 'contact', 'approve', 'support']) {
      await loc('#op-beacon').waitFor()
      await snap(phase)
      await press('#op-beacon')
      if (phase === 'approve') {
        await page.locator('.estimate-accept').waitFor()
        await snap('quote')
        await press('.estimate-accept')
      }
    }
    await loc('.ops-win').waitFor()
    await snap('won')
    await press('.ops-advance')
    await loc('#op-beacon').waitFor()
    await snap('ai')
    await press('.pilot-act')
    await snap('decision')
    await press('[data-choice="automation"]')
    await loc('#op-beacon').waitFor()
    await snap('team')
    await press('.p-map')
    await loc('.floor-pin').waitFor()
    await snap('map')
    await press('.pilot-act')
    await press('.p-panel')
    await snap('manual')
    await press('.pilot-return')
    await press('.dv-switch')
    await loc('.dv .dv-nav').waitFor()
    await snap('dev')
    await press('.pilot-return')
    await press('.p-project')
    await snap('project')
    await press('.modaltitle button')
    await press('[aria-label="Ustawienia"]')
    await press('.guide-toggle')
    await press('.modaltitle button')
    await loc('.hotspots .team').waitFor()
    await page.reload()
    await loc('.hotspots .team').waitFor()
    await press('[aria-label="Ustawienia"]')
    await press('.guide-toggle')
    await press('.modaltitle button')
    await loc('.pilot-act[data-kind="staff"]').waitFor()
    console.log('PASS scene ' + size)
    await page.close()
  }
} finally {
  await browser.close()
  console.log(issues)
}
assert.deepEqual(issues, [])
