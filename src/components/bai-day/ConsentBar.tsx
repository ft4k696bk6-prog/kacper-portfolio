"use client"

import { useLayoutEffect, useRef } from 'react'

type Props = {
  en: boolean
  requested: boolean
  choose: (choice: 'accepted' | 'rejected') => void
  project?: boolean
}

export function ConsentBar({ en, requested, choose, project }: Props) {
  const panel = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const bar = panel.current
    if (!bar) return
    if (requested) {
      bar.scrollIntoView({ block: 'center', behavior: 'instant' })
      bar.focus({ preventScroll: true })
      return
    }
    // Consent is read only after hydration. Re-align a direct link only if
    // inserting this bar moved its target by exactly the space we added.
    const id = location.hash.slice(1) || 'przestrzen'
    if (!['przestrzen', 'panel', 'examples'].includes(id)) return
    const target = document.getElementById(id)
    if (!target || window.scrollY < 1) return
    const height = bar.getBoundingClientRect().height + parseFloat(getComputedStyle(bar).marginBottom)
    const gap = parseFloat(getComputedStyle(target).scrollMarginTop) || 0
    if (Math.abs(target.getBoundingClientRect().top - height - gap) <= 3) {
      target.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }, [requested])
  return <aside ref={panel} tabIndex={-1} className="ba-consent" aria-label={en ? 'Analytics cookies' : 'Cookies analityczne'}>
    <p>{en
      ? 'May we use analytics cookies to measure visits and feature use?'
      : 'Czy możemy używać cookies do pomiaru wizyt i korzystania z funkcji?'}
      {' '}{project ? 'Google Analytics, Vercel.' : 'Google Analytics.'}
      {' '}{en ? 'Chat messages are excluded.' : 'Pomijamy treść rozmów.'}
      {' '}<a href={en ? '/en/privacy' : '/polityka-prywatnosci'} target="_blank" rel="noopener noreferrer">{en ? 'Privacy' : 'Prywatność'}</a></p>
    <div><button onClick={() => choose('rejected')}>{en ? 'Decline' : 'Odrzuć'}</button>
      <button onClick={() => choose('accepted')}>{en ? 'Accept' : 'Akceptuj'}</button></div>
  </aside>
}
