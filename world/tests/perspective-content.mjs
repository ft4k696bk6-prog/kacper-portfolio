import { chromium, webkit, devices } from 'playwright'
import { strict as assert } from 'node:assert'
import { existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const mobile=!!process.env.MOBILE, en=!!process.env.EN, output=process.env.SHOTS
const home = en ? '/en/' : '/'
const origin = 'https://preview.test'
const browser = mobile ? await webkit.launch() : await chromium.launch({executablePath:'/usr/bin/chromium', args:['--disable-webgl']})
const page = await browser.newPage({
  ...(mobile?devices['iPhone 14']:{}), deviceScaleFactor:1, reducedMotion:'reduce',
  viewport:mobile ? {width:Number(process.env.PHONE_WIDTH || 390),height:844} : {width:1440,height:900}
})
page.setDefaultTimeout(18000)
const errors=[]
let root=process.env.BEFORE || 'dist'
page.on('pageerror', e => errors.push(e.message))
await page.addInitScript(()=>localStorage.setItem('site-cookie-consent','rejected'))
await page.route('**/*',r=>{
  const u=new URL(r.request().url())
  if(u.origin!==origin)return r.abort()
  let path=join(root,u.pathname)
  if(existsSync(join(path,'index.html')))path=join(path,'index.html')
  if(!existsSync(path)){errors.push(path);return r.abort()}
  return r.fulfill({path})
})
if(output)mkdirSync(output,{recursive:true})
const shot=async label=>{if(output)await page.screenshot({path:join(output,label+'.jpg'),quality:92})}
const click=selector=>mobile?page.tap(selector):page.click(selector)
const pause=async()=>page.waitForTimeout(225)
const visible=selector=>page.waitForSelector(selector,{state:'visible'})
const jump=async selector=>{
  await page.locator(selector).first().evaluate(n=>n.scrollIntoView({block:'start'}))
  await pause()
}
const ready=async()=>{
  await page.goto(origin+home)
  await page.waitForFunction(()=>document.querySelector('.client-loop-track')?.style.transform)
  await page.evaluate(async()=>document.fonts.ready.then(()=>true))
  await pause()
  return page.evaluate(()=>[document.documentElement.scrollHeight,document.querySelector('footer')?.offsetHeight])
}
const checkWidth=async()=>{
  const delta=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  assert.equal(delta,0,'Horizontal overflow '+page.url())
}
try{
  if(process.env.BEFORE){
    console.log('before, body and footer',await ready())
    root='dist'
  }
  console.log('after, body and footer',await ready())
  await checkWidth()
  await page.evaluate(()=>{window.firstPortrait=document.querySelector('.portrait')})
  assert.equal(await page.locator('#blog,#guides,#tools,#technical-profile').count(),0)
  assert.equal(await page.locator('#opinie article').count(),6)
  assert.equal(await page.locator('footer nav a').count(),4)
  assert.equal(await page.locator('a svg.lucide-arrow-up-right,a svg.lucide-external-link').count(),0)
  await shot('business')
  await jump('#opinie')
  await shot('opinions')
  if(mobile){
    await click('#opinie button:nth-child(3)')
    await page.waitForSelector('#opinie button:nth-child(3)[aria-pressed=true]')
  }
  await jump('#contact')
  await shot('contact-end')
  const social=page.locator('#contact .brand-links a')
  assert.deepEqual(await social.allTextContents(),['','','',''])
  assert.deepEqual(await social.evaluateAll(links=>links.map(a=>a.ariaLabel)),['GitHub','LinkedIn','Facebook','Instagram'])
  const pos=await page.evaluate(()=>scrollY)
  await click('#contact .book-call')
  await visible('dialog[data-kind=booking]')
  await pause()
  await shot('booking')
  await page.goBack()
  await pause()
  assert.equal(await page.evaluate(()=>scrollY),pos)
  await page.evaluate(()=>scrollTo(0,0))
  await click('.perspectives a:nth-child(2)')
  await visible('#technical-projects')
  await pause()
  await shot('engineering')
  await checkWidth()
  assert(await page.evaluate(()=>window.firstPortrait===document.querySelector('.portrait')))
  assert.equal(await page.locator('footer nav a').count(),3)
  assert.equal(await page.locator('footer a[href*=blog],footer a[href*=cennik]').count(),0)
  await click('.menu-toggle')
  await visible('.directory')
  await shot('engineering-menu')
  await visible('.directory-panel:not([inert])')
  assert.equal(await page.locator('dialog[open]').count(),0)
  const directoryLinks=['#cv','express/','technical/','#technical-projects','#architecture','#engineering-map',
    '#playground','#experience','#open-source','#certifications'].map(path=>home+'engineering/'+path)
  assert.deepEqual(await page.locator('.directory-group a').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href'))),directoryLinks)
  assert.equal(await page.locator('.directory .directory-mail').getAttribute('href'),en ? '/en/contact' : '/kontakt')
  await click('.directory a[href$="#cv"]')
  await page.waitForURL(/#cv$/)
  await pause()
  await shot('profile')
  await click('.menu-toggle')
  await click('.directory a[href$="#architecture"]')
  await visible('#architecture details[open]')
  await pause()
  await shot('architecture')
  const offset=await page.evaluate(()=>document.querySelector('#architecture').getBoundingClientRect().top-document.querySelector('.site-nav').getBoundingClientRect().bottom)
  assert(offset>=0&&offset<42,'anchor covered by navigation, offset '+offset)
  await checkWidth()
  assert.match(await page.locator('#hero-title').innerText(),/AI & Systems\s+Implementation Engineer/i)
  const tech = await page.locator('#collaborations a.tech-slot[tabindex="0"]').allTextContents()
  for (const name of ['OpenAI','Codex','Claude','Anthropic','OpenRouter','MCP']) assert(tech.includes(name),name)
  const inspect='#architecture .eng-scenario'
  const center=async sel=>{
    await page.locator(sel).first().evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}))
    await page.waitForTimeout(80)
  }
  for(const [i,n] of [7,8,12,6,6,8].entries()) {
    const selector='#architecture .eng-select button:nth-child('+(i+1)+')'
    await center(selector)
    await click(selector)
    await visible(selector+'[aria-pressed=true]')
    assert.equal(await page.locator('#architecture .eng-flow li').count(),n)
    assert.equal(await page.locator(inspect+' button:first-child[aria-pressed=true]').count(),1)
    if(i===3) {
      const flow=await page.locator('#architecture .eng-flow').innerText()
      assert.match(flow,/One CRM case|Jedna sprawa w CRM/i)
      assert.match(flow,/Staff review|Decyzja pracownika/i)
      assert.match(flow,/Service dashboard|Panel obsługi/i)
    }
    if(i===1||i===3){
      await jump('#architecture .eng-diagram')
      await shot(i===1?'cardevo':'b-ai')
    }
    const panels=new Set()
    for(const j of [1,2,3]){
      const button=inspect+' button:nth-child('+j+')'
      await center(button)
      await click(button)
      await visible(button+'[aria-pressed=true]')
      panels.add(await page.locator(inspect+' p:visible').innerText())
    }
    assert.equal(panels.size,3)
    await checkWidth()
  }
  const goAction=async(index=1)=>{
    const selector='#playground .play-actions button:nth-child('+index+')'
    await center(selector)
    await click(selector)
    await page.waitForTimeout(90)
  }
  const outcomes=()=>page.locator('#playground .play-csv li').evaluateAll(nodes=>nodes.map(n=>n.dataset.result))
  await goAction()
  assert.deepEqual(await outcomes(),['added','added','skipped'])
  await goAction()
  await goAction()
  assert.deepEqual(await outcomes(),['skipped','skipped','skipped'])
  assert.match(await page.locator('#playground .play-fields').innerText(),/2 → 2/)
  await checkWidth()
  await jump('#playground')
  await shot('retry')
  await goAction()
  await goAction(2)
  assert.deepEqual(await outcomes(),['cancelled','error','cancelled'])
  assert.match(await page.locator('#playground .play-fields').innerText(),/0 → 0/)
  await checkWidth()
  const byName='.eng-row button:has-text("Anthropic")'
  await center(byName)
  await click(byName)
  await visible(byName+'[aria-pressed=true]')
  const evidence=await page.locator('.eng-evidence:visible').innerText()
  assert.match(evidence,/Anthropic · Claude/)
  assert.match(evidence,/Wypróbuj B-AI|Try B-AI/)
  assert.doesNotMatch(evidence,/prototyp/i)
  await jump('#map')
  await shot('ai-map')
  await checkWidth()
  await click('.menu-toggle')
  await click('.directory a[href$="#certifications"]')
  await page.waitForURL(/#certifications$/)
  await pause()
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('.eng-certificates img')).filter(i=>i.naturalWidth>300).length===2)
  await page.locator('.eng-certificates img').evaluateAll(nodes=>Promise.all(nodes.map(img=>img.decode())))
  await pause()
  await shot('certificates')
  await jump('#technical-projects')
  assert.equal(await page.locator('.eng-card').count(),6)
  await click('.eng-card[data-project="interactive-portfolio"]')
  await visible('.eng-world-gallery')
  assert.equal(await page.locator('dialog[open]').count(),0)
  assert.equal(new URL(page.url()).pathname,home+'engineering/interactive-portfolio/')
  const article=page.locator('.portfolio-detail:not([hidden]) .direct-case')
  assert.equal(await article.locator('h1').textContent(),'The Final Core')
  assert.match(await article.innerText(), /Systems United/i)
  assert.equal(await article.locator('a[href="/final/"]').first().getAttribute('target'),null)
  await pause()
  await shot('world-case')
  for (const [i,id] of ['final-core-astra.webp','final-core-mission.jpg','final-core-vision.jpg'].entries()){
    await click('.eng-world-gallery button:nth-child('+(i+1)+')')
    await page.waitForFunction(id=>{ const img=document.querySelector('.eng-world-gallery img');return img.src.endsWith('/images/projects/'+id)&&img.naturalWidth===1600 },id)
  }
  assert((await article.locator('.eng-flow li').count())>=6)
  await jump('.direct-case .eng-process')
  await shot('flow')
  assert(await article.evaluate(dialog=>dialog.scrollWidth<=dialog.clientWidth+1))
  await page.goBack()
  await page.waitForSelector('.portfolio-home:not([hidden])')
  assert(await page.locator('#architecture details').evaluate(n=>n.open))
  await checkWidth()
  assert.deepEqual(errors,[])
  console.log('PASS',mobile?'WebKit':'Chromium',en?'en':'pl')
} catch(error) {
  console.error(page.url(), errors)
  await shot('failed')
  throw error
} finally { await browser.close() }
