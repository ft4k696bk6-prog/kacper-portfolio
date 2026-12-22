import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
const base = process.env.BASE_URL || 'http://localhost:3111'
const browser = process.env.WEBKIT ? await webkit.launch({ executablePath: process.env.WK_PATH })
  : await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args:['--disable-webgl'] })
async function exercise(width,height,en) {
  const page = await browser.newPage({ viewport:{width,height}, hasTouch: width < 1000, isMobile:width < 700,
    reducedMotion:process.env.MOTION ? 'no-preference' : 'reduce', locale: en?'en-GB':'pl-PL' })
  const errors = []
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(13000)
  await page.addInitScript(()=>localStorage.setItem('site-cookie-consent','rejected'))
  await page.route('**/api/**',r=>r.request().method()==='POST'?r.abort():r.continue())
  const url = base+(en?'/en':'')
  const tag=width+(en?'-en':'-pl')
  const loc=s=>page.locator(s)
  async function imageReady(target) {
    // WebKit can reject decode() while a lazy image is being selected.
    // Wait for the visible resource, then require a successful decode.
    await target.scrollIntoViewIfNeeded()
    await page.waitForFunction(img=>img.complete && img.naturalWidth>0,await target.elementHandle())
    await target.evaluate(img=>img.decode())
  }
  async function shot(id) {
    await page.evaluate(()=>document.fonts.ready)
    await page.waitForTimeout(process.env.MOTION?720:160)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),tag+' '+id+' overflow')
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+tag+'-'+id+'.png'})
  }
  await page.goto(url+'/case-studies/b-ai')
  await shot('study')
  await imageReady(loc('.bcs-frame img').first())
  assert.equal(await loc('h1').count(),1)
  assert.equal(await loc('.bcs-intro .bcs-try').getAttribute('href'),(en?'/en':'')+'/b-ai/')
  const group = loc('.bcs-toolbar div')
  const tab=i=>group.first().locator('button').nth(i).click()
  const device=i=>group.last().locator('button').nth(i).click()
  await tab(1)
  await imageReady(loc('.bcs-frame img[src*="desktop-panel"]'))
  await loc('.bcs-frame').click()
  await loc('.bcs-zoom[open]').waitFor()
  await page.keyboard.press('Escape')
  await loc('.bcs-zoom[open]').waitFor({state:'detached'})
  await device(1)
  await imageReady(loc('.bcs-frame img[src*="mobile-panel"]'))
  await loc('.bcs-toolbar').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
  await shot('mobile')
  await tab(0)
  await imageReady(loc('.bcs-frame img[src*="mobile-chat"]'))
  await tab(2)
  const video=loc('.bcs video')
  const lang = en?'en':'pl'
  const tour=lang+'-tour-'
  const clips=[tour+'mobile','mobile',tour+'desktop','desktop','shapes']
  for(const name of clips){
    const isTour=name.startsWith(tour)
    if(name===tour+'desktop')await device(0)
    if(!isTour)await loc('.bcs-caption button[data-film="'+name+'"]').click()
    assert.ok((await video.getAttribute('src')).endsWith('/'+name+'.mp4'), 'Expected '+name)
    assert.equal(await video.locator('track').count(),isTour ? 1 : 0)
    if(isTour){
      assert.ok((await video.getAttribute('poster')).endsWith('/'+name+'.jpg'))
      assert.equal(await video.locator('track').getAttribute('srclang'),lang)
      assert.ok((await video.locator('track').getAttribute('src')).endsWith('/'+name+'.vtt'))
    }
    assert.equal(await loc('.bcs-films a[href$="/'+name+'.mp4"]').count(),1)
    if(!process.env.WEBKIT && width===1440){
      await video.evaluate(async v=>{ v.muted=true;await v.play() })
      await page.waitForFunction(()=>document.querySelector('.bcs video').currentTime > .1)
      if(isTour){
        await video.evaluate(v=>{v.textTracks[v.textTracks.length-1].mode='showing'})
        await page.waitForFunction(()=>document.querySelector('.bcs video track')?.readyState===2)
        assert.equal(await video.evaluate(v=>v.textTracks[v.textTracks.length-1].cues.length),11)
        assert.ok(Math.abs((await video.evaluate(v=>v.duration))-75)<.2)
      }
      await video.evaluate(v=>v.pause())
    }
  }
  await loc('.bcs-intro .bcs-try').click()
  await loc('.ba-mark canvas[data-ready]').waitFor()
  assert.equal(page.url(),url+'/b-ai/')
  await page.goto(url+'/case-studies')
  await loc('.bcs-project').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
  await shot('index')
  await loc('.bcs-project a').first().click()
  await loc('.bcs-intro').waitFor()
  await loc('.bcs-end a').last().click()
  await loc('.ba-contact[open]').waitFor()
  await page.goto(url+'/#projects')
  const book=loc('.project-book').filter({has:loc('h3').filter({hasText:/^B-AI$/})})
  await page.waitForFunction(()=>document.querySelector('.portfolio-home') && document.fonts.status==='loaded')
  await page.waitForTimeout(500)
  await book.locator('button').scrollIntoViewIfNeeded()
  await book.locator('button').click()
  await imageReady(book.locator('img[src*="panel"]'))
  await book.evaluate(e=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'}))
  await shot('book')
  assert.equal(await book.locator('a').first().getAttribute('href'),(en?'/en':'')+'/case-studies/b-ai')
  assert.equal(await book.locator('a').last().getAttribute('href'),(en?'/en':'')+'/b-ai/')
  assert.deepEqual(errors,[])
  console.log('passed',tag,await page.evaluate(()=>performance.getEntriesByName('first-contentful-paint')[0]?.startTime))
  await page.close()
}
try {
  for(const [w,h] of [[1440,900],[390,844],[320,640],[768,1024],[844,390]])for(const en of [false,true])await exercise(w,h,en)
}finally{await browser.close()}
