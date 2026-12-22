// Check the actual pre-rendered documents, including a no-script first visit.
import { readFile, stat } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium' })
const names = new Set()
try {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.route('**/*', route => route.abort())
  for (const en of [false, true]) for (const project of [false, true]) {
    const lang = en ? 'en' : 'pl'
    const path = (en ? '/en' : '') + (project ? '/case-studies/b-ai' : '/b-ai/')
    const file = new URL('../dist' + path.replace(/\/$/,'')+'/index.html', import.meta.url)
    await page.setContent(await readFile(file,'utf8'), { waitUntil: 'domcontentloaded' })
    const loc = selector => page.locator(selector)
    const headline = loc('h1')
    assert.equal(await headline.count(),1)
    const expected = project
      ? en ? 'How does B-AI work in a company?' : 'Jak działa B-AI w firmie?'
      : en ? 'What can B-AI take on?' : 'Co może przejąć B-AI?'
    const name = (await headline.textContent()).replace(/\s+/g,' ').trim()
    assert.equal(name.split(expected).length,2,'One product heading in '+path)
    assert.ok(name.includes('B-AI'))
    assert.equal(await page.getByRole('heading', { level: 1, name, exact: true }).count(),1)
    assert.ok(!names.has(name), name)
    names.add(name)
    assert.equal(await loc('link[rel=canonical]').getAttribute('href'),'https://bernecki.dev'+path)
    assert.equal(await loc('link[hreflang]').count(),2)
    const links=await loc('.bi-layout [data-slot] .fc-place a').evaluateAll(nodes=>nodes.map(a=>[a.dataset.testid,a.getAttribute('href')]))
    const workflows=['cases','mailroom','packing','bill','campaign','stock','quality','quote','hiring','payments']
    assert.deepEqual(links,workflows.map(id=>['station-'+id,'?'+(en?'workflow':'proces')+'='+id+'#work-'+id]))
    for(const id of workflows){
      const summary=loc('#work-'+id)
      assert.equal(await summary.locator('h3').count(),3)
      assert.ok((await summary.locator('p').count())>=4)
      assert.ok((await summary.locator('[href^="mailto:"]').count())===1)
    }
    assert.equal(await loc('.bi-mesh .ba-mark').count(),1)
    assert.equal(await loc('.bi-next [href="#chat"]').count(),1)
    assert.equal(await loc('.bi-next [href="#panel"]').count(),1)
    assert.equal(await loc('.bi-next [href="#examples"]').count(),1)
    assert.equal(await loc('.ba-top').getAttribute('data-intro'),'true')
    assert.equal(await loc('.bi-next a').count(),3)
    assert.equal(await loc('#faq details').count(),12)
    assert.equal(await loc('#paczki input').count(),0)
    assert.equal(await loc('.ba-module').count(),4)
    assert.equal(await loc('#wdrozenie').count(),1)
    assert.match(await loc('#paczki').textContent(),/948/)
    assert.doesNotMatch(await loc('main').evaluate(n=>{const node=n.cloneNode(true);node.querySelectorAll('script,style').forEach(child=>child.remove());return node.textContent}),/Evil Charts|pilotaż|pilocie|\bpilot\b|parcel calculator|kalkulator pacz/i)
    if (!project) {
      assert.equal(await loc('.ba-actions .ba-light').getAttribute('href'), '#contact')
      continue
    }
    const videos = []
    function visit(node) {
      if (!node || typeof node !== 'object') return
      if (node['@type'] === 'VideoObject') videos.push(node)
      for (const value of Object.values(node)) visit(value)
    }
    for (const raw of await loc('script[type="application/ld+json"]').allTextContents()) visit(JSON.parse(raw))
    assert.equal(videos.length,5)
    assert.equal(new Set(videos.map(v=>v.contentUrl)).size,5)
    for (const v of videos) {
      const modern = v.duration==='PT1M15S'
      assert.equal(v.inLanguage,modern?lang:'pl')
      assert.equal(await loc('.bcs-films a[href="'+new URL(v.contentUrl).pathname+'"]').count(),1)
      for (const url of [v.contentUrl,v.thumbnailUrl]) {
        assert.equal(new URL(url).origin,'https://bernecki.dev')
        assert.ok((await stat(new URL('../dist'+new URL(url).pathname,import.meta.url))).size>1000)
      }
    }
    assert.equal(videos.filter(v=>v.duration==='PT1M15S').length,2)
    const schema=JSON.parse(await loc('main.bcs-page>script[type="application/ld+json"]').first().textContent())
    const questions=schema['@graph'].find(n=>n['@type']==='FAQPage').mainEntity
    assert.deepEqual(questions.map(q=>q.name),await loc('#faq summary').allTextContents())
    assert.deepEqual(questions.map(q=>q.acceptedAnswer.text),await loc('#faq details p').allTextContents())
    assert.doesNotMatch(await loc('#demo').textContent(), /Cardevo|Wybierz markę|Choose a brand|Asystent AI|AI assistant|Brief for AI|dla AI/)
    const channels=page.getByRole('group',{ name:en?'Select sample channel':'Wybierz przykładowy kanał',exact:true, includeHidden:true })
    assert.equal(await channels.count(),1,'The inbox needs an accessible group of 5 example channels')
    assert.equal(await channels.locator('button').count(),5)
    for (const [i,label] of ['Instagram','Messenger','WhatsApp','Gmail','Facebook'].entries()) {
      const button=channels.locator('button').nth(i)
      assert.equal((await button.textContent()).trim(),label)
      assert.equal(await button.locator('[aria-hidden=true] svg').count(),1)
      assert.equal(await button.getAttribute('aria-pressed'),String(i===0))
    }
    assert.equal(await loc('#demo img[src="/bai/orbit.svg"][alt=""]').count(),1)
    assert.equal(await loc('#demo img[src="/bai/wordmark.svg"][alt="B-AI"]').count(),1)
    assert.equal(await loc('#crm-demo [data-testid=crm-source] option').count(),4)
    assert.match(await loc('.bcs-by').textContent(), /Kacper Bernecki/)
    assert.ok((await loc('main.bcs-page').textContent()).includes(en ? 'Updated 22 December 2026' : 'Aktualizacja 22 grudnia 2026'))
    console.log(path, videos.length, 'files and schema OK')
  }
} finally { await browser.close() }
console.log([...names])
