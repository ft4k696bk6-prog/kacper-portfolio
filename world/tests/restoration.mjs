import {chromium,webkit,devices} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const mobile=!!process.env.MOBILE, en=!!process.env.EN, base=en?'/en/':'/'
const output=process.env.SHOTS
const root=process.env.DIST || 'dist'
const origin='https://preview.test'
const browser=mobile?await webkit.launch():await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium', args:['--disable-webgl']})
const page=await browser.newPage({...(mobile?{...devices['iPhone 14'],deviceScaleFactor:1,viewport:{width:390,height:844}}:{viewport:{width:1440,height:900}}),reducedMotion:process.env.STILL?'reduce':'no-preference',ignoreHTTPSErrors:true})
const errors=[],requests=[]
page.on('pageerror',e=>{errors.push(e.message); console.log('ERROR',e.message.slice(0,200))})
page.on('console',m=>{ if(m.type()==='error')console.log('console',m.text().slice(0,130)) })
page.setDefaultTimeout(12500)
await page.addInitScript(()=>{if(window===window.top && location.hostname==='preview.test')localStorage.setItem('site-cookie-consent','rejected')})
await page.route('**/*',async r=>{
  const u=new URL(r.request().url())
  if(u.origin!==origin){
    if(process.env.CAL && (u.hostname==='cal.com'||u.hostname.endsWith('.cal.com'))&&r.request().method()==='GET')return r.continue()
    return r.abort()
  }
  let file=join(root,u.pathname)
  if(existsSync(join(file,'index.html')))file=join(file,'index.html')
  requests.push(u.pathname)
  if(!existsSync(file)){console.log('MISSING',file);return r.abort()}
  await r.fulfill({path:file})
})
if(output)await mkdir(output,{recursive:true})
const shot=async label=>{if(output)await page.screenshot({path:join(output,label+'.jpg'),quality:83})}
const click=async selector=>{ const el=page.locator(selector).first(); await (mobile?el.tap():el.click()) }
const wait=async selector=>page.locator(selector).first().waitFor({state:'visible'})
const closed=async()=>{await page.waitForSelector('.portfolio-panel',{state:'detached'}); await page.waitForTimeout(120)}
const point=async()=>page.evaluate(()=>({x:scrollX,y:scrollY,path:location.href,open:!!document.querySelector('.offer-card[open]'),project:document.querySelector('.project-book[data-active=true] h3')?.textContent,left:document.querySelector('.image-books')?.scrollLeft}))
const memo=async()=>{await page.waitForTimeout(240);return point()}
const verify=async(before)=>{
  const after=await point()
  assert.deepEqual(after,before)
  assert(await page.evaluate(()=>document===window.doc && document.querySelector('.portrait img')===window.photo))
  assert(await page.evaluate(()=>window.crew===document.querySelector('script[data-home-crew]')))
}
const open=async selector=>{await click(selector);await wait('dialog[open].portfolio-panel'); await page.waitForTimeout(250)}
const openMenu=async()=>{
  await click('.menu-toggle')
  await wait('.menu-toggle[aria-expanded=true]')
  await wait('.directory-panel:not([inert]) a')
  assert.equal(await page.locator('dialog[open]').count(),0)
}
try{
  await page.goto(origin+base)
  await page.waitForFunction(()=>document.querySelector('.client-loop-track')?.style.transform)
  await page.keyboard.press('Escape')
  await page.evaluate(async()=>{ await document.fonts.ready;window.crew=document.querySelector('script[data-home-crew]');window.doc=document;window.photo=document.querySelector('.portrait img') })
  console.log('ready',await page.title())
  await shot('home')
  let pos=await memo()
  await open('.actions .primary')
  await shot('contact')
  await click('.panel-close')
  await closed();await verify(pos)
  console.log('home contact ok')
  await click('.offer-card-summary')
  await page.locator('.offer-card[open]').evaluate(x=>x.scrollIntoView({block:'center'}))
  pos=await memo()
  await shot('services')
  await open('.offer-card[open] .offer-card-contact')
  await page.goBack()
  await closed();await verify(pos)
  await page.goForward()
  await wait('.portfolio-panel[open]')
  await page.keyboard.press('Escape')
  await closed();await verify(pos)
  console.log('offer, Back, Forward, Escape ok')
  await page.evaluate(()=>scrollTo(0,0))
  await click('.perspectives a:nth-child(2)')
  await wait('#technical-projects')
  await page.waitForTimeout(380)
  await shot('engineering')
  pos=await memo()
  await open('.actions .primary')
  await click('.panel-close')
  await closed();await verify(pos)
  assert.equal(await page.locator('.perspectives [aria-current]').textContent(),'Engineering')
  console.log('engineering contact ok')
  await click('.perspectives a:first-child')
  await wait('#services')
  assert(await page.locator('.offer-card').first().evaluate(x=>x.open))
  await click('.project-book-toggle >> nth=1')
  await page.waitForTimeout(500)
  await page.locator('.project-book[data-active=true] .project-book-links a').first().evaluate(x=>x.scrollIntoView({block:'center'}))
  pos=await memo()
  await click('.project-book[data-active=true] .project-book-links a')
  await wait('.portfolio-detail:not([hidden]) .return-line a')
  await shot('project')
  if(!en && process.env.NATIVE_RETURN)await click('.portfolio-detail:not([hidden]) main a[href="/#projects"]')
  else await click('.portfolio-detail:not([hidden]) .return-line a')
  await wait('.portfolio-home:not([hidden])')
  await page.waitForTimeout(180);await verify(pos)
  console.log('business project return ok')
  await openMenu()
  await shot('menu')
  await click('.directory a[href="'+(en?'/en/pricing':'/cennik')+'"]')
  await wait('.portfolio-detail:not([hidden]) h1')
  await wait('.menu-toggle[aria-expanded=false]')
  await closed()
  await shot('pricing')
  const query='.portfolio-detail:not([hidden]) a[href^="'+(en?'/en/contact':'/kontakt')+'"]'
  await page.locator(query).first().evaluate(x=>x.scrollIntoView({block:'center'}))
  pos=await memo()
  await open(query)
  await click('.panel-close')
  await closed();await verify(pos)
  console.log('pricing contact return ok')
  await openMenu()
  await click('.directory a[href*="#'+(en?'booking':'kalendarz')+'"]')
  await wait('[data-kind=booking]')
  await wait('.menu-toggle[aria-expanded=false]')
  await shot('calendar')
  await click('.bernecki-contact button.cp-secondary')
  assert.match(await page.locator('.cp-calendar').getAttribute('src'),/cal.com\/kacper-bernecki\/schedule-meeting/)
  if(process.env.CAL){
    await page.frameLocator('.cp-calendar').getByText('Schedule Meeting',{exact:true}).first().waitFor({state:'visible', timeout:45000})
    await shot('calembed')
    console.log('Calendar',await page.frames()[1]?.locator('body').innerText({timeout:2000}).then(s=>s.slice(0,160)).catch(()=>'-'))
  }
  await page.goBack()
  await closed();await verify(pos)
  console.log('calendar return ok')
  await page.goBack()
  await wait('.portfolio-home:not([hidden])')
  await page.waitForTimeout(250)
  assert.equal(await page.locator('.bw-recovery').count(),0)
  assert.equal(await page.evaluate(()=>window.doc===document),true)
  assert.deepEqual(errors,[])
  console.log('PASS',mobile?'WebKit':'Chromium',en?'en':'pl',requests.filter(p=>p.startsWith('/api/')))
}catch(err){await shot('failed');console.log('at',page.url(),await point());throw err}
finally{await browser.close()}
