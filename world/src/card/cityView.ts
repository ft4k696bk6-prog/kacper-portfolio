import * as T from 'three'
import type { CityProps } from './City'
import { blocks, PARK } from './cityBlocks'
import { actors } from './cityActors'
import { field } from './cityRadius'

const V = T.Vector3
const PI = Math.PI
const clamp = T.MathUtils.clamp
type Controls = 'in' | 'out' | 'reset' | 'left' | 'right'
export function view(host: HTMLElement, get: () => CityProps, failed: () => void) {
  const canvas = document.createElement('canvas')
  canvas.className = 'cv-render'
  const { quality, mode } = get(),
    radius = mode === 'radius',
    close = !radius
  const fast = quality === 0 || /low|performance|eco/i.test(String(quality))
  const high = quality === 2 || /high|ultra/i.test(String(quality))
  const context = canvas.getContext('webgl2', {
    alpha: false,
    antialias: !fast,
    powerPreference: 'high-performance',
  })
  if (!context) throw new Error('No WebGL 2')
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: false })
  const scene = new T.Scene()
  const fog = new T.Fog(0x263344, 20, 120)
  scene.fog = fog
  scene.background = fog.color
  scene.add(new T.HemisphereLight(0xfff0de, 0x697eab, 1.58))
  const sun = new T.DirectionalLight(0xffd5a5, 2.07)
  sun.position.set(-23, 33, 19)
  scene.add(sun)
  const fill = new T.DirectionalLight(0x9cbffa, 1.24)
  fill.position.set(13, 16, -7)
  scene.add(fill)
  // Buildings and trees are static. A single shadow map is baked on the first frame.
  if (close && !fast) {
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFShadowMap
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = true
    sun.castShadow = true
    Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 132 })
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.mapSize.setScalar(high ? 2048 : 1024)
    sun.shadow.normalBias = 0.055
    sun.shadow.bias = -0.0003
  }
  blocks(scene, close, radius, fast)
  const animate = actors(scene, radius, fast)
  const updateRadius = radius ? field(scene) : null
  const camera = new T.PerspectiveCamera(radius ? 22 : 36, 1, 0.4, 4000)
  const focus = new V(),
    aim = new V()
  const cafe = host.querySelector<HTMLElement>('.cv-loc')!
  const pin = host.querySelector<HTMLElement>('.cv-guest')!
  const target = new V(),
    projected = new V()
  const defaultYaw = radius ? 0.785 : 0.73,
    defaultPitch = radius ? 1.086 : 0.425
  let zoom = 1,
    angle = defaultYaw,
    tilt = defaultPitch,
    yaw = angle,
    pitch = tilt
  let distance = 0,
    w = 0,
    h = 0,
    live = true,
    dirty = true,
    af = 0,
    epoch = 0
  let pixelRatio = Math.min(devicePixelRatio || 1, fast ? 0.99 : high ? 2 : 1.55)
  function resize() {
    w = host.clientWidth
    h = host.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(
      Math.max(0.64, Math.min(pixelRatio, Math.sqrt((high ? 2300000 : 1160000) / (w * h)))),
    )
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.setViewOffset(w, h, Math.min(22, w * 0.054), 0, w, h)
    camera.updateProjectionMatrix()
    dirty = true
  }
  const screen = (p: T.Vector3) => {
    const q = projected.copy(p).project(camera)
    return { x: (w * (1 + q.x)) / 2, y: (h * (1 - q.y)) / 2 }
  }
  function position(node: HTMLElement, p: T.Vector3, low: number, high: number) {
    const { x, y } = screen(p)
    const dx = Math.abs(x - w * 0.5),
      dy = Math.abs(y - h * 0.5)
    node.style.visibility = dx > w * 0.5 + 22 || dy > h * 0.5 + 22 ? 'hidden' : 'visible'
    const offset = node === pin && Math.abs(y - h / 2) < 94 ? 89 : high
    const px = clamp(x, low, w - offset),
      py = clamp(y, 28, h - 24)
    node.style.transform =
      'translate3d(' + Math.round(px) + 'px,' + Math.round(py) + 'px,0) translate(-50%,-50%)'
  }
  host.prepend(canvas)
  const size = new ResizeObserver(resize)
  size.observe(host)
  resize()
  function control(key: Controls) {
    if (key === 'reset') {
      zoom = 1
      angle = defaultYaw + Math.round((yaw - defaultYaw) / (PI * 2)) * PI * 2
      tilt = defaultPitch
    }
    if (key === 'left' || key === 'right') angle += key === 'left' ? -0.42 : 0.42
    if (key === 'in' || key === 'out')
      zoom = clamp(zoom * (key === 'in' ? 1.26 : 1 / 1.26), radius ? 0.76 : 0.59, radius ? 3.5 : 2.08)
    dirty = true
  }
  const ray = new T.Raycaster(),
    ground = new T.Plane(new V(0, 1, 0), 0),
    intersection = new V()
  function onGround(e: PointerEvent) {
    const bounds = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - bounds.left) / bounds.width) * 2 - 1,
        1 - ((e.clientY - bounds.top) / bounds.height) * 2,
      ),
      camera,
    )
    return ray.ray.intersectPlane(ground, intersection)
  }
  const pointers = new Map<number, { x: number; y: number }>()
  let moved = 0,
    pinDrag = false,
    pinch = 0,
    baseZoom = 1
  function moveGuest(e: PointerEvent, tapping = false) {
    const p = onGround(e)
    const { state, dispatch } = get(),
      { geo } = state
    if (!p || !geo.active || state.mission !== 5) return
    const a = geo.location * PARK
    const d = geo.route ? p.z : p.x - a
    if (tapping) {
      const cross = geo.route ? p.x - a : p.z
      if (Math.abs(cross) * w > distance * 10 || d < 0 || d > 420) return
    }
    const n = clamp(Math.round(d), 0, 400)
    if (n !== geo.distance) dispatch({ type: 'geo', patch: { distance: n } })
  }
  function down(e: PointerEvent) {
    if (e.button !== 0) return
    if (e.target !== canvas && !pin?.contains(e.target as Node)) return
    if (!pointers.size) {
      moved = 0
      pinDrag = radius && !!pin?.contains(e.target as Node)
    }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    host.setPointerCapture(e.pointerId)
    if (pointers.size === 2) {
      pinDrag = false
      const [a, b] = Array.from(pointers.values())
      pinch = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
      baseZoom = zoom
    }
  }
  function move(e: PointerEvent) {
    const prev = pointers.get(e.pointerId)
    if (!prev) return
    const dx = e.clientX - prev.x,
      dy = e.clientY - prev.y
    moved += Math.hypot(dx, dy)
    prev.x = e.clientX
    prev.y = e.clientY
    if (pinDrag) moveGuest(e)
    else if (pointers.size > 1) {
      const [a, b] = Array.from(pointers.values())
      zoom = clamp(
        (baseZoom * Math.hypot(a.x - b.x, a.y - b.y)) / pinch,
        radius ? 0.76 : 0.59,
        radius ? 3.5 : 2.08,
      )
    } else {
      angle -= dx * 0.009
      tilt = clamp(tilt + dy * 0.008, radius ? 0.61 : 0.32, 1.38)
    }
    dirty = true
  }
  function up(e: PointerEvent) {
    if (!pointers.delete(e.pointerId)) return
    if (moved > 7 || pinDrag || e.type !== 'pointerup') return
    if (radius) moveGuest(e, true)
    else {
      const p = onGround(e)
      if (!p) return
      const bounds = new T.Box3(new V(-20, 0, -16), new V(0, 10, 0))
      if (ray.ray.intersectsBox(bounds)) get().onCafe()
    }
  }
  function wheel(e: WheelEvent) {
    if (Math.abs(e.deltaY) < 0.01) return
    e.preventDefault()
    zoom = clamp(zoom * Math.exp(-e.deltaY * 0.0018), radius ? 0.76 : 0.59, radius ? 3.5 : 2.08)
    dirty = true
  }
  function lost(e: Event) {
    e.preventDefault()
    failed()
  }
  host.addEventListener('pointerdown', down)
  host.addEventListener('pointermove', move)
  host.addEventListener('pointerup', up)
  host.addEventListener('pointercancel', up)
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('wheel', wheel, { passive: false })
  const visibility = new IntersectionObserver(([entry]) => {
    live = entry.isIntersecting
    dirty = true
  })
  visibility.observe(host)
  let last = 0,
    t = 0,
    test = 0,
    samples = 0,
    current: CityProps | undefined
  function render(now: number) {
    af = requestAnimationFrame(render)
    const model = get()
    if (!live || document.hidden || !w || !h) return
    if (!dirty && !model.motion && model === current) return
    if (!dirty && now - last < (fast ? 31 : 15)) return
    current = model
    dirty = false
    const dt = Math.min(0.09, Math.max(0, (now - last) / 1000))
    last = now
    const { state, motion } = model,
      { geo } = state
    if (motion) t += dt
    const mgr = motion ? 1 - Math.exp(-dt * 7) : 1
    const base = geo.location * PARK
    const shift = geo.active ? Math.max(geo.distance - 200, 0) * 0.55 : 0
    if (radius) aim.set(base + (geo.route ? 0 : shift), 7, geo.route ? shift : 0)
    else aim.set(-5.22, 4.98, -4.84)
    const vertical = close
      ? Math.max(24, (34 * h) / w)
      : Math.max(1, h / w) * (geo.active ? 514 + shift * 1.37 : 465)
    const desired = vertical / (2 * Math.tan((camera.fov * PI) / 360) * zoom)
    if (!distance) {
      distance = desired * (motion && close ? 1.12 : 1)
      focus.copy(aim)
    }
    if (!pinDrag) {
      focus.lerp(aim, mgr)
      distance += (desired - distance) * mgr
    }
    yaw += (angle - yaw) * mgr
    // Keep the café visible above taller offices on the back of the block.
    const back = clamp(-Math.min(Math.sin(yaw), Math.cos(yaw)) * 1.12, 0, 1)
    const minPitch = radius ? 0.61 : 0.32 + back * 1.03
    pitch += (Math.max(tilt, minPitch) - pitch) * mgr
    camera.position
      .set(
        distance * Math.sin(yaw) * Math.cos(pitch),
        distance * Math.sin(pitch),
        distance * Math.cos(yaw) * Math.cos(pitch),
      )
      .add(focus)
    camera.lookAt(focus)
    camera.updateMatrixWorld()
    fog.near = distance - (radius ? 130 : 6)
    fog.far = distance + (radius ? 390 : 54)
    if (radius) {
      position(cafe, target.set(base, 1, 0), 24, 24)
      position(
        pin,
        target.set(base + (geo.route ? 0 : geo.distance), 1, geo.route ? geo.distance : 0),
        32,
        40,
      )
      updateRadius?.(geo, dt, t, motion)
    } else position(cafe, target.set(-7, 13.65, -7), 32, 36)
    animate(state, t, model.mode, w, h)
    renderer.render(scene, camera)
    if (model.motion && !high && samples++ >= 12) {
      if (!epoch) epoch = now
      if (++test === 40) {
        if (now - epoch > 1650 && pixelRatio > 0.79) {
          pixelRatio = Math.max(0.77, pixelRatio * 0.82)
          resize()
        }
        test = 0
        epoch = 0
      }
    }
  }
  af = requestAnimationFrame(render)
  function stop() {
    cancelAnimationFrame(af)
    size.disconnect()
    visibility.disconnect()
    host.removeEventListener('pointerdown', down)
    host.removeEventListener('pointermove', move)
    host.removeEventListener('pointerup', up)
    host.removeEventListener('pointercancel', up)
    canvas.removeEventListener('wheel', wheel)
    canvas.removeEventListener('webglcontextlost', lost)
    const uniforms = new Set<T.Material>(),
      geometries = new Set<T.BufferGeometry>(),
      maps = new Set<T.Texture>()
    scene.traverse((n) => {
      if (n instanceof T.InstancedMesh) n.dispose()
      if (n instanceof T.Mesh || n instanceof T.Line || n instanceof T.Sprite) {
        geometries.add(n.geometry)
        for (const m of [n.material].flat()) {
          uniforms.add(m)
          if (m.map) maps.add(m.map)
        }
      }
    })
    geometries.forEach((m) => m.dispose())
    maps.forEach((m) => m.dispose())
    uniforms.forEach((m) => m.dispose())
    sun.shadow.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  }
  return { control, stop }
}
