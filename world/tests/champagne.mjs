import { chromium, webkit, devices } from 'playwright'
import { strict as assert } from 'node:assert'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const mobile = !!process.env.MOBILE
const browser = mobile ? await webkit.launch() : await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args:['--disable-webgl'],
})
const page = await browser.newPage({
  ...(mobile ? devices['iPhone 14'] : {viewport:{width:1440, height:900}}),
  deviceScaleFactor:1, reducedMotion:'reduce',
})
const origin = 'https://preview.test'
const errors = [], assets = new Set()
page.setDefaultTimeout(16000)
page.on('pageerror', e => errors.push(e.message))
await page.addInitScript(() => {
  sessionStorage.setItem('homecrew:visited','1')
  localStorage.setItem('site-cookie-consent','rejected')
})
await page.route('**/*', req => {
  const url = new URL(req.request().url())
  if (url.origin !== origin) return req.abort()
  const file = join('dist', url.pathname, url.pathname.endsWith('/') ? 'index.html' : '')
  const layer = url.pathname.match(/^\/assets\/(folds|arc|reflection)-.*\.webp$/)
  if (layer) assets.add(layer[1])
  if (!existsSync(file)) { errors.push(file); return req.abort() }
  return req.fulfill({ path: file })
})
const state = () => page.evaluate(() => {
  const q = sel => document.querySelector(sel)
  const { top, left, width, height } = q('.portrait').getBoundingClientRect()
  const field=q('canvas.current')
  const box=field.getBoundingClientRect()
  // Sample both the headline and portrait halves. Ignore the CSS glow so a
  // static gradient or a transparent canvas cannot pass as a live scene.
  const thumb=document.createElement('canvas')
  thumb.width=96
  thumb.height=64
  const ctx=thumb.getContext('2d')
  ctx.drawImage(field,0,0,96,64)
  const pixels=ctx.getImageData(0,0,96,64).data
  let tint=0, motion=0
  const halves=[0,0]
  for(let i=0;i<pixels.length;i+=4){
    const alpha=pixels[i+3]
    tint+=(pixels[i]-pixels[i+2])*alpha
    motion=(motion*31+alpha)>>>0
    halves[Number((i/4)%96>=48)]+=alpha
  }
  return {
    portrait: [Math.round(top + scrollY), left, width, height],
    motion, halves, color: tint>0?'gold':'blue', coverage: [box.width>=innerWidth,box.height>=innerHeight,box.top],
    sameField: window.field===field,
    overflow: document.documentElement.scrollWidth - innerWidth,
    mode: q('.view-theme').dataset.mode,
    same: window.headshot === q('.portrait img'),
  }
})
try {
  await page.goto(origin+'/engineering/')
  await page.waitForFunction(()=>document.querySelector('.client-loop-track')?.style.transform)
  await page.evaluate(async () => {
    await document.fonts.ready
    window.headshot = document.querySelector('.portrait img')
    window.field=document.querySelector('canvas.current')
  })
  assert.equal(assets.size, 0)
  assert.equal((await state()).color,'blue')
  const switchTo = async i => {
    await page.locator('.perspectives > a').nth(i).click()
    const mode = i ? 'engineering' : 'business'
    await page.waitForSelector('.view-theme[data-mode="' + mode + '"]:not([data-tuning])')
    // A delayed WebKit frame may run after the timer that removed the
    // lettering. Read pixels after a paint of the committed mode.
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() =>
      requestAnimationFrame(() => resolve()))))
  }
  await switchTo(0)
  const initial = await state()
  assert.equal(initial.mode, 'business')
  assert(initial.same)
  assert.equal(initial.overflow,0)
  assert.equal(initial.color,'gold')
  assert(initial.sameField && initial.halves.every(n=>n>0))
  assert.deepEqual(initial.coverage,[true,true,0])
  const interact = async () => {
    if (mobile) await page.evaluate(()=>scrollTo({top:285,behavior:'instant'}))
    else await page.mouse.move(1320,590)
    await page.waitForTimeout(700)
    return state()
  }
  assert.deepEqual(await interact(), initial)
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
  await page.mouse.move(1,1)
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.waitForTimeout(440)
  const moving = await interact()
  assert.equal(moving.overflow,0)
  assert.deepEqual(moving.portrait,initial.portrait)
  assert.notDeepEqual(moving.motion,initial.motion)
  assert.equal(assets.size,0)
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
  await switchTo(1)
  assert.equal((await state()).mode,'engineering')
  assert.equal((await state()).color,'blue')
  await switchTo(0)
  const back=await state()
  assert.equal(back.mode,'business')
  assert(back.same && back.sameField)
  assert.equal(back.color,'gold')
  assert.equal(await page.locator('canvas.current').count(),1)
  await page.evaluate(()=>{
    window.lowerDecode=false
    document.querySelector('#services').scrollIntoView({behavior:'instant'})
    new MutationObserver(list=>{
      if(list.some(m=>m.target.matches('.eng-root h2,.eng-root h3')))window.lowerDecode=true
    }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['data-decoding']})
  })
  await switchTo(1)
  await page.waitForSelector('.view-theme[data-mode=engineering]')
  await page.waitForFunction(()=>window.lowerDecode)
  await page.waitForFunction(()=>!document.querySelector('[data-switching],[data-tuning],[data-decoding],.decode-layer'))
  assert.deepEqual((await state()).coverage,[true,true,0])
  assert.deepEqual(errors,[])
  console.log('PASS',mobile ? 'WebKit' : 'Chromium', initial.motion, moving.motion)
} finally { await browser.close() }
