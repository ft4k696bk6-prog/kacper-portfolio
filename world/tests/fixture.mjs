import { resolve, sep } from 'node:path'
import { existsSync } from 'node:fs'
export const fallbackURL = 'http://localhost/b-crm-offline.html'
// Exercise either the built split chunks or the offline document without any
// network services. BASE_URL optionally targets an already running dev app.
export async function playURL(page) {
  if (process.env.BASE_URL) return process.env.BASE_URL
  await page.context().setOffline(true)
  if (process.env.HTML) {
    const path = resolve(process.env.HTML)
    await page.route(fallbackURL, (route) => route.fulfill({ path, contentType: 'text/html' }))
    return fallbackURL
  }
  const root = resolve('dist') + sep
  const origin = 'http://localhost'
  await page.route(origin + '/**', (route) => {
    const url = new URL(route.request().url())
    const path = resolve(root, '.' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : ''))
    if (!path.startsWith(root) || !existsSync(path))
      return route.fulfill({ status: 404, body: 'Missing asset' })
    return route.fulfill({ path })
  })
  return origin + '/b-crm/'
}
// Start with guidance already unlocked and switched off. Run the legacy
// full-panel tests independently of the guided campaign's fixtures.
export async function freePlay(page) {
  await page.addInitScript(() => {
    localStorage.setItem('bw:crm.exploration', 'true')
    localStorage.setItem('bw:crm.guide', 'false')
  })
  return playURL(page)
}
