// Validate gesture entry and temporary conversation storage.
import {chromium,webkit} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const base='http://127.0.0.1:'+(process.env.PORT||'3111'),dir=process.env.SHOTS
if(dir)mkdirSync(dir,{recursive:true})
const browser=await (process.env.WEBKIT==='1'?webkit:chromium).launch({executablePath:process.env.PW_EXECUTABLE_PATH||undefined})
async function run(width,en){
  const assets=[],issues=[],network=[],p=await browser.newPage({viewport:{width,height:width<360?690:width<=700?844:900},isMobile:width<=700,
    hasTouch:width<=700,reducedMotion:'reduce',locale:en?'en-GB':'pl-PL'})
  p.setDefaultTimeout(4800)
  const here=(en?'en-':'pl-')+width
  p.on('pageerror',err=>issues.push(err.message.slice(0,200)))
  p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,190))})
  await p.route('**/*',r=>{
    const u=new URL(r.request().url())
    if(u.origin!==base||r.request().method()!=='GET'||u.pathname.startsWith('/api/')){network.push(u.hostname+u.pathname);return r.abort()}
    assets.push(u.pathname)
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
    // A previous page must not overwrite the next page's selected thread
    // while finishing hydration. Changing the selection is a user action.
    await p.addInitScript(()=>{
      window.selectionWrites=[]
      for(const op of ['removeItem','setItem']){
        const original=Storage.prototype[op]
        Storage.prototype[op]=function(...args){
          if(this===sessionStorage&&args[0]==='bernecki:bai:active:1')window.selectionWrites.push(op)
          return original.apply(this,args)
        }
      }
    })
    await p.goto(route,{waitUntil:'domcontentloaded'})
    await el('.day[data-hydrated=true]').waitFor({state:'attached'})
    await p.waitForTimeout(475)
    await el('.react-flow__node-station').waitFor()
    assert.equal(await p.locator('.react-flow__node-station').count(),10)
    assert.equal(await p.locator('.react-flow__node-centre').count(),1)
    const pictures=[...new Set(assets.filter(path=>path.startsWith('/bai/work/')))]
    assert.equal(pictures.length,10,'the ten models should load once')
    assert.ok(pictures.every(path=>/^\/bai\/work\/[a-z]+-0\.webp$/.test(path)),pictures.join(', '))
    assert.deepEqual(assets.filter(path=>/AIMascotAssistant-|\/bai\/studio\/|\.mp4$|\.vtt$/.test(path)),[],
      'the gallery, videos and the portfolio assistant should stay out of the first frame')
    assert.equal(assets.includes('/bai/systems.svg'),false,'catalogue logos should wait for the catalogue')
    if (process.env.APP) {
      // The product uses ~22 scripts including shared icons in the built preview.
      const scripts=new Set(assets.filter(path=>path.startsWith('/assets/') && path.endsWith('.js')))
      assert.ok(scripts.size>0 && scripts.size<=40, 'unexpected entry script count '+scripts.size)
    }
    const pos=()=>el('#przestrzen').evaluate(n=>n.getBoundingClientRect().top)
    assert.equal(await test('product-intro').isVisible(),true)
    assert.equal(await el('.ba-composer textarea').isVisible(),false)
    const next=await test('open-chat').boundingBox()
    const frame=await el('.fc-frame').boundingBox()
    for(const node of await p.locator('.react-flow__node-station').all()){
      const box=await node.boundingBox()
      assert.ok(box.y>=frame.y-1&&box.y+box.height<next.y+1,'all ten cards are visible before scrolling')
    }
    assert.ok(next.y+next.height<p.viewportSize().height,'the workspace action must be visible without scrolling')
    assert.equal(await test('open-chat').getAttribute('href'),'#chat')
    assert.equal(await el('.bi-next').locator('a').count(),3)
    assert.ok(Math.abs(await pos())<6,'the workspace opens first')
    const transform=()=>el('.react-flow__viewport').evaluate(n=>n.style.transform)
    const initial=await transform()
    if(width>740&&!process.env.WEBKIT){
      await p.mouse.move(105,340)
      await p.mouse.wheel(0,125)
      await p.waitForTimeout(720)
      assert.ok(await pos()<-65,'one down scroll moves toward the dashboard')
      assert.equal(await transform(),initial,'normal scrolling cannot zoom the map')
      await p.mouse.wheel(0,-95)
      await p.waitForTimeout(340)
      assert.ok(await pos()>-65,'can scroll back to the top of the map')
    }else if(!process.env.WEBKIT){
      const ctx=await p.context().newCDPSession(p)
      const point=(y)=>[{x:width-25,y}]
      await ctx.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:point(409)})
      for(let y=398;y>=287;y-=8){
        await ctx.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:point(y)})
        await p.waitForTimeout(40)
      }
      await ctx.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await p.waitForTimeout(775)
      assert.ok(await pos()<-52,'one swipe moves toward the dashboard')
    }
    assert.deepEqual(await p.evaluate(()=>window.selectionWrites),[],'Loading must leave the tab selection unchanged')
    await p.evaluate(()=>scrollTo(0,0))
    await test('open-chat').click()
    await p.waitForTimeout(310)
    await test('go-space').click()
    await p.waitForTimeout(360)
    assert.ok(Math.abs(await pos())<6,'workspace action from chat lands on the map')
    await el('.ba-brand').click()
    await p.waitForTimeout(430)
    await send(tq('Obsługa reklamacji','Complaint handling'))
    const saved=await p.evaluate(()=>localStorage.getItem('bernecki:bai:history:1'))
    assert.ok(saved.includes(tq('reklamacji','Complaint')))
    const active=()=>p.evaluate(()=>sessionStorage.getItem('bernecki:bai:active:1'))
    assert.equal(await active(),JSON.parse(saved)[0].id)
    await p.reload({waitUntil:'domcontentloaded'})
    await el('.ba-answer').waitFor()
    assert.equal(await active(),JSON.parse(saved)[0].id)
    assert.deepEqual(await p.evaluate(()=>window.selectionWrites),[])
    await test('history').click()
    await test('temporary').click()
    await send(tq('Czy obsłużysz paczki? xyz-tymczasowy','Can we automate shipping? xyz-tymczasowy'))
    const serialized=()=>p.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))
    assert.equal(await active(),null)
    assert.ok(!(await serialized()).includes('xyz-tymczasowy'))
    await test('history').click()
    await shot('privacy')
    assert.ok(!(await el('.ba-history').innerText()).includes(tq('Obsługa reklamacji','Complaint handling')))
    await test('temporary').click()
    await test('history').click()
    assert.ok((await el('.ba-history').innerText()).includes(tq('Obsługa reklamacji','Complaint handling')))
    assert.equal(await p.evaluate(()=>localStorage.getItem('bernecki:bai:history:1')),saved)
    await el('.ba-history header button').click()
    await test('history').click()
    await test('temporary').click()
    await send('xyz-tymczasowy')
    await p.reload({waitUntil:'domcontentloaded'})
    await p.waitForTimeout(540)
    assert.equal(await active(),null)
    assert.ok(!(await serialized()).includes('xyz-tymczasowy'))
    assert.ok(!await el('.ba-answer').count())
    assert.deepEqual(network,[]);assert.deepEqual(issues,[])
    console.log(here,'entry and private session OK')
  }catch(e){await shot('failure');console.log(issues,network);throw e}finally{await p.close()}
}
try{
  for(const w of (process.env.WIDTHS||'1440,390').split(',').map(Number))await run(w,!!process.env.EN)
}finally{await browser.close()}
