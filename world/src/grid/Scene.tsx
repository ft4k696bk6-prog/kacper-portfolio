import { useEffect, useRef, useState } from 'react'
import * as T from 'three'
import { makeVilla } from './villa'
import { makeDistrict } from './district'
import { equipment, flows, type XYZ } from './equipment'
import { devices, solar, type Config, type Frame, type Weather } from './engine'
import { name, kw, pointPower, type View } from './campaign'
import {
  Zap,
  ScanLine,
  Sun,
  BatteryCharging,
  Power,
  PlugZap,
  Factory,
  Activity,
} from 'lucide-react'

import Flat from './Flat'
export type Props = {
  frame: Frame
  c: Config
  weather: Weather
  view: View
  reset: number
  quality: string
  motion: boolean
  en: boolean
  mission: number
  cut: boolean
  showEV: boolean
  showFlow: boolean
  pick: (key: string, tile?: number) => void
  select: string
  paused: boolean
}
const { sin, cos, PI } = Math
const C = (v: number) => new T.Color(v)
const V = (...a: XYZ) => new T.Vector3(...a)
const clamp = T.MathUtils.clamp
const cameras: Record<View, [XYZ, number, number, number]> = {
  home: [[0, 1.1, 1.25], 0.5, 0.406, 28.6],
  cut: [[-0.85, 1.08, -1.23], 0.19, 0.961, 21.5],
  roof: [[-2.48, 3.98, -1.19], 0.012, 1.341, 13.7],
  battery: [[5.59, 1.13, -4.01], 0.175, 0.135, 4.35],
  ev: [[5.7, 1.2, -1.05], 0.46, 0.651, 9.7],
  wide: [[1, 1.1, 0], 0.47, 0.72, 54],
  industry: [[35, 3, -25], 0.49, 0.62, 46],
  xray: [[0.3, 1, -1.12], 0.16, 0.838, 22],
}
function sky(scene: T.Scene) {
  const weather = new T.ShaderMaterial({
    uniforms: {
      t: { value: 0 },
      blue: { value: C(0x447cb8) },
      mist: { value: C(0xb6c1ca) },
      sun: { value: V(0, 1, 0) },
      cloud: { value: 0 },
    },
    vertexShader: `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
    fragmentShader: `varying vec3 dir;uniform vec3 blue,mist,sun;uniform float t,cloud;
    float hash(vec2 p){return fract(sin(dot(mod(p,512.),vec2(12.9898,78.233)))*43758.5453);}
    float noise(vec2 p){
      vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);
    }
    void main(){
      vec3 d=normalize(dir);float h=max(0.,d.y);
      vec3 sky=mix(mist,blue,smoothstep(0.,.42,h));
      vec2 p=d.xz/(h+.125)*1.4+vec2(t*.012,0.);
      float n=noise(p)*.51+noise(p*2.15)*.27+noise(p*4.4)*.135+noise(p*8.15)*.085;
      vec3 c=mix(sky,0.44*blue+.78*mist,smoothstep(.55-cloud*.23,.78,n)*smoothstep(0.,.15,h));
      float a=max(0.,dot(d,sun)); c+=vec3(1.,.71,.31)*(pow(a,7200.)*4.+pow(a,30.)*.28)*(1.-cloud);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
    side: T.BackSide,
    depthWrite: false,
  })
  const dome = new T.Mesh(new T.SphereGeometry(228, 32, 12), weather)
  dome.renderOrder = -10
  dome.frustumCulled = false
  scene.add(dome)
  // A prefiltered hemispherical skylight with a bright horizon for glazing.
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')!,
    gradient = ctx.createLinearGradient(0, 0, 0, 256)
  ;['#729eca', '#aecdec', '#fffbeb', '#373c3b', '#243022'].forEach((c, i) =>
    gradient.addColorStop([0, 0.31, 0.48, 0.56, 1][i], c),
  )
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 512, 256)
  for (let i = 0; i < 36; i++) {
    ctx.fillStyle = '#192e2a'
    ctx.fillRect(i * 15, 120 + Math.sin(i * 3) * 7, 9, 24)
  }
  const env = new T.CanvasTexture(canvas)
  env.colorSpace = T.SRGBColorSpace
  env.mapping = T.EquirectangularReflectionMapping
  scene.environment = env
  const drops = new Float32Array(680 * 6)
  for (let i = 0; i < 680; i++) {
    const x = sin(i * 35.104) * 18,
      y = (i * 35.238) % 17,
      z = cos(i * 9.234) * 16
    drops.set([x, y, z, x + 0.054, y - 0.29, z], 6 * i)
  }
  const rain = new T.LineSegments(
    new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(drops, 3)),
    new T.LineBasicMaterial({ transparent: true, opacity: 0.32, depthWrite: false, color: 0xb4e3ff }),
  )
  rain.material.onBeforeCompile = (shader) => {
    shader.uniforms.t = weather.uniforms.t
    shader.vertexShader =
      'uniform float t;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        'vec3 transformed=position; transformed.y=mod(position.y+.29*mod(float(gl_VertexID),2.)-t*10.,17.)-.29*mod(float(gl_VertexID),2.);',
      )
  }
  scene.add(rain)
  return {
    update(time: number, fog: T.Color, day: number, cloud: number, dir: T.Vector3, storm: boolean) {
      rain.visible = storm
      weather.uniforms.t.value = time
      weather.uniforms.cloud.value = cloud
      weather.uniforms.mist.value.copy(fog)
      weather.uniforms.blue.value.copy(C(0x0d1832)).lerp(C(0x568bca), day)
      weather.uniforms.sun.value.copy(dir).normalize()
    },
    dispose() {
      env.dispose()
    },
  }
}
function boot(el: HTMLDivElement, last: React.RefObject<Props>, error: () => void) {
  const canvas = el.querySelector('canvas')!,
    renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    })
  const s = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.08, 320)
  const low = last.current.quality === 'performance',
    ultra = last.current.quality === 'ultra',
    automatic = last.current.quality === 'auto'
  let mobile = innerWidth < 761 || innerHeight > innerWidth * 1.1
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = !low
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const fog = (s.fog = new T.Fog(0x839bb7, 25, 117))
  const sun = new T.DirectionalLight(),
    hemi = new T.HemisphereLight()
  sun.castShadow = !low
  const shadow = sun.shadow
  const res = ultra ? 2048 : mobile ? 1024 : 1536
  shadow.mapSize.set(res, res)
  Object.assign(shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 0.5, far: 87 })
  shadow.camera.updateProjectionMatrix()
  shadow.normalBias = 0.021
  shadow.bias = -0.0002
  shadow.radius = 2
  s.add(sun, sun.target, hemi)
  const skybox = sky(s)
  const site = makeDistrict(s, low)
  const house = makeVilla(s, low),
    anchors: Record<string, XYZ> = { ...house.anchors }
  let dirty = true,
    alive = true,
    n = 0,
    W = 0,
    H = 0
  const hardware = equipment(s, anchors, low, () => {
      dirty = true
      renderer.shadowMap.needsUpdate = true
    }),
    drawFlow = flows(s, anchors)
  anchors.house = [-1.6, 3.94, 1]
  anchors.industry = [35, 7, -21]
  anchors.home = anchors.house
  const focus = V(0, 0, 0),
    aim = focus.clone()
  let yaw = 0,
    tilt = 0,
    span = 1,
    tx = 0,
    ty = 0,
    sz = 0,
    cut = 0,
    open = 0,
    black = 0,
    sig = '',
    shade = '',
    stamp = 0,
    elapsed = 0,
    frameId = 0
  let start = true,
    old: Props | undefined,
    ratio = 1,
    drag = false,
    steps = 0
  function layout() {
    const w = el.clientWidth,
      h = el.clientHeight
    if (!w || !h) return
    mobile = w < 761 || h > w * 1.1
    if (w !== W || h !== H) {
      W = w
      H = h
      sig = ''
      ratio = low ? 0.83 : Math.min(Math.max(1.05, devicePixelRatio), ultra ? 2 : mobile ? 1.7 : 1.35)
      renderer.setPixelRatio(ratio)
      renderer.setSize(W, H, false)
      dirty = true
    }
  }
  const ro = new ResizeObserver(layout)
  ro.observe(el)
  layout()
  const touches = new Map<number, T.Vector2>()
  const pinch = () => {
    const [a, b] = Array.from(touches.values())
    return a.distanceTo(b)
  }
  let travel = 0
  function pause() {
    if (!drag) {
      drag = true
      tx = yaw
      ty = tilt
      sz = span
      aim.copy(focus)
    }
    dirty = true
  }
  function zoom(mult: number) {
    sz = clamp(sz * mult, 1.9, 81)
    dirty = true
  }
  const hit = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    const ray = new T.Raycaster()
    ray.setFromCamera(
      new T.Vector2(((e.clientX - rect.left) / W) * 2 - 1, 1 - ((e.clientY - rect.top) / H) * 2),
      camera,
    )
    for (const a of ray.intersectObjects(s.children, true)) {
      let p: T.Object3D | null = a.object,
        key = '',
        visible = true
      while (p) {
        visible = visible && p.visible
        if (!key && p.userData.hit) key = p.userData.hit
        p = p.parent
      }
      if (!visible || !key) continue
      const tile = a.instanceId != null ? a.object.userData.tiles?.[a.instanceId] : undefined
      last.current.pick(key, tile)
      return
    }
  }
  function pointer(e: PointerEvent) {
    const pt = touches.get(e.pointerId)
    if (e.type === 'pointerdown') {
      if (e.button !== 0) return
      travel = touches.size ? 25 : 0
      touches.set(e.pointerId, new T.Vector2(e.clientX, e.clientY))
      canvas.setPointerCapture(e.pointerId)
      pause()
    } else if (pt && e.type === 'pointermove') {
      const a = e.clientX - pt.x,
        b = e.clientY - pt.y,
        d = touches.size === 2 ? pinch() : 0
      pt.set(e.clientX, e.clientY)
      travel += Math.abs(a) + Math.abs(b)
      if (d > 0) zoom(d / Math.max(1, pinch()))
      else {
        tx -= a * 0.007
        ty = clamp(ty + b * 0.006, 0.104, 1.52)
      }
      dirty = true
    } else if (pt) {
      touches.delete(e.pointerId)
      if (e.type === 'pointerup' && travel < 8) hit(e)
    }
  }
  function wheel(e: WheelEvent) {
    e.preventDefault()
    pause()
    zoom(Math.exp(0.001 * e.deltaY))
  }
  function key(e: KeyboardEvent) {
    if (e.target !== canvas) return
    if (['+', '=', '-', 'Home', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key))
      e.preventDefault()
    else return
    pause()
    if (e.key === 'Home') sig = ''
    else if (e.key === '-' || e.key === '=' || e.key === '+') zoom(e.key === '-' ? 1.18 : 0.82)
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') tx += e.key === 'ArrowLeft' ? 0.3 : -0.3
    else ty = clamp(ty + (e.key === 'ArrowUp' ? 0.15 : -0.15), 0.104, 1.52)
  }
  const events = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'] as const
  events.forEach((e) => canvas.addEventListener(e, pointer))
  canvas.addEventListener('keydown', key)
  canvas.addEventListener('wheel', wheel, { passive: false })
  const lost = () => {
    alive = false
    error()
  }
  canvas.addEventListener('webglcontextlost', lost)
  const project = new T.Vector3()
  const update = (now: number) => {
    if (!alive) return
    frameId = requestAnimationFrame(update)
    if (document.hidden || !W || !H) return
    const p = last.current
    if (p !== old) {
      dirty = true
      old = p
    }
    const { frame: f, view, c, reset, weather, motion, paused } = p
    if (paused && !start) return
    if (!dirty && !motion) return
    if (stamp > 0 && now - stamp < (dirty ? 15 : low ? 52 : mobile ? 40 : 32)) return
    const delta = stamp === 0 ? 0.016 : (now - stamp) / 1000,
      dt = clamp(delta, 0.001, 0.083)
    if (automatic && stamp && delta > 0.092 && delta < 3 && ratio > 0.81 && ++steps > 5) {
      ratio = Math.max(0.8, ratio * 0.82)
      steps = 0
      renderer.setPixelRatio(ratio)
    }
    stamp = now
    if (motion) elapsed += dt
    const setup = [view, reset, mobile, p.cut].join(':')
    const wide = view === 'wide' || view === 'industry'
    const inGarage = view === 'ev' || view === 'battery'
    const cutTarget = +(p.cut || ['ev', 'battery', 'xray', 'cut'].includes(view))
    if (sig !== setup) {
      sig = setup
      drag = false
      const [center, a, b, width] = cameras[view]
      aim.set(...center)
      tx = yaw + Math.atan2(sin(a - yaw), cos(a - yaw))
      ty = b
      const available = mobile ? 0.447 : 0.626
      sz = Math.max(
        width * (mobile ? (view === 'cut' || view === 'xray' ? 0.88 : 0.81) : 1),
        (width * (view === 'roof' ? 0.53 : view === 'battery' ? 0.5 : 0.48) * W) / (H * available),
      )
      if (start) {
        yaw = tx
        tilt = ty
        span = sz
        focus.copy(aim)
        cut = cutTarget
        black = +!f.online
      }
    }
    const k = motion ? 1 - Math.exp(-dt * 7) : 1
    const ease = (v: number, to: number) => (Math.abs(v - to) < 0.001 ? to : v + (to - v) * k)
    yaw = ease(yaw, tx)
    tilt = ease(tilt, ty)
    span = ease(span, sz)
    focus.lerp(aim, k)
    cut = ease(cut, cutTarget)
    open = ease(open, +(view === 'battery'))
    black = ease(black, +!f.online)
    const centered = inGarage || view === 'roof' || view === 'cut' || view === 'xray'
    const x = mobile ? 0.5 : centered ? 0.627 : 0.588,
      y = mobile ? (H < 716 ? 0.433 : 0.449) : 0.514
    camera.fov = mobile ? 52 : 33
    camera.setViewOffset(W, H, W * (0.5 - x), H * (0.5 - y), W, H)
    const d = (span * H) / W / (2 * Math.tan((camera.fov * PI) / 360))
    camera.position
      .set(sin(yaw) * cos(tilt), sin(tilt), cos(yaw) * cos(tilt))
      .multiplyScalar(d)
      .add(focus)
    camera.position.y = Math.max(0.34, camera.position.y)
    camera.lookAt(focus)
    camera.updateMatrixWorld()
    const solarTime = solar(f.hour, weather),
      storm = weather === 'rain' || !f.online
    const night = 1 - T.MathUtils.smoothstep(f.sun, 0, 0.32)
    const dusk =
      night *
      (1 - T.MathUtils.smoothstep(Math.min(Math.abs(f.hour - 19.35), Math.abs(f.hour - 5)), 0.15, 2.4)) *
      (storm ? 0 : 1)
    const day = 1 - night
    const az = solarTime.azimuth,
      alt = 0.33 + solarTime.altitude * 0.84
    sun.target.position.set(view === 'industry' ? 35 : 0, 0, view === 'industry' ? -22 : 0)
    const dir = V(-sin(az) * cos(alt), sin(alt), cos(az + 0.25) * cos(alt)).normalize()
    sun.position.copy(dir).multiplyScalar(44).add(sun.target.position)
    const flash = motion && storm && !f.online ? Math.max(0, cos(elapsed * 1.5)) ** 230 * 0.42 : 0
    sun.color.copy(C(0x9abafe)).lerp(C(0xffaa64), dusk).lerp(C(0xffefd7), day)
    sun.intensity = 0.28 + solarTime.cloud * day * (1.9 + f.sun * 0.58) + dusk * 0.46 + flash
    hemi.color.copy(C(0xbdd6ff)).lerp(C(0xffe6d3), dusk * 0.25)
    hemi.groundColor.set(0x7d867b)
    hemi.intensity = 0.46 + 0.68 * day + 0.07 * dusk + flash
    s.environmentIntensity = 0.14 + 0.26 * day + 0.13 * dusk
    fog.color
      .copy(C(0x152440))
      .lerp(C(0x58729b), dusk)
      .lerp(C(storm ? 0x889daf : 0xc2d7e3), day)
    fog.near = wide ? d + 10 : Math.max(d, 21) + 3
    fog.far = wide ? d + 104 : d + 69
    skybox.update(elapsed, fog.color, day, 1 - solarTime.cloud, dir, storm)
    const power: Record<string, boolean> = {}
    for (const id of devices) power[id] = f.served[id] > 0.0001
    const cityLights = clamp(night + dusk * 0.15, 0, 1)
    house.update(cut, cityLights, power, elapsed, view === 'xray')
    site.update(cityLights, black, elapsed, wide)
    hardware.update(c, f, cut, view, p.showEV, open, view === 'roof')
    drawFlow(f, elapsed, view, p.showFlow)
    const shadowKey = [
      f.hour,
      f.online,
      Math.round(cut * 4),
      c.panels,
      c.tilt,
      c.direction,
      c.capacity,
      view,
      p.showEV,
      Math.round(open * 3),
    ].join(';')
    if (shadowKey !== shade) {
      shade = shadowKey
      renderer.shadowMap.needsUpdate = true
    }
    renderer.render(s, camera)
    if (start) {
      canvas.dataset.ready = 'true'
      start = false
    }
    const markers = el.querySelectorAll<HTMLButtonElement>('[data-point]')
    markers.forEach((b, i) => {
      const id = b.dataset.point!
      const anchor: XYZ =
        id === 'pv' ? [0.6, 4.35, -3.9] : id === 'battery' ? [5.88, 2.1, -4.18] : anchors[id]
      if (!anchor) return
      project.set(...anchor).project(camera)
      const x = (project.x + 1) * W * 0.5,
        y = (1 - project.y) * H * 0.5
      const mw = b.clientWidth / 2 + 6
      b.style.left = clamp(x, mw, W - mw) + 'px'
      b.style.top =
        clamp(y - 39, mobile ? Math.max(209, H * 0.257) : H * 0.264, H * (mobile ? 0.588 : 0.76)) + 'px'
      b.style.visibility =
        project.z > 1 || (i > 0 && (x < 0 || x > W || y < 0 || y > H)) ? 'hidden' : 'visible'
    })
    dirty =
      Math.abs(yaw - tx) +
        Math.abs(tilt - ty) +
        Math.abs(sz - span) +
        Math.abs(cutTarget - cut) +
        Math.abs(black - +!f.online) +
        Math.abs(open - +(view === 'battery')) +
        focus.distanceTo(aim) >
      0.001
  }
  frameId = requestAnimationFrame(update)
  return () => {
    alive = false
    cancelAnimationFrame(frameId)
    ro.disconnect()
    events.forEach((e) => canvas.removeEventListener(e, pointer))
    canvas.removeEventListener('wheel', wheel)
    canvas.removeEventListener('keydown', key)
    canvas.removeEventListener('webglcontextlost', lost)
    hardware.dispose()
    skybox.dispose()
    site.dispose()
    house.dispose()
    const freed = new Set<unknown>()
    function clean(x: { dispose: () => void }) {
      if (!freed.has(x)) {
        freed.add(x)
        x.dispose()
      }
    }
    s.traverse((o) => {
      if (o instanceof T.InstancedMesh) o.dispose()
      if (o instanceof T.Mesh || o instanceof T.Line || o instanceof T.Points) {
        clean(o.geometry)
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
          for (const val of Object.values(m)) if (val instanceof T.Texture) clean(val)
          clean(m)
        }
      }
    })
    shadow.dispose()
    renderer.dispose()
    // Quality changes reuse this canvas. Release only when it leaves the document.
    if (!canvas.isConnected) renderer.forceContextLoss()
    delete canvas.dataset.ready
  }
}
export default function Scene(props: Props) {
  const dom = useRef<HTMLDivElement>(null),
    last = useRef(props)
  last.current = props
  const [fallback, setFallback] = useState(false)
  useEffect(() => {
    setFallback(false)
    if (
      !dom
        .current!.querySelector('canvas')!
        .getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' })
    ) {
      setFallback(true)
      return
    }
    return boot(dom.current!, last, () => setFallback(true))
  }, [props.quality])
  const { en, view, pick, select, c, frame: f } = props
  const node =
    view === 'industry'
      ? 'industry'
      : view === 'wide'
        ? 'grid'
        : view === 'roof'
          ? 'pv'
          : view === 'home'
            ? 'house'
            : view === 'battery'
              ? 'battery'
              : view === 'ev'
                ? 'ev'
                : view === 'xray'
                  ? 'ems'
                  : select
  const Icon =
    node === 'industry'
      ? Factory
      : node === 'house'
        ? ScanLine
        : node === 'pv'
          ? Sun
          : node === 'battery'
            ? BatteryCharging
            : node === 'grid'
              ? Zap
              : node === 'ev'
                ? PlugZap
                : node === 'ems'
                  ? Activity
                  : Power
  const label =
    node === 'house'
      ? en
        ? 'Explore inside'
        : 'Zajrzyj do domu'
      : node === 'pv'
        ? c.panels.length + ' / 18'
        : node === 'industry'
          ? name('industry', en)
          : node === 'battery' && c.capacity
            ? Math.round((f.soc / c.capacity) * 100) + '%'
            : node === 'grid' && !f.online
              ? 'Blackout'
              : name(node, en) + ' · ' + kw(Math.abs(pointPower(node, f)))
  return (
    <div ref={dom} className={'eg-world' + (fallback ? ' eg-static' : '')}>
      <canvas
        tabIndex={0}
        aria-label={en ? '3D house. Use arrow keys, + and −.' : 'Dom 3D. Użyj strzałek, + i −.'}
      />
      {!fallback && (
        <button className="eg-target" data-point={node} onClick={() => pick(node)}>
          <Icon />
          <span>{label}</span>
        </button>
      )}
      {fallback && <Flat {...props} />}
    </div>
  )
}
