import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { titleOf, type Card } from '@/lib/bai/board'
import type { Session } from './session'

type Target = { id: number; index: number }
type Drag = Target & {
  x: number; y: number; startX: number; startY: number; pointer: number; moving: boolean
  bounds: DOMRect[]; top: number
}

// The grid stays in place during pointer capture. Hit testing uses the original
// slots, so a change of row height cannot send a stationary finger back and forth.
export function useWidgets({ board, apply }: Session, en: boolean) {
  const grid = useRef<HTMLDivElement>(null)
  const ghost = useRef<HTMLDivElement>(null)
  const active = useRef<Drag | null>(null)
  const [target, preview] = useState<Target>()
  const suppress = useRef(false)
  const cards = board.cards.slice()
  if (target) {
    const source = cards.findIndex(c => c.id === target.id)
    if (source !== -1) cards.splice(target.index, 0, cards.splice(source, 1)[0])
  }
  const slots = useRef(new Map<string, DOMRect>())
  useLayoutEffect(() => {
    const root = grid.current!
    const animate = !root.closest('[data-still=true]')
    for (const tile of root.querySelectorAll<HTMLElement>('.ba-slot')) {
      const key = tile.dataset.card!
      const last = slots.current.get(key)
      const now = new DOMRect(tile.offsetLeft, tile.offsetTop, tile.offsetWidth, tile.offsetHeight)
      slots.current.set(key, now)
      if (!last || !animate) continue
      const x = last.x - now.x, y = last.y - now.y
      if (x || y || last.width !== now.width) {
        tile.getAnimations().forEach(a => a.cancel())
        tile.animate([
          { transform: 'translate(' + x + 'px,' + y + 'px) scale(' + last.width / now.width + ',' + last.height / now.height + ')' },
          { transform: 'none' },
        ], { duration: 255, easing: 'cubic-bezier(.2,.8,.25,1)' })
      }
    }
  }, [target, board])
  function move(card: Card, index: number) {
    if (index < 0 || index >= board.cards.length || board.cards[index] === card) return
    const name = titleOf(card, en)
    apply([{ op: 'move', id: card.id, index }], name + (en ? ' · position ' : ' · pozycja ') + (index + 1))
  }
  function keyboard(e: KeyboardEvent, card: Card) {
    const i = board.cards.indexOf(card)
    const index = { ArrowLeft: i - 1, ArrowUp: i - 1, ArrowRight: i + 1, ArrowDown: i + 1,
      Home: 0, End: board.cards.length - 1 }[e.key]
    if (index === undefined) return
    e.preventDefault()
    move(card, index)
    requestAnimationFrame(() => grid.current?.querySelector<HTMLButtonElement>('[data-card="' + card.id + '"] .ba-grab')?.focus())
  }
  function start(e: PointerEvent, card: Card) {
    const root = grid.current
    const node = e.target as HTMLElement
    if (!root || !e.isPrimary || e.button !== 0 || active.current || cards.length < 2) return
    suppress.current = false
    const handle = node.closest('.ba-grab')
    if (!handle && (e.pointerType !== 'mouse' || !node.closest('.ba-chart'))) return
    active.current = {
      id: card.id, index: board.cards.indexOf(card), moving: false, pointer: e.pointerId,
      startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, top: window.scrollY,
      bounds: Array.from(root.querySelectorAll('.ba-slot'), el => el.getBoundingClientRect()),
    }
  }

  useEffect(() => {
    const root = grid.current!
    let frame = 0
    function position(d: Drag) {
      const y = d.y + window.scrollY - d.top
      const hit = d.bounds.findIndex(box => d.x >= box.left - 4 && d.x <= box.right + 4
        && y >= box.top - 4 && y <= box.bottom + 4)
      if (hit !== -1 && hit !== d.index) {
        d.index = hit
        preview({ id: d.id, index: hit })
      }
      const node = ghost.current
      if (node) {
        const x = Math.max(12, Math.min(innerWidth - node.offsetWidth - 12, d.x - node.offsetWidth * .5))
        node.style.transform = 'translate3d(' + x + 'px,' + Math.max(8, d.y - 78) + 'px,0) rotate(-2deg)'
      }
    }
    function scroll() {
      const d = active.current
      if (!d?.moving) return
      const edge = Math.min(94, innerHeight * .17)
      const speed = Math.max(0, d.y + edge - innerHeight) - Math.max(0, edge + 48 - d.y)
      if (speed) window.scrollBy({ top: Math.max(-18, Math.min(18, speed * .23)), behavior: 'instant' })
      position(d)
      frame = requestAnimationFrame(scroll)
    }
    function travel(e: globalThis.PointerEvent) {
      const d = active.current
      if (!d || d.pointer !== e.pointerId) return
      d.x = e.clientX
      d.y = e.clientY
      if (!d.moving && Math.hypot(d.x - d.startX, d.y - d.startY) >= 6) {
        d.moving = true
        suppress.current = true
        if (root.hasPointerCapture(e.pointerId) === false) root.setPointerCapture(e.pointerId)
        preview({ id: d.id, index: d.index })
        frame = requestAnimationFrame(scroll)
      }
      if (d.moving) position(d)
    }
    function finish(e?: globalThis.PointerEvent) {
      const d = active.current
      if (!d || (e && d.pointer !== e.pointerId)) return
      active.current = null
      cancelAnimationFrame(frame)
      if (root.hasPointerCapture(d.pointer)) root.releasePointerCapture(d.pointer)
      preview(undefined)
      if (!d.moving || e?.type !== 'pointerup') return
      const card = board.cards.find(c => c.id === d.id)
      const bounds = root.getBoundingClientRect()
      if (card && d.x >= bounds.left - 36 && d.x <= bounds.right + 36 && d.y >= bounds.top - 36
        && d.y <= bounds.bottom + 36) move(card, d.index)
    }
    const controller = new AbortController()
    const signal = controller.signal
    window.addEventListener('pointermove', travel, { signal })
    window.addEventListener('pointerup', finish, { signal })
    window.addEventListener('pointercancel', finish, { signal })
    root.addEventListener('lostpointercapture', e => { if (e.target === root) finish() }, { signal })
    window.addEventListener('blur', () => finish(), { signal })
    window.addEventListener('keydown', e => { if (e.key === 'Escape') finish() }, { signal })
    return () => { controller.abort(); finish() }
  }, [board, en])
  return { cards, grid, ghost, start, target, keyboard,
    skipClick: () => { const skip = suppress.current; suppress.current = false; return skip } }
}
