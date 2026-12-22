import {readFile} from 'node:fs/promises'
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
  const route=base+(en?'/en':'')+(process.env.APP?'/b-ai/':'/case-studies/b-ai')
  try{
    await p.goto(route+'#chat',{waitUntil:'domcontentloaded'})
    await el('.day[data-hydrated=true]').waitFor({state:'attached'})
    await send(tq('Szukam programu do faktur','I need invoicing software'))
    const last=()=>p.locator('.ba-answer').last()
    assert.equal(await last().locator('.ba-replies button').count(),3)
    await shot('which-invoices')
    await last().locator('.ba-replies button').first().click()
    await p.waitForTimeout(360)
    assert.match(await last().innerText(),/zamówieni|order/)
    assert.equal(await last().getByTestId('open-example').count(),0,'issuing not courier audit')
    await send(tq('W Excelu i w Gmailu','Excel and Gmail'))
    assert.match(await last().innerText(),/arkusz|spreadsheet/i)
    await send(tq('400 faktur miesięcznie, 6 minut na każdą, 60 zł/h','400 invoices per month, 6 minutes each, PLN 60 per hour'))
    const control=test('workload-after')
    await control.waitFor()
    await control.focus()
    const set=async n=>control.evaluate((node,v)=>{
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(node,v)
      node.dispatchEvent(new Event('input',{bubbles:true}))
    },n)
    await set(50)
    await p.waitForTimeout(180)
    assert.equal(await test('workload-hours').getAttribute('data-change'),'20')
    assert.equal(await test('workload-cost').getAttribute('data-change'),'1200')
    await test('workload-report').scrollIntoViewIfNeeded()
    await shot('time')
    const [download]=await Promise.all([p.waitForEvent('download'),test('workload-report').click()])
    const doc=await readFile(await download.path(),'utf8')
    assert.match(doc,/400/)
    assert.match(doc,/20 (?:godz|h)/)
    assert.match(doc,/szkic|sales invoice/i)
    assert.doesNotMatch(doc,/Gmail|Excel|cookie|secret|OpenRouter|prompt/i)
    await set(100)
    assert.equal(await test('workload-hours').getAttribute('data-change'),'0')
    await set(125)
    assert.equal(await test('workload-hours').getAttribute('data-change'),'-10')
    assert.equal(await test('workload-cost').getAttribute('data-change'),'-600')
    await shot('higher-cost')
    await send(tq('Pokaż mapę firmy','Show me the company map'))
    await test('station-cases').waitFor()
    await test('station-cases').click()
    assert.equal(await test('choose-workflow').inputValue(),'cases')
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth===document.documentElement.clientWidth))
    assert.deepEqual(network,[])
    assert.deepEqual(issues,[])
    console.log('PASS',here,'invoice sales, tool, private estimate, 3 ranges, export, map')
  }catch(e){await shot('failed');console.error(e.message,issues,network,p.url());throw e}finally{await p.close()}
}
try{
  for(const size of (process.env.WIDTHS||'390,1440').split(','))await run(+size,!!process.env.EN)
}finally{await browser.close()}
