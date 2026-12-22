// Try a consultative chat, navigate, pin a chart and edit it from both inputs.
import {chromium,webkit} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const base='http://127.0.0.1:'+(process.env.PORT||'3111'),dir=process.env.SHOTS
if(dir)mkdirSync(dir,{recursive:true})
const browser=await (process.env.WEBKIT==='1'?webkit:chromium).launch({executablePath:process.env.PW_EXECUTABLE_PATH||undefined})
async function run(width,en){
  const issues=[],network=[],p=await browser.newPage({viewport:{width,height:width<360?690:width<=700?844:900},isMobile:width<=700,
    hasTouch:width<=700,reducedMotion:'reduce',locale:en?'en-GB':'pl-PL'})
  p.setDefaultTimeout(4800)
  const here=(en?'en-':'pl-')+width
  p.on('pageerror',err=>issues.push(err.message.slice(0,200)))
  p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,190))})
  await p.route('**/*',r=>{
    const u=new URL(r.request().url())
    if(u.origin!==base||r.request().method()!=='GET'||u.pathname.startsWith('/api/')){network.push(u.hostname+u.pathname);return r.abort()}
    return r.continue()
  })
  const test=k=>p.getByTestId(k).first(), el=s=>p.locator(s).first()
  const shot=async label=>{await p.waitForTimeout(190);if(dir)await p.screenshot({path:dir+'/'+here+'-'+label+'.png'})}
  const tq=(pl,eng)=>en?eng:pl
  const send=async q=>{
    await el('.ba-composer textarea').fill(q)
    const n=await p.locator('.ba-answer').count()
    await el('.ba-composer [type=submit]').click()
    await p.waitForFunction(n=>document.querySelectorAll('.ba-answer').length>n,n)
    await p.waitForTimeout(320)
  }
  const ask=async q=>{
    await test('ask-canvas').fill(q)
    await test('ask-canvas').press('Enter')
    await p.waitForTimeout(560)
  }
  const visible=async tag=>await p.locator(tag).evaluate(n=>{
    const v=n.getBoundingClientRect()
    return v.y<innerHeight&&v.bottom>0&&v.right>0&&v.left<innerWidth
  })
  const route=base+(en?'/en':'')+(process.env.APP?'/b-ai/':'/case-studies/b-ai')
  try{
    await p.goto(route+'#chat',{waitUntil:'domcontentloaded'})
    await el('.day[data-hydrated=true]').waitFor({state:'attached'})
    await send(tq('Szukam programu do obsługi reklamacji','I need complaint management software'))
    await test('open-example').waitFor()
    await shot('answer')
    assert.equal(await test('open-example').getAttribute('data-example'),'cases')
    await el('.ba-replies button').click()
    await p.waitForTimeout(280)
    await send(tq('400 spraw miesięcznie, 6 minut na każdą, 60 zł/h','400 cases per month at 6 minutes each, PLN 60 per hour'))
    assert.match(await el('.ba-feed').innerText(),/40 (?:godz|hours)/)
    await shot('estimate')
    await p.getByTestId('open-example').last().click()
    await test('choose-workflow').waitFor()
    await ask(tq('Pokaż, jak sprawdzasz faktury','Show how invoice matching works'))
    assert.equal(await test('choose-workflow').inputValue(),'bill')
    const reason=await test('row-reason').innerText()
    await p.locator('.fc-rows button').nth(1).click()
    assert.notEqual(reason,await test('row-reason').innerText())
    await shot('bill')
    await ask(tq('Przypnij wykres wiadomości na planszę','Pin my messages chart to the canvas'))
    await el('[data-canvas-card="1"]').waitFor()
    assert.ok(await visible('[data-canvas-card="1"]'))
    await ask(tq('Zmień wykres wiadomości na mapę godzinową','Show messages as an hourly heatmap'))
    await el('[data-canvas-card="1"] .ba-hour-map').waitFor()
    await p.waitForTimeout(900)
    assert.ok(await visible('[data-canvas-card="1"]'))
    assert.ok(await visible('#przestrzen'))
    await shot('heat')
    await ask(tq('Pokaż, co widzi klient','Show what the customer sees'))
    assert.equal(await test('choose-workflow').inputValue(),'cases')
    assert.ok(await visible('.fc-client'))
    await ask(tq('Zmień wykres wiadomości na diagram Sankeya','Change messages to a Sankey chart'))
    await el('[data-canvas-card="1"] .ba-engine[data-kind="sankey"]').waitFor()
    await p.waitForTimeout(460)
    await shot('sankey')
    await el('.fc-composer button[type=button]').click()
    await p.waitForTimeout(350)
    await send(tq('Pokaż porównanie dostawców','Show supplier comparison'))
    assert.equal(await test('choose-workflow').inputValue(),'stock')
    await p.goto(route+'?proces=campaign&view=engineering#przestrzen',{waitUntil:'domcontentloaded'})
    await test('choose-workflow').waitFor()
    await p.waitForTimeout(440)
    assert.equal(await test('choose-workflow').inputValue(),'campaign')
    assert.equal(await el('#przestrzen').getAttribute('data-tech'),'true')
    assert.ok(await visible('#przestrzen'))
    await shot('deep-link')
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    assert.deepEqual(network,[]);assert.deepEqual(issues,[])
    console.log(here,'conversation and canvas navigation OK')
  }catch(e){await shot('failure');console.log(issues,network);throw e}finally{await p.close()}
}
try{
  for(const w of (process.env.WIDTHS||'1440,390').split(',').map(Number))await run(w,!!process.env.EN)
}finally{await browser.close()}
