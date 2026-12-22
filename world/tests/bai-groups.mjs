// Exercise the real map, not a standalone copy. Every connection to a paid
// model, forms, analytics or a third-party host fails the test.
import { strict as assert } from 'node:assert'
import { chromium, webkit } from 'playwright'
import { mkdirSync } from 'node:fs'

const origin='http://127.0.0.1:'+(process.env.PORT||'3111')
const folder=process.env.SHOTS
if(folder)mkdirSync(folder,{recursive:true})
const wk=process.env.WEBKIT==='1', motion=!!process.env.MOTION
const browser=await (wk?webkit:chromium).launch({executablePath:process.env.PW_EXECUTABLE_PATH||undefined})
const keys=['mailroom','cases','quality','packing','bill']
async function exercise(width,en,project){
  const h=width<=399?844:width===844?390:900
  const p=await browser.newPage({viewport:{width,height:h},isMobile:width<920,hasTouch:width<920,
    reducedMotion:motion?'no-preference':'reduce',locale:en?'en-GB':'pl-PL'})
  const name=[project?'case':'app',en?'en':'pl',width].join('-')
  const path=(en?'/en':'')+(project?'/case-studies/b-ai':'/b-ai/')
  const errors=[],network=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.setDefaultTimeout(11000)
  await p.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.origin!==origin||route.request().method()!=='GET'||url.pathname.startsWith('/api/')){
      network.push(url.pathname)
      return route.abort()
    }
    return route.continue()
  })
  const test=id=>p.getByTestId(id).first()
  const tap=async id=>width<920?test(id).tap():test(id).click()
  const wait=async n=>p.waitForTimeout(motion?n:Math.min(n,180))
  const shot=async label=>{if(folder)await p.screenshot({path:folder+'/'+name+'-'+label+'.jpg',quality:92})}
  const group=async ids=>{
    await p.waitForFunction(count=>document.querySelectorAll('.bj-card').length===count,ids.length)
    await wait(490)
    assert.equal(await p.locator('.react-flow').count(),1)
    assert.equal(await p.locator('.react-flow__node-centre .ba-mark').count(),1)
    assert.equal(await p.locator('.bj-signals g').count(),ids.length)
    assert.equal(await p.locator('.bi-rail .fc-place[data-chosen]').count(),ids.length)
    assert.equal(await p.locator('h1').count(),1)
    assert.deepEqual(new URL(p.url()).searchParams.get('modules').split(','),ids)
    for(const id of ids){
      const tile=test('joint-'+id)
      assert.ok(await tile.isVisible())
      const feeds=await tile.locator('.bm-port').count()
      assert.ok(feeds>=3)
      assert.equal(await tile.locator('.bm-branches g').count(),feeds)
      assert.equal(await tile.locator('.bm-rule').count(),1)
      assert.equal(await tile.locator('.fc-team').count(),1)
      assert.equal(await tile.locator(id==='cases'?'.fc-client':'.fc-receipt').count(),1)
    }
    await tap('flow-fit')
    await wait(550)
    // Wait for the final camera frame, including on slower WebKit devices.
    await p.waitForFunction(()=>{
      const r=e=>e.getBoundingClientRect()
      const frame=r(document.querySelector('.fc-frame'))
      const cards=[...document.querySelectorAll('.bj-card,.bi-mesh')].map(r)
      return !cards.some((a,i)=>a.top<frame.top-1||a.bottom>frame.bottom+1||a.left<frame.left-1||a.right>frame.right+1
        ||cards.slice(i+1).some(b=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom))
    },null,{timeout:4900})
    assert.equal(await p.locator('.react-flow__node-joint').count(),ids.length)
  }
  try{
    await p.goto(origin+path+'?utm_source=demo',{waitUntil:'domcontentloaded'})
    await p.locator('.react-flow__node-station').first().waitFor()
    await p.evaluate(()=>document.fonts.ready)
    await tap('station-cases')
    await p.locator('.react-flow__node-team').waitFor()
    await wait(550)
    if(width!==844)await tap('advance-case')
    await tap('module-mailroom')
    const selected=['cases','mailroom']
    await group(selected)
    assert.equal(await test('flow-step').getAttribute('data-from'),'mailroom')
    assert.equal(await test('flow-step').getAttribute('data-to'),'cases')
    await shot('pair')
    for (const id of keys.slice(2)){
      await tap('module-'+id)
      selected.push(id)
      await group(selected)
    }
    await shot('five')
    await tap('flow-play')
    await p.waitForFunction(()=>document.querySelector('[data-testid=flow-step]')?.dataset.step==='1',{},{timeout:19000})
    await tap('flow-play')
    assert.equal(await test('flow-play').getAttribute('aria-pressed'),'false')
    await tap('flow-next')
    await tap('flow-next')
    assert.equal(await test('flow-step').getAttribute('data-to'),'bill')
    assert.match(await test('flow-step').innerText(),/P-319/)
    if(width!==844)assert.equal(await test('sample-team').getAttribute('data-stage'),'1','opening other modules keeps case progress')
    await tap('flow-to')
    await wait(560)
    await tap('detail-bill')
    await test('flow-together').waitFor()
    assert.equal(await test('choose-workflow').inputValue(),'bill')
    await tap('flow-together')
    await group(selected)
    assert.equal(await test('flow-step').getAttribute('data-to'),'bill')
    await tap('company-map')
    await tap('resume-group')
    await group(selected)
    await tap('canvas-engineering')
    assert.ok(new URL(p.url()).searchParams.get('view')==='engineering')
    assert.ok(new URL(p.url()).searchParams.get('utm_source')==='demo')
    await p.reload({waitUntil:'domcontentloaded'})
    await group(selected)
    assert.equal(await test('canvas-engineering').getAttribute('aria-pressed'),'true')
    await tap('canvas-business')
    await tap('module-quality')
    await wait(590)
    await tap('remove-quality')
    selected.splice(2,1)
    await group(selected)
    assert.equal(await test('joint-quality').count(),0)
    await tap('module-hiring')
    await group([...selected,'hiring'])
    if(await test('flow-step-0').isVisible())await tap('flow-step-0')
    else await tap('flow-next')
    await tap('flow-back')
    assert.equal(await test('flow-step').getAttribute('data-to'),'hiring')
    assert.equal(await test('flow-step').getAttribute('data-from'),'mailroom')
    assert.match(await test('flow-step').innerText(),/HR-03/)
    await tap('company-map')
    await tap('clear-group')
    assert.equal(new URL(p.url()).searchParams.has('modules'),false)
    await tap('open-chat')
    const text=p.locator('.ba-composer textarea').first()
    await text.fill(en?'Connect inbox, claims, service, shipping and invoices':'Połącz skrzynkę, reklamacje, serwis, wysyłkę i faktury')
    await p.locator('.ba-send').first().click()
    await group(keys)
    await p.waitForFunction(()=>Math.abs(document.getElementById('przestrzen').getBoundingClientRect().top)<10)
    await test('ask-canvas').fill(en?'Pin the messages chart on the canvas':'Przypnij wykres wiadomości na planszę')
    await p.locator('.fc-composer button[type=submit]').click()
    await p.locator('[data-canvas-card="1"]').first().waitFor()
    await wait(675)
    assert.ok(await p.locator('[data-canvas-card="1"]').first().evaluate(node=>{
      const r=node.getBoundingClientRect()
      return r.left<innerWidth&&r.right>0&&r.top<innerHeight&&r.bottom>0
    }))
    await tap('canvas-reset')
    await group(keys)
    assert.deepEqual(errors,[])
    assert.deepEqual(network,[])
    console.log('PASS',name,'combine, play, details, recovery, remove, privacy, local chat and pinning')
  }catch(e){await shot('failed');console.error(name,errors,network,p.url());throw e}
  finally{await p.close()}
}
try{
  for(const size of (process.env.WIDTHS||'390,1440').split(','))await exercise(+size,!!process.env.EN,!!process.env.PROJECT)
}finally{await browser.close()}
