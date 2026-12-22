// Overview and detail share data, reversible navigation, accessible labels and camera gestures.
import {chromium,webkit} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const base='http://127.0.0.1:'+(process.env.PORT||'3111'),dir=process.env.SHOTS
if(dir)mkdirSync(dir,{recursive:true})
const browser=await (process.env.WEBKIT==='1'?webkit:chromium).launch({executablePath:process.env.PW_EXECUTABLE_PATH||undefined})
async function run(width,en){
  const issues=[],network=[],p=await browser.newPage({viewport:{width,height:width<360?690:width<=700?844:900},isMobile:width<=700,
    hasTouch:width<=700,reducedMotion:process.env.MOTION?'no-preference':'reduce',locale:en?'en-GB':'pl-PL'})
  p.setDefaultTimeout(3900)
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
  const url=base+(en?'/en':'')+(process.env.APP?'/b-ai/':'/case-studies/b-ai')+'#przestrzen'
  const map=test('company-map')
  async function controls(open=true){
    const toggle=test('map-tools')
    if(await toggle.isVisible()&&await toggle.getAttribute('aria-expanded')!==String(open))await toggle.click()
  }
  const ids=['cases','mailroom','packing','bill','campaign','stock','quality','quote','hiring','payments']
  const unit=k=>test('station-'+k)
  const get=async s=>s.boundingBox()
  const check=async k=>{
    const f=await get(el('.fc-frame'))
    const rects=[]
    for(const id of ids){
      const o=unit(id)
      const r=await get(o)
      assert.ok(r.width>100&&r.height>42,k+' size '+JSON.stringify(r))
      assert.ok(r.x>=f.x-2&&r.y>=f.y-2&&r.x+r.width<f.x+f.width+3&&r.y+r.height<f.y+f.height+3,k+' bounds '+JSON.stringify({id,r,f}))
      await o.locator('img.fc-model').evaluate(el=>el.decode())
      assert.ok(await o.evaluate(el=>[el,...el.querySelectorAll('b,code,small,strong')].every(e=>e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1)),k+' clip '+id)
      for (const {x,y,width:w,height:h} of rects)assert.ok(x+w<r.x||r.x+r.width<x||y+h<r.y||r.y+r.height<y,k+' overlap '+id)
      rects.push(r)
    }
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth===document.documentElement.clientWidth))
  }
  try{
    await p.goto(url)
    await el('.react-flow__node-station').waitFor()
    assert.equal(await map.count(),0)
    assert.equal(await p.locator('.bi-wires g').count(),10)
    await p.waitForTimeout(380)
    await unit('cases').waitFor()
    await p.waitForTimeout(320)
    await check('all')
    await shot('all')
    await controls()
    await test('canvas-engineering').click()
    await p.waitForTimeout(300)
    await check('technical')
    await shot('technical')
    await test('canvas-business').click()
    await controls(false)
    const node=el('.react-flow__node[data-id=map-cases]')
    const old=await get(node)
    await node.focus()
    await p.keyboard.press('Enter')
    await p.waitForTimeout(140)
    await p.keyboard.press('ArrowRight')
    await p.waitForTimeout(250)
    const moved=await get(node)
    assert.ok(moved.x>old.x+1,'arrow move '+moved.x+' vs '+old.x)
    await controls()
    await test('canvas-reset').click()
    await p.waitForTimeout(320)
    await check('reset')
    const after=await get(node)
    assert.ok(Math.abs(after.x-old.x)<3,'restore')
    if(width>701){
      await el('.fc-frame').dispatchEvent('wheel',{deltaX:61,deltaY:5,bubbles:true,cancelable:true})
      await p.waitForTimeout(170)
      assert.ok((await get(node)).x<old.x-35,'horizontal pan')
      await controls()
      await test('canvas-fit').click()
      await p.waitForTimeout(420)
    }
    await controls()
    await test('canvas-expand').click()
    await p.waitForTimeout(435)
    const beforeZoom=await get(unit('stock'))
    await controls()
    await test('canvas-in').click()
    await p.waitForTimeout(435)
    assert.ok((await get(unit('stock'))).width>beforeZoom.width*1.1,'zoom')
    await controls()
    await test('canvas-fit').click()
    await p.waitForTimeout(435)
    await controls(false)
    await check('wide')
    await shot('wide')
    if(width>701){
      await unit('stock').hover({position:{x:16,y:20}})
      await p.waitForTimeout(410)
      await shot('turn')
      const angle=await unit('stock').locator('.fc-model').getAttribute('src')
      assert.equal(angle.endsWith('stock-0.webp'),!process.env.MOTION)
      await p.mouse.move(2,2)
      if(process.env.MOTION){
        for(const id of ids){
          await unit(id).hover({position:{x:12,y:12}})
          await p.waitForTimeout(80)
          await unit(id).locator('img.fc-model').evaluate(el=>el.decode())
        }
        await p.mouse.move(2,2)
      }
    }
    await controls()
    await test('canvas-expand').click()
    await p.waitForTimeout(300)
    for(const [index,id] of ids.entries()){
      await unit(id).click()
      if(index){
        await test('joint-'+id).waitFor()
        assert.equal(await p.locator('.bj-card').count(),index+1)
        await test('module-'+id).click()
        await p.waitForTimeout(process.env.MOTION?530:130)
        await test('detail-'+id).click()
      }
      await p.waitForTimeout(150)
      assert.equal(await test('choose-workflow').inputValue(),id)
      assert.equal(await p.locator('.react-flow__node-station').count(),0)
      assert.equal(await p.locator('.react-flow__node-team').count(),1)
      if(id!=='payments')await map.click()
    }
    const input=test('ask-canvas')
    await input.fill(tq('Pokaż mapę firmy','Show me the company map'))
    await input.press('Enter')
    await unit('hiring').waitFor()
    await p.waitForTimeout(340)
    await unit('quote').click()
    await input.fill(tq('Pokaż jak sprawdzasz faktury','Show how you check invoices'))
    await input.press('Enter')
    await p.waitForFunction(()=>document.querySelector('[data-testid=choose-workflow]')?.value==='bill')
    await p.goto(url.replace('#','?'+tq('proces=mapa','workflow=map')+'&view=engineering#'))
    await unit('hiring').waitFor()
    await el('.react-flow__node-station').waitFor()
    await p.waitForFunction(()=>document.querySelector('[data-testid="canvas-engineering"]')?.getAttribute('aria-pressed')==='true')
    assert.equal(await test('canvas-engineering').getAttribute('aria-pressed'),'true')
    await p.waitForTimeout(340)
    await unit('hiring').click()
    assert.equal(await test('choose-workflow').inputValue(),'hiring')
    assert.deepEqual(network,[])
    assert.deepEqual(issues,[])
    console.log('PASS',here,'10 processes, keyboard, reset, full screen, zoom, perspectives, chat, link')
  }catch(e){await shot('failed');console.error(e.message,issues,network,p.url());throw e}finally{await p.close()}
}
try{
  for(const size of (process.env.WIDTHS||'390,1440').split(','))await run(+size,!!process.env.EN)
}finally{await browser.close()}
