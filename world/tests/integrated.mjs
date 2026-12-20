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
  assert.equal(await page.evaluate(()=>window.stamp),107)
  console.log(Date.now(),name,page.url(),await page.title(),await page.locator('canvas').count())
}
const mission = async () => {
  await scene('final')
  await page.waitForSelector('.fc[data-mode=connect]')
  assert.equal(new URL(page.url()).pathname,'/final/')
  assert.equal(await page.locator('dialog[open]').count(),0)
}
const focusDistrict = async label => {
  await click('.fc-foot [data-nav="0"]')
  await click('dialog[open] .fc-list > button:has-text("'+label+'")')
  await page.waitForSelector('.fc[data-mode=inspect]')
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
  await click('.perspectives [data-destination="/final/"]')
  await scene('final')
  assert.equal(new URL(page.url()).pathname,'/final/')
  assert.equal(await page.evaluate(()=>window.stamp),107)
  assert.match(await page.title(),/The Final Core.*Systems United/)
  await page.waitForSelector('.fc[data-mode=hero]')
  await page.waitForSelector('canvas[data-ready],.fc-flat',{state:'attached'})
  assert.match(await page.locator('.fc-brow').innerText(),/ASTRA.*Rozdział 07/is)
  assert.match(await page.locator('.fc-command h1').innerText(),/The Final\s+Core/i)
  await shot('experience')
  await click('.fc-command [data-main]')
  await mission()
  await shot('mission')
  // Back from a focused district should recenter the same mission.
  await focusDistrict('B-CRM')
  await page.goBack()
  await mission()
  await page.goForward()
  await page.waitForSelector('.fc[data-mode=inspect]')
  await click(mobile ? 'button.fc-brand' : 'button.fc-home')
  await mission()
  await shot('hub')
  for(const [name,path,district] of [
    ['ops','b-crm','B-CRM'], ['card','cardevo','Cardevo'], ['star','starcars','StarCars'],
    ['grid','re-energy','Re-Energy'], ['orch','orchestrator','B-AI'], ['museum','museum','Muzeum'],
    ['technical','engineering/technical'], ['express','engineering/express'],
  ]) {
    if(district) {
      await focusDistrict(district)
      await click('.fc-command [data-main]')
      await click('dialog[open] a.fc-main[href="/'+path+'/"]')
    } else {
      await click('.fc-foot [data-nav="0"]')
      await click('dialog[open] a[href="/'+path+'/"]')
    }
    if(name==='ops' && process.env.SLOW) {
      await page.waitForSelector('.bw-portal[data-phase=slow]')
      await shot('slow')
    }
    await scene(name)
    assert.equal(new URL(page.url()).pathname,'/'+path+'/')
    await page.waitForTimeout(420)
    await shot(name)
    if(name==='ops'){
      await page.goBack()
      await mission()
      await page.goForward()
      await scene('ops')
    }
    await click('a[href="/final/"]:visible')
    await mission()
    if(process.env.SHORT) break
  }
  await shot('return')
  // A chapter round trip must not leave the focus, chapter or old hub in the stack.
  await page.goBack()
  await scene('portfolio')
  assert.equal(new URL(page.url()).pathname,'/engineering/')
  await page.goForward()
  await mission()
  assert.deepEqual(errors,[])
  console.log('models',requests.filter(r=>r.endsWith('.glb')))
} finally { await browser.close() }
