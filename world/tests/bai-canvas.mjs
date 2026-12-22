// Playwright interaction checks. Only the local, read-only demonstration is used.
import {chromium,webkit} from 'playwright'
import {strict as assert} from 'node:assert'
import {mkdirSync} from 'node:fs'

const url='http://127.0.0.1:'+(process.env.PORT||'3111')
const browser=await (process.env.WEBKIT==='1'?webkit:chromium).launch({executablePath:process.env.PW_EXECUTABLE_PATH||undefined})
const dir=process.env.SHOTS
if(dir) mkdirSync(dir,{recursive:true})
async function run(width,en,project){
  const mobile=width<=720, motion=process.env.MOTION==='1', path=(en?'/en':'')+(project?'/case-studies/b-ai':'/b-ai/')
  const label=(project?'project':'app')+'-'+(en?'en':'pl')+'-'+width
  const p=await browser.newPage({viewport:{width,height:width<360?690:mobile?844:900},isMobile:mobile,hasTouch:mobile,locale:en?'en-GB':'pl-PL',
    reducedMotion:motion?'no-preference':'reduce',serviceWorkers:'block'})
  p.setDefaultTimeout(5200)
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,218))})
  await p.route('**/*',r=>{
    const req=r.request(),u=new URL(req.url())
    if(u.origin!==url||req.method()!=='GET'||u.pathname.startsWith('/api/')){ errors.push(req.method()+' '+u.pathname);return r.abort() }
    return r.continue()
  })
  const loc=s=>p.locator(s).first(),test=id=>p.getByTestId(id).first(),delay=ms=>p.waitForTimeout(ms)
  const press=async n=>{ if(mobile)await n.tap();else await n.click();await delay(motion?530:120) }
  const shot=async n=>{
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),n+' window overflow')
    if(dir)await p.screenshot({path:dir+'/'+label+'-'+n+'.png'})
  }
  await p.goto(url+path,{waitUntil:'domcontentloaded'})
  await loc('[data-hydrated=true].day').waitFor({state:'attached'})
  assert.equal(await loc('#przestrzen').count(),1,'missing canvas')
  assert.equal(await test('open-chat').isVisible(),true)
  assert.equal(await loc('.ba-composer textarea').isVisible(),false)
  await loc('.react-flow__node-station').first().waitFor()
  assert.ok((await test('station-cases').boundingBox()).y<p.viewportSize().height-42,'workspace action above the fold')
  await press(test('station-cases'))
  await loc('#przestrzen .react-flow__node[data-id=team]').waitFor()
  await delay(630)
  await shot('canvas')
  const transform=()=>loc('#przestrzen .react-flow__viewport').evaluate(n=>n.style.transform)
  const before=await transform()
  await press(test('canvas-in'))
  assert.notEqual(await transform(),before,'zoom changes viewport')
  await press(test('canvas-fit'))
  if(!mobile){
    const target=loc('.react-flow__node[data-id=team] .fc-grip')
    const box=await target.boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.5
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+72,y+43,{steps:10});await p.mouse.up()
    await delay(150)
    assert.ok((await target.boundingBox()).x>box.x+50,'team can move independently')
    await press(test('canvas-reset'))
    await delay(180)
    assert.ok(Math.abs((await target.boundingBox()).x-box.x)<12,'reset restores coordinates')
  }
  await press(test('canvas-expand'))
  assert.equal(await loc('#przestrzen').getAttribute('data-wide'),'true')
  await press(test('canvas-engineering'))
  assert.equal(await loc('#przestrzen').getAttribute('data-tech'),'true')
  await shot('engineering')
  await press(test('event-test'))
  for (const [action,state,count] of [['missing','missing',0],['blocked','blocked',0],['correct','routed',1],['correct','duplicate',1]]){
    await press(test('event-'+action))
    assert.equal(await test('event-state').getAttribute('data-status'),state)
    assert.equal(await test('event-state').getAttribute('data-count'),String(count))
  }
  await shot('replay')
  assert.ok(await loc('.fc-inspector').evaluate(n=>n.scrollWidth<=n.clientWidth+1),'inspector controls fit')
  await p.keyboard.press('Escape')
  await delay(240)
  assert.equal(await loc('#przestrzen').getAttribute('data-wide'),'true')
  await press(test('canvas-business'))
  await press(test('canvas-engineering'))
  await press(test('event-test'))
  assert.equal(await test('event-state').getAttribute('data-count'),'1')
  await p.keyboard.press('Escape')
  await delay(180)
  if(mobile) await press(test('focus-team'))
  assert.match(await test('sample-team').innerText(),/RMA-024.*RMA-041/s)
  await press(test('sort-queue'))
  assert.match(await test('sample-team').innerText(),/RMA-041.*RMA-024/s)
  await press(test('sort-queue'))
  await press(test('advance-case'))
  assert.equal(await test('sample-pass').getAttribute('data-stage'),'1')
  await press(test('canvas-business'))
  assert.equal(await test('sample-pass').getAttribute('data-stage'),'1')
  if(mobile)await press(test('focus-client'))
  await press(test('hold-pass'))
  assert.equal(await test('sample-pass').getAttribute('data-stage'),'0')
  await press(test('canvas-engineering'))
  assert.equal(await test('sample-pass').getAttribute('data-stage'),'0')
  await press(test('hold-pass'))
  assert.equal(await test('sample-pass').getAttribute('data-stage'),'1')
  await press(test('canvas-business'))
  await shot('pass')
  await p.keyboard.press('Escape')
  await delay(200)
  assert.equal(await loc('#przestrzen').getAttribute('data-wide'),'false')
  assert.deepEqual(errors,[])
  console.log(label,'OK')
  await p.close()
}
try {
  for(const w of (process.env.WIDTHS||'1440,390').split(',').map(Number))
    for (const project of process.env.SHORT?[true]:[true,false])
      for(const en of process.env.SHORT?[false]:[false,true]) await run(w,en,project)
}finally{await browser.close()}
