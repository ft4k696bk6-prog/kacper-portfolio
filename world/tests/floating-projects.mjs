import { chromium, webkit, devices } from 'playwright'
import { strict as assert } from 'node:assert'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const mobile = !!process.env.MOBILE
const browser = mobile ? await webkit.launch({executablePath:process.env.WK_PATH}) : await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args:['--disable-webgl'],
})
const page = await browser.newPage({
  ...(mobile ? devices['iPhone 14'] : {viewport:{width:1440, height:900}}),
  deviceScaleFactor:1, reducedMotion: process.env.STILL ? 'reduce' : 'no-preference',
})
const origin = 'https://preview.test'
const errors = []
page.setDefaultTimeout(7500)
page.on('pageerror', e => errors.push(e.message))
await page.addInitScript(() => {
  sessionStorage.setItem('homecrew:visited','1')
  localStorage.setItem('site-cookie-consent','rejected')
})
await page.route('**/*', req => {
  const url = new URL(req.request().url())
  if (url.origin !== origin) return req.abort()
  let file = join('dist', url.pathname)
  if (existsSync(join(file,'index.html'))) file = join(file,'index.html')
  if (!existsSync(file)) { errors.push(file); return req.abort() }
  return req.fulfill({ path: file })
})

const tile = page.locator('[data-portfolio-tile="starcars"]')
const reset = page.locator('.tile-reset')
const hit = async element => mobile ? element.tap() : element.click()
const pause = delay => page.waitForTimeout(delay ?? 340)
const offset = () => tile.evaluate(n=>[n.style.getPropertyValue('--tile-x'),n.style.getPropertyValue('--tile-y')])
const point = async element => {
  const box = await element.boundingBox()
  return {x: box.x + box.width/2, y: box.y + box.height/2}
}
// Playwright WebKit can tap but not hold. Send the full TouchEvent sequence
// for drag, then test taps and ordinary mouse drags through the native API.
const touch = (type, x, y) => tile.evaluate((n, {type,x,y}) => {
  const p = { identifier:7, target:n, clientX:x, clientY:y }
  const evt = new Event(type,{bubbles:true,cancelable:true})
  const touches = type === 'touchend' ? [] : [p]
  Object.assign(evt,{touches,targetTouches:touches,changedTouches:[p]})
  return n.dispatchEvent(evt)
}, {type,x,y})

try {
  await page.goto(origin+'/')
  await page.waitForFunction(()=>document.querySelector('.client-loop-track')?.style.transform)
  await page.evaluate(async () => { await document.fonts.ready })
  assert.equal(await page.locator('.heroScene [data-portfolio-tile]').count(),5)
  const bai = page.locator('[data-portfolio-tile=bai]')
  assert.equal(await bai.getAttribute('href'), '/b-ai/')
  assert.equal(await page.locator('.project-book[data-active=true] h3').innerText(),'B-AI')
  assert.equal(await page.locator('.project-book').first().getAttribute('data-active'),'true')
  await bai.waitFor({state:'visible'})
  if (!process.env.STILL) await page.waitForSelector('[data-portfolio-tile=bai][data-shape]')
  assert.equal(await reset.isVisible(),false)
  const {x,y} = await point(tile)
  if (mobile) {
    await touch('touchstart',x,y)
    assert.equal(await touch('touchmove',x,y+25),true,'vertical scroll before pickup')
    await pause(390)
    assert.equal(await tile.getAttribute('data-lifted'),null)
    await touch('touchend',x,y+25)
    await touch('touchstart',x,y)
    await pause(400)
    assert.equal(await tile.getAttribute('data-lifted'),'')
    assert.equal(await touch('touchmove',x+72,y+33),false,'active drag consumes touchmove')
    await touch('touchend',x+72,y+33)
  } else {
    await page.mouse.move(x,y)
    await page.mouse.down()
    await page.mouse.move(x+72,y+33,{steps:5})
    assert.equal(await tile.getAttribute('data-lifted'),'')
    await page.mouse.up()
  }
  await pause()
  assert.equal(page.url(),origin+'/','drop must not navigate')
  assert.equal(await tile.getAttribute('data-lifted'),null)
  assert(await reset.isVisible())
  const stored = await offset()
  assert(Math.abs(parseFloat(stored[0])-72)<2 && Math.abs(parseFloat(stored[1])-33)<2)
  await hit(page.locator('.perspectives > a').nth(1))
  await pause()
  assert.equal(page.url(),origin+'/engineering/')
  assert.deepEqual(await offset(),stored)
  await hit(page.locator('.hero .primary'))
  await page.waitForSelector('dialog[data-kind=contact]')
  await page.goBack()
  await page.waitForSelector('dialog[data-kind=contact]',{state:'detached'})
  assert.deepEqual(await offset(),stored)
  await hit(reset)
  await pause()
  assert.equal(await reset.isVisible(),false)
  assert.equal(await tile.getAttribute('data-placed'),null)
  if (!mobile) {
    await tile.focus()
    await page.keyboard.press('ArrowRight')
    assert.equal((await offset())[0],'18px')
    await page.keyboard.press('Home')
    await pause()
    assert.equal(await tile.getAttribute('data-placed'),null)
    const p = await point(tile)
    await page.mouse.move(p.x,p.y)
    await page.mouse.down()
    await page.mouse.move(p.x+65,p.y)
    await page.keyboard.press('Escape')
    await page.mouse.up()
    await pause()
    assert.equal(await tile.getAttribute('data-placed'),null)
  }
  await tile.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}))
  await pause(100)
  const tap = await point(tile)
  if (mobile) await page.touchscreen.tap(tap.x,tap.y)
  else await page.mouse.click(tap.x,tap.y)
  await page.waitForURL(/\/engineering\/starcars\/$/)
  assert.deepEqual(errors,[])
  console.log('PASS',mobile ? 'WebKit' : 'Chromium','project pickup, drop, persistence, reset and navigation')
} catch(error) {
  console.error(page.url(),errors)
  throw error
} finally { await browser.close() }
