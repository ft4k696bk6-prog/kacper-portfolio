import { useState } from 'react'
import { EyeOff, Check, MessageSquare, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import type { Session } from './session'
import { Dialog, privacyUrl } from './Dialog'
import { plain } from '@/lib/bai/intent'

export default function History({ session, en, close, open }: {
  session: Session; en: boolean; close: () => void; open: (id?: string) => void
}) {
  const [query, search] = useState('')
  const [deleting, confirm] = useState('')
  const [editing, edit] = useState('')
  const [title, rename] = useState('')
  const { threads, current, storageError } = session
  const filtered = threads.filter(t => plain(t.title).includes(plain(query))
    || t.messages.some(m => plain(m.content).includes(plain(query))))
  const local=typeof document!=='undefined'&&document.documentElement.hasAttribute('data-bai-preview')
  const privacy = local?(en?'The private preview uses sample answers on this device. No messages leave the preview.':'Prywatny podgląd korzysta z przykładowych odpowiedzi na tym urządzeniu. Treść rozmów pozostaje w przeglądarce.'):en
    ? 'This browser stores your 24 most recent conversations, up to 60 messages each. The chat sends your question, recent context and sample dashboard settings for a reply. Leave out personal and confidential details.'
    : 'Ta przeglądarka pamięta 24 ostatnie rozmowy, po 60 wiadomości. Aby uzyskać odpowiedź, czat przesyła pytanie, ostatni fragment rozmowy i ustawienia przykładowego panelu. Pomiń dane osobowe i poufne.'
  return <Dialog en={en} title={en ? 'Chat history' : 'Historia rozmów'} close={close} type="ba-history">
    <button className="ba-light" onClick={() => open()}><Plus/>{en ? 'New chat' : 'Nowa rozmowa'}</button>
    <button className="ba-outline ba-temporary" data-testid="temporary" aria-pressed={session.temporary} disabled={!session.ready}
      onClick={()=>{session.changePrivacy();open()}}>
      <EyeOff/>{session.temporary?(en?'End temporary mode':'Zakończ tryb tymczasowy'):(en?'Start a temporary chat':'Rozpocznij bez zapisu')}
    </button>
    <p className="ba-privacy-note">{session.temporary?
      (en?'Temporary chats disappear when you leave this page, reload or end this mode. Dashboard changes are still saved.':
        'Rozmowy znikną po opuszczeniu strony, odświeżeniu lub zakończeniu trybu. Zmiany panelu nadal się zapisują.'):
      (en?'Anyone who uses this browser profile can see saved chats. Temporary mode leaves them out of the history.':
        'Zapisane rozmowy widzą osoby korzystające z tego samego profilu przeglądarki. Na wspólnym urządzeniu wybierz tryb bez zapisu.')}</p>
    {!!threads.length && <label className="ba-search">
      <Search/><input placeholder={en ? 'Search conversations' : 'Szukaj w rozmowach'} type="search" value={query} onChange={e => search(e.target.value)}/>
    </label>}
    <div className="ba-threads">
      {!filtered.length && <p className="ba-empty">{!threads.length
        ? en ? 'Your conversations will appear here.' : 'Tutaj pojawią się Twoje rozmowy.'
        : en ? 'No matching conversations.' : 'Nie ma pasujących rozmów.'}</p>}
      {filtered.map(t => <div key={t.id} className="ba-thread" data-current={current?.id === t.id}>
        {editing === t.id
          ? <form onSubmit={e => { e.preventDefault(); session.rename(t.id, title); edit('') }}>
            <input aria-label={en ? 'Chat title' : 'Tytuł rozmowy'} autoFocus value={title} onChange={e => rename(e.target.value)} maxLength={70}/>
            <button type="submit" className="ba-icon" aria-label={en ? 'Save' : 'Zapisz'} disabled={!title.trim()}><Check/></button>
            <button type="button" className="ba-icon" aria-label={en ? 'Cancel' : 'Anuluj'} onClick={() => edit('')}><X/></button>
          </form>
          : deleting === t.id ? <div className="ba-confirm">
            <span>{en ? 'Delete this chat?' : 'Usunąć rozmowę?'}</span>
            <button onClick={() => { session.remove(t.id); confirm('') }}>{en ? 'Delete' : 'Usuń'}</button>
            <button onClick={() => confirm('')}>{en ? 'Cancel' : 'Anuluj'}</button>
          </div> : <>
            <button onClick={() => open(t.id)}><MessageSquare/><span>{t.title}
              <small>{new Date(t.updated).toLocaleString(en ? 'en-GB' : 'pl-PL', { dateStyle: 'medium', timeStyle: 'short' })}</small></span></button>
            <button className="ba-icon" onClick={() => { edit(t.id); rename(t.title); confirm('') }}
              aria-label={en ? 'Rename chat' : 'Zmień tytuł rozmowy'}><Pencil/></button>
            <button className="ba-icon" onClick={() => { confirm(t.id); edit('') }}
              aria-label={en ? 'Delete chat' : 'Usuń rozmowę'}><Trash2/></button>
          </>}
      </div>)}
    </div>
    {!!threads.length && (deleting === 'all' ? <div className="ba-confirm">
      <span>{en ? 'Delete all chats?' : 'Usunąć wszystkie?'}</span>
      <button onClick={() => { session.remove(); confirm('') }}>{en ? 'Delete' : 'Usuń'}</button>
      <button onClick={() => confirm('')}>{en ? 'Cancel' : 'Anuluj'}</button>
    </div> : <button className="ba-text" onClick={() => confirm('all')}><Trash2/>{en ? 'Clear history' : 'Wyczyść historię'}</button>)}
    <p className="ba-small">{storageError
      ? en ? 'Some browser data could not be read or saved. Chats may remain on this device.' : 'Części danych nie udało się odczytać lub zapisać. Rozmowy mogą zostać na tym urządzeniu.'
      : privacy} <a href={privacyUrl(en)}>{en ? 'Privacy' : 'Prywatność'}</a></p>
  </Dialog>
}
