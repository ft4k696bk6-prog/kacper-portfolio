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
  const visible=async id=>assert.ok(await test(id).evaluate(node=>{
    const r=node.getBoundingClientRect()
    return r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight &&
      node.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
  }),id+' must be reachable on entry')
  const first=async()=>{
    await test('product-intro').waitFor()
    assert.equal(await composer.isVisible(),false)
    await visible('open-chat')
    await visible('go-space')
    assert.equal(await page.locator('h1').count(),1)
    assert.equal(await page.locator('.ba-mark').count(),1)
    assert.equal(await page.locator('.bi-next a').count(),3)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  }
  const example=width<700?'packing':'quote'
  try{
    await page.goto(origin+path,{waitUntil:'domcontentloaded'})
    await ready()
    await first()
    await shot('start')
    for(const key of ['bill','quote','cases','packing',example]){
      await test('preview-'+key).click()
      assert.equal(await test('preview-'+key).getAttribute('aria-pressed'),'true')
      assert.equal(await test('preview-task').locator('img').getAttribute('src'),'/bai/work/'+key+'-0.webp')
      assert.equal(await page.locator('.ba-answer').count(),0)
    }
    await page.waitForTimeout(motion?960:120)
    await shot('pick')
    assert.equal(await test('choose-workflow').count(),0,'preview tabs must not mount the workflow canvas')
    assert.equal(await page.evaluate(()=>localStorage.getItem('bernecki:bai:history:1')),null)
    assert.equal(new URL(page.url()).searchParams.get('example'),example)
    assert.equal(await page.locator('.ba-header .ba-locale').first().getAttribute('href'),
      (en?'':'/en')+(project?'/case-studies/b-ai':'/b-ai/')+'?example='+example)
    for (const language of [!en, en]) {
      await page.locator('.ba-header .ba-locale').first().click()
      await page.waitForFunction(lang => document.documentElement.lang === lang,language ? 'en':'pl')
      await ready()
      await page.waitForFunction(example=>document.querySelector('[data-testid=preview-'+example+']')?.getAttribute('aria-pressed')==='true',example)
      await first()
    }
    await test('open-chat').click()
    await composer.waitFor()
    assert.equal(new URL(page.url()).hash,'#chat')
    const draft=en?'A quote for 12 parcels':'Wycena 12 paczek'
    await composer.fill(draft)
    await test('return-overview').click()
    await first()
    await test('open-chat').click()
    await composer.waitFor()
    assert.equal(await composer.inputValue(),draft)
    await page.goBack()
    await first()
    assert.equal(await test('preview-'+example).getAttribute('aria-pressed'),'true')
    await test(width<700?'go-space':'preview-task').click()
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
    assert.equal(result.searchParams.get('example'),'packing')
    for (const param of ['proces','workflow','view']) assert.equal(result.searchParams.has(param),false)
    await page.reload({waitUntil:'domcontentloaded'})
    await ready()
    await first()
    assert.equal(await test('preview-packing').getAttribute('aria-pressed'),'true')
    assert.deepEqual(network,[])
    assert.deepEqual(errors,[])
    console.log('PASS',name,'intro, four tasks, draft, history, board, dashboard and examples')
  }catch(e){await shot('failed');console.error(name,errors,network,page.url());throw e}
  finally{await page.close()}
}
try{
  for(const size of (process.env.WIDTHS||'390,1440').split(','))await check(+size,!!process.env.EN,!!process.env.PROJECT)
}finally{await browser.close()}
