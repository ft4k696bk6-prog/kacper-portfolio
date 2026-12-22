// Public landing only. Intercept every enquiry and never send a test lead.
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { playURL } from './fixture.mjs'

const browser = process.env.WEBKIT
  ? await webkit.launch({ executablePath: process.env.WK_PATH })
  : await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--disable-webgl'] })
const errors = []
async function check(width, height, en) {
  const page = await browser.newPage({ viewport: {width,height}, hasTouch: width < 701, isMobile: width < 701,
    reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce', locale: en ? 'en-GB' : 'pl-PL' })
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(11000)
  const base = new URL(await playURL(page)).origin
  const path = en ? '/en/b-ai/' : '/b-ai/'
  const actions = []
  let retry = width === 390
  await page.route('**/api/b-ai', r => r.abort())
  await page.route('**/api/contact/**', async r => {
    const req = r.request()
    assert.ok(req.url().includes('/api/contact/send?guided=1'))
    if (req.method() === 'GET') return r.fulfill({ json:{nonce:'1'.repeat(32),signature:'0'.repeat(64),difficulty:14,expiresAt:Date.now()+60000} })
    const body = req.postDataJSON()
    actions.push(body)
    if (retry && body.phase === 'details') { retry=false; return r.fulfill({status:503,json:{ok:false}}) }
    return r.fulfill({json:{ok:true,saved:true}})
  })
  const loc = s => page.locator(s)
  const modal = loc('dialog.ba-contact[open]')
  const shot = async name => {
    if(process.env.MOTION) await page.waitForTimeout(650)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
    if(await modal.count()) {
      assert.equal(await modal.evaluate(e=>e.scrollWidth > e.clientWidth+1),false)
      assert.equal(await modal.locator('h2').innerText(),en?'Contact':'Kontakt')
    }
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+width+(en?'-en-':'-pl-')+name+'.png'})
  }
  await page.goto(base+path+'#panel')
  await page.waitForSelector('.ba-cards[data-shown=true]')
  await page.evaluate(()=>document.fonts.ready)
  const state = () => page.evaluate(()=>localStorage.getItem('bernecki:bai:dashboard:1'))
  const original = await state()
  const brand = loc('.ba-header .ba-brand')
  await brand.click()
  await page.waitForFunction(()=>window.scrollY<3)
  assert.equal(page.url(),base+path+'#chat')
  assert.equal(await loc('.ba-composer textarea').isVisible(),true)
  assert.equal(await page.getByTestId('product-intro').count(),0)
  await shot('home')
  assert.equal(await loc('.ba-header .ba-light svg,.ba-menu .ba-light svg,.ba-end .ba-light svg,.ba-answer-actions [aria-haspopup] svg').count(),0)
  await loc('.ba-actions .ba-light').click()
  await modal.waitFor()
  await shot('contact')
  assert.equal(await modal.locator('a').getAttribute('href'),en?'/en/privacy':'/polityka-prywatnosci')
  await page.keyboard.press('Escape')
  await modal.waitFor({state:'detached'})
  if(width < 1001) {
    await loc('.ba-menu-trigger').click()
    await shot('menu')
    assert.equal(await loc('.ba-menu .ba-light svg').count(),0)
    await loc('.ba-menu .ba-light').click()
    await modal.waitFor()
    assert.equal(await loc('dialog[open]').count(),1)
    await modal.locator('header button').click()
  }
  const input = loc('.ba-composer textarea')
  await input.fill(en?'Thanks':'Dziękuję')
  await loc('.ba-send').click()
  await loc('.ba-answer-actions [aria-haspopup]').click()
  await modal.locator('header button').click()
  await input.fill('Sensitive unsent draft')
  await brand.click()
  await loc('.ba-greeting').waitFor()
  assert.equal(await input.inputValue(),'')
  assert.equal(await loc('.ba-feed').count(),0)
  await loc('.ba-composer .ba-text').click()
  await loc('.ba-history .ba-thread > button').first().click()
  await loc('.ba-feed').waitFor()
  assert.deepEqual(await state(),original)
  await loc('.ba-end').evaluate(x=>x.scrollIntoView({behavior:'instant'}))
  await shot('end')
  await loc('.ba > footer nav button[aria-haspopup]').click()
  await modal.locator('header button').click()
  await loc('.ba-end .ba-light').click()
  const phone=modal.locator('input[type=tel]')
  const send=modal.locator('[type=submit]')
  await phone.fill('000')
  await send.click()
  await modal.locator('[role=alert]').waitFor()
  assert.equal(actions.length,0)
  await phone.fill('+48 000 000 000')
  const detail = width === 320 ? '' : width === 390 ? 'D'.repeat(500) : 'Test B-AI'
  const notes = modal.locator('textarea')
  assert.equal(await notes.getAttribute('maxlength'), '500')
  assert.equal(await notes.inputValue(), '')
  await modal.locator('.ba-detail-tools button').click()
  assert.equal(await notes.inputValue(), en ? 'Thanks' : 'Dziękuję')
  assert.equal(actions.length,0)
  await notes.fill(width === 390 ? detail + 'ignored' : detail)
  assert.equal(await notes.inputValue(), detail)
  assert.ok((await modal.locator('#ba-detail-count').innerText()).startsWith(detail.length + ' / 500'))
  await send.click()
  if(width === 390) {
    await modal.locator('[role=alert]').waitFor()
    assert.equal(await phone.isEditable(),false)
    await send.click()
  }
  await modal.locator('.ba-contact-ok').waitFor()
  await shot('sent')
  assert.equal(actions[0].privacy,true)
  assert.equal(actions[0].website,'')
  assert.ok(actions[0].botProof.signature)
  assert.ok(actions.every(a=>a.service==='B-AI' && a.requestId===actions[0].requestId && a.editToken===actions[0].editToken))
  assert.equal(actions.filter(a=>a.phase==='capture').length,1)
  assert.ok(!JSON.stringify(actions).includes('Sensitive unsent draft'))
  if(detail)assert.equal(actions.at(-1).detail,detail)
  else assert.equal(actions.length,1)
  await modal.locator('.ba-light').click()
  assert.equal(page.url(),base+path+'#chat')
  assert.equal(await loc('.ba-composer textarea').isVisible(),true)
  assert.equal(await page.getByTestId('product-intro').count(),0)
  assert.equal(await state(),original)
  await page.close()
  console.log('Passed',width,en?'en':'pl')
}
try {
  for(const [w,h] of [[390,844],[1440,900],[320,640],[768,1024],[844,390]])for(const en of [false,true]) await check(w,h,en)
  assert.deepEqual(errors,[])
} finally { await browser.close() }
