import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { ArrowDown, ArrowLeft, ArrowUp, ArrowUpRight, Check, ChevronDown, Copy, History as HistoryIcon, LayoutGrid, MessageCircle, Package, Plus, RotateCw, Shapes, ShieldCheck, SlidersHorizontal, Square, SquarePen } from 'lucide-react'
import { departments, roles } from '@/components/bai-day/model'
import { ServiceMark } from './Brands'
import { episodes } from '@/lib/bai/factory'
import {Workload} from './Workload'
import { checkContext, estimateTime } from '@/lib/bai/journey'
import './conversation.css'
import { examples } from '@/lib/bai/examples'
import { layouts } from '@/lib/bai/layouts'
import { label, maxCards, metrics, titleOf } from '@/lib/bai/board'
import { choicesOf, proposalOf, type Proposal } from '@/lib/bai/guide'
import { isTopic, topics } from '@/lib/bai/references'
import { operationDraft } from '@/content/operations'
import { workerDraft } from '@/lib/bai/planner'
import { plain, prefersOverview, questionLimit } from '@/lib/bai/intent'
import { delayedSchedule, scheduleAnswer } from '@/lib/bai/buyer'
import ScheduleNote from './ScheduleNote'
import { Greeting, Sculpture } from './Light'
import { Chart } from './Charts'
import type { Signal } from './signals'
import { activity, poseFor, type Pose } from './poses'
import History from './History'
import ShapeStudio from './ShapeStudio'
import { Dialog, privacyUrl } from './Dialog'
import type { Message, Session } from './session'

const References = lazy(() => import('./References'))

// Render emphasis and lists as React text nodes. The chat has no HTML,
// image or external link renderer. Links to the quote form are app-owned.
function prose(text: string) {
  const inline = (line: string) => line.split(/\*\*([^*\n]+)\*\*/g)
    .map((part, i) => i % 2 ? <strong key={i}>{part}</strong> : part)
  const groups: { list: boolean; rows: string[] }[] = []
  for (const section of text.trim().split(/\n\s*\n/)) {
    let group: (typeof groups)[number] | undefined
    for (const row of section.split('\n')) {
      const item = row.match(/^\s*[-*•]\s+(.+)$/)
      if (!group || group.list !== !!item) {
        group = { list: !!item, rows: [] }
        groups.push(group)
      }
      group.rows.push(item ? item[1] : row)
    }
  }
  return groups.map(({ list, rows }, i) => list
    ? <ul key={i}>{rows.map((row, j) => <li key={j}>{inline(row)}</li>)}</ul>
    : <p key={i}>{inline(rows.join('\n'))}</p>)
}

function ProposalCard({ proposal, session, en }: { proposal: Proposal; session: Session; en: boolean }) {
  const [replace, select] = useState('')
  const [today] = useState(() => Date.now())
  const { cards, days } = session.board
  const full = cards.length >= maxCards
  const proposedFor = session.current?.messages.at(-1)?.proposedFor
  const origin = roles.find(role=>role===proposedFor)
  const otherDesk = origin && origin !== session.bound
  const team = origin ? label(departments[origin],en) : ''
  const previous = full ? cards.find(c => String(c.id) === replace) : undefined
  return <section className="ba-proposal" aria-label={en ? 'Suggested chart' : 'Proponowany wykres'}>
    <p>{en ? 'Preview · sample data' : 'Podgląd · dane przykładowe'} · {days} {en ? 'days' : 'dni'}</p>
    {otherDesk && <p role="status">{en ? `Return to ${team} to save this draft.` : `Wróć do działu „${team}”, aby zapisać ten szkic.`}</p>}
    {!otherDesk && full && <label>{en ? 'All eight slots are in use. Choose a chart to replace.' : 'Masz już osiem wykresów. Wybierz, który zastąpić.'}
      <select value={replace} onChange={e => select(e.target.value)}>
        <option value="">{en ? 'Select chart' : 'Wybierz wykres'}</option>
        {cards.map((c, i) => <option key={c.id} value={c.id}>{i + 1}. {titleOf(c, en)}</option>)}
      </select>
    </label>}
    <button className="ba-light" disabled={otherDesk || (full && !previous)} onClick={() => session.accept(proposal, previous)}>
      {full ? <RotateCw/> : <Plus/>}
      {full ? en ? 'Replace selected chart' : 'Zastąp wybrany wykres' : en ? 'Add to dashboard' : 'Dodaj do panelu'}
    </button>
    <Chart card={{ ...proposal, id: 0 }} en={en} days={days} today={today}/>
  </section>
}

function Answer({ back, openContact, en, message, goPanel, retry, session, respond, asked }: {
  back: () => void
  asked?:string;
  openContact: () => void; en: boolean; message: Message; goPanel: () => void; retry?: () => void; session: Session; respond?: (choice: string) => void
}) {
  const [copied, copy] = useState(false)
  const [failed, fail] = useState(false)
  const context=checkContext(message.context)
  const delayed = !message.visual && context?.area && asked && scheduleAnswer(plain(asked), en) === message.content
    ? delayedSchedule(plain(asked)) : undefined
  const scene=context&&episodes(en)[context.example]
  const estimate=context&&asked?estimateTime(asked):undefined
  const proposal = respond && proposalOf(message.proposal)
  const choices = respond && choicesOf(message.choices)
  // Keep the question next to the possible answers, even when the preview
  // fills the phone screen. Copy and chat history use the full transcript.
  const prompt = choices && message.content.match(/\n\n([^\n?？]{5,178}[?？])$/)
  const body = prompt ? message.content.slice(0, prompt.index) : message.content
  const photos = !delayed && isTopic(message.topic) && <Suspense fallback={<div className="ba-photo-loading" aria-hidden="true"/>}>
    <References topic={message.topic} en={en} articlePhoto={message.topic === message.reference ? message.articlePhoto : undefined}/>
  </Suspense>
  async function copyAnswer() {
    try {
      await navigator.clipboard.writeText(message.content.replace(/\*\*([^*\n]+)\*\*/g, '$1'))
      copy(true)
      window.setTimeout(() => copy(false), 2000)
    } catch { fail(true) }
  }
  return <article className="ba-answer">
    <img src="/bai/orbit.svg" width="32" height="32" alt="B-AI"/>
    <div>
      {message.fallback && <small>{en ? 'Example from the catalogue · Live chat unavailable' : 'Przykład z katalogu · Czat chwilowo niedostępny'}</small>}
      {message.visual && photos}
      <div className="ba-prose">{prose(body)}</div>
      {!message.visual && photos}
      {context&&estimate&&<Workload estimate={estimate} context={context} en={en}/>}
      {isTopic(message.reference) && <a className="ba-text ba-source"
        href={'https://en.wikipedia.org/wiki/' + topics[message.reference][3]} target="_blank" rel="noopener noreferrer">
        {en ? 'Source' : 'Źródło'} · Wikipedia (EN) · {topics[message.reference][en ? 2 : 1]}<ArrowUpRight/>
      </a>}
      {delayed ? <ScheduleNote en={en} kind={delayed}/> : scene&&context&&!context.invoice&&<button type="button" className="ba-open-workflow" data-testid="open-example" data-example={context.example}
        onClick={()=>session.goCanvas({example:context.example})}>
        <span className="ba-route-in">{scene.inputs.slice(0,3).map(([id],i)=><ServiceMark from={id} key={i}/>)}</span>
        <span className="ba-route-name"><b>{scene.title}</b><small>{en?'See on the canvas':'Zobacz na planszy'}</small></span>
        <ArrowDown/>
      </button>}
      {proposal && <ProposalCard key={session.bound} session={session} en={en} proposal={proposal}/>}
      {prompt && <p className="ba-followup">{prompt[1]}</p>}
      {choices && <div className="ba-replies">{choices.map(choice =>
        <button key={choice} onClick={() => respond?.(choice)}>{choice}<ArrowUpRight/></button>)}</div>}
      <div className="ba-answer-actions">
        {asked && prefersOverview(asked) && <button className="ba-text" onClick={back} data-testid="browse-instead">
          <ArrowLeft aria-hidden/>{en ? 'Explore B-AI' : 'Wróć do prezentacji'}
        </button>}
        {message.board && <button className="ba-text" onClick={goPanel}>{en ? 'View dashboard' : 'Zobacz panel'}<ArrowDown/></button>}
        {message.contact && <button className="ba-text" onClick={openContact} aria-haspopup="dialog">{en ? 'Discuss your project' : 'Omów wdrożenie'}</button>}
        {retry && <button className="ba-text" onClick={retry}><RotateCw/>{en ? 'Try again' : 'Spróbuj ponownie'}</button>}
        {failed ? <span>{en ? 'Select the text to copy it.' : 'Zaznacz tekst, by go skopiować.'}</span>
          : <button className="ba-icon" onClick={copyAnswer} title={en ? 'Copy reply' : 'Kopiuj odpowiedź'}
            aria-label={copied ? en ? 'Copied' : 'Skopiowano' : en ? 'Copy reply' : 'Kopiuj odpowiedź'}>{copied ? <Check/> : <Copy/>}</button>}
      </div>
    </div>
  </article>
}

type Props = {
  visible: boolean
  back: () => void
  project: boolean
  openContact: () => void
  en: boolean; session: Session; still: boolean; goPanel: () => void; goChat: () => void
  field: RefObject<HTMLTextAreaElement | null>
  goSpace: () => void
  toggleMotion?: () => void
}

export default function Chat({ visible, back, project, openContact, en, session, still, goPanel, goChat, field, goSpace, toggleMotion }: Props) {
  const [draft, type] = useState('')
  const [focused, focus] = useState(false)
  const [preview, hint] = useState<Signal>()
  const [drawer, show] = useState<'history' | 'ideas' | 'privacy' | 'shapes' | 'layouts' | null>(null)
  const [chosen, choose] = useState<{ name: Pose }>()
  const gallery = en ? 'B-AI shapes' : 'Kształty B-AI'
  const local=typeof document!=='undefined'&&document.documentElement.hasAttribute('data-bai-preview')
  const privacy = en ? 'How chat data is used' : 'Co dzieje się z treścią rozmowy?'
  const feed = useRef<HTMLDivElement>(null)
  const { current, pending, send, stop, ready } = session
  // The static composer is already editable while the application downloads.
  // Read it before the first controlled re-render can clear the browser value.
  const earlyDraft = useRef('')
  useLayoutEffect(() => {
    const text = field.current?.value.slice(0, questionLimit)
    if (text?.trim()) {
      earlyDraft.current = text
      type(text)
    }
  }, [field])
  const events = current?.messages
  const last = events?.at(-1)
  const active = !!events?.length
  const question = last?.role === 'assistant' ? events?.at(-2) : last
  const waiting = pending ? activity(question?.content || '', en) : null
  const cue = waiting?.kind || (typeof chosen?.name === 'object' ? chosen.name : undefined) || (draft.trim() ? poseFor(draft)
    : preview || (last?.role === 'user' ? 'clock' : last?.proposal || (current?.guide && !question) ? 'chart' : poseFor(question?.content || '', last)))
  const anticipate = (name: Signal) => ({
    onPointerEnter: () => hint(name), onPointerLeave: () => hint(undefined),
    onFocus: () => hint(name), onBlur: () => hint(undefined),
  })
  useEffect(() => {
    if (current?.guide && current.messages.length === 1) {
      choose(undefined)
      type('')
      hint(undefined)
      if (matchMedia('(pointer:coarse)').matches) field.current?.blur()
    }
  }, [current?.id, current?.guide, current?.messages.length, field])

  // A visitor's own words take precedence over a preset. Never send a draft
  // automatically or attach a new question to a restored thread.
  useEffect(() => {
    if (!ready) return
    const preset = operationDraft(location.hash, en) || workerDraft(location.hash, en)
    const question = earlyDraft.current || preset
    if (!question) return
    earlyDraft.current = ''
    session.select()
    type(question)
    if (preset) window.history.replaceState(window.history.state, '', location.pathname + location.search)
  }, [ready, en, session])

  useEffect(() => {
    const area = field.current
    if (!area) return
    area.style.height = '0px'
    area.style.height = Math.min(140, area.scrollHeight) + 'px'
  }, [draft, field, active, visible])
  useEffect(() => {
    const node = feed.current
    if (!node) return
    // Keep the visitor's last question in view when the first few lines of
    // a long reply still fit underneath it.
    const bottom = node.lastElementChild as HTMLElement | null
    if (bottom) {
      const previous = bottom.previousElementSibling as HTMLElement | null
      const start = previous?.matches('.ba-question') ? previous.offsetTop : bottom.offsetTop
      node.scrollTop = Math.min(node.scrollHeight - node.clientHeight,
        Math.max(0, start - 14, bottom.offsetTop - node.clientHeight * .48))
    }
  }, [events, pending, visible])
  function open(id?: string) {
    show(null)
    choose(undefined)
    type('')
    session.select(id)
    requestAnimationFrame(() => field.current?.focus({ preventScroll: true }))
  }
  function submit(question: string, retry = false) {
    if (!question.trim() || !ready || pending) return
    choose(undefined)
    type('')
    hint(undefined)
    show(null)
    if (matchMedia('(pointer:coarse)').matches) field.current?.blur()
    void send(question, retry)
  }
  const example = session.board.cards.some(c => c.metric === 'messages')
    ? en ? 'Show messages as blue bars for the last 7 days.' : 'Pokaż wiadomości jako niebieskie słupki za ostatnie 7 dni.'
    : en ? 'Show all charts in violet for 30 days.' : 'Zmień wszystkie wykresy na fioletowe za 30 dni.'
  function guidedChange() {
    show(null)
    if (current?.guide) session.select()
    type(example)
    requestAnimationFrame(() => {
      field.current?.focus({ preventScroll: true })
      field.current?.select()
    })
  }
  const history = <button type="button" className="ba-text" data-testid="history" onClick={() => show('history')}>
    <HistoryIcon/>{en ? 'Chat history' : 'Historia rozmów'}
  </button>
  const next = <button type="button" className="ba-text" onClick={() => open()}><SquarePen/>{en ? 'New chat' : 'Nowa rozmowa'}</button>
  return <section className="ba-hero" data-active={active} id="chat" aria-label={en ? 'Chat with B-AI' : 'Rozmowa z B-AI'}>
    <div className="ba-center">
      {visible && <Sculpture still={still} en={en} cue={cue} active={active} chosen={typeof chosen?.name === 'string' ? chosen : undefined}/>}
      {active ? <>
        <div className="ba-thread-head">
          {visible && <h1 className="ba-sr">{en ? 'Chat with B-AI' : 'Rozmowa z B-AI'}</h1>}
          {history}{next}
        </div>
        <div className="ba-feed" ref={feed} role="log" tabIndex={0} aria-label={en ? 'Conversation' : 'Przebieg rozmowy'}>
          {events.map((message, i) => message.role === 'user'
            ? <div className="ba-question" key={i}>{message.content}</div>
            : <Answer back={back} asked={events[i-1]?.role==='user'?events[i-1].content:undefined} openContact={openContact} key={current?.id + '-' + i} en={en} message={message} goPanel={goPanel} session={session}
              respond={!pending && i === events.length - 1 ? submit : undefined}
              retry={!pending && message.retry && i === events.length - 1 ? () => submit(events[i - 1]?.content || '', true) : undefined}/>)}
          {pending ? <div className="ba-thinking" role="status"><img src="/bai/orbit.svg" alt="" width="32" height="32"/>
            <span>{waiting?.label}</span><i/><i/><i/></div>
          : last?.role === 'user' && <button className="ba-text" onClick={() => submit(last.content, true)}><RotateCw/>{en ? 'Try again' : 'Spróbuj ponownie'}</button>}
        </div>
      </> : <>
        {visible && <Greeting project={project} en={en} paused={still || !!draft || focused || !!drawer}/>}
        <p className="ba-tagline">{en ? 'Digital employees ready to work with your tools and teams.' : 'Cyfrowi pracownicy gotowi do wdrożenia w Twojej firmie.'}</p>
      </>}
      <form className="ba-composer" onSubmit={e => { e.preventDefault(); submit(draft) }}>
        <textarea ref={field} rows={1} maxLength={questionLimit} value={draft}
          aria-label={en ? 'Message B-AI' : 'Wiadomość do B-AI'} autoComplete="off"
          placeholder={current?.guide ? en ? 'Describe your business or refine the chart…' : 'Opisz firmę lub doprecyzuj wykres…'
            : active ? en ? 'Ask a follow-up or change the dashboard…' : 'Dopytaj lub zmień coś w panelu…'
            : en ? 'What takes up too much of your time?' : 'Co zajmuje Ci za dużo czasu?'}
          onChange={e => { choose(undefined); type(e.target.value) }} onFocus={() => focus(true)} onBlur={() => focus(false)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && !matchMedia('(pointer:coarse)').matches) {
              e.preventDefault()
              submit(draft)
            }
          }}/>
        <div className="ba-compose-tools">
          {active ? <button className="ba-text" type="button" onClick={() => show('ideas')}><Plus/>{en ? 'Examples' : 'Przykłady'}</button> : history}
          {draft.length > questionLimit - 120
            ? <span className="ba-counter" aria-live="polite">{draft.length}/{questionLimit}</span>
            : <>
              <button className="ba-icon" type="button" onClick={() => show('shapes')} aria-label={gallery} title={gallery}><Shapes/></button>
              <button className="ba-icon" type="button" onClick={() => show('privacy')} aria-label={privacy} title={privacy}><ShieldCheck/></button>
            </>}
          {pending ? <button key="stop" type="button" className="ba-send" onClick={stop} aria-label={en ? 'Stop' : 'Zatrzymaj'}><Square size={16} fill="currentColor"/></button>
            : <button key="submit" className="ba-send" type="submit" disabled={!draft.trim() || !ready} aria-label={en ? 'Send' : 'Wyślij'}><ArrowUp strokeWidth={2.25}/></button>}
        </div>
      </form>
      {active ? <div className="ba-privacy">
        {session.temporary
          ? en ? 'Temporary chat. Chat history will disappear on reload.' : 'Tryb tymczasowy. Rozmowa zniknie po odświeżeniu.'
          : session.storageError
          ? en ? 'Storage issue. This chat may be saved on this browser.' : 'Błąd pamięci przeglądarki. Rozmowa może być zapisana.'
          : en ? 'History on this browser. Omit private details.' : 'Historia w tej przeglądarce. Pomiń dane poufne.'}
      </div> : <div className="ba-prompts">
        {([MessageCircle, Package] as const).map((Icon, i) => <button key={i} {...anticipate(i ? 'box' : 'chat')} disabled={!ready} onClick={() => submit(examples[i].question[en ? 1 : 0])}>
          <Icon/>{examples[i].title[en ? 1 : 0]}</button>)}
        <button {...anticipate('chart')} onClick={() => show('layouts')}><SlidersHorizontal/>{en ? 'Customise dashboard' : 'Dopasuj panel'}</button>
        <button {...anticipate('bulb')} onClick={() => show('ideas')}><LayoutGrid/>{en ? 'More' : 'Więcej'}</button>
      </div>}
    </div>
    <div className="ba-scroll ba-chat-links">
      <button type="button" onClick={back} data-testid="return-overview"><ArrowLeft aria-hidden/>{en ? 'Overview' : 'O produkcie'}</button>
      <button type="button" data-testid={visible ? 'go-space' : undefined} onClick={goSpace}>{en ? 'Workspace' : 'Plansza'}<ChevronDown aria-hidden/></button>
    </div>
    {drawer === 'history' && <History session={session} en={en} close={() => show(null)} open={open}/>}
    {drawer === 'layouts' && <Dialog en={en} title={en ? 'Customise dashboard' : 'Dopasuj panel'} close={() => show(null)} type="ba-ideas ba-layouts">
      <p className="ba-small">{en ? 'Choose a business to replace the first five charts with examples. You can undo the change.'
        : 'Wybierz branżę, żeby zastąpić pierwsze pięć wykresów przykładami. Możesz cofnąć zmianę.'}</p>
      {layouts.map(layout => <button key={layout.title[0]} onClick={() => { show(null); type(''); void session.askFromPage(label(layout.request, en)) }}>
        <span>{label(layout.title, en)}<small>{layout.cards.slice(0, 3).map(key => label(metrics[key].title, en)).join(' · ')}</small></span><ArrowUpRight/>
      </button>)}
      <button onClick={guidedChange}><span>{en ? 'Describe your own changes' : 'Opisz własne zmiany'}<small>{example}</small></span><SquarePen/></button>
      <button onClick={() => { show(null); session.startGuide(); goChat() }}>
        <span>{en ? 'Design a chart with B-AI' : 'Stwórz wykres z B-AI'}<small>{en ? 'Answer a few questions and preview your chart.' : 'Odpowiedz na kilka pytań i zobacz podgląd.'}</small></span><ArrowUpRight/>
      </button>
    </Dialog>}
    {drawer === 'shapes' && <ShapeStudio en={en} still={still} toggleMotion={toggleMotion} last={chosen?.name}
      close={() => show(null)} use={name => {
        choose({ name })
        show(null)
        document.getElementById('chat')?.scrollIntoView({ block: 'start', behavior: still ? 'instant' : 'smooth' })
      }}/>}
    {drawer === 'privacy' && <Dialog en={en} title={privacy} close={() => show(null)} type="ba-data">
      <p>{en ? 'Leave out names, contact details, passwords and confidential company data. You can describe your situation with an example.' : 'Pomiń nazwiska, dane kontaktowe, hasła i poufne informacje firmowe. Swoją sytuację możesz opisać na przykładzie.'}</p>
      {local?<p>{en?'This preview runs on sample answers and charts. Messages stay on your device. Temporary chats disappear after a reload. Anyone sharing this browser profile can see saved history.':'Ten podgląd korzysta z przykładowych odpowiedzi i wykresów. Wiadomości pozostają na urządzeniu. Rozmowa tymczasowa znika po odświeżeniu. Zapisana historia jest dostępna dla osób używających tego samego profilu przeglądarki.'}</p>:<>
      <p>{en ? 'This browser stores your dashboard and up to 24 chats. You can delete chats from History. To prepare a reply, the chat may send your question, up to six earlier messages and sample dashboard settings to an external service.' : 'Ta przeglądarka przechowuje układ panelu i do 24 rozmów. Rozmowy możesz usunąć w historii. W celu przygotowania odpowiedzi czat może przekazać zewnętrznej usłudze pytanie, do sześciu wcześniejszych wiadomości i ustawienia przykładowego panelu.'}</p>
      <p>{en ? 'For research, the server can check a public Wikipedia article using only a preset topic. It keeps your chat out of that request. Photos load from this site.' : 'Podczas wyszukiwania serwer może sprawdzić artykuł w Wikipedii. Przekazuje jej wyłącznie temat z gotowej listy. Zdjęcia wczytują się z tej strony.'}</p></>}
      <a className="ba-outline" href={privacyUrl(en)}>{en ? 'Privacy policy' : 'Polityka prywatności'}<ArrowUpRight/></a>
    </Dialog>}
    {drawer === 'ideas' && <Dialog en={en} title={en ? 'Try a question' : 'Wybierz pytanie'} close={() => show(null)} type="ba-ideas">
      {examples.map(x => <button key={x.id} disabled={pending} onClick={() => { goChat(); submit(x.question[en ? 1 : 0]) }}>
        <span><small>{x.title[en ? 1 : 0]}</small>{x.question[en ? 1 : 0]}</span><ArrowUpRight/></button>)}
    </Dialog>}
  </section>
}
