import { useEffect, useState } from 'react'
import { GoogleAnalytics } from '@/components/GoogleAnalytics'
import { COOKIE_CONSENT_EVENT, COOKIE_CONSENT_KEY } from '@/lib/preferences'
import { privacyUrl } from './Dialog'

type Choice = 'accepted' | 'rejected'
export function Analytics({ en }: { en: boolean }) {
  const [choice, set] = useState<Choice | 'ask' | null>(null)
  useEffect(() => {
    function refresh() {
      try {
        const saved = localStorage.getItem(COOKIE_CONSENT_KEY)
        set(saved === 'accepted' || saved === 'rejected' ? saved : 'ask')
      } catch { set('rejected') }
    }
    const ask = () => set('ask')
    if (location.hostname === 'bernecki.dev') refresh()
    window.addEventListener('storage', refresh)
    window.addEventListener('portfolio-open-cookie-settings', ask)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('portfolio-open-cookie-settings', ask)
    }
  }, [])

  function choose(consent: Choice) {
    try { localStorage.setItem(COOKIE_CONSENT_KEY, consent) } catch { set('rejected'); return }
    set(consent)
    window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_EVENT, { detail: { consent } }))
  }
  if (choice === 'accepted' && location.hostname === 'bernecki.dev') return <GoogleAnalytics privatePath/>
  if (choice !== 'ask') return null
  return <aside className="ba-consent" aria-label={en ? 'Analytics cookies' : 'Cookies analityczne'}>
    <p>{en ? 'Can we use Google Analytics cookies to measure visits and feature use? Chat messages stay out of analytics.' :
      'Czy możemy mierzyć odwiedziny i użycie funkcji za pomocą cookies Google Analytics? Treść rozmów nie trafia do statystyk.'}
      {' '}<a href={privacyUrl(en)} target="_blank" rel="noopener noreferrer">{en ? 'Privacy' : 'Prywatność'}</a></p>
    <div><button onClick={() => choose('rejected')}>{en ? 'Decline' : 'Odrzuć'}</button>
      <button onClick={() => choose('accepted')}>{en ? 'Accept' : 'Akceptuj'}</button></div>
  </aside>
}
