import { COOKIE_CONSENT_KEY } from '@/lib/preferences'

type Event = 'bai_try' | 'bai_video_start' | 'bai_chat_start' | 'bai_message' | 'bai_dashboard_view'
  | 'bai_dashboard_edit' | 'bai_contact_open'
type Surface = 'workers' | 'hero' | 'footer' | 'projects' | 'desktop' | 'mobile' | 'shapes'

// Only fixed identifiers. Never add user text, chart names, contact details or thread IDs.
export function baiEvent(name: Event, surface?: Surface) {
  try {
    if (location.hostname !== 'bernecki.dev' || localStorage.getItem(COOKIE_CONSENT_KEY) !== 'accepted') return
    window.gtag?.('event', name, {
      page_path: /^\/(en\/)?b-ai\/?$/.test(location.pathname) ? location.pathname.replace(/\/?$/, '/') : location.pathname,
      language: location.pathname.startsWith('/en/') ? 'en' : 'pl',
      ...(surface && { content_id: surface }),
    })
  } catch { /* Analytics must never interrupt a conversation. */ }
}
