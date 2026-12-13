import { chromium } from 'playwright'
import { playURL } from './fixture.mjs'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
const issues = []
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const url = new URL(await playURL(p)).origin + '/cardevo/'
  p.on('pageerror', (err) => issues.push(err.message))
  p.on('console', (m) => {
    if (m.type() === 'error') issues.push(m.text())
  })
  p.setDefaultTimeout(20000)
  await p.goto(url)
  await p.locator('.cd-mapshot').tap()
  const scene = p.locator('.cv-render')
  await scene.waitFor()
  await p.waitForTimeout(1100)
  const rect = await scene.boundingBox()
  const x = rect.x + 0.29 * rect.width,
    y = rect.y + 0.6 * rect.height
  await p.mouse.move(x, y)
  await p.mouse.down()
  await p.mouse.move(x + 92, y - 54, { steps: 5 })
  await p.mouse.up()
  await p.locator('.cv-zoom button').first().tap()
  await p.waitForTimeout(600)
  await p.screenshot({ path: '/tmp/cw-rotate.jpg', quality: 90 })
  await p.locator('.cv-zoom button').last().tap()
  await p.waitForTimeout(950)
  await p.screenshot({ path: '/tmp/cw-map-live.jpg', quality: 90 })
  await p.locator('.cv-loc').tap()
  await p.locator('.cd-marker').tap()
  await p.locator('.cd-device canvas').waitFor()
  await p.locator('.cd-device [role=group]').press('ArrowRight')
  await p.locator('.cd-viewtools > button').tap()
  await p.waitForTimeout(1200)
  await p.screenshot({ path: '/tmp/cw-layers-live.jpg', quality: 90 })
  await p.locator('.cd-dev').tap()
  await p.locator('.graph-chip').nth(4).tap()
  await p.locator('dialog pre').first().waitFor()
  await p.locator('dialog header button').tap()
  await p.locator('.cd-dev').tap()
  await p.locator('.cd-device canvas').waitFor()
  assert.deepEqual(issues, [])
  console.log('PASS animated 3D map, drag, zoom, focus, studio, layers, graph and return')
} finally {
  await b.close()
}
