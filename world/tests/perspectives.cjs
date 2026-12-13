const { chromium, webkit, devices } = require('playwright')
const { strict:assert } = require('node:assert')
const { existsSync } = require('node:fs')
const { join } = require('node:path')
const origin = 'https://preview.test'
const folder = process.env.SHOTS ? process.env.SHOTS+'/' : ''
let passes=0,total=0
;(async () => {
  const mobile = !!process.env.MOBILE
  const browser = mobile ? await webkit.launch() : await chromium.launch({executablePath:'/usr/bin/chromium', args:['--disable-webgl']})
  try {
    for (const [width,height] of mobile ? [[390,844],[320,568],[844,390]] : [[1440,900],[768,1024]]) {
      for (const reduced of [false,true]) {
        const page=await browser.newPage({...(mobile ? devices['iPhone 14'] : {}), viewport:{width,height}, deviceScaleFactor:1, reducedMotion:reduced?'reduce':'no-preference'})
        page.setDefaultTimeout(7500)
        const errors = []
        const req=[]
        page.on('pageerror', e=>errors.push(e.message))
        page.on('console', e=>{if(e.type()==='error')errors.push(e.text().slice(0,170))})
        await page.route(origin+'/**',async r=>{
          const p=new URL(r.request().url()).pathname
          const file=join('dist',p.endsWith('/')? p+'index.html':p)
          if(!existsSync(file)){ errors.push('missing '+p);return r.abort() }
          req.push(p)
          await r.fulfill({path:file})
        })
        const geometry=()=>page.evaluate(()=>{
          const pick=s=>document.querySelector(s)
          return ['.site-nav','.perspectives','.actions','#hero-title','.portrait','.heroScene','.image-books','.project-book[data-active=true]'].map(s=>{
            const b=pick(s).getBoundingClientRect()
            return [b.x,s==='.site-nav'||s==='.perspectives'?b.y:b.y+scrollY,b.width,b.height].map(n=>Math.round(n*10)/10)
          })
        })
        const card=()=>page.locator('.project-book[data-active=true] .book-description').textContent()
        for (const en of [false,true]) {
          const label=[mobile?'WebKit':'Chromium',width,en?'en':'pl',reduced?'reduced':'motion'].join('-')
          const base=en?'/en/':'/'
          const eng=base+'engineering/'
          total++
          try {
            await page.goto(origin+base)
            await page.waitForFunction(()=>document.querySelector('.client-loop-track').style.transform.length>0)
            await page.keyboard.press('Escape')
            await page.evaluate(async()=>{
              await document.fonts.ready
              window.ref=document.querySelector('.portrait')
              window.changed=[]
              window.refDoc=document
              new MutationObserver(list=>{
                for(const m of list) if(m.target.hasAttribute('data-decoding')) window.changed.push(m.target.closest('h1,.intro,.eyebrow,.actions,.studio>div:not([hidden]) :is(h2,h3),.book-description,.book-category,#projects-heading,.book-intro,.book-eyebrow,#collaborations')?.className??'unknown')
              }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['data-decoding']})
            })
            const geo=await geometry(); await page.evaluate(()=>{window.times=[]; new MutationObserver(list=>{for(const m of list)window.times.push([Math.round(performance.now()),m.target.hasAttribute('data-decoding')])}).observe(document.querySelector('h1 [data-decode]'),{attributes:true,attributeFilter:['data-decoding']})})
            const href=await page.locator('.perspectives > a').nth(1).getAttribute('href')
            assert.equal(href,eng)
            await page.locator('.perspectives > a').nth(1).press('Enter')
            await page.waitForFunction(()=>location.pathname.endsWith('engineering/'))
            assert.equal(page.url(),origin+eng)
            assert.deepEqual(await geometry(),geo,'geometry')
            assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://bernecki.dev'+eng)
            const layout=await page.evaluate(()=>{
              const nodes=[...document.querySelectorAll('.site-nav > div,.perspectives,.hero,.heroScene,.actions,.copy-line,.book-filters')].filter(n=>n.getBoundingClientRect().right>innerWidth+1&&n.getBoundingClientRect().width>0).map(n=>n.className)
              return {overflow: Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)-innerWidth, nodes, headingRows: Math.round(document.querySelector('h1').getBoundingClientRect().height/parseFloat(getComputedStyle(document.querySelector('h1')).lineHeight)) }
            })
            assert.equal(layout.overflow,0,'overflow '+JSON.stringify(layout))
            if(layout.headingRows!==2 || layout.nodes.length)console.warn(label,'layout',JSON.stringify(layout))
            if(folder && !reduced && !en) await page.screenshot({path:folder+label+'.jpg',quality:76})
            await page.evaluate(async()=>{
              const perspectives=document.querySelectorAll('.perspectives a')
              for(let i=0;i<5;i++){
                perspectives[i%2].click()
                await new Promise(resolve=>setTimeout(resolve,12))
              }
            })
            await page.waitForFunction(()=>!document.querySelector('[data-decoding]'))
            const duration=await page.evaluate(()=>{const t=window.times;return t.length>1?t.at(-1)[0]-t.at(-2)[0]:0});assert.equal(page.url(),origin+base)
            assert.equal(await page.locator('.decode-layer').count(),0,'stale decode')
            assert.deepEqual(await geometry(),geo,'rapid geometry')
            await page.locator('.book-filters button').nth(2).press('Enter')
            await page.locator('.project-book-toggle').nth(1).press('Enter')
            await page.waitForTimeout(reduced?30:510)
            const original=await card()
            const g=await geometry()
            await page.evaluate(()=>{
              document.querySelector('.project-book[data-active=true]').scrollIntoView({block:'center', inline:'center'})
              window.saved=document.querySelector('.project-book[data-active=true]')
              window.left=document.querySelector('.image-books').scrollLeft
              window.changed=[]
              document.querySelectorAll('.perspectives a')[1].click()
              window.snapshotTaken=document.documentElement.hasAttribute('data-switching')
            })
            await page.waitForSelector('.view-theme[data-mode=engineering]')
            assert(!await page.evaluate(()=>window.snapshotTaken || document.documentElement.hasAttribute('data-switching')),'shared shelf was snapshotted')
            await page.waitForFunction(()=>!document.querySelector('[data-decoding]'))
            if(folder && !reduced && !en) await page.screenshot({path:folder+label+'-card.jpg',quality:76})
            assert.notEqual(await card(),original,'card description')
            await page.waitForFunction(()=>location.pathname.endsWith('engineering/')); await page.waitForFunction(()=>!document.querySelector('[data-decoding]'));const stats=await page.evaluate(()=>({
              same:window.refDoc===document && window.ref===document.querySelector('.portrait') && window.saved===document.querySelector('.project-book[data-active=true]'),
              dx:document.querySelector('.image-books').scrollLeft-window.left,
              animated:window.changed,
              stale:document.querySelectorAll('[data-decoding], .decode-layer').length,
              overflow:document.documentElement.scrollWidth-innerWidth,
              crew:document.querySelectorAll('script[data-home-crew]').length,
              heading:document.querySelector('h1').textContent,
              lang:document.documentElement.lang
            }))
            assert(stats.same,'DOM')
            assert.equal(stats.dx,0,'project horizontal scroll')
            assert.equal(stats.stale,0,'stale layers')
            assert.equal(stats.overflow,0,'project overflow')
            assert.equal(stats.lang,en?'en':'pl')
            assert((stats.animated.length===0)===reduced,'motion '+JSON.stringify(stats.animated))
            assert(!stats.animated.includes('unknown'),'unrelated decode')
            assert(stats.crew<=1,'repeated crew')
            assert.deepEqual(errors,[],'console errors '+JSON.stringify(errors))
            console.log('PASS',label,'ms',duration,'changed',stats.animated.join(','),'crew',stats.crew)
            passes++
          }catch(e){console.error('FAIL',label,e.message.slice(0,540),JSON.stringify(errors))}
        }
        await page.close()
      }
    }
  }finally{await browser.close()}
  console.log('RESULT',passes,total)
  assert.equal(passes,total)
})().catch(err=>{console.error(err);process.exit(1)})
