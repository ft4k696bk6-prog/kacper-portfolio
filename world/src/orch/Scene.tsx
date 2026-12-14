import { governor } from '../quality'
import { useEffect, useRef, useState } from 'react'
import * as T from 'three'
import { makeRotor } from './rotor'
import { makeChamber } from './chamber'
import { point, phi, gateModel, machine, proxy, accent } from './machines'
import { roles, accents, brands, names, titles, type Role, type Brand } from './engine'
import { attachBrand, makePort, palette } from './ports'
export type Parcel = { id: string; source?: string; agent: string; status: string; brand?: string }
export type Display = {
  approved: number
  dispatch: boolean
  team: { role: Role; active: boolean; ok: boolean }[]
  focus: string
  flow: Parcel[]
  load: number
  alarm: boolean
  dev: boolean
  gate: boolean
  wide: boolean
  sync: boolean
  reset: number
  quality: string
  motion: boolean
  en: boolean
  hit: (id: string) => void
}
const { sin, cos, min, max } = Math
const clamp = T.MathUtils.clamp
function lighting(s: T.Scene) {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 512
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#192127'
  ctx.fillRect(0, 0, 1024, 512)
  function rect(color: string, x: number, y: number, w: number, h: number) {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  rect('#8091a6', 0, 0, 1024, 108)
  rect('#fcffff', 0, 88, 228, 84)
  rect('#c8dfff', 540, 130, 224, 50)
  rect('#ffa36f', 122, 206, 18, 94)
  rect('#fffeee', 360, 144, 34, 178)
  rect('#f4faff', 600, 276, 356, 10)
  rect('#465566', 0, 412, 1024, 100)
  for (let i = 0; i < 18; i++) rect(i % 3 ? '#8a949c' : '#efeade', i * 57, 178, 4, 126)
  const tx = new T.CanvasTexture(c)
  tx.mapping = T.EquirectangularReflectionMapping
  tx.colorSpace = T.SRGBColorSpace
  s.environment = tx
  s.environmentIntensity = 0.85
  s.add(new T.HemisphereLight(0xc3deff, 0xd1a686, 0.82))
  function light(color: number, v: number, x: number, y: number, z: number) {
    const l = new T.DirectionalLight(color, v)
    l.position.set(x, y, z)
    s.add(l)
  }
  light(0xfff1de, 2.18, -3, 6, 6)
  light(0xff9f58, 1.35, 6, -1, -1)
  light(0x94d8ff, 2.6, -4, 4, -3)
  return tx
}
function boot(canvas: HTMLCanvasElement, r: React.MutableRefObject<Display>, fallback: () => void) {
  const s = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.1, 95)
  const budget = governor(canvas, r.current.quality)
  const { low } = budget
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.02
  s.background = new T.Color(0x0d1116)
  s.fog = new T.FogExp2(0x151f2c, 0.024)
  const env = lighting(s),
    rotor = makeRotor(low),
    room = makeChamber(low)
  const lamp = new T.PointLight(0xff8a30, 24, 7, 2)
  lamp.position.set(0.1, -0.38, 1.6)
  const gate = gateModel()
  gate.position.set(1.13, -0.83, 3.55)
  s.add(room.root, rotor.root, lamp, gate)
  const targets: { id: string; p: T.Vector3; visible: boolean; radius: number }[] = []
  function target(id: string, p: T.Vector3, radius = 25) {
    const o = { id, p, visible: true, radius }
    targets.push(o)
    return o
  }
  const agents = roles.map((id, i) => {
    const model = machine(i),
      a = [2.92, 0.17, 4.59, 1.68, 2.19, 3.84, 0.91, 5.51][i]
    const end = point(4.17 * cos(a), 3.12 * sin(a) * 0.87, 0.6 + 0.48 * cos(2 * a))
    if (i === 2) end.set(-0.94, -2.16, 2.15)
    const path = new T.CatmullRomCurve3([
      point(0, 0, 1.95),
      end
        .clone()
        .multiplyScalar(0.59)
        .add(point(0, 0, 2.2)),
      end,
    ])
    const tube = new T.Mesh(
      new T.TubeGeometry(path, 34, 0.016, 5, false),
      new T.MeshBasicMaterial({ color: accents[i], transparent: true, opacity: 0.6, depthWrite: false }),
    )
    s.add(model.group, tube)
    return { id, end, model, path, tube, amount: 0, tag: target(id, model.group.position, 35) }
  })
  // One draw for the packets in transit along all live agent links.
  const perLink = low ? 2 : 5
  const pulses = new T.InstancedMesh(new T.SphereGeometry(.052, 8, 6),
    new T.MeshBasicMaterial({toneMapped:false}), agents.length * perLink)
  pulses.boundingSphere = new T.Sphere(new T.Vector3(), 6)
  pulses.instanceMatrix.setUsage(T.DynamicDrawUsage)
  s.add(pulses)
  const mark = new T.Matrix4(), position = new T.Vector3(), signal = new T.Color()
  const units = brands.map((b, i) => {
    const unit = proxy(i)
    unit.position.set((i - 1.5) * 2.12, -2.11, 4.1 - 0.25 * Math.abs(i - 1.5))
    s.add(unit)
    const route = attachBrand(i, unit)
    s.add(route.wire)
    return { unit, ...route, tag: target(b, unit.position, 40) }
  })
  const ports = new Map<string, { slot: T.Group; tag: ReturnType<typeof target> }>()
  const parcels = Array.from({ length: 24 }, (_, i) => {
    const body = new T.Group()
    const gem = new T.Mesh(new T.OctahedronGeometry(0.143), accent('#fece7f'))
    const halo = new T.Mesh(
      new T.IcosahedronGeometry(0.213),
      new T.MeshBasicMaterial({ color: '#fff4df', wireframe: true, opacity: 0.55, transparent: true }),
    )
    body.add(gem, halo)
    s.add(body)
    return { body, gem, tag: target('', body.position, 24), id: '', progress: 0 }
  })
  const gateTag = target('gate', gate.position, 55)
  const coreTag = target('core', point(0, 0, 0), 76)
  let W = 0,
    H = 0,
    dpr = 1,
    mobile = false,
    prev: Display | undefined,
    key = '',
    yaw = 0.16,
    ty = 0.16,
    elev = 0.153,
    te = 0.153,
    range = 12,
    tr = 12,
    time = 0,
    last = 0,
    frame = 0,
    alive = true,
    dirty = true,
    started = false,
    manual = false,
    load = 0,
    dev = 0,
    alarm = 0,
    approve = 0,
    previousCount = r.current.approved,
    tween = 0
  const look = point(0, 0, 0),
    aim = look.clone(),
    proj = look.clone()
  function layout() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    if (w === W && h === H) return
    W = w
    H = h
    mobile = (w < 761 && h > w) || h > w * 1.14
    dpr = budget.resize(W, H, mobile)
    renderer.setPixelRatio(dpr)
    renderer.setSize(W, H, false)
    key = ''
    dirty = true
  }
  const observer = new ResizeObserver(layout)
  observer.observe(canvas)
  layout()
  const taps = new Map<number, T.Vector2>()
  let travel = 0
  function pinch() {
    let [a, b] = [...taps.values()]
    return a.distanceTo(b)
  }
  function hold() {
    if (!manual) {
      ty = yaw
      te = elev
      tr = range
      aim.copy(look)
      manual = true
    }
    dirty = true
  }
  function zoom(mult: number) {
    tr = clamp(tr * mult, 6.1, 14.95)
    dirty = true
  }
  function click(x: number, y: number) {
    const b = canvas.getBoundingClientRect()
    let best = Infinity,
      chosen = ''
    for (const a of targets) {
      if (!a.visible) continue
      proj.copy(a.p).project(camera)
      if (proj.z < 0 || proj.z > 1) continue
      const px = ((proj.x + 1) * W) / 2,
        py = ((1 - proj.y) * H) / 2
      const dist = Math.hypot(x - b.left - px, y - b.top - py)
      if (dist < (a === coreTag ? max(70, min(W, H) * 0.24) : a.radius) && dist < best) {
        best = dist
        chosen = a.id
      }
    }
    if (chosen) r.current.hit(chosen)
  }
  function input(e: PointerEvent) {
    const p = taps.get(e.pointerId)
    if (e.type === 'pointerdown') {
      if (e.button) return
      hold()
      travel = taps.size ? 50 : 0
      taps.set(e.pointerId, new T.Vector2(e.clientX, e.clientY))
      canvas.setPointerCapture(e.pointerId)
    } else if (p && e.type === 'pointermove') {
      const d = taps.size === 2 ? pinch() : 0,
        dx = e.clientX - p.x,
        dy = e.clientY - p.y
      travel += Math.abs(dx) + Math.abs(dy)
      p.set(e.clientX, e.clientY)
      if (d) zoom(d / max(1, pinch()))
      else {
        ty -= dx * 0.006
        te = clamp(te + dy * 0.004, -0.165, 1.065)
      }
      dirty = true
    } else if (p) {
      taps.delete(e.pointerId)
      if (e.type === 'pointerup' && travel < 8) click(e.clientX, e.clientY)
    }
  }
  function wheel(e: WheelEvent) {
    e.preventDefault()
    hold()
    zoom(Math.exp(0.001 * e.deltaY))
  }
  function keyboard(e: KeyboardEvent) {
    if (e.key === 'Home') {
      key = ''
      dirty = true
      return
    }
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', '+', '=', '-'].includes(e.key)) return
    hold()
    e.preventDefault()
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') ty += e.key === 'ArrowRight' ? -0.28 : 0.28
    else if (e.key.startsWith('Arrow')) te = clamp(te + (e.key === 'ArrowDown' ? -0.18 : 0.18), -0.16, 1.05)
    else zoom(e.key === '-' ? 1.16 : 0.83)
  }
  const events = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'] as const
  events.forEach((id) => canvas.addEventListener(id, input))
  canvas.addEventListener('keydown', keyboard)
  canvas.addEventListener('wheel', wheel)
  function lost() {
    alive = false
    fallback()
  }
  canvas.addEventListener('webglcontextlost', lost)
  function render(now: number) {
    if (!alive) return
    frame = requestAnimationFrame(render)
    if (document.hidden || !W || !H || (started && document.querySelector('dialog[open]:not(.bw-experiment)'))) return
    const p = r.current
    if (p !== prev) {
      dirty = true
      prev = p
    }
    if (!dirty && !p.motion) return
    if (last && now - last < budget.interval) return
    const delta = (now - last) / 1000,
      dt = min(0.09, delta)
    last = now
    if (p.motion) time += dt
    budget.sample(delta * 1000, (px) => renderer.setPixelRatio(px))
    const receiving = p.flow.some((a) => a.status === 'receive')
    const overview = p.dispatch && !p.gate
    const signature = [p.focus, p.gate, p.dev, p.sync, p.wide, p.reset, receiving, overview].join('-')
    const active = agents.find((a) => a.id === p.focus)
    if (key !== signature) {
      key = signature
      manual = false
      const goal = p.dev
        ? 0.19
        : p.sync || overview || receiving
          ? 0.015
          : p.gate
            ? 0.24
            : active
              ? active.end.x * -0.092
              : 0.19
      ty = yaw + Math.atan2(sin(goal - yaw), cos(goal - yaw))
      te = p.sync ? 0.34 : p.gate ? 0.11 : overview ? 0.14 : active ? 0.22 : 0.165
      tr =
        p.wide || p.sync || p.dev
          ? 14.1
          : overview
            ? 13.9
            : receiving
              ? 12.4
              : p.gate
                ? 10.4
                : active
                  ? 11.8
                  : 11.35
      aim.set(0, p.sync ? -0.33 : -0.11, 0)
      if (active && !p.dev && !p.sync && !p.wide && !overview && !receiving)
        aim.copy(active.end).multiplyScalar(mobile ? 0.65 : 0.41)
      if (p.gate && !p.dev) aim.copy(gate.position).multiplyScalar(0.76)
      if (!started) {
        range = tr
        yaw = ty
        elev = te
        look.copy(aim)
      }
      tween = 1
    }
    const k = p.motion ? 1 - Math.exp(-dt * 6.6) : 1
    const ease = (v: number, to: number) => (Math.abs(v - to) < 0.002 ? to : v + (to - v) * k)
    yaw = ease(yaw, ty)
    elev = ease(elev, te)
    range = ease(range, tr)
    look.lerp(aim, k)
    dev = ease(dev, +p.dev)
    load = ease(load, p.load)
    alarm = ease(alarm, +p.alarm)
    if (p.approved > previousCount) approve = 1
    previousCount = p.approved
    approve = ease(approve, 0)
    tween = ease(tween, 0)
    const scale = p.dev
      ? 1.29
      : p.sync
        ? mobile
          ? 1.56
          : 1.53
        : overview
          ? mobile
            ? 1.49
            : 1.31
          : receiving
            ? 1.17
            : 1
    const span = mobile ? 6.6 * scale : Math.max(9.7, (7.35 * W) / H) * scale
    const offsetX =
      mobile || p.dev ? 0.5 : overview || p.sync || p.gate || receiving ? 0.605 : W / H > 1.3 ? 0.638 : 0.625
    const offsetY = mobile
      ? H < 735
        ? overview || p.sync
          ? 0.36
          : 0.387
        : overview || p.sync
          ? 0.39
          : 0.412
      : p.sync
        ? 0.444
        : 0.476
    camera.fov = (360 / Math.PI) * Math.atan((span * H) / W / 23.1)
    camera.setViewOffset(W, H, W * (0.5 - offsetX), H * (0.5 - offsetY), W, H)
    camera.position
      .set(sin(yaw) * cos(elev), sin(elev), cos(yaw) * cos(elev))
      .multiplyScalar(range)
      .add(look)
    const xz = Math.hypot(camera.position.x, camera.position.z)
    if (xz > 14.1) {
      camera.position.x *= 14.1 / xz
      camera.position.z *= 14.1 / xz
    }
    camera.position.y = max(-2.7, camera.position.y)
    camera.lookAt(look)
    camera.updateMatrixWorld()
    lamp.intensity = 15 + load * 20 + sin(time * 2) * 2
    room.update(time, load, dev, alarm)
    rotor.update(time, load, dev, alarm, approve)
    pulses.count = 0
    for (const a of agents) {
      const info = p.team.find((x) => x.role === a.id)!
      a.amount = ease(a.amount, +info.active)
      a.model.group.position.copy(a.end)
      a.model.group.position.y += 0.077 * sin(time * 1.28 + a.end.x)
      a.model.update(time, a.amount, a === active, info.ok, dev)
      a.tube.visible = info.ok && a.amount > 0.5
      a.tube.material.opacity = (active === a ? 0.75 : 0.34) + 0.14 * sin(time * 2)
      a.tag.visible = info.active
      const job = p.flow.find(job => job.agent === a.id && job.status !== 'receive')
      if (!job || !info.active || job.status === 'gate' || job.status === 'approval') continue
      const held = !info.ok || job.status === 'failed'
      signal.set(held ? '#ff7258' : accents[agents.indexOf(a)])
      for (let n = 0; n < perLink; n++) {
        const d = held ? .48 - n * .042 : ((p.motion ? time * .55 : .13) + n / perLink) % 1
        a.path.getPoint(job.status === 'done' ? 1 - d : d, position)
        const scale = held ? 1.6 - n * .22 : .64 + .53 * sin(d * Math.PI)
        pulses.setMatrixAt(pulses.count, mark.makeScale(scale,scale,scale).setPosition(position))
        pulses.setColorAt(pulses.count++, signal)
      }
    }
    pulses.visible = pulses.count > 0
    pulses.instanceMatrix.needsUpdate = true
    if (pulses.instanceColor) pulses.instanceColor.needsUpdate = true
    for (const { unit, tag, wire } of units) {
      wire.visible = tag.visible = unit.visible = p.sync
      unit.rotation.y = 0.14 * sin(time * 0.8 + unit.position.x)
    }
    for (const port of ports.values()) port.tag.visible = port.slot.visible = false
    const channels =
      receiving && !p.sync && !p.dev
        ? [...new Set(p.flow.filter((a) => a.status === 'receive').map((a) => a.source!))]
        : []
    for (const [i, name] of channels.entries()) {
      if (!ports.has(name)) {
        const slot = makePort(name)
        s.add(slot)
        ports.set(name, { slot, tag: target('', slot.position, 38) })
      }
      const { slot, tag } = ports.get(name)!
      const col = i % 2 ? 1 : -1
      slot.position.set(col * 2.06, channels.length > 2 ? 1.52 - 2.55 * Math.floor(i / 2) : -0.66, 2.24)
      slot.rotation.y = -col * 0.22
      slot.visible = tag.visible = true
      tag.id = 'job:' + p.flow.find((j) => j.source === name && j.status === 'receive')!.id
    }
    gateTag.visible = gate.visible = p.gate && !p.dev
    gate.rotation.y = yaw
    for (const [i, q] of parcels.entries()) {
      const packet = p.flow[i]
      q.tag.visible = q.body.visible = !!packet
      if (!packet) continue
      const a = agents.find((a) => a.id === packet.agent) ?? agents[0]
      const key = packet.id + packet.agent + packet.status
      if (q.id !== key) {
        q.id = key
        q.progress = 0
      }
      const multi = p.flow.length > 3
      q.progress = min(1, q.progress + dt * 1.21)
      const phase = multi ? (time * 0.26 + i * 0.31) % 1 : p.motion ? 0.08 + 0.85 * q.progress : 0.68
      const waiting = ['gate', 'approval'].includes(packet.status)
      const pos = a.path.getPoint(phase)
      if (packet.status === 'receive' && packet.source && channels.length) {
        const at = ports.get(packet.source)!.slot.position
        pos.copy(at).lerp(point(0, 0, 1.98), p.motion ? 0.25 + 0.58 * ((time * 0.51 + i * 0.38) % 1) : 0.45)
      }
      if (waiting && p.gate) pos.copy(gate.position).add(point(0.34 * cos(i * 2), 0.22 * sin(i), 0.27))
      if (packet.status === 'done' && p.sync) {
        const u = units[brands.indexOf(packet.brand as Brand)]
        if (u) pos.copy(u.path.getPoint(0.07 + 0.91 * ((time * 0.38 + i * 0.23) % 1)))
      }
      if (multi) pos.y += 0.22 * sin(i)
      q.body.position.lerp(pos, !started || multi ? 1 : k)
      q.body.rotation.set(time * 0.4, time * 0.57, i)
      q.body.scale.setScalar(multi ? 0.66 : 1.16)
      q.gem.material.color.set(
        packet.status === 'done' && p.sync && packet.brand
          ? palette[brands.indexOf(packet.brand as Brand)]
          : ['failed', 'retry', 'review'].includes(packet.status)
            ? '#ff674e'
            : waiting
              ? '#ffbf68'
              : accents[agents.indexOf(a)],
      )
      q.tag.id = 'job:' + packet.id
    }
    renderer.render(s, camera)
    if (!started) {
      started = true
      canvas.dataset.ready = 'true'
    }
    dirty = tween > 0.001
  }
  frame = requestAnimationFrame(render)
  return () => {
    alive = false
    observer.disconnect()
    cancelAnimationFrame(frame)
    events.forEach((id) => canvas.removeEventListener(id, input))
    canvas.removeEventListener('keydown', keyboard)
    canvas.removeEventListener('wheel', wheel)
    canvas.removeEventListener('webglcontextlost', lost)
    s.remove(room.root, rotor.root)
    pulses.dispose()
    rotor.dispose()
    room.dispose()
    const free = new Set<T.Material>()
    s.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose()
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) free.add(m)
      }
    })
    for (const m of free) {
      for (const x of Object.values(m)) if (x instanceof T.Texture) x.dispose()
      m.dispose()
    }
    env.dispose()
    renderer.dispose()
    // Quality changes reuse this canvas. Release only when it leaves the document.
    if (!canvas.isConnected) renderer.forceContextLoss()
    delete canvas.dataset.ready
  }
}
export default function Scene(props: Display) {
  const canvas = useRef<HTMLCanvasElement>(null),
    latest = useRef(props)
  latest.current = props
  const [flat, fail] = useState(false)
  useEffect(() => {
    if (!canvas.current?.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' })) {
      fail(true)
      return
    }
    return boot(canvas.current, latest, () => fail(true))
  }, [props.quality])
  return (
    <>
      <canvas
        ref={canvas}
        className="oa-canvas"
        tabIndex={flat ? -1 : 0}
        aria-label={props.en ? 'Orbit core · arrow keys, + / −' : 'Obrót rdzenia · strzałki, + / −'}
      />
      {flat && (
        <div className="oa-flat">
          {props.team.map(
            ({ role, active }, i) =>
              active && (
                <button
                  key={role}
                  style={{ '--unit': accents[i], '--a': i * 45 + 'deg' } as React.CSSProperties}
                  onClick={() => props.hit(role)}
                >
                  {titles[role].slice(0, 2)}
                </button>
              ),
          )}
          <button className="oa-flat-tag" onClick={() => props.hit('core')}>
            2D · CORE
          </button>
        </div>
      )}
    </>
  )
}
