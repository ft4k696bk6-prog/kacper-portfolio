import { profiles } from '../quality'
import * as T from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { hologram } from './hologram'
import type { Frame, CameraAction, Mode } from './shared'
import type { makeModule } from './modules'
import { stations } from './shared'
import type { floorPlan } from './layout3d'
import { ports } from './interaction'
import { guidedShot, spatialCue } from './cue'

const TAU = Math.PI * 2
const V = T.Vector3
function dispose(node: T.Object3D) {
  node.traverse((obj) => {
    if (obj instanceof T.InstancedMesh) obj.dispose()
    if (
      obj instanceof T.Mesh ||
      obj instanceof T.Line ||
      obj instanceof T.Points ||
      obj instanceof T.Sprite
    ) {
      obj.geometry?.dispose()
      for (const material of [obj.material].flat()) {
        material.map?.dispose()
        material.dispose()
      }
    }
  })
}
function foundation() {
  const base = new T.Group()
  const steel = new T.MeshStandardMaterial({ color: 0x46525b, roughness: 0.27, metalness: 0.78 })
  const dark = new T.MeshStandardMaterial({ color: 0x152027, roughness: 0.46, metalness: 0.56 })
  const silver = new T.MeshStandardMaterial({ color: 0x919ca4, roughness: 0.32, metalness: 0.87 })
  const lime = new T.MeshBasicMaterial({ color: 0xcdff4c })
  const aqua = new T.MeshBasicMaterial({ color: 0x96ebe8 })
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#414c54'
  ctx.fillRect(0, 0, 1024, 1024)
  ctx.translate(512, 512)
  for (let i = 0; i < 3200; i++) {
    ctx.beginPath()
    ctx.arc(0, 0, i * 0.16, 0, TAU)
    ctx.lineWidth = 0.25
    ctx.strokeStyle = 'rgba(0,0,0,' + 0.34 * Math.sin(i * i) ** 2 + ')'
    ctx.stroke()
  }
  for (let i = 0; i < 24; i++) {
    ctx.rotate(TAU / 24)
    ctx.fillStyle = '#19262b'
    ctx.fillRect(423, 0, 90, 2)
    ctx.fillStyle = '#808c95'
    ctx.fillRect(460, 3, 42, 1)
    for (let j = 0; j < 2; j++) {
      ctx.beginPath()
      ctx.arc(490, j ? 8 : -8, 3, 0, TAU)
      ctx.fillStyle = '#121519'
      ctx.fill()
    }
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const platter = new T.MeshStandardMaterial({ map, metalness: 0.53, roughness: 0.37 })
  for (const [radius, height, y, material] of [
    [4.13, 1.77, -1.7, dark],
    [4.62, 0.31, -0.92, steel],
    [4.61, 0.045, -0.744, aqua],
    [4.49, 0.54, -0.48, dark],
    [4.53, 0.042, -0.246, silver],
    [4.46, 0.17, -0.135, steel],
    [4.1, 0.032, -0.032, lime],
    [4.03, 0.024, -0.014, dark],
  ] as const) {
    const disc = new T.Mesh(new T.CylinderGeometry(radius, radius, height, 96, 1, true), material)
    disc.position.y = y
    base.add(disc)
  }
  const top = new T.Mesh(new T.CircleGeometry(4.46, 96), platter)
  top.rotation.x = -Math.PI * 0.5
  top.position.y = -0.01
  top.receiveShadow = true
  base.add(top)
  for (const [radius, w, m] of [
    [4.07, 0.028, lime],
    [4.15, 0.033, dark],
    [4.37, 0.016, silver],
    [3.82, 0.016, dark],
  ] as const) {
    const line = new T.Mesh(new T.RingGeometry(radius, radius + w, 96), m)
    line.rotation.x = -Math.PI * 0.5
    base.add(line)
  }
  const covers = new T.InstancedMesh(new T.BoxGeometry(0.535, 0.41, 0.097), steel, 48)
  const bars = new T.InstancedMesh(new T.BoxGeometry(0.21, 0.036, 0.023), aqua, 48)
  const matrix = new T.Matrix4()
  for (let i = 0; i < 48; i++) {
    const a = (TAU * i) / 48
    matrix.makeRotationY(a)
    covers.setMatrixAt(i, matrix.setPosition(4.49 * Math.sin(a), -0.496, 4.49 * Math.cos(a)))
    bars.setMatrixAt(i, matrix.setPosition(4.55 * Math.sin(a), -0.47, 4.55 * Math.cos(a)))
  }
  base.add(covers, bars)
  return base
}
function diagram() {
  const group = new T.Group()
  const positions = [
    [-3, 1.6, 0.6],
    [-1.42, 2.4, -1.58],
    [0.25, 1.35, 1.89],
    [1.84, 2.52, -1.6],
    [3.22, 1.44, 0.8],
  ].map((p) => new V(...p))
  const shell = new T.MeshStandardMaterial({ color: 0x364a5c, metalness: 0.47, roughness: 0.32 })
  const chips = positions.map((p, i) => {
    const module = new T.Group()
    module.position.copy(p)
    const led = new T.MeshBasicMaterial({ color: 0x88e9fc })
    for (let n = 0; n < 3; n++) {
      const layer =
        i === 2 ? new T.CylinderGeometry(0.68, 0.68, 0.24, 36) : new T.BoxGeometry(1.18, 0.24, 1.13)
      const m = new T.Mesh(layer, shell)
      const l = new T.Mesh(layer, led)
      m.position.y = 0.36 * n
      l.scale.set(0.94, 0.16, 0.94)
      l.position.y = 0.36 * n - 0.17
      module.add(m, l)
    }
    const link = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, p.y, 8), led)
    link.position.set(p.x, p.y * 0.5, p.z)
    group.add(link, module)
    return { module, led }
  })
  const paths = [
    [0, 1],
    [1, 2],
    [1, 3],
    [2, 3],
    [3, 4],
  ].map(([a, b]) => {
    const curve = new T.LineCurve3(positions[a], positions[b])
    const m = new T.Mesh(new T.TubeGeometry(curve, 1, 0.028, 5), new T.MeshBasicMaterial({ color: 0x8febee }))
    const l = new T.Mesh(new T.SphereGeometry(0.086, 12, 8), new T.MeshBasicMaterial({ color: 0xe1ff86 }))
    group.add(m, l)
    return { curve, l }
  })
  const tmp = new V()
  return {
    group,
    update(t: number, n: number, camera: T.Camera) {
      paths.forEach(({ curve, l }, i) => curve.getPoint((t * 0.5 + i * 0.38) % 1, l.position))
      chips.forEach(({ module, led }, i) => {
        led.color.setHex(n === i ? 0xc6ff43 : 0x71d2e8)
        module.position.y = positions[i].y + (i === n ? 0.28 : 0) + 0.06 * Math.sin(t + i)
        const pin = document.getElementById('pin' + i)
        if (pin) {
          tmp.copy(module.position)
          tmp.y += 1.15
          tmp.project(camera)
          pin.style.left = 50 + 50 * tmp.x + '%'
          pin.style.top = 50 - 50 * tmp.y + '%'
        }
      })
    },
  }
}
export type Stage = ReturnType<typeof stage>
export function stage(
  host: HTMLElement,
  get: () => Frame,
  pick: (i: number) => void,
  tap: (i: number) => void,
  failed: () => void,
) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  if (!context) throw new Error('WebGL unavailable')
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.setClearColor(0, 0)
  host.append(canvas)
  const world = new T.Scene()
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 220)
  const targets = ports(canvas, camera, get)
  const cue = spatialCue()
  world.add(targets.hover, targets.chosen, cue.target)
  const earth = hologram()
  const arch = diagram()
  const rig = foundation()
  const sun = new T.DirectionalLight(0xfff3dd, 2.15)
  sun.position.set(6, 11, 8)
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.bias = -0.0003
  sun.shadow.normalBias = 0.021
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.1, far: 36 })
  const rim = new T.DirectionalLight(0x71dcff, 2.3)
  rim.position.set(-5, 5, -4)
  const ambient = new T.HemisphereLight(0xc2e8ff, 0x657b89, 1.2)
  world.add(earth.group, arch.group, rig, sun, rim, ambient)
  const ac = new AbortController()
  const opts = { signal: ac.signal }
  let rendererEnv: T.WebGLRenderTarget | undefined
  const ext = context.getExtension('WEBGL_debug_renderer_info')
  const cpu =
    !!ext && /swiftshader|llvmpipe|software/i.test(context.getParameter(ext.UNMASKED_RENDERER_WEBGL))
  function environment() {
    if (rendererEnv || cpu) return
    const gen = new T.PMREMGenerator(renderer)
    const lightbox = new RoomEnvironment()
    rendererEnv = gen.fromScene(lightbox, 0.035, 0.1, 100, { size: 96 })
    world.environment = rendererEnv.texture
    world.environmentIntensity = 0.69
    lightbox.dispose()
    gen.dispose()
  }
  let layout: ReturnType<typeof floorPlan> | undefined,
    onFloor = false
  let active: ReturnType<typeof makeModule> | undefined
  let choice: Mode | undefined,
    dirty = true,
    last = 0,
    raf = 0,
    t = 0,
    yaw = 0,
    pitch = 0.32,
    zoom = 1,
    angle = 0,
    alt = 0.32,
    range = 1
  let lastVersion: Frame | undefined,
    w = 0,
    h = 0,
    deadline = 0,
    opened = 0,
    drag = 0,
    gesture = 0
  const fingers = new Map<number, [number, number]>()
  let guided: ReturnType<typeof guidedShot> | undefined
  let dolly = 1,
    manual = false,
    aimX = 0,
    aimY = 1.55,
    gestureKey: string | undefined
  function reset() {
    const { panel, plan, guide } = get()
    guided = guide && panel === guide.station && !plan ? guidedShot(guide, camera) : undefined
    manual = false
    // Take the short path home even after several full turns.
    angle = Math.atan2(Math.sin(angle), Math.cos(angle))
    yaw = guided?.yaw ?? (panel ? 0.23 : 0)
    pitch = guided?.pitch ?? (plan ? 0.81 : panel === 'flow' ? 0.55 : 0.32)
    zoom = 1
    dirty = true
  }
  function takeControl() {
    if (manual || !get().guide) return
    manual = true
    yaw = angle
    pitch = alt
    // Continue at the exact distance seen at the start of the drag.
    range /= dolly
    zoom = range
  }
  function control(k: CameraAction) {
    if (k !== 'reset') takeControl()
    if (k === 'reset') reset()
    else if (k === 'left' || k === 'right') yaw += k === 'left' ? 0.36 : -0.36
    else zoom = T.MathUtils.clamp(zoom * (k === 'in' ? 1.16 : 0.86), 0.72, get().panel ? 1.9 : 1.28)
    dirty = true
  }
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      control(e.deltaY > 0 ? 'out' : 'in')
    },
    { ...opts, passive: false },
  )
  const spread = () => {
    const [a, b] = Array.from(fingers.values())
    return Math.hypot(a[0] - b[0], a[1] - b[1])
  }
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      canvas.setPointerCapture(e.pointerId)
      fingers.set(e.pointerId, [e.clientX, e.clientY])
      gestureKey = get().guide?.key
      drag = 0
      if (fingers.size > 1) {
        gesture = spread()
        drag = 100
      }
    },
    opts,
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      const prev = fingers.get(e.pointerId)
      if (!prev) {
        // The guided panel already has a reticle. Keep a pointer cursor
        // there without drawing a second hover box over the message.
        const overCue = get().guide && cue.hit(canvas, camera, e)
        if (targets.focus(overCue ? -2 : targets.hit(e))) dirty = true
        return
      }
      if (targets.focus(-1)) dirty = true
      const dx = e.clientX - prev[0],
        dy = e.clientY - prev[1]
      fingers.set(e.pointerId, [e.clientX, e.clientY])
      drag += Math.hypot(dx, dy)
      if (drag > 6) takeControl()
      if (fingers.size > 1) {
        const len = spread()
        if (gesture > 0) zoom = T.MathUtils.clamp((zoom * len) / gesture, 0.72, get().panel ? 1.9 : 1.28)
        gesture = len
      } else {
        yaw -= dx * 0.009
        pitch = T.MathUtils.clamp(pitch + dy * 0.007, 0.11, 1.25)
      }
      dirty = true
    },
    opts,
  )
  canvas.addEventListener(
    'pointerleave',
    () => {
      if (targets.focus(-1)) dirty = true
    },
    opts,
  )
  canvas.addEventListener('pointercancel', (e) => fingers.delete(e.pointerId), opts)
  canvas.addEventListener(
    'pointerup',
    (e) => {
      fingers.delete(e.pointerId)
      if (drag > 6 || get().guide?.key !== gestureKey) return
      if (!get().panel) {
        const rect = canvas.getBoundingClientRect()
        const ndc = new T.Vector2(((e.clientX - rect.x) / w) * 2 - 1, 1 - ((e.clientY - rect.y) / h) * 2)
        if (!onFloor) {
          if (ndc.length() < 0.53) tap(-1)
        } else {
          const key = layout?.hit(ndc, camera)
          if (key) tap(stations.indexOf(key))
        }
        return
      }
      if (get().panel !== 'dev') {
        const guide = get().guide
        if (guide && active && guide.station === get().panel && cue.hit(canvas, camera, e)) {
          tap(guide.index)
          return
        }
        const selected = targets.hit(e)
        if (active && selected >= 0) tap(selected)
        return
      }
      const rect = canvas.getBoundingClientRect()
      const caster = new T.Raycaster()
      caster.setFromCamera(
        new T.Vector2(((e.clientX - rect.x) / w) * 2 - 1, 1 - ((e.clientY - rect.y) / h) * 2),
        camera,
      )
      const hit = caster.intersectObject(arch.group)[0]
      if (hit) {
        const n = arch.group.children.indexOf(hit.object.parent!)
        if (n > 0 && n < 10) pick((n - 1) / 2)
      }
    },
    opts,
  )
  const resize = new ResizeObserver(() => (dirty = true))
  resize.observe(host)
  let alive = true
  function change(dest: Mode) {
    onFloor = get().plan
    if (onFloor && !layout) {
      environment()
      import('./layout3d')
        .then(({ floorPlan }) => {
          if (!alive || !onFloor || layout) return
          layout = floorPlan()
          world.add(layout.group)
          dirty = true
        })
        .catch((e) => {
          if (!alive) return
          console.warn(e)
          failed()
        })
    }
    if (layout) layout.group.visible = onFloor
    const extent = onFloor ? 13 : 6
    Object.assign(sun.shadow.camera, { left: -extent, right: extent, top: extent, bottom: -extent })
    sun.shadow.camera.updateProjectionMatrix()
    choice = dest
    targets.focus(-1)
    reset()
    opened = t
    if (active) {
      world.remove(active.group)
      dispose(active.group)
      active = undefined
    }
    earth.group.visible = !dest
    arch.group.visible = dest === 'dev'
    rig.visible = !!dest
    if (dest) {
      environment()
      if (dest !== 'dev')
        import('./modules')
          .then(({ makeModule }) => {
            if (!alive || choice !== dest || active) return
            active = makeModule(dest)
            active.group.traverse((o) => {
              if (o instanceof T.Mesh && !o.material.transparent && !o.material.map) o.castShadow = true
            })
            world.add(active.group)
            opened = t
            dirty = true
          })
          .catch((e) => {
            if (!alive) return
            console.warn(e)
            failed()
          })
    }
  }
  function frame(now: number) {
    if (!alive) return
    raf = requestAnimationFrame(frame)
    if (document.hidden) return
    const state = get()
    if (choice !== state.panel || onFloor !== state.plan) change(state.panel)
    // When an action advances the simulation the marker leaves first.
    // Hold that shot while the physical change finishes (e.g. a cable seating).
    else if (
      lastVersion?.guide?.key !== state.guide?.key &&
      (state.guide || state.game === lastVersion?.game)
    )
      reset()
    if (lastVersion !== state) {
      dirty = true
      lastVersion = state
    }
    if (!dirty && (state.still || now < deadline)) return
    if (dirty || w !== host.clientWidth || h !== host.clientHeight) {
      canvas.dataset.profile = profiles[state.quality]
      w = host.clientWidth
      h = host.clientHeight
      const ratio =
        onFloor && cpu
          ? w > 620
            ? 0.79
            : 1.2
          : state.quality === 0
            ? 0.85
            : state.quality === 2
              ? Math.min(2, devicePixelRatio * 1.6)
              : cpu && choice
                ? w < 600
                  ? 1.38
                  : 0.97
                : Math.min(devicePixelRatio * 1.35, 1.65)
      const dpr = Math.min(ratio, Math.sqrt((state.quality === 2 ? 3500000 : 1800000) / (w * h)))
      if (
        w > 0 &&
        h > 0 &&
        (Math.abs(renderer.domElement.width - w * dpr) > 1 ||
          Math.abs(renderer.domElement.height - h * dpr) > 1)
      ) {
        renderer.setPixelRatio(dpr)
        renderer.setSize(w, h, false)
        camera.aspect = w / h
        if (guided && state.guide) guided = guidedShot(state.guide, camera)
        camera.updateProjectionMatrix()
      }
    }
    if (!w || !h) return
    const dt = last ? Math.min(0.18, (now - last) / 1000) : 0.016
    last = now
    if (!state.still) t += dt
    const p = state.still ? 1 : 1 - Math.exp(-dt * 9)
    angle += (yaw - angle) * p
    alt += (pitch - alt) * p
    range += (zoom - range) * p
    const focus = !!choice || onFloor
    dolly = state.still || manual ? 1 : 1 + Math.exp(-(t - opened) * 4) * (guided ? 0.15 : 0.26)
    const dist = onFloor
      ? (Math.max(33, 43 / camera.aspect) * dolly) / range
      : focus
        ? ((guided?.distance ?? Math.max(14.5, 18.3 / camera.aspect)) * dolly) / range
        : 7.45
    const a = focus ? angle : 0,
      el = focus ? alt : 0.235
    camera.position
      .set(Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el))
      .multiplyScalar(dist)
    if (!guided) {
      aimX = 0
      aimY = onFloor ? 1.04 : focus ? 1.55 : 0
    } else if (!manual) {
      aimX += (guided.aimX - aimX) * p
      aimY += (guided.aimY - aimY) * p
    }
    camera.position.x += aimX
    camera.position.y += aimY
    camera.lookAt(aimX, aimY, 0)
    camera.updateMatrixWorld()
    if (state.guide && ((onFloor && !layout) || (!onFloor && !active))) {
      const button = document.getElementById('op-beacon')
      if (button) button.style.visibility = 'hidden'
    }
    if (onFloor) {
      layout?.update(state, t, camera, w, h)
      earth.group.position.y = 2.3
      earth.group.rotation.set(0, 0, 0)
      earth.group.scale.setScalar(1.35)
      earth.update(t, state.game, renderer.domElement.height * 0.085)
    } else if (!focus) {
      earth.group.position.y = 0
      earth.group.rotation.set(alt - 0.32, -angle, 0)
      earth.group.scale.setScalar(range)
      earth.update(t, state.game, renderer.domElement.height * 0.47)
    } else if (choice === 'dev') arch.update(t, state.node, camera)
    else if (active) {
      active.group.position.y = state.still ? 0 : -0.7 * Math.exp(-(t - opened) * 7)
      active.update(state.game, state.pl, t)
    }
    const shadows = focus && state.quality > 0 && (!cpu || state.quality === 2)
    renderer.shadowMap.enabled = shadows
    sun.castShadow = shadows
    renderer.shadowMap.type = T.PCFShadowMap
    targets.update()
    cue.update(state, t, camera, w, h, active?.group.position.y ?? 0, !!active)
    renderer.render(world, camera)
    dirty = false
    deadline = now + (cpu && focus ? 90 : state.quality === 0 ? 32 : 15)
  }
  raf = requestAnimationFrame(frame)
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      cancelAnimationFrame(raf)
      failed()
    },
    opts,
  )
  return {
    control,
    dispose() {
      alive = false
      ac.abort()
      resize.disconnect()
      cancelAnimationFrame(raf)
      dispose(world)
      rendererEnv?.dispose()
      sun.shadow.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
