import * as T from 'three'

// All dimensions are metres. The café entrance is the origin of the street grid.
// The second location is exactly two blocks east, beside the park.
export const BLOCK = 56
export const PARK = BLOCK * 2
export function texture(draw: (ctx: CanvasRenderingContext2D) => void, w = 512, h = w) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export function haze(rgb: string) {
  return texture((ctx) => {
    const f = ctx.createRadialGradient(64, 64, 1, 64, 64, 64)
    for (const [x, a] of [
      [0, 1],
      [0.3, 0.54],
      [0.72, 0.1],
      [1, 0],
    ])
      f.addColorStop(x, 'rgba(' + rgb + ',' + a + ')')
    ctx.fillStyle = f
    ctx.fillRect(0, 0, 128, 128)
  }, 128)
}
function roads(random: () => number) {
  const map = texture((c) => {
    c.fillStyle = '#777d82'
    c.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 32; i++) {
      c.fillStyle = '#565e67'
      c.fillRect(i * 32, 0, 1.3, 1024)
      c.fillRect(0, i * 32, 1024, 1.3)
      for (let j = 0; j < 32; j++) {
        c.fillStyle = 'rgba(25,27,40,' + random() * 0.08 + ')'
        c.fillRect(i * 32, j * 32, 32, 32)
      }
    }
    for (let j = 0; j < 2; j++) {
      c.translate(512, 512)
      c.rotate(Math.PI / 2)
      c.translate(-512, -512)
      c.fillStyle = '#aba9a4'
      c.fillRect(394, 0, 236, 1024)
      c.fillStyle = '#353b46'
      c.fillRect(402, 0, 220, 1024)
    }
    c.translate(512, 512)
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2)
      c.fillStyle = '#cfd0c8'
      for (let p = -4; p <= 4; p++) c.fillRect(p * 22 - 6, 124, 12, 53)
      c.fillRect(-97, 193, 90, 6)
      c.fillStyle = '#e3c484'
      for (let p = 230; p < 482; p += 110) c.fillRect(-1.5, p, 3, 53)
      c.fillStyle = '#959a9e'
      c.fillRect(-92, 215, 2, 297)
      c.fillStyle = '#141d27'
      c.fillRect(104, 120, 6, 392)
      for (let k = 0; k < 12; k++) c.fillRect(96, 210 + k * 3, 7, 1.6)
    }
    for (let i = 0; i < 60000; i++) {
      c.fillStyle = i % 2 ? 'rgba(234,241,245,.08)' : 'rgba(6,7,15,.10)'
      c.fillRect(random() * 1024 - 512, random() * 1024 - 512, 2, 2)
    }
  }, 1024)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(28, 28)
  map.offset.set(0.5, 0.5)
  return map
}
function facade(random: () => number, kind: number) {
  const map = texture((c) => {
    const frames = ['#727983', '#878683', '#555f66', '#665e5a']
    c.fillStyle = frames[kind]
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 8; i++) {
      const left = i * 64
      c.fillStyle = '#242732'
      c.fillRect(left, 0, 64, 12)
      c.fillStyle = '#94989f'
      c.fillRect(left, 12, 64, 3)
      for (let k = 0; k < 5; k++) {
        const y = k * 80 + 42,
          x = left + (kind === 1 ? 10 : 4),
          w = kind === 1 ? 44 : 56
        c.fillStyle = '#131b23'
        c.fillRect(x - 2, y - 2, w + 4, 65)
        const bright = random() < 0.21
        const hue = bright
          ? ['#ffe9be', '#f5b071', '#a7d6ef', '#ffbb77'][Math.floor(random() * 4)]
          : ['#17202e', '#314452', '#1f2c3c'][Math.floor(random() * 3)]
        const g = c.createLinearGradient(0, y, 0, y + 56)
        g.addColorStop(0, hue)
        g.addColorStop(0.79, bright ? hue : '#1c2a38')
        g.addColorStop(1, '#202530')
        c.fillStyle = g
        c.fillRect(x, y, w, 60)
        c.fillStyle = 'rgba(20,25,32,.5)'
        c.fillRect(x + 4, y, random() * 28, 58)
        c.fillStyle = '#26303a'
        c.fillRect(x + w / 2, y, 2, 60)
        c.fillRect(x, y + 12, w, 2)
        c.fillStyle = '#a5a098'
        c.fillRect(x - 2, y + 61, w + 4, 2)
      }
      c.fillStyle = '#18202a'
      c.fillRect(left, 448, 64, 64)
      c.fillStyle = i % 3 === 0 ? '#dca571' : '#516374'
      c.fillRect(left + 3, 458, 58, 50)
    }
  })
  return new T.MeshStandardMaterial({
    map,
    emissiveMap: map,
    emissive: 0xffffff,
    emissiveIntensity: 0.39,
    roughness: 0.65,
  })
}
type Batch = {
  geometry: T.BufferGeometry
  material: T.Material
  poses: T.Matrix4[]
  colors: T.Color[]
  lit: boolean
}
const tau = 2 * Math.PI
export function blocks(scene: T.Scene, close: boolean, radius: boolean, fast: boolean) {
  let seed = 3411
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const group = new T.Group()
  scene.add(group)
  const batches: Batch[] = []
  function batch(geometry: T.BufferGeometry, material: T.Material, lit = false) {
    const b: Batch = { geometry, material, poses: [], colors: [], lit }
    batches.push(b)
    return (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      color = 0xffffff,
      ry = 0,
      rx = 0,
      rz = 0,
    ) => {
      b.poses.push(
        new T.Matrix4().compose(
          new T.Vector3(x, y, z),
          new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')),
          new T.Vector3(w, h, d),
        ),
      )
      b.colors.push(new T.Color(color))
    }
  }
  const geo = new T.BoxGeometry()
  const zinc = new T.MeshStandardMaterial({ roughness: 0.43, metalness: 0.18 })
  const box = batch(geo, zinc, true)
  const beam = batch(geo, new T.MeshBasicMaterial())
  const pendant = batch(new T.SphereGeometry(0.5, 11, 8), new T.MeshBasicMaterial())
  const pane = batch(
    geo,
    new T.MeshStandardMaterial({
      color: 0x78a4c4,
      opacity: 0.23,
      transparent: true,
      metalness: 0.31,
      roughness: 0.15,
      depthWrite: false,
    }),
  )
  const cylinder = batch(new T.CylinderGeometry(0.5, 0.5, 1, 12), zinc, true)
  const taper = batch(new T.CylinderGeometry(0.14, 0.5, 1, 12), zinc, true)
  const shadow = batch(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ map: haze('10,13,22'), transparent: true, opacity: 0.9, depthWrite: false }),
  )
  const glow = batch(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({
      map: haze('245,169,96'),
      transparent: true,
      opacity: 0.41,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  const shade = (x: number, z: number, w: number, d: number, h = 0.015) =>
    shadow(x, h, z, w, d, 1, 0xffffff, 0, -Math.PI / 2)
  const pool = (x: number, z: number, w: number, d: number, h = 0.023) =>
    glow(x, h, z, w, d, 1, 0xffffff, 0, -Math.PI / 2)
  const base = new T.Mesh(
    new T.PlaneGeometry(28 * BLOCK, 28 * BLOCK),
    new T.MeshStandardMaterial({ map: roads(random), roughness: 0.74 }),
  )
  base.position.set(10, 0, 10)
  base.rotation.x = -Math.PI * 0.5
  base.receiveShadow = true
  group.add(base)
  const leaves = new T.IcosahedronGeometry(0.5, fast || !close ? 0 : 1)
  const positions = leaves.getAttribute('position')
  for (let i = 0; i < positions.count; i++) {
    const a = positions.getX(i),
      b = positions.getY(i),
      c = positions.getZ(i),
      n = 1 + 0.14 * Math.sin(a * 50 + b * 76 + c * 97)
    positions.setXYZ(i, a * n, b * n, c * n)
  }
  leaves.computeVertexNormals()
  const crown = batch(leaves, new T.MeshStandardMaterial({ roughness: 0.97 }), true)
  const tree = (x: number, z: number, k: number, near: boolean) => {
    if (near) {
      shade(x, z, k * 6, k * 5)
      box(x, 0.24, z, k * 1.35, 0.49, k * 1.35, 0x646665)
      box(x, 0.49, z, k * 1.16, 0.06, k * 1.16, 0x323723)
      cylinder(x, k * 1.6, z, 0.26 * k, 3.2 * k, 0.26 * k, 0x584433)
      cylinder(x + k * 0.32, k * 2.7, z, 0.14 * k, 1.55 * k, 0.15 * k, 0x463b2b, 0, 0, -0.52)
    }
    crown(x, 4.1 * k, z, 3.6 * k, 4 * k, 3.4 * k, random() > 0.5 ? 0x536d35 : 0x526737)
    if (near)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * tau
        crown(
          x + k * Math.cos(a),
          k * (3.28 + random() * 1.8),
          z + k * Math.sin(a),
          k * 2.4,
          k * 2.4,
          k * 2.4,
          [0x768446, 0x405428, 0x647438, 0x708338, 0x909247][i],
        )
      }
  }
  const streetlight = (x: number, z: number) => {
    cylinder(x, 2.4, z, 0.12, 4.8, 0.12, 0x292d2e)
    cylinder(x, 0.49, z, 0.31, 0.98, 0.31, 0x3a3835)
    cylinder(x, 4.9, z, 0.91, 0.14, 0.91, 0x3f454b)
    beam(x, 4.82, z, 0.56, 0.14, 0.56, 0xffdb9c)
    pool(x, z, 9, 10)
  }
  // Ground floor café with timber counter, illuminated shelves and a glazed corner.
  const nickel = 0x30353b,
    brass = 0xc59353,
    walnut = 0x996141,
    light = 0xffce88
  function furniture(x: number, z: number, h: number, umbrella: boolean) {
    shade(x, z, 4, 3.6, h + 0.015)
    cylinder(x, h + 0.78, z, 1.25, 0.1, 1.25, 0xd4b284)
    cylinder(x, h + 0.41, z, 0.12, 0.8, 0.12, nickel)
    cylinder(x, h + 0.039, z, 0.54, 0.07, 0.54, nickel)
    for (const k of [-1, 1]) {
      const u = x + 0.93 * k
      cylinder(u, h + 0.49, z, 0.56, 0.12, 0.56, walnut)
      box(u + 0.24 * k, h + 0.78, z, 0.06, 0.42, 0.49, 0xbd8660)
      for (const a of [-1, 1])
        for (const b of [-1, 1]) box(u + 0.15 * a, h + 0.24, z + 0.15 * b, 0.043, 0.48, 0.043, nickel)
      cylinder(x + 0.38 * k, h + 0.916, z, 0.15, 0.17, 0.15, 0xf3eece)
      cylinder(x + 0.38 * k, h + 1.002, z, 0.13, 0.01, 0.13, 0x412119)
    }
    if (umbrella) {
      cylinder(x, h + 1.75, z, 0.06, 2.1, 0.06, nickel)
      taper(x, h + 2.7, z, 3.6, 0.62, 3.6, 0xc1db47)
      cylinder(x, h + 2.39, z, 3.59, 0.18, 3.59, 0xb6cf3b)
    }
  }
  function kiosk(x: number) {
    shade(x - 6, -4.5, 23, 17)
    box(x - 6, 1.96, -4.5, 12, 4, 9, nickel)
    beam(x - 6, 2, -0.01, 11.3, 3, 0.04, 0xd18c54)
    beam(x - 0.01, 2, -4.5, 0.04, 3, 8.4, 0xd18c54)
    box(x - 6, 4.14, -4.5, 12.5, 0.4, 9.5, 0xa3bc3c)
    pool(x - 6, 0.5, 13, 9)
  }
  function cafe() {
    // Rounded footprint, with all floors sharing one parametric slab.
    const r = 6,
      shape = new T.Shape()
    shape.moveTo(-20, 0).lineTo(-r, 0)
    shape
      .absarc(-r, r, r, -Math.PI / 2, 0, false)
      .lineTo(0, 16)
      .lineTo(-20, 16)
      .closePath()
    const slabGeometry = new T.ExtrudeGeometry(shape, { depth: 1, curveSegments: 18, bevelEnabled: false })
    slabGeometry.rotateX(-Math.PI * 0.5)
    const deck = batch(slabGeometry, zinc, true)
    const edge = batch(slabGeometry, new T.MeshBasicMaterial())
    const slab = (y: number, h: number, margin: number, color: number, shine = false) => {
      ;(shine ? edge : deck)(margin, y, margin, 1 + margin * 0.08, h, 1 + margin * 0.09, color)
    }
    slab(0.01, 0.18, 0.04, 0xb7a088)
    for (const y of [3.91, 8.98]) {
      slab(y, 1.2, 0.26, 0x32353a)
      slab(y - 0.045, 0.055, 0.21, 0xc79150, true)
      slab(y + 0.04, 0.065, 0.285, 0x706861)
      slab(y + 1.16, 0.065, 0.285, 0x858280)
      slab(y + 0.59, 0.026, 0.28, 0x14191f)
    }
    const letters = texture(
      (c) => {
        c.font = '600 152px Arial, sans-serif'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillStyle = '#ffebc1'
        c.shadowColor = '#fdb955'
        c.shadowBlur = 14
        c.fillText('L U M A   C A F É', 768, 110, 1420)
      },
      1536,
      200,
    )
    const ribbon = new T.PlaneGeometry(1, 1, 44, 1)
    const coords = ribbon.getAttribute('position')
    for (let i = 0; i < coords.count; i++) {
      const a = Math.PI * 0.25 + coords.getX(i) * 1.48
      coords.setXYZ(i, -r + 6.32 * Math.sin(a), 4.51 + coords.getY(i) * 1.1, -r + 6.32 * Math.cos(a))
    }
    ribbon.computeVertexNormals()
    const lettering = new T.Mesh(
      ribbon,
      new T.MeshBasicMaterial({ map: letters, transparent: true, depthWrite: false, alphaTest: 0.008 }),
    )
    group.add(lettering)
    // Glazed corner. The two central ground panes are recessed doors.
    for (let f = 0; f < 2; f++) {
      const y = f * 5.07 + 1.99
      for (let j = 0; j <= 8; j++) {
        const a = (j * Math.PI) / 16,
          b = a + Math.PI / 32,
          door = !f && (j === 3 || j === 4)
        const x = -r + r * Math.sin(a),
          z = -r + r * Math.cos(a)
        box(x, y, z, 0.105, 3.8, 0.13, nickel, a)
        if (j === 8) break
        const reach = door ? 5.76 : 5.97,
          u = -r + reach * Math.sin(b),
          v = -r + reach * Math.cos(b)
        pane(u, y, v, 1.14, 3.7, 0.026, 0xffffff, b)
        box(u, 0.27 + 5.07 * f, v, 1.18, 0.15, 0.085, nickel, b)
        box(u, 2.95 + 5.07 * f, v, 1.19, 0.075, 0.08, nickel, b)
        if (door) {
          box(u, y, v, 0.078, 3.74, 0.092, nickel, b)
          box(u + 0.09, y - 0.54, v + 0.06, 0.045, 0.66, 0.042, brass, b)
        }
      }
      for (const front of [true, false]) {
        const count = front ? 7 : 5
        for (let i = 0; i < count; i++) {
          const a = -7 - i * 2
          pane(front ? a : 0, y, front ? 0 : a, front ? 1.98 : 0.035, 3.75, front ? 0.035 : 1.98)
          box(front ? a - 1 : 0, y, front ? 0 : a - 1, 0.121, 3.85, 0.127, nickel)
          for (const h of [-1.76, 1.01])
            box(front ? a : 0, y + h, front ? 0 : a, front ? 2 : 0.12, 0.094, front ? 0.12 : 2, nickel)
        }
      }
      for (let i = 0; i < 4; i++) {
        const a = ((i + 0.5) * Math.PI) / 8,
          x = -r + 4.57 * Math.sin(a),
          z = -r + 4.57 * Math.cos(a)
        cylinder(x, y + 1.48, z, 0.026, 1.08, 0.026, nickel)
        pendant(x, y + 0.9, z, 0.54, 0.48, 0.54, 0xffdb94)
      }
      // Alternating timber battens, open bookshelves and pendant lights.
      box(-19.89, y, -8, 0.22, 4, 16, walnut)
      box(-10, y, -15.86, 20, 4, 0.28, walnut)
      for (let i = 0; i < 6; i++) {
        const a = -17 + i * 2.35
        beam(a, y, -6.45, 2.4, 3.85, 0.05, 0xb97543)
        beam(-5.3, y, -14 + i * 1.41, 0.05, 3.7, 1.53, 0xb7804c)
        for (let m = 0; m < 7; m++) box(a - 0.97 + 0.32 * m, y, -6.37, 0.14, 3.8, 0.11, 0x764323)
        if (i > 2) {
          box(a, y, -6.17, 2, 2.7, 0.32, 0x523621)
          for (let m = 0; m <= 3; m++) {
            box(a, y - 1.28 + 0.67 * m, -5.95, 2, 0.079, 0.35, walnut)
            beam(a, y - 1.31 + 0.67 * m, -5.83, 1.98, 0.034, 0.07, 0xffbb61)
            for (let c = 0; c < 5; c++) {
              const h = 0.19 + random() * 0.28
              cylinder(
                a - 0.78 + c * 0.39,
                y - 1.23 + 0.67 * m + h * 0.5,
                -5.85,
                0.22,
                h,
                0.22,
                c % 2 ? 0xc6ab82 : 0x80543b,
              )
            }
          }
        }
        cylinder(a, y + 1.44, -2.62, 0.029, 1.12, 0.029, brass)
        taper(a, y + 0.93, -2.62, 0.61, 0.41, 0.61, nickel)
        beam(a, y + 0.71, -2.62, 0.41, 0.07, 0.41, light)
        if (!f) {
          cylinder(a, 0.8, -2.25, 0.43, 0.09, 0.43, walnut)
          cylinder(a, 0.5, -2.25, 0.086, 0.65, 0.086, nickel)
        }
      }
      for (let i = 0; i < 4; i++) {
        const a = -13 + i * 2.71
        cylinder(-2, y + 1.5, a, 0.029, 1.1, 0.029, brass)
        beam(-2, y + 0.92, a, 0.4, 0.36, 0.4, 0xffdd9b)
        box(-5.21, y, a, 0.11, 3.8, 0.34, 0x614121)
      }
    }
    // Espresso bar and glass display case, beside the glazed entrance.
    box(-10, 0.73, -3.6, 13, 1.14, 1.12, walnut)
    box(-10, 1.32, -3.6, 13.16, 0.12, 1.21, 0xcdb494)
    for (let k = 0; k < 37; k++) box(-16.43 + k * 0.35, 0.7, -3.01, 0.056, 1, 0.1, 0x714124)
    box(-5, 1.73, -3.6, 2.1, 0.75, 0.83, 0x64615c)
    box(-5, 1.85, -3.1, 1.89, 0.34, 0.19, nickel)
    for (let i = 0; i < 6; i++) cylinder(-5.8 + i * 0.31, 2.19, -3.4, 0.15, 0.16, 0.15, 0xf5ebd7)
    box(-2.87, 0.67, -5.96, 1.46, 1.04, 3.28, walnut)
    pane(-2.87, 1.63, -5.96, 1.47, 0.9, 3.28)
    for (let k = 0; k < 3; k++) {
      beam(-2.87, 1.19 + k * 0.45, -5.96, 1.46, 0.046, 3.27, 0xd1ae7b)
      if (k < 2)
        for (let q = 0; q < 7; q++)
          cylinder(-2.59, 1.35 + k * 0.45, -7.23 + q * 0.416, 0.29, 0.26, 0.29, 0xbc7431)
    }
    // Canvas awnings match the Luma entrance and its planted roof.
    for (let i = 0; i < 3; i++) {
      const z = -7.65 - 3.31 * i
      box(1.02, 4.19, z, 1.98, 0.098, 3.19, 0xcbdf49, 0, 0, -0.31)
      box(1.96, 3.76, z, 0.095, 0.35, 3.19, 0xb5c742)
      for (const side of [-1, 1]) box(1.04, 4.12, z + side * 1.55, 2, 0.07, 0.077, nickel, 0, 0, -0.31)
      furniture(1.37, z, 0, i === 0 || i === 2)
      box(2.94, 0.37, z, 0.71, 0.74, 2.3, 0x848682)
      for (let k = 0; k < 4; k++)
        crown(2.94, 0.94, z - 0.89 + k * 0.57, 0.77, 0.71, 0.79, k % 2 ? 0x5d782d : 0x7d8f39)
    }
    for (let i = 0; i < 4; i++) {
      furniture(-5.5 - i * 3.67, -1.85, 5.13, false)
      furniture(-5 - i * 4, 1.56, 0, false)
    }
    for (let i = 0; i < 3; i++) furniture(-2.14, -7 - i * 3.11, 5.13, false)
    for (const [x, z] of [
      [-21, 0],
      [-21, -9],
      [0.16, -17],
      [-12, 1.67],
    ])
      tree(x, z, 1.04, true)
    const plant = (x: number, z: number, y: number, k: number) => {
      crown(x, y + 0.31, z, k, 0.97 * k, k, 0x556b28)
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI * 0.5
        crown(
          x + k * 0.31 * Math.cos(a),
          y + k * (0.42 + 0.42 * random()),
          z + k * 0.31 * Math.sin(a),
          0.73 * k,
          0.82 * k,
          0.67 * k,
          [0x667835, 0x94a849, 0x5b7d34, 0xa2ab58][i],
        )
      }
    }
    for (const [x, z] of [
      [-3.1, -0.28],
      [-0.3, -3.11],
    ]) {
      cylinder(x, 0.49, z, 0.91, 0.98, 0.91, 0x9e9d92)
      plant(x, z, 0.92, 1.07)
    }
    slab(10.21, 0.1, -0.14, 0x596136)
    if (!fast) {
      for (let i = 0; i < 14; i++) {
        const a = (i * Math.PI) / 26,
          reach = 5.24 + random() * 0.56
        const x = -r + reach * Math.sin(a),
          z = -r + reach * Math.cos(a)
        plant(x, z, 10.33, 0.58 + random() * 0.83)
        if (i % 4 === 0) {
          for (let t = 0; t < 6; t++) {
            const a2 = a + random() * 0.102,
              k = 6.45
            crown(
              -r + k * Math.sin(a2),
              10.54 - random() * 1.34,
              -r + k * Math.cos(a2),
              0.49,
              0.6,
              0.48,
              t % 2 ? 0x4c6030 : 0x819447,
            )
          }
        }
        if (i === 2 || i === 12 || i === 6) {
          cylinder(x, 11.37, z, 0.097, 2.3, 0.097, 0x5b4b30)
          plant(x, z, 12, 1.72)
        }
      }
      for (const [x, z] of [
        [-8, -10],
        [-5.6, -7.2],
        [-13, -11.2],
      ]) {
        cylinder(x, 11.89, z, 0.21, 3.22, 0.21, 0x67583e)
        plant(x, z, 12.77, 2.02)
      }
      for (let i = 0; i < 11; i++) {
        plant(-6 - i * 1.23, -0.55, 10.35, 1.17)
        plant(-0.55, -6 - i * 0.91, 10.35, 0.96)
      }
    }
    for (let i = 0; i < 3; i++) {
      const x = -9.56 - i * 1.65
      box(x, 10.48, -9.6, 1.59, 0.364, 4.76, nickel)
      box(x, 10.69, -9.6, 1.41, 0.066, 4.65, 0x61778e)
      for (let j = 0; j < 4; j++) box(x, 10.73, -11.2 + j * 1.03, 1.47, 0.038, 0.03, 0x333943)
    }
    for (let i = 0; i < 2; i++) {
      box(-17, 10.73, -12 + 2.7 * i, 2.35, 0.84, 2.25, 0x888987)
      cylinder(-17, 11.19, -12 + 2.7 * i, 1.77, 0.08, 1.77, nickel)
      for (let k = 0; k < 9; k++) box(-17, 11.24, -12 + 2.7 * i - 0.7 + k * 0.17, 1.5, 0.04, 0.04, 0x868989)
    }
    shade(-10, -8, 48, 42)
    pool(-10, 0.52, 20, 8)
    pool(0.56, -8, 9, 16)
    pool(-0.8, -1.2, 14, 14)
    // Sandwich board by the door.
    box(-2.31, 0.59, 1.12, 0.78, 1.18, 0.13, walnut, 0.48, -0.17)
    box(-2.31, 0.64, 1.21, 0.72, 1.02, 0.04, nickel, 0.48, -0.17)
    for (let i = 0; i < 4; i++) beam(-2.25, 0.42 + 0.14 * i, 1.27, 0.41, 0.023, 0.04, light, 0.48, -0.17)
    for (const [a, b, h, pwr] of [
      [-3.4, -3.1, 3.1, 56],
      [-12, -2.3, 2.82, 44],
      [-1, -10, 3.1, 42],
      [-3.1, -3.6, 7.8, 53],
    ]) {
      const lamp = new T.PointLight(0xffb875, pwr, 11, 1.8)
      lamp.position.set(a, h, b)
      group.add(lamp)
    }
  }
  const facades = [0, 1, 2, 3].map((k) => batch(geo, facade(random, k), true))
  function building(x: number, z: number, w: number, d: number, h: number, near: boolean) {
    const kind = Math.floor(random() * 4)
    facades[kind](x, h / 2, z, w, h, d)
    box(x, h, z, w + 0.34, 0.47, d + 0.34, 0x444c57)
    box(x, h + 0.37, z, w * 0.94, 0.3, d * 0.937, 0x67696a)
    box(x + w * 0.12, h + 1, z - d * 0.18, w * 0.36, 2, d * 0.31, 0x535864)
    if (!near) return
    shade(x, z, w * 2.05, d * 2.33)
    for (let i = 0; i < 3; i++) {
      box(x - w * 0.25, h + 1.21, z - 3 + i * 2.76, 2, 1.28, 2.29, 0x909399)
      cylinder(x - w * 0.25, h + 1.89, z - 3 + i * 2.76, 1.45, 0.09, 1.45, 0x22262a)
    }
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5,
        f = i % 2 === 0,
        l = f ? w : d
      const u = x + Math.sin(a) * (f ? d : w) * 0.5,
        v = z + Math.cos(a) * (f ? d : w) * 0.5
      box(u, 3.62, v, l + 0.86, 0.81, 0.82, nickel, a)
      beam(u, 3.19, v, l, 0.065, 0.75, light, a)
      for (let k = -2; k <= 2; k++) {
        box(u + (Math.cos(a) * k * l) / 5, 1.6, v - (Math.sin(a) * k * l) / 5, 0.41, 3.2, 0.43, 0x24262c)
      }
    }
    for (let i = 0; i < 4; i++)
      box(x + (i % 2 ? 0.5 : -0.5) * w, h * 0.5, z + (i < 2 ? 0.5 : -0.5) * d, 0.31, h, 0.31, 0x626567)
  }
  // The canal occupies two city rows. Roads bridge it every other block.
  // Both walkable axes remain continuous for the whole 400 m demonstration.
  if (radius) {
    const canal = new T.Mesh(
      new T.PlaneGeometry(1250, 61),
      new T.MeshStandardMaterial({ color: 0x124766, roughness: 0.36, metalness: 0.27 }),
    )
    canal.position.set(0, 0.15, -102)
    canal.rotation.x = -Math.PI * 0.5
    group.add(canal)
    for (const direction of [-1, 1]) {
      const z = -102 + 32 * direction
      box(0, 0.36, z, 1250, 0.75, 3.8, 0x7d8988)
      box(0, 0.29, z + 5.51 * direction, 1250, 0.64, 7.3, 0x375737)
      for (let i = 0; i < 136; i++) {
        const x = i * 9 - 603
        if (Math.abs(((x + 606) % 112) - 56) > 9) tree(x, z + 5 * direction, 1.58, false)
        if (i % 2 === 0) beam(x, 0.84, z, 1.74, 2.1, 1.74, 0xffcb81)
      }
    }
    for (let i = -5; i <= 5; i++) {
      const x = 10 + i * BLOCK * 2
      box(x, 0.8, -102, 15, 1, 86, 0x49515a)
      for (const k of [-1, 1]) {
        box(x + k * 7.37, 1.68, -102, 0.87, 1.22, 86, 0xc0c7ca)
        for (let l = 0; l < 6; l++) beam(x + k * 7.37, 2.2, -138 + 14 * l, 1.1, 1, 2.2, 0xffffbf)
      }
      for (let j = 0; j < 21; j++) beam(x, 1.44, -140 + j * 4, 0.31, 0.06, 2.38, 0xcabb8b)
      if (i % 2 === 0) {
        box(x + 37, 0.58, -104, 24, 1.06, 5.75, 0xebd2ad)
        box(x + 37, 1.73, -104, 18, 1.37, 4.81, 0xd4d8dc)
      }
    }
  }
  const edge = radius ? 10 : close ? 2 : 4
  for (let i = -edge; i <= edge; i++)
    for (let j = -edge; j <= edge; j++) {
      const x = i * BLOCK,
        z = j * BLOCK
      if (Math.hypot(i, j) > edge + 1.5) continue
      if (radius && (j === -2 || j === -1)) continue
      const garden =
        radius &&
        ((i === -2 && j === 0) ||
          (i === 1 && j === 2) ||
          (i === 4 && j === 1) ||
          ((i * 3 + j * 5) % 11 === 0 && i !== 0 && j !== 0))
      if (garden) {
        box(x - 18, 0.12, z - 18, 40, 0.28, 40, 0x375038)
        box(x - 18, 0.34, z - 18, 2, 0.2, 40, 0xab9b82)
        box(x - 18, 0.34, z - 18, 40, 0.2, 2, 0xab9b82)
        for (let k = 0; k < 23; k++) tree(x - 34 + random() * 32, z - 34 + random() * 32, 1.65, false)
        continue
      }
      const near = close && Math.max(Math.abs(i), Math.abs(j)) <= 1
      const park = i === 2 && j === 0
      if (park) {
        box(x - 24, 0.05, z - 20, 31, 0.1, 35, 0x516136)
        for (let b = 0; b < 6; b++)
          for (let c = 0; c < 5; c++) tree(x - 36 + b * 5, z - 35 + c * 5, 1.3, false)
        kiosk(x)
      }
      if (!park)
        for (let k = 0; k < 4; k++) {
          if (!i && !j && !k) continue
          const a = x - 9.25 - (k % 2) * 20.62,
            b = z - 9.3 - (k >= 2 ? 20.62 : 0)
          const lowrise = i >= 0 && j >= 0 && i + j < 3
          if (i === 1 && j === 1 && k === 3) {
            box(a, 0.036, b, 16, 0.07, 17, 0x5b7046)
            for (let l = 0; l < 7; l++)
              tree(a - 7 + random() * 14, b - 7 + random() * 14, 0.8 + random() * 0.35, near)
            continue
          }
          const height = lowrise ? 8 + random() * 3 : 10 + random() ** 2 * (radius ? 41 : 23)
          const px = i === 0 && j === 0 ? a - 3.05 : a
          building(px, b, 15 + random() * 1.9, 14 + random() * 2.2, height, near)
        }
      for (let t = 0; t < (near ? 5 : 3); t++) {
        if (i !== 0 || j !== 0 || t >= 3) tree(x - 4 - t * 7.5, z + 2, 1.01 + random() * 0.23, near)
        if (i !== 0 || j !== 0 || t >= 3) tree(x + 2, z - 4 - t * 7.5, 0.94 + random() * 0.35, near)
      }
      if (near || Math.abs(i) + Math.abs(j) < 4) {
        if (i !== 0 || j !== 0) streetlight(x + 2.96, z + 2.96)
        streetlight(x - 23, z + 2.96)
        streetlight(x + 2.96, z - 24)
      }
    }
  if (close) cafe()
  else kiosk(0)
  for (const { geometry, material, poses, colors, lit } of batches) {
    if (!poses.length) continue
    const draw = new T.InstancedMesh(geometry, material, poses.length)
    poses.forEach((m, i) => {
      draw.setMatrixAt(i, m)
      draw.setColorAt(i, colors[i])
    })
    draw.castShadow = lit && close && !fast
    draw.receiveShadow = lit
    group.add(draw)
  }
}
