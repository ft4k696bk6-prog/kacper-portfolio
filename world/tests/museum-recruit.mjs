import { chromium } from 'playwright'
import { playURL } from './fixture.mjs'
import assert from 'node:assert/strict'
import { projects, technologies } from '../src/museum/registry.ts'
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'],
})
try {
  for (const width of [375, 1440]) {
    const p = await b.newPage({
      viewport: { width, height: width === 375 ? 667 : 900 },
      reducedMotion: 'reduce',
    })
    p.setDefaultTimeout(9000)
    const issues = [],
      fetched = []
    p.on('response', (r) => {
      fetched.push(r.url())
      if (r.status() >= 400) issues.push([r.status(), r.url()])
    })
    p.on('console', (e) => {
      if (e.type() === 'error') issues.push(e.text().slice(0, 200))
    })
    p.on('pageerror', (e) => issues.push(e.message))
    const origin = await playURL(p)
    const open = async (query) => {
      await p.goto(new URL((process.env.HTML ? '#/technical/' : '/technical/') + query, origin).href)
      await p.waitForSelector('.tm-root')
    }
    await open('')
    const search = p.locator('input[aria-label="Szukaj"]')
    const count = () => p.locator('.tm-list .tm-entry').count()
    assert.equal(await count(), projects.length)
    await search.fill('Cardevo')
    assert.equal(await count(), 1)
    await search.fill('')
    await p.locator('select').first().selectOption('ai')
    assert.equal(await count(), projects.filter((x) => x.area.includes('ai')).length)
    await p.locator('.tm-tabs a').nth(1).click()
    assert.equal(await count(), technologies.length)
    await search.fill('PostgreSQL')
    assert.equal(await count(), 1)
    await p.locator('.tm-entry').first().click()
    assert.match(p.url(), /technology=pg/)
    await open('?case=b-crm')
    await p.waitForSelector('.tm-panel h2:has-text("B-CRM")')
    await open('?code=nutri')
    const form = p.locator('.mx-code form'),
      result = p.locator('.mx-code output b')
    await form.locator('input').first().fill('90')
    await form.locator('input').last().fill('50')
    await form.locator('button').click()
    assert.match(await result.innerText(), /100%/)
    await form.locator('input').last().fill('0')
    await form.locator('button').click()
    assert.match(await result.innerText(), /→ 0%/)
    await open('?code=leasing')
    await p.waitForSelector('.mx-code[aria-label="formatPLN"]')
    await form.locator('input').first().fill('13,78')
    await form.locator('button').click()
    assert.match(await result.innerText(), /14 zł/)
    assert(!fetched.some((x) => /\/assets\/(Scene|three|Lab-)/i.test(x)))
    assert.deepEqual(issues, [])
    console.log(width, 'Overview OK', fetched.length, 'resources. No scene loaded.')
    await p.close()
  }
} finally {
  await b.close()
}
