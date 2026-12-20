import { signals, type Signal } from './signals'

const { PI, cos, sin, sqrt, hypot } = Math
const tau = PI * 2
export const strands = 36
export const samples = 96
export const count = strands * samples
export type Shape = {
  points: Float32Array
  breaks: Uint8Array
  edges: number[]
}
export function geometry(): Shape {
  return { points: new Float32Array(3 * count), breaks: new Uint8Array(count), edges: [] }
}

function point(shape: Shape, i: number, x: number, y: number, z: number, start = false) {
  shape.points[i * 3] = x
  shape.points[i * 3 + 1] = y
  shape.points[i * 3 + 2] = z
  shape.breaks[i] = +start
}

// Every form has exactly the same number of vertices. During a transition
// each filament separates into its own particles, then rethreads in 3D.
const angles = Array.from({ length: samples }, (_, i) => {
  const t = tau * i / (samples - 1)
  return [cos(t), sin(t), cos(2 * t), sin(2 * t), cos(5 * t), sin(5 * t)]
})
export function orbit(shape: Shape, time: number) {
  for (let j = 0; j < strands; j++) {
    const q = tau * j / strands
    const a = q + time * .115 + .017 * sin(q * 3 - time)
    const u = cos(a), v = sin(a)
    const w = .505 + .054 * sin(q * 3 + time * .97) + .018 * cos(q * 7 - time * .41)
    const dx = .206 + .018 * sin(q * 3 - time * .51) + .009 * sin(time)
    const phase = q * 3 + time * .54
    const c = cos(phase), s = sin(phase)
    for (let k = 0; k < samples; k++) {
      const [x, y, x2, y2, x5, y5] = angles[k]
      const radial = dx + (1 - dx) * x + .012 * (x2 * c + y2 * s)
      const normal = w * y + .063 * (c * x - s * y) + .013 * (x5 * u - y5 * v)
      const z = .29 * (s * x + c * y) + .12 * (y2 * u + x2 * v)
      point(shape, j * samples + k, radial * u - normal * v, (radial * v + normal * u) * .94, z, k === 0)
    }
  }
}

function brain(shape: Shape) {
  const rows = 13
  const folds = 5 * samples
  // Each half has a triangular surface and raised ridges on its front.
  // The ridges use the same local coordinates as the lobes beneath them.
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', [
    'M49 22C49 6 30 5 28 17C17 16 11 25 14 33C5 36 2 48 10 54C4 65 11 76 20 76C21 90 43 95 49 82Z',
    'M28 17Q26 23 32 29M14 33Q24 31 24 40Q24 46 17 47M10 54Q19 50 24 57',
    'M49 28Q40 25 39 36Q39 42 32 42M49 48C31 42 38 62 26 64Q17 66 20 76',
    'M48 68Q39 63 36 73Q35 79 29 78M25 51Q31 54 34 47',
  ].join(''))
  const length = path.getTotalLength()
  const outline = Array.from({ length: folds }, (_, i) => path.getPointAtLength(i * length / (folds - 1)))
  for (const side of [-1, 1]) {
    const off = side < 0 ? 0 : count / 2
    for (let row = 0; row < rows; row++) {
      const lat = (row + .5) / rows * PI
      const span = sin(lat) ** .68
      const cy = -.78 * cos(lat)
      for (let k = 0; k < samples; k++) {
        const idx = off + row * samples + k
        const lon = tau * k / (samples - 1) + .23 * cos(lat * 5 + side)
        const ripple = .083 * sin(7 * lon + 3 * sin(lat * 4)) + .07 * cos(13 * lat + 3 * sin(lon * 4))
        const inner = cos(lon)
        const center = .25 * span + .205
        const x = center + .40 * span * inner * (1 + ripple * (inner < 0 ? .4 : 1.1))
        const y = cy + .06 * span * sin(5 * lon + 1.9 * sin(lat * 8 + side))
        const z = .57 * span * sin(lon) * (1 + ripple)
        point(shape, idx, x * side, y, z, k === 0)
        if (row && k % 5 === 0) {
          shape.edges.push(idx, idx - samples)
          if (k >= 5) shape.edges.push(idx - 5, idx - samples)
        }
      }
    }
    for (let k = 0; k < folds; k++) {
      const p = outline[k]
      const prev = outline[k - 1] || p
      const x = (50 - p.x) * .0206
      const y = (p.y - 50) * .0206
      const z = .09 + .57 * sqrt(Math.max(0, 1 - ((x - .45) / .438) ** 2 - (y / .86) ** 2))
      const isStart = k === 0 || hypot(p.x - prev.x, p.y - prev.y) > 2
      point(shape, off + rows * samples + k, x * side, y, z, isStart)
    }
  }
}

function cube(shape: Shape) {
  for (let line = 0; line < strands; line++) {
    const axis = line % 3
    const edge = Math.floor(line / 3) % 4
    for (let k = 0; k < samples; k++) {
      const t = k / (samples - 1)
      const phase = tau * (t * 2.5 + Math.floor(line / 12) / 3)
      const v = [(2 * t - 1) * .596, (edge < 2 ? -1 : 1) * .596 + .025 * cos(phase),
        (edge % 2 ? -1 : 1) * .596 + .025 * sin(phase)]
      const x = v[axis], y = v[(axis + 1) % 3], z = v[(axis + 2) % 3]
      point(shape, line * samples + k, (x + z) / 1.414, y * .858 + (x - z) * .362, (z - x) * .61 + y * .512, k === 0)
    }
  }
}

function mathForm(shape: Shape, kind: Signal) {
  for (let j = 0; j < strands; j++) {
    const q = j * tau / strands
    for (let k = 0; k < samples; k++) {
      const i = j * samples + k
      const t = k / (samples - 1) * tau
      const vertex = (x: number, y: number, z: number) => point(shape, i, x, y, z, k === 0)
      if (kind === 'globe') {
        if (j % 2 === 0) vertex(.94 * cos(t) * cos(q / 2), .94 * sin(t), .94 * cos(t) * sin(q / 2))
        else vertex(.94 * cos(t) * sin(q / 2), .94 * cos(q / 2), .94 * sin(t) * sin(q / 2))
      } else if (kind === 'infinity') {
        const h = q + 4 * t
        vertex(.88 * cos(t) + .112 * cos(h) * cos(t), .46 * sin(2 * t) + .094 * cos(h) * sin(2 * t),
          .32 * sin(t) + .12 * sin(h))
      } else if (kind === 'atom') {
        const a = j % 3 * PI / 3
        const x = .98 * cos(t) + .03 * cos(4 * t + q)
        const y = (.32 + .07 * cos(q)) * sin(t)
        if (j < 30) vertex(x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), .56 * sin(t) + .05 * sin(q))
        else vertex(.112 * cos(t) * cos(q * 3), .112 * sin(t), .112 * cos(t) * sin(q * 3))
      } else if (kind === 'dna') {
        const phase = j >= 20 ? (j - 20) / 15 * tau : t
        const w = j < 20 ? (j % 2 ? 1 : -1) * (.50 + .048 * sin(phase * 4 + q * 2)) : (t / PI - 1) * .45
        const x = w * cos(phase * 1.45)
        const y = (phase / PI - 1) * .90
        vertex(x * .87 - y * .5, x * .5 + y * .87, w * sin(phase * 1.45))
      } else {
        const r = .61 + .235 * cos(3 * t) + .107 * cos(5 * t + q)
        vertex(r * cos(2 * t), r * sin(2 * t), .30 * sin(3 * t) + .10 * sin(q + 5 * t))
      }
    }
  }
}

function lightTube(shape: Shape, pathData: string) {
  // Browser SVG metrics supply evenly spaced samples around curves and arcs.
  // Never read visitor-supplied paths. A move to a new stroke breaks the line.
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', pathData)
  const length = path.getTotalLength()
  const threads = 6
  const n = count / threads
  const line = Array.from({ length: n }, (_, i) => path.getPointAtLength(i * length / (n - 1)))
  for (let k = 0; k < n; k++) {
    const p = line[k]
    const prev = line[k - 1] || p
    const next = line[k + 1] || p
    const start = k === 0 || hypot(p.x - prev.x, p.y - prev.y) > 2
    const end = k === n - 1 || hypot(next.x - p.x, next.y - p.y) > 2
    const dx = (end ? p : next).x - (start ? p : prev).x
    const dy = (end ? p : next).y - (start ? p : prev).y
    const scale = 1 / (hypot(dx, dy) || 1)
    const x = (p.x - 50) * .021
    const y = (p.y - 50) * .021
    const z = .16 * sqrt(Math.max(0, 1 - x * x - y * y)) + .055 * sin(x * 3 + y * 1.5)
    const r = .038 + .01 * sin(28 * k / n)
    for (let j = 0; j < threads; j++) {
      const a = tau * (k / n * Math.round(length / 44) + j / threads)
      const offset = cos(a) * r * scale
      point(shape, j * n + k, x - dy * offset, y + dx * offset, z + r * sin(a), start)
    }
  }
}

export function createShape(kind: Signal) {
  const shape = geometry()
  const d = signals[kind][3]
  if (d) lightTube(shape, d)
  else if (kind === 'orbit') orbit(shape, 0)
  else if (kind === 'brain') brain(shape)
  else if (kind === 'cube') cube(shape)
  else mathForm(shape, kind)
  return shape
}
