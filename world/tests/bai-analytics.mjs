// Simulate the canonical host completely offline. No external hits or real leads.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { resolve, sep } from 'node:path'
import { existsSync } from 'node:fs'

const browser=await chromium.launch({executablePath:process.env.CHROME || '/usr/bin/chromium', args:['--disable-webgl']})
const origin='https://bernecki.dev'
const root=resolve('dist') + sep
try {
  for (const en of [false,true]) {
    const page=await browser.newPage({viewport:en?{width:1440,height:900}:{width:390,height:844},reducedMotion:'reduce'})
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    const ga=[]
    await page.context().setOffline(true)
    await page.route('**/*',route=>{
      const url=new URL(route.request().url())
      if(url.hostname==='www.googletagmanager.com'){
        ga.push(url.pathname)
        return route.fulfill({contentType:'text/javascript',body:''})
      }
      if(url.origin!==origin||route.request().method()!=='GET'||url.pathname.startsWith('/api/'))return route.abort()
      let path=resolve(root,'.'+url.pathname)
      if(existsSync(path+'/index.html'))path+='/index.html'
      return path.startsWith(root)&&existsSync(path)?route.fulfill({path}):route.fulfill({status:404,body:''})
    })
    page.setDefaultTimeout(7500)
    const loc=s=>page.locator(s)
    const path=(en?'/en':'')+'/b-ai/'
    const read=()=>page.evaluate(()=>(window.dataLayer||[]).filter(row=>row[0]==='event').map(row=>[row[1],row[2]]))
    const settings=()=>page.getByRole('button',{name:'Cookies',exact:true}).click()
    await page.goto(origin+path+'?ignore=private_query')
    await loc('.ba-consent').waitFor()
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+(en?'en':'pl')+'-consent.png'})
    assert.deepEqual(ga,[])
    await loc('.ba-consent button').first().click()
    await page.reload()
    await loc('.ba-mark canvas[data-ready]').waitFor()
    assert.equal(await loc('.ba-consent').count(),0)
    assert.deepEqual(ga,[])
    await settings()
    await loc('.ba-consent button').last().click()
    await page.waitForFunction(()=>window.dataLayer?.some(row=>row[1]==='page_view'))
    assert.equal(ga.filter(url=>url==='/gtag/js').length,1)
    await loc('.ba-header .ba-brand').click()
    await loc('.ba-composer textarea').fill(en?'Thanks':'Dziękuję')
    await loc('.ba-send').click()
    await loc('.ba-answer').waitFor()
    await loc('.ba-header .ba-light').click()
    await loc('.ba-contact[open] input[type=tel]').fill('123456789')
    await page.keyboard.press('Escape')
    await loc('#panel').evaluate(e=>e.scrollIntoView({behavior:'instant'}))
    await page.waitForFunction(()=>window.dataLayer?.some(row=>row[1]==='bai_dashboard_view'))
    const events=await read()
    for(const name of ['page_view','bai_contact_open','bai_chat_start','bai_message','bai_dashboard_view']){
      assert.equal(events.filter(([label,data])=>label===name&&data.page_path===path).length,1,name)
    }
    assert.doesNotMatch(JSON.stringify(events),/Dziękuję|Thanks|123456789|private_query|generate_lead/)
    await settings()
    await loc('.ba-consent button').first().click()
    await loc('.ba-header .ba-light').click()
    assert.deepEqual(await read(),events)
    assert.deepEqual(errors,[])
    console.log(path,events.map(([label])=>label))
    await page.close()
  }
}finally{await browser.close()}
