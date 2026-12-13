import { build } from 'vite'
import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'

const code = `
import React, { useState } from 'react'
import {createRoot} from 'react-dom/client'
import './src/fonts.css'
import './src/card/district.css'
import Factory from './src/orch/Factory'
import {freshFactory} from './src/orch/factory'
function App(){
 const [s,set]=useState(freshFactory())
 const [done,finish]=useState(false)
 return <div className="cd" data-complete={String(done)}>
 <div style={{position:'absolute',inset:'var(--head) 0 var(--foot)'}}><Factory en={false} value={s} onChange={set} done={()=>finish(true)} close={()=>finish(false)}/></div>
 </div>
}
createRoot(document.getElementById('root')).render(<App/>)
`
const entry = resolve('orch-factory-case.tsx')
const { output } = await build({
  configFile: false,
  publicDir: false,
  logLevel: 'error',
  plugins: [
    {
      name: 'test',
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
    p.on('pageerror', (err) => issues.push(err.message))
    p.on('console', (m) => {
      if (m.type() === 'error') issues.push(m.text())
    })
    p.setDefaultTimeout(15000)
    const click = async (selector) => {
      const el = p.locator(selector).first()
      if (width < 600) await el.tap()
      else await el.click()
    }
    const snap = async (id) => {
      if (process.env.CAPTURE) await p.screenshot({ path: '/tmp/of' + width + id + '.jpg', quality: 94 })
    }
    const check = async (stage) => {
      await p.waitForSelector('.of-root[data-stage=' + stage + ']')
      const result = await p.evaluate(() => {
        const root = document.querySelector('.of-root'),
          plot = root.querySelector('.of-canvas')
        const cta = root.querySelector('.of-primary'),
          r = cta.getBoundingClientRect()
        return [
          cta.contains(document.elementFromPoint(r.x + r.width * 0.5, r.y + r.height * 0.5)),
          document.documentElement.scrollWidth <= innerWidth,
          plot.scrollWidth - plot.clientWidth,
          plot.scrollHeight - plot.clientHeight,
        ]
      })
      console.log(width, stage, result)
      assert(result[0] && result[1])
    }
    await p.setContent(
      '<!DOCTYPE html><meta name="viewport" content="width=device-width, initial-scale=1"><style>' +
        css +
        '</style><div id="root"></div><script type="module">' +
        script +
        '</script>',
    )
    await p.waitForSelector('[data-id="4"]')
    await p.evaluate(() => document.fonts.ready)
    await check('edit')
    await snap('open')
    if (width === 375) {
      await click('[data-id="3"]')
      await click('.of-plug button')
      await check('wire')
      await click('[data-id="4"]')
    } else if (width === 430) await click('.of-socket')
    else await click('.of-primary')
    await click('.of-primary')
    await check('approval')
    await snap('approval')
    await click('.of-primary')
    await check('success')
    await snap('success')
    await click('.of-primary')
    assert.equal(await p.locator('.cd').getAttribute('data-complete'), 'true')
    await click('[data-id="4"]')
    await snap('node')
    await click('.of-dialog [aria-pressed=true]')
    await click('.of-dialog .of-hot')
    await click('.of-primary')
    await check('failed')
    await click('.of-primary')
    await click('.of-dialog [aria-pressed=false]')
    await click('.of-dialog .of-hot')
    await click('.of-acts button:first-child')
    await check('running')
    await click('.of-primary')
    await check('approval')
    await click('.of-acts button:first-child')
    await check('rejected')
    await click('.of-primary')
    await check('approval')
    await click('.of-primary')
    await check('success')
    await click('.of-controls button:nth-child(4)')
    await snap('history')
    assert.equal(await p.locator('.of-dialog code').count(), 1)
    if (width === 375 || width === 1440) {
      await click('.of-dialog header button')
      await click('[data-id="4"]')
      await click('.of-pair button')
      await click('.of-library button:nth-child(12)')
      await click('[data-id="9"]')
      await p.locator('.of-dialog select').first().selectOption('1')
      await click('.of-dialog .of-hot')
      await click('.of-primary')
      await check('approval')
      await click('.of-primary')
      await check('success')
      await click('.of-progress button')
      await click('.of-detail:nth-of-type(5) summary')
      await snap('report')
    }
    assert.deepEqual(issues, [])
    await p.close()
  }
} finally {
  await browser.close()
}
