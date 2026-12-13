import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { fresh } from '../src/grid/campaign.ts'
import { defaults } from '../src/grid/engine.ts'
import { playURL } from './fixture.mjs'

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'],
})
const issues = []
async function run(width, height, en) {
  const game = {
    ...fresh(),
    mission: 9,
    reached: 9,
    c: { ...defaults(), panels: [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13], capacity: 10 },
  }
  const p = await browser.newPage({
    viewport: { width, height },
    isMobile: width < 600,
    hasTouch: width < 600,
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(7500)
  const ctx = width + (en ? 'en' : 'pl')
  const open = p.locator('.eg-cta')
  const op = p.locator('.gb-root')
  const step = (n) => p.locator('[data-business="' + n + '"]')
  const primary = op.locator('.gb-primary')
  const alias = 'Demo 04 <b>&'
  const dialog = p.locator('dialog[open]')
  const shot = async (label) => {
    await p.waitForTimeout(100)
    await p.screenshot({ path: '/tmp/grid-biz-' + ctx + '-' + label + '.jpg', quality: 92 })
  }
  const check = async (n) => {
    await step(n).waitFor()
    await shot(n)
    const metrics = await primary.evaluate((el) => {
      const b = el.getBoundingClientRect()
      const body = el.closest('.eg-scroll')
      const hit = el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))
      return {
        hit,
        top: b.top,
        bottom: b.bottom,
        box: b.height,
        offset: body.scrollTop,
        overflow: body.scrollWidth - body.clientWidth,
      }
    })
    if (
      !metrics.hit ||
      metrics.top < 0 ||
      metrics.bottom > height ||
      metrics.box < 44 ||
      metrics.offset ||
      metrics.overflow > 1
    )
      issues.push([ctx, n, metrics])
  }
  const saved = () => p.evaluate(() => JSON.parse(localStorage['bw:grid.ops.v1'] || 'null'))
  p.on('pageerror', (e) => issues.push(ctx + ' ' + e.message))
  p.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('creating WebGL context'))
      issues.push(ctx + ' ' + m.text())
  })
  await p.addInitScript(
    ({ game, en }) => {
      if (!localStorage.getItem('bw:grid.v1')) localStorage.setItem('bw:grid.v1', JSON.stringify(game))
      localStorage.setItem('bw:pl', JSON.stringify(!en))
    },
    { game, en },
  )
  try {
    const url = await playURL(p)
    await p.goto(new URL(process.env.HTML ? '#/re-energy/' : '/re-energy/', url).href)
    await open.click()
    await check(1)
    const name = op.locator('input').first()
    await name.fill('')
    assert.ok(await primary.isDisabled())
    await name.fill(alias)
    await op.locator('input[type=number]').fill('-41')
    assert.ok(await primary.isDisabled())
    await op.locator('input[type=number]').fill('6500')
    await op.locator('select').first().selectOption('meta')
    await primary.click()
    await check(2)
    assert.match(await op.locator('.gb-line').textContent(), /Ola/)
    await op.locator('select').first().selectOption('jan')
    assert.match(await op.locator('.gb-line').textContent(), /Jan/)
    await op.locator('.gb-advance').click()
    assert.match(await op.locator('.gb-line').textContent(), /Termin teraz|Due now/)
    await op.locator('.gb-advance').click()
    assert.match(await op.locator('.gb-line').textContent(), /Po terminie|Overdue/)
    await primary.click()
    await check(3)
    assert.equal(await op.locator('.gb-secondary').count(), 0)
    await op.locator('select').selectOption('solar')
    assert.ok(await primary.isDisabled())
    await shot('mismatch')
    await op.locator('select').selectOption('project')
    await primary.click()
    await check(4)
    assert.ok((await saved()).signed)
    const [file] = await Promise.all([p.waitForEvent('download'), op.locator('.gb-secondary').click()])
    assert.equal(file.suggestedFilename(), 'Energy-Grid-DEMO-04.html')
    const html = await readFile(await file.path(), 'utf8')
    assert.ok(html.includes('Demo 04 &lt;b&gt;&amp;'))
    assert.ok(!html.includes('<script>'))
    assert.match(html.replaceAll(/[\s,]/g, ''), /35560/)
    assert.match(html, /Jan/)
    const preview = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 600,
      offline: true,
    })
    await preview.setContent(html)
    assert.ok(await preview.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await preview.screenshot({ path: '/tmp/grid-biz-' + ctx + '-download.jpg', fullPage: true, quality: 92 })
    await preview.close()
    await p.reload()
    await open.click()
    await check(4)
    await op.locator('.gb-square').click()
    await check(3)
    assert.equal((await saved()).signed, '')
    await primary.click()
    await check(4)
    // The operator changes the equipment after initial human approval.
    await p.evaluate(() => {
      const s = JSON.parse(localStorage['bw:grid.v1'])
      s.c.extras += 100
      localStorage.setItem('bw:grid.v1', JSON.stringify(s))
    })
    await p.reload()
    await open.click()
    await step(3).waitFor()
    assert.equal(await op.locator('.gb-secondary').count(), 0)
    assert.match((await op.locator('.gb-total').innerText()).replaceAll(/[\s,]/g, ''), /35660/)
    await primary.click()
    await check(4)
    await primary.click()
    await p.locator('.eg[data-m="10"]').waitFor()
    assert.match(await dialog.innerText(), /Meta Ads/)
    assert.equal((await saved()).scheduled.owner, 'Jan')
    assert.equal((await saved()).scheduled.due, 72)
    await p.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    await p.locator('.cd-dev').click()
    await p.locator('.gv-mode button').last().click()
    await p.locator('[data-node="api"]').click()
    await op.locator('.gb-lab').waitFor()
    await shot('api')
    const status = op.locator('.gb-lab [role=status]')
    assert.match(await status.textContent(), /BAD_MAPPING_email/)
    await op.locator('select').selectOption('name')
    await op.locator('.gb-secondary').click()
    assert.match(await status.textContent(), /BAD_MAPPING_name/)
    await op.locator('select').selectOption('contact')
    await op.locator('.gb-secondary').click()
    await op.locator('.gb-secondary').click()
    assert.match(await status.textContent(), /1 rekord|1 record/)
    await p.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    await p.locator('.cd-dev').click()
    await open.click()
    await dialog.getByRole('button', { name: en ? 'Start over' : 'Zacznij od nowa' }).click()
    await dialog.getByRole('button', { name: en ? 'Reset chapter' : 'Resetuj rozdział' }).click()
    await p.locator('.eg[data-m="1"]').waitFor()
    assert.equal(await saved(), null)
    console.log(ctx, 'passed')
  } catch (e) {
    await shot('failed')
    throw e
  } finally {
    await p.close()
  }
}
try {
  const cases = [
    [375, 667, false],
    [390, 844, true],
    [430, 932, false],
    [1440, 900, false],
  ]
  for (const [w, h, en] of cases)
    if (!process.env.WIDTH || process.env.WIDTH.split(',').includes(String(w))) await run(w, h, en)
  assert.deepEqual(issues, [])
} finally {
  await browser.close()
}
