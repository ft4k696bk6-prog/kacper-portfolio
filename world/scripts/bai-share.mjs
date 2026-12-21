// Run against the built site with BASE_URL, e.g. http://localhost:3111.
// Only uses the landing page's own artwork, type and particle renderer.
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { writeFile } from 'node:fs/promises'

const browser = await chromium.launch({ executablePath: process.env.CHROME })
try {
  for (const en of [false, true]) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })
    await page.goto((process.env.BASE_URL || 'http://localhost:3000') + (en ? '/en/b-ai/' : '/b-ai/'))
    await page.waitForSelector('.ba-mark canvas[data-ready]')
    if (!en) {
      // Take one reduced-motion view of every selectable pose for the
      // gallery. This avoids starting dozens of 3D renderers in a dialog.
      const sheet = await page.evaluate(async () => {
        const n = 132
        const grid = document.createElement('canvas')
        grid.width = 8 * n
        grid.height = 7 * n
        const ctx = grid.getContext('2d')
        const canvas = document.querySelector('.ba-mark canvas')
        const button = document.querySelector('.ba-mark')
        const first = document.querySelector('.ba-emblem')
        const seen = new Set()
        for (let i = 0; i < 56; i++) {
          await new Promise(resolve => requestAnimationFrame(resolve))
          if (seen.has(first.dataset.shape)) break
          seen.add(first.dataset.shape)
          ctx.drawImage(canvas, i % 8 * n, Math.floor(i / 8) * n, n, n)
          button.click()
        }
        if (seen.size !== 52 || first.dataset.shape !== 'orbit') throw Error('Unexpected shape catalogue')
        return grid.toDataURL('image/webp', .94).split(',')[1]
      })
      await writeFile(new URL('../../public/bai/shapes.webp', import.meta.url), Buffer.from(sheet, 'base64'))
    }
    await page.addStyleTag({ content: `
      .ba-header, .ba .ba-composer, .ba-prompts, .ba .ba-scroll { display: none !important; }
      .ba .ba-hero { padding: 0; min-height: 630px; }
      .ba .ba-emblem { width: 274px; margin: -4px 0 22px; }
      .ba .ba-sky { height: 780px; }
      .ba .ba-greeting { width: 1150px; font-size: 80px; }
      .ba .ba-tagline { font-size: 32px; color: #bfbede; letter-spacing: -.03em; margin-top: 20px; }
    ` })
    await page.locator('.ba-greeting [aria-hidden]').evaluate(async (node, text) => {
      const wordmark = document.createElement('img')
      wordmark.src = '/bai/wordmark.svg'
      wordmark.style.cssText = 'display:inline-block;width:154px;height:auto;vertical-align:-1px;margin-right:22px'
      await wordmark.decode()
      node.replaceChildren(wordmark, text)
    }, en ? 'for your business' : 'dla Twojej firmy')
    await page.locator('.ba-tagline').evaluate((node, text) => { node.textContent = text },
      en ? 'Custom implementations  ·  bernecki.dev' : 'Wdrożenia na zamówienie  ·  bernecki.dev')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(() => document.querySelector('.ba-sky canvas').height > 700)
    const target = new URL('../../public/bai/share-' + (en ? 'en' : 'pl') + '.jpg', import.meta.url)
    await page.screenshot({ type: 'jpeg', quality: 94, path: fileURLToPath(target) })
    await page.close()
  }
} finally { await browser.close() }
