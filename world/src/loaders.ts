import type { ComponentType } from 'react'
import { route, canPrefetch, type Scene } from './routes'

type Page = ComponentType<{ engineering: boolean; en: boolean; transitioned?: boolean; returning?: boolean; portalCovered?: boolean; view?:import("./perspective/navigation").View }>
const entries: Record<Scene, () => Promise<{ default: Page }>> = {
  portfolio: () => import('./perspective/Portfolio'),
  hub: () => import('./main'),
  ops: () => import('./ops/Game'),
  card: () => import('./card/App'),
  star: () => import('./star/App'),
  grid: () => import('./grid/App'),
  orch: () => import('./orch/App'),
  bai: () => import('./bai/App'),
  museum: () => import('./museum/App'),
  technical: () => import('./museum/Recruit'),
  final: () => import('./final/App'),
  express: () => import('./final/Express'),
}

// Only the selected scene's initial renderer. Optional views (including
// the StarCars garage and BMW model) remain behind their original actions.
const renderers: Partial<Record<Scene, () => Promise<unknown>>> = {
  hub: () => import('./world'),
  ops: () => import('./ops/stage'),
  grid: () => import('./grid/Scene'),
  orch: () => import('./orch/Scene'),
  museum: () => import('./museum/Scene'),
  final: () => import('./final/Stage'),
}

export async function load(scene: Scene, warmRenderer = false) {
  const [page] = await Promise.all([entries[scene](), warmRenderer && renderers[scene]?.()])
  return page.default
}

// At most one speculative chapter per portfolio or hub visit, after sustained intent.
// No WebGL context, model, component or game session is created here.
export function watchIntent(signal: AbortSignal) {
  let timer = 0, used = false
  function cancel() { clearTimeout(timer) }
  function intent(e: Event) {
    if (used || !(e.target instanceof Element) || !canPrefetch(navigator)) return
    const path = e.target.closest<HTMLElement>('[data-destination]')?.dataset.destination
    const target = path && route(path)
    if (!target || target.scene === 'hub') return
    cancel()
    timer = window.setTimeout(() => {
      if (document.hidden || signal.aborted) return
      used = true
      void load(target.scene).catch(() => {})
    }, 140)
  }
  for (const event of ['pointerover','focusin']) document.addEventListener(event, intent, { signal })
  for (const event of ['pointerout','focusout']) document.addEventListener(event, cancel, { signal })
  signal.addEventListener('abort', cancel)
}

// These are the first full-screen backdrops. Start decoding alongside the
// selected chunk rather than waiting until its CSS is applied on mount.
const backdrop: Partial<Record<Scene,string>> = {
  card:'/cardevo/luma.webp', star:'/star/showroom.jpg', ops:'/operations.webp',
  grid:'/grid/dusk.jpg', orch:'/orch/core.jpg', museum:'/museum/atrium.jpg', final:'/final/city.jpg',
}
export async function prepareBackdrop(scene: Scene, signal: AbortSignal) {
  const src = scene === 'final' && matchMedia('(max-width:890px) and (orientation:portrait)').matches
    ? '/final/mobile.jpg' : backdrop[scene]
  if (!src) return
  const image = new Image()
  const stop = () => image.removeAttribute('src')
  signal.addEventListener('abort',stop)
  image.src = src
  try { await image.decode() } catch { /* The scene still works without its backdrop. */ }
  finally { signal.removeEventListener('abort',stop) }
}
