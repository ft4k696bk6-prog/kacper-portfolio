// Real browser checks for applying themes without resetting filters or replacing
// arbitrary widgets. This suite is for the isolated preview, not production.
import {chromium,webkit} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const base='http://127.0.0.1:'+(process.env.PORT||'3111'),dir=process.env.SHOTS
if(dir)mkdirSync(dir,{recursive:true})
const browser=await (process.env.WEBKIT==='1'?webkit:chromium).launch({executablePath:process.env.PW_EXECUTABLE_PATH||undefined})
const url=base+(process.env.EN?'/en':'')+(process.env.APP?'/b-ai/':'/case-studies/b-ai')
const problems=[]
try{
for(const width of (process.env.WIDTHS||'390,1440').split(',').map(Number)){
 const p=await browser.newPage({viewport:{width,height:width<360?690:width<=700?844:900},isMobile:width<=700,
   hasTouch:width<=700,reducedMotion:'reduce'})
 const issues=[]
 p.setDefaultTimeout(5600)
 p.on('pageerror',err=>issues.push(err.message))
 await p.route('**/*',r=>{
   const u=new URL(r.request().url())
   if(u.origin!==base||r.request().method()!=='GET'||u.pathname.startsWith('/api/')){issues.push(u.pathname);return r.abort()}
   return r.continue()
 })
 const test=k=>p.getByTestId(k).first(), el=s=>p.locator(s).first()
 const key='bernecki:bai:dashboard:1'
 const board=()=>p.evaluate(n=>JSON.parse(localStorage.getItem(n)),key)
 const shot=async n=>{if(dir)await p.screenshot({path:dir+'/'+n+'-'+width+'.png'})}
 const fixtures=['messages','parcels','contracts','revenue','wallet','custom','bookings','parcels']
   .map((metric,i)=>({metric,id:10+i,name:'Widget '+(i+1),colour:'rose',style:'bars',size:i===1?'small':'large',part:i===1?2:0,total:177+i}))
 try{
  await p.goto(url+'#panel')
  await el('.ba-cards[data-shown=true]').waitFor()
  for (const phase of ['keep','duplicate','replace','add','still','malformed']) {
   try {
    const data={days:7,cards:fixtures.slice(0,phase==='add'||phase==='keep'?6:8)}
    await p.evaluate(([key,board])=>localStorage.setItem(key,JSON.stringify(board)),[key,data])
    if(phase==='malformed'){
     await p.evaluate(()=>{
       localStorage.setItem('bernecki:bai:history:1',JSON.stringify([{id:'stale',title:'Inbox',updated:1,messages:[{role:'assistant',content:'hello',choices:'bad data'}]}]))
       sessionStorage.setItem('bernecki:bai:active:1','stale')
     })
     // Delay measurement to reproduce a reader focusing the chat while
     // the workflow in the link is still loading. Release it after focus.
     await p.addInitScript(()=>{
       const obs=new MutationObserver(()=>{
         if(!document.head)return
         obs.disconnect()
         const gate=document.createElement('style')
         gate.id='hold-canvas'
         gate.textContent='.fc-frame { display:none!important }'
         document.head.appendChild(gate)
       })
       obs.observe(document,{subtree:true,childList:true})
     })
     await p.goto(url+'?workflow=bill#przestrzen')
     await el('.fc-composer :is(input,textarea)').focus()
     await el('.fc-last').waitFor()
     await p.waitForFunction(()=>document.querySelector('.fc-last')?.innerText.includes('hello'))
     assert.equal(await p.locator('.fc-frame .react-flow').count(),0)
     await p.evaluate(()=>document.querySelector('#hold-canvas')?.remove())
     await p.waitForFunction(()=>document.querySelector('[data-testid=choose-workflow]')?.value==='bill')
     await el('.fc-frame .react-flow__node').waitFor()
     assert.ok(await el('.fc-last').isVisible(),'Finishing a deep link must keep a newly opened conversation visible')
     assert.ok((await el('.fc-last').innerText()).includes('hello'))
     assert.equal(await p.evaluate(()=>sessionStorage.getItem('bernecki:bai:active:1')),'stale')
     console.log(width,phase,'OK')
     continue
    }
    await p.reload()
    await el('.ba-cards[data-shown=true]').waitFor()
    await p.waitForFunction(()=>document.querySelector('.ba-cards')?.innerText.includes('Widget 2'))
    await test('open-gallery').click()
    await test('gallery').waitFor()
    if(phase==='still'){
      await el('.ba-ga-search input').fill('loading-state')
      await el('.ba-ga-grid [data-loading=true]').waitFor()
      assert.equal(await p.locator('.ba-ga-grid [data-loading=true]:not([data-still=true])').count(),0)
      assert.ok(await p.locator('.ba-ga-grid .ba-static-loading').count()>0)
      await shot('reduced')
      console.log(width,phase,'OK')
      continue
    }
    const metric=['keep','duplicate'].includes(phase)?'parcels':'claims'
    await el('.ba-ga-top select').selectOption(metric)
    const choice=el('button[data-variant]:enabled')
    const variant=await choice.getAttribute('data-variant')
    await choice.click()
    assert.deepEqual(await board(),data)
    if(phase==='duplicate'||phase==='replace'){
      await test('gallery-targets').waitFor()
      assert.equal(await test('gallery-targets').getByRole('button').count(),phase==='replace'?8:2)
      await shot(phase)
      await el('[data-apply-to="'+(phase==='duplicate'?17:13)+'"]').click()
    }
    const target=phase==='duplicate'?7:phase==='keep'?1:phase==='replace'?3:6
    await el('.ba-editor[open]').waitFor()
    await el('.ba-editor button[type=submit]').click()
    await el('.ba-editor[open]').waitFor({state:'hidden'})
    const next=await board()
    assert.equal(next.cards.length,data.cards.length+(phase==='add'?1:0))
    assert.equal(next.days,data.days)
    const card=next.cards[target]
    assert.equal(card.metric,metric)
    assert.equal(card.variant,variant)
    if(phase==='duplicate'||phase==='keep')assert.deepEqual(card,{...data.cards[target],style:card.style,variant})
    assert.deepEqual(next.cards.filter((_,i)=>i!==target),data.cards.filter((_,i)=>i!==target))
    console.log(width,phase,'OK')
   }catch(e){problems.push([width,phase,e.stack.slice(0,525)])}
  }
 }finally{await p.close()}
 assert.deepEqual(issues,[])
}
}finally{await browser.close()}
assert.deepEqual(problems,[])
