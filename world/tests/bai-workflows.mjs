// Every guide is a standalone page as well as a chat entry point.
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
  const shot=async label=>{await p.waitForTimeout(90);if(dir)await p.screenshot({path:dir+'/'+here+'-'+label+'.png'})}
  const tq=(pl,eng)=>en?eng:pl
  const hub=base+tq('/programy-dla-firm','/en/business-software')
  const records=[]
  try{
    await p.goto(hub)
    await test('work-search').waitFor()
    const pages=await p.locator('[data-work-card]').evaluateAll(nodes=>nodes.map(n=>[n.href,n.getAttribute('data-work-card')]))
    assert.equal(pages.length,30)
    for(const [url,key] of pages){
      const response=await p.goto(url)
      assert.equal(response.status(),200)
      await test('work-sim').waitFor()
      await p.waitForTimeout(180)
      assert.equal(await p.locator('h1:visible').count(),1)
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),here+' horizontal overflow at '+url)
      if(['packaging','parcels','routes','transport'].includes(key)){
        assert.equal(await test('work-math').count(),0)
        const story=test('work-shipping')
        assert.match(await story.innerText(),/948/)
        assert.match(await story.innerText(),/46 × 35 × 26 cm/)
        assert.equal(await story.locator('a').getAttribute('href'),(en?'/en':'')+'/b-ai/#paczki')
      }else assert.equal(await test('work-math').count(),1)
      const canonical=url.replace(base,'https://bernecki.dev')
      assert.equal(await el('link[rel=canonical]').getAttribute('href'),canonical)
      const schema=await el('.work-guide script[type="application/ld+json"]').evaluate(n=>JSON.parse(n.textContent))
      const q=schema['@graph'].find(n=>n['@type']==='FAQPage')
      assert.deepEqual(await p.locator('.work-faq details').evaluateAll(ds=>ds.map(d=>[d.querySelector('summary').textContent,d.querySelector('p').textContent])),q.mainEntity.map(r=>[r.name,r.acceptedAnswer.text]))
      for(const state of ['pass','hold','check']){
        await test('trial-'+state).click()
        await p.waitForFunction(s=>document.querySelector('.work-lab').dataset.state===s,state)
        assert.ok((await test('outcome').textContent()).length>25)
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
      }
      await p.evaluate(()=>scrollTo(0,0))
      if(dir)await shot(key)
      const example=new URL(await test('work-see').getAttribute('href'),base)
      const scen=example.searchParams.get(en?'workflow':'proces')
      assert.ok(scen)
      if(!process.env.LIGHT){
        await test('work-ask').click()
        await p.waitForFunction(()=>document.querySelector('.ba-composer textarea')?.value?.length>24)
        const draft=await el('.ba-composer textarea').inputValue()
        assert.ok(draft.trim().endsWith('?'))
        assert.equal(await p.locator('.ba-answer').count(),0)
        await el('.ba-composer [type=submit]').click()
        await test('open-example').waitFor()
        const got=await test('open-example').getAttribute('data-example')
        assert.equal(got,scen,draft)
        await test('open-example').click()
        await test('choose-workflow').waitFor()
        await p.waitForFunction(s=>document.querySelector('[data-testid=choose-workflow]')?.value===s,scen)
        if(dir)await shot(key+'-flow')
      }
      records.push(key)
      console.log(here,key,'✓',scen)
    }
    assert.equal(records.length,30)
    assert.deepEqual(issues,[])
    assert.deepEqual(network,[])
  }catch(e){await shot('failed');console.error(e.message,issues,network,p.url());throw e}finally{await p.close()}
}
try{
  for(const size of (process.env.WIDTHS||'390').split(','))await run(+size,!!process.env.EN)
}finally{await browser.close()}
