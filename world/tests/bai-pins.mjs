// Moving, resizing and removing charts must leave a reachable layout.
import {chromium,webkit} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const base='http://127.0.0.1:'+(process.env.PORT||'3111'),dir=process.env.SHOTS
if(dir)mkdirSync(dir,{recursive:true})
const browser=await (process.env.WEBKIT==='1'?webkit:chromium).launch({executablePath:process.env.PW_EXECUTABLE_PATH||undefined})
async function run(width,en){
  const issues=[],network=[],p=await browser.newPage({viewport:{width,height:width<360?690:width<=700?844:900},isMobile:width<=700,
    hasTouch:width<=700,reducedMotion:'reduce',locale:en?'en-GB':'pl-PL'})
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
  const url=base+(en?'/en':'')+(process.env.APP?'/b-ai/':'/case-studies/b-ai')+'?workflow=cases#przestrzen'
  const pin=async n=>{
    await test('pin-menu').click()
    await test('pin-'+n).click()
    await p.waitForTimeout(170)
  }
  const slots=()=>p.locator('.react-flow__node-plot')
  const plot=id=>el('.react-flow__node[data-id=plot-'+id+']')
  const noOverlap=async key=>{
    const coords=await slots().evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect();return [r.left,r.right,r.top,r.bottom,el.dataset.id]}))
    for(const [x,w,y,h,name]of coords)for(const [a,b,c,d,other] of coords)if(name!==other){
      assert.ok(x>=b||a>=w||y>=d||c>=h,key+' '+name+' overlaps '+other)
    }
  }
  try{
    await p.goto(url)
    await test('choose-workflow').waitFor()
    await p.waitForTimeout(520)
    await pin(1)
    await pin(2)
    await pin(3)
    await noOverlap('first three')
    await pin(1)
    await plot(1).locator('.fc-plot-head button').last().click()
    await pin(4)
    await noOverlap('backfill')
    assert.equal(await slots().count(),3)
    await pin(2)
    await plot(2).locator('.fc-plot-head button').first().click()
    await el('.ba-sizes button:has([data-size=large])').click()
    await el('.ba-editor-actions button[type=submit]').click()
    await p.waitForTimeout(360)
    assert.equal(await plot(2).evaluate(n=>n.offsetWidth),640)
    await noOverlap('resize')
    await test('canvas-reset').click()
    await p.waitForTimeout(220)
    await noOverlap('restore')
    await shot('reset')
    await p.reload()
    await test('choose-workflow').waitFor()
    await p.waitForFunction(()=>document.querySelectorAll('.react-flow__node-plot').length===3)
    await noOverlap('reload')
    await test('canvas-fit').click()
    await p.waitForTimeout(300)
    await shot('restore')
    await p.goto(url.split('?')[0]+'#panel')
    const change=async(name)=>{
      await test('change-view').evaluate((node,v)=>{
        node.value=v
        node.dispatchEvent(new Event('change',{bubbles:true}))
      },name)
      await p.waitForTimeout(470)
    }
    // The map and the dashboard never show another role's pins.
    // Enter a workflow before checking which canvas pins are present.
    await el('.ba-cards[data-shown=true]').waitFor()
    await test('station-cases').click()
    await test('choose-workflow').waitFor()
    await p.waitForFunction(()=>document.querySelectorAll('.react-flow__node-plot').length===3)
    await change('hr')
    assert.equal(await slots().count(),0,'no plots from prior role')
    await change('owner')
    assert.equal(await slots().count(),3,'restore only the owner pins')
    await test('choose-workflow').selectOption('payments')
    await test('joint-payments').waitFor()
    await test('joint-cases').waitFor()
    assert.equal(await slots().count(),3,'adding a module keeps pinned charts')
    await test('canvas-fit').click()
    await noOverlap('switch')
    assert.deepEqual(network,[])
    assert.deepEqual(issues,[])
    console.log('PASS',here,'pin, remove, refill, resize, reset, reload and separate boards')
  }catch(e){await shot('failed');console.error(e.message,issues,network,p.url());throw e}finally{await p.close()}
}
try{
  for(const size of (process.env.WIDTHS||'390,1440').split(','))await run(+size,!!process.env.EN)
}finally{await browser.close()}
