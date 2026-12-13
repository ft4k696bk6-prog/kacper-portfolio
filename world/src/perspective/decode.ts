import { useLayoutEffect, useRef } from 'react'
import crewURL from './vendor/build-crew.js?url&no-inline'

// Shared encryption alphabet and decoding curve from bernecki.dev/src/lib/hero-scramble.ts.
export const HERO_SCRAMBLE_MS = 850;
const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const lower = "abcdefghijklmnopqrstuvwxyz0123456789";

export function decodedGlyph(char: string, index: number, total: number, progress: number, tick: number) {
  if (!/[\p{L}\p{N}]/u.test(char) || progress >= 1) return char;
  const threshold = 0.12 + 0.8 * (index / Math.max(1, total - 1));
  if (progress >= threshold) return char;
  const pool = char === char.toUpperCase() ? upper : lower;
  return pool[((index * 19 + tick * 11 + (char.codePointAt(0) ?? 0)) % pool.length + pool.length) % pool.length];
}

const PERSPECTIVE_MS = 250

function decode(labels: HTMLElement[], duration: number, done?: () => void) {
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  type Glyph = { element: HTMLElement; char: string }
  const layers: { label: HTMLElement; overlay: HTMLElement; glyphs: Glyph[] }[] = []
  const range = document.createRange()

  // Measure before writing. The accessible text always occupies its final size.
  if (!media.matches && !document.hidden) for (const label of labels) {
    const node = label.firstChild
    if (node?.nodeType !== Node.TEXT_NODE) continue
    const box = label.getBoundingClientRect()
    if (!box.width || box.bottom < 0 || box.top > innerHeight || getComputedStyle(label).visibility === 'hidden') continue
    const glyphs: Glyph[] = []
    const overlay = document.createElement('span')
    overlay.className = 'decode-layer'
    overlay.setAttribute('aria-hidden', 'true')
    let offset = 0
    for (const char of Array.from(node.textContent || '')) {
      range.setStart(node, offset)
      offset += char.length
      if (/\s/u.test(char)) continue
      range.setEnd(node, offset)
      const rect = range.getBoundingClientRect()
      if (!rect.width || !rect.height) continue
      const element = document.createElement('span')
      Object.assign(element.style, {
        left: rect.left - box.left + 'px', top: rect.top - box.top + 'px',
        width: rect.width + 'px', lineHeight: rect.height + 'px',
      })
      overlay.appendChild(element)
      glyphs.push({ element, char })
    }
    if (overlay.childElementCount) layers.push({ label, overlay, glyphs })
  }
  for (const { label, overlay } of layers) {
    label.appendChild(overlay)
    label.dataset.decoding = ''
  }
  let frame = 0, lastTick = -1, closed = false
  const started = performance.now()
  // On a slow device the next animation frame can arrive well after the
  // deadline. Remove decorative glyphs even when frames are throttled.
  const deadline = window.setTimeout(finish, duration)
  function cancel() {
    if (closed) return
    closed = true
    window.clearTimeout(deadline)
    cancelAnimationFrame(frame)
    media.removeEventListener('change', finish)
    window.removeEventListener('resize', finish)
    document.removeEventListener('visibilitychange', finish)
    for (const { label, overlay } of layers) {
      delete label.dataset.decoding
      overlay.remove()
    }
  }
  function finish() {
    if (closed) return
    cancel()
    done?.()
  }
  function paint() {
    if (closed) return
    const elapsed = performance.now() - started
    if (!layers.length || elapsed >= duration) return finish()
    const tick = Math.floor(elapsed / 34)
    if (tick !== lastTick) {
      lastTick = tick
      // A long project description must not shorten the headline animation.
      for (const { glyphs } of layers) {
        glyphs.forEach(({ element, char }, index) => {
          const next = decodedGlyph(char, index, glyphs.length, elapsed / duration, tick)
          if (element.textContent !== next) element.textContent = next
        })
      }
    }
    frame = requestAnimationFrame(paint)
  }
  media.addEventListener('change', finish)
  window.addEventListener('resize', finish)
  document.addEventListener('visibilitychange', finish)
  paint()
  return cancel
}

declare global {
  interface Window {
    BuildCrew?: { start(): void; finish(): void }
  }
}

function openOnce() {
  const root = document.documentElement
  if (root.dataset.homeIntro !== 'armed') return
  const script = document.createElement('script')
  script.src = crewURL
  script.dataset.start = 'manual'
  script.dataset.homeCrew = ''
  let cancel: (() => void) | undefined
  function stop() {
    cancel?.()
    window.dispatchEvent(new Event('homecrew:skip'))
  }
  script.onerror = stop
  script.onload = () => {
    if (root.dataset.homeIntro !== 'armed' || !window.BuildCrew) return stop()
    cancel = decode([...document.querySelectorAll<HTMLElement>('#hero-title [data-decode]')], HERO_SCRAMBLE_MS, () => {
      if (root.dataset.homeIntro !== 'armed') return
      root.dataset.homeIntro = 'running'
      window.BuildCrew?.start()
    })
  }
  const done = () => cancel?.()
  window.addEventListener('buildcrew:done', done)
  document.head.appendChild(script)
  return () => {
    stop()
    script.remove()
    window.removeEventListener('buildcrew:done', done)
  }
}

export function usePerspectiveDecode(engineering: boolean, en: boolean) {
  const container = useRef<HTMLElement>(null)
  const previous = useRef<{ engineering: boolean; labels: Map<HTMLElement, string> } | null>(null)
  useLayoutEffect(openOnce, [])
  useLayoutEffect(() => {
    const last = previous.current
    const labels = new Map<HTMLElement, string>()
    const changed: HTMLElement[] = []
    container.current?.querySelectorAll<HTMLElement>('[data-decode]').forEach(label => {
      const value = label.firstChild?.textContent ?? ''
      labels.set(label, value)
      if (last && last.engineering !== engineering && last.labels.get(label) !== value) changed.push(label)
    })
    previous.current = { engineering, labels }
    if (changed.length) {
      window.dispatchEvent(new Event('homecrew:skip'))
      const root = container.current!
      const shared = decode(changed, PERSPECTIVE_MS)
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return shared
      const theme = root.closest('.view-theme')
      theme?.setAttribute('data-tuning', '')
      let clearLower: (() => void) | undefined
      // The shell restores the section after this layout effect. Measure the
      // incoming headings only once the destination scroll offset is known.
      const frame = requestAnimationFrame(() => {
        if (root.querySelector('#projects')!.getBoundingClientRect().bottom >= innerHeight) return
        const headings = [...root.querySelectorAll<HTMLElement>(':scope > div:not([hidden]) :is(h2,h3)')]
          .filter(h => h.childNodes.length === 1 && h.firstChild?.nodeType === Node.TEXT_NODE)
        clearLower = decode(headings, PERSPECTIVE_MS)
      })
      const reset = () => theme?.removeAttribute('data-tuning')
      const timer = setTimeout(reset, PERSPECTIVE_MS + 35)
      return () => {
        cancelAnimationFrame(frame)
        clearTimeout(timer)
        shared()
        clearLower?.()
        reset()
      }
    }
  }, [engineering, en])
  return container
}
