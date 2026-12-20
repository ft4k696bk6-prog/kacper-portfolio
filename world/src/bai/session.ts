import { useCallback, useEffect, useRef, useState } from 'react'
import { changeBoard, initialBoard, validBoard, type Board, type Edit } from '@/lib/bai/board'
import { directReply, questionLimit, wantsEdit, type Reply, type Turn } from '@/lib/bai/intent'
import { offlineReply } from '@/lib/bai/examples'

export type Message = Turn & { board?: boolean; contact?: boolean; fallback?: boolean; retry?: boolean }
export type Thread = { id: string; title: string; updated: number; messages: Message[] }
const boardKey = 'bernecki:bai:dashboard:1'
const chatKey = 'bernecki:bai:history:1'
const activeKey = 'bernecki:bai:active:1'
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
  return messages.filter(m => !m.retry).slice(-7).map(({ role, content }, i, items) => ({
    role, content: content.slice(0, i === items.length - 1 ? questionLimit : 430),
  }))
}

async function ask(messages: Message[], board: Board, en: boolean, controller: AbortController): Promise<Reply & { retry?: boolean }> {
  const turns = context(messages)
  const question = turns.at(-1)!.content
  const local = directReply(question, board, en)
  if (local) return local
  const timer = window.setTimeout(() => controller.abort('timeout'), 22000)
  try {
    const response = await fetch('/api/b-ai', {
      method: 'POST', cache: 'no-store', credentials: 'omit',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: turns, language: en ? 'en' : 'pl', board }),
      signal: controller.signal,
    })
    if (response.status === 429) return {
      answer: en
        ? 'Please wait a few minutes before asking another question. You can still customise the charts here or contact Kacper.'
        : 'Kolejne pytanie możesz zadać za kilka minut. Nadal możesz edytować wykresy i skontaktować się z Kacprem.',
      contact: true, retry: true,
    }
    const result = response.ok && await response.json()
    if (typeof result?.answer === 'string' && result.answer.trim()) return {
      answer: result.answer, fallback: result.fallback === true, retry: result.fallback === true,
      contact: result.contact === true, showBoard: result.showBoard === true,
      edits: wantsEdit(question) && Array.isArray(result.edits) ? result.edits : undefined,
    }
  } catch { /* The examples and local dashboard stay usable offline. */ }
  finally { clearTimeout(timer) }
  return { ...offlineReply(turns, en), retry: true }
}

export function useSession(en: boolean, revealPanel: () => void) {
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
  const notice = useRef(0)
  const current = threads.find(t => t.id === active)

  useEffect(() => {
    try {
      const loaded = JSON.parse(localStorage.getItem(boardKey) ?? 'null')
      if (validBoard(loaded)) setBoard(latest.current = loaded)
      setThreads(readThreads())
      setActive(sessionStorage.getItem(activeKey) || '')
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
      if (threads.length) localStorage.setItem(chatKey, JSON.stringify(threads))
      else localStorage.removeItem(chatKey)
      if (active) sessionStorage.setItem(activeKey, active)
      else sessionStorage.removeItem(activeKey)
    } catch { setStorageError(true) }
  }, [ready, active, threads])

  useEffect(() => {
    if (!ready) return
    try { localStorage.setItem(boardKey, JSON.stringify(board)) } catch { setStorageError(true) }
  }, [board, ready])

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
      setUndo(list => [...list.slice(-14), previous])
      latest.current = next
      setBoard(next)
    }
    announce(message || (en ? 'Dashboard updated' : 'Panel zaktualizowany'), changed)
    return true
  }
  function undo() {
    const previous = undoList.at(-1)
    if (!previous) return false
    setUndo(history => history.slice(0, -1))
    latest.current = previous
    setBoard(previous)
    announce(en ? 'Change undone' : 'Cofnięto zmianę')
    return true
  }
  const stop = useCallback(() => {
    request.current?.abort()
    request.current = null
    setPending(false)
  }, [])

  function select(id = '') {
    stop()
    setActive(id)
  }
  function remove(id?: string) {
    if (active === id || !id) select()
    setThreads(old => id ? old.filter(t => t.id !== id) : [])
  }
  function rename(id: string, title: string) {
    if (!title.trim()) return
    setThreads(old => old.map(t => t.id === id ? { ...t, title: title.trim().slice(0, 70) } : t))
  }
  async function send(input: string, retry = false) {
    const question = input.trim()
    if (!question || question.length > questionLimit || request.current || !ready) return
    const controller = new AbortController()
    request.current = controller
    setPending(true)
    const thread = current || {
      id: Date.now().toString(36), title: question.slice(0, 65), messages: [], updated: Date.now(),
    }
    const before = retry ? thread.messages.slice(0, thread.messages.at(-1)?.role === 'assistant' ? -2 : -1) : thread.messages
    const messages: Message[] = [...before.slice(-maxTurns + 2), { role: 'user', content: question }]
    function save(turns: Message[]) {
      const record = { ...thread, updated: Date.now(), messages: turns }
      setThreads(old => [record, ...old.filter(t => t.id !== thread.id)].slice(0, maxThreads))
    }
    save(messages)
    setActive(thread.id)
    const requested = latest.current
    const result = await ask(messages, requested, en, controller)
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
    save([...messages, { role: 'assistant', content: answer, board: result.showBoard || changed,
      contact: result.contact, fallback: result.fallback, retry: result.retry }])
    if (changed || result.reveal) requestAnimationFrame(revealPanel)
  }

  return { board, canUndo: undoList.length > 0, apply, undo, highlight, note, threads, current, select, remove, rename,
    send, pending, stop, ready, storageError }
}
export type Session = ReturnType<typeof useSession>
