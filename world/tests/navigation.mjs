import { chromium } from 'playwright'
import { playURL } from './fixture.mjs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
const issues = []
try {
  const page = await browser.newPage({
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(15000)
  page.on('pageerror', (m) => issues.push(m.message))
  page.on('console', (m) => {
    if (m.type() === 'error') issues.push(m.text())
  })
  const tap = (s) => page.locator(s).first().tap()
  await page.goto(await playURL(page))
  await page.locator('.screen canvas').waitFor()
  for (const [button, sheet] of [
    ['.p-missions', 'scenarios'],
    ['.pilot-hint', 'help'],
    ['.pilot-time', 'stats'],
    ['.p-project', 'project'],
  ]) {
    await tap(button)
    await page.locator('dialog[open][data-sheet=' + sheet + ']').waitFor()
    await tap('dialog .opicon')
  }
  await tap('.pilot-act')
  const beacon = page.locator('#op-beacon')
  await beacon.waitFor()
  const canvas = await page.locator('.screen').boundingBox()
  const cy = canvas.y + canvas.height * 0.36
  await page.mouse.move(20, cy)
  await page.mouse.down()
  await page.mouse.move(357, cy, { steps: 5 })
  await page.mouse.up()
  await page.locator('#op-beacon[data-edge=true]').waitFor()
  await page.screenshot({ path: '/tmp/pilot-375x812-edge.jpg', quality: 92 })
  await beacon.tap()
  await page.locator('#op-beacon[data-edge=false]').waitFor()
  assert.equal(await page.locator('.pilot-act').getAttribute('data-kind'), 'channel')
  await tap('.pilot-act')
  await page.locator('.pilot-act[data-kind=wire]').waitFor()
  await tap('.p-logs')
  await tap('.inspect-past')
  await tap('.rollback')
  await tap('.confirm-rollback')
  await page.locator('.pilot-act[data-kind=channel]').waitFor()
  await tap('.optools .opicon[aria-label=Ustawienia]')
  await page.locator('dialog select').first().selectOption('EN')
  await tap('dialog .opicon')
  assert.equal(await page.locator('.pilot-act').innerText(), 'Connect email')
  await page.setViewportSize({ width: 812, height: 375 })
  await page.waitForTimeout(600)
  await page.screenshot({ path: '/tmp/pilot-812x375-channel.jpg', quality: 92 })
  for (const i of [1, 2, 3]) {
    await tap('.pilot-act')
    await beacon.waitFor()
  }
  await page.waitForTimeout(600)
  await page.screenshot({ path: '/tmp/pilot-812x375-contact.jpg', quality: 92 })
  await tap('.pilot-act')
  await tap('.quote-more')
  await page.locator('.estimate-accept').waitFor()
  await page.screenshot({ path: '/tmp/pilot-812x375-quote.jpg', quality: 92 })
  await tap('.estimate-accept')
  await tap('.pilot-act')
  await page.locator('.ops-win').waitFor()
  console.log('PASS navigation, 3D orbit/edge return, replay guidance, PL/EN and orientation changes')
} finally {
  await browser.close()
  console.log(issues)
}
assert.deepEqual(issues, [])
