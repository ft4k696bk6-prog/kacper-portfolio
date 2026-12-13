import { chromium } from 'playwright'
import { playURL } from './fixture.mjs'
import assert from 'node:assert/strict'
import { createGame, reduce, summarize } from '../src/ops/engine.ts'
const start = createGame(0)
const complete = [
  { type: 'channel', channel: 'email', on: true },
  { type: 'link', from: 'crm', to: 'assign' },
  { type: 'contact', id: 1 },
  { type: 'approve', id: 1 },
  { type: 'contact', id: 2 },
].reduce(reduce, start)
assert.ok(summarize(complete, true).won)
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-webgl'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(7500)
  const tap = (s) => page.locator(s).first().tap()
  await page.goto(await playURL(page))
  await page.locator(".pilot-act").first().waitFor()
  await page.evaluate(
    ([won, later]) => {
      localStorage.setItem('bw:crm.v3.0', JSON.stringify(won))
      localStorage.setItem('bw:crm.v3.1', JSON.stringify(later))
    },
    [complete, createGame(1)],
  )
  await page.reload()
  await tap('.pilot-act[data-kind="done"]')
  await tap('.restart-won')
  await tap('dialog[open] .primary-op')
  await page.locator('.pilot-act[data-kind="intro"]').waitFor()
  const [fresh, other] = await page.evaluate(() =>
    [0, 1].map((i) => JSON.parse(localStorage.getItem('bw:crm.v3.' + i))),
  )
  assert.deepEqual(fresh, start)
  assert.deepEqual(other, createGame(1))
  console.log('PASS existing save and isolated restart')
} finally {
  await browser.close()
}
