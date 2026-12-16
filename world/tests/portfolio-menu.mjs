import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { mkdir } from 'node:fs/promises'

const origin = process.env.PORTFOLIO_URL || 'http://localhost:3010'
const screenshots = process.env.SHOTS
if (screenshots) await mkdir(screenshots, { recursive: true })
const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--disable-webgl'],
})
const oldRepo = /github\.com\/[^/]+\/(?:b[-_]?crm)(?:[/?#]|$)/i
const ready = (page) => page.locator('.site-nav, .fc-head, .kb-head').first().waitFor()
const showMenu = async (page, label) => {
  const menu = page.getByRole('button', { name: 'Menu', exact: true })
  await menu.waitFor({ timeout: 5000 }).catch(() => { throw new Error(label + ': Menu button missing') })
  const box = await menu.boundingBox()
  const viewport = page.viewportSize()
  assert(box && box.x >= 0 && box.x + box.width <= viewport.width + 1, label + ': Menu outside viewport')
  await menu.click()
  await page.waitForFunction(() => !!document.querySelector('.site-nav[data-directory-open=true], dialog[data-perspective-menu][open]'))
  return menu
}
async function checkPrivateRepo(page, path) {
  const response = await page.goto(origin + path, { waitUntil: 'domcontentloaded' })
  assert(response?.ok(), 'Page unavailable: ' + path)
  await ready(page)
  const links = await page.locator('a[href]').evaluateAll(nodes => nodes.map(node => node.href))
  assert(!links.some(href => oldRepo.test(href)), 'Private CRM repo link appears on ' + path)
}
const failures = []
try {
  for (const [width, height] of [[1440,900],[390,844],[320,568],[768,1024],[667,375]]) {
    for (const en of [false, true]) {
      const language = en ? 'en' : 'pl'
      const home = en ? '/en/' : '/'
      const engineering = home + 'engineering/'
      const page = await browser.newPage({ viewport: {width,height}, reducedMotion: 'reduce', isMobile: width < 500, hasTouch: width < 768 })
      page.setDefaultTimeout(7500)
      try {
        await page.goto(origin + engineering, { waitUntil: 'domcontentloaded' })
        await page.locator('.site-nav .perspectives a', { hasText: 'Business' }).click()
        await page.waitForSelector('.view-theme[data-mode=business]')
        await showMenu(page, 'Business ' + language + ' ' + width)
        if (screenshots && (width === 390 || width === 1440)) await page.screenshot({path:screenshots + '/business-' + language + '-' + width + '.png', clip: {x:0,y:0,width,height:Math.min(height,395)}})
        await page.keyboard.press('Escape')
        await page.waitForFunction(() => !document.querySelector('.site-nav[data-directory-open=true]'))
        await page.locator('.site-nav .perspectives a', { hasText: 'World' }).click()
        await page.locator('.fc-head').waitFor()
        await page.locator('.site-nav[data-world-ready=true]').waitFor()
        const worldMenu = await showMenu(page, 'World ' + language + ' ' + width)
        const worldHeader = page.locator('.site-nav[data-world-header]')
        assert.equal(await worldHeader.locator('.perspectives').getByRole('link', {name:'Business', exact:true}).getAttribute('href'), home)
        assert.equal(await worldHeader.locator('.perspectives').getByRole('link', {name:'Engineering', exact:true}).getAttribute('href'), engineering)
        if (screenshots && (width === 390 || width === 1440)) await page.screenshot({path:screenshots + '/world-' + language + '-' + width + '.png'})
        await page.keyboard.press('Escape')
        await worldHeader.locator('[aria-expanded=false]').waitFor()
        assert(await worldMenu.evaluate(el => document.activeElement === el), 'Escape should restore focus')
        await worldHeader.locator('.perspectives').getByRole('link', { name:'Engineering', exact:true }).click()
        await page.waitForSelector('.view-theme[data-mode=engineering]')
        await showMenu(page, 'Engineering ' + language + ' ' + width)
        {
          for (const path of ['express/', 'technical/']) {
            await page.goto(origin + engineering + path, { waitUntil: 'domcontentloaded' })
            await ready(page)
            await showMenu(page, path + ' ' + language + ' ' + width)
          }
        }
        console.log('PASS menu', language, width, height)
      } catch (error) { failures.push(error.message); console.error(error.message) }
      finally { await page.close() }
    }
  }
  const proof = await browser.newPage()
  for (const path of ['/', '/en/', '/case-studies/b-crm/', '/en/case-studies/b-crm/', '/engineering/b-crm/', '/en/engineering/b-crm/', '/realizacje/reenergy-crm/', '/en/projects/reenergy-crm/']) {
    try { await checkPrivateRepo(proof,path); console.log('PASS private link absent',path) }
    catch (error) { failures.push(error.message); console.error(error.message) }
  }
  await proof.close()
} finally { await browser.close() }
assert.equal(failures.length, 0, failures.join('\n'))
