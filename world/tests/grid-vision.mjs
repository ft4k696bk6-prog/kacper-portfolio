import { chromium } from 'playwright'
import { playURL } from './fixture.mjs'
import assert from 'node:assert/strict'

const screens = [
  [375, 667],
  [390, 844],
  [430, 932],
  [1440, 900],
]
const layers = {
  energy: ['pv', 'inverter', 'battery', 'grid', 'meter', 'loads', 'ems', 'ev'],
  software: ['web', 'forms', 'ai', 'api', 'server', 'db', 'crm', 'routing', 'calc', 'offer'],
}
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'],
})
const issues = []
try {
  for (const [width, height] of screens) {
    const mobile = width < 600
    const p = await browser.newPage({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      locale: 'pl-PL',
      reducedMotion: 'reduce',
    })
    p.setDefaultTimeout(5000)
    p.on('console', (m) => {
      if (m.type() === 'error') issues.push([width, m.text().slice(0, 200)])
    })
    p.on('pageerror', (e) => issues.push([width, e.message]))
    p.on('response', (r) => {
      if (!r.ok()) issues.push([width, r.status(), r.url().slice(0, 80)])
    })
    const url = await playURL(p)
    await p.goto(new URL(process.env.HTML ? '#/re-energy/' : '/re-energy/', url).href)
    const press = (b) => (mobile ? b.tap() : b.click())
    const toggle = p.locator('.cd-dev')
    await press(toggle)
    const sheet = p.locator('dialog.eg-sheet[open]')
    for (const [layer, items] of Object.entries(layers)) {
      if (layer === 'software') await press(p.locator('.gv-mode button').last())
      await p
        .locator('.gv-scene[data-layer="' + layer + '"] .gv-node')
        .first()
        .waitFor()
      await p.evaluate(() => document.fonts.ready)
      await p.screenshot({ path: '/tmp/grid-vision-' + width + '-' + layer + '.jpg', quality: 94 })
      const problems = await p.evaluate(() => {
        const nodes = Array.from(document.querySelectorAll('.gv-node,.gv-mode button'))
        const errors = []
        for (const field of document.querySelectorAll('.gv-caption small')) {
          if (field.textContent.includes('kW') && getComputedStyle(field).textTransform !== 'none')
            errors.push('Incorrect power notation')
        }
        const rect = (el) => el.getBoundingClientRect()
        const slots = nodes.flatMap((node) => {
          const { x, y, width, height } = rect(node)
          const id = node.dataset.node || node.innerText
          if (width < 43.99 || height < 43.99) errors.push(id + ' too small')
          if (!node.contains(document.elementFromPoint(x + width / 2, y + height / 2)))
            errors.push(id + ' centre obstructed')
          return [node, node.querySelector('.gv-caption')].filter(Boolean).map((el) => [id, rect(el)])
        })
        for (const [id, a] of slots) {
          if (a.top < 0 || a.left < 0 || a.right > innerWidth || a.bottom > innerHeight)
            errors.push(id + ' clipped')
          for (const [nid, b] of slots)
            if (id !== nid && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top)
              errors.push(id + ' overlaps ' + nid)
        }
        if (
          document.documentElement.scrollWidth > innerWidth ||
          document.documentElement.scrollHeight > innerHeight
        )
          errors.push('unexpected page overflow')
        return errors
      })
      if (problems.length) issues.push([width, layer, problems])
      assert.equal(await p.locator('.gv-node').count(), items.length)
      for (const id of items) {
        const node = p.locator('[data-node="' + id + '"]')
        const caption = await node.locator('.gv-caption span').textContent()
        await press(node)
        await sheet.waitFor()
        assert.equal(await sheet.getAttribute('aria-label'), caption, width + ' ' + id)
        if (layer === 'software') {
          await sheet.locator('details summary').click()
          await sheet.locator('details[open] pre').waitFor()
          await sheet.locator('details summary').click()
        }
        if (id === 'api') {
          const lab = sheet.locator('.gb-lab')
          const status = lab.locator('[role=status]')
          await status.waitFor()
          assert.match(await status.textContent(), /brak leada/)
          await lab.locator('select').selectOption('name')
          await press(lab.locator('button'))
          assert.match(await status.textContent(), /brak leada/)
          await lab.locator('select').selectOption('contact')
          for (let i = 0; i < 2; i++) {
            await press(lab.locator('button'))
            assert.match(await status.textContent(), /1 rekord/)
          }
          await p.screenshot({ path: '/tmp/grid-vision-' + width + '-api.jpg', quality: 94 })
        }
        await press(sheet.locator('header button'))
        await sheet.waitFor({ state: 'hidden' })
        assert.deepEqual(await p.evaluate(() => [scrollX, scrollY]), [0, 0])
      }
      console.log(width, layer, items.length, 'nodes OK', problems)
    }
    await press(p.locator('.gv-mode button').first())
    await p.locator('[data-layer=energy]').waitFor()
    await press(toggle)
    await p.locator('.gv-scene').waitFor({ state: 'detached' })
    await p.close()
  }
  assert.deepEqual(issues, [])
} finally {
  console.log(JSON.stringify(issues))
  await browser.close()
}
