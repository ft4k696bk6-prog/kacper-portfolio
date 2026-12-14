import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type XYZ = [number, number, number]
type Motion = (time: number, step: number, value: number) => void
type Model = { group: T.Group; update: Motion }
const tau = 2 * Math.PI
const half = Math.PI / 2
const iron = 0x354251,
  aluminium = 0x96a6b0,
  silver = 0xd6e0e4,
  ink = 0x111823,
  glass = 0x193348
const lime = 0xccff36,
  ice = 0x94dafe,
  white = 0xdefaff
const v = (...p: XYZ) => new T.Vector3(...p)
const polar = (r: number, a: number, y: number): XYZ => [r * Math.sin(a), y, r * Math.cos(a)]
const circle = (r: number, y: number, angle: number, n: number) => polar(r, (tau * angle) / n, y)
const up = v(0, 1, 0)

// Bake the rigid pieces of each moving part down to two vertex-colored meshes.
// No global material cache, so the owner can dispose of one district independently.
class Assembly {
  solid: T.BufferGeometry[] = []
  lit: T.BufferGeometry[] = []
  put(g: T.BufferGeometry, c: number, p: XYZ, light = false, rot: XYZ = [0, 0, 0]) {
    const a = g.index ? g.toNonIndexed() : g
    if (a !== g) g.dispose()
    a.deleteAttribute('uv')
    a.clearGroups()
    a.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rot)))
    a.translate(...p)
    const color = new T.Color(c)
    const data = new Float32Array(3 * a.attributes.position.count)
    for (let i = 0; i < data.length; i += 3) color.toArray(data, i)
    a.setAttribute('color', new T.BufferAttribute(data, 3))
    ;(light ? this.lit : this.solid).push(a)
  }
  box(c: number, p: XYZ, w: number, h: number, d: number, r = 0, light = false, rot?: XYZ) {
    if (!r && !light && Math.min(w,h,d) >= .16 && Math.max(w,h,d) > .72) r = .032
    this.put(r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d), c, p, light, rot)
  }
  disc(c: number, p: XYZ, r: number, h: number, light = false, n = 40, rot?: XYZ, top = r) {
    this.put(new T.CylinderGeometry(top, r, h, n), c, p, light, rot)
  }
  ring(c: number, p: XYZ, r: number, w: number, light = true, arc = tau, angle = 0, rot: XYZ = [half, 0, 0]) {
    const g = new T.TorusGeometry(r, w, 5, Math.ceil((50 * arc) / tau), arc)
    g.rotateZ(angle)
    this.put(g, c, p, light, rot)
  }
  bar(c: number, a: XYZ, b: XYZ, w: number, light = false) {
    const d = v(...b).sub(v(...a))
    const g = new T.CylinderGeometry(w, w, d.length(), 6)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, d.normalize()))
    this.put(g, c, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], light)
  }
  build(parent: T.Group, p: XYZ = [0, 0, 0]) {
    const part = new T.Group()
    part.position.set(...p)
    parent.add(part)
    for (const gs of [this.solid, this.lit])
      if (gs.length) {
        const combined = gs.length === 1 ? gs[0] : mergeGeometries(gs, false)
        const mat =
          gs === this.lit
            ? new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
            : new T.MeshStandardMaterial({
                vertexColors: true,
                metalness: 0.48,
                roughness: 0.31,
                side: T.DoubleSide,
              })
        const mesh = new T.Mesh(combined, mat)
        part.add(mesh)
        if (gs.length > 1) gs.forEach((g) => g.dispose())
        gs.length = 0
      }
    return part
  }
}

// A relay line and a bead of data that follows every bend.
function relay(
  group: T.Group,
  base: Assembly,
  path: XYZ[],
  color: number,
  thickness = 0.038,
  conduit = true,
) {
  const curve = new T.CurvePath<T.Vector3>()
  path.slice(1).forEach((to, i) => {
    const from = path[i]
    if (conduit) base.bar(iron, from, to, thickness * 1.35)
    curve.add(new T.LineCurve3(v(...from), v(...to)))
  })
  const rail = new Assembly()
  path.slice(1).forEach((to, i) => rail.bar(color, to, path[i], thickness * 1.84, true))
  const led = rail.build(group)
  const packet = new Assembly()
  packet.put(new T.OctahedronGeometry(thickness * 4.2, 1), white, [0, 0, 0], true)
  const bead = packet.build(led)
  return (time: number, enabled = true) => {
    led.visible = enabled
    if (enabled) bead.position.copy(curve.getPoint(((time % 1) + 1) % 1))
  }
}

function label(group: T.Group, name: string, p: XYZ, width: number) {
  const canvas = document.createElement('canvas')
  canvas.width = 384
  canvas.height = 64
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#cee6fa'
  ctx.font = '600 43px monospace'
  ctx.textAlign = 'center'
  ctx.fillText(name, 192, 47, 370)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const plate = new T.Mesh(
    new T.PlaneGeometry(width, width / 6),
    new T.MeshBasicMaterial({ transparent: true, map, toneMapped: false, depthWrite: false }),
  )
  plate.position.set(...p)
  group.add(plate)
  return plate
}

function wallet(): Model {
  const group = new T.Group()
  const b = new Assembly()
  // Cantilevered metal wallet and the rails along which the cards are issued.
  b.box(ink, [0, 0.36, 0], 6.9, 0.68, 3.8, 0.24)
  b.box(iron, [0, 0.71, 0], 6.4, 0.15, 3.45, 0.07)
  b.box(ink, [0, 0.65, 0], 5.45, 0.34, 2.25, 0.12)
  b.box(lime, [0, 0.83, 0], 4.95, 0.045, 0.4, 0, true)
  b.box(iron, [0, 1.52, -1.7], 6.7, 2.5, 0.38, 0.17)
  b.box(iron, [0, 0.94, 1.58], 6.7, 1.48, 0.5, 0.18)
  b.box(aluminium, [0, 1.31, 1.59], 6.7, 0.58, 0.52, 0.11)
  b.box(ink, [0, 0.72, 1.79], 5.9, 0.46, 0.12, 0.06)
  b.box(lime, [-1.53, 0.73, 1.86], 2.65, 0.045, 0.01, 0, true)
  for (let i = 0; i < 32; i++)
    b.box(i % 4 ? aluminium : lime, [0.4 + i * 0.076, 0.73, 1.86], 0.031, 0.15, 0.02, 0, true)
  for (const x of [-3.23, 3.23]) {
    b.box(ink, [x, 1.18, 0], 0.48, 1.5, 3.3, 0.15)
    for (let i = 0; i < 6; i++) b.box(aluminium, [x, 1.78, -1.3 + i * 0.5], 0.53, 0.22, 0.11, 0.04)
    b.box(lime, [x, 1.975, 0], 0.08, 0.04, 2.83, 0, true)
  }
  b.build(group)
  const colors = [
    '#aac737',
    '#499d85',
    '#a9775d',
    '#ac8941',
    '#4286b0',
    '#696e6d',
    '#975c9e',
    '#bc7149',
    '#b45973',
  ]
  const names = ['STAMPS', 'LOYALTY', 'MEMBER', 'VIP', 'GIFT', 'BUSINESS', 'TICKET', 'COUPON', 'PASS']
  const logo = new Image()
  const cards = names.map((name, i) => {
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 400
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const ctx = canvas.getContext('2d')!
    let total = 3,
      filled = 0
    function paint(n = total, count = filled) {
      total = n
      filled = count
      const bg = ctx.createLinearGradient(0, 0, 620, 370)
      bg.addColorStop(0, '#2d343b')
      bg.addColorStop(0.33, '#14181d')
      bg.addColorStop(1, colors[i])
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, 640, 400)
      for (let j = 0; j < 29; j++) {
        ctx.strokeStyle = '#ffffff25'
        ctx.beginPath()
        ctx.ellipse(530, 110, 110 + j * 7, 53 + j * 6, -0.84, 0, tau)
        ctx.stroke()
      }
      if (logo.naturalWidth) ctx.drawImage(logo, 37, 35, 254, 48)
      ctx.fillStyle = '#f8fcff'
      ctx.font = 'bold 32px monospace'
      ctx.fillText(name + '  /  0' + (i + 1), 42, 215)
      ctx.font = '22px monospace'
      ctx.fillText('DEMO', 531, 70)
      for (let k = 0; k < total; k++) {
        ctx.beginPath()
        ctx.arc(67 + k * 62, 310, 23, 0, tau)
        ctx.lineWidth = 3
        ctx.strokeStyle = '#edf8ff'
        ctx.stroke()
        if (k < filled) {
          ctx.fillStyle = '#ccff3c'
          ctx.fill()
        }
      }
      for (let k = 0; k < 20; k++) {
        ctx.fillStyle = '#edf8ff'
        ctx.fillRect(475 + k * 6, 271, 1 + ((2 * k) % 5), 78)
      }
      ctx.lineWidth = 1
      map.needsUpdate = true
    }
    paint()
    const g = new RoundedBoxGeometry(4.65, 2.91, 0.094, 1, 0.047)
    const pos = g.attributes.position
    for (let j = 0; j < pos.count; j++)
      g.attributes.uv.setXY(j, pos.getX(j) / 4.65 + 0.5, pos.getY(j) / 2.91 + 0.5)
    const material = new T.MeshStandardMaterial({
      map,
      metalness: 0.17,
      roughness: 0.3,
      emissive: 0xffffff,
      emissiveMap: map,
      emissiveIntensity: 0.35,
    })
    const mesh = new T.Mesh(g, material)
    group.add(mesh)
    return { mesh, paint }
  })
  logo.onload = () => cards.forEach((card) => card.paint())
  logo.src = '/cardevo-lockup.svg'
  let active = 0,
    stamps = 3,
    last = -1,
    prevStep = -1
  const update: Motion = (time, step, value) => {
    if (step === 0) active = Math.max(0, Math.round(value) % 9)
    if (step === 1) stamps = Math.max(2, Math.min(6, value))
    if (value !== last || step !== prevStep) {
      cards[active].paint(stamps, step >= 4 ? Math.round(value * stamps) : 0)
      last = value
      prevStep = step
    }
    cards.forEach(({ mesh }, i) => {
      const offset = ((i - active + 13) % 9) - 4
      const o = Math.abs(offset)
      const d = Math.sin(time * 1.25 + i * 0.8)
      const x = offset ? Math.sign(offset) * (1.36 + 0.38 * o) : 0
      mesh.position.set(x, offset ? 3.14 - 0.13 * o + d * 0.08 : 3.38 + d * 0.14, offset ? -0.46 * o : 0.58)
      mesh.rotation.set(
        -0.19,
        offset ? offset * -0.1 : Math.sin(time * 0.66) * 0.2,
        offset ? offset * -0.125 : 0.03 * d,
      )
      mesh.scale.setScalar(offset ? 0.65 : 1)
    })
  }
  update(0, 0, 0)
  return { group, update }
}

function operations(): Model {
  const group = new T.Group()
  const b = new Assembly()
  b.box(ink, [0, 0.25, -0.9], 7.9, 0.5, 2.5, 0.14)
  b.box(iron, [0, 2.85, -1.22], 7.65, 4.76, 0.66, 0.17)
  for (const x of [-3.95, 3.95]) {
    b.box(ink, [x, 2.5, -1], 0.36, 5, 1.05, 0.1)
    for (let k = 0; k < 16; k++) b.box(aluminium, [x, 1.4 + 0.21 * k, -0.46], 0.37, 0.056, 0.09)
    b.box(ice, [x, 0.79, -0.445], 0.09, 0.92, 0.035, 0, true)
  }
  b.box(white, [0, 5.25, -1.02], 6, 0.045, 0.072, 0, true)
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 2.42
    b.box(ink, [x, 2.93, -0.9], 2.32, 4.25, 0.22, 0.09)
    b.box(iron, [x, 2.882, -0.78], 2.12, 3, 0.04)
    b.box(i === 2 ? lime : ice, [x, 4.36, -0.76], 1.96, 0.026, 0.03, 0, true)
    label(group, ['INBOX', 'PIPELINE', 'OFFER'][i], [x, 4.67, -0.74], 1.93)
  }
  b.box(ink, [0, 0.36, 0.15], 6.58, 0.7, 1.04, 0.14)
  const relays = Array.from({ length: 7 }, (_, i) => {
    const x = (i - 3) * 0.84
    const x2 = (((i * 3 + 2) % 7) - 3) * 0.84
    b.box(iron, [x, 0.21, 2.94], 0.67, 0.42, 1.21, 0.06)
    b.box(ink, [x, 0.43, 2.94], 0.55, 0.09, 0.91, 0.04)
    for (let j = 0; j < 5; j++) b.box(aluminium, [x, 0.49, 2.77 + j * 0.13], 0.45, 0.027, 0.05)
    const on = relay(
      group,
      b,
      [
        [x, 0.47, 2.54],
        [x, 0.22, 2.1],
        [x, 0.22, 0.87],
        [x, 0.78, 0.4],
        [x, 0.98, -0.73],
      ],
      lime,
      0.04,
    )
    const off = relay(
      group,
      b,
      [
        [x, 0.48, 2.54],
        [x2, 0.53 + 0.121 * i, 1.57],
        [x2, 0.94, -0.7],
      ],
      0xf89868,
      0.026,
      false,
    )
    return { on, off }
  })
  b.build(group)
  const records = Array.from({ length: 9 }, (_, i) => {
    const a = new Assembly()
    a.box(i === 0 ? 0xbbeb56 : 0x5b7286, [0, 0, 0], 1.97, 0.78, 0.13, 0.06)
    a.box(i === 0 ? ink : ice, [-0.76, 0, 0.082], 0.13, 0.46, 0.043, 0, true)
    for (let k = 0; k < 3; k++)
      a.box(
        i === 0 ? ink : white,
        [k * 0.07 - 0.07, 0.165 - 0.162 * k, 0.077],
        0.97 + k * 0.14,
        0.06,
        0.02,
        0,
        true,
      )
    return a.build(group)
  })
  const update: Motion = (t, step, value) => {
    relays.forEach(({ on, off }, i) => {
      on(t * 0.56 + i * 0.13, i < step)
      off(t * 0.33 + i * 0.111, i >= step)
    })
    const selected = Math.min(2, Math.max(0, value))
    records.forEach((card, i) => {
      const column = i % 3,
        row = Math.floor(i / 3)
      const index = row === 0 ? (column + selected) % 3 : column
      // Rows move through the pipeline as automations take ownership.
      const k = (t * 0.46 + row * 0.36) % 3
      const ease = (k % 1) ** 2 * (3 - 2 * (k % 1))
      const q = column + Math.floor(k)
      const a = (q % 3) - 1,
        z = ((q + 1) % 3) - 1
      const x = row === 0 || !step ? index - 1 : a + (z - a) * ease
      card.position.set(
        x * 2.42,
        3.81 - row * 1.07,
        -0.62 +
          (i === 0 ? 0.12 : 0.025 * Math.sin(t + i)) +
          (row && step && a > z ? Math.sin(ease * Math.PI) * 0.52 : 0),
      )
      card.rotation.z = i && i > step + 1 ? 0.052 * Math.sin(t + i * 4) : 0
    })
  }
  update(0, 0, 0)
  return { group, update }
}

// Wrap bodywork around progressively sampled cross sections. The two sides of
// each fender follow the tire radius rather than cutting through the wheel.
function skin(b: Assembly, c: number, sections: XYZ[][], caps = true) {
  const coords: number[] = []
  sections.forEach((s, i) => {
    const prev = sections[i - 1]
    if (prev)
      for (let k = 0; k < s.length; k++) {
        const n = (k + 1) % s.length
        coords.push(...prev[k], ...s[k], ...s[n], ...s[n], ...prev[n], ...prev[k])
      }
    if (caps && (!i || i === sections.length - 1))
      for (let k = 2; k < s.length; k++) {
        if (i) coords.push(...s[0], ...s[k], ...s[k - 1])
        else coords.push(...s[0], ...s[k - 1], ...s[k])
      }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  g.computeVertexNormals()
  b.put(g, c, [0, 0, 0])
}

function vehicle(model: number, compact = false) {
  const b = new Assembly()
  const suv = model === 0,
    gt = model === 1
  const paint = [0xc9d2dc, 0xf2bc38, 0x679ec5][model]
  const shoulder = suv ? 1.67 : 1.41
  const wheelY = suv ? 0.682 : 0.576
  const axle = 2.06,
    hood = gt ? -0.82 : -1.32
  const roof = suv ? 2.49 : gt ? 1.957 : 2.13
  const top = suv ? 2.26 : gt ? 0.86 : 1.45
  const rear = suv ? 2.85 : 2.47
  const arch = wheelY + 0.072
  const xs = [-3.52, -3.39, -3.17, -axle - arch - 0.01, hood, 0, 0.9, axle + arch + 0.01, 3.21, 3.43, 3.5]
  for (const x of [-axle, axle]) for (let i = 0; i < 15; i++) xs.push(x + arch * Math.cos((Math.PI * i) / 14))
  xs.sort((a, b) => a - b)
  const sections = xs.map((x): XYZ[] => {
    const d = Math.abs(Math.abs(x) - axle)
    const cut = d <= arch + 0.001
    const sill = cut ? wheelY + Math.sqrt(Math.max(0, arch * arch - d * d)) : 0.33
    const nose = Math.max(0, -x - 1.42)
    const h = shoulder - nose * 0.103 - Math.max(0, -x - 3.21) * 0.49 - Math.max(0, x - 3.14) * 0.22
    const z = 1.36 - Math.max(0, Math.abs(x) - 3.12) * 0.36
    return [
      [x, h + 0.019, 0],
      [x, h, z * 0.75],
      [x, h - 0.02, z * 0.91],
      [x, h - 0.08, z],
      [x, sill + 0.017, z - 0.05],
      [x, sill, z - 0.16],
      [x, sill, -z + 0.16],
      [x, sill + 0.017, -z + 0.05],
      [x, h - 0.08, -z],
      [x, h - 0.02, -z * 0.91],
      [x, h, -z * 0.75],
    ]
  })
  skin(b, paint, sections)
  b.box(ink, [0, 0.55, 0], 6.75, 0.41, 2.1, 0.09)
  for (const side of [-1, 1]) {
    const z = side * 1.3
    b.box(ink, [0, 0.318, z], 2.96, 0.14, 0.12, 0.038)
    b.box(aluminium, [0, 0.34, z * 1.055], 2.64, 0.038, 0.03)
    b.box(paint, [-3.29, 0.49, side * 1.04], 0.41, 0.4, 0.35, 0.08)
    b.box(paint, [3.17, 0.54, side * 1.05], 0.55, 0.47, 0.44, 0.08)
    for (const x of [-axle, axle]) {
      b.disc(ink, [x, wheelY, z * 0.91], wheelY, 0.458, false, 28, [half, 0, 0])
      b.disc(iron, [x, wheelY, z * 1.09], wheelY * 0.73, 0.04, false, 24, [half, 0, 0])
      b.ring(silver, [x, wheelY, z * 1.12], wheelY * 0.71, 0.029, false, tau, 0, [0, 0, 0])
      b.disc(aluminium, [x, wheelY, z * 1.136], wheelY * 0.19, 0.074, false, 10, [half, 0, 0])
      if (!compact) {
        b.box(0xc03723, [x + 0.235, wheelY, z * 1.113], 0.129, 0.32, 0.05, 0.024)
        for (let i = 0; i < 10; i++) {
          const a = (tau * i) / 10
          b.box(
            silver,
            [x + Math.cos(a) * wheelY * 0.384, wheelY + Math.sin(a) * wheelY * 0.384, z * 1.13],
            wheelY * 0.638,
            0.048,
            0.048,
            0,
            false,
            [0, 0, a + 0.15],
          )
        }
        b.ring(ink, [x, wheelY, z * 1.027], arch, 0.052, false, Math.PI, 0, [0, 0, 0])
      }
    }
  }
  // Tinted cabin, reflected strips, pillars and mirror glass.
  const profile: XYZ[] = [
    [hood, shoulder - 0.034, 1.175],
    [hood + 0.85, roof - 0.105, 0.94],
    [hood + 1.06, roof - 0.055, 0.927],
    [top - 0.2, roof - 0.055, 0.946],
    [top, roof - 0.082, 0.966],
    [rear, shoulder - 0.037, 1.19],
  ]
  skin(
    b,
    glass,
    profile.map(([x, h, z]): XYZ[] => [
      [x, shoulder - 0.075, -1.19],
      [x, shoulder - 0.075, 1.19],
      [x, h, z],
      [x, h + 0.044, 0],
      [x, h, -z],
    ]),
  )
  const span = top - hood - 0.85
  b.box(paint, [top - span / 2, roof - 0.043, 0], span, 0.116, 1.912, 0.052)
  b.box(ink, [top - span * 0.46, roof + 0.017, 0], span * 0.7, 0.02, 1.53)
  for (const side of [-1, 1]) {
    for (let i = 1; i < profile.length; i++) {
      const [x, h, z] = profile[i],
        [u, y, w] = profile[i - 1]
      b.bar(paint, [x, h + 0.02, z * side], [u, y + 0.02, w * side], i === 5 ? 0.12 : 0.067)
    }
    b.bar(ink, [0.53, shoulder, side * 1.2], [0.44, roof - 0.05, 0.94 * side], 0.074)
    b.bar(aluminium, [hood, shoulder, 1.2 * side], [rear, shoulder, 1.2 * side], 0.033)
    b.box(ink, [hood + 0.53, shoulder + 0.157, side * 1.32], 0.31, 0.185, 0.43, 0.075)
    b.box(paint, [hood + 0.53, shoulder + 0.219, side * 1.32], 0.314, 0.11, 0.44, 0.051)
    if (!compact) {
      for (const x of gt ? [0.26] : [0.26, 1.34])
        b.box(ink, [x, shoulder - 0.161, 1.357 * side], 0.269, 0.043, 0.039)
      b.box(ink, [0.47, (shoulder + 0.27) / 2, 1.338 * side], 0.016, shoulder - 0.49, 0.021)
      b.bar(aluminium, [-3.27, shoulder - 0.184, 0.76 * side], [hood, shoulder + 0.008, 0.88 * side], 0.016)
    }
    b.box(ink, [-3.487, shoulder - 0.464, 0.864 * side], 0.142, 0.292, 0.641, 0.067, false, [
      0,
      0.25 * side,
      0,
    ])
    b.box(white, [-3.536, shoulder - 0.392, 0.863 * side], 0.081, 0.068, 0.625, 0.019, true, [
      0,
      0.25 * side,
      0,
    ])
    b.box(0xff5634, [3.471, shoulder - 0.213, 0.779 * side], 0.107, 0.127, 0.83, 0.03, true, [
      0,
      -0.139 * side,
      0,
    ])
    b.box(ink, [3.402, 0.48, 0.85 * side], 0.177, 0.172, 0.39, 0.04)
  }
  b.box(ink, [-3.52, shoulder - 0.55, 0], 0.144, 0.49, 1.097, 0.052)
  if (!compact)
    for (let i = -6; i <= 6; i++) b.box(aluminium, [-3.602, shoulder - 0.55, i * 0.073], 0.02, 0.413, 0.023)
  b.box(ink, [-3.5, 0.436, 0], 0.195, 0.221, 2.416, 0.056)
  b.box(ink, [3.514, 0.808, 0], 0.035, 0.25, 0.831)
  if (gt) b.box(ink, [3.227, shoulder + 0.073, 0], 0.327, 0.095, 2.573, 0.044)
  if (suv)
    for (const z of [-0.815, 0.815])
      b.box(ink, [top - span / 2, roof + 0.068, z], span * 0.92, 0.122, 0.062, 0.025)
  return b
}

function automotive(): Model {
  const group = new T.Group()
  const b = new Assembly()
  b.disc(ink, [0, 0.32, 0], 4.24, 0.64)
  b.disc(iron, [0, 0.72, 0], 4.06, 0.21)
  b.disc(ink, [0, 0.83, 0], 3.64, 0.054)
  b.disc(0x070b12, [0, 0.859, 0], 3.13, 0.009, true)
  b.ring(ice, [0, 0.831, 0], 3.854, 0.034)
  for (let i = 0; i < 16; i++) {
    b.ring(i % 4 ? aluminium : lime, [0, 0.445, 0], 4.24, 0.046, true, 0.325, (i * tau) / 16)
    b.box(iron, circle(4.31, 0.338, i, 16), 0.49, 0.592, 0.32, 0.041, false, [0, (i * tau) / 16, 0])
  }
  b.build(group)
  const stage = new T.Group()
  group.add(stage)
  const cars = [0, 1, 2].map((i) => vehicle(i).build(stage, [0, 0.862, 0]))
  const scan = new Assembly()
  scan.box(lime, [0, 0, 0], 0.055, 0.046, 4.14, 0, true)
  for (const z of [-2.07, 2.07]) scan.bar(ice, [0, 0, z], [0, -3.05, z], 0.021, true)
  const beam = scan.build(stage)
  const update: Motion = (time, step, value) => {
    cars.forEach((car, i) => (car.visible = value === i))
    stage.rotation.y = 0.65 + time * 0.225
    beam.visible = step === 1 || step === 2
    beam.position.set(3.57 * Math.cos(time * 1.8), 3.98, 0)
  }
  update(0, 0, 0)
  return { group, update }
}

function energy(): Model {
  const group = new T.Group()
  const b = new Assembly(),
    warm = new Assembly(),
    day = new Assembly()
  // Two intersecting volumes: a glazed living floor and a raised solar canopy.
  b.box(iron, [-0.76, 0.14, -0.28], 5.04, 0.28, 3.54, 0.06)
  for (const [x, y, z, w, h, d] of [
    [-0.83, 1.08, -0.32, 4.52, 1.7, 3.19],
    [-1.28, 2.44, -0.7, 3.61, 1.24, 2.35],
  ]) {
    b.box(silver, [x, y, z], w, h, d, 0.05)
    b.box(ink, [x, y, z + 0.04], w - 0.39, h - 0.29, d, 0.01)
    b.box(glass, [x, y, z + 0.11], w - 0.6, h - 0.46, d)
    b.box(aluminium, [x, y + h / 2, z], w + 0.28, 0.166, d + 0.32, 0.049)
    for (let i = 1; i < 6; i++)
      b.box(ink, [x - w / 2 + 0.24 + (i * (w - 0.48)) / 6, y, z + d / 2 + 0.13], 0.058, h - 0.21, 0.06)
    warm.box(0xffcc85, [x, y, z + 0.115], w - 0.62, h - 0.47, d, 0, true)
    warm.box(white, [x, y - h / 2 + 0.067, z + d / 2 + 0.193], w - 0.29, 0.046, 0.039, 0, true)
  }
  b.box(iron, [1.13, 1.08, 1.28], 0.488, 1.49, 0.18)
  b.box(ice, [1.23, 1.08, 1.39], 0.035, 1, 0.05, 0, true)
  b.box(ink, [-0.74, 2.26, 1.41], 4.22, 0.075, 0.09)
  for (const x of [-2.8, -0.81, 1.32]) b.box(iron, [x, 2.03, 1.41], 0.06, 0.48, 0.06)
  for (const x of [-2.79, 0.15]) b.box(iron, [x, 3.41, -1.47], 0.09, 0.61, 0.09)
  const roof = (x: number, y: number, z: number): XYZ => [x - 1.28, 3.56 + y - z * 0.31, z - 0.57]
  b.box(aluminium, roof(0, 0, 0), 4.09, 0.081, 2.74, 0, false, [0.3, 0, 0])
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++) {
      const x = (i - 2.5) * 0.666,
        z = (j - 1.5) * 0.633
      b.box(0x143456, roof(x, 0.062, z), 0.64, 0.045, 0.63, 0, false, [0.3, 0, 0])
      for (const n of [-1, 0, 1])
        day.box(0x6cb6eb, roof(x + 0.15 * n, 0.09, z), 0.012, 0.012, 0.63, 0, true, [0.3, 0, 0])
    }
  // The vehicle, charger and the high-voltage lattice.
  const ev = vehicle(2, true).build(group, [-0.61, 0.062, 2.98])
  ev.scale.setScalar(0.43)
  ev.rotation.y = -0.12
  b.box(ink, [-0.62, 0.029, 2.95], 3.54, 0.056, 1.74, 0.026)
  b.box(silver, [-2.85, 0.698, 2.34], 0.642, 1.32, 0.42, 0.104)
  b.box(ink, [-2.85, 0.91, 2.55], 0.478, 0.623, 0.086, 0.036)
  b.box(lime, [-2.85, 0.965, 2.609], 0.22, 0.09, 0.04, 0, true)
  const cable = new T.CatmullRomCurve3([
    v(-2.87, 0.697, 2.56),
    v(-2.79, 0.27, 2.9),
    v(-2.55, 0.29, 3.1),
    v(-2.13, 0.53, 3.11),
  ])
  b.put(new T.TubeGeometry(cable, 14, 0.04, 5, false), ink, [0, 0, 0])
  const p = (x: number, y: number, z: number): XYZ => [x + 3.1, y, z - 1.39]
  b.box(iron, p(0, 0.15, 0), 1.48, 0.3, 1.48, 0.065)
  for (const side of [-1, 1])
    for (const dir of [-1, 1]) {
      b.bar(aluminium, p(side * 0.61, 0.25, dir * 0.61), p(0, 4.99, 0), 0.061)
      for (let j = 0; j < 5; j++) {
        const k = 0.61 - j * 0.114,
          l = k - 0.114,
          h = 0.25 + j * 0.89
        b.bar(iron, p(side * k, h, dir * k), p(-side * l, h + 0.89, dir * l), 0.033)
        b.bar(iron, p(side * k, h, dir * k), p(side * l, h + 0.89, -dir * l), 0.033)
      }
    }
  for (const h of [3.51, 4.43]) {
    b.box(aluminium, p(0, h, 0), 2.19, 0.12, 0.19)
    for (const side of [-1, 1]) {
      b.bar(aluminium, p(side * 0.94, h, 0), p(0, h + 0.5, 0), 0.044)
      b.disc(ice, p(side * 0.99, h - 0.14, 0), 0.081, 0.31, true, 9)
    }
  }
  b.disc(0xff7654, p(0, 5, 0), 0.073, 0.123, true, 9)
  // Stationary storage.
  for (let i = 0; i < 3; i++) {
    const x = 2.32 + i * 0.52
    b.box(silver, [x, 1.03, 1.51], 0.493, 1.99, 1.32, 0.079)
    b.box(iron, [x, 1.04, 2.16], 0.373, 1.65, 0.062)
    for (let k = 0; k < 8; k++)
      b.box(k < 6 ? lime : ink, [x, 0.42 + k * 0.16, 2.192], 0.219, 0.071, 0.043, 0, k < 6)
  }
  b.box(iron, [-1.42, 0.373, 1.426], 2.866, 0.273, 0.363, 0.04)
  for (let i = 0; i < 16; i++) {
    const x = -2.72 + i * 0.174
    const radius = 0.145 + 0.044 * Math.sin(i * 1.32)
    b.put(new T.IcosahedronGeometry(radius, 0), i % 4 ? 0x4c6446 : 0x667842, [x, 0.525, 1.416])
  }
  for (const x of [-3.61, -3.93])
    for (const z of [-1.57, -1.03, -0.39]) {
      const h = 1.168 + 0.396 * Math.sin(x * 5 + z * 2)
      b.bar(iron, [x, 0.121, z], [x, h * 0.563, z], 0.087)
      b.disc(0x456754, [x, 0.849 * h, z], 0.312, 0.943 * h, false, 6, undefined, 0.072)
    }
  const main: XYZ = [1.54, 0.22, 0.71]
  const solar = relay(
    group,
    b,
    [roof(1.95, 0.104, 1.22), [0.82, 3.16, 0.89], [0.82, 2.18, 0.89], [1.54, 2.18, 0.89], main],
    lime,
    0.048,
  )
  const grid = relay(
    group,
    b,
    [p(0.99, 4.26, 0), p(0.99, 0.23, 0), [4.09, 0.23, 0.69], main],
    0xffac55,
    0.039,
  )
  const storage = relay(
    group,
    b,
    [main, [1.96, 0.21, 1.17], [1.96, 1.45, 1.17], [2.28, 1.45, 1.17]],
    ice,
    0.041,
  )
  const charging = relay(
    group,
    b,
    [
      [0.83, 0.21, 1.37],
      [0.83, 0.12, 1.81],
      [-2.85, 0.12, 1.81],
      [-2.85, 0.14, 2.33],
    ],
    lime,
    0.042,
  )
  const glow = warm.build(group),
    cells = day.build(group)
  const home = b.build(group)
  const material = (home.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material
  const update: Motion = (time, step, value) => {
    const night = step === 1
    glow.visible = night
    cells.visible = !night
    material.color.setHex(night ? 0x7284b0 : 0xffffff)
    solar(time * (0.74 + 0.4 * value), !night && value > -1)
    grid(time * 0.76, night ? value < 1 : value < 0)
    charging(time * 0.52, !night && value > 0)
    storage((night ? -1 : 1) * time * (0.34 + value * 0.64), value > 0)
  }
  update(0, 0, 1)
  return { group, update }
}

function agents(): Model {
  const group = new T.Group()
  const b = new Assembly()
  b.disc(iron, [0, 0.28, 0], 1.91, 0.56, false, 14)
  b.disc(ink, [0, 0.57, 0], 1.63, 0.19, false, 14)
  b.disc(iron, [0, 1.4, 0], 1.07, 1.69, false, 7, undefined, 0.62)
  for (let i = 0; i < 7; i++) {
    b.bar(ice, circle(1.16, 0.63, i, 7), circle(0.73, 2.24, i, 7), 0.044, true)
    b.bar(iron, circle(1.17, 0.23, i, 7), circle(3.43, 0.109, i, 7), 0.115)
    b.bar(i % 3 ? ice : lime, circle(1.17, 0.34, i, 7), circle(3.43, 0.215, i, 7), 0.022, true)
  }
  for (const r of [2.83, 3.54, 4.36]) b.ring(r === 3.54 ? ice : iron, [0, 0.11, 0], r, 0.021, r === 3.54)
  b.ring(lime, [0, 2.28, 0], 0.73, 0.039)
  b.build(group)
  const brain = new Assembly()
  brain.put(new T.IcosahedronGeometry(0.79, 0), silver, [0, 0, 0])
  brain.put(new T.IcosahedronGeometry(0.62, 0), lime, [0, 0, 0], true)
  brain.ring(white, [0, 0, 0], 1.091, 0.028, true, 5.25, 0.4, [0.6, 0, 0])
  brain.ring(ice, [0, 0, 0], 1.23, 0.035, true, 4.96, -0.3, [0, 1, 1.19])
  const mind = brain.build(group, [0, 3.52, 0])
  const shell = (mind.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material
  shell.transparent = true
  shell.opacity = 0.55
  shell.depthWrite = false
  const machines = ['INBOX', 'SOCIAL', 'CRM', 'ANALYTICS', 'ADS', 'RESEARCH', 'QA'].map((name, i) => {
    const a = new Assembly()
    const shade = [silver, aluminium, silver, iron, aluminium, iron, silver][i]
    const led = [ice, 0xffaa6b, lime, 0x71ffe4, 0xf5c581, 0xc0adff, white][i]
    const shape = i % 3,
      w = 1.07 + shape * 0.067,
      h = 0.71 + shape * 0.049
    // Floating optical heads with individual sensors, casings and accessories.
    a.box(shade, [0, 0, 0], w, h, 0.85, shape ? 0.15 : 0.24)
    a.box(ink, [0, 0.027, 0.337], w * 0.885, 0.48, 0.34, 0.162)
    a.disc(ink, [0, -0.468, 0], 0.345, 0.26, false, 10, undefined, 0.46)
    a.ring(led, [0, -0.598, 0], 0.315, 0.04)
    if (i === 1 || i === 5) {
      for (const side of [-1, 1]) {
        a.bar(iron, [side * 0.27, 0.33, 0], [side * 0.38, 0.67, 0], 0.04)
        a.disc(led, [side * 0.38, 0.67, 0], 0.078, 0.12, true, 8)
      }
    }
    for (const side of [-1, 1]) {
      if (shape === 0) a.box(led, [side * 0.146, 0.049, 0.517], 0.083, 0.192, 0.041, 0.018, true)
      if (shape === 1)
        a.box(led, [side * 0.195, 0.041, 0.509], 0.321, 0.067, 0.017, 0, true, [
          0,
          0,
          side * (i === 1 ? -0.171 : 0.127),
        ])
      if (i === 4 || i === 6) {
        a.box(shade, [side * 0.762, 0.052, 0], 0.34, 0.529, 0.412, 0.086, false, [0, 0, side * 0.26])
        a.box(led, [side * 0.797, 0.184, 0.023], 0.352, 0.058, 0.421, 0, true, [0, 0, side * 0.26])
      } else {
        a.disc(iron, [side * (w * 0.5), 0, 0], 0.183, 0.122, false, 12, [0, 0, half])
        a.disc(led, [side * (w * 0.5 + 0.071), 0, 0], 0.093, 0.034, true, 10, [0, 0, half])
      }
    }
    if (shape === 2) {
      a.disc(iron, [0, 0.04, 0.5], 0.181, 0.097, false, 18, [half, 0, 0])
      a.disc(led, [0, 0.04, 0.551], 0.122, 0.017, true, 12, [half, 0, 0])
      a.disc(ink, [0, 0.04, 0.569], 0.061, 0.026, false, 10, [half, 0, 0])
    }
    if (i === 3) {
      a.box(ink, [0, 0.444, -0.161], 0.79, 0.357, 0.098)
      for (let j = 0; j < 5; j++)
        a.box(led, [-0.29 + j * 0.14, 0.38 + j * 0.017, -0.09], 0.088, 0.14 + 0.037 * j, 0.03, 0, true)
    }
    const bot = a.build(group)
    label(bot, name, [0, -0.753, 0.24], 1.76)
    return bot
  })
  const marker = new Assembly()
  marker.ring(lime, [0, 0, 0], 1.104, 0.044, true, 5.08, -0.97, [0, 0, 0])
  const focus = marker.build(group)
  const pipe = new Assembly()
  pipe.disc(lime, [0, 0.5, 0], 0.034, 1, true, 8)
  const link = pipe.build(group)
  const impulse = new Assembly()
  impulse.put(new T.OctahedronGeometry(0.154, 1), white, [0, 0, 0], true)
  const bead = impulse.build(group)
  const update: Motion = (time, step) => {
    mind.rotation.y = time * 0.67
    mind.rotation.z = time * 0.38
    machines.forEach((bot, i) => {
      const a = (i / 7) * tau + 0.124 * Math.sin(time * 0.33)
      const active = step === i + 1
      bot.position.set(
        ...polar(
          3.64,
          a,
          (active ? 0.311 : 0) + 2.427 - 1.228 * Math.cos(a) + 0.21 * Math.sin(time * 2.15 + i),
        ),
      )
      bot.rotation.set(
        -0.19 + 0.078 * Math.sin(time + i),
        0.217 * Math.sin(time * 0.42 + 2 * i),
        0.086 * Math.cos(1.43 * time - i),
      )
      bot.scale.setScalar(active ? 1.32 : 1)
      if (active) {
        focus.position.copy(bot.position)
        focus.scale.setScalar(1.13 + 0.045 * Math.sin(time * 6))
        const dir = bot.position.clone().sub(mind.position)
        link.position.copy(mind.position)
        link.scale.y = dir.length() - 0.727
        link.quaternion.setFromUnitVectors(up, dir.normalize())
        bead.position.copy(mind.position).lerp(bot.position, 0.21 + 0.56 * ((time * 1.56) % 1))
      }
    })
    link.visible = focus.visible = bead.visible = step > 0
  }
  update(0, 0, 0)
  return { group, update }
}

const stations: XYZ[] = [
  [-2.15, 0.84, 2.31],
  [-3.39, 1.43, -0.77],
  [0, 2.67, -2.61],
  [3.39, 1.43, -0.77],
  [2.15, 0.84, 2.31],
]
function laboratory(): Model {
  const group = new T.Group()
  const b = new Assembly()
  // Five test benches connected as a routed bus. Physical stack in the center.
  b.disc(ink, [0, 0.246, 0], 1.86, 0.492)
  b.ring(ice, [0, 0.455, 0], 1.867, 0.026)
  const lanes = stations.map(([x, y, z], i) => {
    b.disc(iron, [x, 0.42 * y, z], 1.04, 0.84 * y, false, 8, undefined, 0.72)
    b.disc(ink, [x, 0.87 * y, z], 0.979, 0.26 * y, false, 8)
    b.ring(ice, [x, y + 0.023, z], 0.843, 0.026)
    for (let n = 0; n < 8; n++) {
      const a = (tau * n) / 8
      const rx = Math.sin(a),
        rz = Math.cos(a)
      b.bar(aluminium, [x + rx * 0.976, 0.04, z + rz * 0.976], [x + rx * 0.613, y, z + rz * 0.613], 0.054)
    }
    const [u, h, w] = stations[(i + 1) % 5]
    return relay(
      group,
      b,
      [
        [x, y, z],
        [(2 * x + u) / 3, 0.627, (2 * z + w) / 3],
        [(x + 2 * u) / 3, 0.627, (z + 2 * w) / 3],
        [u, h, w],
      ],
      ice,
      0.038,
    )
  })
  b.build(group)
  const layers = Array.from({ length: 4 }, (_, i) => {
    const a = new Assembly()
    const size = 2 - i * 0.247
    a.box(i === 3 ? lime : ink, [0, 0, 0], size, 0.235, size, 0.06, i === 3)
    a.box(silver, [0, 0.126, 0], size * 0.86, 0.081, size * 0.86)
    a.box(glass, [0, 0.188, 0], size * 0.75, 0.053, size * 0.75)
    for (let n = 0; n < 8; n++) {
      const x = ((n - 3.5) * size) / 9
      for (const side of [-1, 1]) {
        a.box(ice, [x, 0, (side * size) / 2], 0.062, 0.087, 0.19, 0, true)
        a.box(ice, [(side * size) / 2, 0, x], 0.19, 0.087, 0.062, 0, true)
      }
    }
    return a.build(group)
  })
  const nodes = stations.map(([x, y, z], i) => {
    const a = new Assembly()
    if (i === 0) {
      a.box(silver, [0, 0, 0], 1.86, 1.348, 0.22, 0.077)
      a.box(ink, [0, 0, 0.115], 1.668, 1.135, 0.045)
      a.box(ice, [-0.574, 0, 0.142], 0.365, 0.926, 0.028, 0, true)
      for (let k = 0; k < 4; k++)
        a.box(
          k === 1 ? lime : aluminium,
          [0.18, 0.34 - k * 0.217, 0.143],
          0.734 + 0.121 * Math.sin(k * 3.4),
          0.072,
          0.022,
          0,
          true,
        )
    } else if (i === 1) {
      for (const j of [-1, 0, 1]) {
        a.box(aluminium, [0, j * 0.444, 0], 1.733, 0.381, 1.09, 0.071)
        a.box(ink, [0, j * 0.444, 0.539], 1.589, 0.28, 0.044)
        for (let k = 0; k < 8; k++)
          a.box(k < 6 ? iron : lime, [-0.62 + k * 0.173, j * 0.444, 0.566], 0.077, 0.125, 0.02, 0, k >= 6)
      }
    } else if (i === 2) {
      for (const j of [-1, 0, 1]) {
        a.disc(iron, [0, j * 0.47, 0], 0.815, 0.336)
        a.ring(lime, [0, j * 0.47 - 0.148, 0], 0.819, 0.029)
      }
      a.disc(silver, [0, 0.66, 0], 0.751, 0.071)
    } else if (i === 3) {
      for (const j of [-1, 1])
        a.ring(j === 1 ? ice : silver, [j * 0.355, 0, 0], 0.491, 0.136, j === 1, tau, 0, [
          half + j * 0.574,
          0,
          0,
        ])
    } else {
      a.box(iron, [0, 0, 0], 1.67, 1.386, 0.31, 0.078)
      a.box(ink, [0, 0, 0.15], 1.493, 1.25, 0.037)
      for (const j of [-1, 0, 1]) {
        a.disc(silver, [-0.474, j * 0.388, 0.21], 0.123, 0.042, false, 8, [half, 0, 0])
        a.box(j === 1 ? lime : ice, [0.196, j * 0.388, 0.21], 0.844, 0.101, 0.029, 0, true)
      }
    }
    return a.build(group, [x, y + 1.062, z])
  })
  const highlight = new Assembly()
  highlight.ring(lime, [0, -0.841, 0], 1.158, 0.048)
  for (let i = 0; i < 4; i++) highlight.ring(lime, [0, 0, 0], 1.392, 0.026, true, 1.001, i * half, [0, 0, 0])
  const active = highlight.build(group)
  const update: Motion = (t, step, value) => {
    layers.forEach((layer, i) => {
      layer.position.y =
        0.94 +
        i * (0.452 + 0.103 * Math.sin(t * 0.84) + 0.031 * value) +
        0.075 * Math.cos(t * 2.05 + i * 0.46)
      layer.rotation.y = t * 0.267 + Math.sin(t * 0.731) * 0.129 * i
    })
    nodes.forEach((node, i) => {
      node.position.y = stations[i][1] + 1.09 + 0.097 * Math.cos(t * 2 + i) + (i + 1 === step ? 0.319 : 0)
      node.rotation.y = 0.264 * Math.sin(t * 0.83 + i)
      node.rotation.x = -0.174
      if (step === i + 1) {
        active.position.copy(node.position)
        active.rotation.z = 0.049 * Math.sin(t * 5)
      }
      lanes[i](t * (step ? 1.21 : 0.45) + i * 0.2)
    })
    active.visible = step > 0
  }
  update(0, 0, 0)
  return { group, update }
}

// Low-detail landmarks retain the same silhouettes at city scale. Each rigid
// assembly uses one draw per finish, with no text textures or transparent parts.
function landmark(id: number): Model {
  const group = new T.Group()
  const b = new Assembly(),
    moving = new Assembly()
  if (id === 1) {
    b.box(iron, [0, 0.85, 0], 6.73, 1.66, 3.54)
    b.box(aluminium, [0, 1.33, 1.763], 6.7, 0.53, 0.08)
    b.box(ink, [0, 0.721, 1.774], 5.94, 0.462, 0.119)
    b.box(lime, [-1.52, 0.724, 1.848], 2.65, 0.066, 0.032, 0, true)
    b.box(ink, [0, 1.695, 0], 5.83, 0.08, 2.51)
    for (const i of [-4, -2, 2, 4]) {
      const o = Math.abs(i)
      const x = Math.sign(i) * (1.36 + 0.38 * o)
      b.box(o === 4 ? 0x9ca6c9 : 0x415d73, [x, 3.14 - 0.13 * o, -0.46 * o], 3.02, 1.893, 0.122, 0, false, [
        -0.19,
        -0.1 * i,
        -0.125 * i,
      ])
    }
    moving.box(0x41542d, [0, 0, 0], 4.65, 2.91, 0.121)
    moving.box(white, [-1.037, 1, 0.072], 1.979, 0.227, 0.03, 0, true)
    moving.box(lime, [1.734, -0.87, 0.072], 0.624, 0.652, 0.03, 0, true)
    for (let i = 0; i < 3; i++)
      moving.disc(white, [-1.822 + i * 0.472, -0.836, 0.068], 0.152, 0.04, true, 8, [half, 0, 0])
  } else if (id === 2) {
    b.box(iron, [0, 2.597, -1.23], 8.072, 5.206, 0.709)
    b.box(white, [0, 5.23, -1], 6, 0.071, 0.089, 0, true)
    for (const i of [-1, 0, 1]) {
      const x = i * 2.412
      b.box(ink, [x, 2.923, -0.836], 2.314, 4.228, 0.14)
      b.box(i === 1 ? lime : ice, [x, 4.573, -0.757], 1.928, 0.078, 0.042, 0, true)
      for (let j = 0; j < 3; j++) {
        const y = 3.79 - j * 1.093
        b.box(i === -1 && !j ? lime : 0x627992, [x, y, -0.643], 1.984, 0.778, 0.131)
        b.box(i === -1 && !j ? ink : white, [x - 0.221, y, -0.555], 1.19, 0.084, 0.061, 0, true)
      }
    }
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 0.84
      b.box(iron, [x, 0.212, 2.94], 0.67, 0.42, 1.21)
      b.bar(i % 3 ? lime : ice, [x, 0.444, 2.54], [x, 0.514, -0.817], 0.045, true)
    }
  } else if (id === 3) {
    b.disc(ink, [0, 0.424, 0], 4.239, 0.844, false, 28)
    b.ring(ice, [0, 0.837, 0], 3.846, 0.056)
    b.ring(lime, [0, 0.447, 0], 4.231, 0.055)
    const car = vehicle(0, true).build(group, [0, 0.851, 0])
    b.build(group)
    return {
      group,
      update(t) {
        car.rotation.y = 0.65 + t * 0.225
      },
    }
  } else if (id === 4) {
    b.box(silver, [-0.8, 1, -0.28], 4.618, 1.981, 3.3)
    b.box(silver, [-1.28, 2.423, -0.7], 3.64, 1.268, 2.36)
    b.box(glass, [-0.8, 1, 1.38], 3.821, 1.456, 0.121)
    b.box(glass, [-1.28, 2.435, 0.48], 3.218, 0.916, 0.114)
    b.box(aluminium, [-1.28, 3.46, -0.57], 4.09, 0.18, 2.74, 0, false, [0.3, 0, 0])
    for (const i of [-1, 0, 1])
      for (const j of [-1, 1]) {
        b.box(
          0x214972,
          [-1.28 + i * 1.32, 3.56 - 0.192 * j, -0.57 + 0.636 * j],
          1.277,
          0.026,
          1.26,
          0,
          false,
          [0.3, 0, 0],
        )
      }
    for (const i of [-1, 0, 1]) {
      b.box(silver, [2.84 + 0.55 * i, 1, 1.51], 0.49, 2, 1.321)
      b.box(lime, [2.84 + 0.55 * i, 1, 2.181], 0.179, 1.14, 0.04, 0, true)
    }
    for (const d of [-1, 1]) {
      b.bar(aluminium, [3.11 + 0.611 * d, 0.087, -1.387], [3.11, 4.977, -1.387], 0.092)
      b.box(aluminium, [3.11, 3.965 + d * 0.48, -1.387], 2.201, 0.17, 0.212)
    }
    b.bar(lime, [0.72, 3.165, 0.619], [0.752, 0.15, 1.62], 0.066, true)
    b.bar(lime, [0.752, 0.15, 1.62], [2.321, 0.152, 1.62], 0.066, true)
    b.box(0x64a6da, [-0.552, 0.418, 2.872], 2.94, 0.49, 1.074)
    b.box(glass, [-0.295, 0.739, 2.872], 1.505, 0.351, 1.024)
    for (const x of [-1.469, 0.371]) b.disc(ink, [x, 0.272, 2.871], 0.281, 1.112, false, 10, [half, 0, 0])
  } else if (id === 5) {
    b.disc(iron, [0, 1.226, 0], 1.309, 2.19, false, 7, undefined, 0.62)
    b.ring(ice, [0, 0.114, 0], 3.53, 0.036)
    b.ring(lime, [0, 2.31, 0], 0.73, 0.049)
    for (let i = 0; i < 7; i++) {
      const [x, y, z] = circle(3.64, 2.41 - 1.228 * Math.cos((i * tau) / 7), i, 7)
      b.bar(ice, [0, 0.263, 0], [x, 0.146, z], 0.026, true)
      b.box(silver, [x, y, z], 1.134, 0.756, 0.781)
      b.box(ink, [x, y, z + 0.357], 1.039, 0.541, 0.261)
      b.box(i % 2 ? lime : ice, [x, y, z + 0.501], 0.533, 0.134, 0.042, 0, true)
      b.disc(iron, [x, y - 0.478, z], 0.324, 0.284, false, 7)
    }
    moving.put(new T.IcosahedronGeometry(0.779), lime, [0, 0, 0], true)
    moving.ring(ice, [0, 0, 0], 1.181, 0.038, true, 5.26, 0.1, [0, 1, 1.19])
  } else {
    for (const [x, y, z] of stations) {
      b.disc(iron, [x, y / 2, z], 1.041, y, false, 8, undefined, 0.786)
      b.bar(ice, [x, y, z], [0, 0.35, 0], 0.054, true)
      b.ring(ice, [x, y + 0.03, z], 0.844, 0.039)
      if (!x) {
        for (const j of [-1, 0, 1]) {
          b.disc(aluminium, [0, y + j * 0.477 + 1.031, z], 0.793, 0.348, false, 12)
          b.disc(lime, [0, y + j * 0.477 + 0.836, z], 0.815, 0.053, true, 12)
        }
      } else {
        b.box(aluminium, [x, y + 1, z], 1.662, 1.351, 0.421)
        b.box(ink, [x, y + 1, z + 0.228], 1.5, 1.153, 0.068)
        for (const k of [-1, 0, 1])
          b.box(k ? ice : lime, [x, y + 1 + k * 0.272, z + 0.272], 0.956, 0.084, 0.024, 0, true)
      }
    }
    for (let i = 0; i < 4; i++) {
      const size = 2 - i * 0.247
      moving.box(i === 3 ? lime : iron, [0, i * 0.512, 0], size, 0.282, size, 0, i === 3)
      moving.box(ice, [0, i * 0.512 - 0.137, 0], size + 0.034, 0.042, size + 0.034, 0, true)
    }
  }
  b.build(group)
  const part = moving.build(group)
  return {
    group,
    update(t) {
      if (id === 1) {
        part.position.set(0, 3.38 + Math.sin(t * 1.25) * 0.14, 0.58)
        part.rotation.set(-0.19, Math.sin(t * 0.66) * 0.2, 0)
      }
      if (id === 5) {
        part.position.y = 3.52
        part.rotation.set(0, t * 0.67, t * 0.38)
      }
      if (id === 6) {
        part.position.y = 0.94
        part.rotation.y = t * 0.267
      }
    },
  }
}

export function district(id: number) {
  const group = new T.Group()
  const far = landmark(id)
  group.add(far.group)
  let detail: Model | undefined
  return {
    group,
    update(time: number, step: number, value: number, distant = false) {
      if (!distant && !detail) {
        detail = [wallet, operations, automotive, energy, agents, laboratory][id - 1]()
        group.add(detail.group)
      }
      far.group.visible = distant
      if (detail) detail.group.visible = !distant
      if (distant) far.update(time, step, value)
      else detail?.update(time, step, value)
    },
  }
}
