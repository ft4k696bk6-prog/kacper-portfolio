// An optional 3D product and a local note for a service desk. No real records.
import { chromium, webkit } from 'playwright'
import { strict as assert } from 'node:assert'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const wk=process.env.WEBKIT==='1', en=!!process.env.EN
const base='http://127.0.0.1:'+(process.env.PORT||'3111')
const browser=await (wk?webkit:chromium).launch({executablePath:process.env.PW_EXECUTABLE_PATH||undefined,
  args:wk?[]:process.env.NO_GL?['--disable-webgl']:['--enable-unsafe-swiftshader']})
const dir=process.env.SHOTS
if(dir) mkdirSync(dir,{recursive:true})
try{
for(const width of (process.env.WIDTHS||'390,1440').split(',').map(Number)){
 const page=await browser.newPage({viewport:{width,height:width===844?390:width===320?690:width<=500?844:900},isMobile:width<=500,hasTouch:width<900,reducedMotion:'reduce',
   locale:en?'en-GB':'pl-PL',serviceWorkers:'block'})
 const test=s=>page.getByTestId(s).first(), el=s=>page.locator(s).first()
 const tm=ms=>page.waitForTimeout(ms)
 const snap=async k=>{if(dir)await page.screenshot({path:resolve(dir,width+'-'+k+'.png')})}
 const failures=[],models=[]
 page.on('pageerror',e=>failures.push(e.message.slice(0,200)))
 await page.route('**/*',r=>{
   const u=new URL(r.request().url())
   if(u.origin!==base||r.request().method()!=='GET'||u.pathname.startsWith('/api/')){failures.push('unexpected request');return r.abort()}
   if(u.pathname.endsWith('.glb'))models.push(u.pathname)
   return r.continue()
 })
 page.setDefaultTimeout(10800)
 try{
   const path=(en?'/en':'')+(process.env.APP?'/b-ai/':'/case-studies/b-ai')
   await page.goto(base+path+'?proces=cases#przestrzen',{waitUntil:'domcontentloaded'})
   await test('sample-team').waitFor()
   const focus=async id=>{if(await test('focus-'+id).isVisible()){await test('focus-'+id).click();await tm(230)}}
   await focus('client')
   assert.equal(await test('service-open').count(),1,'One control on the product, with or without WebGL')
   assert.deepEqual(models,[],'Product data before intent')
   const client=()=>test('sample-pass').getAttribute('data-stage')
   const team=()=>test('sample-team').getAttribute('data-stage')
   const before=[await client(),await team()]
   await test('service-open').focus();await page.keyboard.press('Enter')
   const view=test('product-view')
   await el('dialog[open] [data-visual="model"],dialog[open] [data-visual="images"]').waitFor({timeout:26000})
   const mode=await view.getAttribute('data-visual')
   if(process.env.GL)assert.equal(mode,'model')
   if(process.env.NO_GL)assert.equal(mode,'images')
   if(mode==='model')assert.deepEqual(models,['/bai/studio/espresso.glb'])
   assert.equal(await test('service-save').isDisabled(),true)
   const pos=()=>view.getAttribute('data-angle')
   const start=await pos()
   await test('rotate-right').click()
   await page.waitForFunction(a=>document.querySelector('[data-testid=product-view]').dataset.angle!==a,start)
   await test('reset-model').click()
   await tm(215)
   assert.equal(await pos(),start)
   await snap('initial')
   const product=el('.srv-product')
   await product.scrollIntoViewIfNeeded()
   const box=await product.boundingBox()
   const x=box.x+box.width*.84,y=box.y+box.height*.52
   if(!wk&&width<500){
     const cdp=await page.context().newCDPSession(page)
     const touch=(type,at)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:at==null?[]:[{x:at,y,id:1}]})
     await touch('touchStart',x)
     await touch('touchMove',x-box.width*.24)
     await touch('touchMove',x-box.width*.39)
     await touch('touchEnd',null)
     await cdp.detach()
   }else{
     await page.mouse.move(x,y);await page.mouse.down()
     await page.mouse.move(x-box.width*.4,y,{steps:4})
     await page.mouse.up()
   }
   await page.waitForFunction(a=>document.querySelector('[data-testid=product-view]').dataset.angle!==a,start)
   await tm(250);await snap('turned')
   await test('reset-model').click()
   await tm(180)
   for(const name of ['display','outlet','steam','tray']){
     const point=test('spot-'+name)
     if(width<900)await point.tap()
     else await point.click()
     assert.equal(await test('part-'+name).getAttribute('aria-pressed'),'true')
   }
   const fits=async()=>{
     assert.ok(await el('dialog[open]').evaluate(o=>o.scrollWidth<=o.clientWidth+1&&o.getBoundingClientRect().right<=innerWidth+1))
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   }
   await fits()
   for(const part of ['display','steam','tray','outlet']){
     await test('part-'+part).click()
     assert.equal(await test('service-save').isDisabled(),true)
     await test('symptom-0').click()
     assert.equal(await test('service-save').isEnabled(),true)
     assert.match(await test('service-question').innerText(),/\?/)
   }
   await test('symptom-1').click()
   const issue=(await test('symptom-1').innerText()).trim()
   const question=await test('service-question').innerText()
   await fits()
   await tm(150);await snap('selection')
   await test('service-save').click()
   await test('service-confirmed').waitFor()
   assert.ok((await test('service-confirmed').innerText()).includes(issue))
   await snap('saved')
   assert.ok((await test('day-observation').textContent()).includes(issue))
   assert.ok(await page.evaluate(()=>!Object.values(sessionStorage).some(v=>v.includes('"part":"outlet"'))))
   await page.keyboard.press('Escape')
   assert.equal(await page.locator('dialog[open]').count(),0)
   await focus('team')
   const other=el('.fc-orders [data-urgent=false]')
   await other.click()
   assert.equal(await test('service-note').count(),0)
   await page.keyboard.press('Escape')
   await el('.fc-orders [data-urgent=true]').click()
   const note=test('service-note')
   assert.ok((await note.innerText()).includes(issue))
   assert.ok((await note.innerText()).includes(question))
   await snap('handoff')
   await test('service-edit').click()
   await test('part-tray').click()
   await test('symptom-0').click()
   await page.keyboard.press('Escape')
   if(!await note.isVisible())await el('.fc-orders [data-urgent=true]').click()
   assert.ok((await note.innerText()).includes(issue),'Unconfirmed edit must stay local')
   await test('service-edit').click()
   await test('service-remove').click()
   assert.equal(await test('day-observation').count(),0)
   await page.keyboard.press('Escape')
   if(!await el('dialog[open]').isVisible())await el('.fc-orders [data-urgent=true]').click()
   assert.equal(await test('service-note').count(),0)
   assert.deepEqual([await client(),await team()],before)
   await page.keyboard.press('Escape')
   await page.goto(base+(en?'/en/business-software/complaint-management-software':'/programy-dla-firm/system-do-obslugi-reklamacji'))
   assert.equal(await test('service-example').count(),1,'The claims guide opens the service example')
   await test('service-example').click()
   await view.waitFor()
   await page.keyboard.press('Escape')
   await el('header .ba-brand').click()
   await el('.ba-composer textarea').fill(en?'Show the 3D coffee machine':'Pokaż ekspres 3D')
   await el('.ba-composer [type=submit]').click()
   await view.waitFor()
   await page.keyboard.press('Escape')
   await tm(500)
   assert.ok(await test('sample-pass').evaluate(e=>{
     const r=e.getBoundingClientRect()
     return r.top<innerHeight&&r.bottom>0&&r.left<innerWidth&&r.right>0
   }),'Workspace stays in view after an invitation from chat')
   assert.deepEqual(failures,[])
   assert.ok(await page.evaluate(()=>!Object.entries(localStorage).some(([,v])=>v.includes('RMA-024'))))
   console.log(width, en?'EN':'PL', mode,'all parts, rotation, confirmation, team, isolation, edit, remove OK')
 }finally{await page.close()}
}
}finally{await browser.close()}
