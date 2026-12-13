import { build } from 'vite'
import { webkit } from 'playwright'
import { resolve } from 'node:path'
const entry = resolve('src/orch/thumb.tsx')
const code = `
import React from 'react'
import {createRoot} from 'react-dom/client'
import Scene from './Scene'
import {roles} from './engine'
const props={team:roles.map(role=>({role,active:false,ok:false})),focus:'',flow:[],load:0,alarm:false,dev:false,gate:false,wide:false,sync:false,reset:0,quality:'Ultra',motion:false}
window.show=(n=0)=>createRoot(document.getElementById('root')).render(<Scene {...props} />)
window.show()`
const { output } = await build({
  configFile: false,
  publicDir: false,
  logLevel: 'error',
  plugins: [
    {
      name: 'cover',
      resolveId(id) {
        if (id === entry) return entry
      },
      load(id) {
        if (id === entry) return code
      },
    },
  ],
  build: { write: false, minify: false, rolldownOptions: { input: entry, output: { codeSplitting: false } } },
})
const b = await webkit.launch()
try {
  for (const [width, height, file] of [
    [1520, 950, 'core'],
    [430, 932, 'phone'],
  ]) {
    const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: width > 500 ? 1 : 2 })
    p.on('pageerror', (err) => console.log(err))
    p.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text().slice(0, 320))
    })
    await p.setContent('<style>*{margin:0}canvas{height:100vh;width:100vw}</style><div id="root"></div>')
    await p.addScriptTag({ content: output.find((o) => o.type === 'chunk').code })
    await p.locator('canvas[data-ready]').waitFor()
    await p.screenshot({ path: 'public/orch/' + file + '.jpg', quality: 92 })
    console.log(file)
    await p.close()
  }
} finally {
  await b.close()
}
