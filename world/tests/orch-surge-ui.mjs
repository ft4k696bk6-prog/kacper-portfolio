import { build } from 'vite'
import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'

// Browser-level, in-memory fixture for the two ending scenarios.
const entry = resolve('surge-case.tsx')
const code = `
import React, { useState } from 'react'
import {createRoot} from 'react-dom/client'
import './src/fonts.css'
import './src/card/district.css'
import './src/orch/index.css'
import Surge from './src/orch/Surge'
import {freshSurge} from './src/orch/surge'
function App(){
 const [s,set]=useState(freshSurge())
 const [m,move]=useState(8)
 window.read=()=>s
 return <div className="cd oa" data-m={m}>
 <section className="oa-task">
 <Surge en={window.en} value={s} onChange={set} mission={m} done={()=>move(m+1)}/>
 </section>
 </div>
}
createRoot(document.getElementById('root')).render(<App/>)
`
const { output } = await build({
  configFile: false,
  publicDir: false,
  logLevel: 'error',
  plugins: [
    {
      name: 'surge-test',
      resolveId(id) {
        if (id === entry) return id
      },
      load(id) {
        if (id === entry) return code
      },
    },
  ],
  build: {
    write: false,
    assetsInlineLimit: 1000000,
    cssCodeSplit: false,
    rolldownOptions: { input: entry, output: { codeSplitting: false } },
  },
})
const script = output.find((f) => f.type === 'chunk').code.replace(/<\/script/g, '<\\/script')
const css = output.find((f) => f.fileName.endsWith('.css')).source
const browser = process.env.WEBKIT
  ? await webkit.launch()
  : await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--disable-webgl', '--no-sandbox'] })
try {
  for (const [width, height] of [
    [375, 667],
    [390, 844],
    [430, 932],
    [1440, 900],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 600,
      hasTouch: width < 600,
      reducedMotion: 'reduce',
    })
    const issues = []
    p.on('pageerror', (e) => issues.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') issues.push(m.text())
    })
    p.setDefaultTimeout(20000)
    const shot = async (label) => {
      if (process.env.SHOTS)
        await p.screenshot({ path: '/tmp/surge-' + width + '-' + label + '.jpg', quality: 90 })
    }
    const click = async (selector) => {
      const el = p.locator(selector).first()
      await el.waitFor()
      if (selector.startsWith('[data-surge')) {
        const valid = await el.evaluate((btn) => {
          const r = btn.getBoundingClientRect()
          const scroll = document.querySelector('.oa-scroll')
          return [
            btn.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)),
            r.top >= 0 && r.bottom <= innerHeight + 1,
            !scroll || scroll.scrollWidth <= scroll.clientWidth + 1,
          ]
        })
        if (!valid.every(Boolean)) await shot('fail')
        assert(valid.every(Boolean), width + ' ' + selector + ' covered, off-screen or overflowing ' + valid)
      }
      if (width < 600) await el.tap()
      else await el.click()
    }
    const action = (id) => click('[data-surge=' + id + ']')
    await p.setContent(
      '<!DOCTYPE html><meta name="viewport" content="width=device-width, initial-scale=1"><style>' +
        css +
        '</style><div id="root"></div><script type="module">window.en=' +
        String(width === 390) +
        ';' +
        script +
        '</script>',
    )
    await p.waitForSelector('[data-surge=start]')
    await p.evaluate(() => document.fonts.ready)
    await action('start')
    await shot('busy')
    await action('tune')
    await shot('options')
    await click('.os-tabs button:nth-child(3)')
    await click('.os-wrap>button')
    await click('.os-tabs button:nth-child(2)')
    await click('.os-setting')
    await click('dialog header button')
    await action('tune')
    await action('scale')
    await action('backup')
    await action('run')
    await action('review')
    await shot('review')
    await click('.os-setting')
    await action('approve')
    assert.equal(
      await p.evaluate(() => window.read().wave.jobs.filter((j) => j.status === 'rejected').length),
      1,
    )
    await action('done')
    await action('start')
    await shot('fault')
    await action('tune')
    await shot('remedy')
    await click('.os-danger button')
    await shot('audit')
    await click('.os-log button')
    await click('dialog header button')
    await action('tune')
    await action('breaker')
    await action('backup')
    await action('run')
    await action('done')
    assert.equal(await p.locator('.oa').getAttribute('data-m'), '10')
    assert.deepEqual(issues, [])
    console.log(width, 'surge passed')
    await p.close()
  }
} finally {
  await browser.close()
}
