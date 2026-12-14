import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { dispose } from '../museum/exhibit'

type Move = (sec: number, active: number, fault: number, exploded: number) => void
type Finish = 'lacquer' | 'alloy' | 'ink' | 'glass' | 'shell' | 'lamp' | 'status'
type V = [number, number, number]
type Surface = { geometry: T.BufferGeometry; transform: T.Matrix4; color: T.Color }
const { PI, sin, cos } = Math
const silver = 0xd4e2eb,
  black = 0x141d2a,
  zinc = 0x657889,
  white = 0xe6e8df
const cyan = 0x66ecff,
  amber = 0xffbc53,
  aqua = 0x91ffef,
  violet = 0xc291ff,
  orange = 0xff6e1d

// Collapse sub-pixel fittings in the low-power exhibit only. Keep the vehicle's
// curved bodywork and windows intact, and do not bridge surfaces facing away.
function trimLOD(
  position: Float32Array,
  normal: Float32Array,
  color: Float32Array,
  index: Uint16Array | Uint32Array,
) {
  const remap = new Uint32Array(position.length / 3),
    bins = new Map<number, number>()
  let count = 0,
    length = 0
  for (let i = 0; i < remap.length; i++) {
    const p = i * 3,
      cell =
        Math.round(position[p] * 22) * 65536 +
        Math.round(position[p + 1] * 22) * 256 +
        Math.round(position[p + 2] * 22)
    const face = Math.round(normal[p]) + 4 * Math.round(normal[p + 1]) + 16 * Math.round(normal[p + 2])
    const key = cell + 16777216 * face
    const saved = bins.get(key)
    if (saved !== undefined) {
      remap[i] = saved
      continue
    }
    remap[i] = count
    bins.set(key, count)
    for (let k = 0; k < 3; k++) {
      position[count * 3 + k] = position[p + k]
      normal[count * 3 + k] = normal[p + k]
      color[count * 3 + k] = color[p + k]
    }
    count++
  }
  for (let i = 0; i < index.length; i += 3) {
    const a = remap[index[i]],
      b = remap[index[i + 1]],
      c = remap[index[i + 2]]
    if (a === b || b === c || a === c) continue
    index[length++] = a
    index[length++] = b
    index[length++] = c
  }
  return {
    position: position.slice(0, count * 3),
    normal: normal.slice(0, count * 3),
    color: color.slice(0, count * 3),
    index: index.slice(0, length),
  }
}
// Material batches bake transforms and existing vertex colours (including AO).
// One indexed draw per finish, regardless of how many panels the building has.
class Workshop {
  private sections = new Map<Finish, Surface[]>()
  private shapes = new Map<string, T.BufferGeometry>()
  paint(finish: Finish, tint: number | T.Color, geometry: T.BufferGeometry, transform: T.Matrix4) {
    let section = this.sections.get(finish)
    if (!section) {
      section = []
      this.sections.set(finish, section)
    }
    section.push({ geometry, transform, color: new T.Color(tint) })
  }
  private primitive(key: string, build: () => T.BufferGeometry) {
    if (!this.shapes.has(key)) this.shapes.set(key, build())
    return this.shapes.get(key)!
  }
  box(f: Finish, tint: number, at: V, xyz: V, ry = 0, rx = 0, rz = 0) {
    const geom = this.primitive('box', () => new T.BoxGeometry())
    const m = new T.Matrix4()
      .makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ'))
      .scale(new T.Vector3(...xyz))
      .setPosition(...at)
    this.paint(f, tint, geom, m)
  }
  rod(f: Finish, tint: number, at: V, r: number, h: number, n = 12) {
    const geom = this.primitive('rod' + n, () => new T.CylinderGeometry(1, 1, 1, n))
    const m = new T.Matrix4().makeScale(r, h, r).setPosition(...at)
    this.paint(f, tint, geom, m)
  }
  rim(f: Finish, tint: number, at: V, r: number, tube: number, n = 48) {
    const geom = this.primitive('rim' + r + ':' + tube, () => new T.TorusGeometry(r, tube, 5, n))
    this.paint(f, tint, geom, new T.Matrix4().makeRotationX(Math.PI * 0.5).setPosition(...at))
  }
  bake(parent: T.Object3D, coarse = false): Move {
    let status: T.MeshBasicMaterial | undefined
    for (const [finish, section] of this.sections) {
      let vertices = 0,
        indices = 0
      for (const { geometry: g } of section) {
        vertices += g.attributes.position.count
        indices += g.index?.count ?? g.attributes.position.count
      }
      const position = new Float32Array(vertices * 3),
        normal = new Float32Array(vertices * 3),
        colors = new Float32Array(vertices * 3),
        idx = vertices < 65536 ? new Uint16Array(indices) : new Uint32Array(indices)
      let written = 0,
        ix = 0
      const pt = new T.Vector3(),
        nx = new T.Matrix3()
      for (const { geometry: g, transform: m, color: tint } of section) {
        const { position: p, normal: n, color: c } = g.attributes
        nx.getNormalMatrix(m)
        const reverse = m.determinant() < 0
        for (let i = 0; i < p.count; i++) {
          const target = (written + i) * 3
          pt.fromBufferAttribute(p, i).applyMatrix4(m).toArray(position, target)
          pt.fromBufferAttribute(n, i).applyNormalMatrix(nx).toArray(normal, target)
          colors[target] = tint.r * (c ? c.getX(i) : 1)
          colors[target + 1] = tint.g * (c ? c.getY(i) : 1)
          colors[target + 2] = tint.b * (c ? c.getZ(i) : 1)
        }
        const index = g.index,
          count = index?.count ?? p.count
        for (let i = 0; i < count; i += 3) {
          const a = written + (index ? index.getX(i) : i),
            b = written + (index ? index.getX(i + 1) : i + 1),
            c = written + (index ? index.getX(i + 2) : i + 2)
          idx[ix++] = a
          idx[ix++] = reverse ? c : b
          idx[ix++] = reverse ? b : c
        }
        written += p.count
      }
      const geo = new T.BufferGeometry()
      const { index, ...attributes } =
        coarse && (finish === 'alloy' || finish === 'ink')
          ? trimLOD(position, normal, colors, idx)
          : { position, normal, color: colors, index: idx }
      for (const [key, data] of Object.entries(attributes))
        geo.setAttribute(key, new T.BufferAttribute(data, 3))
      geo.setIndex(new T.BufferAttribute(index, 1))
      geo.computeBoundingSphere()
      const mat =
        finish === 'lamp' || finish === 'status'
          ? new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: T.DoubleSide })
          : new T.MeshStandardMaterial({
              vertexColors: true,
              metalness: { lacquer: 0.53, alloy: 0.58, ink: 0.25, shell: 0.21, glass: 0.35 }[finish],
              roughness: { lacquer: 0.234, alloy: 0.25, ink: 0.36, shell: 0.43, glass: 0.099 }[finish],
              envMapIntensity: finish === 'glass' ? 1.21 : 0.81,
              side: T.DoubleSide,
            })
      if (finish === 'status' && mat instanceof T.MeshBasicMaterial) status = mat
      parent.add(new T.Mesh(geo, mat))
    }
    for (const shape of this.shapes.values()) shape.dispose()
    this.sections.clear()
    this.shapes.clear()
    return (t, on, alert, xray) => {
      if (!status) return
      const i = 0.78 + on * 0.68 + xray * 0.2 + 0.18 * sin(3 * t) * on
      status.color.setRGB(i + 12 * alert, i * (1 - 0.89 * alert), i * (1 - 0.94 * alert))
    }
  }
}
function rackRoom(group: T.Group, low: boolean): Move {
  const b = new Workshop()
  // Three aluminium server towers; a cool-glass service spine joins the upper decks.
  b.box('alloy', zinc, [0, 0.06, 0], [2.46, 0.12, 1.56])
  b.box('ink', black, [0, 0.146, 0], [2.36, 0.063, 1.47])
  b.box('status', cyan, [0, 0.089, 0.786], [2.22, 0.025, 0.02])
  for (const [j, [x, z, w, depth, h]] of [
    [-0.865, 0.02, 0.56, 0.92, 1.3],
    [0.008, -0.25, 0.937, 0.825, 2.008],
    [0.854, 0.16, 0.567, 0.88, 1.6],
  ].entries()) {
    const y0 = 0.163,
      front = z + depth / 2
    b.box('glass', 0x13253f, [x, y0 + h / 2, z], [w, h, depth])
    for (const side of [-1, 1]) {
      b.box(
        'alloy',
        silver,
        [x + side * (w * 0.5 - 0.026), y0 + h * 0.5, z],
        [0.089, h + 0.036, depth + 0.092],
      )
      b.box('ink', black, [x + side * (w * 0.5 + 0.021), y0 + h * 0.5, z], [0.022, h - 0.04, depth * 0.7])
      b.box(
        'status',
        cyan,
        [x + side * (w * 0.5 - 0.039), y0 + h * 0.5, front + 0.05],
        [0.031, h - 0.028, 0.025],
      )
      for (let k = 0; k < 4; k++)
        b.box(
          'alloy',
          zinc,
          [x + side * (w * 0.5 + 0.039), y0 + h * 0.5, z + depth * (k - 1.5) * 0.167],
          [0.027, h - 0.025, 0.034],
        )
    }
    const decks = Math.round(h / 0.148)
    for (let i = 0; i < decks; i++) {
      const y = y0 + 0.092 + (i * (h - 0.2)) / (decks - 1)
      b.box('alloy', i % 3 ? zinc : silver, [x, y, z], [w + 0.018, 0.025, depth + 0.039])
      for (let k = 0; k < 4; k++)
        if ((i * 3 + j + k) % 5 < 3)
          b.box(
            i % 2 ? 'status' : 'lamp',
            (i + k) % 5 ? cyan : 0xf7ffff,
            [x + (k - 1.5) * w * 0.17, y - 0.045, front + 0.022],
            [0.112 * w, 0.033, 0.014],
          )
      if (!low) b.box('lamp', 0x5ba2cf, [x, y - 0.041, z - depth / 2 - 0.012], [w * 0.73, 0.03, 0.021])
    }
    const roof = y0 + h
    b.box('alloy', silver, [x, roof, z], [w + 0.08, 0.075, depth + 0.105])
    b.box('ink', black, [x, roof + 0.05, z], [w * 0.75, 0.043, depth * 0.78])
    for (let k = 0; k < 5; k++)
      b.box('alloy', zinc, [x, roof + 0.074, z + (k - 2) * 0.1], [w * 0.51, 0.023, 0.042])
    b.box('lamp', 0xdeffff, [x, roof - 0.08, front + 0.012], [w * 0.77, 0.063, 0.045])
  }
  b.box('glass', black, [0, 0.389, 0.464], [1.271, 0.42, 0.48])
  b.box('alloy', silver, [0, 0.645, 0.462], [1.36, 0.093, 0.54])
  for (let i = -4; i <= 4; i++) b.box('status', cyan, [i * 0.137, 0.375, 0.712], [0.022, 0.291, 0.021])
  // A sliding drive bay on aluminium guides. It stays above the crossbar.
  const bay = new Workshop(), tray = new T.Group()
  bay.box('alloy', silver, [0, 1.26, -.085], [.74, .16, .63])
  bay.box('ink', black, [0, 1.26, .235], [.71, .128, .02])
  for (const side of [-1, 1]) {
    bay.box('alloy', 0xbb8254, [side * .35, 1.36, -.085], [.037, .043, .62])
    bay.box('status', cyan, [side * .298, 1.263, .248], [.051, .067, .015])
  }
  for (let k = -5; k <= 5; k++)
    bay.box('alloy', zinc, [k * .044, 1.26, .249], [.016, .08, .01])
  if (!low) for (let k = 0; k < 7; k++)
    bay.box('ink', black, [0, 1.351, .16 - k * .068], [.56, .023, .04])
  group.add(tray)
  group.rotation.y = -0.31
  const body = b.bake(group), drawer = bay.bake(tray)
  return (t, on, fault, apart) => {
    tray.position.z = .48 * apart
    body(t, on, fault, apart)
    drawer(t, on, fault, apart)
  }
}
function atrium(group: T.Group, low: boolean): Move {
  const b = new Workshop()
  // A round gallery with a double roof, open oculus, projecting sun-screen
  // and a continuous colonnade echoing the full-size atrium.
  const stone = 0xe9ebe5
  for (let i = 0; i < 3; i++)
    b.rod('shell', i === 2 ? stone : silver, [0, 0.035 + i * 0.057, 0], 1.29 - i * 0.066, 0.072, 48)
  b.rod('glass', 0x183541, [0, 0.731, 0], 0.84, 1.147, 44)
  for (let i = 0; i < 32; i++) {
    const a = (i / 16) * PI
    if (i === 0) continue
    const p = (r: number, y: number): V => [sin(a) * r, y, cos(a) * r]
    if (i % 2 === 0) {
      b.rod('shell', stone, p(1.075, 0.744), 0.065, 1.152)
      b.rod('alloy', zinc, p(1.075, 0.228), 0.093, 0.096)
      b.rod('alloy', silver, p(1.075, 1.28), 0.105, 0.075)
    }
    b.box('alloy', silver, p(0.849, 0.721), [0.031, 1.104, 0.035], a)
    if (i % 5 !== 0)
      b.box('lamp', i % 3 === 0 ? 0xffdda7 : 0x74cfdb, p(0.843, 0.661), [0.124, 0.71, 0.023], a)
    if (!low) b.box('ink', black, p(0.852, 0.736), [0.154, 0.035, 0.038], a)
  }
  b.box('ink', black, [0, 0.515, 0.913], [0.595, 0.746, 0.164])
  b.box('lamp', 0xffdea1, [0, 0.541, 1.008], [0.427, 0.667, 0.031])
  b.box('alloy', zinc, [0, 0.53, 1.037], [0.035, 0.689, 0.031])
  b.box('shell', stone, [0, 0.958, 1.055], [0.671, 0.093, 0.455])
  for (let i = 0; i < 4; i++)
    b.box('shell', silver, [0, 0.058 + i * 0.05, 1.48 - i * 0.107], [0.784, 0.053, 0.144])
  b.rim('alloy', 0xcd955e, [0, 1.275, 0], .87, .04)
  b.rod('alloy', black, [0, 1.318, 0], 1.292, 0.093, 56)
  const dome = new T.Group(), cap = new Workshop()
  group.add(dome)
  cap.rod('status', aqua, [0, 1.385, 0], 1.324, 0.062, 56)
  cap.rod('shell', stone, [0, 1.476, 0], 1.385, 0.134, 56)
  cap.rod('ink', black, [0, 1.57, 0], 1.004, 0.065, 56)
  cap.rod('lamp', 0x77edf9, [0, 1.608, 0], 0.544, 0.029, 40)
  cap.rim('alloy', silver, [0, 1.632, 0], 0.568, 0.053)
  for (let i = 0; i < 32; i++) {
    const a = (i / 16) * PI
    cap.box('alloy', i % 4 ? zinc : silver, [sin(a) * 0.789, 1.618, cos(a) * 0.789], [0.022, 0.029, 0.344], a)
  }
  group.rotation.y = 0.27
  const animate = cap.bake(dome)
  b.bake(group)
  return (t, on, fault, apart) => {
    dome.position.y = apart * .43
    dome.rotation.y = apart * PI * .35
    animate(t, on, fault, apart)
  }
}
function screen(w: number, h: number, r: number, images: HTMLCanvasElement[], low: boolean) {
  const paper = document.createElement('canvas')
  paper.width = low ? 192 : 384
  paper.height = Math.round((paper.width * h) / w)
  const c = paper.getContext('2d')!
  for (const img of images) c.drawImage(img, 0, 0, paper.width, paper.height)
  const tex = new T.CanvasTexture(paper)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 2
  const path = new T.Shape()
  const x = w / 2 - r,
    y = h / 2 - r
  for (let i = 0; i < 4; i++)
    path.absarc(i === 0 || i === 3 ? x : -x, i < 2 ? y : -y, r, i * PI * 0.5, (i + 1) * PI * 0.5)
  const g = new T.ShapeGeometry(path, 6)
  const u = g.attributes.uv,
    v = g.attributes.position
  for (let i = 0; i < v.count; i++) u.setXY(i, 0.5 + v.getX(i) / w, 0.5 + v.getY(i) / h)
  return new T.Mesh(g, new T.MeshBasicMaterial({ map: tex, toneMapped: false }))
}
async function wallet(group: T.Group, low: boolean, signal: AbortSignal): Promise<Move> {
  const [{ artwork }, { createGame }, coffee, identity] = await Promise.all([
    import('../card/productArt'),
    import('../card/engine'),
    new T.ImageLoader().loadAsync('/cardevo/cafe.webp').catch(() => undefined),
    new T.ImageLoader().loadAsync('/cardevo-lockup.svg').catch(() => undefined),
  ])
  if (signal.aborted) throw signal.reason
  const art = artwork()
  art.draw(
    {
      mode: 'studio',
      platform: 'apple',
      program: createGame().program,
      amount: 3,
      code: 'LUMA-DEMO',
      motion: false,
      quality: 'Balanced',
      en: false,
    },
    { coffee, identity },
  )
  const phone = new T.Group(),
    pass = new T.Group()
  const shell = (w: number, h: number, d: number, r: number, c: number) => {
    const geometry = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, d * 0.48))
    return new T.Mesh(geometry, new T.MeshStandardMaterial({ color: c, roughness: 0.236, metalness: 0.65 }))
  }
  phone.add(shell(1.088, 2.218, 0.158, 0.08, silver))
  const fittings = new Workshop()
  for (const [x, y, h] of [[-.546, .47, .16], [-.546, .23, .16], [.546, .28, .34]])
    fittings.box('alloy', zinc, [x, y, 0], [.025, h, .065])
  fittings.box('ink', black, [0, 1.085, .06], [.23, .012, .012])
  for (const [x,y] of [[.339,.9],[.141,.804],[.339,.69]]) {
    for (const [r,z,c] of [[.099,-.09,silver],[.085,-.105,black],[.052,-.118,0x243e56]]) {
      const lens = new T.CylinderGeometry(r,r,.023, low ? 10 : 24)
      fittings.paint(c === silver ? 'alloy' : 'glass', c, lens, new T.Matrix4().makeRotationX(PI/2).setPosition(x,y,z))
      lens.dispose()
    }
  }
  fittings.bake(phone)
  const face = screen(1.01, 2.145, 0.125, [art.screen.canvas], low)
  face.position.z = 0.087
  phone.add(face)
  phone.position.set(-0.49, 1.235, -0.19)
  phone.rotation.set(-0.395, 0.31, -0.129, 'YXZ')
  const card = screen(1.29, 1.68, 0.084, [art.stock.canvas, art.fields.canvas, art.barcode.canvas], low)
  card.position.z = 0.044
  pass.add(shell(1.32, 1.711, 0.083, 0.05, 0xc6ed3e), card)
  pass.position.set(0.535, 1.114, 0.3)
  group.add(phone, pass)
  return (t, on, alert, xray) => {
    pass.rotation.set(-0.249, -0.18 + 0.072 * sin(0.66 * t), 0.073, 'YXZ')
    pass.position.y = 1.124 + 0.048 * sin(t) + 0.18 * on
    pass.position.z = 0.302 + 0.245 * xray
    phone.position.y = 1.235 + 0.044 * cos(t * 0.85)
    card.material.color.setRGB(1, 1 - alert * 0.46, 1 - alert * 0.73)
  }
}
async function villa(group: T.Group, signal: AbortSignal): Promise<Move> {
  const { makeVilla } = await import('../grid/villa')
  if (signal.aborted) throw signal.reason
  const scene = new T.Scene(),
    v = makeVilla(scene, true)
  const b = new Workshop(),
    r = new Workshop()
  // Keep the actual envelope, side fins and cantilever, drop the hidden interiors.
  scene.updateMatrixWorld(true)
  scene.traverse((m) => {
    if (!(m instanceof T.Mesh) || !['Envelope', 'Cantilever roof', 'Glazing'].includes(m.parent?.name || ''))
      return
    const destination = m.parent?.name === 'Cantilever roof' ? r : b
    if (m.parent?.name === 'Glazing') return
    destination.paint(m.name.endsWith('metal') ? 'alloy' : 'shell', 0xffffff, m.geometry, m.matrixWorld)
  })
  const wall = new T.Group(),
    roof = new T.Group()
  b.box('alloy', zinc, [0, 0.065, -0.925], [17.31, 0.172, 9.264])
  b.box('ink', black, [0, 0.24, -4.88], [16.19, 0.388, 0.18])
  b.box('shell', white, [0, 1.752, -4.85], [16.065, 3.106, 0.266])
  b.box('lamp', 0xffd683, [-3.167, 1.687, 1.864], [7.739, 2.83, 0.036])
  for (let i = 0; i < 6; i++) b.box('ink', black, [-6.406 + i * 1.282, 2.408, 1.915], [1.271, 0.092, 0.03])
  b.box('status', amber, [5.582, 1.732, 1.833], [4.756, 2.789, 0.124])
  for (let i = 0; i < 6; i++) b.box('alloy', black, [5.582, 0.484 + i * 0.491, 1.914], [4.849, 0.128, 0.071])
  b.box('status', 0xffd791, [0, 0.174, 3.706], [16.426, 0.071, 0.091])
  // A representative 18-panel roof at the actual villa's mounting plane.
  for (let i = 0; i < 6; i++)
    for (let row = 0; row < 3; row++) {
      const x = (i - 2.5) * 1.803 - 2.51,
        z = -1.071 + (row - 1) * 2.398
      r.box('shell', 0xcfddf3, [x, 4.175, z], [1.782, 0.115, 2.294], 0, 0.214)
      r.box('glass', 0x16387c, [x, 4.223, z + 0.014], [1.658, 0.088, 2.153], 0, 0.214)
      r.box('alloy', 0x7197cc, [x, 4.276, z + 0.024], [1.646, 0.046, 0.048], 0, 0.214)
      r.box('alloy', 0x7197cc, [x, 4.276, z + 0.024], [0.049, 0.046, 2.117], 0, 0.214)
    }
  const animate = b.bake(wall)
  r.bake(roof)
  v.dispose()
  group.add(wall, roof)
  group.position.set(0, 0.01, 0.101)
  group.rotation.y = -0.373
  group.scale.set(0.151, 0.208, 0.15)
  return (t, on, alert, xray) => {
    roof.position.y = xray * 2.7
    animate(t, on, alert, xray)
  }
}
async function intelligence(group: T.Group, low: boolean, signal: AbortSignal): Promise<{ move: Move; release: () => void }> {
  const { makeRotor } = await import('../orch/rotor')
  if (signal.aborted) throw signal.reason
  const rotor = makeRotor(true)
  const targets: T.ShaderMaterial[] = []
  rotor.root.traverse((m) => {
    if (!(m instanceof T.Mesh)) return
    if (m.material instanceof T.ShaderMaterial && m.material.uniforms.tint) {
      targets.push(m.material)
      // The original aura uses camera units, while this exhibit is only 40% of the diameter.
      if (m.material.transparent) m.visible = false
    }
    const { color, surface } = m.geometry.attributes
    if (surface && color)
      for (let i = 0; i < color.count; i++) {
        if (surface.getZ(i) > 2.7) color.setXYZ(i, 0.42, 0.061, 0.98)
      }
  })
  group.add(rotor.root)
  rotor.root.scale.setScalar(0.405)
  rotor.root.rotation.set(-0.332, -0.279, -0.078)
  rotor.root.position.y = 1.235
  const b = new Workshop()
  for (const s of [-1, 1]) {
    const x = s * 1.066
    b.rod('alloy', silver, [x, 0.129, 0.251], 0.286, 0.26)
    b.rod('ink', black, [x, 0.366, 0.251], 0.245, 0.24)
    b.rod('status', violet, [x, 0.489, 0.251], 0.223, 0.116)
    b.rod('ink', black, [x, 0.568, 0.251], 0.237, 0.07)
    b.rim('alloy', zinc, [x, 0.722, 0.251], 0.211, 0.023)
    if (!low) b.rod('lamp', 0xf3eeff, [x, 0.818, 0.251], 0.063, 0.133)
  }
  const animate = b.bake(group)
  return {
    move: (t, on, alert, xray) => {
      rotor.update(t, on * 0.6, xray * 0.53, alert, 0)
      for (const m of targets) {
        m.uniforms.tint.value.setRGB(0.37 + 0.62 * alert, 0.041, 0.994 - 0.97 * alert)
        m.uniforms.sun.value.setRGB(0.662, 0.313, 0.976 - 0.892 * alert)
      }
      animate(t, on, alert, xray)
    },
    release: () => {
      rotor.root.removeFromParent()
      rotor.dispose()
    },
  }
}

// Same licensed G05 LOD as StarCars logistics. Freeze the parts after the
// transport loader resolves, retaining the original vertex AO and light lenses.
async function automotive(group: T.Group, low: boolean, signal: AbortSignal): Promise<Move> {
  const { createVehicle } = await import('../star/vehicle')
  if (signal.aborted) throw signal.reason
  return new Promise<Move>((ok, fail) => {
    const v = createVehicle(
      () => {
        signal.removeEventListener('abort', cancel)
        try {
          v.update({ paint: '#a5bed4', lights: true, hood: 0, doors: 0, technical: false, explode: 0 })
          const bbox = new T.Box3().setFromObject(v.root, true)
          const c = bbox.getCenter(new T.Vector3())
          const pose = new T.Group()
          pose.scale.setScalar(0.566)
          group.add(pose)
          const b = new Workshop()
          v.root.updateMatrixWorld(true)
          v.root.traverseVisible((o) => {
            if (!(o instanceof T.Mesh)) return
            const info = o.parent?.userData
            const key = String(info?.finish || '')
            if (
              key === 'M_I_common_general' ||
              /Seats|Interior|Steering/.test(info?.family) ||
              key.includes('Lens_clear')
            )
              return
            const m = o.material as T.MeshStandardMaterial
            const f: Finish =
              m.emissiveIntensity > 1 || /opaque_red|Emission/.test(key)
                ? 'lamp'
                : /Paint$/.test(key)
                  ? 'lacquer'
                  : m.transparent || key.match(/Glass/)
                    ? 'glass'
                    : m.metalness > 0.16
                      ? 'alloy'
                      : 'ink'
            const color = /Lens_red|opaque_red/.test(key)
              ? 0xfc2211
              : f === 'lamp'
                ? 0xfcffff
                : m.transparent
                  ? 0x0b1626
                  : m.color
            const tr = new T.Matrix4().makeTranslation(-c.x, -bbox.min.y, -c.z)
            tr.multiply(o.matrixWorld)
            b.paint(f, color, o.geometry, tr)
          })
          for (const side of [-1, 1]) {
            b.box('status', orange, [0, 0.02, side * 1.14], [3.6, 0.035, 0.065])
            for (let i = 0; i < 3; i++)
              b.box('status', orange, [1.95 + i * 0.135, 0.02, side * 1.14], [0.084, 0.035, 0.065])
          }
          const move = b.bake(pose, low)
          ok((t, on, alert, xray) => {
            pose.rotation.y = -PI - 0.61 + 0.075 * sin(t * 0.4)
            pose.position.y = 0.045
            move(t, on, alert, xray)
          })
        } catch (err) {
          fail(err)
        } finally {
          v.dispose()
        }
      },
      () => {
        signal.removeEventListener('abort', cancel)
        v.dispose()
        fail(new Error('BMW G05'))
      },
      true,
    )
    function cancel() {
      v.dispose()
      fail(signal.reason)
    }
    signal.addEventListener('abort', cancel, { once: true })
  })
}

export function station(id: string, low: boolean) {
  const group = new T.Group(),
    pose = new T.Group()
  group.add(pose)
  group.name = id
  let move: Move = () => {},
    release: (() => void) | undefined,
    closed = false
  const last: [number, number, number, number] = [0, 0, 0, 0]
  const request = new AbortController()
  const ready = (async () => {
    if (id === 'b-crm') move = rackRoom(pose, low)
    else if (id === 'world') move = atrium(pose, low)
    else if (id === 'cardevo') move = await wallet(pose, low, request.signal)
    else if (id === 'energy') move = await villa(pose, request.signal)
    else if (id === 'starcars') move = await automotive(pose, low, request.signal)
    else if (id === 'b-ai') {
      const rotor = await intelligence(pose, low, request.signal)
      move = rotor.move
      release = rotor.release
    }
    if (!closed) move(...last)
  })().catch(() => {
    group.userData.unavailable = true
  })
  return {
    group,
    ready,
    update(t: number, active: number, alert: number, xray: number) {
      if (closed) return
      last[0] = t
      last[1] = active
      last[2] = alert
      last[3] = xray
      move(t, active, alert, xray)
    },
    dispose() {
      if (closed) return
      closed = true
      request.abort()
      group.removeFromParent()
      group.clear()
      // A chapter may unmount while its GLB, pass artwork or ESM is loading.
      void ready.then(() => {
        release?.()
        dispose(pose)
        pose.clear()
      })
    },
  }
}
