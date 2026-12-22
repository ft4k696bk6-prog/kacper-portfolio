// The same CPU projection runs on phones with WebGL disabled. Only points
// are painted, including at the endpoints of a morph and in reduced motion.
import { Euler } from 'three/src/math/Euler.js'
import { Quaternion } from 'three/src/math/Quaternion.js'
import { Vector3 } from 'three/src/math/Vector3.js'
import { createShape, limit, orbit, symbolShape, type Shape } from './geometry'
import { flow, kindOf, samePose, tintOf, type Pose } from './poses'
import { signalNames, signals, type Signal } from './signals'

const { PI, min, max, sin, cos, abs } = Math
const clamp = (x: number) => min(1, max(0, x))
const smooth = (x: number) => x * x * (3 - 2 * x)
// Updating the bitmap during a ResizeObserver delivery invalidates intrinsic
// sizing in WebKit. It can happen as the static map gives way to its canvas.
export function observeCanvas(canvas:HTMLCanvasElement,paint:()=>void) {
  let pending=0
  const observer=new ResizeObserver(()=>{
    if(!pending)pending=requestAnimationFrame(()=>{
      pending=0
      if(canvas.isConnected)paint()
    })
  })
  observer.observe(canvas)
  return ()=>{observer.disconnect();cancelAnimationFrame(pending)}
}

const palettes = {
  ice: ['#376bfd', '#538efd', '#75baff', '#a4d5ff', '#e4f6ff'],
  lilac: ['#6748e9', '#8365fc', '#b08bff', '#d2bdff', '#faf3ff'],
  gold: ['#ed6f2c', '#ff9b40', '#ffbd64', '#ffdb91', '#fff9e0'],
  rose: ['#bd2b77', '#f54996', '#ff76b3', '#ffadd8', '#fff0f8'],
  coral: ['#ed3a37', '#ff574e', '#ff8966', '#ffb28e', '#fff2db'],
  mint: ['#108bc5', '#16bbd1', '#43e7cf', '#86ffed', '#ddfff9'],
}
const idle: Signal[] = ['brain', 'infinity', 'bulb', 'globe', 'heart', 'atom', 'cube', 'knot', 'dna', 'rocket']
const highlights: Signal[] = ['bulb', 'cube', 'infinity', 'box', 'chart']
const spring = Float32Array.from({ length: limit }, (_, i) => (Math.sin((i + 1) * 127.1) + 1) * .5)
const starts = Float32Array.from({ length: limit }, (_, i) => ((i * 331) % 71) / 71)
const fuzz = Float32Array.from({ length: limit }, (_, i) => Math.cos(i * 83.97))

export function mountProjector(canvas: HTMLCanvasElement, button: HTMLElement, still: boolean,
  notify: (name: Pose) => void, preview = false) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  // The portfolio link inherits drag, keyboard and activation from its tile group.
  const linked = button.tagName === 'A'
  const cycle = linked ? highlights : idle
  const camera = new Quaternion()
  const euler = new Euler()
  const v = new Vector3()
  const cache = new Map<string, Shape>()
  const put = (key: string, value: Shape) => {
    if (cache.size >= 12) cache.delete(cache.keys().next().value!)
    cache.set(key, value)
    return value
  }
  let cue: Pose = 'orbit', current: Pose = 'orbit', requested: Pose = 'orbit'
  let shape = put('orbit', createShape('orbit'))
  const previous = new Float32Array(limit * 3)
  const positions = new Float32Array(limit * 3)
  const brightness = new Float32Array(limit)
  const priorLight = new Float32Array(limit)
  const screen = new Float32Array(limit * 3)
  const sizes = new Float32Array(limit)
  const layers = new Int8Array(limit)
  const front = new Float32Array(40 * 40)
  const offset = new Float32Array(limit * 3)
  const velocity = new Float32Array(limit * 3)
  let pointerX = 0, pointerY = 0, force = 0, drift = 0, delta = 0, turn = 0
  let time = 0, last = 0, frame = 0, progress = 1, visible = true
  let dx = 0, dy = 0, pitch = 0, yaw = 0, roll = 0, twist = 0, holding = false
  let width = 0, manual = -1, idleIndex = 0, next = linked ? 6.4 : 11
  let enter = false, pointer = -1, startX = 0, startY = 0, dragged = false
  let before = 0, count = 0, changed = 0, disposed = false

  function paint() {
    if (!ctx || !width) return
    const radius = width * .432
    const kind = kindOf(current)
    const ring = kind === 'orbit', brain = kind === 'brain', torch = kind === 'torch'
    const solid = shape.surface > 0 || kind === 'heart' || kind === 'chart' || kind === 'box'
    const icon = solid || (typeof current === 'string' ? !!signals[current][3] : kind !== 'flow')
    const tilted = icon && !solid
    if (ring) orbit(shape, time)
    const colours = palettes[tintOf(current)]
    const lift = sin(PI * smooth(progress))
    const spin = !icon && !brain && !ring && kind !== 'infinity' && kind !== 'dna'
    const amplitude = icon ? .13 : brain ? .34 : .17
    const age = max(0, time - changed - .44)
    const shake = kind === 'alert' ? .17 * sin(age * 21) * Math.exp(-age * 2.8) : 0
    const sweep = torch ? .26 * sin(time * 2.26) : 0
    const pulse = .5 + .5 * sin(time * 4.25)
    const beat = kind === 'heart' ? .085 * max(0, sin(time * 5.2)) ** 4 + .045 * max(0, sin(time * 5.2 - 1.28)) ** 6 : 0
    camera.setFromEuler(euler.set(
      (tilted ? .48 * Math.tanh(pitch * 2) : pitch) + .064 * sin(time * .65) + (solid ? -.14 : 0),
      (tilted ? .60 * Math.tanh((yaw + turn) * 1.65) : yaw + turn) + amplitude * sin(time * .76)
        + (spin ? .38 * sin(time * .36) : solid ? .20 : 0),
      (tilted ? .18 * Math.tanh(roll * 3) : roll * .36) + .036 * sin(time * .64) + lift * .34 + shake + sweep,
    ))
    const distance = ring || brain ? 8.5 : 6.2
    // View direction in object space. Light the rims of surfaces of
    // revolution in the current view, even after turning them through 90°.
    const vx = 2 * (camera.x * camera.z - camera.w * camera.y)
    const vy = 2 * (camera.y * camera.z + camera.w * camera.x)
    const horizontal = torch ? (vx + vy) * Math.SQRT1_2 : vx
    const vz = 1 - 2 * (camera.x ** 2 + camera.y ** 2)
    const damping = Math.exp(-8 * delta)
    const dest = shape.points
    count = progress === 1 ? shape.count : max(shape.count, before)
    if (brain) front.fill(-2)
    for (let i = 0; i < count; i++) {
      const n = i * 3
      if (progress === 1) {
        v.fromArray(dest, n)
        brightness[i] = shape.light[i]
      } else {
        // Match large and small clouds in either direction. Surplus particles
        // travel to a real destination while gently appearing or disappearing.
        const f = smooth(clamp((progress - starts[i] * .18) / .82))
        const scatter = 4 * f * (1 - f) * .22
        const src = (i % (before || 1)) * 3
        const dst = (i % (shape.count || 1)) * 3
        v.set(previous[src] + (dest[dst] - previous[src]) * f + scatter * fuzz[i],
          previous[src + 1] + (dest[dst + 1] - previous[src + 1]) * f + scatter * (spring[i] - .5) * 2,
          previous[src + 2] + (dest[dst + 2] - previous[src + 2]) * f + scatter * (starts[i] - .5) * 3)
        brightness[i] = (i < before ? priorLight[i] * (1 - f) : 0) + (i < shape.count ? shape.light[i] * f : 0)
      }
      v.toArray(positions, n)
      if (i < shape.surface) {
        const x = torch ? (v.x + v.y) * Math.SQRT1_2 : v.x
        const across = x * vz - v.z * horizontal
        const edge = min(1, across * across / max(.0001, x * x + v.z * v.z))
        brightness[i] += .96 * edge ** 4 * smooth(progress)
      }
      if (torch && i >= shape.accent) {
        const sweep = sin(i * .15 + time * 3.8) * .018
        v.x += sweep
        v.y -= sweep
        brightness[i] *= .92 + .34 * sin(time * 6.4 - (v.x - v.y) * 9)
      } else if (kind === 'cup' && i >= shape.accent) {
        v.x += .048 * sin(v.y * 11 + time * 3)
        v.y -= .044 * sin(i * .145 - time * 2.4)
      } else if (kind === 'chart' && v.y < .57) {
        const h = .90 + .10 * cos(time * 3 + Math.round(v.x * 2) * 2.1)
        v.y = .49 - (.49 - v.y) * h
      } else if (kind === 'bulb') {
        const ray = v.y < .33 && abs(v.x) > .57
        if (ray) v.multiplyScalar(.95 + .09 * pulse)
        brightness[i] *= (ray ? .6 : .88) + (ray ? .7 : .33) * pulse
      } else if (kind === 'rocket') {
        v.x += .048 * sin(time * 2.32)
        v.y -= .048 * sin(time * 2.32)
      } else if (kind === 'flow' || kind === 'infinity' || kind === 'sketch') {
        v.z += .074 * sin(time * 1.83 + v.x * 4 + v.y * 3)
      }
      v.applyQuaternion(camera)
      // Damped 3D springs tether each particle to its own moving target.
      // The hit test runs in camera space, including during a morph.
      if (drift > .001 && delta) {
        const rx = v.x + offset[n] - pointerX, ry = v.y + offset[n + 1] - pointerY
        const d = rx * rx + ry * ry
        const push = force * max(0, 1 - d / (.21 + force * .47)) ** 2 * (.57 + starts[i])
        if (push) {
          velocity[n] += (rx * 3 + .24 * fuzz[i]) * push
          velocity[n + 1] += (ry * 3 + .45 * (spring[i] - .5)) * push
          velocity[n + 2] += (starts[i] - .4) * push * 2
        }
        for (let k = n; k < n + 3; k++) {
          velocity[k] = (velocity[k] - offset[k] * 83 * delta) * damping
          offset[k] += velocity[k] * delta
        }
        v.x += offset[n]
        v.y += offset[n + 1]
        v.z += offset[n + 2]
      }
      const scale = distance / (distance - v.z) * radius * (1 + beat)
      screen[n] = v.x * scale
      screen[n + 1] = v.y * scale
      screen[n + 2] = v.z
      if (brain) {
        const slot = cell(screen[n] / radius, screen[n + 1] / radius)
        front[slot] = max(front[slot], v.z)
      }
    }
    const size = max(.60, .27 + radius * (brain ? .0117 : icon ? .0108 : ring ? .0097 : .0092))
    const density = width >= 175 ? 1 : max(.21, (width / 175) ** 1.45)
    const thin = width < 150 && icon
    for (let i = 0; i < count; i++) {
      const n = i * 3
      const x = screen[n] / radius, y = screen[n + 1] / radius, z = screen[n + 2]
      // Retain every primary bead on small icons. Thin secondary layers and
      // dense bodies deterministically so individual dots do not flicker.
      let strength = brightness[i]
      if ((!icon || solid) && (!brain || strength < .8) && strength < 1.18 && starts[i] > density) strength *= max(0, 1 - progress * 1.3)
      if (thin && strength < .86 && starts[i] > density) strength *= 1 - progress * .89
      if (brain) {
        const depth = front[cell(x, y)] - z
        strength *= 1 - progress * smooth(clamp((depth - .065) * 4.8))
        const wave = cos(y * 4 + abs(x) * 4 - time * 3.45)
        strength *= .99 + .40 * max(0, wave) ** 6
      }
      const ripple = .5 + .5 * cos(x * 3.1 - y * 4.75 - time * 2.45 + fuzz[i] * .73)
      const intensity = strength * (.76 + .29 * ripple + .27 * z + .18 * spring[i])
      layers[i] = intensity < .12 ? -1 : intensity < .44 ? 0 : intensity < .74 ? 1
        : intensity < .98 ? 2 : intensity < 1.24 ? 3 : 4
      sizes[i] = size * (.42 + .48 * min(1.38, intensity) + .21 * starts[i])
    }
    ctx.clearRect(-width / 2, -width / 2, width, width)
    // Five batches of unconnected circles, plus sparse soft halos.
    for (let pass = 0; pass < 5; pass++) {
      ctx.fillStyle = colours[pass]
      ctx.globalAlpha = [.38, .68, .87, .96, 1][pass]
      ctx.beginPath()
      for (let i = 0; i < count; i++) {
        if (layers[i] !== pass) continue
        const x = screen[i * 3], y = screen[i * 3 + 1], r = sizes[i]
        ctx.moveTo(x + r, y)
        ctx.arc(x, y, r, 0, PI * 2)
      }
      ctx.fill()
    }
    ctx.fillStyle = colours[3]
    ctx.globalAlpha = .15
    ctx.beginPath()
    for (let i = 0; i < count; i++) {
      if (layers[i] < 4 || starts[i] < .81) continue
      const x = screen[i * 3], y = screen[i * 3 + 1], r = sizes[i] * 2.25
      ctx.moveTo(x + r, y)
      ctx.arc(x, y, r, 0, PI * 2)
    }
    ctx.fill()
    ctx.globalAlpha = 1
    if (!canvas.dataset.ready) canvas.dataset.ready = 'true'
  }

  function cell(x: number, y: number) {
    return min(39, max(0, Math.floor(20 + y * 16))) * 40 + min(39, max(0, Math.floor(20 + x * 16)))
  }

  function install(name: Pose, built: Shape) {
    if (disposed) return
    previous.set(positions)
    priorLight.set(brightness)
    before = count
    current = name
    shape = built
    changed = time
    progress = still || !count ? 1 : 0
    notify(name)
    if (still) paint()
  }
  function display(name: Pose) {
    if (samePose(name, requested)) return
    requested = name
    if (samePose(name, current)) return
    if (typeof name !== 'string' && name.kind === 'glyph') {
      const cached = cache.get(name.symbol)
      if (cached) return install(name, cached)
      void symbolShape(name.symbol).then(built => {
        if (!disposed && requested === name) install(name, put(name.symbol, built))
      }).catch(() => {
        if (!disposed && requested === name) {
          const fallback = flow(name.symbol)
          install(fallback, createShape(fallback))
        }
      })
      return
    }
    const built = typeof name === 'string' ? cache.get(name) || put(name, createShape(name)) : createShape(name)
    install(name, built)
  }
  function tick(now: number) {
    if (now - last >= 1000 / 30 - 1.5) {
      // A slow frame must not stretch the portfolio's idle sequence.
      // Keep spring integration bounded independently of the visible clock.
      const elapsed = (now - last) / 1000
      const dt = min(.065, elapsed)
      const advance = linked ? min(.5, elapsed) : dt
      delta = dt
      time += advance
      last = now
      if (!holding && !preview && time > manual) {
        if (cue !== 'orbit') display(cue)
        else if (time > next) {
          if (current === 'orbit') {
            display(cycle[idleIndex++ % cycle.length])
            next = time + 4.7
          } else {
            display('orbit')
            next = time + (linked ? 8.5 : 13.4)
          }
        }
      }
      const rate = min(1, dt * (holding ? 14 : 5))
      yaw += (dx - yaw) * rate
      pitch += (dy - pitch) * rate
      roll += (twist - roll) * rate
      if (!holding) twist *= .928
      progress = min(1, progress + min(.22, advance) / .66)
      paint()
      delta = 0
      force *= Math.exp(-9 * dt)
      if (drift > .001) {
        drift *= Math.exp(-4.2 * dt)
        if (drift <= .001) { offset.fill(0); velocity.fill(0) }
      }
    }
    frame = requestAnimationFrame(tick)
  }
  function resume() {
    cancelAnimationFrame(frame)
    if (visible && !document.hidden && !still) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }
  const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume() })
  const stopResize = observeCanvas(canvas, () => {
    width = canvas.clientWidth
    if (!width) return
    const pixels = Math.round(width * min(2.5, max(1.5, devicePixelRatio)))
    if(canvas.width!==pixels||canvas.height!==pixels)canvas.width = canvas.height = pixels
    ctx.setTransform(pixels / width, 0, 0, pixels / width, pixels / 2, pixels / 2)
    paint()
  })
  function choose(name: Pose) {
    display(name)
    manual = typeof name === 'string' ? time + 8 : Infinity
    next = manual
  }
  function step(direction: number) {
    if (preview) {
      turn = Math.abs(turn) >= .64 ? 0 : turn + .36 * direction
      if (still) paint()
      return
    }
    const base = typeof current === 'string' ? signalNames.indexOf(current) : 0
    const index = (base + direction + signalNames.length) % signalNames.length
    choose(signalNames[index])
  }
  function scatter(e: PointerEvent, power: number) {
    // The map and workflow can be zoomed independently of the canvas's
    // CSS size. Pointer coordinates always use the rendered rectangle.
    if (still || !width) return 0
    const box = canvas.getBoundingClientRect()
    if (!box.width || !box.height) return 0
    pointerX = ((e.clientX - box.left) / box.width - .5) / .432
    pointerY = ((e.clientY - box.top) / box.height - .5) / .432
    force = min(1.7, max(force, power) + (power > .7 ? .3 : 0))
    drift = 1
    return box.width
  }
  function move(e: PointerEvent) {
    if (still || !visible) return
    const span = (holding || enter) ? scatter(e, holding ? .59 : .32) : 0
    if (holding && e.pointerId === pointer && span) {
      const x = (e.clientX - startX) / span, y = (e.clientY - startY) / span
      dragged ||= abs(x) + abs(y) > .035
      dx = x * PI * 1.55
      dy = -y * PI * 1.25
      twist = x * 1.45
    } else if (e.pointerType !== 'touch') {
      dx = (e.clientX / innerWidth - .5) * (enter ? 1.6 : .37)
      dy = (.4 - e.clientY / innerHeight) * (enter ? .84 : .225)
    }
  }
  function release() {
    holding = false
    dx = dy = 0
    pointer = -1
  }
  const events = new AbortController()
  const signal = events.signal
  button.addEventListener('pointerenter', () => { enter = true }, { signal })
  button.addEventListener('pointerleave', () => { enter = false }, { signal })
  if (!linked) {
    button.addEventListener('pointerdown', e => {
      if (e.button !== 0 || !e.isPrimary || still) return
      startX = e.clientX
      startY = e.clientY
      dragged = false
      holding = true
      scatter(e, 1.04)
      pointer = e.pointerId
      button.setPointerCapture(pointer)
    }, { signal })
    button.addEventListener('lostpointercapture', release, { signal })
    button.addEventListener('click', e => {
      if (!dragged || !e.detail) step(1)
      dragged = false
    }, { signal })
    button.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      e.preventDefault()
      step(e.key === 'ArrowRight' ? 1 : -1)
    }, { signal })
  }
  if (!still) window.addEventListener('pointermove', move, { signal, passive: true })
  document.addEventListener('visibilitychange', resume, { signal })
  intersection.observe(canvas)
  notify(current)
  resume()
  return {
    choose,
    respond(name: Pose) {
      if (samePose(name, cue)) return
      cue = name
      manual = -1
      display(cue)
      next = time + (linked ? 7.5 : 11)
    },
    dispose() {
      disposed = true
      events.abort()
      cancelAnimationFrame(frame)
      intersection.disconnect()
      stopResize()
    },
  }
}
