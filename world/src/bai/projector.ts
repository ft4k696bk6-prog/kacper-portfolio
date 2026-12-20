// Use the Three.js rotation and vector modules only. The same perspective
// projection runs on phones with WebGL disabled and in the print preview.
import { Euler } from 'three/src/math/Euler.js'
import { Quaternion } from 'three/src/math/Quaternion.js'
import { Vector3 } from 'three/src/math/Vector3.js'
import { count, createShape, orbit, samples, type Shape } from './geometry'
import { signalNames, signals, type Signal } from './signals'

const { PI, min, max, sin, cos, abs } = Math
const clamp = (x: number) => min(1, max(0, x))
const smooth = (x: number) => x * x * (3 - 2 * x)
const palettes = {
  ice: ['#548afa', '#86beff', '#d2eeff', '#76b4ff', '#397fff'],
  lilac: ['#6852fc', '#b490ff', '#f4eaff', '#b5c6ff', '#7466ff'],
  gold: ['#ff9447', '#ffbc73', '#fff8d5', '#ffda82', '#f89659'],
  rose: ['#f44587', '#ff87bc', '#fff1fd', '#f99ede', '#dc5ea4'],
  coral: ['#ff4a42', '#ff8b67', '#fff3df', '#ffa382', '#ff5344'],
  mint: ['#06b5ca', '#42eacd', '#cbfff4', '#78eeff', '#35bed1'],
}
const idle: Signal[] = ['brain', 'infinity', 'bulb', 'globe', 'heart', 'atom', 'cube', 'knot', 'dna', 'rocket']
const spring = Float32Array.from({ length: count }, (_, i) => (Math.sin((i + 1) * 127.1) + 1) * .5)
const starts = Float32Array.from({ length: count }, (_, i) => ((i * 331) % 71) / 71)
const fuzz = Float32Array.from({ length: count }, (_, i) => Math.cos(i * 83.97))

export function mountProjector(canvas: HTMLCanvasElement, button: HTMLButtonElement, still: boolean,
  initial: Signal, notify: (name: Signal) => void) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const camera = new Quaternion()
  const euler = new Euler()
  const v = new Vector3()
  const cache = new Map<Signal, Shape>()
  const object = (name: Signal) => {
    const saved = cache.get(name)
    if (saved) return saved
    if (cache.size >= 12) cache.delete(cache.keys().next().value!)
    const built = createShape(name)
    cache.set(name, built)
    return built
  }
  let cue = initial, current = initial
  let shape = object(initial)
  const previous = new Float32Array(count * 3)
  const positions = new Float32Array(count * 3)
  const screen = new Float32Array(count * 3)
  let time = 0, last = 0, frame = 0, progress = 1, visible = true
  let dx = 0, dy = 0, pitch = 0, yaw = 0, roll = 0, twist = 0, holding = false
  let width = 0, manual = -1, index = 0, idleIndex = 0, next = 11
  let enter = false, pointer = -1, startX = 0, startY = 0, dragged = false

  function paint() {
    if (!ctx || !width) return
    const radius = width * .432
    const isOrbit = current === 'orbit'
    const isBrain = current === 'brain'
    const icon = !!signals[current][3]
    if (isOrbit) orbit(shape, time)
    const [dark, base, light, tint, end] = palettes[signals[current][2]]
    const dt = smooth(progress)
    const lift = sin(PI * dt)
    const fade = smooth(clamp((progress - .55) / .45))
    const zspin = !icon && !isBrain && !isOrbit && current !== 'infinity' && current !== 'dna'
    const amplitude = icon ? .075 : isBrain ? .285 : .12
    camera.setFromEuler(euler.set(
      pitch + .064 * sin(time * .65),
      yaw + amplitude * sin(time * .76) + (zspin ? .38 * sin(time * .36) : 0),
      roll + .036 * sin(time * .64) + lift * .39,
    ))
    // Use real z for foreshortening. Preserve the subject's proportions
    // while threading the old points into the new shape.
    const dest = shape.points
    for (let i = 0; i < count; i++) {
      const n = i * 3
      if (progress === 1) {
        v.fromArray(dest, n)
      } else {
        const f = smooth(clamp((progress - starts[i] * .18) / .82))
        const scatter = 4 * f * (1 - f) * .22
        v.set(previous[n] + (dest[n] - previous[n]) * f + scatter * fuzz[i],
          previous[n + 1] + (dest[n + 1] - previous[n + 1]) * f + scatter * (spring[i] - .5) * 2,
          previous[n + 2] + (dest[n + 2] - previous[n + 2]) * f + scatter * (starts[i] - .5) * 3)
      }
      v.toArray(positions, n)
      v.applyQuaternion(camera)
      const distance = isOrbit ? 8.5 : 5.2
      const scale = distance / (distance - v.z) * radius
      screen[n] = v.x * scale
      screen[n + 1] = v.y * scale
      screen[n + 2] = v.z
    }
    ctx.clearRect(-width / 2, -width / 2, width, width)
    const grad = ctx.createLinearGradient(-radius, -radius * .69, radius, radius * .77)
    grad.addColorStop(0, dark)
    grad.addColorStop(.21, base)
    grad.addColorStop(.42 + .17 * sin(time * .78), light)
    grad.addColorStop(.79, tint)
    grad.addColorStop(1, end)
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    if (fade > 0) {
      ctx.strokeStyle = grad
      ctx.lineWidth = max(.72, radius * (isOrbit ? .021 : isBrain ? .006 : icon ? .014 : .0125))
      let start = 0
      for (let i = 0; i < count; i++) {
        const n = i * 3
        if (shape.breaks[i]) {
          start = i
          ctx.beginPath()
          ctx.moveTo(screen[n], screen[n + 1])
        } else ctx.lineTo(screen[n], screen[n + 1])
        if (i === count - 1 || shape.breaks[i + 1]) {
          const depth = screen[(start + Math.floor((i - start) / 2)) * 3 + 2]
          const ridge = isBrain && start % (count / 2) >= 13 * samples
          if (isBrain) ctx.lineWidth = max(.6, radius * (ridge ? .024 : .0065))
          const lightness = isOrbit ? .695 + .128 * cos(start * .4 + time * .93)
            : ridge ? .94 : isBrain ? .20 : icon ? .5 : .53
          ctx.globalAlpha = fade * clamp(lightness + .31 * depth)
          ctx.stroke()
        }
      }
      if (shape.edges.length) {
        ctx.beginPath()
        for (let e = 0; e < shape.edges.length; e += 2) {
          const a = shape.edges[e] * 3, b = shape.edges[e + 1] * 3
          if (screen[a + 2] < -.19) continue
          ctx.moveTo(screen[a], screen[a + 1])
          ctx.lineTo(screen[b], screen[b + 1])
        }
        ctx.lineWidth = max(.55, radius * .006)
        ctx.globalAlpha = .57 * fade
        ctx.stroke()
      }
    }

    // Batch the luminous dots by depth. The brain is a triangulated surface,
    // the ring only has a few moving glints and all forms become particles mid-flight.
    const dots = isOrbit ? 1 - fade : 1
    if (dots > 0) {
      for (let pass = 0; pass < 3; pass++) {
        ctx.fillStyle = pass === 2 ? light : pass === 1 ? base : dark
        ctx.globalAlpha = (.42 + pass * .21) * dots
        ctx.beginPath()
        for (let i = 0; i < count; i++) {
          const n = 3 * i
          const depth = screen[n + 2]
          const bucket = spring[i] + depth * .58
          if ((bucket > .89 ? 2 : bucket > .47 ? 1 : 0) !== pass) continue
          if (isBrain && fade === 1 && i % 3 && pass < 2) continue
          const size = max(.4, radius * (isBrain ? .009 : .0072)) * (.62 + starts[i] * .9)
          const sx = screen[n], sy = screen[n + 1]
          ctx.moveTo(sx + size, sy)
          ctx.arc(sx, sy, size, 0, PI * 2)
        }
        ctx.fill()
      }
    }
    ctx.fillStyle = light
    const sparks = isOrbit ? 14 : isBrain ? 75 : 32
    for (let i = 0; i < sparks; i++) {
      const k = Math.floor((time * (14 + i % 7) + i * 583.6) % count)
      const n = 3 * k
      const x = screen[n], y = screen[n + 1]
      const power = .5 + .5 * sin(i * 9.82 + time * 2.64)
      const r = max(.54, radius * .011) * (.8 + .72 * power)
      for (let j = 0; j < 3; j++) {
        ctx.globalAlpha = power * (.96 / (1 + j * 9))
        ctx.beginPath()
        ctx.arc(x, y, (1 + j * 1.72) * r, 0, PI * 2)
        ctx.fill()
      }
    }
    ctx.globalAlpha = 1
    if (!canvas.dataset.ready) canvas.dataset.ready = 'true'
  }

  function display(name: Signal) {
    if (name === current) return
    previous.set(positions)
    current = name
    shape = object(name)
    progress = still ? 1 : 0
    notify(name)
    if (still) paint()
  }
  function tick(now: number) {
    if (now - last >= 1000 / 30 - 1.5) {
      const dt = min(.065, (now - last) / 1000)
      time += dt
      last = now
      if (!holding && time > manual) {
        if (cue !== 'orbit') display(cue)
        else if (time > next) {
          if (current === 'orbit') {
            display(idle[idleIndex++ % idle.length])
            next = time + 4.7
          } else {
            display('orbit')
            next = time + 13.4
          }
        }
      }
      const rate = min(1, dt * (holding ? 14 : 5))
      yaw += (dx - yaw) * rate
      pitch += (dy - pitch) * rate
      roll += (twist - roll) * rate
      if (!holding) twist *= .928
      progress = min(1, progress + dt / .98)
      paint()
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
  const resize = new ResizeObserver(() => {
    width = canvas.clientWidth
    if (!width) return
    const pixels = Math.round(width * min(2.5, max(1.5, devicePixelRatio)))
    canvas.width = canvas.height = pixels
    ctx.setTransform(pixels / width, 0, 0, pixels / width, pixels / 2, pixels / 2)
    paint()
  })
  function choose(name: Signal) {
    display(name)
    manual = time + 8
    next = manual
  }
  function step(direction: number) {
    index = (signalNames.indexOf(current) + direction + signalNames.length) % signalNames.length
    choose(signalNames[index])
  }
  function move(e: PointerEvent) {
    if (still || !visible) return
    if (holding && e.pointerId === pointer) {
      const x = (e.clientX - startX) / width, y = (e.clientY - startY) / width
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
  button.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || still) return
    startX = e.clientX
    startY = e.clientY
    dragged = false
    holding = true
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
  if (!still) window.addEventListener('pointermove', move, { signal, passive: true })
  document.addEventListener('visibilitychange', resume, { signal })
  intersection.observe(canvas)
  resize.observe(canvas)
  notify(current)
  resume()
  return {
    choose,
    respond(name: Signal) {
      if (name === cue) return
      cue = name
      manual = -1
      display(cue)
      next = time + 11
    },
    dispose() {
      events.abort()
      cancelAnimationFrame(frame)
      intersection.disconnect()
      resize.disconnect()
    },
  }
}
