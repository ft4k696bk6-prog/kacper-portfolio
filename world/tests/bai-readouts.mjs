// Check hourly distribution, numerical equivalents and separate team boards.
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
  const job=async value=>{
    if(await test('change-view').isVisible())await test('change-view').selectOption(value)
    else await el('.ba-desks [data-job="'+value+'"]').click()
  }
  try{
    await p.goto(base+(en?'/en':'')+(process.env.APP?'/b-ai/':'/case-studies/b-ai')+'#panel',{waitUntil:'domcontentloaded'})
    await el('.day[data-hydrated=true]').waitFor({state:'attached'})
    await shot('main')
    if(width<=700){
      const team=await test('change-view').boundingBox()
      const sources=await el('.ba-desks .ba-source-open').boundingBox()
      assert.ok(team.width>100&&sources.x>team.x+team.width&&sources.x+sources.width<width,'separate controls')
    }
    await el('.ba-dashboard .ba-chart').click()
    await el('[data-style-key=hours]').click()
    assert.equal(await p.locator('.ba-preview .ba-hour-map i').count(),168)
    await shot('hours')
    await test('show-values').click()
    await shot('table')
    assert.equal(await p.locator('.ba-values tbody tr').count(),24)
    assert.equal(await el('.ba-values').getAttribute('data-total'),'1284')
    await test('show-values').click()
    await el('.ba-editor-actions [type=submit]').click()
    const active=el('.ba-dashboard .ba-chart')
    await active.focus()
    await p.keyboard.press('ArrowRight')
    assert.match(await active.locator('[role=status]').innerText(),/00:00/)
    await p.keyboard.press('ArrowDown')
    assert.match(await active.locator('[role=status]').innerText(),en?/Tue/:/Wt/)
    await shot('saved')
    for(const k of ['finance','support','marketing','hr','owner']){
      await job(k)
      await shot('job-'+k)
    }
    assert.equal(await active.getAttribute('data-style'),'hours')
    await active.click()
    for(const style of ['sankey','radar','pie','heatmap','compare','ring']){
      await el('[data-style-key='+style+']').click()
      await test('show-values').click()
      assert.equal(await el('.ba-values').getAttribute('data-total'),'1284')
      assert.ok(await p.locator('.ba-values tbody tr').count()>=2)
      if(style==='sankey')await shot('ledger')
      await test('show-values').click()
    }
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    assert.deepEqual(network,[]);assert.deepEqual(issues,[])
    console.log(here,'hourly, ledger and team boards OK')
  }catch(e){await shot('failure');console.log(issues,network);throw e}finally{await p.close()}
}
try{
  for(const w of (process.env.WIDTHS||'1440,390').split(',').map(Number))await run(w,!!process.env.EN)
}finally{await browser.close()}
