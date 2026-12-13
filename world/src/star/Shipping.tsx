import { useEffect, useRef, useState } from 'react'
import { Earth, Focus, Ship, Truck, TriangleAlert, Warehouse } from 'lucide-react'
import * as T from 'three'
import { atlas, itinerary, paintFallback } from './shippingAtlas'
import { harbour } from './shippingHarbour'
import type { Game } from './schema'
import './shipping.css'

type Props = {
  game: Game
  en: boolean
  motion: boolean
  quality: string | number
  paint?: string
  preview?: number
}
type Position = number[][] | null
type Projection = (xy: Position) => void
type Handle = {
  set: (game: Game, world: boolean, motion: boolean, paint?: string) => void
  reset: () => void
  stop: () => void
}
const clamp = T.MathUtils.clamp
function dispose(scene: T.Scene) {
  const textures = new Set<T.Texture>(),
    materials = new Set<T.Material>(),
    geometries = new Set<T.BufferGeometry>()
  scene.traverse((child) => {
    if (child instanceof T.Mesh || child instanceof T.Points) {
      geometries.add(child.geometry)
      if (child instanceof T.InstancedMesh) child.dispose()
      for (const m of Array.isArray(child.material) ? child.material : [child.material]) {
        materials.add(m)
        for (const v of Object.values(m)) if (v instanceof T.Texture) textures.add(v)
      }
    }
  })
  textures.forEach((t) => t.dispose())
  materials.forEach((m) => m.dispose())
  geometries.forEach((g) => g.dispose())
  scene.clear()
}

function mount(
  canvas: HTMLCanvasElement,
  quality: string | number,
  project: Projection,
  failed: () => void,
): Handle {
  const slow = quality === 0 || /performance|low/i.test(String(quality))
  const high = quality === 2 || /ultra|high/i.test(String(quality))
  const ctx = canvas.getContext('webgl2', {
    alpha: false,
    antialias: !slow,
    powerPreference: 'high-performance',
  })
  if (!ctx) throw new Error('No WebGL')
  const renderer = new T.WebGLRenderer({ canvas, context: ctx })
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene()
  const pointers = new Map<number, { x: number; y: number }>()
  let mode: ReturnType<typeof atlas> | ReturnType<typeof harbour> | undefined
  let w = 0,
    h = 0,
    world = false,
    motion = true,
    visible = true,
    dirty = true,
    stopped = false
  let f = 0,
    time = 0,
    age = 0,
    last = 0,
    epoch = 0,
    samples = 0,
    pixel = slow ? 1 : high ? 2.36 : 1.75
  let angle = 0,
    tilt = 0,
    zoom = 1,
    requestA = 0,
    requestT = 0,
    requestZ = 1
  let span = 0,
    heldZoom = 1
  function resize() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(
      Math.min(Math.max(1.15, devicePixelRatio), pixel, Math.sqrt((high ? 1800000 : 940000) / (w * h))),
    )
    renderer.setSize(w, h, false)
    dirty = true
  }
  function reset() {
    age = 10
    requestA = requestT = 0
    requestZ = 1
    dirty = true
  }
  function set(game: Game, showAtlas: boolean, activeMotion: boolean, paint?: string) {
    mode?.cleanup()
    dispose(scene)
    scene.background = new T.Color(0x040913)
    scene.fog = null
    world = showAtlas
    motion = activeMotion
    renderer.shadowMap.enabled = !world && !slow && game.shipping.stage !== 4
    mode = world
      ? atlas(scene, game, slow)
      : harbour(
          scene,
          game,
          slow,
          paint,
          () => {
            dirty = true
          },
          failed,
        )
    reset()
    angle = tilt = time = age = last = samples = 0
    zoom = 1
    project(null)
    resize()
  }
  function frame(ms: number) {
    if (stopped) return
    f = requestAnimationFrame(frame)
    if (!visible || !mode || document.hidden || !w || !h || (!dirty && !motion)) return
    if (!dirty && ms - last < (slow ? 40 : 23)) return
    const dt = last ? Math.min(0.5, (ms - last) / 1000) : 0
    last = ms
    dirty = false
    const inertia = motion ? 1 - Math.exp(-dt * 11) : 1
    angle += (requestA - angle) * inertia
    tilt += (requestT - tilt) * inertia
    zoom += (requestZ - zoom) * inertia
    if (motion) {
      time += dt
      if (!pointers.size) age += dt
    }
    const projected = mode.draw(w, h, time, age, angle, tilt, zoom, motion)
    if (projected) project(projected)
    renderer.render(scene, mode.camera)
    // Do not let a long shader compilation decide the resolution.
    if (!high && motion && ++samples > 3) {
      if (samples === 4) epoch = ms
      if (samples === 13) {
        const average = (ms - epoch) / 9
        if (average > 45 && pixel > 0.92) {
          pixel = Math.max(0.86, pixel * (average > 95 ? 0.58 : 0.8))
          resize()
        }
        samples = 3
      }
    }
  }
  function lost(e: Event) {
    e.preventDefault()
    failed()
  }
  function down(e: PointerEvent) {
    if (e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()]
      span = Math.max(2, Math.hypot(a.x - b.x, a.y - b.y))
      heldZoom = requestZ
    }
  }
  function move(e: PointerEvent) {
    const p = pointers.get(e.pointerId)
    if (!p) return
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y
    p.x = e.clientX
    p.y = e.clientY
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()]
      requestZ = clamp((heldZoom * Math.hypot(a.x - b.x, a.y - b.y)) / span, 0.68, world ? 1.46 : 1.66)
    } else {
      requestA = world ? clamp(requestA + dx * 0.004, -0.55, 0.55) : clamp(requestA - dx * 0.006, -0.96, 0.88)
      requestT = clamp(requestT + dy * 0.004, -0.21, 0.47)
    }
    dirty = true
  }
  function up(e: PointerEvent) {
    pointers.delete(e.pointerId)
  }
  function wheel(e: WheelEvent) {
    e.preventDefault()
    requestZ = clamp(requestZ * Math.exp(-e.deltaY * 0.00176), 0.68, world ? 1.46 : 1.66)
    dirty = true
  }
  function key(e: KeyboardEvent) {
    if (e.key === 'Home') reset()
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft')
      requestA = clamp(requestA + (e.key === 'ArrowRight' ? 0.09 : -0.09), -0.58, 0.58)
    else if (e.key === '+' || e.key === '-' || e.key === '=')
      requestZ = clamp(requestZ + (e.key === '-' ? -0.12 : 0.12), 0.68, 1.46)
    else return
    e.preventDefault()
    e.stopPropagation()
    dirty = true
  }
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)
  canvas.addEventListener('wheel', wheel, { passive: false })
  canvas.addEventListener('keydown', key)
  canvas.addEventListener('dblclick', reset)
  const size = new ResizeObserver(resize)
  size.observe(canvas)
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    dirty = true
  })
  observer.observe(canvas)
  f = requestAnimationFrame(frame)
  function stop() {
    stopped = true
    cancelAnimationFrame(f)
    observer.disconnect()
    size.disconnect()
    canvas.removeEventListener('webglcontextlost', lost)
    canvas.removeEventListener('pointerdown', down)
    canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('pointerup', up)
    canvas.removeEventListener('pointercancel', up)
    canvas.removeEventListener('wheel', wheel)
    canvas.removeEventListener('keydown', key)
    canvas.removeEventListener('dblclick', reset)
    mode?.cleanup()
    dispose(scene)
    renderer.dispose()
    renderer.forceContextLoss()
  }
  return { set, reset, stop }
}

export default function Shipping({ game, en, motion, quality, paint, preview }: Props) {
  const [toggle, change] = useState<number | null>(null)
  const [failed, fail] = useState(false)
  const host = useRef<HTMLDivElement>(null)
  const engine = useRef<Handle | null>(null)
  const status = game.shipping
  const idx = status.stage,
    route = status.route < 0 ? (preview ?? -1) : status.route
  const showMap = idx === 0 || idx === 4
  const world = failed || showMap !== (toggle === idx)
  const routeGame = route === status.route ? game : { ...game, shipping: { ...status, route } }
  const p = itinerary(routeGame)
  const project: Projection = (position) => {
    const parent = host.current
    if (!parent || !position) return
    const w = parent.clientWidth,
      h = parent.clientHeight
    const [a, b] = [...parent.querySelectorAll<HTMLElement>('.sc-port-label')]
    if (a && b) {
      for (const [i, tag] of [a, b].entries()) {
        const [x, y] = position[i]
        const half = tag.offsetWidth / 2 + 5
        tag.style.left = clamp(x, half, w - half) + 'px'
        tag.style.top = clamp(i === 1 && y > 94 ? y - 57 : y + 19, 57, h - 34) + 'px'
      }
    }
  }
  useEffect(() => {
    const parent = host.current!
    if (failed) return
    const canvas = document.createElement('canvas')
    canvas.setAttribute(
      'aria-label',
      en ? 'Drag to rotate and pinch to zoom' : 'Przeciągnij, aby obrócić. Zbliż dwoma palcami.',
    )
    canvas.tabIndex = 0
    parent.prepend(canvas)
    try {
      engine.current = mount(canvas, quality, project, () => fail(true))
    } catch {
      fail(true)
    }
    return () => {
      engine.current?.stop()
      engine.current = null
      canvas.remove()
    }
  }, [quality, failed, en])
  useEffect(() => {
    const parent = host.current!
    if (!failed) {
      try {
        engine.current?.set(routeGame, world, motion, paint)
      } catch {
        fail(true)
      }
      return
    }
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-label', [p.lot.city, p.entry, p.exit, en ? 'Warsaw' : 'Warszawa'].join(' → '))
    canvas.setAttribute('role', 'img')
    parent.prepend(canvas)
    const resize = () => project(paintFallback(canvas, routeGame, parent.clientWidth, parent.clientHeight))
    const size = new ResizeObserver(resize)
    size.observe(parent)
    resize()
    return () => {
      size.disconnect()
      canvas.remove()
    }
  }, [world, idx, motion, quality, game.lot, route, status.event?.kind, paint, en, failed])
  const Icon = world ? (idx === 4 ? Ship : idx === 3 || idx === 5 ? Warehouse : Truck) : Earth
  const stage = (
    en
      ? [
          'Auction yard',
          'Vehicle carrier',
          'Terminal',
          'Loading',
          'Atlantic',
          'Unloading',
          'Road transport',
          'Delivered',
        ]
      : [
          'Plac aukcyjny',
          'Laweta',
          'Terminal',
          'Załadunek',
          'Atlantyk',
          'Rozładunek',
          'Transport drogowy',
          'Dostawa',
        ]
  )[idx]
  const city =
    idx === 0
      ? p.lot.city
      : idx <= 3
        ? p.entry
        : idx === 4
          ? en
            ? 'Ocean freight'
            : 'Fracht morski'
          : idx === 5
            ? p.exit
            : en
              ? 'Warsaw'
              : 'Warszawa'
  const action = world
    ? en
      ? 'View 3D scene'
      : 'Pokaż scenę 3D'
    : en
      ? 'View Atlantic route'
      : 'Pokaż trasę na mapie'
  return (
    <div
      ref={host}
      className={'sc-atlantic' + (world ? ' sc-atlas' : ' sc-port')}
      role="region"
      aria-label={en ? 'Transport simulator' : 'Symulator transportu'}
    >
      <div className="sc-location">
        {status.event ? <TriangleAlert size={16} /> : null}
        {stage}
        <em /> {city}
      </div>
      {!failed && (
        <div className="sc-shipping-tools">
          <button
            onClick={() => engine.current?.reset()}
            title={en ? 'Reset camera' : 'Wycentruj kamerę'}
            aria-label={en ? 'Reset camera' : 'Wycentruj kamerę'}
          >
            <Focus size={17} />
          </button>
          <button onClick={() => change(toggle === idx ? null : idx)} title={action} aria-label={action}>
            <Icon size={18} />
            {world ? '3D' : en ? 'Map' : 'Mapa'}
          </button>
        </div>
      )}
      {world && (
        <>
          <span className="sc-port-label">{p.entry}</span>
          <span className="sc-port-label">{p.exit}</span>
        </>
      )}
      {!world && <span className="sc-port-id">{p.lot.vin}</span>}
    </div>
  )
}
