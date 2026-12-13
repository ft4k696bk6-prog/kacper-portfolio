import { chromium, webkit, devices } from 'playwright'
import { strict as assert } from 'node:assert'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const mobile = !!process.env.MOBILE
const reducedMotion = process.env.STILL ? 'reduce' : 'no-preference'
const browser = mobile ? await webkit.launch() : await chromium.launch({executablePath:'/usr/bin/chromium', args:[process.env.NOGL?'--disable-webgl':'--enable-unsafe-swiftshader']})
const page = await browser.newPage({
  ...(mobile ? {...devices['iPhone 14'], viewport:{width:390,height:844}, deviceScaleFactor:1} : {viewport:{width:1440,height:900}}),
  reducedMotion,
})
const errors = [], requests = []
page.on('pageerror', e => { errors.push(e.message); console.error(e.message.slice(0,240)) })
page.on('console', m => { if (m.type()==='error') console.error(m.text().slice(0,200)) })
page.setDefaultTimeout(35000)
const origin = 'https://preview.test'
await page.route(origin+'/**', async r => {
  const path = new URL(r.request().url()).pathname
  const file = join('dist',path.endsWith('/') ? path+'index.html' : path)
  requests.push(path)
  if (!existsSync(file)) { console.error(file); return r.abort() }
  if (process.env.SLOW && /Game-.*js$/.test(path)) await new Promise(done=>setTimeout(done,1800))
  await r.fulfill({ path:file })
})
const shot = async name => {
  if(process.env.SHOTS) await page.screenshot({path:process.env.SHOTS+'/'+name+'.png'})
}
const click = selector => mobile ? page.tap(selector) : page.click(selector)
const scene = async name => {
  console.log(Date.now(),'goto',name)
  await page.waitForSelector('html[data-scene="'+name+'"]', {state:'attached'})
  await page.waitForSelector('.bw-portal', {state:'detached'})
  assert.equal(await page.locator('.bw-recovery').count(),0)
  console.log(Date.now(),name,page.url(),await page.title(),await page.locator('canvas').count())
}
const geometry = () => page.evaluate(() => ['.site-nav','.actions','[data-portfolio-portrait]','.heroScene'].map(s=>document.querySelector(s).getBoundingClientRect().toJSON()))
try {
  await page.goto(origin+'/')
  await page.waitForFunction(()=>document.querySelector('.client-loop-track').style.transform.length>0)
  await page.evaluate(async()=>{ await document.fonts.ready; window.stamp = 107; window.initial = document.querySelector('.portrait img') })
  await page.waitForTimeout(600)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(400)
  await shot('business')
  const before = await geometry()
  await click('.perspectives [href="/engineering/"]')
  await page.waitForSelector('.perspectives [href="/engineering/"][aria-current]')
  console.log('decoding',await page.locator('[data-decoding]').count())
  await shot('decode')
  await page.waitForTimeout(350)
  await shot('engineering')
  await scene('portfolio')
  assert.deepEqual(await geometry(),before)
  assert(await page.evaluate(()=>window.initial === document.querySelector('.portrait img')))
  assert((await page.locator('link[rel=canonical]').getAttribute('href')).endsWith('/engineering/'))
  assert(!requests.some(r=>r.includes('three.module')))
  await click('.perspectives [href="/final/"]')
  await scene('final')
  assert.equal(new URL(page.url()).pathname,'/final/')
  assert.equal(await page.evaluate(()=>window.stamp),107)
  assert.match(await page.title(),/The Final Core.*Systems United/)
  await page.waitForSelector('.fc[data-mode=hero]')
  await page.waitForSelector('canvas[data-ready],.fc-flat',{state:'attached'})
  assert.match(await page.locator('.fc-brow').innerText(),/07.*Systems United/is)
  await shot('experience')
  await click('.fc-command [data-main]')
  await page.waitForSelector('.fc[data-mode=connect]')
  await shot('mission')
  await click(mobile ? '.fc-brand' : '.fc-home')
  await scene('hub')
  assert.equal(await page.evaluate(()=>window.stamp),107)
  await page.goBack()
  await scene('final')
  await page.waitForSelector('.fc[data-mode=connect]')
  await page.goForward()
  await scene('hub')
  await page.waitForTimeout(900)
  await shot('hub')
  for(const [name,path] of [['ops','b-crm'],['card','cardevo'],['star','starcars'],['grid','re-energy'],['orch','b-ai'],['museum','museum'],['final','final'],['technical','technical'],['express','express']]) {
    if(!await page.locator('.atlas').count()) await click('.mapbtn')
    await click('.atlas nav [data-destination="/'+path+'/"]')
    if(name==='ops' && process.env.SLOW) {
      await page.waitForSelector('.bw-portal[data-phase=slow]')
      await shot('slow')
    }
    await scene(name)
    await page.waitForTimeout(420)
    await shot(name)
    if(name==='ops'){
      await page.goBack()
      await scene('hub')
      await page.goForward()
      await scene('ops')
    }
    const back = page.locator('a[href="/world/"]:visible').first()
    if(await back.count()) await back.click()
    else { console.log('back via browser'); await page.goBack() }
    await scene('hub')
    assert.equal(await page.evaluate(()=>window.stamp),107)
    if(process.env.SHORT) break
  }
  await shot('return')
  assert.deepEqual(errors,[])
  console.log('models',requests.filter(r=>r.endsWith('.glb')))
} finally { await browser.close() }
