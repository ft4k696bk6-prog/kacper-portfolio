// Rebuild the five transparent non-WebGL plates from the live museum meshes.
// Run from the project root with Playwright WebKit and ImageMagick installed.
import { build } from 'vite'
import { webkit } from 'playwright'
import { resolve } from 'node:path'
import { mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const entry = resolve('src/museum/virtual-plates.ts')
const source = `
import * as T from 'three'
import { makeObject } from './object'
import { env } from './exhibit'
const scene = new T.Scene()
scene.environment = env()
scene.environmentIntensity = .13
scene.add(new T.HemisphereLight(0xd4e5f7, 0xc0ae9a, .84))
for (const [color,intensity,x,y,z] of [[0xffffff,2.45,-4,7,5],[0xa5ddff,2.1,5,4,-4],[0xffedce,.75,1,1,8]]) {
  const d = new T.DirectionalLight(color,intensity)
  d.position.set(x,y,z)
  scene.add(d)
}
const renderer = new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.06
renderer.setSize(1536,448)
const x = 4.86/2, y = x*224/768
const camera = new T.OrthographicCamera(-x,x,y,-y,.1,80)
camera.position.setFromSphericalCoords(14,Math.PI/2-.214,.413)
camera.lookAt(0,0,0)
const model = makeObject(false)
scene.add(model.group)
window.plate = i => {
  model.layers.forEach(layer=>layer.visible=false)
  model.layers[4-i].visible=true
  model.update(.5,1,-1)
  renderer.render(scene,camera)
  return [model.layers[4-i].name,renderer.domElement.toDataURL('image/png').split(',')[1]]
}
`
const { output } = await build({
  configFile: false,
  publicDir: false,
  logLevel: 'error',
  plugins: [
    {
      name: 'museum-plates',
      resolveId(id) {
        if (id === entry) return id
      },
      load(id) {
        if (id === entry) return source
      },
    },
  ],
  build: { write: false, rolldownOptions: { input: entry, output: { codeSplitting: false } } },
})
const browser = await webkit.launch()
try {
  const page = await browser.newPage()
  page.on('pageerror', (err) => console.error(err))
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text())
  })
  await page.addScriptTag({ content: output.find((o) => o.type === 'chunk').code })
  await page.waitForFunction(() => typeof window.plate === 'function')
  const dir = 'public/museum/layers'
  mkdirSync(dir, { recursive: true })
  for (let i = 0; i < 5; i++) {
    const [label, encoded] = await page.evaluate((n) => window.plate(n), i)
    const file = dir + '/' + i + '.webp'
    execFileSync('convert', ['png:-', '-resize', '768x224', '-quality', '94', file], {
      input: Buffer.from(encoded, 'base64'),
    })
    console.log(file, label)
  }
} finally {
  await browser.close()
}
