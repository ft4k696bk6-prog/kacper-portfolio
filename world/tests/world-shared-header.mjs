import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { mkdir } from 'node:fs/promises'
const origin = process.env.PORTFOLIO_URL || 'http://localhost:3042'
const shots = process.env.SHOTS
if (shots) await mkdir(shots, { recursive: true })
const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--disable-webgl'],
})
try {
  const firstPaint = await browser.newPage({ viewport: {width: 1280, height: 800} })
  let releaseStage
  const pauseStage = new Promise(resolve => { releaseStage = resolve })
  await firstPaint.route('**/assets/Stage-*.js', async route => {
    await pauseStage
    await route.continue()
  })
  try {
    await firstPaint.addInitScript(() => localStorage.setItem('bw:pl', 'true'))
    await firstPaint.goto(origin+'/final/?lang=en', {waitUntil:'domcontentloaded'})
    const loading = firstPaint.locator('.site-nav[data-world-ready=false]')
    await loading.waitFor({state:'attached'})
    assert(await loading.evaluate(el=>el.inert && getComputedStyle(el).opacity==='0'), 'Header must stay hidden and inactive before the World renderer')
    await firstPaint.evaluate(() => {
      const header = document.querySelector('.site-nav[data-world-header]')
      window.headerReveal = false
      header.addEventListener('transitionrun', event => { if (event.propertyName==='transform') window.headerReveal = true })
    })
    releaseStage()
    await firstPaint.locator('.site-nav[data-world-ready=true]').waitFor()
    await firstPaint.waitForFunction(()=>window.headerReveal)
    assert.equal(await firstPaint.locator('.site-nav .perspectives a', {hasText:'Business'}).getAttribute('href'), '/en/')
    console.log('PASS header is hidden during load and slides in after World is ready')
  } finally { releaseStage(); await firstPaint.close() }

  for (const [width,height,en] of [[1440,900,false],[390,844,true],[320,568,false],[768,1024,true],[667,375,true]]) {
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const expected = en ? '/en/' : '/'
      const page = await browser.newPage({viewport:{width,height}, reducedMotion, isMobile:width<500, hasTouch:width<768})
      page.setDefaultTimeout(11000)
      await page.goto(origin+expected+'engineering/')
      const select = page.locator('.site-nav')
      const worldLink = select.locator('.perspectives a', {hasText:'World'})
      const worldHref = await worldLink.getAttribute('href')
      assert.equal(worldHref, '/final/?lang=' + (en ? 'en' : 'pl'))
      // Exercise the non-hydrated/native navigation path as well as the shell.
      if (width === 667) await page.goto(origin+worldHref, {waitUntil:'domcontentloaded'})
      else await worldLink.click()
      const header = page.locator('.site-nav[data-world-header]')
      await header.waitFor({timeout:8000})
      await page.locator('.fc :is(canvas[data-ready],.fc-flat)').first().waitFor({state:'attached'})
      await page.waitForFunction(() => {
        const h = document.querySelector('.site-nav[data-world-header]')
        return h && !h.inert && Math.abs(h.getBoundingClientRect().top) < 1
      })
      for (const name of ['Business','Engineering','World']) {
        const link=header.locator('.perspectives').getByRole('link',{name,exact:true})
        assert(await link.isVisible(),name)
        assert.equal(await link.getAttribute('aria-current'),name==='World'?'page':null)
      }
      const top = await header.boundingBox()
      assert.equal(top.width,width)
      const routeGeometry = await header.locator('.site-nav-row, .perspectives, .site-tools').evaluateAll(nodes =>
        nodes.map(node=>{const box=node.getBoundingClientRect();return [box.left,box.right]})
      )
      assert(routeGeometry.every(([left,right])=>left>=0 && right<=width+1),'Shared controls extend beyond the viewport')
      const utilities = await page.locator('.fc-head').boundingBox()
      assert(utilities.y >= top.height - 1, 'World controls overlap shared header')
      assert.equal(await page.locator('dialog[data-perspective-menu]').count(),0)
      const button = header.getByRole('button',{name:'Menu',exact:true})
      await button.click()
      await header.locator('[aria-expanded=true]').waitFor()
      assert(await header.locator('.directory-panel').evaluate(el=>!el.inert))
      await page.keyboard.press('Escape')
      await header.locator('[aria-expanded=false]').waitFor()
      assert(await button.evaluate(el=>el===document.activeElement))
      if (shots && reducedMotion==='reduce' && (width===1440 || width===390)) await page.screenshot({path:shots+'/world-'+width+'.png'})
      if (width===390 && reducedMotion==='reduce') {
        await header.getByRole('button',{name:'PL',exact:true}).click()
        await page.waitForFunction(()=>document.documentElement.lang==='pl')
        assert.equal(await header.locator('.perspectives').getByRole('link',{name:'Business',exact:true}).getAttribute('href'),'/')
        await header.getByRole('button',{name:'ENG',exact:true}).click()
        await page.waitForFunction(()=>document.documentElement.lang==='en')
        await page.locator('.fc-world-tools').getByRole('button',{name:'Settings',exact:true}).click()
        await page.locator('.fc-room[open]').waitFor()
        await page.locator('.fc-room button[data-close]').click()
        await page.locator('.fc-room[open]').waitFor({state:'hidden'})
      }
      await header.locator('.perspectives').getByRole('link',{name:'Business',exact:true}).click()
      await page.locator('.view-theme[data-mode=business]').waitFor()
      assert.equal(new URL(page.url()).pathname.replace(/\/$/,'') || '/',expected.replace(/\/$/,'') || '/')
      console.log('PASS',width,height,en?'EN':'PL',reducedMotion)
      await page.close()
    }
  }
} finally { await browser.close() }
