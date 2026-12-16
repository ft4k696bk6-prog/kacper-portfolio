import { governor } from '../quality'
import * as T from 'three'
import { useEffect, useRef, useState } from 'react'
import { dispose, env } from '../museum/exhibit'
import { reactor } from './reactor'
import { city } from './city'
import { station } from './stations'
import { engineDeck, glowMap, halo, pedestal } from './podium'
import { signature } from './signature'
import { sites, type SceneProps } from './map'
import { owners, modules, upstream, type District, type Module } from './engine'

const V = T.Vector3,
  { PI, max, min, cos, sin } = Math,
  clamp = T.MathUtils.clamp
const smooth = (a: number, b: number, x: number) => T.MathUtils.smoothstep(x, a, b)
const blue = new T.Color('#67e4ff'),
  red = new T.Color('#ff5945'),
  silver = new T.Color('#719aba')
function build(canvas: HTMLCanvasElement, r: { current: SceneProps }, fail: () => void) {
  const budget = governor(canvas, r.current.quality)
  const { low } = budget
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  const camera = new T.PerspectiveCamera(33, 1, 0.14, 143),
    scene = new T.Scene()
  const envMap = env()
  scene.environment = envMap
  scene.environmentIntensity = 1.08
  scene.background = new T.Color('#081526')
  const fog = (scene.fog = new T.FogExp2('#284467', 0.021))
  const light = (c: number, l: number, x: number, y: number, z: number) => {
    const m = new T.DirectionalLight(c, l)
    m.position.set(x, y, z)
    scene.add(m)
  }
  light(0xffefdd, 2.18, -5, 9, 6)
  light(0x97e2fc, 2.18, -5, 3, -5)
  light(0xffb372, 3.55, 6, 3, -8)
  const spill = new T.PointLight(0xffcc91, 0, 5.2, 2)
  if (!low) scene.add(spill)
  scene.add(new T.HemisphereLight(0xcfe8ff, 0xa5abb9, 0.89))
  const root = new T.Group()
  const skyline = city(low),
    react = reactor(low),
    base = engineDeck(low),
    glow = glowMap()
  const plinths = new T.Group()
  scene.add(root, skyline.group)
  root.add(plinths, react.group, base.group)
  // An atmospheric horizon tied to view direction. The silhouette stays fixed in world space.
  const sky = new T.Mesh(
    new T.SphereGeometry(114, 32, 28),
    new T.ShaderMaterial({
      uniforms: { vision: { value: 0 } },
      depthWrite: false,
      side: T.BackSide,
      vertexShader:
        'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 dir;uniform float vision;void main(){vec3 v=normalize(dir);float h=pow(max(0.,1.-abs(v.y+.05)),8.);
  float a=atan(v.x,v.z)*12.;float g=sin(64.*v.y+sin(2.*a)+2.*sin(a*.71))*.01;
  vec3 c=mix(vec3(.062,.126,.213),vec3(.545,.592,.637),h)+vec3(g);
  float sun=max(0.,dot(v,normalize(vec3(.259,-.152,-1.))));
  c+=vec3(1.,.524,.287)*(.66*pow(sun,36.)+.58*pow(sun,220.));
  gl_FragColor=vec4(c*(1.-.84*vision),1.);}`,
    }),
  )
  scene.add(sky)
  const pool = halo(root, glow, '#29cfff', 5.6, new V(0, 0.8, 0), 0.55)
  pool.scale.y = 1.96
  const front = new V(),
    cam = new V(),
    target = new V(),
    pivot = new V(0, 2.5, 0),
    look = new V()
  let w = 0,
    h = 0,
    phone = false,
    dpr = 1,
    live = true,
    id = 0,
    dirty = 8,
    first = true,
    t = 0,
    last = 0
  const ports = sites.map((site, i) => {
    const pod = pedestal(low),
      art = station(site.id, low),
      body = new T.Group()
    body.add(pod.group, art.group)
    art.group.position.y = 0.044
    plinths.add(body)
    const ink = new T.Color(site.color)
    const aura = halo(body, glow, site.color, 5, new V(0, -0.17, 0.72), 0.21)
    aura.scale.y = 1
    const beacon = new T.Mesh(
      new T.TorusGeometry(2.07, 0.02, 6, 74),
      new T.MeshBasicMaterial({ color: ink, toneMapped: false, transparent: true }),
    )
    beacon.rotation.x = -PI / 2
    beacon.position.y = 0.12
    body.add(beacon)
    art.ready
      ?.then(() => {
        dirty = 4
      })
      .catch(() => {})
    return {
      site,
      pod,
      art,
      body,
      ink,
      aura,
      beacon,
      on: 0,
      bad: 0,
      detail: 0,
      shrink: 1,
      tag: document.getElementById('pin-' + site.id)!,
      i,
    }
  })
  const find = (s: District) => ports.find((o) => o.site.id === s)!
  const center = new V(0, 4.35, 0)
  const coreButton = document.getElementById('pin-core')!
  const routeGroup = new T.Group()
  root.add(routeGroup)
  type Wire = {
    ink: T.Color
    points: T.CatmullRomCurve3
    beam: T.Mesh<T.TubeGeometry, T.MeshBasicMaterial>
    orb: T.Mesh<T.OctahedronGeometry, T.MeshBasicMaterial>
    edge?: Module
    area?: District
  }
  const wires: Wire[] = []
  const line = (pts: T.Vector3[], color: T.Color, edge?: Module, area?: District) => {
    const points = new T.CatmullRomCurve3(pts),
      geom = new T.TubeGeometry(points, low ? 23 : 38, edge ? 0.028 : 0.038, 5)
    const material = new T.MeshBasicMaterial({ color, toneMapped: false })
    const beam = new T.Mesh(geom, material)
    const orb = new T.Mesh(
      new T.OctahedronGeometry(0.088),
      new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
    )
    halo(orb, glow, '#72eeff', 0.83, new V(), 0.97)
    routeGroup.add(beam, orb)
    wires.push({ points, ink: color.clone(), beam, orb, edge, area })
  }
  const anchor = (m: Module) => (m === 'core' ? new V(0, 0.45, 0) : find(owners[m]).body.position.clone())
  function layout() {
    dispose(routeGroup)
    routeGroup.clear()
    root.add(routeGroup)
    wires.length = 0
    for (const s of ports) {
      const { x, z } = s.site
      const scale = phone ? 0.72 : 1
      s.body.position.set(x * (phone ? 0.756 : 1), z < 0 ? 0.21 : z > 2 ? 0.08 : 0.02, z * (phone ? 0.92 : 1))
      s.body.scale.setScalar(scale)
      const p = s.body.position.clone()
      const far = p.clone().setY(0.28),
        mid = p.clone().multiplyScalar(0.56).setY(0.46)
      line([new V(0, 0.3, 0), mid, far], s.ink, undefined, s.site.id)
    }
    for (const m of modules.slice(1)) {
      const from = r.current.g.wires[m]
      if (!from) continue
      const a = anchor(from),
        b = anchor(m)
      const sign = modules.indexOf(m) % 2 ? 1 : -1
      const bend = a.clone().add(b).multiplyScalar(0.5)
      if (bend.length() < 2.3) bend.z += 3.8 * sign
      if (a.distanceTo(b) < 0.3) {
        bend.x += sign * 2.2
        bend.z += 0.8
      }
      bend.y = 1.26 + min(a.distanceTo(b) * 0.061, 0.6)
      a.y = 0.33
      b.y = 0.37
      line([a, bend, b], blue, m)
    }
  }
  const energy = new T.Group(),
    power = new T.Mesh(new T.SphereGeometry(0.068, 10, 7), new T.MeshBasicMaterial({ color: 0xffe684 }))
  const current = new T.CatmullRomCurve3([
    new V(-0.87, 1.48, 0),
    new V(-1.3, 1.06, 0.31),
    new V(-1.24, 0.33, 0.79),
    new V(-0.35, 0.17, 1.24),
    new V(0.83, 0.27, 1),
  ])
  energy.add(
    new T.Mesh(
      new T.TubeGeometry(current, 32, 0.027, 6),
      new T.MeshBasicMaterial({ color: 0xffaf39, toneMapped: false }),
    ),
    power,
  )
  find('energy').body.add(energy)
  const packet = new T.Mesh(
    new T.OctahedronGeometry(0.16),
    new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
  )
  root.add(packet)
  halo(packet, glow, '#64ebff', 1.65, new V(), 1)
  const trail = new T.Line(
    new T.BufferGeometry().setFromPoints(Array.from({ length: 42 }, () => new V())),
    new T.LineBasicMaterial({ color: 0x77edff, transparent: true, opacity: 0.83, toneMapped: false }),
  )
  trail.frustumCulled = false
  root.add(trail)
  let curve: T.CatmullRomCurve3 | undefined,
    routeKey = '',
    trackT = 0
  function follow(key: string, points: District[]) {
    if (key === routeKey) return
    routeKey = key
    trackT = t
    const list = points.filter((s, i) => s !== points[i - 1])
    const v = [center, ...list.map((site) => find(site).body.position.clone().setY(2.14)), center]
    if (v.length < 3) {
      curve = undefined
      return
    }
    curve = new T.CatmullRomCurve3(v)
  }
  let rot = 0,
    isolation = 0,
    tilt = 0,
    magnify = 1,
    yaw = 0,
    pitch = 0.43,
    span = 14,
    x = 0.615,
    y = 0.49,
    alert = 0,
    vision = 0,
    linked = 0,
    focusKey = '',
    wiring = '',
    rise = 0
  let logo: ReturnType<typeof signature> | null = null
  const ray = new T.Raycaster(),
    pointers = new Map<number, T.Vector2>()
  const pinch = () => {
    const [a, b] = [...pointers.values()]
    return a.distanceTo(b)
  }
  let travel = 0
  const manual = () => {
    if (r.current.intro) r.current.onMove()
    dirty = 10
  }
  function move(e: PointerEvent) {
    const pos = pointers.get(e.pointerId)
    if (e.type === 'pointerdown') {
      if (e.button) return
      manual()
      canvas.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId, new T.Vector2(e.clientX, e.clientY))
      travel = pointers.size > 1 ? 20 : 0
    } else if (pos && e.type === 'pointermove') {
      const prev = pointers.size === 2 ? pinch() : 0,
        dx = e.clientX - pos.x,
        dy = e.clientY - pos.y
      travel += Math.hypot(dx, dy)
      pos.set(e.clientX, e.clientY)
      if (prev) magnify = clamp((magnify * prev) / max(1, pinch()), 0.44, 1.6)
      else {
        rot -= dx * 0.0065
        tilt = clamp(tilt + dy * 0.0045, -0.35, 0.87)
      }
      manual()
    } else if (pos) {
      pointers.delete(e.pointerId)
      if (travel > 7 || e.type !== 'pointerup') return
      const bb = canvas.getBoundingClientRect()
      ray.setFromCamera(
        new T.Vector2(((e.clientX - bb.x) * 2) / w - 1, 1 - ((e.clientY - bb.y) * 2) / h),
        camera,
      )
      if (r.current.focus && !r.current.xray) {
        if (ray.ray.distanceToPoint(find(r.current.focus).body.position.clone().setY(1)) < 1.45)
          r.current.onPick(r.current.focus)
        return
      }
      if (ray.ray.distanceToPoint(react.group.position) < 2.44) {
        r.current.onPick('core')
        return
      }
      const b = ports.find(
        (o) => ray.ray.distanceToPoint(o.body.position.clone().setY(0.81)) < (phone ? 1.32 : 1.88),
      )
      if (b) r.current.onPick(b.site.id)
    }
  }
  function wheel(e: WheelEvent) {
    e.preventDefault()
    manual()
    magnify = clamp(magnify * Math.exp(0.001 * e.deltaY), 0.44, 1.6)
  }
  function keys(e: KeyboardEvent) {
    if (
      ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'w', 'a', 's', 'd', '+', '-', '='].includes(e.key)
    ) {
      e.preventDefault()
      manual()
      if (['ArrowLeft', 'a'].includes(e.key)) rot += 0.18
      else if (['ArrowRight', 'd'].includes(e.key)) rot -= 0.18
      else if (['w', 'ArrowUp', '+', '='].includes(e.key)) magnify = max(0.44, magnify * 0.86)
      else magnify = min(1.6, magnify * 1.14)
    }
  }
  function resize() {
    const W = canvas.clientWidth,
      H = canvas.clientHeight
    if (!W || !H || (W === w && H === h)) return
    w = W
    h = H
    phone = w <= 890 && h > w
    dpr = budget.resize(w, h, phone)
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
    dirty = 10
    focusKey = ''
    wiring = ''
    routeKey = ''
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  const events = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'] as const
  events.forEach((a) => canvas.addEventListener(a, move))
  canvas.addEventListener('keydown', keys)
  canvas.addEventListener('wheel', wheel)
  function loss() {
    live = false
    fail()
  }
  canvas.addEventListener('webglcontextlost', loss)
  let prev: SceneProps | undefined
  const toScreen = (el: HTMLElement | null, pos: T.Vector3, on: boolean) => {
    if (!el) return
    front.copy(pos).project(camera)
    const X = 0.5 * w * (1 + front.x),
      Y = 0.5 * h * (1 - front.y)
    const show =
      on &&
      front.z <= 1 &&
      X > w * (phone ? 0.035 : 0.035) &&
      X < w * 0.97 &&
      Y > h * 0.095 &&
      Y < h * (phone ? 0.72 : 0.9)
    el.style.visibility = show ? 'visible' : 'hidden'
    if (show)
      el.style.transform = 'translate3d(' + X.toFixed(2) + 'px,' + Y.toFixed(2) + 'px,0) translate(-50%,-50%)'
  }
  function render(now: number) {
    if (!live) return
    id = requestAnimationFrame(render)
    const p = r.current
    if (!w || !h || document.hidden || (!first && p.hidden)) return
    if (prev !== p) dirty = 6
    if (!dirty && !p.motion && p.movie < 0) return
    const elapsed = now - last
    if (!first && elapsed < budget.interval) return
    budget.sample(elapsed, (px) => renderer.setPixelRatio(px))
    const dt = min(0.12, elapsed / 1000)
    last = now
    if (p.motion) t += dt
    const { g, movie, focus } = p,
      cinema = movie >= 0,
      opening = p.intro && p.motion && !cinema
    const s = (a: number, b: number, speed = 6) =>
      first || !p.motion ? b : a + (b - a) * (1 - Math.exp(-dt * speed))
    const wire = JSON.stringify(g.wires)
    if (wiring !== wire) {
      wiring = wire
      layout()
    }
    const fv = [focus, p.reset, p.xray, cinema, p.pathJob].join('|')
    if (fv !== focusKey) {
      rot = tilt = 0
      magnify = 1
      focusKey = fv
      routeKey = ''
    }
    if (opening) rise += first ? 0 : min(0.36, elapsed / 1000)
    else rise = 2.2
    const intro = opening ? 1 - smooth(0, 1.8, rise) : 0
    const job = g.jobs.find((a) => a.id === p.pathJob)
    const fail = g.jobs.find((a) => a.status === 'failed')
    const failed = g.phase === 'collapse' || g.phase === 'repair'
    const finish = smooth(5.85, 8.35, movie)
    const spin = p.secret ? 0.42 * t : 0
    alert = s(alert, failed ? 1 : 0, 4)
    vision = s(vision, p.xray && !cinema ? 1 : 0)
    linked = s(linked, (Object.keys(g.wires).length - 1) / 7)
    sky.material.uniforms.vision.value = vision
    skyline.update(t, vision)
    react.group.position.copy(center)
    react.group.position.y += 0.072 * sin(t * 0.9) + vision * 0.39
    react.update(t, linked, alert, smooth(2, 5.6, movie), vision)
    base.update(t, alert)
    pool.material.color.copy(blue).lerp(red, alert)
    const active = new Set<District>(
      modules.filter((a) => a !== 'core' && g.wires[a] === upstream[a]).map((a) => owners[a]),
    )
    const stalled = new Set(
      g.jobs.filter((o) => ['failed', 'blocked'].includes(o.status)).map((o) => o.district),
    )
    isolation = s(isolation, focus && !cinema && !p.xray ? 1 : 0, 7)
    spill.intensity = 9 * isolation
    if (focus) spill.position.copy(find(focus).body.position).add(new V(2.2, 2.35, 1.25))
    // Lower the unused stations out of the selected object’s orbit.
    for (const o of ports) {
      const isDown = failed && stalled.has(o.site.id),
        on = active.has(o.site.id)
      const high = p.highlight === o.site.id || focus === o.site.id
      o.on = s(o.on, on ? 1 : 0)
      const inspecting = focus === o.site.id
      const lift = inspecting ? p.probe : 0
      o.detail = s(o.detail, lift, 10)
      o.body.visible = isolation < 0.99 || inspecting || o.shrink > 0.018
      o.shrink = s(o.shrink, inspecting ? 1 : 1 - isolation, 10)
      o.body.scale.setScalar((phone ? .72 : 1) * max(.001, o.shrink))
      o.art.group.rotation.y = s(o.art.group.rotation.y, inspecting ? p.turn : 0, 9)
      o.bad = s(o.bad, isDown ? 1 : 0)
      o.pod.bars.color
        .copy(o.ink)
        .multiplyScalar(0.6 + 0.4 * o.on)
        .lerp(red, o.bad)
      o.beacon.visible = !!(high || isDown || vision > 0.01)
      o.beacon.material.color.copy(o.ink).lerp(red, o.bad)
      o.beacon.material.opacity = (high || isDown ? 0.78 : 0.28) + 0.18 * sin(t * 3)
      o.beacon.scale.setScalar(1 + sin(t * 3) * 0.035 + vision * 0.05)
      o.art.update(t, max(o.on, o.detail), o.bad, max(vision, o.detail))
      o.art.group.position.y = s(o.art.group.position.y, 0.035 + vision * (0.65 + 0.08 * sin(t + o.i)) + (high ? 0.045 : 0), 9)
      o.aura.material.opacity = 0.19 + 0.18 * o.on + (high ? 0.13 : 0)
      o.aura.material.color.copy(o.ink).lerp(red, o.bad)
    }
    routeGroup.visible = isolation < .68
    react.group.visible = base.group.visible = pool.visible = isolation < .8
    for (const part of [react.group, base.group]) part.scale.setScalar(max(.001,1 - isolation))
    const pv = Number(g.jobs.find((j) => j.id === '03')?.data.pvKW) || 0
    energy.visible = pv > 0
    if (energy.visible) current.getPointAt((t * min(1, pv / 6)) % 1, power.position)
    for (const [i, line] of wires.entries()) {
      const invalid = line.edge && g.wires[line.edge] !== upstream[line.edge]
      const down = failed && (line.area ? stalled.has(line.area) : fail?.stage === line.edge)
      const flow = line.area ? active.has(line.area) || vision > 0.2 : !invalid
      line.beam.material.color.copy(flow ? line.ink : silver).multiplyScalar(flow ? 1 : 0.44)
      if (invalid || down) line.beam.material.color.copy(red)
      line.orb.visible = !!flow && !down && !invalid && p.motion
      if (line.orb.visible) line.points.getPointAt((t * 0.39 + i * 0.207) % 1, line.orb.position)
    }
    if (cinema)
      follow(
        'closing',
        g.jobs
          .filter((j) => ['done', 'approved', 'rejected'].includes(j.status))
          .flatMap((o) => [o.district, owners[o.stage]]),
      )
    else if (job) follow(job.id + job.trace.length, job.trace.map((a) => a.district).concat(job.district))
    else {
      curve = undefined
      routeKey = ''
    }
    const q = cinema ? smooth(0, 5.5, movie) : p.motion ? ((t - trackT) * 0.129) % 1 : 0.54
    trail.visible = packet.visible = !!curve && q < 0.998
    if (curve && trail.visible) {
      curve.getPointAt(q, packet.position)
      const buffer = trail.geometry.attributes.position
      for (let j = 0; j < 42; j++) {
        curve.getPointAt(max(0, q - (41 - j) * 0.00185), front)
        buffer.setXYZ(j, front.x, front.y, front.z)
      }
      buffer.needsUpdate = true
    }
    const goal = focus ? find(focus).body.position : null
    const moving = curve && !cinema && !focus && job
    target.copy(pivot)
    if (goal) target.copy(goal).setY(phone ? .89 : 1.1)
    else if (moving && packet.visible) target.lerp(packet.position, 0.6)
    else if (p.highlight && !p.landing && !cinema && !p.xray)
      target.lerp(find(p.highlight).body.position, 0.155)
    if (cinema && packet.visible)
      target.lerp(packet.position, 0.69 * smooth(0, 0.55, movie) * (1 - smooth(4.35, 5.6, movie)))
    target.lerp(center, intro)
    const size = max(phone ? 22 : 14.95, ((phone ? 13.65 : 23.7) * h) / w) * (1 + vision * 0.16)
    let desired = goal ? max(phone ? 5.15 : 4.65, ((phone ? 3.66 : 7.8) * h) / w) : moving ? size * 0.73 : size
    if (cinema) desired = size * (1 - 0.39 * sin(smooth(0, 5.4, movie) * PI) + 0.25 * smooth(4, 6.2, movie))
    const overview = 1 - intro * 0.51
    desired *= clamp(magnify * p.zoom, 0.36, 1.5) * overview
    const dist = (phone ? 25 : 24) - isolation * 14
    yaw = s(yaw, rot + spin + (cinema ? movie * 0.235 : 0) - intro * 0.42 + 0.032 * sin(t * 0.18))
    pitch = s(
      pitch,
      clamp(
        (phone ? 0.52 : 0.405) +
          tilt +
          vision * 0.33 +
          intro * 0.09 +
          (cinema ? 0.13 * sin(movie * 0.65) : 0),
        0.105,
        1.29,
      ),
    )
    x = s(x, phone || cinema ? 0.5 : goal ? 0.64 : 0.614)
    y = s(y, cinema ? 0.5 : phone ? (goal ? 0.43 : p.landing ? 0.44 : 0.403) : goal ? 0.479 : 0.461)
    span = s(span, desired, 5.2)
    look.lerp(target, first || !p.motion ? 1 : 1 - Math.exp(-dt * 6.8))
    cam.set(dist * sin(yaw) * cos(pitch), dist * sin(pitch), dist * cos(yaw) * cos(pitch)).add(look)
    camera.position.copy(cam)
    camera.fov = (360 / PI) * Math.atan(span / (2 * dist))
    camera.setViewOffset(w, h, w * (0.5 - x), h * (0.5 - y), w, h)
    camera.lookAt(look)
    camera.updateMatrixWorld()
    if (cinema && movie > 5.6) {
      if (!logo) {
        logo = signature(low)
        scene.add(logo.group)
      }
      logo.group.visible = true
      logo.update(t, clamp((movie - 5.73) / 2.36, 0, 1))
      logo.group.position.copy(look)
      logo.group.quaternion.copy(camera.quaternion)
      logo.group.scale.setScalar(min(((span * w) / h) * 0.062, span * 0.115))
    } else if (logo) logo.group.visible = false
    root.scale.setScalar(max(0.001, 1 - finish))
    root.visible = finish < 0.998
    fog.color.set('#354958').lerp(new T.Color('#010714'), finish * 0.94)
    fog.density = 0.014 - 0.006 * isolation + 0.018 * finish
    for (const o of ports) {
      const hide = cinema || intro > 0.26 || (!!focus && !p.xray)
      const v = o.body.position.clone()
      v.y += 0.015
      v.addScaledVector(new V(sin(yaw), 0, cos(yaw)), (phone ? 1.33 : 1.55) * o.body.scale.x)
      v.y -= phone ? 0.25 : 0.12
      toScreen(o.tag, v, !hide)
    }
    toScreen(coreButton, react.group.position, !focus && !cinema && intro < 0.2)
    renderer.render(scene, camera)
    if (first) {
      canvas.dataset.ready = 'true'
      first = false
      p.onReady()
    }
    if (prev !== p || !canvas.dataset.draws) {
      canvas.dataset.draws = String(renderer.info.render.calls)
      canvas.dataset.geometry = String(renderer.info.memory.geometries)
      canvas.dataset.textures = String(renderer.info.memory.textures)
    }
    prev = p
    dirty = p.motion ? max(0, dirty - 1) : 0
  }
  id = requestAnimationFrame(render)
  return () => {
    live = false
    cancelAnimationFrame(id)
    observer.disconnect()
    events.forEach((a) => canvas.removeEventListener(a, move))
    canvas.removeEventListener('keydown', keys)
    canvas.removeEventListener('wheel', wheel)
    canvas.removeEventListener('webglcontextlost', loss)
    react.dispose()
    base.dispose()
    skyline.dispose()
    logo?.dispose()
    for (const o of ports) o.art.dispose()
    dispose(root)
    dispose(sky)
    envMap.dispose()
    renderer.dispose()
    // Quality changes reuse this canvas. Release only when it leaves the document.
    if (!canvas.isConnected) renderer.forceContextLoss()
  }
}
export default function Stage(props: SceneProps) {
  const c = useRef<HTMLCanvasElement>(null),
    v = useRef(props)
  v.current = props
  const [flat, fail] = useState(false)
  useEffect(() => {
    const el = c.current!
    if (!el.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' })) {
      fail(true)
      return
    }
    try {
      const stop = build(el, v, () => fail(true))
      fail(false)
      return stop
    } catch (e) {
      console.warn('2D', e)
      fail(true)
    }
  }, [props.quality])
  useEffect(() => { if (flat) v.current.onReady() }, [flat])
  return (
    <>
      <canvas ref={c} className="fc-view" tabIndex={flat ? -1 : 0} aria-label="3D · WASD / + −" />
      {flat && <FlatNetwork {...props} />}
    </>
  )
}

// Map the same logical links to the two still renders if the WebGL context is unavailable.
function FlatNetwork({ g, pathJob, secret, xray, movie }: SceneProps) {
  const blocked = new Set(
    g.jobs.filter((j) => ['blocked', 'failed'].includes(j.status)).map((j) => j.district),
  )
  const trace = g.jobs.find((j) => j.id === pathJob)
  const chosen = trace?.trace.map((x) => x.district).concat(trace.district)
  const committed = g.jobs.filter((j) => j.status === 'done' || j.status === 'approved')
  function network(mobile: boolean) {
    const points: Record<District | 'core', number[]> = mobile
      ? {
          core: [500, 490],
          'b-crm': [230, 435],
          'b-ai': [770, 435],
          cardevo: [110, 537],
          energy: [890, 537],
          starcars: [210, 630],
          world: [790, 630],
        }
      : {
          core: [610, 565],
          'b-crm': [425, 496],
          'b-ai': [785, 496],
          cardevo: [333, 663],
          energy: [875, 663],
          starcars: [394, 836],
          world: [815, 836],
        }
    const anchor = (m: Module) => points[m === 'core' ? 'core' : owners[m]]
    const route = movie >= 0 ? committed.map((j) => j.district) : chosen
    const v = [points.core, ...(route || []).map((id) => points[id]), points.core]
    return (
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        className={mobile ? 'narrow' : 'wide'}
        aria-hidden="true"
      >
        {sites.map((s) => {
          const [x, y] = points[s.id],
            [a, b] = points.core
          const active =
            xray ||
            secret ||
            modules.some((m) => m !== 'core' && owners[m] === s.id && g.wires[m] === upstream[m])
          if (!active) return null
          return (
            <path
              key={s.id}
              d={'M ' + a + ' ' + b + ' L ' + x + ' ' + y}
              stroke={blocked.has(s.id) ? '#ff8047' : s.color}
            />
          )
        })}
        {modules.slice(1).map((m, i) => {
          const prev = g.wires[m]
          if (!prev) return null
          const [a, b] = anchor(prev),
            [x, y] = anchor(m)
          const bad = prev !== upstream[m] || g.jobs.some((j) => j.status === 'failed' && j.stage === m)
          const d =
            'M ' +
            a +
            ' ' +
            b +
            ' Q ' +
            ((a + x) / 2 + (i % 2 ? -30 : 30)) +
            ' ' +
            ((b + y) / 2 - (mobile ? 64 : 120)) +
            ' ' +
            x +
            ' ' +
            y
          return (
            <g key={m}>
              <path d={d} stroke={bad ? '#ff8142' : '#70d6ff'} />
              {!bad && <path d={d} className="stream" />}
            </g>
          )
        })}
        {route && <polyline points={v.map((pt) => pt.join(',')).join(' ')} className="stream trace" />}
        {Number(g.jobs[2]?.data.pvKW) > 0 && (
          <path
            d={mobile ? 'M 865 475 L 910 491 L 890 525' : 'M 865 515 L 901 564 L 875 647'}
            stroke="#ffb138"
            className="power"
          />
        )}
      </svg>
    )
  }
  return (
    <div className="fc-flat">
      {network(false)}
      {network(true)}
    </div>
  )
}
