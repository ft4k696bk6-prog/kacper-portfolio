import { baiEvent } from '@/lib/bai/analytics'
import { useCallback, useEffect, useRef, useState } from 'react'
import { changeBoard, initialBoard, maxCards, validBoard, type Board, type Card, type Edit } from '@/lib/bai/board'
import { choicesOf, coach, guideFallback, introduction, proposalOf, type Proposal } from '@/lib/bai/guide'
import { directReply, editedChart, followUp, outsideScope, plain, questionLimit, scopeReply, wantsEdit, type Reply, type Turn } from '@/lib/bai/intent'
import { isTopic, researchRequest, topicFor, type Topic } from '@/lib/bai/references'
import { offlineReply } from '@/lib/bai/examples'
import { pictogram } from '@/lib/bai/pictogram'

export type Message = Turn & {
  board?: boolean; contact?: boolean; fallback?: boolean; retry?: boolean; chart?: string
  symbol?: string; proposal?: Proposal; choices?: string[]
  topic?: Topic; reference?: Topic; visual?: boolean; articlePhoto?: number
}
export type Thread = { id: string; title: string; updated: number; messages: Message[]; guide?: boolean }
const boardKey = 'bernecki:bai:dashboard:1'
const chatKey = 'bernecki:bai:history:1'
const activeKey = 'bernecki:bai:active:1'
const undoKey = 'bernecki:bai:undo:1'
const undoLimit = 15
const maxThreads = 24
const maxTurns = 60

function readThreads() {
  const raw = JSON.parse(localStorage.getItem(chatKey) ?? '[]')
  if (!Array.isArray(raw)) return []
  return raw.slice(0, maxThreads).filter((t: Thread) => t && typeof t.id === 'string'
    && typeof t.title === 'string' && Number.isFinite(t.updated) && Array.isArray(t.messages)
    && t.messages.length <= maxTurns && t.messages.every(m => m && (m.role === 'assistant' || m.role === 'user')
      && typeof m.content === 'string' && m.content.length <= 2400)) as Thread[]
}

function context(messages: Message[]): Turn[] {
  // Keep the most recent exchange and the closing question even in a long
  // answer. Only the text and role leave the browser.
  const turns: Turn[] = []
  let left = 3600
  for (const { role, content } of messages.filter(m => !m.retry).slice(-7).reverse()) {
    if (left < 100) break
    const size = Math.min(questionLimit, left)
    const tail = Math.floor(size * .4)
    const text = content.length > size ? content.slice(0, size - tail - 1) + '…' + content.slice(-tail) : content
    turns.unshift({ role, content: text })
    left -= text.length
  }
  return turns
}

async function ask(messages: Message[], board: Board, en: boolean, controller: AbortController, guide = false): Promise<Reply & { retry?: boolean }> {
  const turns = context(messages)
  const question = turns.at(-1)!.content
  const previous = messages.at(-2)
  const draft = guide ? proposalOf(previous?.proposal) : undefined
  const local = guide ? coach(question, en, draft)
    : directReply(question, board, en) ?? followUp(question, board, en, previous?.role === 'assistant' ? previous.chart : undefined)
  if (local) return local
  const timer = window.setTimeout(() => controller.abort('timeout'), 22000)
  try {
    const response = await fetch('/api/b-ai', {
      method: 'POST', cache: 'no-store', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: turns, language: en ? 'en' : 'pl', board, ...(guide && { guide, draft }) }),
      signal: controller.signal,
    })
    if (response.status === 403) return {
      answer: en ? 'We could not verify this browser. Reload the page and try again, or request a callback.'
        : 'Nie udało się zweryfikować przeglądarki. Odśwież stronę i spróbuj ponownie lub poproś o kontakt.',
      contact: true, retry: true,
    }
    if (response.status === 429) return {
      ...(guide && guideFallback(en, draft, question)),
      answer: en
        ? 'Please wait a few minutes before asking another question. You can still customise the charts here or request a custom quote.'
        : 'Kolejne pytanie możesz zadać za kilka minut. Nadal możesz edytować wykresy i poprosić o wycenę.',
      contact: true, retry: true,
    }
    const result = response.ok && await response.json()
    if (typeof result?.answer === 'string' && result.answer.trim()) return {
      answer: result.answer, fallback: result.fallback === true, retry: result.fallback === true,
      symbol: pictogram(result.symbol),
      reference: isTopic(result.reference) ? result.reference : undefined,
      illustration: isTopic(result.illustration) ? result.illustration : undefined,
      articlePhoto: Number.isInteger(result.articlePhoto) ? result.articlePhoto : undefined,
      proposal: proposalOf(result.proposal), choices: choicesOf(result.choices),
      contact: result.contact === true, showBoard: result.showBoard === true,
      edits: !guide && wantsEdit(question) && Array.isArray(result.edits) ? result.edits : undefined,
    }
  } catch { /* The examples and local dashboard stay usable offline. */ }
  finally { clearTimeout(timer) }
  return { ...(guide ? guideFallback(en, draft, question) : offlineReply(turns, en)), retry: true }
}

export function useSession(en: boolean, revealPanel: (cardId?: number) => void) {
  const [board, setBoard] = useState(initialBoard)
  const [undoList, setUndo] = useState<Board[]>([])
  const [highlight, setHighlight] = useState<number[]>([])
  const [note, setNote] = useState('')
  const [threads, setThreads] = useState<Thread[]>([])
  const [active, setActive] = useState('')
  const [ready, setReady] = useState(false)
  const [pending, setPending] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const request = useRef<AbortController | null>(null)
  const latest = useRef(board)
  const inbox = useRef(threads)
  const notice = useRef(0)
  const current = threads.find(t => t.id === active)

  useEffect(() => {
    try {
      const loaded = JSON.parse(localStorage.getItem(boardKey) ?? 'null')
      if (validBoard(loaded)) setBoard(latest.current = loaded)
      else localStorage.setItem(boardKey, JSON.stringify(latest.current))
      setThreads(inbox.current = readThreads())
      setActive(sessionStorage.getItem(activeKey) || '')
      const saved = JSON.parse(sessionStorage.getItem(undoKey) ?? 'null')
      if (saved && saved.current === JSON.stringify(latest.current) && Array.isArray(saved.stack)
        && saved.stack.length <= undoLimit && saved.stack.every(validBoard)) setUndo(saved.stack)
    } catch { setStorageError(true) }
    setReady(true)
    return () => {
      request.current?.abort()
      request.current = null
      clearTimeout(notice.current)
    }
  }, [])

  useEffect(() => {
    if (!ready) return
    try {
      if (active) sessionStorage.setItem(activeKey, active)
      else sessionStorage.removeItem(activeKey)
    } catch { setStorageError(true) }
  }, [ready, active])

  useEffect(() => {
    if (!ready) return
    try {
      const current = JSON.stringify(board)
      // Only restore undo in a tab whose last dashboard still matches.
      if (undoList.length) sessionStorage.setItem(undoKey, JSON.stringify({ current, stack: undoList }))
      else sessionStorage.removeItem(undoKey)
    } catch { setStorageError(true) }
  }, [board, ready, undoList])

  // Only an explicit local action writes to shared storage. Mirroring a
  // storage event into React state must not echo an older snapshot back.
  function writeBoard(next: Board) {
    setBoard(latest.current = next)
    try { localStorage.setItem(boardKey, JSON.stringify(next)) } catch { setStorageError(true) }
  }
  function writeThreads(update: (records: Thread[]) => Thread[]) {
    const records = update(inbox.current)
    setThreads(inbox.current = records)
    try {
      if (records.length) localStorage.setItem(chatKey, JSON.stringify(records))
      else localStorage.removeItem(chatKey)
    } catch { setStorageError(true) }
  }

  function announce(message: string, ids: number[] = []) {
    setHighlight(ids)
    setNote(message)
    clearTimeout(notice.current)
    notice.current = window.setTimeout(() => { setNote(''); setHighlight([]) }, 5200)
  }

  function apply(edits: Edit[], message?: string) {
    const previous = latest.current
    const next = changeBoard(previous, edits)
    if (!next) return false
    const changed = next.cards.filter((c, i) => previous.cards[i] !== c).map(c => c.id)
    if (JSON.stringify(next) !== JSON.stringify(previous)) {
      setUndo(list => [...list.slice(1 - undoLimit), previous])
      writeBoard(next)
      baiEvent('bai_dashboard_edit')
    }
    announce(message || (en ? 'Dashboard updated' : 'Panel zaktualizowany'), changed)
    return true
  }
  function undo() {
    const previous = undoList.at(-1)
    if (!previous) return false
    setUndo(history => history.slice(0, -1))
    writeBoard(previous)
    announce(en ? 'Change undone' : 'Cofnięto zmianę')
    return true
  }
  const stop = useCallback(() => {
    request.current?.abort()
    request.current = null
    setPending(false)
  }, [])

  // Keep the selected thread local to this tab, but respect changes from
  // another tab, especially a deletion while a reply is still in flight.
  useEffect(() => {
    if (!ready) return
    function sync(event: StorageEvent) {
      try {
        if (event.storageArea !== localStorage) return
        if (!event.key || event.key === chatKey) {
          const records = readThreads()
          const selected = records.find(t => t.id === active)
          if (current && (!selected || selected.updated !== current.updated)) stop()
          if (active && !selected) setActive('')
          setThreads(inbox.current = records)
        }
        if (!event.key || event.key === boardKey) {
          const saved = JSON.parse(localStorage.getItem(boardKey) ?? 'null')
          const next = validBoard(saved) ? saved : initialBoard()
          if (JSON.stringify(next) === JSON.stringify(latest.current)) return
          setBoard(latest.current = next)
          setUndo([])
          setHighlight([])
          setNote('')
        }
      } catch { setStorageError(true) }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [ready, active, current, stop])

  function select(id = '') {
    stop()
    setActive(id)
  }
  function startGuide() {
    if (!ready || pending) return
    const { answer, choices } = introduction(en)
    const record: Thread = {
      id: Date.now().toString(36), updated: Date.now(), guide: true,
      title: en ? 'Design a chart' : 'Własny wykres',
      messages: [{ role: 'assistant', content: answer, choices }],
    }
    writeThreads(old => [record, ...old].slice(0, maxThreads))
    select(record.id)
  }
  function accept(proposal: Proposal, replace?: Card, confirmation?: string) {
    const draft = proposalOf(proposal)
    if (!draft || pending || !current || board !== latest.current || !current.messages.at(-1)?.proposal) return
    const operation: Edit = replace ? { op: 'update', id: replace.id, ...draft, name: draft.name || '', total: draft.total || 0 }
      : { op: 'add', ...draft }
    if (!apply([operation], en ? 'Chart saved' : 'Wykres zapisany')) return
    const chart = editedChart(board, latest.current, [operation])
    const saved: Message = { role: 'assistant', content: en ? 'Chart added to your dashboard.' : 'Wykres jest już w Twoim panelu.', chart, board: true }
    writeThreads(old => old.map(t => t.id !== active ? t : { ...t, guide: false, updated: Date.now(),
      messages: confirmation ? [...t.messages.slice(2 - maxTurns), { role: 'user', content: confirmation }, saved]
        : [...t.messages.slice(0, -1), { ...t.messages.at(-1)!, chart, proposal: undefined, choices: undefined, board: true }],
    }))
    const id = replace?.id ?? latest.current.cards.at(-1)?.id
    requestAnimationFrame(() => revealPanel(id))
  }
  function remove(id?: string) {
    if (active === id || !id) select()
    writeThreads(old => id ? old.filter(t => t.id !== id) : [])
  }
  function rename(id: string, title: string) {
    if (!title.trim()) return
    writeThreads(old => old.map(t => t.id === id ? { ...t, title: title.trim().slice(0, 70) } : t))
  }
  async function send(input: string, retry = false, regular = false) {
    const question = input.trim()
    if (!question || question.length > questionLimit || request.current || !ready) return
    // A command from the dashboard must not get trapped in chart design.
    const thread: Thread = (regular && current?.guide ? undefined : current) || {
      id: Date.now().toString(36), title: question.slice(0, 65), messages: [], updated: Date.now(),
    }
    if (!retry) {
      if (!thread.messages.some(m => m.role === 'user')) baiEvent('bai_chat_start')
      baiEvent('bai_message')
    }
    const before = retry ? thread.messages.slice(0, thread.messages.at(-1)?.role === 'assistant' ? -2 : -1) : thread.messages
    const draft = !regular && !retry && proposalOf(before.at(-1)?.proposal)
    const approved = draft && /^(?:dodaj(?: go| ten wykres)? do (?:mojego )?panelu|dodaj ten wykres|zapisz wykres|add(?: it| this chart)? to (?:my |the )?dashboard|add this chart|save (?:this )?chart)[.!]*$/.test(plain(question))
    if (approved && latest.current.cards.length < maxCards) return accept(draft, undefined, question)
    const messages: Message[] = [...before.slice(-maxTurns + 2), { role: 'user', content: question }]
    function save(turns: Message[]) {
      const record = { ...thread, updated: Date.now(), messages: turns }
      writeThreads(old => [record, ...old.filter(t => t.id !== thread.id)].slice(0, maxThreads))
    }
    if (approved) {
      save([...messages, { role: 'assistant', proposal: draft, content: en
        ? 'Your dashboard is full. Which chart should this one replace?' : 'Panel jest pełny. Który wykres chcesz zastąpić?' }])
      return
    }
    const controller = new AbortController()
    request.current = controller
    setPending(true)
    save(messages)
    setActive(thread.id)
    const requested = latest.current
    // Chart suggestions can also appear in ordinary conversation. Keep
    // "make it green" scoped to a pending preview until it is saved.
    const revision = draft && !thread.guide ? coach(question, en, draft) : undefined
    const result: Reply & { retry?: boolean } = revision?.proposal ? revision
      : await ask(messages, requested, en, controller, thread.guide)
    if (request.current !== controller) return
    request.current = null
    setPending(false)
    let answer = result.answer
    let changed = false
    if (result.undo) {
      changed = undo()
      if (!changed) answer = en ? 'There’s no change to undo yet.' : 'Nie ma jeszcze zmiany do cofnięcia.'
    } else if (result.edits?.length) {
      changed = requested === latest.current && apply(result.edits, en ? 'Updated from the chat' : 'Zmieniono w czacie')
      if (!changed) answer = en
        ? 'The dashboard has changed in the meantime. I left your new settings in place. Please repeat the change.'
        : 'W międzyczasie panel się zmienił. Zachowałem Twoje nowe ustawienia. Powtórz proszę polecenie.'
    }
    const chart = changed && result.edits ? editedChart(requested, latest.current, result.edits) : undefined
    const visual = researchRequest(question)
    const related = result.reference || result.illustration || topicFor(question, result.symbol)
      || (visual ? before.slice().reverse().find(turn => isTopic(turn.topic))?.topic || topicFor(answer) : undefined)
    const topic = !changed && !result.showBoard && (!result.proposal || visual) && !outsideScope(question) && answer !== scopeReply(en).answer
      && (visual || (!thread.guide && answer.length > 180 && !before.some(turn => turn.topic === related)))
      ? related : undefined
    save([...messages, { role: 'assistant', content: answer, chart, board: result.showBoard || changed,
      topic, visual, reference: result.reference, articlePhoto: result.articlePhoto,
      proposal: result.proposal, choices: result.choices,
      contact: result.contact, fallback: result.fallback, retry: result.retry, symbol: result.symbol }])
    if (changed || result.reveal) {
      const id = chart ? latest.current.cards.find(card => JSON.stringify(card) === chart)?.id : undefined
      requestAnimationFrame(() => revealPanel(id))
    }
  }

  return { board, canUndo: undoList.length > 0, apply, undo, highlight, note, threads, current, select, remove, rename, startGuide, accept,
    send, askFromPage: (question: string) => send(question, false, true), pending, stop, ready, storageError }
}
export type Session = ReturnType<typeof useSession>
