import { topics, type Topic } from './references'
import photos from './photos.json'

export type Evidence = { topic: Topic; title: string; extract: string; articlePhoto?: number }
const cache = new Map<Topic, { until: number; work: Promise<Evidence | undefined> }>()

// Only the editorial topic can affect this request. Images come from reviewed
// photo sets, never arbitrary URLs in model output or third-party HTML.
async function lookup(topic: Topic): Promise<Evidence | undefined> {
  const title = topics[topic][3]
  const params = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', redirects: '1',
    prop: 'extracts|pageimages|images', explaintext: '1', exintro: '1', exchars: '700', titles: title,
    piprop: 'name', pilicense: 'free', imlimit: '32',
  })
  const response = await fetch('https://en.wikipedia.org/w/api.php?' + params, {
    headers: { 'User-Agent': 'Bernecki.dev/1.0 (https://bernecki.dev/b-ai/)', Accept: 'application/json' },
    redirect: 'error', signal: AbortSignal.timeout(2400),
  })
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return
  const page = (await response.json())?.query?.pages?.[0]
  if (page?.ns !== 0 || typeof page.extract !== 'string' || typeof page.title !== 'string') return
  const extract = page.extract.replace(/\s+/g, ' ').trim().slice(0, 700)
  if (extract.length < 60 || /(?:^.{0,80}may refer to|https?:|<|>)/i.test(extract)) return
  // Match the source's current lead image or one of its other photos to
  // vetted, locally hosted Commons thumbnails with rights and attribution.
  // Never send an external URL or file name through to the browser.
  const pictures: unknown[] = [page.pageimage, ...(Array.isArray(page.images) ? page.images.slice(0, 32).map((i: { title?: unknown } | null) => i?.title) : [])]
  for (const picture of pictures) {
    if (typeof picture !== 'string') continue
    const name = picture.replace(/^File:/, '').replaceAll('_', ' ')
    const articlePhoto = photos[topic].findIndex(x => x.url.startsWith('https://commons.wikimedia.org/') && x.title === name)
    if (articlePhoto !== -1) return { topic, title: page.title.slice(0, 96), extract, articlePhoto }
  }
  return { topic, title: page.title.slice(0, 96), extract }
}

export function evidenceFor(topic: Topic) {
  const now = Date.now()
  const cached = cache.get(topic)
  if (cached && cached.until > now) return cached.work
  const entry = { until: now + 6 * 3600_000, work: lookup(topic).catch(() => undefined) }
  cache.set(topic, entry)
  void entry.work.then(result => { if (!result) entry.until = now + 90_000 })
  return entry.work
}
