import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { playURL } from './fixture.mjs'
import { caseSlugs } from '../src/engineering/projects.ts'
import { projectLinks } from '../src/engineering/bridge.ts'

const browser = process.env.WEBKIT ? await webkit.launch() :
  await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined, args: ['--disable-webgl'] })
try {
  for (const [width, height, en] of [[1440, 900, false], [390, 844, true], [320, 640, false]]) {
    const page = await browser.newPage({
      viewport: {width, height}, isMobile:width < 700, hasTouch:width < 700, reducedMotion:'reduce',
    })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.addInitScript(() => localStorage.setItem('site-cookie-consent','rejected'))
    const base = new URL(await playURL(page)).origin
    const prefix = en ? '/en' : ''
    const profile = prefix + '/engineering/'
    const detail = '.portfolio-detail:not([hidden])'
    const enter = path => page.goto(base + path, {waitUntil:'domcontentloaded'})
    const click = selector => page.locator(selector).first().click()
    const wait = selector => page.locator(selector).first().waitFor()
    page.setDefaultTimeout(15000)
    const verify = async (path) => {
      await page.waitForURL(base + path)
      await wait(detail + ' h1')
      await page.waitForFunction(path => new URL(document.querySelector('link[rel=canonical]').href).pathname === path, path)
      await page.evaluate(() => document.fonts.ready)
      assert.equal(await page.locator('dialog[open]').count(),0)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, path)
    }

    await enter(profile)
    await wait('.kb-modes')
    await page.waitForFunction(() => document.querySelector('.client-loop-track')?.style.transform)
    assert.equal(await page.locator('.eng-card .eng-cover img').count(), 6)
    assert.equal(await page.locator('.actions a[download]').getAttribute('href'),en ? '/kacper-bernecki-cv.pdf' : '/kacper-bernecki-cv-pl.pdf')
    for (const slug of caseSlugs) {
      const pair = projectLinks(profile + slug + '/', en)
      await click('.eng-card[data-project="' + slug + '"]')
      await verify(pair.engineering)
      const worldLink = page.locator('.perspectives a:nth-child(3)')
      assert.equal(await worldLink.getAttribute('data-destination'),pair.world)
      assert.equal(await worldLink.getAttribute('href'),pair.world === '/final/' ? pair.world + '?lang=' + (en ? 'en' : 'pl') : pair.world)
      if (slug === 'b-ai') {
        const study = page.locator(detail + ' .eng-study')
        assert.equal(await study.locator('.eng-lead a.eng-primary').getAttribute('href'),prefix + '/b-ai/')
        assert.equal(await study.locator('.eng-bai-view img').getAttribute('src'),'/bai/showcase/' + (en ? 'en' : 'pl') + '-desktop-panel.jpg')
        assert.doesNotMatch(await study.innerText(),/prototyp|world simulation|symulacja world/i)
      }
      if (slug === 'cardevo') {
        const card = page.locator('.eng-wallet .cardevo-coffee-image')
        await card.evaluate(img => img.decode())
        assert(await card.evaluate(img => img.clientWidth > img.parentElement.clientWidth && getComputedStyle(img.parentElement).overflow === 'hidden'))
      }
      await click('.perspectives a:first-child')
      await verify(pair.business)
      assert.equal(await page.locator('.perspectives a:nth-child(2)').getAttribute('href'),pair.engineering)
      await click(detail + ' .case-navigation a:last-child')
      await verify(pair.engineering)
      await click(detail + ' .case-navigation a:first-child')
      await wait('.portfolio-home:not([hidden]) #technical-projects')
    }
    await click('.kb-modes [href$="/express/"]')
    await wait('.rx-author')
    await click('.rx-item[href$="project=cardevo"]')
    await wait('.rx-case')
    await click('.kb-modes [href*="/technical/"]')
    await page.waitForURL(base + profile + 'technical/?project=cardevo')
    await wait('.tm-panel')
    await click('.kb-head .tm-lang')
    await page.waitForURL(base + (en ? '' : '/en') + '/engineering/technical/?project=cardevo')
    await wait('.tm-panel')
    await click('.kb-perspectives a[href="/cardevo/"]')
    await wait('.kb-chapter-link')
    await click('.kb-chapter-link')
    await page.waitForURL(base + (en ? '' : '/en') + '/engineering/technical/?project=cardevo')
    await wait('.tm-panel')
    assert.deepEqual(errors, [])
    console.log('PASS',width, en ? 'EN' : 'PL', 'six project pairs, CV, language and World round trip')
    await page.close()
  }
} finally {
  await browser.close()
}
