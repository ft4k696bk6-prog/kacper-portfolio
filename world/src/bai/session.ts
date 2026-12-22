import {advice,commands,checkContext,type Context,type LocalReply,type Jump} from '@/lib/bai/journey'
import {episodes} from '@/lib/bai/factory'
import { baiEvent } from '@/lib/bai/analytics'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { desk, suitsDesk } from '@/lib/bai/desks'
import { departments, roles, type Role } from '@/components/bai-day/model'
import { changeBoard, metrics, label, titleOf, maxCards, validBoard, type Board, type Card, type Edit } from '@/lib/bai/board'
import { choicesOf, coach, guideFallback, introduction, proposalOf, type Proposal } from '@/lib/bai/guide'
import { directReply, editedChart, followUp, outsideScope, plain, questionLimit, scopeReply, wantsEdit, type Turn } from '@/lib/bai/intent'
import { isTopic, researchRequest, topicFor, type Topic } from '@/lib/bai/references'
import { offlineReply } from '@/lib/bai/examples'
import { pictogram } from '@/lib/bai/pictogram'

export type Message = Turn & {
  context?:Context; proposedFor?:Role; chartFor?:Role
  board?: boolean; contact?: boolean; fallback?: boolean; retry?: boolean; chart?: string
  symbol?: string; proposal?: Proposal; choices?: string[]
  topic?: Topic; reference?: Topic; visual?: boolean; articlePhoto?: number
}
export type Thread = { id: string; title: string; updated: number; messages: Message[]; guide?: boolean; guideFor?: Role }
const firstBoardKey = 'bernecki:bai:dashboard:1'
const chatKey = 'bernecki:bai:history:1'
const activeKey = 'bernecki:bai:active:1'
const firstUndoKey = 'bernecki:bai:undo:1'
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

async function ask(messages: Message[], board: Board, en: boolean, controller: AbortController, department: Role, guide = false): Promise<LocalReply & { retry?: boolean }> {
  const turns = context(messages)
  const question = turns.at(-1)!.content
  const previous = messages.at(-2)
  const draft = guide ? proposalOf(previous?.proposal) : undefined
  const previousContext=checkContext(previous?.context)
  const jump=guide?undefined:commands(question,board,previousContext?.example)
  if(jump){
    if(jump.group){
      const scenes=episodes(en)
      const list=jump.group.map(id=>scenes[id].title).join(', ')
      return {jump,answer:en?`Your canvas shows ${list}. Press Play to follow the hand-offs on sample data. Select a card for the full workflow.`:
        `Na planszy są już ${list}. Naciśnij „Odtwórz”, żeby prześledzić przepływ na przykładowych danych. Kliknij kartę, żeby zobaczyć szczegóły.`}
    }
    if(jump.appliance)return {answer:en?'Point to a part and choose a symptom. The service team gets a suggested follow-up when you confirm the example note.':
      'Wybierz część ekspresu i objaw. Gdy zatwierdzisz przykładową notatkę, zespół zobaczy ją wraz z pytaniem do klienta.',jump,context:{example:'cases',step:0}}
    if(jump.map)return {answer:en?'Pick a process on the map. You can trace a message, an expense or an order all the way to a decision.':'Wybierz proces na mapie. Zobaczysz, jak od wiadomości, kosztu lub zamówienia przejść do konkretnej decyzji.',jump}
    if(jump.missing){
      const what=label(metrics[jump.missing].title,en)
      return {answer:en?`“${what}” is missing from this team’s board. Add it in the dashboard first. Your layout is unchanged.`:
        `Na panelu tego działu brakuje wykresu „${what}”. Najpierw dodaj go w panelu. Obecny układ zostaje bez zmian.`,showBoard:true}
    }
    const match=board.cards.find(c=>c.id===jump.card)
    const scene=jump.example?episodes(en)[jump.example]:undefined
    const name=match?titleOf(match,en):scene?.title
    const answer=match?(en?`Pinned “${name}” from this dashboard. Edit it in either view.`:`Przypinam „${name}” z tego panelu. Możesz edytować wykres w obu widokach.`):
      scene?(en?`Let’s look at “${name}” on the canvas. ${scene.lead}`:`Otwieram przykład „${name}” na planszy. ${scene.lead}`):
      (en?'The workspace is open. Click a source to see how its records are used.':'Plansza jest otwarta. Kliknij źródło, żeby zobaczyć, co dzieje się z danymi.')
    return {answer,jump,context:jump.example?{example:jump.example,step:0}:undefined}
  }
  const local = guide ? coach(question, en, draft) : directReply(question, board, en)
  if (local) return local
  if(!guide&&previous?.role==='assistant'&&previous.chart){
    const revision=followUp(question,board,en,previous.chart)
    if(revision){
      if(previous.chartFor===department)return revision
      return {answer:en?'That chart belongs to a previous dashboard. Which chart should I change here? Please give me its name.':
        'Poprzedni wykres jest z panelu innego działu. Który wykres mam zmienić tutaj? Podaj jego nazwę.'}
    }
  }
  if (document.documentElement.hasAttribute('data-bai-preview')) {
    if(guide)return guideFallback(en, draft, question)
    const guided=advice(question,en,previousContext)
    if(guided)return guided
    return {...offlineReply(turns,en),fallback:false}
  }
  const example = () => ({
    ...(guide ? guideFallback(en, draft, question) : advice(question, en, previousContext) ?? offlineReply(turns, en)),
    fallback: true, contact: true, retry: true,
  })
  // A visitor can continue a suggested example locally. A new question still
  // requires normal browser verification, and we never retry automatically.
  if (!guide && previous?.fallback && choicesOf(previous.choices)?.includes(question)) {
    const next = advice(question, en, previousContext)
    if (next) return { ...next, fallback: true, contact: true }
  }
  const timer = window.setTimeout(() => controller.abort('timeout'), 22000)
  try {
    const response = await fetch('/api/b-ai', {
      method: 'POST', cache: 'no-store', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: turns, language: en ? 'en' : 'pl', board, ...(guide && { guide, draft }) }),
      signal: controller.signal,
    })
    if (response.status === 403) return example()
    if (response.status === 429) return {
      ...(guide && guideFallback(en, draft, question)),
      answer: en
        ? 'Please wait a few minutes before asking another question. You can still customise the charts here or request a custom quote.'
        : 'Kolejne pytanie możesz zadać za kilka minut. Nadal możesz edytować wykresy i poprosić o wycenę.',
      contact: true, retry: true,
    }
    const result = response.ok && await response.json()
    if (result?.fallback === true && !guide) return example()
    if (typeof result?.answer === 'string' && result.answer.trim()) return {
      context:!guide&&!result.showBoard&&!result.edits?.length&&!result.proposal
        ? advice(question,en,previousContext)?.context:undefined,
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
  return example()
}

export function useSession(en: boolean, revealPanel: (cardId?: number) => void, department: Role = 'owner', goCanvas:(target:Jump)=>void=()=>{}) {
  const suffix = department === 'owner' ? '' : ':' + department
  const boardKey = firstBoardKey + suffix
  const undoKey = firstUndoKey + suffix
  const [board, setBoard] = useState(() => desk(department))
  const [bound, setBound] = useState(department)
  const [undoList, setUndo] = useState<Board[]>([])
  const [highlight, setHighlight] = useState<number[]>([])
  const [note, setNote] = useState('')
  const [threads, setThreads] = useState<Thread[]>([])
  const [active, setActive] = useState('')
  const [ready, setReady] = useState(false)
  const [pending, setPending] = useState(false)
  const [temporary,setTemporary]=useState(false)
  const [storageError, setStorageError] = useState(false)
  const request = useRef<AbortController | null>(null)
  const latest = useRef(board)
  const inbox = useRef(threads)
  const notice = useRef(0)
  const current = threads.find(t => t.id === active)

  // Read only the selected layout and its own undo stack. Browser history is
  // shared with the original chat on this device. A pending reply from the
  // previous desk must never update the newly selected board.
  useLayoutEffect(() => {
    let next = desk(department), stack: Board[] = []
    clearTimeout(notice.current)
    if (request.current) {
      request.current.abort()
      request.current = null
      setPending(false)
    }
    try {
      const loaded = JSON.parse(localStorage.getItem(boardKey) ?? 'null')
      if (validBoard(loaded) && suitsDesk(department, loaded)) next = loaded
      else localStorage.setItem(boardKey, JSON.stringify(next))
      const saved = JSON.parse(sessionStorage.getItem(undoKey) ?? 'null')
      if (saved && saved.current === JSON.stringify(next) && Array.isArray(saved.stack)
        && saved.stack.length <= undoLimit && saved.stack.every((entry: unknown) => validBoard(entry) && suitsDesk(department, entry))) stack = saved.stack
    } catch { setStorageError(true) }
    setBoard(latest.current = next)
    setBound(department)
    setUndo(stack)
    setHighlight([])
    setNote('')
  }, [department, boardKey, undoKey])

  useEffect(() => {
    try {
      const records = readThreads()
      setThreads(inbox.current = records)
      const id = sessionStorage.getItem(activeKey)
      if (id && records.some(record => record.id === id)) setActive(id)
    } catch { setStorageError(true) }
    setReady(true)
    return () => {
      request.current?.abort()
      request.current = null
      clearTimeout(notice.current)
    }
  }, [])

  // Persist the choice immediately, before a new link can unload the page.
  // Restoring an existing view must never write an older selection back.
  const activate = useCallback((id: string) => {
    setActive(id)
    try {
      if (id && !temporary) sessionStorage.setItem(activeKey, id)
      else sessionStorage.removeItem(activeKey)
    } catch { setStorageError(true) }
  }, [temporary])

  useEffect(() => {
    if (!ready || board !== latest.current) return
    try {
      const current = JSON.stringify(board)
      // Only restore undo in a tab whose last dashboard still matches.
      if (undoList.length) sessionStorage.setItem(undoKey, JSON.stringify({ current, stack: undoList }))
      else sessionStorage.removeItem(undoKey)
    } catch { setStorageError(true) }
  }, [board, ready, undoList, undoKey])

  // Only an explicit local action writes to shared storage. Mirroring a
  // storage event into React state must not echo an older snapshot back.
  function writeBoard(next: Board) {
    setBoard(latest.current = next)
    try { localStorage.setItem(boardKey, JSON.stringify(next)) } catch { setStorageError(true) }
  }
  function writeThreads(update: (records: Thread[]) => Thread[]) {
    const records = update(inbox.current)
    setThreads(inbox.current = records)
    if(temporary)return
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
    const next = changeBoard(previous, edits, () => desk(department))
    if (!next || !suitsDesk(department, next)) return false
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
        if (!temporary&&(!event.key || event.key === chatKey)) {
          const records = readThreads()
          const selected = records.find(t => t.id === active)
          if (current && (!selected || selected.updated !== current.updated)) stop()
          if (active && !selected) activate('')
          setThreads(inbox.current = records)
        }
        if (!event.key || event.key === boardKey) {
          const saved = JSON.parse(localStorage.getItem(boardKey) ?? 'null')
          const next = validBoard(saved) && suitsDesk(department, saved) ? saved : desk(department)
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
  }, [ready, active, current, stop, boardKey, department,temporary, activate])

  function select(id = '') {
    stop()
    activate(id)
  }
  function changePrivacy(){
    if(!ready)return
    select()
    let records:Thread[]=[]
    if(temporary){
      try{records=readThreads()}catch{setStorageError(true)}
    }
    setThreads(inbox.current=records)
    setTemporary(!temporary)
  }
  function startGuide() {
    if (!ready || pending) return
    const { answer, choices } = introduction(en)
    const record: Thread = {
      id: Date.now().toString(36), updated: Date.now(), guide: true, guideFor: department,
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
    const scope=roles.find(role=>role===current.messages.at(-1)?.proposedFor)
    const next=changeBoard(latest.current,[operation])
    if((scope&&scope!==department)||!next||!suitsDesk(department,next)){
      const answer=scope&&scope!==department?
        (en?`This chart was drafted in ${label(departments[scope],en)}. Return to that team to save it, or start a new chart in the current team.`:
          `Ten szkic powstał w dziale „${label(departments[scope],en)}”. Wróć tam, by go zapisać, albo utwórz nowy wykres w bieżącym dziale.`):
          (en?'This metric is unavailable in this team view. The HR dashboard keeps recruitment metrics separate.':
            'Ta miara jest niedostępna w tym dziale. Dane rekrutacyjne mają osobny panel kadr.')
      writeThreads(old=>old.map(t=>t.id===active?{...t,updated:Date.now(),messages:[...t.messages.slice(0,-1),{...t.messages.at(-1)!,content:answer}]}:t))
      return
    }
    if (!apply([operation], en ? 'Chart saved' : 'Wykres zapisany')) return
    const chart = editedChart(board, latest.current, [operation])
    const saved: Message = { role: 'assistant', content: en ? 'Chart added to your dashboard.' : 'Wykres jest już w Twoim panelu.', chart, chartFor: department, board: true }
    writeThreads(old => old.map(t => t.id !== active ? t : { ...t, guide: false, updated: Date.now(),
      messages: confirmation ? [...t.messages.slice(2 - maxTurns), { role: 'user', content: confirmation }, saved]
        : [...t.messages.slice(0, -1), { ...t.messages.at(-1)!, chart, chartFor: department, proposal: undefined, choices: undefined, board: true }],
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
    const previous = before.at(-1)
    const draft = !regular && !retry && proposalOf(previous?.proposal)
    // All revisions (including a retry or the local fallback) belong to the
    // desk that started the guide or proposed the chart. Identical sample
    // cards can exist on more than one desk.
    const proposalDesk = roles.find(role=>role===thread.guideFor)
      ?? (!regular && previous?.proposal ? roles.find(role=>role===previous.proposedFor) : undefined)
      ?? department
    const approved = draft && /^(?:dodaj(?: go| ten wykres)? do (?:mojego )?panelu|dodaj ten wykres|zapisz wykres|add(?: it| this chart)? to (?:my |the )?dashboard|add this chart|save (?:this )?chart)[.!]*$/.test(plain(question))
    if (approved && latest.current.cards.length < maxCards) return accept(draft, undefined, question)
    const messages: Message[] = [...before.slice(-maxTurns + 2), { role: 'user', content: question }]
    function save(turns: Message[]) {
      const record = { ...thread, updated: Date.now(), messages: turns }
      writeThreads(old => [record, ...old.filter(t => t.id !== thread.id)].slice(0, maxThreads))
    }
    if (approved) {
      save([...messages, { role: 'assistant', proposal: draft, proposedFor:proposalDesk, content: en
        ? 'Your dashboard is full. Which chart should this one replace?' : 'Panel jest pełny. Który wykres chcesz zastąpić?' }])
      return
    }
    const controller = new AbortController()
    request.current = controller
    setPending(true)
    save(messages)
    activate(thread.id)
    const requested = latest.current
    // Chart suggestions can also appear in ordinary conversation. Keep
    // "make it green" scoped to a pending preview until it is saved.
    const revision = draft && !thread.guide ? coach(question, en, draft) : undefined
    const result: LocalReply & { retry?: boolean } = revision?.proposal ? revision
      : await ask(messages, requested, en, controller, department, thread.guide)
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
      const possible=changeBoard(requested,result.edits,()=>desk(department))
      if(!changed&&possible&&!suitsDesk(department,possible))answer=en?
        'Recruitment metrics have their own HR dashboard. Other metrics are available outside HR. I left the current layout unchanged.':
        'Miary rekrutacji znajdziesz w panelu kadr, a pozostałe w innych działach. Obecny układ zostaje bez zmian.'
      else if (!changed) answer = en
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
      topic, visual, reference: result.reference, articlePhoto: result.articlePhoto, context:result.context,
      proposedFor:result.proposal?proposalDesk:undefined, chartFor:chart?department:undefined,
      proposal: result.proposal, choices: result.choices,
      contact: result.contact, fallback: result.fallback, retry: result.retry, symbol: result.symbol }])
    if(result.jump){
      goCanvas(result.jump)
    }else if (changed || result.reveal) {
      const id = chart ? latest.current.cards.find(card => JSON.stringify(card) === chart)?.id : undefined
      requestAnimationFrame(() => revealPanel(id))
    }
  }

  return { board, bound, goCanvas, temporary, changePrivacy, canUndo: undoList.length > 0, apply, undo, highlight, note, threads, current, select, remove, rename, startGuide, accept,
    send, askFromPage: (question: string) => send(question, false, true), pending, stop, ready, storageError }
}
export type Session = ReturnType<typeof useSession>
