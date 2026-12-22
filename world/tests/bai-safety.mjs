// Run against scripts/preview-bai.mjs only. Real form transport is covered by bai-contact.
import {chromium,webkit} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const base='http://127.0.0.1:'+(process.env.PORT||'3111'),dir=process.env.SHOTS
if(dir)mkdirSync(dir,{recursive:true})
const browser=await (process.env.WEBKIT==='1'?webkit:chromium).launch({executablePath:process.env.PW_EXECUTABLE_PATH||undefined})
const en=!!process.env.EN,t=(p,e)=>en?e:p
const url=base+(en?'/en':'')+(process.env.APP?'/b-ai/':'/case-studies/b-ai')
const failures=[]
try {
 for(const w of (process.env.WIDTHS||'390,1440').split(',').map(Number)){
  const mobile=w<=700
  for(const part of (process.env.ONLY?[process.env.ONLY]:['follow','recordings','draft','contact','privacy','pilot','bill'])){
   const p=await browser.newPage({viewport:{width:w,height:w<360?690:mobile?844:930},isMobile:mobile,
     hasTouch:mobile,reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(6200)
   await p.route('**/*',r=>{
     const u=new URL(r.request().url())
     if(u.origin!==base||r.request().method()!=='GET'||u.pathname.startsWith('/api/')){errors.push(u.pathname);return r.abort()}
     return r.continue()
   })
   const shot=async n=>{if(dir)await p.screenshot({path:dir+'/'+n+'-'+w+'.png'})}
   const el=s=>p.locator(s).first()
   try{
    if(part==='privacy')await p.addInitScript(()=>sessionStorage.setItem('bernecki:bai:undo:1','invalid'))
    await p.goto(url+(part==='contact'?'#contact':'#panel'))
    await el('.day[data-hydrated=true]').waitFor({state:'attached'})
    assert.equal(await p.locator('html[data-bai-preview]').count(),1)
    if(part==='pilot'){
     await p.goto(url+'#pilot')
     await el('.day[data-hydrated=true]').waitFor({state:'attached'})
     await p.getByTestId('plan-output').getByRole('button').click()
     const action=el('.day-takeaway a')
     await action.click()
     await el('.ba-contact[open]').waitFor()
     await el('.day-takeaway').waitFor({state:'hidden'})
     assert.ok(await el('.ba-contact input[type=tel]').isDisabled())
     await p.keyboard.press('Escape')
     await el('.ba-contact').waitFor({state:'hidden'})
     if(!process.env.APP){
       await p.goto(url+'#pilot')
       await el('.day[data-hydrated=true]').waitFor({state:'attached'})
     }
     await p.getByTestId('plan-output').getByRole('button').click()
     await action.click()
     await el('.ba-contact[open]').waitFor()
    }else if(part==='bill'){
     await p.goto(url+'?workflow=bill#przestrzen')
     const test=k=>p.getByTestId(k).first()
     await test('scene-action').waitFor()
     const go=async()=>{
       if(mobile)await test('focus-team').click()
       await test('scene-action').click()
       await test('prompt').waitFor()
     }
     await go()
     await test('invoice').waitFor()
     await test('prompt').fill(t('Pokaż różnice na fakturach','Show invoice discrepancies'))
     await test('try-view').click()
     await test('apply-view').click()
     assert.equal(await test('current-tiles').locator('li').count(),1)
     await el('#przestrzen').evaluate(n=>n.scrollIntoView({block:'start',behavior:'instant'}))
     await go()
     assert.equal(await test('current-tiles').locator('li').count(),1)
     await test('invoice').waitFor()
    }else if(part==='privacy'){
     await el('.ba-brand').click()
     await el('.ba-composer textarea').fill(t('Cześć B-AI','Hi B-AI'))
     await el('.ba-composer .ba-send').click()
     await el('.ba-answer').waitFor()
     const stored=await p.evaluate(()=>localStorage.getItem('bernecki:bai:history:1'))
     assert.ok(stored?.includes('B-AI'))
     assert.doesNotMatch(await el('.ba-privacy').innerText(),/temporary|tymczasowa/i)
    }else if(part==='recordings'){
     const destination=(en?'/en':'')+'/case-studies/b-ai#ekrany'
     const links=p.locator('.day-shortcuts a[href$="#ekrany"],.ba-module a[href$="#ekrany"]')
     assert.ok((await links.count())>=3)
     for(const a of await links.all())assert.equal(await a.getAttribute('href'),process.env.APP?destination:'#ekrany')
     await el('.day[data-hydrated=true]').waitFor({state:'attached'})
     const target=p.locator('.day-shortcuts>a[href$="#ekrany"]')
     await target.evaluate(a=>a.scrollIntoView({block:'center',behavior:'instant'}))
     await p.waitForFunction(()=>{const a=document.querySelector('.day-shortcuts>a');const b=a.getBoundingClientRect();return a.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))})
     await target.click()
     await p.waitForURL(base+destination,{timeout:3500}).catch(async e=>{
       console.log('Expected destination',destination,'found',p.url(),await el('#ekrany').boundingBox())
       await shot('recordings-failure')
       throw e
     })
     await p.waitForFunction(()=>{const box=document.querySelector('#ekrany')?.getBoundingClientRect();return box&&box.height>80&&box.top<innerHeight&&box.bottom>0})
    }else if(part==='contact'){
     const d=el('.ba-contact[open]')
     await d.waitFor()
     await shot('preview')
     const status=d.locator('[role=status]')
     assert.equal(await status.count(),1,'in-dialog notice before requesting contact data')
     assert.match(await status.innerText(),/prywatny|private/i)
     assert.ok(await d.locator('input[type=tel]').isDisabled())
     assert.ok(await d.locator('textarea').isDisabled())
     assert.ok(await d.locator('button[type=submit]').isDisabled())
     assert.doesNotMatch(await d.innerText(),/oddzwonimy|we.ll call/i)
     await p.keyboard.press('Escape')
     await d.waitFor({state:'hidden'})
    }else{
     const board=async()=>await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('bernecki:bai:dashboard:1'))))
     const tail=async()=>await p.evaluate(()=>JSON.parse(localStorage.getItem('bernecki:bai:history:1'))[0].messages.at(-1))
     const change=async id=>{
       if(await p.getByTestId('change-view').isVisible())await p.getByTestId('change-view').selectOption(id)
       else await el('.ba-desks button[data-job="'+id+'"]').click()
       await p.waitForFunction(role=>document.querySelector('.ba-desks button[data-job="'+role+'"]')?.getAttribute('aria-pressed')==='true',id)
     }
     await el('.ba-cards[data-shown=true]').waitFor()
     if(part==='follow'){
      const say=async q=>{
       await el('.ba-composer textarea').fill(q)
       await el('.ba-composer .ba-send').click()
       await p.waitForFunction(q=>{
         const a=JSON.parse(localStorage.getItem('bernecki:bai:history:1'))[0].messages
         return a.at(-2)?.content===q && a.at(-1)?.role==='assistant'
       },q)
      }
      await change('sales')
      await el('.ba-command').getByRole('button',{name:t('Otwórz czat','Open chat'),exact:true}).click()
      await say(t('Zmień wykres sprzedaży na niebieski','Make the sales chart blue'))
      const last=await tail()
      assert.equal(JSON.parse(last.chart).colour,'blue')
      await change('finance')
      const frozen=await board()
      assert.equal(JSON.stringify(JSON.parse(frozen['bernecki:bai:dashboard:1:finance']).cards[0]),last.chart)
      await say(t('A teraz zielony','And now green'))
      assert.deepEqual(await board(),frozen,'do not interpret pronouns across two team dashboards')
      assert.match((await tail()).content,/previous dashboard|innego działu/i)
      await say(t('Przywróć panel z ostatnich 7 dni','Reset the dashboard for the last 7 days'))
      const reset=JSON.parse((await board())['bernecki:bai:dashboard:1:finance'])
      assert.equal(reset.days,7)
      assert.deepEqual(reset.cards.map(c=>c.metric),['revenue','invoices','margin','surcharges','spend','outstanding'])
      console.log(w,part,'OK')
      assert.deepEqual(errors,[])
      continue
     }
     await el('.ba-design').click()
     const choice=s=>p.getByRole('button',{name:s,exact:true}).click()
     await choice(t('Jeszcze nie wiem','I’m not sure yet'))
     await choice(t('Pytania bez odpowiedzi','Unanswered questions'))
     await el('.ba-proposal').waitFor()
     assert.equal((await tail()).proposedFor,'owner')
     await change('sales')
     const saved=await board()
     const send=async q=>{
       await el('.ba-composer textarea').fill(q)
       await el('.ba-composer .ba-send').click()
       await p.waitForFunction(q=>{
         const a=JSON.parse(localStorage.getItem('bernecki:bai:history:1'))[0].messages
         return a.at(-2)?.content===q && a.at(-1)?.role==='assistant'
       },q)
     }
     await send(t('Zielony','Green'))
     assert.equal((await tail()).proposedFor,'owner','editing a draft must preserve its original team')
     assert.equal((await tail()).proposal.colour,'mint')
     assert.ok(await el('.ba-proposal .ba-light').isDisabled())
     await p.reload()
     await el('.ba-proposal').waitFor()
     assert.equal((await tail()).proposedFor,'owner')
     assert.ok(await el('.ba-proposal .ba-light').isDisabled())
     await el('.ba-composer textarea').fill(t('Zapisz wykres','Save chart'))
     await el('.ba-composer .ba-send').click()
     await p.waitForFunction(()=>/Zarząd|Owner/.test(JSON.parse(localStorage.getItem('bernecki:bai:history:1'))[0].messages.at(-1)?.content))
     assert.deepEqual(await board(),saved,'typed confirmation cannot bypass the team check')
     assert.equal((await tail()).proposedFor,'owner')
     await change('owner')
     await el('.ba-proposal .ba-light').click()
     await p.waitForFunction(()=>JSON.parse(localStorage.getItem('bernecki:bai:history:1'))[0].messages.at(-1)?.board)
     const updated=await board()
     assert.equal(saved['bernecki:bai:dashboard:1:sales'],updated['bernecki:bai:dashboard:1:sales'])
     assert.notEqual(saved['bernecki:bai:dashboard:1'],updated['bernecki:bai:dashboard:1'])
    }
    assert.deepEqual(errors,[])
    console.log(w,part,'OK')
   }catch(e){failures.push(w+' '+part+': '+e.stack.slice(0,800))}
   finally{await p.close()}
  }
 }
}finally{await browser.close()}
assert.deepEqual(failures,[])
