import { webkit } from 'playwright'
import { copyFile } from 'node:fs/promises'
import { playURL } from './fixture.mjs'
const b = await webkit.launch()
try {
  for (const [width, height, file] of [
    [1440, 900, 'atrium'],
    [390, 844, 'mobile'],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      deviceScaleFactor: width > 400 ? 1 : 1.75,
      reducedMotion: 'reduce',
    })
    p.on('pageerror', console.error)
    p.on('console', (m) => {
      if (m.type() === 'error') console.error(m.text().slice(0, 200))
    })
    await p.goto(new URL('/museum/', await playURL(p)).href)
    await p.waitForSelector('canvas[data-ready]', { timeout: 10000 })
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(480)
    await p.screenshot({ path: '/tmp/mu' + width + 'home.jpg', quality: 94 })
    await p.addStyleTag({ content: '.mu > :not(.mu-canvas){visibility:hidden!important}' })
    const fileName = 'museum/' + file + '.jpg'
    await p.screenshot({ path: 'public/' + fileName, quality: 91 })
    await copyFile('public/' + fileName, 'dist/' + fileName)
    await p.close()
    console.log('Captured', file)
  }
} finally {
  await b.close()
}
