import { useEffect, useRef } from 'react'
import './floatingProjects.css'

type Tile = HTMLAnchorElement
type Point = { x: number; y: number }
type Press = {
  tile: Tile
  touch: boolean
  id: number
  down: Point
  from: Point
  next: Point
  lifted: boolean
}

const home = { x: 0, y: 0 }
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
const hold = 330

// Read geometry only at pickup or drop. CSS owns each tile's original position,
// tilt and idle animation. Drag coordinates are offsets from that layout.
function travel(scene: HTMLElement, tile: Tile) {
  const left = Math.min(0, -tile.offsetLeft)
  const top = Math.min(0, -tile.offsetTop)
  const right = Math.max(0, scene.clientWidth - tile.offsetLeft - tile.offsetWidth)
  const bottom = Math.max(0, scene.clientHeight - tile.offsetTop - tile.offsetHeight)
  return ({ x, y }: Point) => ({ x: clamp(x, left, right), y: clamp(y, top, bottom) })
}

function place(tile: Tile, point: Point) {
  tile.style.setProperty('--tile-x', point.x + 'px')
  tile.style.setProperty('--tile-y', point.y + 'px')
}

export function useFloatingProjects() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const scene = ref.current
    if (!scene) return
    const tiles = Array.from(scene.querySelectorAll<Tile>('a[data-portfolio-tile]'))
    const reset = scene.querySelector<HTMLButtonElement>('.tile-reset')
    const positions = new Map<Tile, Point>()
    const events = new AbortController()
    const { signal } = events
    let press: Press | null = null
    let timer = 0
    let suppressClick = false
    let bound: (point: Point) => Point

    function store(tile: Tile, point: Point) {
      if (point.x || point.y) positions.set(tile, point)
      else positions.delete(tile)
      place(tile, point)
      tile.toggleAttribute('data-placed', positions.has(tile))
      scene!.toggleAttribute('data-arranged', positions.size > 0)
    }

    // Let the card travel freely in the hand. At rest leave enough of each
    // adjacent link exposed, even when a large screenshot covers a small one.
    function drop(tile: Tile, from: Point, next: Point) {
      const w = tile.offsetWidth, h = tile.offsetHeight
      const x = tile.offsetLeft, y = tile.offsetTop
      const others = tiles.filter(other => other !== tile).map(other => {
        const pos = positions.get(other) ?? home
        return { x: other.offsetLeft + pos.x, y: other.offsetTop + pos.y, w: other.offsetWidth, h: other.offsetHeight }
      })
      const fits = (p: Point) => others.every(b => {
        const dx = Math.min(x + p.x + w, b.x + b.w) - Math.max(x + p.x, b.x)
        const dy = Math.min(y + p.y + h, b.y + b.h) - Math.max(y + p.y, b.y)
        return dx <= 0 || dy <= 0 || dx * dy < 0.66 * Math.min(w * h, b.w * b.h)
      })
      if (Math.hypot(next.x, next.y) < 14 && fits(home)) return home
      for (let t = 1; t > 0; t -= 1 / 16) {
        const p = { x: from.x + t * (next.x - from.x), y: from.y + t * (next.y - from.y) }
        if (fits(p)) return p
      }
      return from
    }

    function lift() {
      if (!press) return
      bound = travel(scene!, press.tile)
      press.lifted = true
      suppressClick = true
      press.tile.setAttribute('data-lifted', '')
    }

    function finish(cancelled = false) {
      const p = press
      press = null
      window.clearTimeout(timer)
      if (!p) return
      const { tile, id, touch, lifted, from, next } = p
      if (!touch && tile.hasPointerCapture(id)) tile.releasePointerCapture(id)
      if (!lifted) return
      tile.removeAttribute('data-lifted')
      store(tile, cancelled ? from : drop(tile, from, next))
    }
    function cancel() { finish(true) }

    function begin(target: EventTarget | null, touch: boolean, id: number, x: number, y: number) {
      suppressClick = false
      if (press) return cancel()
      const tile = target instanceof Element && target.closest<Tile>('a[data-portfolio-tile]')
      if (!tile) return
      const from = positions.get(tile) ?? home
      press = { tile, touch, id, down: { x, y }, from, next: from, lifted: false }
      if (touch) timer = window.setTimeout(lift, hold)
      else tile.setPointerCapture(id)
    }

    function move(p: Press, x: number, y: number) {
      const dx = x - p.down.x, dy = y - p.down.y
      if (!p.lifted) {
        if (Math.hypot(dx, dy) < (p.touch ? 8 : 5)) return
        if (p.touch) return cancel()
        lift()
      }
      p.next = bound({ x: p.from.x + dx, y: p.from.y + dy })
      place(p.tile, p.next)
    }

    // Touch events keep Safari scrolling normally until the hold has fired.
    // A non-passive first move *after* pickup keeps the gesture on the card.
    scene.addEventListener('touchstart', event => {
      if (event.touches.length !== 1) return cancel()
      const p = event.touches[0]
      begin(event.target, true, p.identifier, p.clientX, p.clientY)
    }, { passive: true, signal })
    scene.addEventListener('touchmove', event => {
      if (!press?.touch) return
      const p = event.touches[0]
      if (!event.cancelable || event.touches.length !== 1 || p.identifier !== press.id) return cancel()
      if (press.lifted) event.preventDefault()
      move(press, p.clientX, p.clientY)
    }, { passive: false, signal })
    scene.addEventListener('touchend', event => {
      if (!press?.touch) return
      if (press.lifted && event.cancelable) event.preventDefault()
      finish()
    }, { passive: false, signal })
    scene.addEventListener('touchcancel', cancel, { signal })
    scene.addEventListener('contextmenu', event => {
      if (press?.touch) event.preventDefault()
    }, { signal })
    scene.addEventListener('dragstart', event => {
      if (press) event.preventDefault()
    }, { signal })

    scene.addEventListener('pointerdown', event => {
      if (event.pointerType === 'touch' || !event.isPrimary || event.button !== 0) return
      begin(event.target, false, event.pointerId, event.clientX, event.clientY)
    }, { signal })
    scene.addEventListener('pointermove', event => {
      if (press && !press.touch && event.pointerId === press.id) move(press, event.clientX, event.clientY)
    }, { signal })
    const release = (event: PointerEvent) => {
      if (press && !press.touch && event.pointerId === press.id) finish(event.type !== 'pointerup')
    }
    scene.addEventListener('pointerup', release, { signal })
    scene.addEventListener('pointercancel', release, { signal })
    scene.addEventListener('lostpointercapture', release, { signal })
    scene.addEventListener('click', event => {
      if (!suppressClick || !event.detail) return
      event.preventDefault()
      event.stopPropagation()
      suppressClick = false
    }, { capture: true, signal })

    function resetAll() {
      cancel()
      if (reset && document.activeElement === reset) tiles[0]?.focus({ preventScroll: true })
      for (const tile of positions.keys()) store(tile, home)
    }
    reset?.addEventListener('click', resetAll, { signal })
    scene.addEventListener('keydown', event => {
      const tile = event.target
      if (!(tile instanceof HTMLAnchorElement) || !tiles.includes(tile) || event.altKey || event.metaKey || event.ctrlKey) return
      if (event.key === 'Home') {
        event.preventDefault()
        resetAll()
      } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key) && !press) {
        event.preventDefault()
        const from = positions.get(tile) ?? home
        const step = event.shiftKey ? 40 : 18
        const x = from.x + (event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0)
        const y = from.y + (event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0)
        store(tile, drop(tile, from, travel(scene, tile)({ x, y })))
      }
    }, { signal })
    window.addEventListener('keydown', e => { if (e.key === 'Escape' && press) cancel() }, { signal })
    window.addEventListener('blur', cancel, { signal })
    document.addEventListener('visibilitychange', cancel, { signal })

    let width = scene.clientWidth
    const resize = new ResizeObserver(() => {
      if (!scene.clientWidth) return // cached behind a subpage
      if (width && Math.abs(scene.clientWidth - width) > 2) resetAll()
      width = scene.clientWidth
    })
    resize.observe(scene)
    return () => {
      resize.disconnect()
      cancel()
      events.abort()
    }
  }, [])
  return ref
}
