import { chromium } from 'playwright'
import { strict as assert } from 'node:assert'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium', args:['--disable-webgl']})
const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
page.setDefaultTimeout(22000)
const errors=[]
const origin='https://portfolio.test'
page.on('pageerror', e=>errors.push(e.message))
page.on('console', m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
await page.addInitScript(()=>{ if(window===window.top)localStorage.setItem('site-cookie-consent','rejected') })
await page.route('**/*',async r=>{
 const url=new URL(r.request().url())
 if(url.origin!==origin)return r.abort()
 let file=join('dist',url.pathname)
 if(existsSync(join(file,'index.html')))file=join(file,'index.html')
 if(!existsSync(file)){errors.push(file);return r.abort()}
 return r.fulfill({path:file})
})
try {
 for(const path of ['/narzedzia/kalkulator-vat','/en/tools/vat-calculator','/pakiety','/en/packages','/en/case-studies/starcars','/poradniki/ai-analiza-marzy-hurtownia','/en/guides/api-conditional-etag-412','/kontakt','/en/contact']){
  const result=await page.goto(origin+path)
  assert.equal(result.status(),200)
  await page.waitForFunction(()=>document.querySelector('.site-nav') && history.state?.bw)
  await page.waitForTimeout(380)
  assert.equal(await page.locator('h1:visible').count(),1)
  assert.equal(await page.locator('.bw-recovery').count(),0)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
  if(path.includes('vat')){
    const input=page.locator('#vat-calculator-input')
    await input.fill('2000')
    await page.waitForFunction(()=>document.querySelector('#vat-calculator-input').closest('section').textContent.replace(/[\s,]/gu,'').includes('2460'))
  }
  if(path==='/pakiety' || path==='/en/packages'){
    const a=page.locator('main a[href*="?"][href*="service="], main a[href*="usluga="]').first()
    await a.click()
    await page.locator('dialog[open] [aria-pressed=true]').first().waitFor()
    const handoff=new URL(await page.locator('dialog[open] a.cp-primary').getAttribute('href'))
    assert.equal(handoff.origin,'https://bernecki.dev')
    assert(handoff.searchParams.has(path==='/pakiety'?'usluga':'service'))
    await page.goBack()
    await page.waitForSelector('dialog[open]',{state:'detached'})
    assert.equal(page.url(),origin+path)
  }
  console.log(path,await page.title(),errors.slice(-1))
 }
 assert.deepEqual(errors,[])
} finally{await browser.close()}
