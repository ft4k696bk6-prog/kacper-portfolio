import { signals, type Signal } from './signals'
import type { Drawing, Pose } from './poses'

const { PI, cos, sin, sqrt, hypot, min, max, abs, sign } = Math
const tau = PI * 2
export const limit = 4096
export type Shape = {
  points: Float32Array
  light: Float32Array
  count: number
  accent: number
  surface: number
}
function geometry(): Shape {
  return { points: new Float32Array(3 * limit), light: new Float32Array(limit), count: 0, accent: limit, surface: 0 }
}

function add(shape: Shape, x: number, y: number, z: number, light = 1) {
  if (shape.count >= limit) return
  const i = shape.count++
  shape.points[i * 3] = x
  shape.points[i * 3 + 1] = y
  shape.points[i * 3 + 2] = z
  shape.light[i] = light
}

const strands = 21
const samples = 82
const angles = Array.from({ length: samples }, (_, i) => {
  const phase = tau * i / samples
  const t = phase - .31 * sin(phase)
  return [cos(t), sin(t), cos(2 * t), sin(2 * t), cos(5 * t), sin(5 * t)]
})

// The brand's original rotating eccentric ellipses, now sampled as distinct
// beads. Depth, eccentricity and phase drift independently within each braid.
export function orbit(shape: Shape, time: number) {
  shape.count = 0
  for (let j = 0; j < strands; j++) {
    const q = tau * j / strands
    const a = q + time * .135 + .021 * sin(q * 3 - time)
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
      add(shape, radial * u - normal * v, (radial * v + normal * u) * .94, z, 1.01 + .13 * (x * c - y * s) + x * .04)
    }
  }
}

function guide(data: string) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', data)
  return path
}

// A lateral view of the two lobed surfaces. Signed height over the profile
// puts the gyri on the cortex, with a folded cerebellum and stem below.
function brain(shape: Shape) {
  const edge = 'M25 62C20 66 13 64 11 59C4 59 1 50 5 45C1 39 5 31 11 29C11 23 16 19 22 20C25 14 31 11 37 13C42 7 52 7 57 11C65 8 73 12 77 18C83 17 89 22 89 28C95 31 98 37 95 43C100 50 96 60 89 61C87 68 80 70 73 66Q65 62 57 67C49 74 35 78 28 71Q24 68 25 62Z'
  const folds = [
    'M5 45Q8 41 13 42C21 42 17 32 25 32Q31 32 30 39',
    'M11 29Q15 27 19 30M22 20C21 27 28 26 33 25Q40 23 37 13',
    'M11 59C15 55 9 51 18 49Q24 47 23 41',
    'M25 62C27 53 36 49 44 49C54 50 56 41 65 42Q75 44 76 37',
    'M33 53Q38 49 36 41C35 34 44 31 48 36Q52 41 48 44',
    'M45 32C42 27 50 25 46 20Q44 17 47 15',
    'M57 11C52 17 61 24 55 30Q51 33 55 37',
    'M65 19C61 27 71 30 63 36',
    'M77 18Q71 21 73 27C75 33 83 29 85 36Q86 40 83 43',
    'M95 43C89 40 91 49 84 49C78 49 77 55 80 59',
    'M33 66C36 58 44 61 50 55C54 51 60 49 66 52Q72 55 74 49',
    'M48 71Q44 63 55 61C62 57 67 62 71 60',
  ]
  function height(x: number, y: number) {
    return .22 + .44 * sqrt(max(.008, 1 - ((x - 49) / 47) ** 2 - ((y - 41) / 33) ** 2))
      + .033 * cos(x * .43 + y * .21) + .022 * sin(y * .58 - .2 * x)
  }
  function dot(x: number, y: number, z: number, light: number) {
    add(shape, (x - 50) * .0202, (y - 46) * .0202, z, light)
  }
  const ctx = document.createElement('canvas').getContext('2d')
  const profile = new Path2D(edge)
  const place = (data: string, side: number, strength: number, spacing: number) => {
    const path = guide(data)
    const length = path.getTotalLength()
    const n = Math.round(length / spacing)
    for (let k = 0; k < n; k++) {
      const t = length * k / n
      const { x, y } = path.getPointAtLength(t)
      const z = side * height(x, y)
      dot(x, y, z, strength)
      const p = path.getPointAtLength(t + .4)
      const d = 2.05 / (hypot(p.x - x, p.y - y) || 1)
      dot(x + d * (p.y - y), y - d * (p.x - x), z - side * .045, strength * .60)
    }
  }
  // Continuous sections across the midline, including in an end-on view.
  for (let j = 0; j < 11; j++) {
    const t = j / 10
    for (let k = 0; k < 13; k++) {
      const a = k * tau / 13
      dot(45 + 13 * t + (5 - 2.5 * t) * cos(a), 73 + 18 * t - 1.5 * cos(a),
        (.105 - .053 * t) * sin(a), .70 + .40 * abs(cos(a)))
    }
  }
  for (let j = 0; j < 13; j++) {
    const t = (j + .5) * PI / 13
    const n = Math.round(44 * sin(t))
    for (let k = 0; k < n; k++) {
      const a = k * tau / n
      dot(66 + 13.5 * sin(t) * cos(a), 74 + 8.6 * cos(t) - 1.55 * sin(a) ** 2,
        .322 * sin(a) * sin(t), .92 + .16 * cos(j * PI))
    }
  }
  const rim = guide(edge)
  const perimeter = rim.getTotalLength()
  for (const side of [1, -1]) {
    place(edge, side, 1.24, 1.92)
    for (const path of folds) place(path, side, 1.14, 2.05)
    // A lower-intensity field gives the signal wave a continuous surface.
    for (let i = 0; i < 620; i++) {
      const x = 2 + 96 * ((i * .618034) % 1)
      const y = 8 + 68 * ((i * .414214) % 1)
      if (ctx?.isPointInPath(profile, x, y)) dot(x, y, side * (height(x, y) - .10), .58 + .14 * sin(i * 42))
    }
    // Close each lobe along its full profile. These points are revealed as
    // the visitor rolls the brain towards a dorsal view.
    for (let i = 0; i < 84; i++) {
      const { x, y } = rim.getPointAtLength(i / 84 * perimeter)
      for (let j = 0; j < 6; j++) {
        const q = j / 6, r = .90 + .10 * q + .109 * sin(PI * q) + .012 * cos(i * .83 + j)
        const z = .022 + q * (height(x, y) - .022)
        dot(50 + (x - 50) * r, 41 + (y - 41) * r, side * z, j === 1 ? 1.03 : .74)
      }
    }
  }
}

function cube(shape: Shape) {
  for (let j = 0; j < 12; j++) {
    for (let k = 0; k <= 32; k++) {
      const coords = [k / 16 - 1, (j & 1 ? 1 : -1), (j & 2 ? 1 : -1)]
      const axis = j >> 2
      const x = coords[axis] * .59, y = coords[(axis + 1) % 3] * .59, z = coords[(axis + 2) % 3] * .59
      add(shape, (x + z) / 1.414, y * .858 + (x - z) * .362, (z - x) * .61 + y * .512)
    }
  }
}

function mathForm(shape: Shape, kind: Signal) {
  const n = kind === 'globe' ? 20 : kind === 'atom' ? 12 : kind === 'dna' ? 22 : 14
  for (let j = 0; j < n; j++) {
    const q = tau * j / n
    const dots = kind === 'dna' && j >= 8 ? 21 : kind === 'globe' ? 90 : 124
    for (let k = 0; k < dots; k++) {
      const t = k / dots * tau
      if (kind === 'globe') {
        if (j % 2 === 0) add(shape, .94 * cos(t) * cos(q / 2), .94 * sin(t), .94 * cos(t) * sin(q / 2))
        else add(shape, .94 * cos(t) * sin(q / 2), .94 * cos(q / 2), .94 * sin(t) * sin(q / 2))
      } else if (kind === 'infinity') {
        const h = q + 4 * t
        add(shape, .88 * cos(t) + .112 * cos(h) * cos(t), .46 * sin(2 * t) + .094 * cos(h) * sin(2 * t),
          .32 * sin(t) + .12 * sin(h))
      } else if (kind === 'atom') {
        const a = j % 3 * PI / 3
        const x = .97 * cos(t) + .043 * cos(4 * t + q)
        const y = (.32 + .07 * cos(q)) * sin(t)
        if (j < 9) add(shape, x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), .56 * sin(t) + .05 * sin(q))
        else add(shape, .112 * cos(t) * cos(q * 3), .112 * sin(t), .112 * cos(t) * sin(q * 3))
      } else if (kind === 'dna') {
        const phase = j >= 8 ? (j - 8) / 13 * tau : t
        const w = j < 8 ? (j % 2 ? 1 : -1) * (.5 + .048 * sin(phase * 4 + q * 3)) : (t / PI - 1) * .45
        const x = w * cos(phase * 1.45)
        const y = (phase / PI - 1) * .90
        add(shape, x * .87 - y * .5, x * .5 + y * .87, w * sin(phase * 1.45))
      } else {
        const r = .61 + .235 * cos(3 * t) + .107 * cos(5 * t + q)
        add(shape, r * cos(2 * t), r * sin(2 * t), .30 * sin(3 * t) + .10 * sin(q + 5 * t))
      }
    }
  }
}

// Each seed selects a family, phase, pitch, symmetry, depth and twist. This
// is generated locally, so the catalogue is not the limit of the available art.
function sculpture(shape: Shape, seed: number) {
  let state = seed
  const rand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 2 ** 32
  }
  const family = Math.floor(rand() * 6)
  const petals = 3 + Math.floor(6 * rand())
  const phase = rand() * tau, pitch = rand() * .28 + .24, depth = rand() * .2 + .20
  const twist = 1 + Math.floor(3 * rand())
  const layers = 18, steps = 124
  for (let j = 0; j < layers; j++) {
    const a = j / layers, q = tau * a
    for (let k = 0; k < steps; k++) {
      const t = (k + a * .5) / steps * tau
      const wave = petals * t + phase
      if (family === 0) {
        const b = twist * t + q
        const r = .69 + .19 * cos(wave) + .106 * cos(b)
        add(shape, r * cos(t), r * sin(t), depth * sin(wave) + .13 * sin(b))
      } else if (family === 1) {
        const r = .20 + a * .46 + .30 * cos(wave + pitch * q)
        add(shape, r * cos(t), r * sin(t), depth * sin(t * 3 + q + phase))
      } else if (family === 2) {
        const r = .64 + .20 * cos(q) + .12 * cos(3 * t + phase)
        add(shape, r * cos(t + q * pitch), r * sin(t + q * pitch), depth * sin(wave) + .18 * sin(q))
      } else if (family === 3) {
        const r = .59 + .25 * cos(3 * t + phase) + .12 * cos(wave + q)
        add(shape, r * cos(t * 2), r * sin(t * 2), depth * sin(3 * t + phase) + .13 * sin(wave + q))
      } else if (family === 4) {
        const r = .66 + .26 * sin(wave + q * pitch)
        add(shape, r * cos(t), r * sin(t), depth * cos(wave + q * pitch) + .32 * sin(t * twist + q))
      } else {
        const b = t + phase + q * pitch
        const r = .58 + .28 * cos(t * twist) + .13 * sin(q + wave)
        add(shape, r * cos(b), r * sin(b), depth * sin(t * twist) + .16 * cos(q))
      }
    }
  }
}

function bead(shape: Shape, x: number, y: number, dx: number, dy: number) {
  const h = hypot(dx, dy) || 1
  const z = .29 * sqrt(max(0, 1 - x * x - y * y)) + .095 * sin(x * 3 + y * 1.5) - .12
  // A closed elliptical cross-section oriented by the local tangent.
  for (let j = 0; j < 8; j++) {
    const a = j * PI / 4
    const d = .053 * sin(a) / h
    add(shape, x - dy * d, y + dx * d, z + .119 * cos(a), .77 + .45 * cos(a))
  }
}

function icon(shape: Shape, data: string) {
  for (const part of data.split('M').slice(1)) {
    const path = guide('M' + part)
    const length = path.getTotalLength()
    const n = max(1, Math.round(length / 2.28))
    for (let k = 0; k <= n - +part.endsWith('Z'); k++) {
      const t = k * length / n
      const p = path.getPointAtLength(t)
      const before = path.getPointAtLength(max(0, t - .6))
      const after = path.getPointAtLength(min(length, t + .6))
      bead(shape, (p.x - 50) * .021, (p.y - 50) * .021, after.x - before.x, after.y - before.y)
    }
  }
}

function sketch(shape: Shape, strokes: Drawing) {
  let left = 1, right = 0, top = 1, bottom = 0, length = 0
  for (const stroke of strokes) {
    for (const [i, [x, y]] of stroke.entries()) {
      left = min(left, x); right = max(right, x); top = min(top, y); bottom = max(bottom, y)
      if (i) length += hypot(x - stroke[i - 1][0], y - stroke[i - 1][1])
    }
  }
  const scale = 1.7 / max(.08, right - left, bottom - top)
  const step = max(.046, length * scale / (limit / 8 - strokes.length))
  for (const stroke of strokes) {
    let next = 0
    const draw = (x: number, y: number, dx: number, dy: number) => {
      bead(shape, (x - (left + right) * .5) * scale, (y - (top + bottom) * .5) * scale, dx, dy)
    }
    if (stroke.length === 1) draw(...stroke[0], 1, 0)
    for (let i = 1; i < stroke.length; i++) {
      const [x, y] = stroke[i - 1]
      const dx = stroke[i][0] - x, dy = stroke[i][1] - y
      const distance = hypot(dx, dy) * scale
      while (next < distance) {
        draw(x + dx * next / distance, y + dy * next / distance, dx, dy)
        next += step
      }
      next -= distance
    }
  }
}

// Revolve a silhouette about its own axis. Samples at grazing angles catch
// more light so the outline survives in a small conversation header.
function lathe(shape: Shape, profile: [number, number][], tilt = false) {
  function circle(y: number, r: number, seam: boolean) {
    const n = Math.max(12, Math.round(tau * r / .054))
    for (let j = 0; j < n; j++) {
      const t = tau * j / n
      const x = r * cos(t), z = r * sin(t)
      const glow = seam ? .80 : .31
      if (tilt) add(shape, (x - y) / 1.414, (x + y) / 1.414, z, glow)
      else add(shape, x, y, z, glow)
    }
  }
  for (let j = 0; j < profile.length; j++) {
    const [y, r] = profile[j]
    circle(y, r, !j || j === profile.length - 1)
    if (!j) continue
    const [a, b] = profile[j - 1]
    const n = Math.ceil(hypot(a - y, b - r) / .047)
    for (let k = 1; k < n; k++) circle(y + (a - y) * k / n, r + (b - r) * k / n, false)
  }
  shape.surface = shape.count
}

function exclamation(shape: Shape) {
  lathe(shape, [[-.84, .031], [-.81, .137], [-.74, .177], [-.66, .18], [.18, .088], [.23, .052], [.24, .013]])
  const sphere: [number, number][] = []
  for (let j = 0; j <= 12; j++) {
    const a = .05 + j / 12 * (PI - .10)
    sphere.push([.607 + .17 * cos(a), .17 * sin(a)])
  }
  lathe(shape, sphere)
}

function coffee(shape: Shape) {
  lathe(shape, [[-.25, .53], [.17, .51], [.34, .442], [.429, .352], [.45, .263]])
  lathe(shape, [[.48, .70], [.574, .493], [.588, .33]])
  for (let j = 0; j < 24; j++) {
    const a = PI * (j / 23 - .5)
    for (let k = 0; k < 10; k++) {
      const b = tau * k / 10
      add(shape, .48 + cos(a) * (.31 + .058 * cos(b)), .039 + sin(a) * (.218 + .058 * cos(b)),
        .081 * sin(b), .82 + .43 * cos(b))
    }
  }
  shape.accent = shape.count
  for (const side of [-1, 0, 1]) {
    for (let j = 0; j < 22; j++) {
      const v = j / 21
      add(shape, side * .24 + .039 * cos(v * tau), -.36 - v * .45, .076 * sin(v * tau + side), 1.25 - .45 * v)
    }
  }
}

function parcel(shape: Shape) {
  // Six sampled faces, packing tape across the lid and down both sides,
  // and a small shipping label on one of the front faces.
  const point = (x: number, y: number, z: number, light: number) => {
    add(shape, (x - z) * .399, y * .466 + (x + z) * .182, (z + x) * .352 - y * .24, light)
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 26; i++) {
      const u = i / 13 - 1
      point(u, -1, side, 1.29)
      point(u, 1, side, 1.29)
      point(side, -1, u, 1.29)
      point(side, 1, u, 1.29)
      point(side, u, 1, 1.29)
      point(side, u, -1, 1.29)
    }
    for (let i = 1; i < 18; i++) {
      const u = i / 9 - 1
      for (let j = 1; j < 18; j++) {
        const v = j / 9 - 1
        point(u, side, v, .39)
        point(u, v, side, .39)
        point(side, u, v, .39)
      }
    }
  }
  for (let j = -2; j <= 2; j++) {
    const v = j * .08
    for (let i = 0; i < 26; i++) {
      const u = i / 13 - 1
      point(v, -1.02, u, 1.27)
      if (i < 9) for (const side of [-1, 1]) point(v, u, side * 1.02, 1.27)
    }
  }
  for (let j = 0; j < 7; j++) {
    for (let k = 0; k < 9; k++) {
      point(1.02, .10 + j * .074, -.7 + k * .081, k % 3 && j > 1 && j < 5 ? .52 : 1.28)
    }
  }
}

function bulb(shape: Shape) {
  const globe: [number, number][] = []
  for (let j = 0; j <= 21; j++) {
    const a = .025 + j / 21 * 2.26
    globe.push([-.21 - .55 * cos(a), .56 * sin(a)])
  }
  lathe(shape, [...globe, [.29, .30], [.41, .232], [.47, .225]])
  lathe(shape, [[.48, .23], [.71, .21], [.80, .115]])
  for (let j = 0; j < 104; j++) {
    const a = j * tau / 31
    add(shape, .24 * cos(a), .50 + .00235 * j, .24 * sin(a), 1.16)
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 20; j++) {
      const t = j / 19
      add(shape, side * (.072 + .115 * t), .427 - .635 * t, .14, 1.45)
    }
    for (let ray = 0; ray < 3; ray++) {
      const a = -.70 + ray * .70
      for (let j = 0; j < 6; j++) {
        const d = .76 + j * .044
        add(shape, side * cos(a) * d, -.21 + sin(a) * d, .12, 1.35)
      }
    }
  }
  for (let j = 0; j < 16; j++) add(shape, -.175 + j * .023, -.20 + .061 * sin(j * PI / 3), .14, 1.46)
}

function flashlight(shape: Shape) {
  lathe(shape, [[-.39, .419], [-.248, .419], [-.03, .17]], true)
  lathe(shape, [[-.018, .176], [.858, .176], [.956, .126], [.99, .034]], true)
  for (let k = 0; k < 18; k++) {
    const a = k * tau / 18
    add(shape, -.21 + .067 * cos(a), .21 + .067 * sin(a), .18, 1.31)
  }
  // The moving beam occupies the same local coordinates as the lens.
  shape.accent = shape.count
  for (let j = 0; j < 16; j++) {
    const a = j * tau / 16
    for (let k = 0; k < 12; k++) {
      const t = k / 11, d = .146 + t * .178, u = d * cos(a)
      add(shape, .326 + t * .39 + u, -.326 - t * .39 + u, .115 + d * sin(a), 1.34 - .65 * t)
    }
  }
}

function heart(shape: Shape) {
  for (let j = 0; j < 23; j++) {
    const a = (j + .5) / 23 * PI
    const s = sin(a)
    for (let k = 0; k < 104; k++) {
      const t = k / 104 * tau
      const x = .9 * sin(t) ** 3
      const y = 13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)
      add(shape, x * s, (-.055 * y - .11) * s, .57 * cos(a), .49 + .77 * s ** 12)
    }
  }
}

function columns(shape: Shape) {
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * .54
    const h = [.64, 1.42, 1.04][j]
    for (let k = 0; k < 28; k++) {
      const side = Math.floor(k / 7)
      const p = k % 7 / 7 * .28 - .14
      const u = side === 0 ? -.14 : side === 1 ? p : side === 2 ? .14 : -p
      const z = side === 0 ? p : side === 1 ? .14 : side === 2 ? -p : -.14
      const n = Math.ceil(h / .051)
      for (let i = 0; i <= n; i++) {
        add(shape, x + u, .55 - i * h / n, z, !i || i === n || k % 7 === 0 ? 1.31 : .59)
      }
    }
  }
  for (let j = 0; j < 47; j++) add(shape, -.91 + j * .0395, .76, .07, 1.31)
}

export function createShape(pose: Pose) {
  const shape = geometry()
  if (typeof pose !== 'string') {
    if (pose.kind === 'word') return relief(pose.text, false)
    if (pose.kind === 'flow') sculpture(shape, pose.seed)
    if (pose.kind === 'sketch') sketch(shape, pose.strokes)
    return shape
  }
  const d = signals[pose][3]
  if (pose === 'bulb') bulb(shape)
  else if (pose === 'torch') flashlight(shape)
  else if (pose === 'box') parcel(shape)
  else if (pose === 'cup') coffee(shape)
  else if (pose === 'alert') exclamation(shape)
  else if (pose === 'heart') heart(shape)
  else if (pose === 'chart') columns(shape)
  else if (d) icon(shape, d)
  else if (pose === 'orbit') orbit(shape, 0)
  else if (pose === 'brain') brain(shape)
  else if (pose === 'cube') cube(shape)
  else mathForm(shape, pose)
  return shape
}

let face: Promise<FontFace> | undefined
export async function symbolShape(symbol: string): Promise<Shape> {
  // A single, same-origin, lazy font for all pictograms. No text from the
  // composer is ever sent to a glyph service, nor used as a resource name.
  if (!face) {
    face = new FontFace('BaiPictograms', 'url(/bai/noto-emoji-400.woff2)').load()
      .then(font => { document.fonts.add(font); return font })
      .catch(error => { face = undefined; throw error })
  }
  await face
  return relief(symbol, true)
}

function relief(symbol: string, pictogram: boolean) {
  const canvas = document.createElement('canvas')
  const size = 320
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) throw Error('Canvas unavailable')
  ctx.font = pictogram ? '216px BaiPictograms' : '760 180px "Inter Variable", sans-serif'
  if (!pictogram && ctx.measureText(symbol).width > size - 12) {
    ctx.font = '760 ' + Math.floor(180 * (size - 12) / ctx.measureText(symbol).width) + 'px "Inter Variable", sans-serif'
  }
  const metrics = ctx.measureText(symbol)
  ctx.fillText(symbol, (size + metrics.actualBoundingBoxLeft - metrics.actualBoundingBoxRight) / 2,
    (size + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2)
  const data = ctx.getImageData(0, 0, size, size).data
  const shape = geometry()
  const scale = 1.83 / max(1, metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight,
    metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent)
  const step = (pictogram ? .041 : .035) / scale
  for (let row = 0; row * step < size; row++) {
    const j = row * step
    for (let i = (row % 2) * step / 2; i < size; i += step) {
      if (data[(Math.floor(j) * size + Math.floor(i)) * 4 + 3] < 105) continue
      const x = (i - size * .5) * scale, y = (j - size * .5) * scale
      const z = .29 * sqrt(max(0, 1 - x * x - y * y)) + .048 * sin(7 * x + 2 * y)
      add(shape, x, y, z, 1.12)
      add(shape, x, y, z - .22, .45)
      const at = (Math.floor(j) * size + Math.floor(i)) * 4 + 3
      const reach = 4 * Math.ceil(step)
      if (data[at + reach] < 105 || data[at - reach] < 105 || data[at + size * reach] < 105 || data[at - size * reach] < 105) {
        add(shape, x, y, z - .11, .59)
      }
    }
  }
  if (!shape.count) throw Error('Empty symbol')
  return shape
}
