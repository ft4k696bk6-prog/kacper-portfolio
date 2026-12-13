import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { playURL } from './fixture.mjs'
import { identity } from '../src/work.ts'
import { projects } from '../src/museum/registry.ts'
const widths = (process.env.W || '375,390,430,1440').split(',').map(Number)
if (process.env.EXPRESS_ROOT) process.chdir(process.env.EXPRESS_ROOT)
const b = process.env.WEBKIT
  ? await webkit.launch()
  : await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--disable-webgl', '--no-sandbox'] })
const issues = []
try {
  for (const width of widths) {
    const height =
      { 320: 568, 375: 667, 390: 844, 430: 932, 768: 1024, 1024: 768, 1366: 768, 1440: 900, 1920: 1080 }[
        width
      ] || 770
    const mobile = width <= 720
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: mobile,
      isMobile: mobile,
      locale: 'pl-PL',
      reducedMotion: 'reduce',
    })
    const url = new URL(process.env.HTML ? '#/express/' : '/express/', await playURL(p))
    p.on('response', (req) => {
      if (req.status() >= 400 || /assets\/(three|Scene|Lab-|App-)/i.test(req.url()))
        issues.push([width, req.status(), req.url().slice(0, 100)])
    })
    p.on('pageerror', (err) => issues.push([width, err.message]))
    p.on('console', (e) => {
      if (e.type() === 'error') issues.push([width, e.text().slice(0, 80)])
    })
    p.setDefaultTimeout(7500)
    const loc = (s) => p.locator(s).first()
    const hit = async (s) => {
      if (mobile) await loc(s).tap()
      else await loc(s).click()
    }
    const check = async (k) => {
      await p.evaluate(async () => {
        await Promise.all([...document.images].map((x) => x.decode()))
        await document.fonts.ready
      })
      const metrics = await p.evaluate(() => {
        const rects = [...document.querySelectorAll('.rx a,.rx button')]
          .map((e) => [e, e.getBoundingClientRect()])
          .filter(([e, b]) => b.width > 0 && b.height > 0)
        return {
          overflow: document.body.scrollWidth - innerWidth,
          scroll: document.body.scrollHeight - innerHeight,
          h1: document.querySelector('.rx h1')?.textContent,
          body: !!document.querySelector('canvas'),
          blocked: rects
            .filter(
              ([e, b]) =>
                b.bottom <= innerHeight + 0.01 &&
                b.top >= 0 &&
                document.elementFromPoint(b.x + b.width * 0.5, b.y + b.height * 0.5)?.closest('button,a') !==
                  e,
            )
            .map(([e, b]) => e.textContent),
          bad: rects
            .filter(
              ([e, b]) =>
                b.right > innerWidth + 0.01 || b.left < -0.01 || b.height < 43.95 || b.width < 43.95,
            )
            .map(([e, b]) => [e.className, e.textContent, b.right, b.width, b.height]),
          cta: document.querySelector('.rx-choices .rx-primary')?.getBoundingClientRect().bottom,
        }
      })
      if (metrics.overflow > 0 || metrics.body || metrics.bad.length || metrics.blocked.length)
        issues.push([width, k, metrics])
      if (metrics.scroll > 2 || metrics.cta > height)
        console.log(width, k, 'page scroll', metrics.scroll, 'action', metrics.cta)
      if (process.env.SHOTS)
        await p.screenshot({
          path: '/tmp/' + process.env.SHOTS + width + k + '.jpg',
          quality: 92,
          fullPage: true,
        })
    }
    await p.goto(url.href)
    await p.waitForSelector('.rx-author')
    await check('author')
    assert.equal(await loc('.rx-contact a:nth-child(1)').getAttribute('href'), 'mailto:' + identity.mail)
    assert.equal(await loc('.rx-contact a:nth-child(2)').getAttribute('href'), identity.github)
    assert.equal(await loc('.rx-contact a:nth-child(3)').getAttribute('href'), identity.linkedin)
    const list = await p
      .locator('.rx-item')
      .evaluateAll((a) => a.map((x) => x.getAttribute('href').split('project=')[1]))
    assert.equal(list.length, 6)
    await hit('.rx-item')
    for (const id of list) {
      assert.match(p.url(), new RegExp('project=' + id + '$'))
      await check(id)
      const item = projects.find((x) => x.id === id)
      assert.equal(await loc('.rx-case h1').innerText(), item.name)
      assert.equal(
        await loc('.rx-choices .rx-primary').getAttribute('href'),
        (process.env.HTML ? '#' : '') + (item.game ? '/' + item.game + '/' : '/technical/?code=leasing'),
      )
      const links = await p
        .locator('.rx-tech a')
        .evaluateAll((a) => a.map((x) => x.getAttribute('href').split('technology=')[1]))
      assert(links.length && links.every((id) => item.tech.includes(id)))
      await hit('.rx-case-nav a:last-child')
    }
    await hit('.rx-locale')
    await check('english')
    assert.equal(await p.locator('html').getAttribute('lang'), 'en')
    await hit('.rx-case-nav a:first-child')
    await p.waitForSelector('.rx-author')
    await hit('.rx-item:nth-child(4)')
    await p.reload()
    await p.waitForSelector('.rx-case')
    assert.equal(await loc('.rx-case h1').innerText(), 'Re-Energy System')
    await p.close()
    console.log('Express checked', width, height)
  }
} finally {
  await b.close()
}
assert.deepEqual(issues, [])
