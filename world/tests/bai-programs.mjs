// Verify the local business workflow catalogue, case tests and chat handoff.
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
  const hub=base+tq('/programy-dla-firm','/en/business-software')
  const url=hub+tq('/system-do-obslugi-reklamacji','/complaint-management-software')
  const clean=async()=>{
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),here+' horizontal overflow at '+p.url())
    assert.equal(await p.locator('h1:visible').count(),1)
    assert.equal(await p.locator('link[rel=canonical]').first().getAttribute('href'),p.url().split('#')[0].replace(base,'https://bernecki.dev'))
  }
  try{
    await p.goto(hub)
    await test('work-search').waitFor()
    await p.waitForTimeout(360)
    await clean()
    await shot('catalog')
    assert.equal(await test('change-cost').getAttribute('data-extra'),'26000')
    await test('work-volume').press('ArrowLeft')
    assert.equal(await test('change-cost').getAttribute('data-extra'),'24950')
    await test('work-unit').press('ArrowRight')
    assert.equal(await test('change-cost').getAttribute('data-extra'),'25545')
    const match=p.locator('[data-work-card]:visible')
    assert.equal(await match.count(),30)
    await test('work-search').fill(tq('faktury ksef','purchase order'))
    assert.ok(await match.count()>0 && await match.count()<30,'filter')
    await test('work-search').fill('zzkkqq')
    assert.equal(await match.count(),0)
    await test('work-clear').click()
    await test('work-filter-finance').click()
    assert.equal(await match.count(),7)
    await test('work-filter-support').click()
    assert.equal(await match.count(),7)
    await p.locator('[data-work-card="claims"]').first().click()
    await p.waitForURL(url)
    await test('work-sim').waitFor()
    await p.waitForTimeout(380)
    await clean()
    await shot('claims')
    await test('trial-hold').click()
    assert.ok((await test('outcome').textContent()).includes(tq('Ukryj','Withhold')))
    await p.evaluate(()=>document.querySelector('[data-testid=work-sim]').scrollIntoView({block:'center'}))
    await shot('identity')
    await test('trial-pass').click()
    assert.ok((await test('outcome').textContent()).includes('024'))
    await test('calc-2').fill('')
    assert.ok(await test('cost-invalid').isVisible())
    await test('calc-2').fill('3')
    await test('calc-4').fill('400')
    await test('calc-5').fill('600')
    await test('calc-6').fill('1000')
    assert.equal(await test('payback').getAttribute('data-months'),'5')
    await p.evaluate(()=>document.querySelector('[data-testid=work-math]').scrollIntoView({block:'center'}))
    await shot('calc')
    const download=p.waitForEvent('download')
    await test('work-plan').click()
    assert.match((await download).suggestedFilename(),/claims.*\.txt$/)
    await test('calc-reset').click()
    assert.equal(await test('calc-5').inputValue(),'0')
    await test('work-ask').click()
    await el('.ba-composer textarea').waitFor()
    await p.waitForFunction(()=>document.querySelector('.ba-composer textarea')?.value.includes('Allegro')||document.querySelector('.ba-composer textarea')?.value.includes('warranty'))
    assert.equal(await p.locator('.ba-answer').count(),0)
    await shot('draft')
    await el('.ba-composer [type=submit]').click()
    await test('open-example').waitFor()
    await test('open-example').click()
    await test('choose-workflow').waitFor()
    assert.equal(await test('choose-workflow').inputValue(),'cases')
    await p.waitForFunction(()=>Math.abs(document.getElementById('przestrzen').getBoundingClientRect().top)<165)
    await p.waitForTimeout(1020)
    await shot('space')
    assert.deepEqual(network,[])
    assert.deepEqual(issues,[])
    console.log('PASS',here,'30 cards, search, filters, trial, funding, download, draft, chat and workspace')
  }catch(e){await shot('failed');console.error(e.message,issues,network,p.url());throw e}finally{await p.close()}
}
try{
  for(const size of (process.env.WIDTHS||'390,1440').split(','))await run(+size,!!process.env.EN)
}finally{await browser.close()}
