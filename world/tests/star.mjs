import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, webkit } from 'playwright'
import { playURL } from './fixture.mjs'

const gpu = process.env.GPU === '1'
const sizes = [
  [375, 667],
  [390, 844],
  [430, 932],
  [1440, 900],
]
const useKit = process.env.WEBKIT === '1'
const browser = useKit
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
      args: ['--no-sandbox', gpu ? '--enable-unsafe-swiftshader' : '--disable-webgl'],
    })
const issues = []

async function play(width, height) {
  const mobile = width < 600
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'reduce',
    locale: 'pl-PL',
  })
  let stage = 'entry'
  function report(message) {
    issues.push(width + ' / ' + stage + ' / ' + message)
  }
  page.on('pageerror', (e) => report(e.stack || e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' && !/creating WebGL context/.test(m.text())) report(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) report(r.status() + ' ' + r.url())
  })
  page.setDefaultTimeout(gpu ? 15000 : 4500)
  const cta = page.locator('.cd-cta')
  const dialog = page.locator('dialog[open]')
  const mission = (n) =>
    page
      .locator('[data-mission="' + n + '"]')
      .first()
      .waitFor()
  const game = () => page.evaluate(() => JSON.parse(localStorage['bw:star.ch03.v1']))
  const side = () => page.evaluate(() => JSON.parse(localStorage['bw:star.side.v1']))
  const shot = async (name) => {
    stage = name
    await page.locator('.cd-loader').waitFor({ state: 'detached', timeout: 12000 })
    if (await page.locator('.sc-stage:not(.sc-fallback)').count())
      await page.locator('.sc-stage canvas[data-ready]').waitFor({ state: 'attached', timeout: 15000 })
    await page.waitForTimeout(gpu || useKit ? 640 : 90)
    await page.screenshot({
      path: '/tmp/testSC-' + (useKit ? 'wk' : '') + width + '-' + name + '.jpg',
      quality: 92,
      timeout: 15000,
    })
  }
  // Check hit testing before a tap. Playwright locator.click() can scroll an unreachable
  // main action into view, hiding a broken mobile layout.
  async function press(loc, label) {
    await loc.waitFor()
    const result = await loc.evaluate((el) => {
      const r = el.getBoundingClientRect()
      const x = r.left + r.width / 2,
        y = r.top + r.height / 2
      const target = document.elementFromPoint(x, y)
      return {
        x,
        y,
        w: el.offsetWidth,
        h: el.offsetHeight,
        ok: el.contains(target),
        blockedBy: target?.tagName + '.' + target?.className,
        inView: r.top >= -1 && r.left >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1,
        pageWidth: document.documentElement.scrollWidth,
        scrollY,
      }
    })
    const msg = label + ' ' + JSON.stringify(result)
    assert.ok(result.ok && result.inView, msg)
    assert.ok(result.w >= 44 && result.h >= 44, msg)
    assert.ok(result.pageWidth <= width + 1 && result.scrollY === 0, msg)
    assert.ok(await loc.isEnabled(), msg)
    if (mobile) await page.touchscreen.tap(result.x, result.y)
    else await page.mouse.click(result.x, result.y)
    await page.waitForTimeout(70)
  }
  const action = async (label) => {
    await dialog.waitFor({ state: 'hidden' })
    const text = (await cta.textContent()).replace(/\s+/g, ' ').trim()
    if (label) assert.match(text, label)
    if (process.env.TRACE) console.log(width, stage, text)
    await press(cta, text)
  }
  const choice = async (name) => {
    const button = dialog.getByRole('button', {
      name,
      exact: typeof name === 'string',
    })
    if (mobile) await button.tap()
    else await button.click()
  }
  const exitSheet = async () => {
    await choice('Zamknij')
    await dialog.waitFor({ state: 'hidden' })
  }
  async function bonus() {
    await press(page.locator('.cd-nav').getByRole('button', { name: 'CRM', exact: true }), 'CRM')
    await shot('crm')
    await action(/Sprawdź regułę/)
    await action(/Napraw regułę/)
    await choice('Po wycofaniu zgody')
    await action(/Przygotuj kontakt/)
    await dialog.getByLabel('Opiekun').selectOption({ label: 'Ola' })
    await choice('Ułóż szkic')
    assert.ok((await dialog.locator('textarea').inputValue()).trim())
    await choice('Zapisz w CRM')
    await action(/Wróć do kampanii/)
    const { crm } = await side()
    assert.equal(crm.stop, 'consent')
    assert.equal(crm.plans[crm.selected].owner, 'Ola')
    assert.ok(!crm.blocked.includes(crm.selected))
    await press(page.locator('.cd-dev'), 'Developer Vision')
    await shot('dev')
    await page.getByRole('button', { name: /Debug the Import/ }).click()
    await shot('lab')
    await action(/Wybierz poprawkę/)
    await choice('Zmapuj pole modelu')
    await action(/Ponów zgłoszenie/)
    await page.getByRole('button', { name: 'Powtórz żądanie' }).click()
    await action(/Wróć do kampanii/)
    const { lab } = await side()
    assert.equal(lab.solved, true)
    assert.equal(lab.code, 'REPLAY_CACHED')
    assert.equal(lab.db.length, 1)
  }

  try {
    const start = await playURL(page)
    await page.goto(new URL(process.env.HTML ? '#/starcars/' : '/starcars/', start).href)
    await page.locator('.cd-intro').waitFor()
    await shot('intro')
    await action(/Odbierz zapytanie/)
    await mission(1)
    await shot('1')
    await press(page.locator('.cd-nav').getByRole('button', { name: 'Garaż' }), 'Garaż')
    await shot('garage')
    if (await page.locator('.sc-reset').isVisible()) {
      const explode = page.getByRole('button', { name: 'Rozłóż', exact: true })
      await press(explode, 'Rozłóż')
      assert.equal(await explode.getAttribute('aria-pressed'), 'true')
      if (!mobile) await shot('exploded')
      await press(explode, 'Złóż')
    } else {
      const image = page.locator('.sc-fallback img')
      await image.waitFor()
      const inside = await image.evaluate((el) => {
        const rect = el.getBoundingClientRect()
        const frame = el.parentElement.getBoundingClientRect()
        return Math.abs(rect.left - frame.left) <= 1 && Math.abs(rect.top - frame.top) <= 1
      })
      assert.ok(inside, 'Misplaced garage fallback photo')
      await press(page.locator('.sc-photos button').first(), 'Wnętrze')
      await shot('interior')
    }
    await action(/Wróć do kampanii/)
    await action(/Przeanalizuj zapytanie/)
    await action(/Dopytaj klienta/)
    await action(/Zapisz w CRM/)
    await mission(2)
    await shot('2')
    assert.ok((await game()).crm)
    await action(/Rozpocznij inspekcję/)
    await mission(3)
    await shot('3')
    await action(/Napraw.*2 600/)
    await action(/Następna szkoda/)
    await action(/Napraw.*1 800/)
    await action(/Oblicz koszt importu/)
    await mission(4)
    await shot('4')
    assert.equal((await game()).costs.repairs, 4400)
    await action(/Sprawdź ofertę/)
    await choice('Zapisz i przejdź do aukcji')
    await mission(5)
    await shot('5')
    for (let i = 0; i < 4; i++) await action(/Podbij do/)
    await action(/Zaplanuj transport/)
    await mission(6)
    await shot('6')
    assert.equal((await game()).auction.status, 'won')
    await action(/Zarezerwuj transport/)
    for (let i = 0; i < 14 && (await game()).mission === 6; i++) {
      const needsChoice = (await game()).shipping.event
      await action(needsChoice ? /Wybierz reakcję/ : undefined)
      if (needsChoice) await dialog.locator('.sd-choice').first().click()
      if ((await game()).shipping.stage === 4) await shot('atlantic')
    }
    await mission(7)
    await shot('7')
    for (const fix of ['Uzgodnij numer pojazdu', 'Dane zgodne', 'Usuń drugie naliczenie', 'Dane zgodne']) {
      await action(/Porównaj dane/)
      await choice(fix)
    }
    await action(/Przygotuj ofertę/)
    await mission(8)
    await shot('8')
    assert.ok((await game()).docs.every((doc) => doc.status === 'verified'))
    await action(/Przejrzyj i zatwierdź/)
    await shot('quote')
    if (!mobile) {
      const [download] = await Promise.all([page.waitForEvent('download'), choice('Pobierz PDF')])
      assert.match(download.suggestedFilename(), /^StarCars-DEMO-.+\.pdf$/)
      const pdf = await readFile(await download.path())
      assert.equal(pdf.toString('ascii', 0, 5), '%PDF-')
      assert.ok(
        pdf
          .toString('ascii', pdf.length - 16)
          .trimEnd()
          .endsWith('%%EOF'),
      )
    }
    await choice('Zatwierdzam')
    await action(/Przekaż samochód/)
    await mission(9)
    await shot('9')
    await action(/Zobacz podsumowanie/)
    await shot('summary')
    assert.equal(
      await dialog.getByRole('link', { name: 'Zobacz StarCars' }).getAttribute('href'),
      'https://star-cars.us/',
    )
    await exitSheet()
    if (!mobile || width === 375) await bonus()
    const completed = await game()
    assert.ok(completed.approved && completed.delivered)
    stage = 'resume'
    await page.reload()
    await mission(9)
    await cta.waitFor()
    assert.deepEqual(await game(), completed)
    if (!mobile) {
      stage = 'reset'
      await action(/Zobacz podsumowanie/)
      await choice('Zagraj ponownie')
      await choice('Rozpocznij od nowa')
      await page.locator('.cd-intro').waitFor()
      const reset = await game()
      assert.equal(reset.mission, 1)
      assert.ok(!reset.approved && !reset.delivered && reset.logs.length === 0)
    }
    console.log(
      width +
        '×' +
        height +
        ' campaign and save passed' +
        (!mobile ? ', including CRM and Debug the Import' : ''),
    )
  } catch (e) {
    report(e.stack || e.message)
    console.error(issues.at(-1))
    await page
      .screenshot({
        path: '/tmp/testSC-' + (useKit ? 'wk' : '') + width + '-error.jpg',
        quality: 92,
        timeout: 5000,
      })
      .catch(() => {})
  } finally {
    await page.close()
  }
}

try {
  const selected = sizes.filter(
    ([width]) => !process.env.WIDTH || process.env.WIDTH.split(',').includes(String(width)),
  )
  assert.ok(selected.length, 'WIDTH does not match a test viewport')
  for (const size of selected) await play(...size)
  assert.deepEqual(issues, [])
} finally {
  await browser.close()
}
