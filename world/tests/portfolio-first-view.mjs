// Run from world/ after building. Delay only the decorative crew script.
// A first visit should show the same offer even if that file never arrives.
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { playURL } from './fixture.mjs'

assert(!process.env.BASE_URL && !process.env.HTML, 'This check uses the local production build.')
const browser = process.env.WEBKIT
  ? await webkit.launch({ executablePath: process.env.WK_PATH })
  : await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium' })
const target = '.hero .intro, .hero .actions a, [data-portfolio-portrait], [data-portfolio-tile]'

try {
  for (const [width, height] of [[1440,900], [390,844], [320,640], [768,1024], [844,390]]) {
    for (const path of ['/', '/en', '/engineering/', '/en/engineering/']) {
      const prefix = width + '-' + (path.slice(1).replaceAll('/', '_') || 'home')
      const page = await browser.newPage({
        viewport: { width, height }, deviceScaleFactor: 1, hasTouch: width < 1000, isMobile: width < 1000,
        reducedMotion: 'no-preference',
      })
      const errors = []
      const fetched = []
      page.on('pageerror', e => errors.push(e.message))
      page.on('request', r => {
        if (r.resourceType() === 'image') fetched.push(new URL(r.url()).pathname)
      })
      page.setDefaultTimeout(14000)
      await page.addInitScript(() => localStorage.setItem('site-cookie-consent', 'rejected'))
      const base = new URL(await playURL(page)).origin
      // The public English home has no trailing slash, like other Next routes.
      if (path === '/en') await page.route(base + path, r => r.fulfill({ path: 'dist/en/index.html' }))
      let resume, waiting = false
      const delay = new Promise(resolve => { resume = resolve })
      await page.route('**/assets/build-crew-*.js', async route => {
        waiting = true
        await delay
        await route.fallback()
      })
      async function visible(stage) {
        const states = await page.locator(target).evaluateAll(els => els.map(el => {
          const { left, right, width, height } = el.getBoundingClientRect()
          const style = getComputedStyle(el)
          const img = el.querySelector('img')
          return {
            element: el.className,
            visible: style.opacity === '1' && style.visibility === 'visible' && width > 0 && height > 0,
            inside: left >= -2 && right <= innerWidth + 2,
            ready: !img || (img.complete && !!img.naturalWidth),
            asset: img && new URL(img.currentSrc).pathname,
            tile: el.getAttribute('data-portfolio-tile'),
          }
        }))
        assert.equal(states.length, 9)
        for (const state of states) {
          const note = [prefix, stage, JSON.stringify(state)].join(' ')
          assert(state.visible && state.ready, note)
          if (state.tile) {
            assert(state.inside, note)
            assert.match(state.asset, /^\/(work\/|museum\/isto).*\.webp$/, note)
          }
        }
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true)
        if (process.env.SHOTS) await page.screenshot({path: process.env.SHOTS + '/' + prefix + '-' + stage + '.jpg',quality:90})
      }
      try {
        await page.goto(base + path, { waitUntil: 'domcontentloaded' })
        await page.waitForSelector('script[data-home-crew]', { state:'attached' })
        await page.evaluate(async () => {
          await Promise.all([...document.querySelectorAll('.hero img')].map(img => img.decode()))
          await document.fonts.ready
        })
        assert(waiting)
        assert.equal(await page.locator('html').getAttribute('data-home-intro'), 'armed')
        await visible('waiting')
        assert(!fetched.some(url => /\/images\/projects\/(bcrm-admin-dashboard|cardevo-website-r2|starcars-live-current|isto-live-nov08)\.jpg/.test(url)), prefix)
        resume()
        await page.waitForSelector('build-crew', {state:'attached'})
        await visible('drawing')
        await page.waitForSelector('[data-portfolio-portrait][data-bc-built]', {state:'attached'})
        await visible('painted')
        await page.keyboard.press('Escape')
        await page.waitForSelector('build-crew', {state:'detached'})
        await visible('done')
        assert.deepEqual(errors, [])
        console.log('PASS', prefix)
      } finally {
        resume()
        await page.close()
      }
    }
  }
} finally {
  await browser.close()
}
