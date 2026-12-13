import { useEffect, useRef, useState } from 'react'
import { Focus, RotateCcw } from 'lucide-react'
import * as T from 'three'
import { studioRig, brushedReflection } from './studio'
import { makeCenter, bays, arrival } from './center'
import { createVehicle } from './vehicle'
import { photoPath, local, zones, type View } from './shared'
import { lots, parts, type Game, type Part } from './engine'
type Zone = Part | 'wheels'
type Props = {
  map: boolean
  selected: number
  select: (i: number) => void
  titles: string[]
  fallback: (v: boolean) => void
  en: boolean
  quality: string
  motion: boolean
  game: Game
  garage: boolean
  view: View
  part: Part
  engineDetail: () => void
  pick: (zone: Zone) => void
}
type V3 = [number, number, number]
const anchors: Record<Part, V3> = {
  front: [-2.45, 0.76, 0.3],
  rear: [2.46, 0.94, 0.13],
  left: [-0.17, 0.9, 1],
  right: [-0.17, 0.9, -1],
  roof: [0.54, 1.8, 0],
  interior: [-0.38, 1.29, 0.78],
  engine: [-1.6, 1.17, 0.03],
}
const inspection: Record<Part, [number, number, V3, number]> = {
  front: [-1.94, 0.18, [-1.85, 0.88, 0], 0.73],
  rear: [1.19, 0.25, [1.76, 0.87, 0], 0.76],
  left: [-0.12, 0.15, [0, 0.9, 0], 1],
  right: [2.98, 0.16, [0, 0.9, 0], 1],
  roof: [0, 1.44, [0, 1.2, 0], 0.88],
  interior: [0.27, 0.14, [-0.42, 1.12, 0.51], 0.49],
  engine: [-1.11, 0.7, [-1.55, 1.06, 0], 0.63],
}
const { sin, cos, PI } = Math
function platform(s: T.Scene, low: boolean, redraw: () => void) {
  const disk = document.createElement('canvas'),
    size = low ? 512 : 1024
  disk.width = disk.height = size
  const c = disk.getContext('2d')!,
    r = size / 2
  c.translate(r, r)
  const grad = c.createLinearGradient(-r, 0, r, r)
  grad.addColorStop(0, '#1c2026')
  grad.addColorStop(0.35, '#2b2d32')
  grad.addColorStop(1, '#22252a')
  c.fillStyle = grad
  c.fillRect(-r, -r, size, size)
  for (let i = 0; i < 1300; i++) {
    c.strokeStyle = i % 2 ? '#ffffff0d' : '#00000012'
    c.lineWidth = 0.55
    c.beginPath()
    c.arc(0, 0, (r * i) / 1300, i * 0.3, i * 0.3 + 4)
    c.stroke()
  }
  for (let i = 0; i < 120; i++) {
    c.rotate(PI / 60)
    c.fillStyle = i % 10 ? '#979ea5' : '#e52d27'
    c.fillRect(0, r * 0.946, i % 10 ? 1 : 3, r * (i % 10 ? 0.01 : 0.018))
    if (i % 10 === 0) {
      c.fillStyle = '#111418'
      c.fillRect(-0.9, 0, 1.8, r * 0.935)
    }
  }
  const surface = new T.CanvasTexture(disk)
  surface.colorSpace = T.SRGBColorSpace
  const gray = new T.MeshStandardMaterial({ color: 0x15171d, roughness: 0.36, metalness: 0.64 })
  const silver = new T.MeshStandardMaterial({ color: 0x67696d, roughness: 0.36, metalness: 0.75 })
  const led = new T.MeshBasicMaterial({ color: 0xf52822 })
  const make = (geo: T.BufferGeometry, mat: T.Material, y: number) => {
    const mesh = new T.Mesh(geo, mat)
    mesh.position.y = y
    s.add(mesh)
    return mesh
  }
  make(new T.CylinderGeometry(3.54, 3.55, 0.18, 96), gray, -0.1)
  make(new T.CylinderGeometry(3.535, 3.555, 0.035, 96), silver, -0.026)
  const face = make(
    new T.CircleGeometry(3.52, 96),
    new T.MeshStandardMaterial({ color: 0x818389, roughness: 0.41, metalness: 0.54, map: surface }),
    0,
  )
  face.rotation.x = -PI / 2
  for (const radius of [3.26, 3.3, 3.45, 3.515])
    make(new T.TorusGeometry(radius, 0.006, 5, 96), silver, 0).rotation.x = PI / 2
  const strips = new T.InstancedMesh(new T.BoxGeometry(0.27, 0.032, 0.016), led, 32)
  const m = new T.Matrix4()
  for (let i = 0; i < 32; i++) {
    const a = (PI * i) / 16
    m.makeRotationY(a)
    m.setPosition(3.55 * sin(a), -0.075, 3.55 * cos(a))
    strips.setMatrixAt(i, m)
  }
  s.add(strips)
  const plane = make(new T.CircleGeometry(3.55, 96), gray, -0.194)
  plane.rotation.x = -PI / 2
  const ao = document.createElement('canvas')
  ao.width = ao.height = 256
  const ctx = ao.getContext('2d')!,
    v = ctx.createRadialGradient(128, 128, 20, 128, 128, 128)
  v.addColorStop(0, '#000')
  v.addColorStop(0.5, '#000d')
  v.addColorStop(0.84, '#0005')
  v.addColorStop(1, '#0000')
  ctx.fillStyle = v
  ctx.fillRect(0, 0, 256, 256)
  const shade = new T.MeshBasicMaterial({
    transparent: true,
    map: new T.CanvasTexture(ao),
    depthWrite: false,
  })
  function shadow(x: number, z: number, w: number, h: number, y = 0.008) {
    const mesh = make(new T.PlaneGeometry(w, h), shade, y)
    mesh.rotation.x = -PI / 2
    mesh.position.set(x, y, z)
    return mesh
  }
  shadow(0, 0, 9, 9, -0.185)
  const aoMap = new T.TextureLoader().load('/star/g05/contact.webp', redraw)
  const contact = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { ao: { value: aoMap }, strength: { value: 1 } },
    vertexShader: `varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D ao;uniform float strength;varying vec2 v;
      void main(){
       vec2 edge = 1.-smoothstep(vec2(.397,.38),vec2(.5),abs(v-.5));
       float occlusion=1.-texture2D(ao,v).r;
       gl_FragColor=vec4(0.,0.,0.,edge.x*edge.y*strength*min(1.,occlusion*1.12));
      }`,
  })
  contact.addEventListener('dispose', () => aoMap.dispose())
  make(new T.PlaneGeometry(7.2, 3.6), contact, 0.003).rotation.x = -PI / 2
  const tires = [-1.581, 1.415].flatMap((x) => [-0.846, 0.846].map((z) => shadow(x, z, 0.58, 0.48)))
  return (e: number) => {
    contact.uniforms.strength.value = 1 - e * 0.42
    for (const t of tires) {
      t.position.z = Math.sign(t.position.z) * (0.846 + e * 0.82)
      t.position.x = t.position.x < 0 ? -1.581 - e * 0.12 : 1.415 + e * 0.12
    }
  }
}
export default function Garage(props: Props) {
  const dom = useRef<HTMLDivElement>(null),
    last = useRef(props),
    recenter = useRef(() => {})
  const [fallback, switchToImage] = useState(false)
  const [shot, setShot] = useState(0)
  const moveShot = useRef((_i: number) => {})
  last.current = props
  const { game, part, en, garage, quality } = props,
    t = local(en),
    inspecting = !garage && game.mission === 3
  useEffect(() => {
    const el = dom.current!,
      canvas = el.querySelector('canvas')!,
      pins = [...el.querySelectorAll<HTMLButtonElement>('.sc-pin')]
    const markers = [...el.querySelectorAll<HTMLButtonElement>('.sc-bay')]
    const low = quality === 'performance',
      mobile = innerWidth < 760
    if (
      !canvas.getContext('webgl2', { alpha: false, antialias: !low, powerPreference: 'high-performance' })
    ) {
      props.fallback(true)
      switchToImage(true)
      return
    }
    delete canvas.dataset.ready
    props.fallback(false)
    switchToImage(false)
    const renderer = new T.WebGLRenderer({ canvas, antialias: !low, alpha: false })
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(mobile ? 47 : 30, 1, 0.04, 140)
    scene.background = new T.Color('#141619')
    let carReady = false,
      lightReady = false
    const car = createVehicle(
      () => {
        carReady = true
        dirty = true
      },
      () => {
        if (!alive) return
        lost = true
        props.fallback(true)
        switchToImage(true)
      },
    )
    scene.add(car.root)
    const floor = platform(scene, low, () => {
      dirty = true
    })
    let center: ReturnType<typeof makeCenter> | undefined,
      doors: ReturnType<typeof arrival> | undefined,
      reveal = 0
    const hemi = new T.HemisphereLight(0xcddfff, 0x93929a, 0.32)
    scene.add(hemi)
    for (const [x, y, z, color, intensity] of [
      [-5, 6, 3, 0xfffcf8, 0.91],
      [3, 4, -3, 0xdbeeff, 1.14],
      [1, 1, 6, 0xc3d6ff, 0.22],
    ]) {
      const light = new T.DirectionalLight(color, intensity)
      light.position.set(x, y, z)
      scene.add(light)
    }
    let lost = false
    const onLost = (ev: Event) => {
      ev.preventDefault()
      lost = true
      props.fallback(true)
      switchToImage(true)
    }
    const onRestored = () => {
      lost = false
      props.fallback(false)
      switchToImage(false)
      dirty = true
    }
    canvas.addEventListener('webglcontextlost', onLost)
    canvas.addEventListener('webglcontextrestored', onRestored)
    let alive = true,
      dirty = true,
      still = 0,
      frame = 0,
      lastDraw = 0,
      w = 0,
      h = 0,
      ox = 0,
      oy = 0,
      stageW = 0,
      stageH = 0
    let pixel = Math.min(
      Math.max(quality === 'ultra' ? 1.66 : 1.2, devicePixelRatio),
      low ? 0.85 : quality === 'ultra' ? 2 : mobile ? 1.86 : 1.45,
    )
    const releaseStudio = studioRig(
      scene,
      () => {
        lightReady = true
        dirty = true
      },
      () => {
        dirty = true
      },
    )
    const mirror = quality === 'ultra' || (!low && !mobile) ? brushedReflection(scene, renderer) : null
    let preset = Math.max(0, shot)
    moveShot.current = (i) => {
      preset = i
      setShot(i)
      key = ''
      dirty = true
    }
    let yaw = -0.83,
      pitch = 0.236,
      d = 1,
      Ty = yaw,
      Tp = pitch,
      Td = 1,
      focus = new T.Vector3(0, 0.82, 0),
      target = focus.clone(),
      e = 0,
      b = 0,
      o = 0,
      manual = false,
      key = '',
      first = true
    function layout() {
      const a = el.getBoundingClientRect(),
        root = el.closest('.cd')!.getBoundingClientRect()
      w = Math.round(root.width)
      h = Math.round(root.height)
      stageW = a.width
      stageH = a.height
      ox = a.left - root.left
      oy = a.top - root.top
      canvas.style.cssText =
        'position:absolute;width:' +
        w +
        'px;height:' +
        h +
        'px;left:' +
        -ox +
        'px;top:' +
        -oy +
        'px;pointer-events:none'
      renderer.setPixelRatio(pixel)
      renderer.setSize(w, h, false)
      const middle = ox + stageW / 2,
        cy = oy + stageH / 2
      // Maintain a 53 mm-equivalent lens on the usable stage, independently of the HUD.
      camera.fov =
        innerWidth < 760 ? 49 : T.MathUtils.clamp((2 * Math.atan((0.308 * h) / stageW) * 180) / PI, 16, 34)
      camera.setViewOffset(w, h, w / 2 - middle, h / 2 - cy, w, h)
      dirty = true
    }
    const obs = new ResizeObserver(layout)
    obs.observe(el)
    layout()
    const pointers = new Map<number, T.Vector2>()
    let travel = 0
    const pinch = () => {
      const a = [...pointers.values()]
      return a[0].distanceTo(a[1])
    }
    const stop = () => {
      if (!manual) {
        Ty = yaw
        Tp = pitch
        Td = d
        target.copy(focus)
      }
      if (last.current.garage) setShot(-1)
      manual = true
      dirty = true
    }
    const zoom = (f: number) => {
      if (last.current.map) return
      Td = T.MathUtils.clamp(Td * f, 0.34, 1.45)
    }
    function pointer(e: PointerEvent) {
      if (e.target !== el && e.type === 'pointerdown') return
      if (e.type === 'pointerdown') {
        travel = pointers.size ? 30 : 0
        pointers.set(e.pointerId, new T.Vector2(e.clientX, e.clientY))
        el.setPointerCapture(e.pointerId)
        stop()
        return
      }
      const pt = pointers.get(e.pointerId)
      if (!pt) return
      if (e.type === 'pointermove') {
        const dx = e.clientX - pt.x,
          dy = e.clientY - pt.y,
          p = pointers.size === 2 ? pinch() : 0
        pt.set(e.clientX, e.clientY)
        travel += Math.abs(dx) + Math.abs(dy)
        if (p) zoom(p / Math.max(1, pinch()))
        else {
          Ty -= dx * 0.009
          if (!last.current.map) Tp = T.MathUtils.clamp(Tp + dy * 0.007, 0.035, 1.48)
        }
        dirty = true
      } else {
        pointers.delete(e.pointerId)
        if (travel < 7 && !last.current.map && e.type === 'pointerup') {
          const rc = new T.Raycaster(),
            a = canvas.getBoundingClientRect()
          rc.setFromCamera(
            new T.Vector2(((e.clientX - a.left) / w) * 2 - 1, 1 - ((e.clientY - a.top) / h) * 2),
            camera,
          )
          const hit = rc.intersectObject(car.root, true)[0]
          const zone = hit?.object.userData.shell
            ? hit.point.x < -1.65
              ? 'front'
              : hit.point.x > 1.68
                ? 'rear'
                : hit.point.y > 1.3
                  ? 'roof'
                  : hit.point.z > 0
                    ? 'left'
                    : 'right'
            : hit?.object.userData.zone
          if (zone) last.current.pick(zone)
        }
      }
    }
    const types = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'] as const
    for (const type of types) el.addEventListener(type, pointer)
    function wheel(ev: WheelEvent) {
      ev.preventDefault()
      stop()
      zoom(Math.exp(ev.deltaY * 0.001))
    }
    function keyboard(ev: KeyboardEvent) {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '-', 'Home'].includes(ev.key)) return
      ev.preventDefault()
      stop()
      if (ev.key === 'Home') recenter.current()
      if (ev.key === '+' || ev.key === '-') zoom(ev.key === '+' ? 0.83 : 1.2)
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') Ty += ev.key === 'ArrowLeft' ? 0.28 : -0.28
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')
        Tp = T.MathUtils.clamp(Tp + (ev.key === 'ArrowUp' ? 0.15 : -0.15), 0.035, 1.48)
    }
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('keydown', keyboard)
    recenter.current = () => {
      moveShot.current(0)
    }
    const point = new T.Vector3()
    let prev: Props | undefined
    function draw(now: number) {
      if (!alive) return
      frame = requestAnimationFrame(draw)
      if (!lightReady || !carReady || document.hidden || lost || !stageW || !stageH) return
      const cfg = last.current,
        { game: g, part, view, garage, motion } = cfg
      const inspect = !cfg.map && !garage && g.mission === 3,
        final = !cfg.map && !garage && g.mission === 9,
        price = !cfg.map && !garage && g.mission === 4
      const walk = final && !manual && motion && !document.querySelector('dialog[open]')
      const setup = [
        cfg.map,
        garage,
        g.mission,
        g.lot,
        part,
        garage && view.inside,
        garage && view.explode,
        garage && preset % 2 && view.doors,
        garage && preset % 2 && view.hood,
        stageH < 325,
      ].join('.')
      if (key !== setup) {
        manual = false
        dirty = true
        key = setup
        if (cfg.map && !center) center = makeCenter(scene)
        if (center) center.visible = cfg.map
        if (final && !doors) doors = arrival(scene)
        reveal = final && motion ? 0 : 1
        const axialZoom = mobile
          ? view.doors
            ? 1.12
            : stageH < 325
              ? view.hood
                ? 0.92
                : 0.78
              : 0.672
          : view.doors
            ? 1
            : 0.844
        const [angle, tilt, loc, k] = cfg.map
          ? [0, 1.14, [0, 0.78, 0] as V3, 1]
          : inspect
            ? inspection[part]
            : garage && view.inside
              ? inspection.interior
              : ([
                  garage ? [-0.871, -PI / 2, 0, PI / 2][preset] : -0.871,
                  garage && preset ? 0.085 : 0.113,
                  [0, garage && view.explode ? 1.18 : 0.769, 0] as V3,
                  garage && view.explode ? 1.44 : garage && preset % 2 ? axialZoom : 1,
                ] as const)
        Ty = yaw + Math.atan2(sin(angle - yaw), cos(angle - yaw))
        Tp = garage && view.explode ? 0.38 : tilt
        Td = k
        target.set(...loc)
        if (first && motion) {
          d = k * 1.21
          pitch += 0.15
          yaw -= 0.24
        }
        if (!garage && g.mission === 2 && motion) {
          d = 1.27
          pitch = 0.43
          yaw = Ty - 0.28
        }
        if (final && motion) {
          yaw = -PI / 2
          pitch = 0.094
          d = 0.86
        }
        if (cfg.map) {
          yaw = 0
          pitch = Tp
          d = k
          focus.copy(target)
        }
        first = false
      }
      if (prev !== cfg) {
        dirty = true
        prev = cfg
      }
      if (!dirty && !walk) return
      const dt = Math.max(0.001, Math.min(0.08, (now - lastDraw) / 1000))
      if (lastDraw && now - lastDraw < (low ? 32 : 14)) return
      if (
        quality === 'auto' &&
        lastDraw &&
        still > 1 &&
        still < 10 &&
        dt > 0.057 &&
        pixel > 0.92 &&
        still % 4 === 0
      ) {
        pixel = Math.max(0.9, pixel * 0.85)
        layout()
      }
      lastDraw = now
      still = dirty ? still + 1 : 0
      const k = motion ? 1 - Math.exp(-dt * 8.9) : 1
      const move = (v: number, to: number) => (Math.abs(v - to) < 0.001 ? to : v + (to - v) * k)
      if (walk && reveal > 0.86) Ty += dt * 0.169
      if (final && !manual && reveal < 0.86)
        Ty = -PI / 2 + T.MathUtils.smootherstep(reveal, 0.23, 0.86) * 0.77
      yaw = move(yaw, Ty)
      pitch = move(pitch, Tp)
      d = move(d, Td)
      focus.lerp(target, k)
      const te = +(garage && view.explode),
        tb = +(garage ? view.hood : inspect && part === 'engine'),
        to = +(garage ? view.doors : inspect && part === 'interior')
      e = move(e, te)
      b = move(b, tb)
      o = move(o, to)
      car.update({
        paint: view.paint || lots[g.lot].color,
        technical: garage && view.technical,
        lights: view.lights,
        explode: e,
        doors: o,
        hood: b,
      })
      floor(e)
      if (doors) {
        reveal = manual || !motion ? 1 : Math.min(1, reveal + dt * 0.58)
        doors(reveal)
      }
      const size = cfg.map
        ? Math.max((18.8 * w) / stageW, ((17.4 * h) / stageH) * (w / h))
        : Math.max(((mobile ? 5.12 : 5.54) * w) / stageW, (((price ? 4.9 : 3.47) * h) / stageH) * (w / h))
      const dist = (d * size * h) / w / (2 * Math.tan((camera.fov * PI) / 360))
      camera.position
        .set(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch))
        .multiplyScalar(dist)
        .add(focus)
      camera.position.y = Math.max(0.2, camera.position.y)
      camera.lookAt(focus)
      const natural = !cfg.map && !inspect && !(garage && (view.inside || view.explode))
      // At a three-quarter view the nearer bumper occupies more of the frame.
      camera.view!.offsetX = w / 2 - (ox + stageW / 2) + (natural ? 0.043 * stageW * sin(yaw * 2) : 0)
      camera.view!.offsetY = h / 2 - (oy + stageH / 2) - (garage && natural && stageH < 325 ? 13 : 0)
      camera.updateProjectionMatrix()
      mirror?.update(
        camera,
        focus,
        natural &&
          !(garage && view.technical) &&
          (quality === 'ultra' || !motion || (yaw === Ty && d === Td && pitch === Tp) || dt < 0.034),
      )
      renderer.render(scene, camera)
      if (!canvas.dataset.ready) canvas.dataset.ready = 'true'
      markers.forEach((button, i) => {
        button.style.display = cfg.map ? 'flex' : 'none'
        if (!cfg.map) return
        point.copy(bays[i]).project(camera)
        const x = ((point.x + 1) * w) / 2 - ox,
          y = ((1 - point.y) * h) / 2 - oy
        button.style.left = T.MathUtils.clamp(x, 22, stageW - 22) + 'px'
        button.style.top = T.MathUtils.clamp(y, 22, stageH - 22) + 'px'
      })
      pins.forEach((pin, i) => {
        const part = parts[i],
          active = cfg.part === part
        point.set(...anchors[part]).project(camera)
        const x = ((point.x + 1) * w) / 2 - ox,
          y = ((1 - point.y) * h) / 2 - oy
        const hidden =
          !inspect ||
          (!active &&
            (x < 16 ||
              y < 16 ||
              x > stageW - 16 ||
              y > stageH - 16 ||
              (!g.parts[part] && !lots[g.lot].damage.some((d) => d.part === part))))
        pin.style.display = hidden ? 'none' : 'flex'
        if (!hidden) {
          pin.style.left = T.MathUtils.clamp(x, 22, stageW - 22) + 'px'
          pin.style.top = T.MathUtils.clamp(y, 22, stageH - 22) + 'px'
        }
      })
      dirty =
        yaw !== Ty ||
        pitch !== Tp ||
        d !== Td ||
        e !== te ||
        b !== tb ||
        o !== to ||
        focus.distanceToSquared(target) > 0.000001
    }
    frame = requestAnimationFrame(draw)
    return () => {
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      alive = false
      cancelAnimationFrame(frame)
      obs.disconnect()
      for (const type of types) el.removeEventListener(type, pointer)
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('keydown', keyboard)
      car.dispose()
      const freed = new Set<unknown>()
      for (const mesh of [scene]) {
        mesh.traverse((obj) => {
          if (obj instanceof T.Mesh) {
            if (obj instanceof T.InstancedMesh) obj.dispose()
            if (!freed.has(obj.geometry)) {
              obj.geometry.dispose()
              freed.add(obj.geometry)
            }
            const materials = Array.isArray(obj.material) ? obj.material : [obj.material]
            materials.forEach((m: T.Material) => {
              if (!freed.has(m)) {
                freed.add(m)
                for (const field of Object.values(m)) if (field instanceof T.Texture) field.dispose()
                m.dispose()
              }
            })
          }
        })
      }
      mirror?.dispose()
      releaseStudio()
      renderer.dispose()
      // Quality changes reuse this canvas. Release only when it leaves the document.
      if (!canvas.isConnected) renderer.forceContextLoss()
    }
  }, [quality])
  useEffect(() => {
    if (garage) moveShot.current(0)
  }, [garage])
  const photo =
    (inspecting || garage) && ['engine', 'rear', 'interior'].includes(part)
      ? photoPath(part)
      : '/star/showroom.jpg'
  return (
    <div
      ref={dom}
      className={'sc-stage' + (fallback ? ' sc-fallback' : '')}
      tabIndex={0}
      aria-label={t('Obracaj strzałkami, przybliżaj plusem', 'Arrow keys to orbit, plus to zoom')}
    >
      <canvas aria-hidden="true" />
      {fallback ? (
        <>
          <img src={photo} alt="BMW X5" />
          <small>{t('Widok zastępczy · WebGL niedostępny', 'Still view · WebGL unavailable')}</small>
        </>
      ) : (
        <>
          {garage && !props.view.inside && !props.view.explode && (
            <div className="sc-shots" role="group" aria-label={t('Ujęcie', 'Camera')}>
              {['3/4', t('Przód', 'Front'), t('Bok', 'Side'), t('Tył', 'Rear')].map((s, i) => (
                <button type="button" key={i} aria-pressed={shot === i} onClick={() => moveShot.current(i)}>
                  {s}
                </button>
              ))}
            </div>
          )}
          {((inspecting && part === 'engine') ||
            (garage && props.view.hood && !props.view.explode && !props.view.inside)) && (
            <button className="sc-motor" onClick={props.engineDetail}>
              <img src={photoPath('engine')} alt="" />
              {t('Silnik · archiwum', 'Engine · archive')}
            </button>
          )}
          <button
            className="sc-reset"
            onClick={() => recenter.current()}
            aria-label={t('Przywróć kamerę', 'Reset camera')}
          >
            {garage ? <RotateCcw /> : <Focus />}
          </button>
        </>
      )}
      {props.titles.map((label, i) => (
        <button
          key={i}
          aria-label={label}
          title={label}
          style={{ display: 'none' }}
          aria-pressed={i === props.selected}
          className="sc-bay"
          onClick={() => props.select(i)}
        >
          <span>{String(i + 1).padStart(2, '0')}</span>
        </button>
      ))}
      {parts.map((p, i) => (
        <button
          key={p}
          style={{ display: 'none' }}
          aria-label={zones(en)[p]}
          aria-pressed={p === part}
          className="sc-pin"
          onClick={() => (p === part ? recenter.current() : props.pick(p))}
        >
          <span>{game.parts[p] ? '✓' : i + 1}</span>
        </button>
      ))}
    </div>
  )
}
