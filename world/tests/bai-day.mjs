// Read-only interaction test for scripts/preview-bai.mjs.
// Run with the Playwright browsers for this project or an explicit browser path.
import { chromium, webkit } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { strict as assert } from 'node:assert'

const base='http://127.0.0.1:'+(process.env.PORT||'3111')
const engine=process.env.WEBKIT==='1'?'webkit':'chromium'
const browser=await (engine==='webkit'?webkit:chromium).launch({executablePath:process.env.PW_EXECUTABLE_PATH||undefined})
const dir=process.env.SHOTS
if(dir) mkdirSync(dir,{recursive:true})
const result=[]
const sizes=process.env.WIDTHS?.split(',').map(Number)||[1440,390]
async function scenario(width,en) {
  const mobile=width<=780
  const pause=process.env.MOTION!=='1'
  const tag=[engine,en?'en':'pl',width,pause?'still':'motion'].join('-')
  const browserErrors=[],net=[],warnings=[],over=[]
  const item={tag,tests:[],browserErrors,warnings,net,over};result.push(item)
  const p=await browser.newPage({viewport:{width,height:width<500?844:900},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,
    locale:en?'en-GB':'pl-PL',reducedMotion:pause?'reduce':'no-preference',serviceWorkers:'block'})
  p.setDefaultTimeout(5800)
  p.on('pageerror',e=>browserErrors.push(e.message.slice(0,218)))
  p.on('console',m=>{if(m.type()==='error')browserErrors.push(m.text().slice(0,218));if(m.type()==='warning')warnings.push(m.text().slice(0,150))})
  p.on('response',r=>{if(r.status()>=400) net.push(r.status()+' '+new URL(r.url()).pathname)})
  await p.route('**/*',r=>{
    const u=new URL(r.request().url())
    if(u.origin!==base||r.request().method()!=='GET'||u.pathname.startsWith('/api/')){net.push('blocked '+r.request().method()+' '+u.hostname+u.pathname);return r.abort()}
    return r.continue()
  })
  const id=k=>p.getByTestId(k),el=s=>p.locator(s).first(),btn=(text,scope=p)=>scope.getByRole('button',{name:text,exact:true}).first()
  const t=(a,b)=>en?b:a
  const delay=ms=>p.waitForTimeout(ms)
  const go=async(s,block='center')=>{
    const n=typeof s==='string'?el(s):s
    await n.evaluate((e,b)=>e.scrollIntoView({block:b,behavior:'instant'}),block)
    await delay(165)
  }
  const snap=async(key,selector,block)=>{
    if(selector)await go(selector,block)
    if(!pause)await delay(400)
    if(dir)await p.screenshot({path:resolve(dir,tag+'-'+key+'.png')})
    const dif=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    if(dif>1)over.push([key,dif])
  }
  const done=key=>{item.tests.push(key);console.log(tag,key)}
  const press=async n=>{if(mobile)await n.tap();else await n.click();await delay(pause?100:270)}
  const role=async name=>{
    if(mobile){
      const trigger=el('.day-mobile-role button')
      await go(trigger);await press(trigger);await press(id('switch-'+name));await el('.day-sheet').waitFor({state:'hidden'})
    }else{
      await go(id('tab-'+name));await press(id('tab-'+name))
    }
    assert.equal(await id('tab-'+name).getAttribute('aria-selected'),'true')
  }
  try{
    const path=(en?'/en':'')+'/case-studies/b-ai'
    const res=await p.goto(base+path,{waitUntil:'domcontentloaded',timeout:24000})
    assert.equal(res.status(),200)
    assert.match(res.headers()['x-robots-tag'],/noindex/)
    await p.evaluate(()=>document.fonts.ready)
    await p.locator('.day-page[data-hydrated="true"]').waitFor({state:'attached'})
    await delay(120)
    assert.equal(await p.locator('h1').count(),1)
    assert.equal(await el('.day-page').getAttribute('data-still'),String(pause))
    await snap('top')
    const reveal=async k=>{
      const summary=el('.ba-module:has(#'+k+') > summary')
      await go(summary)
      if(!await el('#'+k).isVisible())await press(summary)
      assert.ok(await el('#'+k).isVisible(),k+' opened')
    }
    await reveal('karta')
    if(!pause){
      await press(el('.day-motion'));assert.equal(await el('.day-page').getAttribute('data-still'),'true')
      await press(el('.day-motion'));assert.equal(await el('.day-page').getAttribute('data-still'),'false')
    }
    await go('.day-stage')
    for(let n=0;n<5;n++){
      if(n)await press(id('next-stage'))
      const a=await id('wallet-label').textContent()
      assert.equal(a,await el('.day-console-status').textContent())
      if(n===3){assert.match(a,/15:30/);await snap('ready','.day-stage')}
      assert.ok(await el('.day-pass').evaluate(e=>e.scrollHeight-e.clientHeight<2))
      assert.ok(await el('.day-pass-link').evaluate(e=>e.getBoundingClientRect().bottom<=e.closest('.day-glass').getBoundingClientRect().bottom+1))
    }
    await press(btn('Google Wallet'))
    assert.equal(await el('.day-wallet').getAttribute('data-kind'),'google')
    await press(id('next-stage'))
    done('status x5, view sync, wallet platform and reset')
    await go('#sprawa','start')
    const first=()=>id('priority').locator('li').first().getAttribute('data-case')
    assert.equal(await first(),'RMA-024')
    await press(p.getByRole('tab',{name:/Przed ·|Before ·/}).first())
    assert.equal(await first(),'RMA-041')
    await press(p.getByRole('tab',{name:/Po ·|After ·/}).first())
    assert.equal(await first(),'RMA-024')
    await snap('queue','.day-queue')
    done('quiet deadline outranks five-minute follow-up')
    const stages=id('journey').locator('[data-slot=collapsible-trigger]')
    await go(stages.first());await press(stages.nth(0))
    for(let i=0;i<5;i++){await press(id('receive'));if(i===2)await snap('intake','.day-receiving')}
    assert.ok(await el('.day-report').isVisible())
    await press(stages.nth(0))
    await press(stages.nth(1));await press(id('review-draft'));await press(stages.nth(1))
    await press(id('phase-3'));await press(stages.nth(2));await press(id('delay'))
    assert.match(await id('source-label').textContent(),/15:30/)
    assert.match(await id('cache-label').textContent(),/9/)
    assert.equal(await id('cache-label').textContent(),await id('wallet-label').textContent())
    await snap('lag',id('sync-demo'))
    await press(id('delay'))
    assert.equal(await id('cache-label').textContent(),await id('source-label').textContent())
    done('manual intake, staff review, stale forecast, resync')
    const verify=el('.day-challenge button')
    await go(verify);await press(verify)
    const sheet=el('.day-sheet')
    await sheet.waitFor()
    const privateText=/RMA-024|15:30|Received|Przyjęto|[Gg]otowa|Ready for collection|1 ?299/
    assert.doesNotMatch(await sheet.innerText(),privateText)
    await snap('blocked')
    await press(id('verify-person'));assert.doesNotMatch(await sheet.innerText(),privateText)
    await press(id('verify-right'));assert.doesNotMatch(await sheet.innerText(),privateText)
    await press(id('verify-link'));assert.match(await sheet.innerText(),/RMA-024/)
    await p.keyboard.press('Escape');await sheet.waitFor({state:'hidden'})
    if(!mobile)assert.ok(await verify.evaluate(e=>document.activeElement===e))
    done('no record at unmatched, pending staff or blocked DM stages')
    await reveal('dzialy')
    await snap('owner','#dzialy','start')
    await go('.day-plot')
    await el('.day-evil .recharts-wrapper').waitFor()
    await delay(770)
    await snap('margin','.day-charts')
    await press(id('campaign-sales'))
    assert.match(await el('.day-values').textContent(),/42/)
    await press(id('campaign-net'));assert.match(await el('.day-values').textContent(),/900/)
    await delay(1100)
    if(!mobile){
      const bar=el('.day-evil .recharts-bar-rectangle path:visible')
      if(await bar.count()){
        const rect=await bar.boundingBox()
        await p.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2)
        await delay(315);await snap('chart-tip')
      }
    }
    done('sales and contribution charts')
    await snap('composer','.day-editor')
    const keys=()=>id('current-tiles').locator('li').evaluateAll(ns=>ns.map(n=>n.getAttribute('data-key')))
    const old=await keys()
    assert.equal(old.length,8)
    await press(id('try-view'));assert.deepEqual(old,await keys())
    assert.equal(await id('proposed-tiles').locator('li').count(),2)
    await snap('preview',id('proposed-tiles'))
    await press(id('apply-view'));assert.deepEqual(await keys(),['claims','fees'])
    await snap('apply',id('current-tiles'))
    await press(id('undo-view'));assert.deepEqual(old,await keys())
    await press(el('.day-changes .day-outline'));await id('view-log').waitFor();assert.equal(await id('view-log').locator('li').count(),3)
    await p.keyboard.press('Escape');await sheet.waitFor({state:'hidden'})
    await id('prompt').fill(t('Pokaż CV i faktury','Show CV and invoices'));await press(id('try-view'))
    assert.equal(await id('apply-view').count(),0)
    assert.deepEqual(old,await keys())
    done('private preview, apply, undo, log and deny cross-role query')
    if(!mobile){
      await id('tab-owner').focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter')
      assert.equal(await id('tab-support').getAttribute('aria-selected'),'true')
    }else await role('support')
    await go(id('mail-HR-03'));await press(id('mail-HR-03'))
    assert.equal(await id('original').locator('blockquote').count(),0)
    await snap('mail-protected',id('original'))
    await press(id('mail-Q-15'));await press(id('route'))
    assert.equal(await id('route').getAttribute('aria-pressed'),'true')
    await role('hr');assert.equal(await id('original').locator('blockquote').count(),1)
    assert.deepEqual(await keys(),['restricted'])
    await role('support')
    await press(id('mail-Q-15'));assert.equal(await id('route').getAttribute('aria-pressed'),'true')
    done('role inbox, protected application, retained routing history')
    await role('finance')
    const invoice=async expected=>assert.equal((await id('invoice-gap').innerText()).replace(/[^\d]/g,''),expected)
    await invoice('340')
    await press(p.getByRole('tab',{name:t('Błąd sumy','Wrong total'),exact:true}));await invoice('440')
    await snap('invoice','.day-bill')
    await press(p.getByRole('tab',{name:t('Brak wagi','No weight'),exact:true}));await invoice('')
    await press(p.getByRole('tab',{name:t('Po korekcie','Corrected'),exact:true}));await invoice('000')
    await press(id('review-invoice'));done('invoice variance, arithmetic error, missing mass, correction')
    await role('operations')
    assert.match(await el('.day-room:not([hidden])').innerText(),/15:30/)
    await snap('warehouse','.day-work')
    await role('sales');await press(btn('E7'))
    await snap('product','.day-product')
    await press(el('.day-product-sheet button'))
    assert.match(await el('.day-product .day-copy').innerText(),/nieaktualny|stale/)
    await role('buying');await press(btn(t('24 sztuk','24 units')))
    assert.match(await el('.day-room:not([hidden]) .day-insight').innerText(),/A ·/)
    await role('marketing');await snap('marketing','.day-charts')
    done('shared case, unknown stock, supplier capacity and campaign')
    await go(el('#paczki'))
    await shipping()
    assert.deepEqual(over,[]);assert.deepEqual(net,[]);assert.deepEqual(browserErrors,[])
    done('no horizontal overflow, unexpected network calls or runtime errors')
  }catch(e){
    item.error=String(e).slice(0,535);item.line=e.stack?.split('\n').filter(l=>l.includes('bai-day.mjs')).slice(-3)
    console.error(item.error,item.line,browserErrors.slice(0,3),net.slice(0,3))
    if(dir)await snap('FAILED').catch(()=>{})
    process.exitCode=1
  }finally{await p.close();if(dir)writeFileSync(resolve(dir,'result-'+tag+'.json'),JSON.stringify(item,null,2))}
  async function shipping(){
    assert.equal(await p.locator('#paczki input').count(),0)
    assert.match(await id('parcel-delta').innerText(),/948/)
    await snap('packing','#paczki','start')
    for(const n of [1,2,0]){
      const key=id('parcel-view-'+n)
      await go(key);await press(key)
      assert.equal(await key.getAttribute('aria-pressed'),'true')
      assert.ok((await el('.sh-dimension strong').innerText()).startsWith(['46','54','42'][n]))
    }
    for(const panel of ['prices','reasons','fit']){
      const box=id('parcel-'+panel)
      const action=box.locator('summary')
      await go(action);await press(action)
      assert.ok(await box.evaluate(n=>n.open))
      if(panel==='prices'){
        assert.equal(await box.locator('tbody tr').count(),6)
        const values=await box.locator('tbody tr:last-child td').allTextContents()
        assert.deepEqual(values.map(v=>v.replace(/\D/g,'')),['2340','1945'])
      }
      if(panel==='fit')assert.equal(await box.locator('li').count(),3)
      await snap('shipping-'+panel,box,'start')
    }
    done('automatic recommendation, load and padding, six cost lines, three box options')
    const link=el('#paczki a[href="#wdrozenie"]')
    await go(link);await press(link)
    const main=id('plan-output')
    await go(main)
    assert.equal(await main.getAttribute('data-plan'),'parcels')
    assert.equal(await main.locator('ol li').count(),5)
    await go(id('plan-invoices'));await press(id('plan-invoices'))
    assert.equal(await main.getAttribute('data-plan'),'invoices')
    await snap('implementation','#wdrozenie .day-plan','start')
    await go(id('plan-claims'));await press(id('plan-claims'))
    assert.equal(await main.getAttribute('data-plan'),'claims')
    for(const [sample,safe] of [['parcels',0],['invoices',1],['claims',1]]){
      const choice=id('plan-'+sample)
      await go(choice);await press(choice)
      const open=el('.day-plan-left .day-outline')
      await go(open);await press(open)
      await press(id('load-sample'))
      if(sample==='claims'){
        await press(el('.day-trial [data-slot=collapsible-trigger]'))
        assert.equal(await p.locator('.day-trial tbody tr').count(),12)
        await press(el('.day-trial [data-slot=collapsible-trigger]'))
      }
      await press(id('trial-rule-'+(1-safe)))
      assert.equal(await id('trial-status').getAttribute('data-status'),'stopped')
      await press(id('trial-rule-'+safe))
      assert.equal(await id('trial-status').getAttribute('data-status'),'review')
      assert.equal(await id('trial-status').locator('dd').count(),2)
      await snap('trial-'+sample,id('trial-status'))
      assert.ok(await el('.day-sheet-top .day-icon').evaluate(n=>{
        const r=n.getBoundingClientRect(), parent=n.closest('.day-sheet').getBoundingClientRect()
        return r.top>=parent.top-1 && r.bottom<parent.bottom
      }),'dialog close remains reachable')
      await press(id('trial-reset'))
      await p.keyboard.press('Escape');await el('.day-sheet').waitFor({state:'hidden'})
    }
    done('three 12-record samples, hold unsafe rule, allow review, reset')
    await go(main.getByRole('button'));await press(main.getByRole('button'))
    await snap('takeaway')
    assert.equal(await el('.day-takeaway a').getAttribute('href'),(en?'/en':'')+'/b-ai/#contact')
    const exported=p.waitForEvent('download',{timeout:6500})
    await press(id('download-plan'))
    const file=await exported
    assert.match(file.suggestedFilename(),/claims\.txt$/)
    const data=await file.createReadStream()
    let content='';data.setEncoding('utf8')
    for await(const part of data)content+=part
    assert.match(content,/Plan wdrożenia|Implementation plan/)
    assert.doesNotMatch(content,/pilot|10–20/i)
    assert.match(content,/żadne|Nie wysłano|No data/)
    assert.ok(!content.includes('RMA-024'))
    await p.keyboard.press('Escape');await el('.day-takeaway').waitFor({state:'hidden'})
    done('all three private deployment plans, local TXT contents, no message, Escape')
  }

}
try{
for(const width of sizes)for(const en of process.env.LANGUAGE==='pl'?[false]:process.env.LANGUAGE==='en'?[true]:[false,true]) await scenario(width,en)
}finally{await browser.close()}
