import { checkBotId } from 'botid/server'
import { completionRequest, readReply, requestSchema } from './adviser'
import { directReply, scopeReply, wantsEdit } from './intent'
import { evidenceFor } from './research'
import { researchRequest, topicFor } from './references'
import { coach, guideFallback } from './guide'
import { offlineReply } from './examples'

const maxBytes = 18_000
const windowMs = 10 * 60_000
const requests = new Map<string, { until: number; count: number }>()
let day = 0, calls = 0

// Deliberately local to this route. Per-instance throttling supplements the
// request, output and unit-price ceilings. It is not a shared billing ledger.
function throttled(headers: Headers) {
  const now = Date.now()
  const date = Math.floor(now / 86_400_000)
  if (date !== day) { day = date; calls = 0 }
  const ip = (headers.get('x-vercel-forwarded-for') || headers.get('x-real-ip')
    || headers.get('x-forwarded-for') || 'local').split(',')[0].trim().slice(0, 64)
  for (const [key, entry] of requests) if (entry.until <= now) requests.delete(key)
  const entry = requests.get(ip) ?? { count: 0, until: now + windowMs }
  if (entry.count >= 12 || calls >= 200 || requests.size >= 4096) return true
  requests.set(ip, { ...entry, count: entry.count + 1 })
  calls += 1
  return false
}

function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: {
    'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex',
    ...(status === 429 ? { 'Retry-After': '600' } : {}),
  } })
}

// Bound the body even with chunked transfer or a missing Content-Length.
async function read(request: Request) {
  const reader = request.body?.getReader()
  if (!reader) return null
  let bytes = 0
  let content = ''
  const decoder = new TextDecoder()
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    bytes += value.byteLength
    if (bytes > maxBytes) {
      await reader.cancel()
      return 'oversize'
    }
    content += decoder.decode(value, { stream: true })
  }
  return JSON.parse(content + decoder.decode())
}

export async function respond(request: Request) {
  const headers = request.headers
  const origin = headers.get('origin')
  // Next may build request.url using its internal listen address. A browser
  // sends the public host (including a development port) in Host and Origin.
  const host = headers.get('host') || new URL(request.url).host
  const loopback = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)
  const same = origin === 'https://' + host || (loopback && origin === 'http://' + host)
  if (!same || headers.get('sec-fetch-site') === 'cross-site') {
    return json({ error: 'origin' }, 403)
  }
  if (headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return json({ error: 'type' }, 415)
  }
  if (Number(headers.get('content-length')) > maxBytes) return json({ error: 'size' }, 413)
  const raw = await read(request).catch(() => null)
  if (raw === 'oversize') return json({ error: 'size' }, 413)
  const input = requestSchema.safeParse(raw)
  if (!input.success) return json({ error: 'input' }, 400)
  const { language, messages, board, website } = input.data
  const en = language === 'en'
  if (website) return json(scopeReply(en))
  const question = messages.at(-1)!.content
  const local = input.data.guide ? coach(question, en, input.data.draft) : directReply(question, board, en)
  if (local) return json(local)
  const fallback = () => json(input.data.guide ? guideFallback(en, input.data.draft, question) : offlineReply(messages, en))
  const key = process.env.OPENROUTER_API_KEY?.trim()
  if (!key) return fallback()
  // Only paid conversations require verification. Public pages and local chart edits stay accessible.
  if (process.env.VERCEL_ENV === 'production' && process.env.NODE_ENV === 'production') {
    const verdict = await checkBotId({ advancedOptions: { checkLevel: 'basic' } }).catch(() => null)
    if (!verdict || verdict.isBot) return json({ error: 'verification' }, 403)
  }
  if (throttled(headers)) return json({ error: 'limit' }, 429)

  try {
    const topic = researchRequest(question) && !wantsEdit(question)
      ? messages.filter(m => m.role === 'user').reverse().map(m => topicFor(m.content)).find(Boolean) : undefined
    const evidence = topic ? await evidenceFor(topic) : undefined
    const upstream = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST', cache: 'no-store',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(18_000)]),
      headers: {
        Authorization: 'Bearer ' + key, 'Content-Type': 'application/json',
        'HTTP-Referer': 'https://bernecki.dev/b-ai/', 'X-Title': 'B-AI for business',
      },
      body: JSON.stringify(completionRequest(input.data, evidence)),
    })
    if (upstream.ok) {
      const result = await upstream.json()
      const rawAnswer = result?.choices?.[0]?.message?.content
      if (typeof rawAnswer === 'string') {
        const reply = readReply(rawAnswer, board, en, !input.data.guide && wantsEdit(question), question)
        if (reply) return json(evidence && reply.answer !== scopeReply(en).answer
          ? { ...reply, reference: evidence.topic, articlePhoto: evidence.articlePhoto } : reply)
      }
      console.warn('B-AI rejected the response format')
    } else {
      console.warn('B-AI provider status', upstream.status)
    }
  } catch {
    // Keep diagnostics free of questions, history, account errors and raw output.
    if (!request.signal.aborted) console.warn('B-AI provider unavailable')
  }
  return fallback()
}
