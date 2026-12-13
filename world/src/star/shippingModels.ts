import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const PI = Math.PI,
  black = 0x141920,
  rubber = 0x11151c,
  rim = 0xb6bdc2,
  silver = 0xd4dadc,
  paint = 0xe2211a
const glass = 0x182732,
  steel = 0x545e68,
  orange = 0xff952f,
  cream = 0xffe6be,
  teal = 0x17606b
type Row = { matrix: T.Matrix4; color: number }
type Shape = 'box' | 'rounded' | 'cylinder' | 'light' | 'glass' | 'shade'
type Profile = [number, number, number, number, number][]
// A profile station contains x, bottom half-width, top half-width, floor and roof.
// This loft is used for the bow's rake and the truck cab's windshield.
function loft(parent: T.Group, rows: Profile, color: number, rough = 0.42) {
  const pos: number[] = []
  const edge = (row: Profile[number]) => {
    const [x, a, b, h, H] = row
    const l = h + (H - h) * 0.16,
      u = H - (H - h) * 0.13
    return [
      [x, h, -a * 0.87],
      [x, h, a * 0.87],
      [x, l, a],
      [x, u, b],
      [x, H, b * 0.87],
      [x, H, -b * 0.87],
      [x, u, -b],
      [x, l, -a],
    ]
  }
  const rings = rows.map(edge)
  const tri = (a: number[], b: number[], c: number[]) => pos.push(...a, ...b, ...c)
  for (let i = 1; i < rings.length; i++)
    for (let j = 0; j < 8; j++) {
      const a = rings[i - 1],
        b = rings[i],
        k = (j + 1) % 8
      tri(a[j], b[j], b[k])
      tri(a[j], b[k], a[k])
    }
  for (let j = 1; j < 7; j++) {
    const l = rings[0],
      r = rings.at(-1)!
    tri(l[0], l[j], l[j + 1])
    tri(r[0], r[j + 1], r[j])
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.computeVertexNormals()
  const mesh = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ color, roughness: rough, metalness: 0.25, side: T.DoubleSide }),
  )
  mesh.castShadow = mesh.receiveShadow = true
  parent.add(mesh)
}
export function assembly(parent: T.Object3D, slow: boolean) {
  const block = new T.BoxGeometry()
  const cyl = new T.CylinderGeometry(0.5, 0.5, 1, slow ? 16 : 24)
  const round = slow ? block : new RoundedBoxGeometry(1, 1, 1, 1, 0.1)
  const emit = new T.MeshBasicMaterial()
  const basic = new T.MeshStandardMaterial({ metalness: 0.16, roughness: 0.52 })
  const soft = new T.MeshStandardMaterial({ metalness: 0.43, roughness: 0.31 })
  const pane = new T.MeshStandardMaterial({ metalness: 0.12, roughness: 0.21, color: 0xbbd8e6 })
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const p = c.getContext('2d')!,
    gr = p.createRadialGradient(32, 32, 1, 32, 32, 32)
  gr.addColorStop(0, '#000000bb')
  gr.addColorStop(0.4, '#00000072')
  gr.addColorStop(1, '#00000000')
  p.fillStyle = gr
  p.fillRect(0, 0, 64, 64)
  const shade = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(c),
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  })
  const plane = new T.PlaneGeometry()
  const unit = new T.Object3D(),
    tone = new T.Color()
  function group(owner: T.Object3D = parent) {
    const root = new T.Group()
    owner.add(root)
    const parts: Record<Shape, Row[]> = {
      box: [],
      rounded: [],
      cylinder: [],
      light: [],
      glass: [],
      shade: [],
    }
    function part(shape: Shape) {
      return (
        x: number,
        y: number,
        z: number,
        w: number,
        h: number,
        d: number,
        color: number,
        ax = 0,
        ay = 0,
        az = 0,
      ) => {
        unit.position.set(x, y, z)
        unit.scale.set(w, h, d)
        unit.rotation.set(ax, ay, az, 'YXZ')
        unit.updateMatrix()
        parts[shape].push({ matrix: unit.matrix.clone(), color })
      }
    }
    function finish() {
      for (const id of Object.keys(parts) as Shape[]) {
        const batch = parts[id]
        if (!batch.length) continue
        const mesh = new T.InstancedMesh(
          id === 'cylinder' ? cyl : id === 'rounded' ? round : id === 'shade' ? plane : block,
          id === 'light'
            ? emit
            : id === 'glass'
              ? pane
              : id === 'rounded'
                ? soft
                : id === 'shade'
                  ? shade
                  : basic,
          batch.length,
        )
        batch.forEach((v, i) => {
          mesh.setMatrixAt(i, v.matrix)
          mesh.setColorAt(i, tone.setHex(v.color))
        })
        mesh.castShadow = mesh.receiveShadow = id !== 'shade' && id !== 'light'
        root.add(mesh)
      }
      return root
    }
    const box = part('box'),
      cylinder = part('cylinder'),
      light = part('light'),
      rounded = part('rounded'),
      glassPane = part('glass')
    const ao = (x: number, y: number, z: number, w: number, d: number) =>
      part('shade')(x, y, z, w, d, 1, 0xffffff, -PI / 2)
    const beam = (x: number, a: number, b: number, u: number, v: number, t: number, color: number) => {
      box(x, (a + u) / 2, (b + v) / 2, t, t, Math.hypot(u - a, v - b), color, -Math.atan2(u - a, v - b))
    }
    function tyre(x: number, r: number, z: number, spots = false, ground = true) {
      for (const sign of [-1, 1]) {
        const py = r + 0.005
        cylinder(x, py, sign * z, r * 2, r * 0.72, r * 2, rubber, PI / 2)
        cylinder(x, py, sign * (z + r * 0.355), r * 1.39, r * 0.04, r * 1.39, rim, PI / 2)
        cylinder(x, py, sign * (z + r * 0.38), r * 1.24, r * 0.045, r * 1.24, black, PI / 2)
        cylinder(x, py, sign * (z + r * 0.437), r * 0.44, r * 0.09, r * 0.44, rim, PI / 2)
        for (let i = 0; i < 8; i++) {
          const a = (i / 4) * PI
          box(
            x + r * 0.36 * Math.sin(a),
            py + r * 0.36 * Math.cos(a),
            sign * (z + r * 0.418),
            r * (spots ? 0.14 : 0.18),
            r * 0.58,
            r * 0.05,
            rim,
            0,
            0,
            -a,
          )
        }
        if (ground) ao(x, 0.011, sign * z, r * 3.1, r * 1.7)
      }
    }
    function container(x: number, y: number, z: number, col: number, half = false, depth = true) {
      const size = half ? 3.13 : 6.26,
        height = half ? 1.31 : 2.62,
        width = half ? 1.28 : 2.56
      box(x, y, z, size, height, width, col)
      if (!depth) return
      const bar = half ? 0.042 : 0.081
      for (const h of [-1, 1])
        for (const side of [-1, 1]) {
          box(x, y + h * (height - bar) * 0.5, z + side * width * 0.5, size + 0.023, bar, bar * 1.13, col)
          box(x + side * size * 0.5, y, z + h * width * 0.5, bar, height, bar, steel)
          if (!half) box(x + side * size * 0.5, y, z + width * h * 0.26, 0.036, height, 0.045, rim)
        }
      const ribs = half ? 10 : 21
      for (let j = 1; j < ribs; j++) {
        const d = (j / ribs - 0.5) * size
        box(x + d, y, z + width * 0.5, bar, height * 0.88, bar, col)
        if (!slow && !half) box(x + d, y + height * 0.5, z, bar, bar * 0.54, width * 0.93, col)
      }
      box(
        x - size * 0.32,
        y + height * 0.15,
        z + width * 0.5 + bar * 0.64,
        size * 0.19,
        height * 0.32,
        0.019,
        silver,
      )
      box(
        x - size * 0.32,
        y + height * 0.15,
        z + width * 0.5 + bar * 0.91,
        size * 0.14,
        height * 0.048,
        0.02,
        col,
      )
    }
    return { root, finish, box, light, cylinder, rounded, glassPane, ao, beam, tyre, container }
  }
  return group
}

type Fabricator = ReturnType<typeof assembly>

// Truck deck centre is the local origin. Loading plane at +1.16 metres.
export function hauler(make: Fabricator) {
  const { root, finish, box, rounded, cylinder, tyre, light, ao } = make()
  box(1.21, 0.57, 0, 11.8, 0.51, 1.49, black)
  box(0, 0.96, 0, 9.98, 0.28, 2.52, steel)
  box(0, 1.118, 0, 10.06, 0.08, 2.62, 0x92877a)
  const radius = 0.538
  const axles = [-3.23, -1.98, 3.07, 4.35, 6.57].map((x) => {
    const axle = new T.Group()
    axle.position.set(x, radius, 0)
    root.add(axle)
    const pair = make(axle)
    pair.tyre(0, radius, 1.076, false, false)
    pair.finish().position.y = -radius
    for (const s of [-1, 1]) ao(x, 0.012, s * 1.076, 1.74, 0.94)
    return axle
  })
  for (const s of [-1, 1]) {
    box(0, 1, s * 1.318, 10, 0.26, 0.08, silver)
    for (let i = 0; i < 16; i++)
      light(-4.75 + i * 0.61, 1.036, s * 1.369, 0.32, 0.12, 0.024, i % 2 ? paint : cream)
    rounded(0.34, 0.55, s * 0.96, 3.2, 0.65, 0.435, silver)
    cylinder(2.11, 0.563, s * 1.127, 0.47, 0.86, 0.47, steel, 0, 0, PI / 2)
    box(5.737, 2.31, s * 1.119, 1.054, 0.94, 0.032, glass)
    box(6.72, 2.354, s * 1.114, 0.11, 1.044, 0.051, paint)
    box(6.851, 2.16, s * 1.352, 0.24, 0.498, 0.161, black)
    box(6.799, 2.323, s * 1.248, 0.092, 0.075, 0.52, rim)
    light(7.478, 1.03, s * 0.869, 0.081, 0.215, 0.352, 0xf7fbff)
    light(-5.001, 0.811, s * 1.09, 0.075, 0.143, 0.31, paint)
    cylinder(4.96, 2.605, s * 1.002, 0.156, 2.22, 0.156, rim)
    for (let i = 0; i < 3; i++) light(6.58 - i * 0.31, 3.43, s * 0.9, 0.14, 0.07, 0.092, orange)
  }
  rounded(6.086, 1.455, 0, 2.56, 1.08, 2.314, paint)
  loft(
    root,
    [
      [4.99, 1.15, 1.115, 1.17, 3.17],
      [5.41, 1.173, 1.124, 1.185, 3.56],
      [6.68, 1.16, 1.103, 1.17, 3.385],
      [7.38, 1.13, 1.085, 1.17, 1.953],
    ],
    paint,
  )
  loft(
    root,
    [
      [5.569, 1.176, 1.134, 2.05, 2.96],
      [6.852, 1.172, 1.134, 2.05, 2.96],
      [7.396, 1.143, 1.111, 2.049, 2.169],
    ],
    glass,
  )
  rounded(7.375, 0.676, 0, 0.17, 0.437, 2.4, rim)
  box(7.395, 1.45, 0, 0.088, 1.21, 1.63, black)
  for (let i = 0; i < 6; i++) box(7.446, 1.099 + i * 0.162, 0, 0.064, 0.045, 1.52, rim)
  ao(1.65, 0.01, 0, 17, 5.2)
  const truck = finish()
  return (x: number, lane: number) => {
    truck.position.set(x, 0, lane)
    for (const axle of axles) axle.rotation.z = -x / radius
  }
}

export function cargoVessel(make: Fabricator, slow: boolean) {
  const { root, finish, box, rounded, cylinder, container, light } = make()
  // Waterline at -1.6, weather deck at +2.6. Vessel heads east along X.
  const stations = [
    [-18, 2.92, 4.04],
    [-16, 4.16, 4.6],
    [10, 4.16, 4.6],
    [14, 2.84, 4.31],
    [17, 1.11, 2.96],
    [19, 0.02, 0.08],
  ]
  for (const [h, H, col] of [
    [-2.88, -1, 0xb33e24],
    [-1, 2.24, 0x132331],
    [2.24, 2.56, 0xcc3a25],
  ]) {
    const sections = stations.map(([x, a, b]): Profile[number] => [
      x,
      a + ((b - a) * (h + 2.88)) / 5.44,
      a + ((b - a) * (H + 2.88)) / 5.44,
      h,
      H,
    ])
    loft(root, sections, col, 0.6)
  }
  box(-13.88, 4.5, 0, 3.62, 4.68, 7.36, silver)
  box(-13.7, 7.1, 0, 4, 0.83, 8.85, cream)
  box(-13.3, 7.78, 0, 5.43, 0.41, 9.28, silver)
  box(-15.582, 8.5, 0, 1.78, 2.14, 2.57, paint)
  box(-15.582, 9.51, 0, 1.82, 0.61, 2.726, black)
  cylinder(-13.16, 9.61, 0.21, 0.23, 3.82, 0.23, rim)
  box(-13.14, 10.06, 0.21, 0.14, 0.137, 3.15, rim)
  for (const s of [-1, 1]) {
    light(-13.13, 10.17, s * 1.62, 0.24, 0.25, 0.23, s > 0 ? 0xff422c : 0x47e6a7)
    for (let i = 0; i < 7; i++) box(-14.67 + i * 0.436, 7.12, s * 4.43, 0.336, 0.36, 0.19, glass)
    for (let i = 0; i < 16; i++) box(-13.97 + i * 1.716, 3, s * 4.517, 0.058, 0.78, 0.066, rim)
    box(-1.39, 3.36, s * 4.52, 25.44, 0.06, 0.076, rim)
    for (let i = 0; i < 6; i++) light(-13.71 + i * 4.75, 2.101, s * 4.581, 0.36, 0.153, 0.12, cream)
  }
  for (let i = 0; i < 9; i++) box(-11.658, 7.16, -3.556 + i * 0.87, 0.071, 0.433, 0.685, glass)
  const colors = [paint, 0xaf3228, 0x1e5273, teal, 0x52667c, 0xbac7c7, 0xf8a12c]
  for (let a = 0; a < 7; a++)
    for (let b = 0; b < 6; b++) {
      if ((a === 2 || a === 3) && b >= 4) continue
      for (let c = 0; c < 1 + (b < 4 ? 1 : 0) + (b === 1 && a % 2 ? 1 : 0); c++) {
        container(
          (a - 2.5) * 3.24,
          3.222 + c * 1.36,
          (b - 2.5) * 1.401,
          colors[(a * 7 + b * 12 + c * 19 + a) % 7],
          true,
          !slow && b >= 4,
        )
      }
    }
  rounded(15.27, 3, 0, 1.3, 1.1, 2.2, silver)
  cylinder(16.48, 4.211, 0, 0.145, 3.35, 0.145, steel)
  box(16.49, 5.438, 0, 0.2, 0.11, 1.7, rim)
  light(16.49, 5.97, 0, 0.25, 0.22, 0.21, cream)
  return finish()
}
