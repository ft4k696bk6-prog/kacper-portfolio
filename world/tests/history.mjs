import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { playURL } from './fixture.mjs'

const browser = await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium', args:['--disable-webgl']})
const page = await browser.newPage({ viewport:{width:845,height:590}, reducedMotion:'reduce' })
page.setDefaultTimeout(45000)
const errors = []
const requests = []
page.on('pageerror', e => errors.push(e.message))
page.on('request', r => requests.push(r.url()))
const scene = async name => {
  await page.waitForSelector('html[data-scene="'+name+'"]',{state:'attached'})
  await page.waitForSelector('.bw-portal',{state:'detached'})
  assert.equal(await page.locator('.bw-recovery').count(),0)
  assert.equal(await page.evaluate(()=>window.stamp),55)
}
try {
  const origin = new URL(await playURL(page)).origin
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'connection',{value:{saveData:true, effectiveType:'3g'}})
    localStorage.setItem('bw:done','[3,4]')
    localStorage.setItem('bw:quality','"Performance"')
    localStorage.setItem('bw:pl','false')
  })
  await page.goto(origin+'/cardevo/')
  await page.evaluate(()=>window.stamp=55)
  await scene('card')
  await page.click('.cd-cta')
  await page.waitForSelector('[data-step="1"]')
  await page.locator('a[href="/final/"]:visible').first().click()
  await scene('final')
  await page.waitForSelector('.fc[data-mode=hero]')
  await page.click('.fc-foot [data-nav="0"]')
  await page.click('dialog[open] .fc-list > button:has-text("B-CRM")')
  await page.click('.fc[data-mode=inspect] [data-main]')
  const target = page.locator('dialog[open] a.fc-main[href="/b-crm/"]')
  await target.focus()
  await page.waitForTimeout(300)
  assert(!requests.some(r=>r.includes('/assets/Game-')))
  let unblock
  const pause = new Promise(resolve=>unblock=resolve)
  await page.route(/\/assets\/Game-.*\.js$/,async r=>{await pause;await r.fallback()})
  await target.click()
  await page.waitForSelector('.bw-portal[data-phase=slow][data-static=true]')
  await page.goBack()
  await scene('final')
  unblock()
  await page.waitForSelector('.fc[data-mode=hero]')
  assert.equal(await page.locator('dialog[open]').count(),0)
  await page.waitForTimeout(550)
  await scene('final')
  assert.equal(new URL(page.url()).pathname,'/final/')
  await page.goBack()
  await scene('card')
  await page.waitForSelector('[data-step="1"]')
  assert.deepEqual(await page.evaluate(()=>['bw:done','bw:pl','bw:quality','bw:still'].map(k=>JSON.parse(localStorage[k]))),[[3,4],false,'Performance',true])
  assert(!requests.some(r=>/\.(glb|hdr)$/.test(r)))
  assert.deepEqual(errors,[])
  console.log('Direct Cardevo → mission → Final Core → slow B-CRM → cancel → back, saved settings and progress OK')
} finally { await browser.close() }
