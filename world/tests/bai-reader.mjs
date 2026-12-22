// Read-only keyboard, static HTML and legacy deep-link checks against preview-bai.
import { chromium, webkit } from 'playwright'
import { mkdirSync,writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { strict as assert } from 'node:assert'

const base='http://127.0.0.1:'+(process.env.PORT||'3111')
const engine=process.env.WEBKIT==='1'?'webkit':'chromium'
const browser=await (engine==='webkit'?webkit:chromium).launch({executablePath:process.env.PW_EXECUTABLE_PATH||undefined})
const dir=process.env.SHOTS
if(dir) mkdirSync(dir,{recursive:true})
const data=[]
try{
for(const en of [false,true])for(const width of (process.env.WIDTHS||'390,1440').split(',').map(Number))for(const js of [false,true]){
 const tag=[engine,en?'en':'pl',width,js?'keyboard':'nojs'].join('-')
 const page=await browser.newPage({viewport:{width,height:width<500?844:900},isMobile:width<500,hasTouch:width<500,javaScriptEnabled:js,
   reducedMotion:'reduce',locale:en?'en-GB':'pl-PL',serviceWorkers:'block'})
 const events=[],errors=[],net=[]
 const row={tag,events,errors,net};data.push(row)
 const log=(msg)=>events.push(msg)
 page.setDefaultTimeout(7500)
 const path=base+(en?'/en':'')+'/case-studies/b-ai'
 const el=s=>page.locator(s).first(),test=k=>page.getByTestId(k)
 const wait=ms=>page.waitForTimeout(ms)
 const key=async k=>{await page.keyboard.press(k);await wait(105)}
 const move=async el=>{
   await el.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}))
   await el.focus()
   await wait(60)
   assert.ok(await el.evaluate(n=>document.activeElement===n),'focus '+String(el))
 }
 const snap=async k=>{if(dir)await page.screenshot({path:resolve(dir,tag+'-'+k+'.png')})}
 page.on('pageerror',e=>errors.push(e.message.slice(0,200)))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,180))})
 await page.route('**/*',r=>{
   const u=new URL(r.request().url())
   if(u.origin!==base||r.request().method()!=='GET'||u.pathname.startsWith('/api/')){net.push('blocked '+r.request().method()+' '+u.hostname+u.pathname);return r.abort()}
   return r.continue()
 })
 try{
   const res=await page.goto(path,{waitUntil:'domcontentloaded'})
   assert.equal(res.status(),200)
   await page.evaluate(()=>document.fonts.ready)
   if(js)await page.locator('.day-page[data-hydrated="true"]').waitFor({state:'attached'})
   await wait(180)
   assert.match(await el('meta[name=robots]').getAttribute('content'),/noindex/)
   assert.equal(await page.locator('h1').count(),1)
   if(!js){
     await el('.day-reader summary').click()
     await wait(100)
     assert.equal(await el('.day-reader').evaluate(n=>n.open),true)
     const text=await el('.day-reader').innerText()
     for(const word of ['RMA-024','15:30','Instagram','P-319','K-01','240','300','948','46 × 35 × 26','A4G','KSeF','E7-B','App Clip','Wallet'])assert.ok(text.includes(word),word)
     assert.ok(text.length>4750)
     row.chars=text.length
     row.hiddenControls=await el('.day-stage').isHidden()
     assert.ok(row.hiddenControls,'hide disconnected controls without JS')
     assert.ok(await el('.day-reader h2').isVisible())
     await el('.day-reader h2').evaluate(n=>n.scrollIntoView({block:'center'}))
     await snap('reader')
     await el('#faq summary').click()
     assert.ok(await el('#faq details p').isVisible())
     assert.ok(await el('.bcs-films a').count()>0)
     log('static text, complete timeline, parcel maths, three scopes, FAQ, recordings')
   }else{
     const checkTabs=async()=>{
       const refs=await page.evaluate(()=>[...document.querySelectorAll('.day [role=tab],.day [role=tabpanel]')].filter(n=>{
         const id=n.getAttribute(n.getAttribute('role')==='tab'?'aria-controls':'aria-labelledby')
         return !id||!document.getElementById(id)
       }).map(n=>n.id))
       assert.deepEqual(refs,[])
     }
     const reveal=async k=>{
       const summary=el('.ba-module:has(#'+k+') > summary')
       await move(summary);await key('Enter')
       assert.ok(await el('#'+k).isVisible(),k+' opens by keyboard')
     }
     await checkTabs()
     await reveal('karta')
     await move(test('next-stage'))
     await key('Enter')
     assert.match(await test('wallet-label').textContent(),/serwisu|service/)
     await key('Tab')
     assert.ok(await page.evaluate(()=>document.activeElement.matches(':focus-visible')))
     await move(el('#day-order-label-action'))
     await key('ArrowLeft');await key('Enter')
     assert.equal(await el('[data-testid=priority] li').getAttribute('data-case'),'RMA-041')
     await key('ArrowRight');await key('Enter')
     assert.equal(await el('[data-testid=priority] li').getAttribute('data-case'),'RMA-024')
     log('manual keyboard step, focus visible, tabs, arrow keys and priority')
     const link=el('.day-pass-link')
     await move(link);await key('Enter')
     await el('.day-sheet').waitFor({state:'visible'})
     await key('Tab')
     assert.ok(await el('.day-sheet').evaluate(n=>n.contains(document.activeElement)))
     await key('Escape')
     await el('.day-sheet').waitFor({state:'hidden'})
     await wait(155)
     assert.ok(await link.evaluate(n=>document.activeElement===n),'restore focus after Escape')
     await reveal('dzialy')
     if(await test('tab-owner').isVisible()){
       await move(test('tab-owner'));await key('ArrowRight');await key('Enter')
     }else{
       await move(el('.day-mobile-role button'));await key('Enter')
       await move(test('switch-support'));await key('Enter')
     }
     assert.equal(await test('tab-support').getAttribute('aria-selected'),'true')
     await checkTabs()
     log('dialog focus containment and return, responsive role change')
     await reveal('wdrozenie')
     await move(test('plan-claims'));await key('ArrowDown')
     assert.equal(await test('plan-output').getAttribute('data-plan'),'parcels')
     await key('ArrowDown')
     assert.equal(await test('plan-output').getAttribute('data-plan'),'invoices')
     await snap('focus')
     await move(el('.bcs-actions [href="#demo"]'));await key('Enter')
     await wait(380)
     for(const k of ['demo','publikacje-demo','crm-demo','zastosowania','przestrzen','panel','karta','sprawa','dzialy','paczki','wdrozenie','pilot']){
       if(k!=='demo')await page.goto(path+'#'+k)
       await wait(400)
       assert.equal(await el('#'+k).isVisible(),true,'visible #'+k)
       // Anchors can start at fractional CSS pixels. Scrolling snaps to a
       // device pixel, including -0.453125px at a 320px English viewport.
       const top=await el('#'+k).evaluate(n=>n.getBoundingClientRect().top)
       assert.ok(top>=-.5&&top<(await page.evaluate(()=>innerHeight)),'position #'+k+' at '+top)
     }
     const group=page.getByRole('group',{name:en?'Select sample channel':'Wybierz przykładowy kanał',exact:true})
     for(const source of ['Instagram','Messenger','WhatsApp','Gmail','Facebook']){
       const option=group.getByRole('button',{name:source,exact:true})
       await move(option)
       await key('Space')
       assert.equal(await option.getAttribute('aria-pressed'),'true')
       assert.equal(await group.locator('button[aria-pressed=true]').count(),1)
       assert.equal(await option.evaluate(n=>document.activeElement===n),true)
     }
     log('all five channel names, keyboard, focus and a single selection')
     const sample=test('crm-source')
     await move(sample)
     await sample.selectOption('Instagram')
     await test('crm-review').click()
     assert.match(await el('#crm-demo ol').innerText(),/E7/)
     await test('crm-approve').click()
     assert.match(await el('#crm-demo [role=status]').innerText(),/Instagram/)
     await sample.selectOption('Allegro')
     assert.equal(await el('#crm-demo ol').count(),0)
     await test('crm-review').click()
     await test('crm-approve').click()
     assert.match(await el('#crm-demo [role=status]').innerText(),/Allegro/)
     assert.doesNotMatch(await el('#crm-demo').innerText(),/Cardevo/)
     log('keyboard radio group, existing deep links, source-specific handoff and review reset')
   }
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'width')
   assert.deepEqual(errors,[]);assert.deepEqual(net,[])
   console.log(tag,events.length,'checks',row.hiddenControls??'')
 } catch(e) {
   row.error=String(e).slice(0,300);row.line=e.stack?.split('\n').filter(l=>l.includes('bai-reader.mjs')).slice(-2)
   console.error(tag,row.error,row.line)
   await snap('FAILED').catch(()=>{})
   process.exitCode=1
 } finally {
   if(dir)writeFileSync(resolve(dir,'reader-'+engine+'.json'),JSON.stringify(data,null,2))
   await page.close()
 }
}
}finally{await browser.close()}
