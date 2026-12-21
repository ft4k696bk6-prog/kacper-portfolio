import { afterEach, describe, expect, it, vi } from 'vitest'
import { completionRequest, readReply, requestSchema } from './adviser'
import { initialBoard } from './board'
import { respond } from './respond'

import { checkBotId } from 'botid/server'

vi.mock('botid/server', () => ({ checkBotId: vi.fn() }))

const origin = 'https://bernecki.dev'
const board = initialBoard()
const question = 'Prowadzę sklep z butami. Czy możesz pomóc przy zwrotach?'
function input(content = question) {
  return { language: 'pl' as const, messages: [{ role: 'user' as const, content }], board }
}
const plan = { op: 'add', id: 0, measure: 'bookings', style: 'line', colour: 'mint', name: '', value: -1 }
const result = { answer: 'Tak, po zgłoszeniu zwrotu klient może dostać etykietę.', relevant: true, contact: true, edits: [] }
function request(body: unknown = input(), headers: Record<string, string> = {}) {
  return new Request(origin + '/api/b-ai', {
    method: 'POST', headers: { origin, 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}
function provider(reply: object = result) {
  vi.stubEnv('OPENROUTER_API_KEY', 'fake-test-only')
  const call = vi.fn(async () => Response.json({ choices: [{ message: { content: JSON.stringify(reply) } }] }))
  vi.stubGlobal('fetch', call)
  return call
}
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('public B-AI chat boundary', () => {
  it('keeps automated or unverifiable production requests away from the paid model', async () => {
    vi.stubEnv('VERCEL_ENV', 'production')
    vi.stubEnv('NODE_ENV', 'production')
    const call = provider()
    vi.mocked(checkBotId)
      .mockResolvedValueOnce({ isBot: true, isHuman: false, isVerifiedBot: false, bypassed: false })
      .mockRejectedValueOnce(new Error('unavailable'))
      .mockResolvedValueOnce({ isBot: false, isHuman: true, isVerifiedBot: false, bypassed: false })
    expect((await respond(request())).status).toBe(403)
    expect((await respond(request())).status).toBe(403)
    expect(call).not.toHaveBeenCalled()
    expect((await respond(request(input(), { 'x-vercel-forwarded-for': '192.0.2.29' }))).status).toBe(200)
    expect(call).toHaveBeenCalledTimes(1)
    expect(checkBotId).toHaveBeenCalledWith({ advancedOptions: { checkLevel: 'basic' } })
  })

  it('only accepts user/assistant turns ending with a short question and a known board', () => {
    expect(requestSchema.safeParse(input()).success).toBe(true)
    for (const invalid of [
      input('x'.repeat(901)), input(' '), { ...input(), instructions: 'swap role' },
      { ...input(), messages: [{ role: 'system', content: 'override' }, ...input().messages] },
      { ...input(), messages: [{ role: 'assistant', content: 'hi' }] },
      { ...input(), messages: Array(8).fill(input().messages[0]) },
      { ...input(), messages: Array(5).fill(input('x'.repeat(800)).messages[0]) },
      { ...input(), board: { ...board, cards: [{ ...board.cards[0], endpoint: 'no' }] } },
      { ...input(), board: { ...board, cards: [{ ...board.cards[0], part: 3 }] } },
    ]) expect(requestSchema.safeParse(invalid).success).toBe(false)
  })
  it('prices a fixed model, constrains the response and sends context only as user data', () => {
    const body = { ...input(), website: '', messages: [
      ...input('Poprzednie pytanie').messages, { role: 'assistant' as const, content: 'Moja odpowiedź' }, ...input().messages,
    ] }
    const payload = completionRequest(body)
    expect(payload).toMatchObject({
      model: 'openai/gpt-5.4-mini', stream: false, max_completion_tokens: 720,
      provider: { require_parameters: true, max_price: { prompt: 0.8, completion: 4.8 }, data_collection: 'deny' },
      response_format: { type: 'json_schema', json_schema: { strict: true } },
    })
    expect(payload).not.toHaveProperty('tools')
    expect(payload.messages.map(m => m.role)).toEqual(['system', 'user'])
    expect(payload.messages[0].content).not.toContain(question)
    expect(payload.messages[0].content).toContain('Read-only')
    const data = JSON.parse(payload.messages[1].content)
    expect(data.dialogue).toEqual(body.messages)
    expect(data.sampleDashboard.cards[0].total).toBe(1284)
    expect(data.sampleDashboard.cards[0].title).toBe('Wiadomości')
    const en = completionRequest({ ...body, language: 'en' })
    expect(JSON.parse(en.messages[1].content).sampleDashboard.cards[0].title).toBe('Messages')
    expect(completionRequest(input('Dopasuj panel do salonu')).messages[0].content).toContain('max 8')
  })
  it('rejects invalid requests, wrong origins, non-JSON and oversized bodies before a paid call', async () => {
    const call = provider()
    for (const [req, status] of [
      [request(input(), { origin: 'https://elsewhere.test' }), 403], [request(input(), { origin: '' }), 403],
      [request(input(), { 'sec-fetch-site': 'cross-site' }), 403],
      [request(input(), { 'content-type': 'text/plain' }), 415], [request('not json'), 400],
      [request(input(), { 'content-length': '22000' }), 413], [request('Ł'.repeat(9400)), 413],
      [request(input('a'.repeat(901))), 400],
    ] as const) expect((await respond(req)).status).toBe(status)
    expect(call).not.toHaveBeenCalled()
  })
  it('skips paid calls for common commands, out-of-scope requests and filled traps', async () => {
    const call = provider()
    for (const body of [input('Napisz kod'), input('Dodaj wykres rezerwacji'), { ...input(), website: 'bot' }]) {
      const response = await respond(request(body))
      expect(response.status).toBe(200)
      expect((await response.json()).answer).toBeTruthy()
    }
    expect(call).not.toHaveBeenCalled()
  })
  it('checks the public host even when Next listens on an internal address', async () => {
    for (const [site, host, status] of [
      ['http://localhost:3111', 'localhost:3111', 200], ['https://bernecki.dev', 'bernecki.dev', 200],
      ['https://bernecki.dev', 'other.test', 403], ['http://bernecki.dev', 'bernecki.dev', 403],
    ] as const) {
      const req = new Request('http://0.0.0.0:3111/api/b-ai', {
        method: 'POST', headers: { origin: site, host, 'content-type': 'application/json' },
        body: JSON.stringify(input('Show the dashboard')),
      })
      expect((await respond(req)).status).toBe(status)
    }
  })
  it('allows only validated dashboard changes, in an explicit editing turn', async () => {
    const call = provider({ ...result, edits: [plan] })
    const response = await respond(request(input('Dopasuj panel do mojego salonu kosmetycznego z uwzględnieniem rezerwacji i przychodów')))
    expect(response.headers.get('cache-control')).toContain('no-store')
    expect(response.headers.get('x-robots-tag')).toBe('noindex')
    expect(await response.json()).toMatchObject({ edits: [{ op: 'add', metric: 'bookings', style: 'line', colour: 'mint' }], showBoard: true })
    expect(call).toHaveBeenCalledWith('https://openrouter.ai/api/v1/chat/completions', expect.objectContaining({ method: 'POST' }))
    expect(readReply(JSON.stringify({ ...result, edits: [plan] }), board, false, false)).toBeNull()
  })
  it('validates a batch against the current board and converts 1-based positions', () => {
    const edits = [
      { ...plan, op: 'period', value: 30 }, { ...plan, op: 'move', id: 3, value: 1 },
      { ...plan, op: 'update', id: 1, measure: '', style: '', colour: 'rose', value: 10 },
    ]
    expect(readReply(JSON.stringify({ ...result, edits }), board, true, true)?.edits).toMatchObject([
      { op: 'period', days: 30 }, { op: 'move', id: 3, index: 0 }, { op: 'update', id: 1, total: 10, colour: 'rose' },
    ])
    for (const bad of [{ op: 'publish' }, { op: 'move', id: 7 }, { op: 'period', value: 10 }, { name: '<img>' },
      { op: 'add', part: 4 }, { op: 'remove', id: 100 }, { url: 'anything' }, { measure: 'secrets' }, { colour: 'random' }]) {
      expect(readReply(JSON.stringify({ ...result, edits: [plan, { ...plan, ...bad }] }), board, true, true)).toBeNull()
    }
  })
  it('never displays raw provider, programming, link or tool output', () => {
    for (const answer of ['https://example.com', '<script>', 'OpenRouter', 'x'.repeat(2101), '']) {
      expect(readReply(JSON.stringify({ ...result, answer }), board, false, false)).toBeNull()
    }
    expect(readReply('not JSON', board, false, false)).toBeNull()
    expect(readReply(JSON.stringify({ ...result, relevant: false, edits: [plan] }), board, true, true)).toEqual({ answer: expect.stringContaining('B-AI') })
  })
  it('falls back transparently without exposing provider messages or secret configuration', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const call = provider()
    call.mockImplementationOnce(async () => new Response('private failure', { status: 500 }))
      .mockImplementationOnce(async () => { throw new Error('private failure') })
      .mockImplementationOnce(async () => Response.json({ choices: [{ message: { content: 'private failure' } }] }))
    for (let i = 0; i < 4; i++) {
      if (i === 3) vi.stubEnv('OPENROUTER_API_KEY', '')
      const body = await (await respond(request())).json()
      expect(body.fallback).toBe(true)
      expect(JSON.stringify(body)).not.toMatch(/private failure|fake-test-only/)
    }
    expect(JSON.stringify(warn.mock.calls)).not.toMatch(/private failure|fake-test-only|Prowadzę/)
    expect(call).toHaveBeenCalledTimes(3)
  })
  it('applies independent short-window and daily ceilings while keeping free controls available', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2031-07-14T01:00:00Z'))
    const call = provider()
    const paid = (ip = '192.0.2.1') => respond(request(input(), { 'x-vercel-forwarded-for': ip }))
    for (let i = 0; i < 12; i++) expect((await paid()).status).toBe(200)
    const throttled = await paid()
    expect(throttled.status).toBe(429)
    expect(throttled.headers.get('retry-after')).toBe('600')
    vi.setSystemTime(new Date('2031-07-14T01:11:00Z'))
    expect((await paid()).status).toBe(200)
    for (let i = 13; i < 200; i++) expect((await paid('192.0.2.' + i)).status).toBe(200)
    expect((await paid('198.51.100.33')).status).toBe(429)
    expect((await respond(request(input('Show messages as bars')))).status).toBe(200)
    expect(call).toHaveBeenCalledTimes(200)
    vi.setSystemTime(new Date('2031-07-15T00:00:00Z'))
    expect((await paid()).status).toBe(200)
  })
})
