import { useEffect, useState } from 'react'
import { GoogleAnalytics } from '@/components/GoogleAnalytics'
import { COOKIE_CONSENT_EVENT, COOKIE_CONSENT_KEY } from '@/lib/preferences'
import { ConsentBar } from '@/components/bai-day/ConsentBar'

type Choice = 'accepted' | 'rejected'
export function Analytics({ en }: { en: boolean }) {
  const [requested, request] = useState(false)
  const [choice, set] = useState<Choice | 'ask' | null>(null)
  useEffect(() => {
    function refresh() {
      try {
        const saved = localStorage.getItem(COOKIE_CONSENT_KEY)
        set(saved === 'accepted' || saved === 'rejected' ? saved : 'ask')
      } catch { set('rejected') }
    }
    const ask = () => { request(true); set('ask') }
    if (location.hostname === 'bernecki.dev') refresh()
    window.addEventListener('storage', refresh)
    window.addEventListener('portfolio-open-cookie-settings', ask)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('portfolio-open-cookie-settings', ask)
    }
  }, [])

  function choose(consent: Choice) {
    request(false)
    try { localStorage.setItem(COOKIE_CONSENT_KEY, consent) } catch { set('rejected'); return }
    set(consent)
    window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_EVENT, { detail: { consent } }))
  }
  if (choice === 'accepted' && location.hostname === 'bernecki.dev') return <GoogleAnalytics privatePath/>
  if (choice !== 'ask') return null
  return <ConsentBar choose={choose} en={en} requested={requested}/>
}
