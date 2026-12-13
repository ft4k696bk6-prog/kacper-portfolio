import { webkit, chromium } from 'playwright'
import assert from 'node:assert/strict'
import { playURL } from './fixture.mjs'
const wk = !!process.env.WEBKIT,
  gl = !!process.env.GL || wk
const b = wk
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: '/usr/bin/chromium',
      args: ['--no-sandbox', gl ? '--enable-unsafe-swiftshader' : '--disable-webgl'],
    })
const issues = []
try {
  for (const width of (process.env.W || '375,390,430,1440').split(',').map(Number)) {
    const height = { 375: 667, 390: 844, 430: 932, 1440: 900, 844: 390, 768: 1024, 1920: 1080 }[width] || 768
    const p = await b.newPage({
      viewport: { width, height },
      locale: 'pl-PL',
      isMobile: width < 600,
      hasTouch: width < 600,
      reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce',
    })
    p.setDefaultTimeout(gl ? 42000 : 11000)
    p.on('pageerror', (e) => issues.push(e.message))
    p.on('response', (e) => {
      if (e.status() >= 400) issues.push([e.status(), e.url()])
    })
    p.on('console', (e) => {
      if (e.type() === 'error') issues.push(e.text().slice(0, 200))
    })
    const prefix = '/tmp/' + (process.env.PREFIX || 'mu') + width
    const get = (s) => p.locator(s).first()
    const click = async (s) => {
      const el = typeof s === 'string' ? get(s) : s
      if (width < 600) await el.tap()
      else await el.click()
    }
    const close = () => click('dialog header button')
    const room = (id) => click('[data-room=' + id + ']')
    async function shot(key) {
      await p.waitForTimeout(process.env.MOTION ? 1100 : gl ? 360 : 140)
      const size = await p.evaluate(() => {
        const c = document.querySelector('.mu-pair .mu-cta'),
          bb = c?.getBoundingClientRect()
        return [
          document.body.scrollWidth,
          innerWidth,
          !!document.querySelector('dialog[open]') ||
            !bb ||
            document.elementFromPoint(bb.x + bb.width * 0.5, bb.y + bb.height * 0.5)?.closest('.mu-cta') ===
              c,
        ]
      })
      assert.equal(size[0], size[1], key + ' overflow')
      assert.ok(size[2], key + ' blocked primary')
      await p.screenshot({ path: prefix + key + '.jpg', quality: 94 })
    }
    try {
      await p.goto(new URL('/museum/', await playURL(p)).href)
      await p.waitForSelector(gl ? '.mu canvas[data-ready]' : '.mu-flat')
      await shot('home')
      await click('.mu-hero .mu-cta')
      await shot('layers')
      await click('[data-layer="1"]')
      await shot('focus')
      await click('.mu-strip button:last-child')
      await click('.mu-time:first-child button:last-child')
      await close()
      assert.equal(await get('[data-layer="0"]').getAttribute('data-off'), 'true')
      await get('.mu-slide input').fill('0.45')
      await click('.mu-slide button:first-of-type')
      await click('dialog button.mu-row')
      assert.match(await get('.mu-note').textContent(), /→/)
      await click('[data-layer="1"]')
      await click('.mu-slide button:last-child')
      if (!process.env.MOTION) await close()
      else {
        await click('.mu-slide button:nth-of-type(2)')
        await click('.mu-slide button:nth-of-type(2)')
      }
      await click('.mu-pair .mu-aux')
      if (process.env.FULL)
        for (let k = 1; k <= 5; k++) {
          await click('.mu-carousel button:last-child')
          if (gl)
            await p.waitForFunction(
              () =>
                document.querySelector('.mu-canvas').dataset.exhibit ===
                document.querySelector('.mu').dataset.entry,
            )
          await shot('pr' + k)
        }
      await click('.mu-index')
      await get('.mu-search input').fill('b-crm')
      await click(get('dialog .mu-row').filter({ hasText: 'B-CRM' }))
      await click('.mu-pair .mu-aux')
      await shot('project')
      await close()
      await room('dna')
      await shot('dna')
      const overlap = await get('.mu-related .mu-tags').evaluate((c) =>
        Array.from(c.children).some((b) => b.scrollWidth > b.clientWidth + 3),
      )
      assert(!overlap, 'Overlapping technology labels')
      await click('.mu-tags button')
      await shot('tech')
      await click('.mu-tags button')
      await room('galaxy')
      await shot('galaxy')
      await click('.mu-cta')
      await get('.mu-search input').fill('React')
      await click('dialog .mu-row:nth-of-type(3)')
      await shot('react')
      await room('design')
      await click('button[aria-label=Mobile]')
      await shot('phone')
      await click('.mu-cta')
      await close()
      await room('labs')
      await shot('labs')
      await click('.mu-row')
      await p.waitForSelector('.ml-panel')
      await shot('code')
      await room('hall')
      await click('.mu-recruit')
      await p.waitForSelector('.tm-root')
      await shot('recruit')
      assert(!(await p.locator('canvas').count()))
      console.log('Passed', width, 'x', height, issues.slice(0, 4))
    } catch (err) {
      console.error(p.url(), issues.slice(0, 4))
      await p.screenshot({ path: prefix + 'err.jpg' })
      throw err
    } finally {
      await p.close()
    }
  }
} finally {
  await b.close()
}
assert.deepEqual(issues, [])
