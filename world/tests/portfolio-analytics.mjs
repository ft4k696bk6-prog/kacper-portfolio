// All requests are intercepted in an offline context. No leads are created.
import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import assert from 'node:assert/strict'

const root = resolve('dist') + sep
const origin = 'https://bernecki.dev'
const browser = await chromium.launch({executablePath:process.env.CHROME || '/usr/bin/chromium'})
try {
  for (const en of [false, true]) {
    const viewport = en ? {width:1440,height:900} : {width:390,height:844}
    const p = await browser.newPage({viewport, reducedMotion:'reduce',acceptDownloads:true})
    const errors = []
    const calls = []
    let saves = 0
    p.setDefaultTimeout(11000)
    p.on('pageerror', e => errors.push(e.message))
    await p.context().setOffline(true)
    await p.addInitScript(() => Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{}}}))
    await p.route('**/*', route => {
      const req = route.request()
      const url = new URL(req.url())
      if (url.hostname === 'www.googletagmanager.com' || url.pathname === '/_vercel/insights/script.js') {
        calls.push(url.pathname)
        return route.fulfill({ contentType:'text/javascript', body:'' })
      }
      if (url.origin !== origin) return route.abort()
      if (url.pathname === '/api/contact/send') {
        if (req.method() === 'GET') return route.fulfill({json:{
          nonce:'0'.repeat(32),signature:'0'.repeat(64),difficulty:14,expiresAt:Date.now()+60000
        }})
        const accepted = ++saves > 1
        return route.fulfill({json:{ok:true,saved:accepted}})
      }
      if (req.method() !== 'GET' || url.pathname.startsWith('/api/')) return route.abort()
      let file = resolve(root, '.' + url.pathname)
      if (existsSync(file + '/index.html')) file += '/index.html'
      return file.startsWith(root) && existsSync(file) ? route.fulfill({path:file}) : route.fulfill({status:404,body:''})
    })
    const events = () => p.evaluate(() => (window.dataLayer || []).filter(r => r[0] === 'event').map(r => [r[1], r[2]]))
    const path = en ? '/en/services/api-integration' : '/oferta/integracje-api'
    const from = '?utm_source=guide&utm_medium=organic&q=private_query&phone=123456789&service=private_label'
    const consent = p.locator('.cookie-consent-banner button')
    await p.goto(origin + path + from)
    await consent.first().waitFor()
    assert.equal(calls.length, 0)
    await consent.last().click()
    await p.locator('.svc-brief button').click()
    assert.deepEqual(await events(), [])
    assert.equal(calls.length, 0)
    await p.evaluate(() => localStorage.removeItem('site-cookie-consent'))
    await p.reload()
    await consent.first().click()
    await p.waitForFunction(() => window.dataLayer?.some(row => row[1] === 'page_view'))
    assert.equal(calls.filter(v => v === '/gtag/js').length,1)
    const views = (await events()).filter(x => x[0] === 'page_view')
    assert.equal(views.length, 1)
    assert.equal(views[0][1].page_location, origin + path + '?utm_source=guide&utm_medium=organic')
    await p.locator('.svc-brief button').click()
    assert.equal((await events()).filter(x => x[0] === 'brief_copy').length,1)
    await p.locator('main .svc-actions a').first().click()
    const form = p.locator('dialog.sc-quote-dialog[open]')
    await form.locator('.sc-quote-requested').click()
    await form.locator('input[name=phone]').fill('123456789')
    await form.locator('button[type=submit]').click()
    await form.locator('[role=alert]').first().waitFor()
    assert.equal(saves,1)
    assert.equal((await events()).filter(x => x[0] === 'generate_lead').length,0)
    await form.locator('button[type=submit]').click()
    await form.locator('.sc-quote-vehicle').first().waitFor()
    const result = await events()
    const leads = result.filter(x => x[0] === 'generate_lead')
    assert.equal(saves,2)
    assert.equal(leads.length,1)
    assert.equal(leads[0][1].service_id,'api-integration')
    assert.doesNotMatch(JSON.stringify(result),/123456789|private_query|private_label|requestId|editToken/)
    const brief = en ? '/en/resources/crm-brief' : '/materialy/brief-crm'
    await p.goto(origin + brief)
    await p.waitForFunction(() => window.dataLayer?.some(row => row[1] === 'page_view'))
    const download = p.waitForEvent('download')
    await p.locator('main a[download]').click()
    const file = await download
    // Chromium handles native file downloads outside Playwright's offline fetch
    // routes. Check the URL and local artifact here and delivery against Next.
    const expected = '/briefs/' + (en ? 'crm-brief.docx' : 'brief-crm.docx')
    assert.equal(file.url(),origin + expected)
    assert.ok(existsSync(resolve(root, '.' + expected)))
    assert.equal((await events()).filter(x => x[0] === 'brief_download_click').length, 1)
    assert.equal((await events()).filter(x => x[0] === 'generate_lead').length, 0)
    assert.deepEqual(errors,[])
    console.log(en?'EN':'PL','consent, attribution, failure, confirmed save and brief download passed')
    await p.close()
  }
} finally { await browser.close() }
