import { COOKIE_CONSENT_KEY } from '@/lib/preferences'

const actions = [
  'bai_group_open','bai_group_play','bai_group_remove','bai_intro_select','bai_intro_chat','bai_intro_explore',
  'bai_try','bai_video_start','bai_chat_start','bai_message','bai_dashboard_view',
  'bai_dashboard_edit','bai_contact_open','bai_setup_download','bai_example_select','bai_tool_select','bai_parcel_view','bai_faq_open','bai_sources_view','bai_team_switch',
  'bai_canvas_view','bai_map_open','bai_workflow_open','bai_technical_view','bai_gallery_open',
  'bai_chart_pin','bai_work_trial','bai_calc_start','bai_plan_download','bai_service_view','bai_service_note'
] as const
const places = [
  'workers','hero','footer','projects','desktop','mobile','shapes','setup',
  'cases','mailroom','packing','bill','campaign','stock','quality','quote','hiring','payments'
] as const
type Event = typeof actions[number]
type Surface = typeof places[number]

// Only fixed identifiers. Never add user text, chart names, contact details or thread IDs.
export function baiEvent(name: Event, surface?: Surface) {
  try {
    if (!actions.includes(name) || (surface !== undefined && !places.includes(surface))) return
    if (typeof document !== 'undefined' && document.documentElement?.hasAttribute('data-bai-preview')) return
    if (location.hostname !== 'bernecki.dev' || localStorage.getItem(COOKIE_CONSENT_KEY) !== 'accepted') return
    if (typeof window.gtag !== 'function') return
    window.gtag('event', name, {
      page_path: /^\/(en\/)?b-ai\/?$/.test(location.pathname) ? location.pathname.replace(/\/?$/, '/') : location.pathname,
      language: location.pathname.startsWith('/en/') ? 'en' : 'pl',
      ...(surface && { content_id: surface }),
    })
    return true
  } catch { /* Analytics must never interrupt a conversation. */ }
}
