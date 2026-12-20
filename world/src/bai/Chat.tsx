import { useEffect, useRef, useState, type RefObject } from 'react'
import { ArrowDown, ArrowUp, ArrowUpRight, Check, ChevronDown, Copy, History as HistoryIcon, LayoutGrid, MessageCircle, Package, Pause, Play, Plus, RotateCw, Shapes, ShieldCheck, SlidersHorizontal, Square, SquarePen } from 'lucide-react'
import { examples } from '@/lib/bai/examples'
import { layouts } from '@/lib/bai/layouts'
import { label, metrics } from '@/lib/bai/board'
import { questionLimit } from '@/lib/bai/intent'
import { Greeting, Sculpture } from './Light'
import { signalFor, signalNames, signals, type Signal } from './signals'
import History from './History'
import { contactUrl, Dialog, privacyUrl } from './Dialog'
import type { Message, Session } from './session'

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

function Answer({ en, message, goPanel, retry }: {
  en: boolean; message: Message; goPanel: () => void; retry?: () => void
}) {
  const [copied, copy] = useState(false)
  const [failed, fail] = useState(false)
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
      {message.fallback && <small>{en ? 'Chat temporarily unavailable · Example answer' : 'Czat chwilowo niedostępny · Przykładowa odpowiedź'}</small>}
      <div className="ba-prose">{prose(message.content)}</div>
      <div className="ba-answer-actions">
        {message.board && <button className="ba-text" onClick={goPanel}>{en ? 'View dashboard' : 'Zobacz panel'}<ArrowDown/></button>}
        {message.contact && <a className="ba-text" href={contactUrl(en)}>{en ? 'Discuss your project' : 'Omów wdrożenie'}<ArrowUpRight/></a>}
        {retry && <button className="ba-text" onClick={retry}><RotateCw/>{en ? 'Try again' : 'Spróbuj ponownie'}</button>}
        {failed ? <span>{en ? 'Select the text to copy it.' : 'Zaznacz tekst, by go skopiować.'}</span>
          : <button className="ba-icon" onClick={copyAnswer} title={en ? 'Copy reply' : 'Kopiuj odpowiedź'}
            aria-label={copied ? en ? 'Copied' : 'Skopiowano' : en ? 'Copy reply' : 'Kopiuj odpowiedź'}>{copied ? <Check/> : <Copy/>}</button>}
      </div>
    </div>
  </article>
}

type Props = {
  en: boolean; session: Session; still: boolean; goPanel: () => void; goChat: () => void
  field: RefObject<HTMLTextAreaElement | null>
  toggleMotion?: () => void
}

export default function Chat({ en, session, still, goPanel, goChat, field, toggleMotion }: Props) {
  const [draft, type] = useState('')
  const [focused, focus] = useState(false)
  const [preview, hint] = useState<Signal>()
  const [drawer, show] = useState<'history' | 'ideas' | 'privacy' | 'shapes' | 'layouts' | null>(null)
  const [chosen, choose] = useState<{ name: Signal }>()
  const gallery = en ? 'B-AI shapes' : 'Kształty B-AI'
  const privacy = en ? 'How chat data is used' : 'Co dzieje się z treścią rozmowy?'
  const feed = useRef<HTMLDivElement>(null)
  const { current, pending, send, stop, ready } = session
  const events = current?.messages
  const last = events?.at(-1)
  const active = !!events?.length
  const question = last?.role === 'assistant' ? events?.at(-2) : last
  const reaction = signalFor(draft.trim() || question?.content || '')
  const cue = preview || (reaction === 'alert' ? 'alert' : !draft && pending ? 'brain'
    : reaction !== 'orbit' && reaction !== 'question' ? reaction
    : last?.role === 'assistant' && !draft ? last.board ? 'chart' : signalFor(last.content) : reaction)
  const anticipate = (name: Signal) => ({
    onPointerEnter: () => hint(name), onPointerLeave: () => hint(undefined),
    onFocus: () => hint(name), onBlur: () => hint(undefined),
  })

  useEffect(() => {
    const area = field.current
    if (!area) return
    area.style.height = '0px'
    area.style.height = Math.min(140, area.scrollHeight) + 'px'
  }, [draft, field, active])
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
  }, [events, pending])
  function open(id?: string) {
    show(null)
    type('')
    session.select(id)
    requestAnimationFrame(() => field.current?.focus({ preventScroll: true }))
  }
  function submit(question: string, retry = false) {
    if (!question.trim() || !ready || pending) return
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
    type(example)
    requestAnimationFrame(() => {
      field.current?.focus({ preventScroll: true })
      field.current?.select()
    })
  }
  const history = <button type="button" className="ba-text" onClick={() => show('history')}>
    <HistoryIcon/>{en ? 'Chat history' : 'Historia rozmów'}
  </button>
  const next = <button type="button" className="ba-text" onClick={() => open()}><SquarePen/>{en ? 'New chat' : 'Nowa rozmowa'}</button>
  return <section className="ba-hero" data-active={active} id="chat" aria-label={en ? 'Chat with B-AI' : 'Rozmowa z B-AI'}>
    <div className="ba-center">
      <Sculpture still={still} en={en} cue={cue} active={active} chosen={chosen}/>
      {active ? <>
        <div className="ba-thread-head">
          <h1 className="ba-sr">{en ? 'Chat with B-AI' : 'Rozmowa z B-AI'}</h1>
          {history}{next}
        </div>
        <div className="ba-feed" ref={feed} role="log" tabIndex={0} aria-label={en ? 'Conversation' : 'Przebieg rozmowy'}>
          {events.map((message, i) => message.role === 'user'
            ? <div className="ba-question" key={i}>{message.content}</div>
            : <Answer key={i} en={en} message={message} goPanel={goPanel}
              retry={!pending && message.retry && i === events.length - 1 ? () => submit(events[i - 1]?.content || '', true) : undefined}/>)}
          {pending ? <div className="ba-thinking" role="status"><img src="/bai/orbit.svg" alt="" width="32" height="32"/>
            <span className="ba-sr">{en ? 'Preparing a reply' : 'Przygotowuję odpowiedź'}</span><i/><i/><i/></div>
          : last?.role === 'user' && <button className="ba-text" onClick={() => submit(last.content, true)}><RotateCw/>{en ? 'Try again' : 'Spróbuj ponownie'}</button>}
        </div>
      </> : <>
        <Greeting en={en} paused={still || !!draft || focused || !!drawer}/>
        <p className="ba-tagline">{en ? 'Describe a task. See what B‑AI can take off your plate.' : 'Opisz zadanie. Zobacz, co B‑AI może przejąć w Twojej firmie.'}</p>
      </>}
      <form className="ba-composer" onSubmit={e => { e.preventDefault(); submit(draft) }}>
        <textarea ref={field} rows={1} maxLength={questionLimit} value={draft}
          aria-label={en ? 'Message B-AI' : 'Wiadomość do B-AI'} autoComplete="off"
          placeholder={active ? en ? 'Ask a follow-up or change the dashboard…' : 'Dopytaj lub zmień coś w panelu…'
            : en ? 'What takes up too much of your time?' : 'Co zajmuje Ci za dużo czasu?'}
          onChange={e => type(e.target.value)} onFocus={() => focus(true)} onBlur={() => focus(false)}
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
        {session.storageError
          ? en ? 'Browser storage unavailable. This chat is temporary.' : 'Pamięć przeglądarki niedostępna. To rozmowa tymczasowa.'
          : en ? 'History on this device. Leave out personal and confidential details.' : 'Historia na tym urządzeniu. Pomiń dane osobowe i poufne.'}
      </div> : <div className="ba-prompts">
        {([MessageCircle, Package] as const).map((Icon, i) => <button key={i} {...anticipate(i ? 'box' : 'chat')} disabled={!ready} onClick={() => submit(examples[i].question[en ? 1 : 0])}>
          <Icon/>{examples[i].title[en ? 1 : 0]}</button>)}
        <button {...anticipate('chart')} onClick={() => show('layouts')}><SlidersHorizontal/>{en ? 'Customise dashboard' : 'Dopasuj panel'}</button>
        <button {...anticipate('bulb')} onClick={() => show('ideas')}><LayoutGrid/>{en ? 'More' : 'Więcej'}</button>
      </div>}
    </div>
    <button className="ba-scroll" onClick={goPanel}>{en ? 'Explore dashboard' : 'Zobacz panel sterowania'}<ChevronDown/></button>
    {drawer === 'history' && <History session={session} en={en} close={() => show(null)} open={open}/>}
    {drawer === 'layouts' && <Dialog en={en} title={en ? 'Customise dashboard' : 'Dopasuj panel'} close={() => show(null)} type="ba-ideas ba-layouts">
      <p className="ba-small">{en ? 'Choose a business to replace the first five charts with examples. You can undo the change.'
        : 'Wybierz branżę, żeby zastąpić pierwsze pięć wykresów przykładami. Możesz cofnąć zmianę.'}</p>
      {layouts.map(layout => <button key={layout.title[0]} onClick={() => submit(label(layout.request, en))}>
        <span>{label(layout.title, en)}<small>{layout.cards.slice(0, 3).map(key => label(metrics[key].title, en)).join(' · ')}</small></span><ArrowUpRight/>
      </button>)}
      <button onClick={guidedChange}><span>{en ? 'Describe your own changes' : 'Opisz własne zmiany'}<small>{example}</small></span><SquarePen/></button>
    </Dialog>}
    {drawer === 'shapes' && <Dialog en={en} title={gallery} close={() => show(null)} type="ba-library">
      <p>{en ? 'The mark reacts as you type. Pick a shape or tap the mark to see the next one.' : 'Znak reaguje, kiedy piszesz. Wybierz kształt lub dotknij znaku, żeby zobaczyć kolejny.'}</p>
      {toggleMotion && <button className="ba-text" onClick={toggleMotion}>
        {still ? <Play/> : <Pause/>}
        {still ? en ? 'Resume motion' : 'Wznów animacje' : en ? 'Pause motion' : 'Zatrzymaj animacje'}
      </button>}
      <div className="ba-gallery">
        {signalNames.map((name, i) => <button key={name} onClick={() => {
          choose({ name })
          show(null)
          document.getElementById('chat')?.scrollIntoView({ block: 'start', behavior: still ? 'instant' : 'smooth' })
        }}>
          <span aria-hidden="true" style={{ backgroundPosition: (i % 8) * 100 / 7 + '% ' + Math.floor(i / 8) * 100 / 6 + '%' }}/>
          {signals[name][en ? 1 : 0]}
        </button>)}
      </div>
    </Dialog>}
    {drawer === 'privacy' && <Dialog en={en} title={privacy} close={() => show(null)} type="ba-data">
      <p>{en ? 'Leave out names, contact details, passwords and confidential company data. You can describe your situation with an example.' : 'Pomiń nazwiska, dane kontaktowe, hasła i poufne informacje firmowe. Swoją sytuację możesz opisać na przykładzie.'}</p>
      <p>{en ? 'This browser stores your dashboard and up to 24 chats. You can delete chats from History. To prepare a reply, the chat may send your question, up to six earlier messages and sample dashboard settings to an external service.' : 'Ta przeglądarka przechowuje układ panelu i do 24 rozmów. Rozmowy możesz usunąć w historii. W celu przygotowania odpowiedzi czat może przekazać zewnętrznej usłudze pytanie, do sześciu wcześniejszych wiadomości i ustawienia przykładowego panelu.'}</p>
      <a className="ba-outline" href={privacyUrl(en)}>{en ? 'Privacy policy' : 'Polityka prywatności'}<ArrowUpRight/></a>
    </Dialog>}
    {drawer === 'ideas' && <Dialog en={en} title={en ? 'Try a question' : 'Wybierz pytanie'} close={() => show(null)} type="ba-ideas">
      {examples.map(x => <button key={x.id} disabled={pending} onClick={() => { goChat(); submit(x.question[en ? 1 : 0]) }}>
        <span><small>{x.title[en ? 1 : 0]}</small>{x.question[en ? 1 : 0]}</span><ArrowUpRight/></button>)}
    </Dialog>}
  </section>
}
