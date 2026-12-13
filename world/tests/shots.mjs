import { freePlay } from './fixture.mjs'
import { chromium } from 'playwright'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' })
page.on('pageerror', console.error)
page.on('console', (m) => {
  if (['warning', 'error'].includes(m.type())) console.log(m.text().slice(0, 350))
})
await page.goto(await freePlay(page))
await page.locator('.screen canvas').waitFor()
for (const arg of process.argv.slice(2)) {
  const [wid, panel] = arg.split(':')
  const [width, height] = wid.split('x').map(Number)
  await page.setViewportSize({ width, height })
  if (await page.locator('.ops-close').count()) await page.locator('.ops-close').click()
  if (await page.locator('.ops.plan').count()) await page.locator('.plan-switch').click()
  if (panel === 'plan') await page.locator('.plan-switch').click()
  else if (panel)
    await page
      .locator(panel === 'dev' ? '.dv-switch' : '[data-panel=' + panel + ']')
      .first()
      .click()
  await page.waitForTimeout(1400)
  await page.screenshot({ path: '/tmp/crm' + arg + '.jpg', quality: 94 })
  console.log(
    arg,
    await page.evaluate(() => [
      document.querySelector('.screen canvas')?.width,
      document.querySelector('.screen canvas')?.height,
      document.querySelector('.ops')?.scrollWidth,
    ]),
  )
}
await browser.close()
