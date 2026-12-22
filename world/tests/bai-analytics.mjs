// Simulate the canonical host completely offline. No external hits or real leads.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { resolve, sep } from 'node:path'
import { existsSync } from 'node:fs'

const browser=await chromium.launch({executablePath:process.env.CHROME || '/usr/bin/chromium', args:['--disable-webgl']})
const origin='https://bernecki.dev'
const root=resolve('dist') + sep
try {
  for (const project of [false,true]) for (const en of [false,true]) {
    const page=await browser.newPage({viewport:en?{width:1440,height:900}:{width:390,height:844},reducedMotion:'reduce'})
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    const ga=[],insights=[]
    await page.context().setOffline(true)
    await page.route('**/*',route=>{
      const url=new URL(route.request().url())
      if(url.hostname==='www.googletagmanager.com'){
        ga.push(url.pathname)
        return route.fulfill({contentType:'text/javascript',body:''})
      }
      if(url.origin===origin&&url.pathname==='/_vercel/insights/script.js'){
        insights.push(url.pathname)
        return route.fulfill({contentType:'text/javascript',body:''})
      }
      if(url.origin!==origin||route.request().method()!=='GET'||url.pathname.startsWith('/api/'))return route.abort()
      let path=resolve(root,'.'+url.pathname)
      if(existsSync(path+'/index.html'))path+='/index.html'
      return path.startsWith(root)&&existsSync(path)?route.fulfill({path}):route.fulfill({status:404,body:''})
    })
    page.setDefaultTimeout(7500)
    const loc=s=>page.locator(s)
    const path=(en?'/en':'')+(project?'/case-studies/b-ai':'/b-ai/')
    const read=()=>page.evaluate(()=>(window.dataLayer||[]).filter(row=>row[0]==='event').map(row=>[row[1],row[2]]))
    const settings=()=>page.getByRole('button',{name:'Cookies',exact:true}).click()
    await page.goto(origin+path+'?proces=cases#przestrzen')
    await loc('.ba-consent').waitFor({state:'attached'})
    await loc('[data-testid=choose-workflow]').waitFor()
    await page.evaluate(()=>document.fonts.ready)
    assert.ok(Math.abs((await loc('#przestrzen').boundingBox()).y)<5,'fresh consent must not displace workflow links')
    await page.goto(origin+path+'?ignore=private_query')
    const tap=key=>page.getByTestId(key).first().click()
    await loc('.ba-consent').waitFor()
    await loc('.react-flow__node-station').first().waitFor()
    await tap('station-bill')
    await loc('.bi-rail').waitFor()
    assert.deepEqual(await read(),[])
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+(project?'case-':'')+(en?'en':'pl')+'-consent.png'})
    assert.deepEqual(ga,[])
    assert.deepEqual(insights,[])
    await loc('.ba-consent button').first().click()
    await page.reload()
    await loc('.bi-stage[data-workflow=bill] .ba-mark canvas[data-ready]').waitFor()
    assert.equal(await loc('.ba-consent').count(),0)
    assert.deepEqual(ga,[])
    assert.deepEqual(insights,[])
    await settings()
    await loc('.ba-consent button').last().click()
    await page.waitForFunction(()=>window.dataLayer?.some(row=>row[1]==='page_view'))
    assert.equal(ga.filter(url=>url==='/gtag/js').length,1)
    if (project) await page.waitForFunction(()=>!!document.querySelector('script[src="/_vercel/insights/script.js"]'))
    await tap('company-map')
    assert.equal((await read()).some(([name])=>name==='bai_workflow_open'),false)
    await tap('clear-group')
    await tap('open-chat')
    await loc('.ba-composer textarea').fill(en?'Thanks':'Dziękuję')
    await loc('.ba-send').click()
    await loc('.ba-answer').waitFor()
    await loc('.ba-header .ba-light').click()
    await loc('.ba-contact[open] input[type=tel]').fill('123456789')
    await page.keyboard.press('Escape')
    await tap('return-overview')
    await tap('station-cases')
    await page.waitForFunction(()=>window.dataLayer?.some(row=>row[1]==='bai_canvas_view'))
    await page.getByTestId('sample-team').first().waitFor()
    if(!en)await tap('focus-client')
    await tap('service-open')
    await tap('part-outlet')
    await tap('symptom-0')
    await tap('service-save')
    await page.getByTestId('service-confirmed').waitFor()
    await page.keyboard.press('Escape')
    await tap('module-packing')
    await tap('flow-play')
    await tap('company-map')
    await tap('station-bill')
    await tap('canvas-engineering')
    await tap('pin-menu')
    await tap('pin-1')
    await tap('to-dashboard')
    await tap('open-gallery')
    await page.getByTestId('gallery').waitFor()
    await page.keyboard.press('Escape')
    await loc('dialog[open]').waitFor({state:'hidden'})
    await page.waitForFunction(()=>window.dataLayer?.some(row=>row[1]==='bai_dashboard_view'))
    // A scroll across the section boundary, or returning to the same section,
    // should not create multiple funnel entries in a single page visit.
    for(const id of ['przestrzen','panel']){
      await loc('#'+id).evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}))
      await loc('.ba-top[data-section='+id+']').waitFor({state:'attached'})
      await page.waitForTimeout(600)
    }
    const events=await read()
    const visits={
      bai_intro_chat:['hero'],bai_intro_select:['packing'],bai_intro_explore:['cases','bill'],
      bai_group_play:[undefined],bai_group_open:['packing','bill'],
      bai_workflow_open:['cases','packing','bill'],bai_map_open:[undefined,undefined]
    }
    for (const [id,expected] of Object.entries(visits)) {
      const entries=events.filter(([label])=>label===id)
      assert.deepEqual(entries.map(row=>row[1].content_id),expected,id)
      assert.ok(entries.every(row=>row[1].page_path===path))
    }
    for(const name of ['page_view','bai_contact_open','bai_chat_start','bai_message','bai_dashboard_view',
      'bai_canvas_view','bai_technical_view','bai_chart_pin','bai_gallery_open','bai_service_view','bai_service_note']){
      assert.equal(events.filter(([label,data])=>label===name&&data.page_path===path).length,1,name)
    }
    assert.doesNotMatch(JSON.stringify(events),/Dziękuję|Thanks|123456789|private_query|generate_lead|outlet|symptom|RMA-024|wylewka|spout/i)
    await settings()
    await loc('.ba-consent button').first().click()
    await loc('.ba-header .ba-light').click()
    assert.deepEqual(await read(),events)
    assert.deepEqual(errors,[])
    console.log(path,events.map(([label])=>label))
    await page.close()
  }
}finally{await browser.close()}
