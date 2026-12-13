import { freePlay } from './fixture.mjs'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
const issues = []
try {
  for (const mobile of [false, true]) {
    const page = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1240, height: 800 },
      reducedMotion: mobile ? 'reduce' : 'no-preference',
      isMobile: mobile,
      hasTouch: mobile,
    })
    page.on('pageerror', (m) => issues.push(m.message))
    page.on('console', (m) => {
      if (m.type() === 'error') issues.push(m.text())
    })
    const loc = (s) => page.locator(s).first()
    const press = async (s) => (mobile ? loc(s).tap() : loc(s).click())
    await page.goto(await freePlay(page))
    await loc('.screen canvas').waitFor()
    await loc('.ops-next').waitFor()
    await page.waitForTimeout(500)
    await page.screenshot({ path: '/tmp/ops-home' + mobile + '.jpg', quality: 94 })
    await press('.screen canvas')
    await loc('#plan-integrations').waitFor()
    await page.waitForTimeout(1250)
    await page.screenshot({ path: '/tmp/ops-plan' + mobile + '.jpg', quality: 94 })
    await press('#plan-integrations')
    await loc('[data-action="channel-email"]').waitFor()
    await page.waitForTimeout(1750)
    const rect = await loc('.screen canvas').boundingBox()
    async function hit(x, y, z, phi) {
      const yaw = 0.23,
        d = Math.max(14.5, (18.3 * rect.height) / rect.width)
      const lx = x * Math.cos(yaw) - z * Math.sin(yaw)
      const lz = x * Math.sin(yaw) + z * Math.cos(yaw)
      const ly = (y - 1.55) * Math.cos(phi) - lz * Math.sin(phi)
      const dep = d - lz * Math.cos(phi) - (y - 1.55) * Math.sin(phi)
      const k = rect.height / (2 * dep * Math.tan((16 * Math.PI) / 180))
      const u = rect.x + rect.width / 2 + lx * k,
        v = rect.y + rect.height / 2 - ly * k
      if (mobile) await page.touchscreen.tap(u, v)
      else await page.mouse.click(u, v)
    }
    await hit(-1.842, 1.52, 0.25, 0.32)
    await loc('[data-action="channel-email"][aria-pressed=true]').waitFor({ timeout: 5000 })
    console.log('PASS 3D cable', mobile)
    await press('.stationbar [data-panel=flow]')
    await loc('[data-action="link-crm"]').waitFor()
    await page.waitForTimeout(1350)
    await hit(2.176, 3.124, 0.36, 0.55)
    await loc('.model-tip.selecting').waitFor({ timeout: 4000 })
    await hit(2.176, 1.151, 0.36, 0.55)
    assert.equal(await loc('[data-action=link-crm]').inputValue(), 'assign')
    console.log('PASS 3D connection', mobile)
    await press('.stationbar [data-panel=logs]')
    await press('.inspect-past')
    await loc('.replay').waitFor()
    await page.waitForTimeout(1000)
    await page.screenshot({ path: '/tmp/ops-replay' + mobile + '.jpg', quality: 94 })
    assert.equal(await loc('.replay input').inputValue(), '1')
    await press('[aria-label="Wcześniej"]')
    assert.equal(await loc('.replay input').inputValue(), '0')
    await press('[aria-label="Później"]')
    await press('.rollback')
    await press('.confirm-rollback')
    await loc('#plan-flow').waitFor()
    await press('.plan-switch')
    await loc('.hotspots').waitFor()
    await press('.hotspots .flow')
    assert.equal(await loc('[data-action=link-crm]').inputValue(), '')
    await loc('[data-action=link-crm]').selectOption('assign')
    console.log('PASS 3D plan, replay and restore', mobile)
    await press('.camera-tools button:last-child')
    await press('.camera-tools button:nth-child(2)')
    await press('.dv-switch')
    await loc('.dv .dv-nav').waitFor()
    for (const i of [1, 2, 3, 4, 0]) {
      await press('.dv-nav button:nth-child(' + (i + 1) + ')')
      await loc('#pin' + i + '[aria-pressed=true]').waitFor()
      const data = await loc('.dv output code').textContent()
      JSON.parse(data)
    }
    await press('.ops-close')
    await press('[data-panel=team]')
    await loc('[data-action=staff-jan]').waitFor()
    await page.waitForTimeout(1200)
    await hit(-2.166, 2.42, -0.94, 0.32)
    await loc('[data-action=staff-jan][aria-checked=false]').waitFor({ timeout: 5000 })
    console.log('PASS 3D team + Developer Vision', mobile)
    if (mobile) {
      await press('.grow')
      await loc('.ops.expanded').waitFor()
      await press('.grow')
    }
    await press('.ops-close')
    await press('[aria-label="Ustawienia"]')
    await page.locator('dialog select').first().selectOption('EN')
    await press('dialog .opicon')
    await press('.worldlink')
    await loc('.game').waitFor()
    await press('.mapbtn')
    await press('.atlas nav button:nth-child(3)')
    await loc('.task').waitFor()
    assert.equal(await loc('html').getAttribute('lang'), 'en')
    console.log('PASS return to world and back', mobile)
    await page.close()
  }
} finally {
  await browser.close()
  if (issues.length) console.log(issues)
}
assert.deepEqual(issues, [])
