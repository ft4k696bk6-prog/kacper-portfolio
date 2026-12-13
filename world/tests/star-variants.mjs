import { chromium } from 'playwright'
import { playURL } from './fixture.mjs'
import assert from 'node:assert/strict'
import { createGame, reduce, total } from '../src/star/engine.ts'
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--disable-webgl', '--no-sandbox'],
})
try {
  const errors = []
  const p = await b.newPage({
    viewport: { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  p.setDefaultTimeout(7500)
  const q = (sel) => p.locator(sel).first(),
    btn = (str) => p.getByRole('button', { name: str, exact: true }).first(),
    tap = async (s) => btn(s).tap(),
    cta = () => q('.cd-cta').tap()
  const save = () => p.evaluate(() => JSON.parse(localStorage['bw:star.ch03.v1']))
  const origin = await playURL(p),
    url = new URL(process.env.HTML ? '#/starcars/' : '/starcars/', origin).href
  await p.goto(url)
  await q('.cd-intro').waitFor()
  const g = [
    { type: 'analyze' },
    { type: 'clarify' },
    { type: 'crm' },
    { type: 'inspect' },
    { type: 'mark', part: 'front', choice: 'repair' },
    { type: 'calculate' },
  ].reduce(reduce, createGame())
  await p.evaluate((g) => {
    localStorage.setItem('bw:star.ch03.v1', JSON.stringify(g))
    localStorage.setItem('bw:star.active', 'true')
  }, g)
  await p.reload()
  await q('.sc-orbit button').tap()
  const field = q('dialog input')
  await field.fill('-34')
  assert(await q('.sc-apply').isDisabled())
  await field.fill('28000')
  await p.screenshot({ path: '/tmp/sc-cost-editor.jpg' })
  await q('.sc-apply').tap()
  let now = await save()
  assert.equal(now.costs.price, 28000)
  assert(total(now).remaining < 0)
  await cta()
  await tap('Zapisz i przejdź do aukcji')
  await tap('Pas')
  await tap('Pas')
  assert.equal((await save()).auction.status, 'lost')
  await cta()
  assert.equal((await save()).auction.status, 'open')
  await tap('Wycofaj')
  assert.equal((await save()).auction.status, 'withdrawn')
  await tap('Wybierz inny pojazd')
  await q('.si-switch>button:last-child').tap()
  assert.equal((await save()).lot, 1)
  await tap('Filtry')
  await p.locator('.si-filters select').nth(3).selectOption({ value: 'Toronto' })
  await q('.si-filters .cd-primary').tap()
  assert.equal((await save()).lot, 2)
  await tap('Misje')
  await tap('Przywróć poprzedni wariant')
  assert.equal((await save()).auction.status, 'withdrawn')
  await q('.cd-nav button').tap()
  await q('.sc-map2 button').tap()
  await cta()
  assert.equal((await save()).mission, 1)
  await q('.cd-status').tap()
  await q('dialog header button').tap()
  await tap('Ustawienia')
  await tap('English')
  await p.waitForFunction(() => document.documentElement.lang === 'en')
  await q('.cd-dev').tap()
  await q('.graph-chip').waitFor()
  for (const n of await p.locator('.graph-chip').all()) {
    await n.tap()
    await q('dialog details summary').tap()
    const data = JSON.parse(await q('dialog pre').textContent())
    assert(data.input && data.output)
    await tap('Close')
  }
  await tap('Developer Vision')
  await tap('Project')
  await q('.sc-logo').waitFor()
  await tap('Close')
  await q('.cd-brand').tap()
  await q('dialog.portfolio').waitFor()
  await p.keyboard.press('Escape')
  await q('button.mapbtn').tap()
  await p.locator('.atlas nav button').nth(3).tap()
  await q('.star .cd-cta').waitFor()
  assert.deepEqual(errors, [])
  console.log(
    'PASS cost edits, invalid and over budget, loss, re-auction, withdrawal, CAD filters, restore, map, language, 12 architecture nodes, project & world → StarCars',
  )
} finally {
  await b.close()
}
