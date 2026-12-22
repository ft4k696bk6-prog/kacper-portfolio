// Run against the built site, including the project route. Only local GETs
// are allowed. A sample event must never reach an outside integration.
import {strict as assert} from 'node:assert'
import {mkdirSync} from 'node:fs'
import {chromium,webkit} from 'playwright'

const site='http://127.0.0.1:'+(process.env.PORT||'3111'),folder=process.env.SHOTS
if(folder)mkdirSync(folder,{recursive:true})
const wk=!!process.env.WEBKIT,motion=!!process.env.MOTION,en=!!process.env.EN,project=!!process.env.PROJECT
const browser=await (wk?webkit:chromium).launch({executablePath:process.env.PW_EXECUTABLE_PATH||undefined})
const set=['cases','mailroom','quality','packing','bill']
async function exercise(width){
  const prefix=[wk?'wk':'ch',project?'case':'app',en?'en':'pl',width].join('-')
  const h=width===844?390:width===320?568:width<=425?844:900
  const touch=width<910
  const p=await browser.newPage({viewport:{width,height:h},isMobile:touch,hasTouch:touch,
    reducedMotion:motion?'no-preference':'reduce',locale:en?'en-GB':'pl-PL'})
  p.setDefaultTimeout(12800)
  const errors=[],network=[]
  p.on('pageerror',err=>errors.push(err.message))
  await p.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.origin!==site||route.request().method()!=='GET'||url.pathname.startsWith('/api/')){
      network.push(url.pathname)
      return route.abort()
    }
    return route.continue()
  })
  const test=id=>p.getByTestId(id)
  const tap=target=>touch?target.tap():target.click()
  const click=id=>tap(test(id))
  const wait=()=>p.waitForTimeout(motion?640:230)
  const shot=async label=>{if(folder)await p.screenshot({path:folder+'/'+prefix+'-'+label+'.jpg',quality:92})}
  const locate=async (key,count=set.length)=>{
    await click('module-'+key)
    await wait()
    await p.waitForFunction(key=>{
      const box=n=>n.getBoundingClientRect()
      const a=box(document.querySelector('[data-testid=joint-'+key+']'))
      const b=box(document.querySelector('.fc-frame'))
      return a.x>b.x-2&&a.y>b.y-2&&a.right<b.right+2&&a.bottom<b.bottom+2
    },key)
    assert.equal(await p.locator('.bm-process').count(),count)
    assert.equal(await test('module-'+key).getAttribute('aria-current'),'step')
  }
  const checkPorts=async()=>{
    const overflow=await p.locator('.bm-port').evaluateAll(ports=>ports.filter(port=>{
      const box=port.getBoundingClientRect()
      return [...port.children].some(child=>{
        const r=child.getBoundingClientRect()
        return r.height&&(r.top<box.top-1||r.bottom>box.bottom+1||r.left<box.left-1||r.right>box.right+1)
      })
    }).map(port=>port.dataset.testid))
    assert.deepEqual(overflow,[],'source icons and both labels stay inside their own port')
  }
  const close=async()=>{
    await p.keyboard.press('Escape')
    await p.locator('dialog[open]').waitFor({state:'hidden'})
  }
  const row=(id,n)=>test('joint-'+id).locator('.fc-rows button').nth(n)
  try{
    await p.goto(site+(en?'/en':'')+(project?'/case-studies/b-ai':'/b-ai/')+'?example=mailroom&modules='+set.join(','),{waitUntil:'domcontentloaded'})
    await test('joint-bill').waitFor()
    await p.evaluate(()=>document.fonts.ready)
    await wait()
    await click('flow-fit')
    await wait()
    assert.equal(await p.locator('.bm-process .fc-team').count(),5)
    assert.equal(await p.locator('.bm-process .bm-inlets button').count(),21)
    await shot('fit')
    if(width===390||width===320){
      // Whole-card buttons are the only active targets inside the
      // miniatures. The detailed controls should reappear on zoom.
      const preview=test('preview-mailroom')
      await preview.waitFor()
      assert.equal(await p.locator('.bm-process>.bm-target').count(),5)
      assert.ok(await test('source-mailroom-0').evaluate(n=>!!n.closest('[inert]')))
      await preview.focus()
      await p.keyboard.press('Enter')
      await p.waitForFunction(()=>document.activeElement?.matches('[data-testid=zoom-mailroom]'))
      await wait()
      assert.equal(await test('source-mailroom-0').evaluate(n=>!!n.closest('[inert]')),false)
      await click('source-mailroom-0')
      await test('source-action').waitFor()
      assert.equal(await test('source-action').getAttribute('data-destination'),'bill')
      await close()
      await click('flow-fit')
      await test('preview-quality').waitFor()
      await wait()
      await click('preview-quality')
      await wait()
      await p.waitForFunction(()=>document.querySelector('[data-testid=module-quality]')?.getAttribute('aria-current')==='step')
    }else await locate('quality')
    await checkPorts()
    await click('source-quality-1')
    await p.locator('dialog[open]').waitFor()
    assert.match(await p.locator('dialog h2').innerText(),/serial|seryjne/i)
    await close()
    await tap(row('quality',2))
    assert.equal(await row('quality',2).getAttribute('aria-pressed'),'true')
    await locate('mailroom')
    for(const [index,ref] of ['FV-78','HR-03','RMA-024'].entries()){
      await tap(row('mailroom',index))
      assert.equal(await test('inbox-result').locator('strong').innerText(),ref)
      assert.equal(await row('quality',2).getAttribute('aria-pressed'),'true')
    }
    await shot('inbox')
    // Route the exact item. In particular a shop order must never display
    // the HR policy or inherit the other inbox row's recipient.
    for(const [index,ref,recipient] of [[0,'P-319','bill'],[1,'HR-03','hiring'],[2,'Z-714','cases'],[3,'Q-15',null]]) {
      await click('source-mailroom-'+index)
      await test('source-action').waitFor()
      const copy=await p.locator('dialog[open]').innerText()
      assert.ok(copy.includes(ref),copy)
      if(index!==1)assert.doesNotMatch(copy,/CV|recruit|kadr|HR-03/i)
      assert.equal(await test('source-action').getAttribute('data-destination'),recipient)
      if(index===2)await shot('claim-source')
      await close()
    }
    await click('inbox-follow')
    await p.waitForFunction(()=>document.querySelector('[data-testid=flow-step]').dataset.playing==='true')
    assert.equal(await test('flow-step').getAttribute('data-from'),'mailroom')
    assert.equal(await test('flow-step').getAttribute('data-to'),'cases')
    await p.waitForFunction(()=>document.querySelector('[data-testid=flow-step]').dataset.playing==='false')
    await wait()
    assert.equal(await test('flow-step').getAttribute('data-to'),'cases')
    await locate('cases')
    const previous=await test('sample-team').getAttribute('data-stage')
    await click('advance-case')
    assert.notEqual(await test('sample-pass').getAttribute('data-stage'),previous)
    await click('hold-pass')
    assert.equal(await test('sample-pass').getAttribute('data-stage'),previous)
    await click('hold-pass')
    await click('service-open')
    await p.locator('dialog[open]').waitFor()
    await close()
    await click('relay-cases')
    await p.waitForFunction(()=>document.querySelector('[data-testid=flow-step]').dataset.to==='quality')
    await click('flow-play')
    await click('canvas-engineering')
    await wait()
    await locate('packing')
    await checkPorts()
    await shot('shipping-fields')
    for(const id of ['bill','quality']){
      await locate(id)
      await click('rule-'+id)
      await test('event-state').waitFor()
      assert.equal(await test('event-state').getAttribute('data-count'),'0')
      for(const [event,status] of [['missing','missing'],['blocked','blocked'],['correct','routed'],['correct','duplicate']]){
        await click('event-'+event)
        assert.equal(await test('event-state').getAttribute('data-status'),status)
      }
      assert.equal(await test('event-state').getAttribute('data-count'),'1')
      await shot('check-'+id)
      await close()
    }
    await click('canvas-business')
    await wait()
    if(touch){
      await p.setViewportSize({width:h,height:width})
      await wait()
      await locate('bill')
      await click('source-bill-0')
      await p.locator('dialog[open]').waitFor()
      assert.match(await p.locator('dialog h2').innerText(),/KSeF/)
      await close()
      await shot('rotated')
    }else{
      await click('flow-fit')
      await wait()
      const grip=test('joint-bill').locator('.bm-handle')
      const a=await grip.boundingBox()
      const center=await p.locator('.react-flow__node-centre').boundingBox()
      await p.mouse.move(a.x+a.width/2,a.y+a.height/2)
      await p.mouse.down()
      await p.mouse.move(a.x+a.width/2-57,a.y+a.height/2-21,{steps:10})
      await p.mouse.up()
      await wait()
      const b=await grip.boundingBox()
      assert.ok(a.x-b.x>42,'the entire process moved')
      assert.equal((await p.locator('.react-flow__node-centre').boundingBox()).x,center.x)
      await click('canvas-reset')
      await wait()
      assert.ok(Math.abs((await grip.boundingBox()).x-a.x)<3)
    }
    await locate('mailroom')
    await click('source-mailroom-1')
    assert.match(await test('source-action').innerText(),/Dodaj|Add/)
    await click('source-action')
    await test('joint-hiring').waitFor()
    await wait()
    assert.equal(await p.locator('.bm-process .fc-team').count(),6)
    assert.equal(await test('inbox-result').locator('strong').innerText(),'HR-03')
    await locate('mailroom',6)
    await click('source-mailroom-2')
    assert.match(await test('source-action').innerText(),/Prze[sś]led[zź]|Follow/)
    await click('source-action')
    await p.waitForFunction(()=>document.querySelector('[data-testid=flow-step]').dataset.playing==='true')
    assert.equal(await test('flow-step').getAttribute('data-from'),'mailroom')
    assert.equal(await test('flow-step').getAttribute('data-to'),'cases')
    assert.equal(await p.locator('.bm-process .fc-team').count(),6)
    assert.deepEqual(network,[])
    assert.deepEqual(errors,[])
    console.log('PASS',prefix,'five expanded workflows, independent inputs and rows, transfer, 3D ticket, isolated event checks and layout')
  }catch(e){await shot('failed');console.error(prefix,p.url(),network,errors);throw e}
  finally{await p.close()}
}
try{for(const width of (process.env.WIDTHS||'390,1440').split(','))await exercise(+width)}
finally{await browser.close()}
