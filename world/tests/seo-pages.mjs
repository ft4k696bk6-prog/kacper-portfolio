import { chromium, webkit, devices } from 'playwright'
import { strict as assert } from 'node:assert'
import { stat } from 'node:fs/promises'

// Exercise the built server including headers, downloads and history, not a mock SPA.
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:3000'
const mobile = !!process.env.MOBILE
const browser = mobile ? await webkit.launch() : await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium', args:['--disable-webgl']})
const page = await browser.newPage({ baseURL, reducedMotion:'reduce', ...(mobile ? {...devices['iPhone 14'], deviceScaleFactor:1} : {viewport:{width:1440,height:900}}) })
page.setDefaultTimeout(14000)
await page.addInitScript(()=>{
  localStorage.setItem('site-cookie-consent','rejected')
  sessionStorage.setItem('homecrew:visited','1')
  localStorage.setItem('kb-companion-nudges-off','1')
})
const errors=[]
page.on('pageerror', e=>errors.push(e.message.slice(0,160)))
const checkMetadata = async path=>{
  const canonical='https://bernecki.dev'+path
  await page.waitForFunction(url=>document.querySelector('link[rel=canonical]')?.href===url,canonical)
  assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'),canonical)
  const data=await page.locator('script[type="application/ld+json"]').evaluateAll(s=>s.map(x=>JSON.parse(x.textContent)))
  return data.flatMap(d=>d['@graph']||[d])
}
const layout=async()=>{
  await page.evaluate(()=>document.fonts.ready)
  const widths=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth])
  assert(widths[0]<=widths[1]+1, 'Horizontal overflow on '+page.url()+' '+widths)
}
const shot=async label=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+label+(mobile?'-mobile':'')+'.jpg',quality:85})}
try {
  // Direct landing pages must be styled before the SPA downloads any code.
  const firstView = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport: page.viewportSize() })
  for (const path of ['/software-house','/en/software-development-poland','/oferta/integracje-api','/en/services/api-integration']) {
    const response = await firstView.goto(path)
    assert.equal(response.status(), 200)
    const sheets = await firstView.locator('head link[rel=stylesheet]').evaluateAll(nodes => nodes.map(n => n.href))
    assert.equal(sheets.length, new Set(sheets).size, 'Repeated styles on ' + path)
    const title = await firstView.locator('main h1').boundingBox()
    const navigation = await firstView.locator('.site-nav').first().boundingBox()
    assert(title && title.x > 10 && navigation && title.y > navigation.y + navigation.height, 'Unstyled first view on ' + path)
    assert(await firstView.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
  }
  await firstView.close()
  for(const en of [false,true]) {
    const home=en?'/en':'/'
    await page.goto(home)
    await page.waitForFunction(()=>document.querySelector('.client-loop-track')?.style.transform)
    const schema=await checkMetadata(home)
    for(const type of ['Person','WebSite','Organization','WebPage','FAQPage']) assert.equal(schema.filter(s=>s['@type']===type).length,1)
    assert.equal(schema.find(s=>s['@type']==='Organization').hasOfferCatalog.itemListElement.length,6)
    const photo=await page.locator('.portrait img').first().evaluate(x=>x.currentSrc)
    assert.match(photo,/portrait-(480|768|1024)\.webp/)
    await page.evaluate(()=>window.initialDoc=document)
    await page.locator('.offer-card-summary').first().click()
    const link=page.locator('.offer-card[open] li a').first()
    const href=await link.getAttribute('href')
    await link.evaluate(x=>x.scrollIntoView({block:'center'}))
    await layout()
    if(!en)await shot('offers')
    await link.click()
    await checkMetadata(href)
    await page.locator('.portfolio-detail:not([hidden]) h1').first().waitFor()
    await page.goBack()
    await checkMetadata(home)
    await page.locator('.offer-card[open]').waitFor()
    await page.locator('.perspectives a:nth-child(2)').click()
    const engineering=await checkMetadata(en?'/en/engineering/':'/engineering/')
    assert.deepEqual(engineering.map(s=>s['@type']),['ProfilePage'])
    await page.locator('.perspectives a:first-child').click()
    assert(!(await checkMetadata(home)).some(s=>s['@type']==='ProfilePage'))
    assert(await page.evaluate(()=>window.initialDoc===document))
    console.log(home,photo,'schema, offers, history and perspectives OK')
    const path=en?'/en/tools/automation-savings-calculator':'/narzedzia/kalkulator-oszczednosci-automatyzacji'
    const hash=en?'#example':'#przyklad'
    await page.goto(path+hash)
    await checkMetadata(path)
    const section=page.locator(hash)
    await section.waitFor()
    await page.waitForTimeout(500)
    await layout()
    await shot('payback'+(en?'-en':''))
    await section.locator('button').click()
    await page.waitForFunction(hash=>document.querySelector(hash+' textarea') || /skopiowane|copied/i.test(document.querySelector(hash+' button').textContent),hash)
    const [download]=await Promise.all([page.waitForEvent('download'),section.locator('a[download]').click()])
    assert.match(download.suggestedFilename(),/\.xlsx$/)
    assert((await stat(await download.path())).size>5000)
    console.log(hash,'source and download OK')
  }
  await page.goto('/final-core/')
  const [chapter]=await checkMetadata('/final/')
  assert.equal(chapter.url,'https://bernecki.dev/final/')
  const plain=await browser.newPage({baseURL,javaScriptEnabled:false})
  await plain.goto('/world/')
  assert.equal(await plain.locator('main nav a').count(),9)
  await plain.locator('main nav a[href="/final/"]').click()
  assert.match(await plain.locator('main h1').textContent(),/The Final Core/)
  assert.deepEqual(errors,[])
  console.log('Legacy chapter URLs and navigation without JavaScript OK')
} finally { await browser.close() }
