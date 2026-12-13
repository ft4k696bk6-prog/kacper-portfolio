// Regenerate the no-WebGL stills from the actual production exhibits after a build.
import { webkit } from 'playwright'
import { resolve } from 'node:path'
import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { playURL } from './fixture.mjs'

const output = resolve('public/museum')
if (process.env.RENDER_ROOT) process.chdir(process.env.RENDER_ROOT)
const b = await webkit.launch()
try {
  for (const id of ['cardevo', 'starcars', 'energy', 'b-ai']) {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (e) => {
      if (e.type() === 'error') errors.push(e.text().slice(0, 200))
    })
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.status() + ' ' + r.url().slice(0, 110))
    })
    await p.goto(new URL('/museum/?project=' + id, await playURL(p)).href)
    await p.waitForSelector('canvas.mu-canvas[data-ready]', { timeout: 30000 })
    await p.waitForLoadState('networkidle')
    await p.evaluate(() => document.fonts.ready)
    await p.addStyleTag({ content: '.mu > :not(.mu-canvas){visibility:hidden!important}' })
    for (const mobile of [false, true]) {
      if (mobile) await p.setViewportSize({ width: 390, height: 844 })
      await p.evaluate(
        () =>
          new Promise((done) => {
            let left = 5
            function refresh() {
              if (--left > 0) requestAnimationFrame(refresh)
              else done(true)
            }
            requestAnimationFrame(refresh)
          }),
      )
      let quality = mobile ? 91 : 84
      let image
      do {
        image = await p.screenshot({ type: 'jpeg', quality })
        quality -= 5
      } while (image.length > 205000 && quality >= 59)
      assert(image.length < 210000)
      assert.deepEqual(errors, [])
      const file = id + (mobile ? '-mobile' : '') + '.jpg'
      await writeFile(resolve(output, file), image, { mode: 0o644 })
      console.log(file, image.length)
    }
    await p.close()
  }
} finally {
  await b.close()
}
