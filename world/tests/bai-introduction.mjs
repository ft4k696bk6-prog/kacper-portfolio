// Product-first entry, including navigation that must not use a paid API or
// disturb an unfinished chat. Run against the local, read-only built site.
import { strict as assert } from 'node:assert'
import { chromium, webkit } from 'playwright'
import { mkdirSync } from 'node:fs'

const origin='http://127.0.0.1:'+(process.env.PORT||'3111')
const shots=process.env.SHOTS
if(shots)mkdirSync(shots,{recursive:true})
const wk=process.env.WEBKIT==='1'
const browser=await (wk?webkit:chromium).launch({executablePath:process.env.PW_EXECUTABLE_PATH||undefined})
const motion=process.env.MOTION==='1'
async function check(width,en,project) {
  const name=[project?'case':'app',en?'en':'pl',width].join('-')
  const errors=[],network=[]
  const page=await browser.newPage({
    viewport:{width,height:width<360?640:width<=700?844:900},isMobile:width<=700,hasTouch:width<960,
    locale:en?'en-GB':'pl-PL',reducedMotion:motion?'no-preference':'reduce',
  })
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(10500)
  await page.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.origin!==origin||route.request().method()!=='GET'||url.pathname.startsWith('/api/')){
      network.push(url.pathname)
      return route.abort()
    }
    return route.continue()
  })
  const test=id=>page.getByTestId(id).first()
  const shot=async label=>{if(shots)await page.screenshot({path:shots+'/'+name+'-'+label+'.png'})}
  const composer=page.locator('.ba-composer textarea').first()
  const path=(en?'/en':'')+(project?'/case-studies/b-ai':'/b-ai/')
  const ready=async()=>{
    await page.locator('.ba-top[data-loaded="true"]').waitFor()
    await page.evaluate(()=>document.fonts.ready)
  }
  const visible=async id=>page.waitForFunction(id=>{
    const node=document.querySelector('[data-testid="'+id+'"]')
    if(!node)return false
    const r=node.getBoundingClientRect()
    return r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight &&
      node.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
  },id,{timeout:3000})
  const keys=['cases','mailroom','packing','bill','campaign','stock','quality','quote','hiring','payments']
  const first=async()=>{
    await page.locator('.react-flow__node-station').first().waitFor()
    await page.waitForFunction(()=>Math.abs(document.getElementById('przestrzen').getBoundingClientRect().top)<10)
    if(motion)await page.waitForTimeout(540)
    await test('product-intro').waitFor()
    assert.equal(await composer.isVisible(),false)
    await visible('open-chat')
    for(const k of keys)await visible('station-'+k)
    assert.equal(await page.locator('.bi-wires g').count(),keys.length)
    assert.equal(await page.locator('.react-flow').count(),1)
    assert.equal(await page.locator('.bi-mesh .ba-mark').evaluate(n=>getComputedStyle(n).userSelect),'none')
    assert.ok(await page.locator('.fc-place').evaluateAll(nodes=>nodes.every(el=>!el.querySelector('img').draggable)))
    assert.equal(await page.locator('h1').count(),1)
    assert.equal(await page.locator('.ba-mark').count(),1)
    assert.equal(await page.locator('.bi-next a').count(),3)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  }
  const detail=async key=>{
    await page.waitForFunction(id=>document.querySelector('[data-testid=choose-workflow]')?.value===id
      && Math.abs(document.getElementById('przestrzen').getBoundingClientRect().top)<10,key)
    await page.locator('.react-flow__node-team').waitFor()
    await page.waitForTimeout(motion?565:120)
    assert.equal(await page.locator('h1').count(),1)
    assert.equal(await page.locator('.bi-rail .fc-place').count(),10)
    assert.equal(await test('module-'+key).getAttribute('aria-current'),'step')
    assert.equal(await page.locator('.react-flow').count(),1)
    assert.equal(await page.locator('.react-flow__node-hub .ba-mark').count(),1)
    if(width>=1200) {
      const centre=await page.locator('.react-flow__node-hub').boundingBox()
      assert.ok(Math.abs((centre.x+centre.width/2)/width-.5)<.065,'B-AI stays in the centre of the composition')
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  }
  const example=width<700?'packing':'quote'
  try{
    await page.goto(origin+path,{waitUntil:'domcontentloaded'})
    await ready()
    await first()
    await shot('start')
    await test('station-bill').focus()
    await page.keyboard.press('Enter')
    await detail('bill')
    const focused=()=>page.evaluate(()=>document.activeElement?.dataset.testid)
    assert.equal(await focused(),'module-bill')
    await page.keyboard.press('Escape')
    await first()
    assert.equal(await focused(),'station-bill')
    assert.ok((await test('resume-group').textContent()).includes('1'))
    await test('clear-group').click()
    await test('resume-group').waitFor({state:'hidden'})
    await test('station-campaign').click()
    await detail('campaign')
    await shot('pick')
    const chosen=['campaign']
    for(const id of keys.filter(k=>k!=='campaign'&&k!==example).concat(example)){
      chosen.push(id)
      await test('module-'+id).click()
      await test('joint-'+id).waitFor()
      assert.equal(await page.locator('.bj-card').count(),chosen.length)
      assert.equal(await page.locator('.bj-signals g').count(),chosen.length)
      assert.equal(await page.locator('.bi-rail .fc-place[data-chosen]').count(),chosen.length)
      assert.equal(await page.locator('.react-flow').count(),1)
      assert.equal(new URL(page.url()).searchParams.get('modules'),chosen.join(','))
      await test('module-'+id).click()
      await page.waitForTimeout(motion?540:130)
      await test('detail-'+id).click()
      await detail(id)
      assert.equal(new URL(page.url()).searchParams.get('mode'),'detail')
      assert.equal(await page.locator('.ba-answer').count(),0)
    }
    // Changing the selected card must not generate ten browser history entries.
    await page.goBack()
    await first()
    await page.goForward()
    await detail(example)
    await page.reload({waitUntil:'domcontentloaded'})
    await ready()
    await detail(example)
    assert.equal(await page.evaluate(()=>localStorage.getItem('bernecki:bai:history:1')),null)
    assert.equal(new URL(page.url()).searchParams.get('example'),example)
    assert.equal(await page.locator('.ba-header .ba-locale').first().getAttribute('href'),
      (en?'':'/en')+(project?'/case-studies/b-ai':'/b-ai/')+'?workflow='+example+'&modules='+encodeURIComponent(chosen.join(','))+'&mode=detail#przestrzen')
    for (const language of [!en, en]) {
      await page.locator('.ba-header .ba-locale').first().click()
      await page.waitForFunction(lang => document.documentElement.lang === lang,language ? 'en':'pl')
      await ready()
      await detail(example)
    }
    await test('flow-together').click()
    await test('joint-campaign').waitFor()
    await test('flow-next').click()
    await test('flow-step').evaluate(node=>{if(node.dataset.step!=='1')throw Error('wrong step')})
    await test('flow-from').click()
    await page.waitForTimeout(motion?540:130)
    await test('detail-cases').click()
    await test('flow-together').click()
    assert.equal(await test('flow-step').getAttribute('data-step'),'1','opening a detail keeps your place')
    await test('company-map').click()
    await first()
    await test('clear-group').click()
    await test('open-chat').click()
    await composer.waitFor()
    await page.waitForFunction(()=>document.activeElement?.matches('.ba-composer textarea'))
    assert.equal(new URL(page.url()).hash,'#chat')
    const draft=en?'A quote for 12 parcels':'Wycena 12 paczek'
    await composer.fill(draft)
    assert.equal(await composer.evaluate(n=>getComputedStyle(n).userSelect),'text')
    assert.equal(await composer.evaluate(n=>{n.select();return n.selectionEnd-n.selectionStart}),draft.length)
    await test('return-overview').click()
    await first()
    await test('open-chat').click()
    await composer.waitFor()
    assert.equal(await composer.inputValue(),draft)
    await page.goBack()
    await first()
    await test('station-'+example).click()
    await page.waitForFunction(key=>document.querySelector('[data-testid=choose-workflow]')?.value===key
      && Math.abs(document.getElementById('przestrzen').getBoundingClientRect().top)<10,example)
    await shot('board')
    await page.locator('.ba-header .ba-brand').click()
    await composer.waitFor()
    assert.equal(await composer.inputValue(),'')
    await page.reload({waitUntil:'domcontentloaded'})
    await ready()
    await composer.waitFor()
    await composer.fill(en?'Just browsing':'Nie chcę rozmawiać z botem.')
    await page.locator('#chat .ba-send').first().click()
    await test('browse-instead').click()
    await first()
    await page.locator('.bi-next a[href="#panel"]').click()
    await page.waitForFunction(()=>Math.abs(document.getElementById('panel').getBoundingClientRect().top)<10)
    await page.locator('.ba-header .ba-brand').click()
    await page.waitForFunction(()=>window.scrollY<3)
    await test('return-overview').click()
    await page.locator('.bi-next a[href="#examples"]').click()
    await page.waitForFunction(()=>Math.abs(document.getElementById('examples').getBoundingClientRect().top)<120)
    await page.waitForFunction(()=>{
      const photo=document.querySelector('#examples .te-stack img')
      return photo?.src.includes('/bai/work/') && photo.naturalWidth>0
        && document.querySelector('#examples .te-tags use')?.getBoundingClientRect().width>0
    })
    await page.goto(origin+path+'?proces=packing&view=engineering&utm_source=sample#przestrzen',{waitUntil:'domcontentloaded'})
    await ready()
    await page.waitForFunction(()=>document.querySelector('[data-testid=choose-workflow]')?.value==='packing')
    await page.locator('.ba-header .ba-brand').click()
    await composer.waitFor()
    await test('return-overview').click()
    await first()
    const result = new URL(page.url())
    assert.equal(result.hash,'')
    assert.equal(result.searchParams.get('utm_source'),'sample')
    assert.equal(result.searchParams.get('workflow'),'map')
    assert.equal(result.searchParams.get('view'),'engineering')
    for (const param of ['proces','example']) assert.equal(result.searchParams.has(param),false)
    await page.reload({waitUntil:'domcontentloaded'})
    await ready()
    await first()
    assert.equal(await test('canvas-engineering').getAttribute('aria-pressed'),'true')
    assert.deepEqual(network,[])
    assert.deepEqual(errors,[])
    console.log('PASS',name,'map, ten workflows, rail, focus, draft, history, board, dashboard and examples')
  }catch(e){await shot('failed');console.error(name,errors,network,page.url());throw e}
  finally{await page.close()}
}
try{
  for(const size of (process.env.WIDTHS||'390,1440').split(','))await check(+size,!!process.env.EN,!!process.env.PROJECT)
}finally{await browser.close()}
