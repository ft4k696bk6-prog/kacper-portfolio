import * as T from 'three'
import { stoneMap, printMap, tileFloor, wallWashMap } from './hallSurfaces'

type V = [number, number, number]
type UV = [number, number, number, number]
type Batch = { xyz: number[]; uv: number[]; rgb: number[]; tris: number[] }
const { PI, sin, cos, abs, floor, max, min } = Math
const axis = 0.4134
const turn = 2 * PI
const datum = -2.85
const bay = turn / 12
const polar = (a: number, r: number, y: number, u = 0): V => [
  sin(a - axis) * r + cos(a - axis) * u,
  y,
  -cos(a - axis) * r + sin(a - axis) * u,
]
const balcony = (a: number) => 11.9 + 1.5 * sin(a * 3 + 1.1) + 0.46 * cos(a * 5)
const ceiling = (a: number) => 8.65 + 1.76 * cos(a * 3 + 0.4)
const tint = 0x9ca9aa,
  graphite = 0x1b2226,
  chrome = 0x7d8788,
  dark = 0x11161a,
  porcelain = 0xbeb9b0
const white = 0xe3f6ff,
  lamp = 0xffecd4
const full: UV = [0, 0, 1, 1]

/** A gallery built on twelve radial bays and a continuous, variable-radius mezzanine.
 * Ambient occlusion, indirect light and accent lighting are baked into the vertex
 * colours. Only metallic edge profiles and glass need per-fragment lighting.
 */
export function makeHall(low: boolean) {
  const group = new T.Group()
  group.name = 'Engineering Museum · West atrium'
  const stone = stoneMap(low),
    printing = printMap(),
    soft = wallWashMap()
  const shared = { side: T.DoubleSide, vertexColors: true }
  const unlit = { ...shared, toneMapped: false }
  const surfaces = {
    concrete: new T.MeshBasicMaterial({ ...unlit, map: stone }),
    paint: new T.MeshBasicMaterial(unlit),
    glow: new T.MeshBasicMaterial({ ...unlit, fog: false }),
    satin: new T.MeshStandardMaterial({ ...shared, roughness: 0.43, metalness: 0.74 }),
    titanium: new T.MeshStandardMaterial({ ...shared, roughness: 0.25, metalness: 0.82 }),
    glass: new T.MeshStandardMaterial({
      ...shared,
      roughness: 0.26,
      metalness: 0.6,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      forceSinglePass: true,
    }),
    print: new T.MeshBasicMaterial({ ...unlit, map: printing, alphaTest: 0.32 }),
    wash: new T.MeshBasicMaterial({
      ...unlit,
      map: soft,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      forceSinglePass: true,
    }),
    ao: new T.MeshBasicMaterial({
      ...unlit,
      map: soft,
      transparent: true,
      depthWrite: false,
      forceSinglePass: true,
    }),
  }
  // The dolly can pass behind the gallery. Section the set in a plane normal
  // to the current view, never cutting the subject or the floor underneath it.
  for (const m of Object.values(surfaces)) {
    m.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying float vSection;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nvSection = dot(normalize(cameraPosition), (modelMatrix*vec4(transformed,1.)).xyz);',
        )
      shader.fragmentShader =
        'varying float vSection;\n' +
        shader.fragmentShader.replace(
          '#include <clipping_planes_fragment>',
          '#include <clipping_planes_fragment>\nif(vSection>6.05) discard;',
        )
    }
  }
  type Material = keyof typeof surfaces
  const batches = new Map<Material, Batch>()
  const c = new T.Color()
  function quad(
    key: Material,
    col: number,
    p: V,
    q: V,
    s: V,
    t: V,
    uv: UV = full,
    level = 1,
    b = level,
    d = b,
    e = d,
  ) {
    let set = batches.get(key)
    if (!set) {
      set = { xyz: [], uv: [], rgb: [], tris: [] }
      batches.set(key, set)
    }
    const n = set.xyz.length / 3
    set.xyz.push(...p, ...q, ...s, ...t)
    set.uv.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3])
    c.setHex(col)
    for (const a of [level, b, d, e]) set.rgb.push(c.r * a, c.g * a, c.b * a)
    set.tris.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  // A vertical mullion or sill described in the frame tangent to its bay.
  function trim(
    a: number,
    r: number,
    h: number,
    w: number,
    y: number,
    d: number,
    col: number,
    u = 0,
    key: Material = 'satin',
    lean = 0,
  ) {
    const inner = r - d * 0.5,
      outer = r + d * 0.5,
      left = u - w * 0.5,
      right = u + w * 0.5
    const p = polar(a, inner, h, left),
      q = polar(a, inner, h, right),
      s = polar(a, outer, h, right),
      t = polar(a, outer, h, left)
    const z = polar(a, inner + lean, h + y, left),
      x = polar(a, inner + lean, h + y, right),
      v = polar(a, outer + lean, h + y, right),
      l = polar(a, outer + lean, h + y, left)
    quad(key, col, p, q, x, z, [0, 0, w / 2, y / 2])
    quad(key, col, q, s, v, x, [0, 0, d / 2, y / 2], 0.54)
    quad(key, col, s, t, l, v, [0, 0, w / 2, y / 2], 0.39)
    quad(key, col, t, p, z, l, [0, 0, d / 2, y / 2], 0.74)
    quad(key, col, z, x, v, l, full, 1.08)
    quad(key, col, t, s, q, p, full, 0.3)
  }
  function panel(
    a: number,
    r: number,
    h: number,
    w: number,
    y: number,
    col: number,
    u = 0,
    key: Material = 'paint',
    level = 1,
    uv: UV = full,
  ) {
    const f = u - w * 0.5,
      g = u + w * 0.5
    quad(
      key,
      col,
      polar(a, r, h, f),
      polar(a, r, h, g),
      polar(a, r, h + y, g),
      polar(a, r, h + y, f),
      uv,
      level,
    )
  }
  function puddle(
    a: number,
    r: number,
    h: number,
    w: number,
    d: number,
    col: number,
    level: number,
    key: 'ao' | 'wash',
    u = 0,
  ) {
    quad(
      key,
      col,
      polar(a, r - d * 0.5, h, u - w * 0.5),
      polar(a, r - d * 0.5, h, u + w * 0.5),
      polar(a, r + d * 0.5, h, u + w * 0.5),
      polar(a, r + d * 0.5, h, u - w * 0.5),
      full,
      level,
    )
  }
  function arc(
    a: number,
    b: number,
    r: number,
    h: number,
    y: number,
    col: number,
    key: Material = 'paint',
    level = 1,
  ) {
    quad(key, col, polar(a, r, h), polar(b, r, h), polar(b, r, h + y), polar(a, r, h + y), full, level)
  }
  const floorMesh = new T.Mesh(new T.CircleGeometry(20, 88), tileFloor(stone, low, printing))
  floorMesh.rotation.x = -PI / 2
  floorMesh.position.y = datum
  group.add(floorMesh)
  // Backing wall: deep coffers, cast stone lift cores and double-height reveal slots.
  for (let i = 0; i < 12; i++) {
    const a = i * bay,
      wt = bay * 0.5
    const glazing = i % 3 === 0,
      wall = glazing ? 0x39464d : 0x544d46
    const center = 17.36,
      half = center * Math.tan(wt) + 0.015
    panel(a, center, -3, half * 2, 11, 0x0c1015)
    for (const side of [-1, 1]) {
      const slit = side * (half - 0.5)
      const bright = side === 1 ? white : lamp
      panel(a, 17.33, datum + 0.1, 0.82, 8.48, bright, slit, 'glow', glazing ? 0.51 : 0.41)
      panel(a, 17.31, 1.77, 0.83, 6.1, bright, slit, 'glow', 0.74)
      for (let j = 0; j < 4; j++) trim(a, 17.19, datum, 0.053, 9, 0.09, 0x3c3936, slit - 0.37 + 0.25 * j)
      panel(a, 17.27, datum, 0.25, 8.5, bright, slit, 'glow')
      panel(a, 16.29, datum - 1.6, 3.8, 11, bright, slit, 'wash', 0.23)
      panel(a, 16.04, 0.7, 6.4, 8.65, bright, slit, 'wash', 0.14)
      trim(a, 17.04, datum, 0.08, 9, 0.5, graphite, slit)
      trim(a, 16.98, datum, 0.22, 9, 0.68, 0x36393b, side * (half - 0.048))
      const w = half - 1.08
      for (let j = 0; j < 4; j++) {
        const u = side * (0.136 + ((j + 0.5) * w) / 4)
        for (let k = 0; k < 4; k++) {
          const y = datum + k * 2.15,
            l = (j + 0.5) / 4
          const f = (0.4 + l * 1.35) * (k === 0 ? 0.73 : k === 2 ? 1.26 : 1)
          const ht = k === 3 ? 3.99 : 2.13
          const lo = u - w / 8 + 0.009,
            hi = u + w / 8 - 0.009
          quad(
            'concrete',
            wall,
            polar(a, 16.91, y + 0.01, lo),
            polar(a, 16.91, y + 0.01, hi),
            polar(a, 16.91, y + ht, hi),
            polar(a, 16.91, y + ht, lo),
            [j * 0.5, k * 0.85, j * 0.5 + 0.5, k * 0.85 + ht * 0.4],
            f * 0.82,
            f * 0.89,
            f * 1.22,
            f,
          )
        }
      }
      const fins = low ? 14 : 23
      if ((i % 3 !== 1 && side === 1) || i % 3 === 1) {
        for (let j = 0; j < fins; j++) {
          const u = side * (0.28 + ((j + 0.5) * 2.84) / fins)
          trim(a, 16.84, datum, 0.048, 8.65, 0.21, i % 3 === 0 ? 0x384146 : 0x48413b, u, 'paint')
        }
      }
      trim(a, 16.73, datum, 0.125, 8.85, 0.54, 0x2a2a27, side * 0.13)
      trim(a, 16.53, datum, 0.043, 8.85, 0.115, side === 1 ? white : lamp, side * 0.14, 'glow')
      panel(a, 16.42, -3.5, 1.64, 10, bright, side * 0.14, 'wash', 0.12)
    }
    trim(a, 16.81, datum, half * 2, 0.21, 0.17, dark)
    trim(a, 16.78, datum + 0.21, half * 2, 0.032, 0.17, lamp, 0, 'glow')
  }
  // A wide, folded perimeter roof. The lower lip follows the mezzanine,
  // while the glazing is held by independent radial titanium fins.
  const count = low ? 132 : 228
  function crown(t: number, r: number, y: number): V {
    return polar(t, ceiling(t) + r, 4.25 + y + 0.24 * sin(2 * t + 0.45))
  }
  for (let i = 0; i < count; i++) {
    const a = (i / count) * turn,
      b = ((i + 1) / count) * turn
    const x = crown(a, 0, 0),
      y = crown(b, 0, 0)
    quad(
      'concrete',
      0x635f59,
      x,
      y,
      polar(b, 18.3, 5.51),
      polar(a, 18.3, 5.51),
      [i * 0.2, 0, i * 0.2 + 0.2, 4],
      1,
      1,
      0.43,
      0.43,
    )
    quad('paint', 0x8a8680, x, y, crown(b, -0.32, 0.19), crown(a, -0.32, 0.19))
    quad(
      'glow',
      lamp,
      crown(a, -0.32, 0.19),
      crown(b, -0.32, 0.19),
      crown(b, -0.4, 0.31),
      crown(a, -0.4, 0.31),
    )
    quad(
      'satin',
      porcelain,
      crown(a, -0.4, 0.31),
      crown(b, -0.4, 0.31),
      crown(b, -0.65, 1.06),
      crown(a, -0.65, 1.06),
    )
    quad(
      'glow',
      white,
      crown(a, -0.65, 1.06),
      crown(b, -0.65, 1.06),
      polar(b, 2, 7.36),
      polar(a, 2, 7.36),
      full,
      0.87,
    )
    if (i % (low ? 3 : 4) === 0) {
      quad('paint', tint, crown(a, -0.64, 1.07), crown(a, -0.64, 0.86), polar(a, 2, 7.14), polar(a, 2, 7.36))
    }
  }
  const lens = new T.Mesh(
    new T.CircleGeometry(2.1, 48),
    new T.MeshBasicMaterial({ color: white, toneMapped: false }),
  )
  lens.position.y = 7.36
  lens.rotation.x = PI / 2
  group.add(lens)
  // The balcony is generated as a smooth swept profile. Its edges are closed,
  // so the silhouette reads from the upper or lower floors and on orbit.
  const railHeight = 1.77
  const knots: [number, number, number, Material][] = [
    [6.8, -1.15, 0x171b1c, 'paint'],
    [2.4, -0.79, 0x504d47, 'concrete'],
    [0.95, -0.47, 0x625e56, 'concrete'],
    [0.48, -0.41, 0x111619, 'paint'],
    [0.38, -0.4, lamp, 'glow'],
    [0.31, -0.4, 0x1b1b1c, 'paint'],
    [0.21, -0.387, 0x8c877f, 'concrete'],
    [0.096, -0.352, 0xaaa79c, 'concrete'],
    [0.026, -0.289, 0xcac9c4, 'concrete'],
    [0, -0.214, 0x8b8880, 'satin'],
    [0, -0.088, 0x605e57, 'satin'],
    [0, -0.062, 0xffe6c6, 'glow'],
    [0, -0.009, 0xfff3e5, 'glow'],
    [0, 0.013, 0x353435, 'paint'],
    [0.087, 0.026, 0x373738, 'satin'],
    [4.9, 0.026, 0x3e4242, 'paint'],
  ]
  for (let i = 0; i < count; i++) {
    const a = (i / count) * turn,
      b = ((i + 1) / count) * turn
    const r = balcony(a),
      s = balcony(b)
    const face = (rr: number, h: number, ss: number, z: number, col: number, key: Material, level = 1) => {
      quad(
        key,
        col,
        polar(a, r + rr, railHeight + h),
        polar(b, s + rr, railHeight + h),
        polar(b, s + ss, railHeight + z),
        polar(a, r + ss, railHeight + z),
        [i * 0.22, rr, i * 0.22 + 0.22, ss + z - h],
        level,
      )
    }
    for (let j = 1; j < knots.length; j++) {
      const [x, y] = knots[j - 1],
        [u, v, col, key] = knots[j]
      face(x, y, u, v, col, key)
    }
    face(0.06, 0.018, 0.06, 1.11, 0x707f83, 'glass')
    face(0.06, 0.02, 0.06, 0.085, graphite, 'satin')
    face(0.06, 1.045, 0.06, 1.083, chrome, 'titanium')
    face(0.06, 1.083, 0.06, 1.1, 0x9da4a5, 'paint')
    if (i % 3 === 0) trim(a, r + 0.052, railHeight + 0.08, 0.025, 1.02, 0.035, 0x7a8281)
    if (!low || i % 2 === 0) trim(a, r + 0.041, railHeight + 0.066, 0.009, 1.01, 0.021, 0x9fabad, 0, 'paint')
    if (i % (count / 12) === 0) {
      // Downlights, set away from the aperture so they show in the glass.
      const u = a + bay * 0.29,
        w = balcony(u) + 0.85
      trim(u, w, 1.225, 0.53, 0.065, 0.13, dark)
      panel(u, w - 0.09, 1.245, 0.34, 0.037, white, 0, 'glow')
      puddle(u, w, datum + 0.017, 4.8, 5.8, white, 0.16, 'wash')
    }
  }

  // Curved lift cores with illuminated chapter numerals. Small recessed tie
  // sockets, expansion joints and bevel shading establish the scale of the hall.
  for (let i = 0; i < 4; i++) {
    const a = -0.857 + i * PI * 0.5 + 0.164 * (i % 2),
      r = 10.05 + 0.6 * (i % 2),
      w = 4.36
    const bottom = datum + 0.145,
      top = 6.4
    trim(a, r + 0.76, bottom, w, top - bottom, 1.52, 0x43403d, 0, 'concrete')
    trim(a, r + 0.81, datum, w - 0.36, 0.16, 1.04, dark)
    const columns = low ? 14 : 22,
      rows = 10
    const lightAt = (f: number, z: number) => {
      const lit = 0.3 + 0.89 * Math.exp(-((f - 0.25) ** 2) * 9 - (z - 2.95) ** 2 * 0.12)
      return (
        lit *
        (0.19 + 0.81 * Math.pow(sin(0.04 + f * (PI - 0.08)), 0.33)) *
        (0.45 + 0.55 * min(1, (z - bottom) / 1.15))
      )
    }
    for (let j = 0; j < columns; j++)
      for (let k = 0; k < rows; k++) {
        const left = w * (j / columns - 0.5),
          right = left + w / columns - (j === columns / 2 - 1 ? 0.014 : 0)
        const y = bottom + ((top - bottom) * k) / rows,
          z = y + (top - bottom) / rows - (k % 2 === 1 ? 0.018 : 0)
        const u = j / columns,
          v = (j + 1) / columns
        quad(
          'concrete',
          0x97928c,
          polar(a, r - 0.008, y, left),
          polar(a, r - 0.008, y, right),
          polar(a, r - 0.008, z, right),
          polar(a, r - 0.008, z, left),
          [u * 1.72, k * 0.41, v * 1.72, k * 0.41 + 0.41],
          lightAt(u, y),
          lightAt(v, y),
          lightAt(v, z),
          lightAt(u, z),
        )
      }
    for (const side of [-1, 1]) {
      trim(a, r - 0.028, bottom, 0.084, top - bottom, 0.085, graphite, side * (w * 0.5 - 0.05))
      trim(
        a,
        r - 0.076,
        bottom,
        0.033,
        top - bottom,
        0.022,
        side === -1 ? white : lamp,
        side * (w * 0.5 - 0.065),
        'glow',
      )
      panel(a, r - 0.107, datum - 1.42, 0.96, 8.9, lamp, side * (w * 0.5 - 0.086), 'wash', 0.13)
      for (let j = 1; j < 12; j++) {
        const x = side * (w * 0.5 + j * 0.045)
        trim(a, r + 0.112 + j * 0.043, bottom, 0.035, top - bottom, 0.113, 0x383731, x, 'satin')
      }
      if (!low)
        for (let k = 0; k < 4; k++) {
          for (const x of [0.21, 1.76]) {
            panel(a, r - 0.022, bottom + 0.25 + 1.822 * k, 0.043, 0.039, 0x20201f, side * x)
            panel(a, r - 0.024, bottom + 0.245 + 1.822 * k, 0.043, 0.008, 0x97928c, side * x)
          }
        }
    }
    const x = (i % 2) * 0.5,
      v = 1 - floor(i / 2) * 0.5
    panel(a, r - 0.031, -1.4, 3.16, 3.16, 0x292925, 0.025, 'print', 1, [x, v - 0.5, x + 0.5, v])
    panel(a, r - 0.053, -1.38, 3.16, 3.16, 0xfff8ea, 0, 'print', 1, [x, v - 0.5, x + 0.5, v])
    panel(a, r - 0.126, 1.42, 3.33, 5.2, 0xffe6ce, -0.69, 'wash', 0.116)
    puddle(a, r, datum + 0.031, 6.6, 3.65, 0, 1, 'ao')
    trim(a, r - 0.044, datum + 0.147, w - 0.18, 0.024, 0.042, 0xffd7a4, 0, 'glow')
    puddle(a, r, datum + 0.044, 7, 3.8, 0x000000, 1, 'ao')
    puddle(a, r - 0.34, datum + 0.055, 6, 0.94, 0xffd8ab, 0.14, 'wash')
  }
  // Twelve structural piers widen into the underside of the gallery.
  for (let i = 0; i < 12; i++) {
    const a = (i - 0.02) * bay
    const r = balcony(a) + 0.98
    const sections = [
      [0, 0.38, 0],
      [0.12, 0.42, 0],
      [2.5, 0.32, 0.14],
      [3.14, 0.36, 0.19],
      [3.52, 0.46, 0.23],
      [3.88, 0.64, 0.34],
      [4.32, 0.83, 0.44],
    ]
    const seg = low ? 10 : 20
    for (let j = 0; j < seg; j++) {
      const u = (j * turn) / seg,
        v = ((j + 1) * turn) / seg
      const light = (t: number) => 0.13 + 0.83 * max(0, sin(t + 0.6)) + 0.45 * max(0, -sin(t + 2.7))
      const pt = (t: number, h: number, w: number, z: number) =>
        polar(a, r + z - cos(t) * w, datum + h, w * sin(t))
      for (let k = 0; k < sections.length - 1; k++) {
        const [y, s, off] = sections[k],
          [z, b, lean] = sections[k + 1]
        const g = [0.1, 0.56, 1, 0.97, 0.72, 0.44, 0.19]
        quad(
          'concrete',
          0x756f66,
          pt(u, y, s, off),
          pt(v, y, s, off),
          pt(v, z, b, lean),
          pt(u, z, b, lean),
          [j / seg, y * 0.42, (j + 1) / seg, z * 0.42],
          light(u) * g[k],
          light(v) * g[k],
          light(v) * g[k + 1],
          light(u) * g[k + 1],
        )
      }
    }
    puddle(a, r, datum + 0.041, 3.2, 3.2, 0, 0.98, 'ao')
  }

  // A broad helical staircase, separated from the plinth by the main aisle.
  {
    const n = 28,
      step = (railHeight - datum) / n
    const p = (j: number, dr = 0, dy = 0) => polar(0.155 + j * 0.036, 8.33 + dr, datum + j * step + dy)
    for (let j = 0; j < n; j++) {
      quad('paint', 0x666361, p(j, -1), p(j, 1), p(j, 1, step), p(j, -1, step))
      quad('paint', 0x8e8d88, p(j, -1, step), p(j, 1, step), p(j + 1, 1), p(j + 1, -1))
      quad(
        'glow',
        lamp,
        p(j, -1, step - 0.032),
        p(j, 1, step - 0.032),
        p(j, 1, step - 0.016),
        p(j, -1, step - 0.016),
        full,
        0.83,
      )
      quad('paint', 0x242725, p(j, -1, -0.38), p(j, 1, -0.38), p(j + 1, 1, -0.38), p(j + 1, -1, -0.38))
      for (const dir of [-1, 1]) {
        const f = 1.006 * dir
        const strip = (lo: number, hi: number, tone: number, key: Material, off = 0) => {
          quad(
            key,
            tone,
            p(j, f + off, lo),
            p(j + 1, f + off, lo),
            p(j + 1, f + off, hi),
            p(j, f + off, hi),
            [j * 0.155, lo * 0.5, (j + 1) * 0.155, hi * 0.5],
          )
        }
        strip(-0.38, 0.235, 0xa9a59e, 'concrete')
        strip(-0.405, -0.35, 0xfff1d5, 'glow', -0.01)
        strip(0.19, 0.28, 0x333733, 'satin', -0.008)
        strip(0.28, 1.063, 0x637b83, 'glass')
        strip(1.056, 1.13, 0xaba8a0, 'titanium')
        strip(1.13, 1.146, 0xeae9df, 'paint')
        if (j % 3 === 0) trim(0.155 + j * 0.036, 8.33 + f, datum + step * j + 0.22, 0.036, 0.89, 0.036, tint)
      }
    }
    trim(0.155 + n * 0.036, 12.41, railHeight - 0.2, 2.4, 0.22, 6.18, 0x535454)
    puddle(0.39, 8.26, datum + 0.023, 8.2, 4.6, 0, 0.92, 'ao')
  }

  // One folded titanium ribbon, shared by the small kinetic displays in the outer bays.
  const ribbon = new T.BufferGeometry(),
    pieces: T.Mesh[] = []
  {
    const segments = low ? 56 : 112,
      xyz: number[] = [],
      tints: number[] = [],
      idx: number[] = []
    for (let j = 0; j <= segments; j++) {
      const a = (turn * j) / segments
      for (const dir of [-1, 1]) {
        const w = dir * 0.119,
          r = 0.513 + w * cos(a * 1.5)
        xyz.push(r * sin(a), 0.432 * sin(2 * a) + w * sin(a * 1.5), r * cos(a))
        tints.push(0.7, 0.733, 0.72)
      }
      const k = j * 2
      if (j) idx.push(k - 2, k - 1, k, k, k - 1, k + 1)
    }
    ribbon.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    ribbon.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
    ribbon.setIndex(idx)
    ribbon.computeVertexNormals()
  }
  // Quiet secondary displays, deliberately restricted to the outer ring.
  for (let i = 0; i < 12; i++) {
    const angle = (i + 0.45) * bay
    if ([0, 2, 3, 6, 8, 9].includes(i)) continue
    const rad = 11.7
    puddle(angle, rad, datum + 0.022, 5.6, 5.4, 0xe7f4ff, 0.15, 'wash')
    puddle(angle, rad, datum + 0.033, 3.8, 2.9, 0, 0.92, 'ao')
    trim(angle, rad, datum, 1.75, 0.09, 1.33, dark)
    trim(angle, rad, datum + 0.09, 1.91, 0.73, 1.42, 0x777976, 0, 'concrete')
    trim(angle, rad, datum + 0.82, 1.91, 0.027, 1.42, 0xf5ebd7, 0, 'glow')
    trim(angle, rad, datum + 0.85, 1.9, 0.05, 1.42, graphite)
    trim(angle, rad, datum + 0.9, 0.09, 0.39, 0.09, chrome)
    if (i % 2) {
      const mobile = new T.Mesh(ribbon, surfaces.titanium)
      mobile.position.set(...polar(angle, rad, datum + 1.79))
      mobile.rotation.x = 0.24
      pieces.push(mobile)
      group.add(mobile)
    } else {
      trim(angle, rad, datum + 1.21, 1.53, 1.02, 0.08, graphite)
      panel(angle, rad - 0.05, datum + 1.24, 1.48, 0.96, 0x254248)
      panel(angle, rad - 0.052, datum + 1.9, 1.3, 0.157, white, 0, 'glow', 0.54)
      for (let j = 0; j < 6; j++) {
        panel(
          angle,
          rad - 0.053,
          datum + 1.33 + j * 0.067,
          0.57,
          0.02,
          white,
          -0.36,
          'glow',
          j % 3 === 0 ? 0.81 : 0.34,
        )
        panel(angle, rad - 0.053, datum + 1.33 + j * 0.067, 0.31, 0.02, white, 0.43, 'glow', 0.39)
      }
    }
    panel(angle, rad + 0.52, -3.6, 2.87, 5.92, 0xffe8cb, 0, 'wash', 0.064)
  }
  // Entry soffits support tight, long-throw pools of light on the approach.
  for (let i = 0; i < 12; i++) {
    const a = (i + 0.5) * bay,
      r = 11.8
    puddle(a, r, datum + 0.013, 3.17, 4.6, 0xffe8cd, 0.093, 'wash')
    if (i % 3 !== 1) panel(a, 15.92, -3.5, 4.71, 7.3, 0xffd7b1, 0, 'wash', 0.12)
  }
  // Static geometry is combined once per finish. No extra light / reflection passes.
  for (const [id, b] of batches) {
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.Float32BufferAttribute(b.xyz, 3))
    geom.setAttribute('color', new T.Float32BufferAttribute(b.rgb, 3))
    geom.setAttribute('uv', new T.Float32BufferAttribute(b.uv, 2))
    geom.setIndex(b.tris)
    geom.computeVertexNormals()
    const mesh = new T.Mesh(geom, surfaces[id])
    mesh.renderOrder = id === 'ao' ? 1 : id === 'glass' ? 2 : id === 'wash' ? 3 : 0
    group.add(mesh)
  }
  batches.clear()
  return {
    group,
    update(timeSeconds: number) {
      for (let i = 0; i < pieces.length; i++) pieces[i].rotation.y = timeSeconds * 0.28 + i * PI * 0.72
    },
    dispose() {
      group.traverse((o) => {
        if (o instanceof T.Mesh && o.geometry !== ribbon) o.geometry.dispose()
      })
      ribbon.dispose()
      for (const m of Object.values(surfaces)) m.dispose()
      stone.dispose()
      printing.dispose()
      soft.dispose()
      floorMesh.material.dispose()
      lens.material.dispose()
      group.clear()
    },
  }
}
