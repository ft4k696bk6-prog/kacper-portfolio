import { StaticMap } from './StaticMap'
const plates = [
  '/museum/layers/0.webp',
  '/museum/layers/1.webp',
  '/museum/layers/2.webp',
  '/museum/layers/3.webp',
  '/museum/layers/4.webp',
]
import { useEffect, useRef, useState } from 'react'
import * as T from 'three'
import { makeObject } from './object'
import { makeHall } from './hall'
import { makeModel } from './models'
import { makeGalaxy } from './galaxy'
import { nameFor, type Project, tx } from './registry'
import { dais, env, screen, panelStack, dispose, labStage } from './exhibit'
import type { LabFrame } from './Lab'

export type Mode = 'hall' | 'layers' | 'dna' | 'galaxy' | 'design' | 'code' | 'database' | 'api' | 'debug'
export type Stage = {
  p: Project
  mode: Mode
  edge: number
  selected: number
  spread: number
  hidden: number[]
  paused: boolean
  follow: boolean
  en: boolean
  frame: LabFrame | null
  reset: number
  zoom: number
  quality: string
  motion: boolean
  image: string
  ratio: number
  pan: boolean
  pick: (key: string) => void
  category: string
  tech: string
  query: string
}
const { sin, cos, min, max } = Math
const clamp = T.MathUtils.clamp
type Exhibit = { group: T.Group; dispose: () => void; update: (t: number, pan?: boolean) => void }
function mount(canvas: HTMLCanvasElement, ref: { current: Stage }, fail: () => void) {
  const quality = ref.current.quality,
    low = quality === 'Performance'
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.06
  const s = new T.Scene(),
    camera = new T.PerspectiveCamera(38, 1, 0.1, 115),
    cast = new T.Raycaster()
  const environment = env()
  s.environment = environment
  s.environmentIntensity = 0.98
  const bg = new T.Color('#141c20'),
    space = new T.Color('#030811'),
    fog = new T.FogExp2(0x182125, 0.026)
  const hall = makeHall(low),
    base = dais(),
    rack = new T.Group()
  s.add(hall.group, base, rack)
  const light = (color: number, intensity: number, x: number, y: number, z: number) => {
    const d = new T.DirectionalLight(color, intensity)
    d.position.set(x, y, z)
    s.add(d)
  }
  s.add(new T.HemisphereLight(0xd4e5f7, 0xc0ae9a, 0.84))
  light(0xffffff, 2.45, -4, 7, 5)
  light(0xa5ddff, 2.1, 5, 4, -4)
  light(0xffedce, 0.75, 1, 1, 8)
  const trail = new T.Mesh(
    new T.SphereGeometry(0.083, 12, 8),
    new T.MeshBasicMaterial({ color: '#a7fff5', toneMapped: false }),
  )
  rack.add(trail)
  let stack: ReturnType<typeof makeObject> | ReturnType<typeof panelStack> | null = null,
    model: Exhibit | null = null
  let lab: ReturnType<typeof labStage> | null = null,
    map: ReturnType<typeof makeGalaxy> | null = null
  let exhibitLoad: AbortController | undefined
  let generation = 0,
    live = true,
    raf = 0,
    W = 0,
    H = 0,
    dpr = 1,
    mobile = false,
    prev: Stage | undefined,
    key = '',
    view = '',
    event: LabFrame | null = null
  let dragX = 0,
    dragY = 0,
    magnify = 1,
    yaw = 0.413,
    pitch = 0.38,
    range = 12.8,
    atX = 0.65,
    atY = 0.466,
    diameter = 8,
    target = new T.Vector3(),
    look = target.clone(),
    time = 0,
    last = 0,
    appear = 0,
    spacing = 0.7,
    cursor = 0,
    stageTime = 0,
    woke = true,
    slow = 0,
    dirty = 8,
    tracking = false,
    paused = false
  const touch = new Map<number, T.Vector2>()
  let travel = 0
  function clear() {
    generation++
    exhibitLoad?.abort()
    exhibitLoad = undefined
    for (const m of [model, stack, map, lab])
      if (m) {
        m.group.removeFromParent()
        m.dispose()
      }
    stack = model = map = lab = null
  }
  function resized() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h || (w === W && h === H)) return
    W = w
    H = h
    mobile = w <= 900 && h >= w
    dpr = low ? 0.84 : min(max(1, devicePixelRatio), quality === 'Ultra' ? 2 : mobile ? 1.68 : 1.45)
    renderer.setPixelRatio(dpr)
    renderer.setSize(W, H, false)
    dirty = 10
    view = ''
  }
  const observer = new ResizeObserver(resized)
  observer.observe(canvas)
  resized()
  const ray = (x: number, y: number) => {
    const bounds = canvas.getBoundingClientRect()
    cast.setFromCamera(new T.Vector2(((x - bounds.x) * 2) / W - 1, 1 - ((y - bounds.y) * 2) / H), camera)
    const p = ref.current
    if (map) {
      const id = map.pick(cast)
      if (id) p.pick(id)
      return
    }
    if (lab && event) {
      const c = lab.cards.find((card) => cast.intersectObject(card, true).length)
      if (c) event.onPick(c.userData.key)
      return
    }
    if (stack) {
      const o = cast.intersectObjects(
        stack.group.children.filter((a) => a.visible),
        true,
      )[0]
      if (o?.object.name.startsWith('bridge') && p.mode === 'layers') {
        const index = Number(o.object.name.slice(6))
        p.pick('edge:' + (p.p.id === 'b-crm' ? p.p.layers.length - 2 - index : index))
        return
      }
      if (o) {
        let node: T.Object3D = o.object
        while (node.parent && node.parent !== stack.group) node = node.parent
        const id = stack.layers.indexOf(node as T.Group)
        if (id !== -1) p.pick(p.mode === 'layers' ? 'layer:' + id : 'exhibit')
      }
    } else if (model && cast.intersectObject(model.group, true).length) p.pick('exhibit')
  }
  const pinch = () => {
    const [a, b] = [...touch.values()]
    return a.distanceTo(b)
  }
  function input(e: PointerEvent) {
    const pt = touch.get(e.pointerId)
    if (e.type === 'pointerdown') {
      if (e.button) return
      canvas.setPointerCapture(e.pointerId)
      touch.set(e.pointerId, new T.Vector2(e.clientX, e.clientY))
      travel = touch.size > 1 ? 35 : 0
    } else if (pt && e.type === 'pointermove') {
      const prev = touch.size === 2 ? pinch() : 0,
        dx = e.clientX - pt.x,
        dy = e.clientY - pt.y
      travel += Math.hypot(dx, dy)
      pt.set(e.clientX, e.clientY)
      if (prev) magnify = clamp((magnify * prev) / max(1, pinch()), 0.45, 1.36)
      else {
        dragX -= dx * 0.006
        dragY = clamp(dragY + dy * 0.004, -0.51, 1.07)
      }
      dirty = 7
    } else if (pt) {
      touch.delete(e.pointerId)
      if (e.type === 'pointerup' && travel < 7) ray(e.clientX, e.clientY)
    }
  }
  function wheel(e: WheelEvent) {
    e.preventDefault()
    magnify = clamp(magnify * Math.exp(0.001 * e.deltaY), 0.45, 1.36)
    dirty = 6
  }
  function keys(e: KeyboardEvent) {
    const dir = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '-', '+', '='].indexOf(e.key)
    if (dir < 0) return
    e.preventDefault()
    dirty = 8
    if (dir < 2) dragX += dir ? 0.2 : -0.2
    else if (dir < 4) dragY += dir === 2 ? 0.14 : -0.14
    else magnify = clamp(magnify * (dir === 4 ? 1.1 : 0.88), 0.45, 1.36)
  }
  const events = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'] as const
  events.forEach((id) => canvas.addEventListener(id, input))
  canvas.addEventListener('keydown', keys)
  canvas.addEventListener('wheel', wheel)
  function lost() {
    live = false
    fail()
  }
  canvas.addEventListener('webglcontextlost', lost)
  function step(now: number) {
    if (!live) return
    raf = requestAnimationFrame(step)
    if (document.hidden || W === 0 || H === 0 || (!woke && document.querySelector('dialog[open]'))) return
    const p = ref.current
    if (prev !== p) dirty = 10
    if (!dirty && (!p.motion || p.paused)) return
    if (!woke && now - last < (dirty ? 14 : low ? 52 : mobile ? 34 : 27)) return
    const dt = min(0.085, (now - last) / 1000)
    if (now - last > 71 && now - last < 1400 && quality === 'Auto' && dpr > 0.86 && ++slow >= 12) {
      dpr = max(0.85, dpr * 0.84)
      renderer.setPixelRatio(dpr)
      slow = 0
    }
    last = now
    prev = p
    paused = p.paused
    const graph = p.mode === 'dna' || p.mode === 'galaxy',
      panel = ['code', 'database', 'debug', 'api'].includes(p.mode)
    const detail = p.mode === 'layers',
      design = p.mode === 'design',
      crm = p.p.id === 'b-crm',
      bid = graph
        ? 'graph'
        : panel
          ? 'lab'
          : design
            ? 'design'
            : crm
              ? 'crm'
              : detail
                ? 'exploded'
                : 'exhibit'
    const k = [
      p.p.id,
      bid,
      p.en,
      design ? p.image : '',
      p.ratio,
      graph ? p.mode + p.tech + p.category + p.query : '',
    ].join('|')
    if (k !== key || (panel && event !== p.frame)) {
      const same = k === key
      clear()
      key = k
      event = p.frame
      if (!same) {
        appear = p.motion && !woke && !panel ? 0 : 1
        cursor = 0
      }
      const gen = generation
      const repaint = () => (dirty = 8)
      if (graph) {
        map = makeGalaxy({
          project: p.p.id,
          tech: p.tech,
          category: p.category,
          query: p.query,
          en: p.en,
          low,
          projectMode: p.mode === 'dna',
        })
        rack.add(map.group)
      } else if (panel) {
        if (p.frame) {
          lab = labStage(p.frame)
          rack.add(lab.group)
          stageTime = time
        }
      } else if (!design && (crm || detail)) {
        stack = crm ? makeObject(low) : panelStack(p.p, p.en)
        if (crm) stack.layers.reverse()
        rack.add(stack.group)
      } else if (!design && ['starcars', 'cardevo', 'energy', 'b-ai'].includes(p.p.id)) {
        const show = (m: Exhibit) => {
          if (!live || gen !== generation) {
            m.dispose()
            return
          }
          model = m
          rack.add(m.group)
          repaint()
        }
        exhibitLoad = new AbortController()
        makeModel(p.p.id as Parameters<typeof makeModel>[0], low, exhibitLoad.signal)
          .then(show)
          .catch(() => {
            if (live && gen === generation) show(screen(p.p, p.image, 0, repaint))
          })
      } else {
        model = screen(p.p, p.image, design ? p.ratio : 0, repaint)
        rack.add(model.group)
      }
    }
    const v = [p.p.id, p.mode, p.selected, p.reset, p.zoom].join('.')
    if (view !== v) {
      view = v
      dragX = dragY = 0
      magnify = 1
      dirty = 10
    }
    if (!p.paused && p.motion) {
      time += dt
      appear = min(1, appear + dt * 1.7)
    } else if (!p.motion) appear = 1
    const ease = (a: number, b: number, q = 7) =>
      !p.motion || woke ? b : a + (b - a) * (1 - Math.exp(-dt * q))
    const progressing = p.follow && detail
    if (!tracking && progressing) cursor = 0
    tracking = progressing
    const lCount = p.p.layers.length
    if (progressing) {
      if (p.edge >= 0) cursor = p.edge + (p.motion ? (time * 0.6) % 1 : 0.5)
      else if (!paused && p.motion) cursor = (cursor + dt * 0.88) % Math.max(1, lCount - 1)
      else if (!p.motion) cursor = 0.5
    }
    const m = 1 - (1 - appear) ** 3
    const aim = detail ? min(1.02, 4.52 / max(1, lCount - 1)) : 0
    if (!paused || !detail) spacing = ease(spacing, detail ? 0.38 + (aim - 0.38) * p.spread : 0.698, 4.8)
    const selected = detail ? p.selected : -1,
      focused = selected >= 0 && !p.hidden.includes(selected) && !progressing
    const yAt = (i: number) => ((lCount - 1) / 2 - i) * spacing
    if (stack) {
      stack.layers.forEach((g, i) => {
        g.visible = !detail || !p.hidden.includes(i)
        g.position.y = yAt(i)
      })
      // Reversed UI numbering maps to the physical stack's bottom-up connector indices.
      if (crm) {
        stack.layers.reverse()
        stack.update(time, p.spread, focused ? lCount - 1 - selected : -1)
        stack.layers.reverse()
      } else stack.update(time, p.spread, selected)
    }
    const a = Math.floor(cursor)
    trail.visible = progressing && !p.hidden.includes(a) && !p.hidden.includes(a + 1)
    trail.position.set(crm ? 1.53 : 1.65, yAt(cursor), crm ? 1.19 : 1.16)
    if (model) model.update(time, design && p.pan && p.motion)
    if (design && model) model.group.rotation.y = p.pan && p.motion ? 0.26 * Math.sin(time * 0.82) : 0
    const follow = lab?.update(p.motion ? time - stageTime : 1000)
    if (map) map.update(time)
    s.background = graph ? space : bg
    s.fog = graph ? null : fog
    hall.group.visible = base.visible = !graph
    if (!graph) hall.update(time)
    const orient = graph ? 0 : panel ? 0.02 : design ? 0.05 : p.p.id === 'cardevo' && !detail ? 0.12 : 0.413
    const vertical = graph
      ? 0
      : panel
        ? 0.13
        : design
          ? 0.04
          : focused
            ? 0.158
            : detail
              ? 0.218
              : crm
                ? 0.373
                : 0.265
    const hPanel = panel && mobile
    const clip = graph || panel
    yaw = ease(
      yaw,
      orient +
        (clip ? clamp(dragX, -0.94, 0.94) : dragX) +
        0.22 * (1 - m) +
        (!paused && !detail && !design && !clip ? 0.045 * sin(time * 0.27) : 0),
    )
    pitch = ease(pitch, clamp(vertical + dragY, -0.12, clip ? 0.8 : 1.16))
    const span = graph
      ? 8.85
      : panel
        ? 7.34
        : design
          ? 6.6
          : focused || p.edge >= 0
            ? 5.36
            : detail
              ? 8.45
              : crm
                ? 7.84
                : 7.55
    const appWidth = mobile ? W : panel ? W - min(0.44 * W, 620) : W * (graph ? 0.65 : 0.623)
    const spaceH = mobile
      ? panel
        ? H * 0.257
        : detail
          ? H * 0.387
          : H * 0.523
      : H * (panel ? 0.71 : graph ? 0.773 : 1)
    const width = graph ? 9.5 : panel ? 8 : design ? 6.2 : crm ? 5.56 : 6.14
    const z = Math.max(
      span * (H / spaceH) * (mobile ? 0.84 : panel ? 0.89 : graph ? 0.9 : 1),
      ((width * H) / appWidth) * (mobile ? 1.025 : 1),
    )
    const size = clamp(magnify * p.zoom, 0.435, 1.44)
    diameter = ease(diameter, z * size)
    atX = ease(atX, mobile ? 0.5 : panel ? 1 - appWidth / (2 * W) : graph ? 0.656 : 0.65)
    atY = ease(
      atY,
      mobile
        ? hPanel
          ? 0.225
          : detail
            ? 0.318
            : graph
              ? 0.395
              : 0.405
        : panel
          ? 0.487
          : graph
            ? 0.49
            : 0.458,
    )
    target.set(
      0,
      focused
        ? yAt(selected)
        : progressing
          ? p.edge >= 0
            ? yAt(p.edge + 0.5) * 0.81
            : yAt(cursor) * 0.59
          : panel && follow
            ? follow.y * 0.32
            : 0,
      0,
    )
    if (panel && follow) target.x = follow.x * 0.21
    look.lerp(target, p.motion && !woke ? 1 - Math.exp(-dt * 6.6) : 1)
    rack.position.y = -(1 - m) * 1.3 + (clip || design || detail ? 0 : sin(time * 0.88) * 0.036)
    rack.scale.setScalar(0.78 + m * 0.22)
    camera.fov = (360 / Math.PI) * Math.atan(diameter / (range * 2))
    camera.setViewOffset(W, H, W * (0.5 - atX), H * (0.5 - atY), W, H)
    camera.position
      .set(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch))
      .multiplyScalar(range)
      .add(look)
    camera.position.y = max(-2.39, camera.position.y)
    camera.lookAt(look)
    camera.updateMatrixWorld()
    renderer.render(s, camera)
    if (model || map || lab || stack) canvas.dataset.exhibit = p.p.id
    else delete canvas.dataset.exhibit
    if (woke) {
      woke = false
      canvas.dataset.ready = 'true'
    }
    dirty = p.motion ? max(0, dirty - 1) : 0
  }
  raf = requestAnimationFrame(step)
  return () => {
    live = false
    observer.disconnect()
    cancelAnimationFrame(raf)
    events.forEach((id) => canvas.removeEventListener(id, input))
    canvas.removeEventListener('keydown', keys)
    canvas.removeEventListener('wheel', wheel)
    canvas.removeEventListener('webglcontextlost', lost)
    clear()
    hall.dispose()
    dispose(base)
    dispose(trail)
    environment.dispose()
    renderer.dispose()
    // Quality changes reuse this canvas. Release only when it leaves the document.
    if (!canvas.isConnected) renderer.forceContextLoss()
  }
}
export default function Scene(props: Stage) {
  const r = useRef(props),
    c = useRef<HTMLCanvasElement>(null)
  r.current = props
  const [flat, fail] = useState(false)
  useEffect(() => {
    if (!c.current?.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' })) {
      fail(true)
      return
    }
    try {
      return mount(c.current, r, () => fail(true))
    } catch {
      fail(true)
    }
  }, [props.quality])
  return (
    <>
      <canvas
        className="mu-canvas"
        ref={c}
        tabIndex={flat ? -1 : 0}
        aria-label={tx('Obrót eksponatu · strzałki, + / −~Rotate exhibit · arrows, + / −', props.en)}
      />
      {flat && (
        <section
          className={'mu-flat f-' + props.mode}
          data-device={props.ratio}
          data-pan={props.motion && props.pan}
        >
          {props.mode === 'dna' || props.mode === 'galaxy' ? (
            <StaticMap {...props} />
          ) : props.p.id === 'b-crm' && props.mode === 'layers' ? (
            <div className="mu-cutaway" style={{ '--sep': props.spread } as React.CSSProperties}>
              {props.p.layers.map(
                (l, i) =>
                  !props.hidden.includes(i) && (
                    <button
                      aria-label={tx(l.title, props.en)}
                      key={i}
                      style={{ '--i': i, zIndex: 6 - i } as React.CSSProperties}
                      aria-pressed={
                        props.selected === i ||
                        (props.edge >= 0 && (i === props.edge || i === props.edge + 1))
                      }
                      onClick={() => props.pick('layer:' + i)}
                    >
                      <img alt="" src={plates[i]} />
                    </button>
                  ),
              )}
            </div>
          ) : props.frame && ['api', 'debug', 'code', 'database'].includes(props.mode) ? (
            props.frame.items.map((o) => (
              <button key={o.id} onClick={() => props.frame?.onPick(o.id)}>
                {o.title}
              </button>
            ))
          ) : props.mode === 'layers' ? (
            props.p.layers.map(
              (l, i) =>
                !props.hidden.includes(i) && (
                  <button
                    key={i}
                    aria-pressed={props.selected === i}
                    style={{ '--sep': props.spread } as React.CSSProperties}
                    onClick={() => props.pick('layer:' + i)}
                  >
                    {tx(l.title, props.en)}
                  </button>
                ),
            )
          ) : !['b-crm', 'cardevo', 'starcars', 'energy', 'b-ai'].includes(props.p.id) ||
            props.mode === 'design' ? (
            <button onClick={() => props.pick('exhibit')}>
              {props.image ? <img src={props.image} alt={props.p.name} /> : props.p.name}
            </button>
          ) : (
            <button
              aria-label={nameFor(props.p, props.en)}
              className="flat-core"
              onClick={() => props.pick('exhibit')}
            />
          )}
        </section>
      )}
    </>
  )
}
