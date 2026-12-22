import { useRef, useState, type FormEvent } from 'react'
import { Check, Phone } from 'lucide-react'
import { CONTACT_DETAIL_LIMIT, newSession, post, proof, type Session } from '@/lib/guided-contact'
import { trackLeadEvent } from '@/lib/lead-analytics'
import { Dialog, privacyUrl } from './Dialog'
import './contact.css'

export default function Contact({ en, close, lastQuestion }: { en: boolean; close: () => void; lastQuestion?: string }) {
  const t = (pl: string, english: string) => en ? english : pl
  const preview = typeof document !== 'undefined' && document.documentElement.hasAttribute('data-bai-preview')
  const started = useRef(Date.now())
  const session = useRef<Session | null>(null)
  const lock = useRef(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [captured, setCaptured] = useState(false)
  const [done, setDone] = useState(false)
  const [notes, setNotes] = useState('')
  const description = useRef<HTMLTextAreaElement>(null)
  const phone = useRef<HTMLInputElement>(null)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (preview || lock.current || done) return
    const form = new FormData(event.currentTarget)
    const number = phone.current!.value.trim()
    const detail = String(form.get('detail') || '').trim()
    const website = String(form.get('website') || '')
    if (!captured && (!/^\+?[0-9()\s-]+$/.test(number) || !/^\d{9,15}$/.test(number.replace(/\D/g, '')))) {
      setError(t('Wpisz numer telefonu zawierający od 9 do 15 cyfr.', 'Enter a phone number with 9 to 15 digits.'))
      phone.current?.focus()
      return
    }
    lock.current = true
    setBusy(true)
    setError('')
    let saved = captured
    try {
      const current = session.current ??= { ...newSession(), startedAt: started.current }
      const service = 'B-AI'
      const context = en ? 'B-AI · Custom quote' : 'B-AI · Indywidualna wycena'
      if (!saved) {
        const delay = 1300 - (Date.now() - current.startedAt)
        if (delay > 0) await new Promise(resolve => setTimeout(resolve, delay))
        const botProof = await proof()
        await post('capture', current, { service, context, phone: number, website, privacy: true,
          botProof, elapsedMs: Date.now() - current.startedAt, referrer: document.referrer, attribution: null })
        saved = true
        setCaptured(true)
        trackLeadEvent('generate_lead', { lead_type: 'guided_phone', service: 'B-AI' })
      }
      if (detail) {
        const topic = { service, context, category: 'Konsultacja' }
        await post('category', current, topic)
        await post('details', current, { ...topic, name: '', detail })
      }
      setDone(true)
    } catch {
      setError(saved
        ? t('Numer zapisany. Nie udało się potwierdzić zapisu opisu. Możesz wysłać go ponownie.', 'Your number is saved. We could not confirm the details. You can retry sending them.')
        : t('Nie udało się potwierdzić zgłoszenia. Spróbuj ponownie.', 'We could not confirm your request. Please try again.'))
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  return <Dialog en={en} close={() => { if (!lock.current) close() }} type="ba-contact"
    title={t('Kontakt', 'Contact')} busy={busy}>
    <div className="ba-contact-intro" role={done ? 'status' : undefined}>
      {done ? <span className="ba-contact-ok"><Check/></span> : <img src="/bai/orbit.svg" alt="B-AI" width="68" height="68"/>}
      <h3>{done ? t('Dziękujemy za zgłoszenie', 'Thanks for getting in touch') : t('Indywidualna wycena', 'Custom quote')}</h3>
      <p role={preview?'status':undefined}>{preview
        ? t('Prywatny podgląd. Formularz jest wyłączony. Nie wpisuj danych kontaktowych.', 'Private preview. This form is disabled. Please leave your contact details out.')
        : done ? t('Oddzwonimy na podany numer, żeby omówić wdrożenie B-AI.', 'We’ll call you to discuss your B-AI setup.')
        : t('Zostaw numer. Oddzwonimy, żeby ustalić, co B-AI może przejąć w Twojej firmie.', 'Leave your number. We’ll call to discuss which tasks B-AI could take on for your business.')}</p>
    </div>
    {done ? <button className="ba-light" onClick={close}>{t('Wróć do B-AI', 'Back to B-AI')}</button>
      : <form onSubmit={submit} noValidate aria-busy={busy}>
        <input hidden tabIndex={-1} autoComplete="off" name="website" type="text"/>
        <label>{t('Numer telefonu', 'Phone number')}
          <span className="ba-phone"><Phone/><input ref={phone} disabled={preview} type="tel" name="phone" required
            autoComplete="tel" readOnly={busy || captured} maxLength={28} placeholder={en ? '+44 7700 900123' : '+48 000 000 000'}
            aria-invalid={!!error && !captured} aria-describedby={error ? 'ba-contact-error' : undefined}
            onChange={() => setError('')}/></span>
        </label>
        <div>
          <label htmlFor="ba-inquiry">{t('Co chcesz usprawnić?', 'What would you like to improve?')} <span>{t('Opcjonalnie', 'Optional')}</span></label>
          <textarea disabled={preview} ref={description} name="detail" id="ba-inquiry" rows={3} readOnly={busy} maxLength={CONTACT_DETAIL_LIMIT}
            value={notes} onChange={e => setNotes(e.currentTarget.value)} aria-describedby="ba-detail-count"
            placeholder={t('Np. klienci długo czekają na odpowiedź na Instagramie.', 'For example, customers wait too long for replies on Instagram.')}/>
          <div className="ba-detail-tools">
            {!preview && !notes && lastQuestion && lastQuestion.length <= CONTACT_DETAIL_LIMIT && (
              <button type="button" disabled={busy} onClick={() => { setNotes(lastQuestion); description.current?.focus() }}>
                {t('Wstaw ostatnie pytanie z czatu', 'Insert my last chat question')}
              </button>
            )}
            <span id="ba-detail-count">{notes.length} / {CONTACT_DETAIL_LIMIT} {t('znaków', 'characters')}</span>
          </div>
        </div>
        {!preview && <p>{t('Wysyłając formularz, prosisz o telefon w sprawie wdrożenia B-AI.', 'By submitting this form, you request a call about B-AI.')} <a href={privacyUrl(en)} target="_blank" rel="noopener noreferrer">{t('Polityka prywatności', 'Privacy policy')}</a></p>}
        {error && <p role="alert" id="ba-contact-error">{error}</p>}
        <button className="ba-light" disabled={busy || preview} type="submit">{preview ? t('Wysyłka wyłączona', 'Sending disabled') : busy ? t('Wysyłanie…', 'Sending…') : captured
          ? t('Ponów zapis opisu', 'Retry saving details') : t('Poproś o kontakt', 'Request a callback')}</button>
      </form>}
  </Dialog>
}
