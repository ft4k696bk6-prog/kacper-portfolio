import { PerspectiveCamera, Vector3, MathUtils } from 'three'
import { coords } from './data'
import type { SceneState } from './types'
const { min, max, sin, cos, hypot } = Math
const clamp = MathUtils.clamp

// Keep only the rendered orbit between visits. No scene, canvas or event
// handler should survive a chapter change.
type Orbit = {
  yaw: number
  angle: number
  distance: number
  center: Vector3
  offsetX: number
  offsetY: number
  clock: number
}
let saved: { orbit: Orbit; district?: number } | undefined

export function rig(canvas: HTMLCanvasElement, pick: (x: number, y: number) => void, get: () => SceneState) {
  const camera = new PerspectiveCamera(38, 1, 0.18, 350)
  const target = new Vector3(),
    center = new Vector3()
  let yaw = 0.2,
    angle = 0.66,
    distance = 28,
    x = 0,
    y = 0
  let az = 0,
    alt = 0.67,
    r = 60,
    ox = 0,
    oy = 0,
    last = -3,
    w = 0,
    h = 0
  const keys = new Set<string>(),
    pointers = new Map<number, [number, number]>()
  const events = new AbortController(),
    options = { signal: events.signal }
  let moved = 0,
    pinch = 0
  const look = new Vector3(),
    portal = new Vector3()
  let clock = 0
  let flight: { district: number; returning: boolean; progress: number } | undefined

  function snapshot(): Orbit {
    return { yaw, angle, distance, center: center.clone(), offsetX: x / w, offsetY: y / h, clock }
  }
  function restore(orbit: Orbit) {
    az = yaw = orbit.yaw
    alt = angle = orbit.angle
    r = distance = orbit.distance
    ox = x = orbit.offsetX * w
    oy = y = orbit.offsetY * h
    clock = orbit.clock
    target.copy(orbit.center)
    center.copy(target)
  }
  function depart(district: number) {
    if (!coords[district] || last !== -1) return
    // Stop input inertia at the exact view the player clicked.
    restore(snapshot())
    keys.clear()
    pointers.clear()
    flight = { district, returning: false, progress: 0 }
  }
  function cancelDeparture() {
    if (flight) flight.returning = true
  }
  function reset() {
    if (flight) return
    const { id, focus } = get()
    if (last === -1 && focus) saved = { orbit: snapshot() }
    const resume = last !== -1 && !focus ? saved : undefined
    w = innerWidth
    h = innerHeight
    last = id
    const phone = (w <= 760 || h >= w) && !(w > h && h <= 620),
      slim = w < 680
    az = focus ? 0.09 : 0.085
    alt = focus ? (id === 0 ? 0.34 : 0.41) : slim ? 1.02 : 0.68
    const [px, pz] = coords[max(0, id)]
    target.set(px, focus ? (id === 0 ? 4.7 : 1.75) : 0.2, pz)
    const gap = w > h && h <= 620 ? 0.5 * w : 400 + w * 0.088
    ox = focus && !phone ? gap * 0.5 : 0
    oy = focus && phone ? h * 0.273 : focus ? 0 : -h * 0.005
    r = focus
      ? max(16.5, ((id === 0 ? 18.5 : 16) * h) / max(235, w - 2 * ox), phone ? 45 : 0)
      : max(79, (92 * h) / w)
    if (focus && id === 0) r = max(r, 21)
    if (resume) {
      saved = undefined
      restore(resume.orbit)
      if (resume.district !== undefined && !get().still)
        flight = { district: resume.district, returning: true, progress: 1 }
    }
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  function update(dt: number) {
    const { id, still, finale, open } = get()
    if (id !== last || w !== innerWidth || h !== innerHeight) reset()
    if (open && !flight && keys.size) {
      const f = Number(keys.has('w') || keys.has('arrowup')) - Number(keys.has('s') || keys.has('arrowdown'))
      const l =
        Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'))
      const vel = dt * clamp(r * 0.45, 6, 24)
      target.x = clamp(target.x + (l * cos(az) - f * sin(az)) * vel, -27, 27)
      target.z = clamp(target.z - (l * sin(az) + f * cos(az)) * vel, -27, 27)
    }
    if (!flight && !still) {
      if (finale) az += dt * 0.15
      clock += dt
    }
    const p = still ? 1 : 1 - Math.exp(-dt * 5.2)
    yaw += (az - yaw) * p
    angle += (alt - angle) * p
    distance += (r - distance) * p
    center.lerp(target, p)
    x += (ox - x) * p
    y += (oy - y) * p
    // Fly over the orbit without changing its stored position or orientation.
    // Reversing the same curve also handles Back during an in-flight load.
    let blend = 0
    look.copy(center)
    if (flight) {
      const { district, returning } = flight
      const [px, pz] = coords[district]
      flight.progress = still ? 0 : clamp(flight.progress + dt / (returning ? -0.5 : 0.41), 0, 1)
      blend = MathUtils.smoothstep(flight.progress, 0, 1)
      look.lerp(portal.set(px, district ? 2.2 : 4.7, pz), blend)
      if (returning && !flight.progress) flight = undefined
    }
    const theta = yaw + (still ? 0 : 0.013 * sin(clock * 0.27))
    const pitch = MathUtils.lerp(angle, 0.43, blend)
    camera.position
      .set(sin(theta) * cos(pitch), sin(pitch), cos(theta) * cos(pitch))
      .multiplyScalar(MathUtils.lerp(distance, min(distance, 18), blend))
      .add(look)
    camera.setViewOffset(w, h, x * (1 - blend), y * (1 - blend), w, h)
    camera.lookAt(look)
    camera.updateMatrixWorld()
  }
  function zoom(mult: number) {
    r = clamp(r * mult, 10, Math.max(108, (105 * h) / w))
  }
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      if (flight || !get().open) return
      zoom(Math.exp(clamp(e.deltaY, -150, 150) * 0.001))
    },
    { ...options, passive: false },
  )
  const spread = () => {
    const [a, b] = Array.from(pointers.values())
    return hypot(a[0] - b[0], a[1] - b[1])
  }
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (flight || !get().open) return
      canvas.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId, [e.clientX, e.clientY])
      moved = 0
      if (pointers.size >= 2) {
        pinch = spread()
        moved = 100
      }
    },
    options,
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      const prev = pointers.get(e.pointerId)
      if (!prev) return
      const dx = e.clientX - prev[0],
        dy = e.clientY - prev[1]
      moved += hypot(dx, dy)
      pointers.set(e.pointerId, [e.clientX, e.clientY])
      if (pointers.size > 1) {
        const next = spread()
        if (next > 0) zoom(pinch / next)
        pinch = next
      } else {
        az -= dx * 0.006
        alt = clamp(alt + dy * 0.005, 0.26, 1.42)
      }
    },
    options,
  )
  canvas.addEventListener(
    'pointerup',
    (e) => {
      if (!pointers.delete(e.pointerId) || flight || !get().open) return
      if (moved < 7 && !get().focus) pick(e.clientX, e.clientY)
    },
    options,
  )
  canvas.addEventListener('pointercancel', (e) => pointers.delete(e.pointerId), options)
  window.addEventListener(
    'keydown',
    (e) => {
      if (
        !flight &&
        get().open &&
        !e.ctrlKey &&
        !e.metaKey &&
        !/input|textarea|select/i.test((e.target as HTMLElement).tagName)
      )
        keys.add(e.key.toLowerCase())
    },
    options,
  )
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()), options)
  window.addEventListener('blur', () => keys.clear(), options)
  function dispose() {
    events.abort()
    if (last === -1) saved = { orbit: snapshot(), district: flight?.returning ? undefined : flight?.district }
  }
  const parked = () => flight && !flight.returning && (flight.progress === 1 || get().still)
  return { camera, reset, update, depart, cancelDeparture, parked, dispose, blur() { keys.clear(); pointers.clear() } }
}
