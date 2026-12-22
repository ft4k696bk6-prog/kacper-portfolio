// A locale change reopens the current view without duplicate IDs or a lost case.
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
  const change=async english=>{
    const loc=el('.ba-header .ba-locale:visible')
    await loc.click()
    await p.waitForFunction(english=>document.querySelector('.ba-workspace[lang='+(english?'en':'pl')+'] .ba-locale')&&location.pathname.startsWith('/en/')===english,english)
    await p.waitForTimeout(570)
    assert.equal(await p.locator('#przestrzen').count(),1,'one canvas per browser')
    assert.equal(await p.locator('#panel').count(),1,'one active dashboard')
    assert.equal(await p.locator('.ba-header').count(),1,'one B-AI navigation')
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth===document.documentElement.clientWidth))
  }
  const inSight=async()=>assert.ok(Math.abs((await el('#przestrzen').boundingBox()).y)<120,'keeps canvas in viewport')
  const header=el('.ba-header')
  const advance=async()=>{
    if(width<761)await test('focus-team').click()
    await test('advance-case').click()
    await p.waitForTimeout(240)
  }
  try{
    await p.goto(url)
    await test('choose-workflow').waitFor()
    await p.waitForTimeout(620)
    await advance()
    assert.equal(await test('focus-client').textContent(), en ? 'Customer' : 'Klient')
    if(width<761)await test('focus-client').click()
    await test('hold-pass').click()
    await p.waitForTimeout(150)
    await test('canvas-engineering').click()
    await change(!en)
    await test('choose-workflow').waitFor()
    await inSight()
    assert.equal(await test('focus-client').textContent(), en ? 'Klient' : 'Customer')
    assert.equal(await test('canvas-engineering').getAttribute('aria-pressed'),'true')
    assert.equal(await test('sample-team').getAttribute('data-stage'),'1','same case state')
    assert.equal(await test('sample-pass').getAttribute('data-stage'),'0','same last acknowledged pass')
    await test('company-map').click()
    await p.waitForTimeout(160)
    await change(en)
    await test('station-campaign').waitFor()
    await inSight()
    assert.equal(await test('canvas-engineering').getAttribute('aria-pressed'),'true')
    await shot('map')
    await test('station-campaign').click()
    await test('joint-cases').waitFor()
    await test('joint-campaign').waitFor()
    await test('canvas-business').click()
    await test('pin-menu').click()
    await test('pin-1').click()
    await change(!en)
    await test('joint-cases').waitFor()
    await test('joint-campaign').waitFor()
    await test('module-campaign').click()
    await p.waitForTimeout(510)
    await test('detail-campaign').click()
    await test('choose-workflow').waitFor()
    assert.equal(await test('choose-workflow').inputValue(),'campaign')
    assert.equal(await test('canvas-business').getAttribute('aria-pressed'),'true')
    assert.equal(await p.locator('.react-flow__node-plot').count(),1)
    await inSight()
    await shot('workflow')
    await test('flow-together').click()
    await test('joint-campaign').waitFor()
    const active=async id=>p.waitForFunction(k=>document.querySelector('.ba-top')?.dataset.section===k,id)
    await el('#panel').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}))
    await active('panel')
    const retained=async language=>{
      await change(language)
      await test('joint-cases').waitFor()
      await test('joint-campaign').waitFor()
      assert.equal(new URL(p.url()).searchParams.get('modules'),'cases,campaign')
    }
    await retained(en)
    await active('panel')
    assert.ok(Math.abs((await el('#panel').boundingBox()).y)<120,'keeps dashboard in viewport')
    await el('#przestrzen').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}))
    await active('przestrzen')
    await el('.fc-composer button').click()
    await active('chat')
    await retained(!en)
    await active('chat')
    assert.ok(Math.abs((await el('#chat').boundingBox()).y)<120,'keeps chat in viewport')
    await header.locator('.ba-brand').click()
    await p.waitForTimeout(400)
    assert.ok((await el('.ba-composer').boundingBox()).y<810)
    assert.ok(!/[?&](workflow|proces|view|example)=/.test(p.url()),'new chat excludes scene parameter')
    await p.reload()
    await p.waitForTimeout(690)
    assert.ok(Math.abs(await p.evaluate(()=>window.scrollY))<80,'new chat survives reload')
    assert.deepEqual(network,[])
    assert.deepEqual(issues,[])
    console.log('PASS',here,'switch language ×5, unique IDs, same team/pass, map, pins, fresh chat')
  }catch(e){await shot('failed');console.error(e.message,issues,network,p.url());throw e}finally{await p.close()}
}
try{
  for(const size of (process.env.WIDTHS||'390,1440').split(','))await run(+size,!!process.env.EN)
}finally{await browser.close()}
