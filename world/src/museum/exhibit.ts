import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { tx, type Project } from './registry'
import type { LabFrame } from './Lab.tsx'

export function dispose(group: T.Object3D) {
  const resources = new Set<{ dispose: () => void }>()
  group.traverse((o) => {
    if (o instanceof T.Mesh || o instanceof T.Line || o instanceof T.Points) {
      if (o instanceof T.InstancedMesh) resources.add(o)
      resources.add(o.geometry)
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        resources.add(m)
        for (const t of Object.values(m)) if (t instanceof T.Texture) resources.add(t)
      }
    }
  })
  resources.forEach((o) => o.dispose())
  group.removeFromParent()
}
export function env() {
  const cv = document.createElement('canvas')
  cv.width = 1024
  cv.height = 512
  const c = cv.getContext('2d')!
  const stripe = (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const sky=c.createLinearGradient(0,0,0,512)
  for(const [p,ink] of [[0,'#e5e9ef'],[.32,'#354956'],[.5,'#0e171c'],[.62,'#667276'],[1,'#0a1117']] as const)
    sky.addColorStop(p,ink)
  c.fillStyle=sky
  c.fillRect(0,0,1024,512)
  stripe('#ffdbb0', 828, 132, 118, 135)
  stripe('#9dcfe5', 55, 134, 83, 153)
  stripe('#c4ced0', 0, 0, 1024, 154)
  stripe('#fcfbf2', 260, 55, 644, 89)
  stripe('#4d565d', 0, 288, 1024, 18)
  for (let i = 0; i < 18; i++) stripe(i % 3 ? '#d8e6e9' : '#fbeedb', i * 57, 165, i % 3 ? 5 : 34, 106)
  stripe('#e3d6c1', 0, 278, 1024, 5)
  stripe('#0e191d', 0, 307, 1024, 26)
  const e = new T.CanvasTexture(cv)
  e.colorSpace = T.SRGBColorSpace
  e.mapping = T.EquirectangularReflectionMapping
  return e
}
const mat = (color: string, metalness = 0.6, roughness = 0.29) =>
  new T.MeshStandardMaterial({ color, metalness, roughness })
const light = (color: string) => new T.MeshBasicMaterial({ color, toneMapped: false })
function rect(
  root: T.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  m: T.Material,
  r = 0.045,
) {
  const b = new T.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), m)
  b.position.set(x, y, z)
  root.add(b)
  return b
}
export function caption(title: string, sub: string, w: number, h: number, color = '#91f4d8') {
  const cv = document.createElement('canvas')
  cv.width = 768
  cv.height = Math.max(64, Math.round((768 * h) / w))
  const ctx = cv.getContext('2d')!,
    H = cv.height
  ctx.fillStyle = '#0a1116'
  ctx.fillRect(0, 0, 768, H)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 11, H)
  ctx.font = '600 ' + Math.min(H * (sub ? 0.36 : 0.52), 94) + 'px Arial'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#f6faf8'
  ctx.fillText(title, 46, H * (sub ? 0.34 : 0.53), 697)
  if (sub) {
    ctx.fillStyle = color
    ctx.font = '500 ' + Math.min(54, H * 0.22) + 'px monospace'
    ctx.fillText(sub, 46, H * 0.75, 690)
  }
  const t = new T.CanvasTexture(cv)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false }))
}
export function dais() {
  const g = new T.Group()
  const steel = mat('#b4bfc0', 0.85),
    onyx = mat('#22292d', 0.54, 0.35),
    black = mat('#080c0f'),
    seam = light('#9bf1db')
  const drum = (r: number, h: number, y: number, m: T.Material) => {
    const o = new T.Mesh(new T.CylinderGeometry(r, r, h, 128), m)
    o.position.y = y
    g.add(o)
  }
  drum(2.64, 0.12, -2.788, black)
  drum(2.76, 0.024, -2.72, seam)
  drum(2.85, 0.16, -2.63, onyx)
  drum(2.875, 0.026, -2.56, steel)
  drum(2.815, 0.075, -2.51, black)
  drum(2.835, 0.04, -2.464, steel)
  drum(2.8, 0.038, -2.433, onyx)
  drum(2.34, 0.009, -2.409, black)
  for (const [r, m] of [
    [2.56, steel],
    [2.355, seam],
    [2.196, steel],
    [1.84, onyx],
  ] as const) {
    const o = new T.Mesh(new T.TorusGeometry(r, 0.008, 6, 128), m)
    o.rotation.x = -Math.PI * 0.5
    o.position.y = -2.403
    g.add(o)
  }
  const ticks = new T.InstancedMesh(new T.BoxGeometry(0.012, 0.009, 0.089), steel, 120)
  const obj = new T.Object3D()
  for (let i = 0; i < 120; i++) {
    const a = (i / 60) * Math.PI
    obj.position.set(2.46 * Math.sin(a), -2.405, 2.46 * Math.cos(a))
    obj.rotation.y = a
    obj.scale.z = i % 10 ? 0.45 : 1.55
    obj.updateMatrix()
    ticks.setMatrixAt(i, obj.matrix)
  }
  g.add(ticks)
  const cv = document.createElement('canvas')
  cv.width = cv.height = 256
  const ctx = cv.getContext('2d')!,
    fade = ctx.createRadialGradient(128, 128, 63, 128, 128, 127)
  fade.addColorStop(0, 'rgba(0,0,0,.91)')
  fade.addColorStop(0.47, 'rgba(0,0,0,.67)')
  fade.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, 256, 256)
  const shadow = new T.Mesh(
    new T.PlaneGeometry(8, 8),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = -2.841
  g.add(shadow)
  return g
}
export function panelStack(p: Project, en: boolean) {
  const group = new T.Group()
  const layers = p.layers.map((l, i) => {
    const o = new T.Group()
    group.add(o)
    const plate = mat(i % 2 ? '#47575d' : '#9aa7ad')
    rect(o, 4.14, 0.272, 2.57, 0, 0, 0, plate)
    rect(o, 3.98, 0.058, 2.39, 0, 0.154, 0, mat('#1a2a31'))
    rect(o, 3.61, 0.045, 2.23, 0, 0.202, 0, mat('#233d41'))
    const vents = new T.InstancedMesh(new RoundedBoxGeometry(.069,.17,.028,1,.012), mat('#142027'), 16)
    const studs = new T.InstancedMesh(new T.CylinderGeometry(.036,.045,.04,10), mat('#ce9668', .78, .23), 4)
    const edge = light('#6abcae')
    o.userData.edge = edge
    o.add(vents, studs)
    const matrix = new T.Matrix4()
    for (const [side, d] of [-1, 1].entries()) {
      rect(o, 0.06, 0.12, 2.31, 1.98 * d, 0.105, 0, edge)
      for (let k = 0; k < 8; k++)
        vents.setMatrixAt(8 * side + k, matrix.makeTranslation(d * (1.14 + k * .096), 0, 1.294))
      for (let k = 0; k < 2; k++)
        studs.setMatrixAt(2 * side + k, matrix.makeTranslation(d * 1.87, .195, k ? 1.07 : -1.07))
    }
    const a = caption('0' + (i + 1) + '   /   ' + tx(l.title, en).toUpperCase(), ' ', 1.94, 0.229)
    a.position.set(0, 0, 1.295)
    o.add(a)
    const b = caption(tx(l.title, en), l.tech.join('  /  ').toUpperCase(), 3.58, 2.18)
    b.rotation.x = -Math.PI * 0.5
    b.position.y = 0.23
    o.add(b)
    return o
  })
  const beams = layers.slice(1).map((_, i) => {
    const m = light('#65dbc1')
    const rod = new T.Mesh(new T.CylinderGeometry(0.043, 0.043, 1, 10), m)
    rod.name = 'bridge' + i
    group.add(rod)
    return rod
  })
  return {
    group,
    layers,
    update: (t: number, f: number, active: number) => {
      layers.forEach((g, i) => {
        g.userData.edge.color.setHex(i === active ? 0xffc686 : 0x5cae9e)
      })
      beams.forEach((rod, i) => {
        const a = layers[i],
          b = layers[i + 1]
        rod.visible = a.visible && b.visible
        rod.position.set(1.65, (a.position.y + b.position.y) * 0.5, 1.16)
        rod.scale.y = a.position.y - b.position.y
        rod.material.color.setScalar(0.52 + 0.3 * Math.sin(3 * t + i)).multiply(new T.Color(0.2, 1.6, 1.2))
      })
    },
    dispose: () => dispose(group),
  }
}
export function screen(p: Project, image: string, ratio: number, ready: () => void) {
  const group = new T.Group()
  const h = ratio === 0 ? 2.77 : 3.85,
    w = h * [1.78, 0.78, 0.496][ratio]
  rect(group, w + 0.24, h + 0.24, 0.17, 0, 0, 0, mat('#aeb7ba', 0.89), 0.095)
  rect(group, w + 0.202, h + 0.202, 0.065, 0, 0, 0.078, mat('#111315'), 0.031)
  if (ratio) {
    rect(group, 0.49, 0.11, 0.015, 0, h * 0.5 - 0.065, 0.134, mat('#111315'), 0.038)
    rect(group, 0.04, 0.48, 0.071, -w * 0.5 - 0.117, h * 0.22, 0, mat('#9ca8a9'), 0.015)
    rect(group, 0.04, 0.28, 0.071, w * 0.5 + 0.117, h * 0.3, 0, mat('#9ca8a9'), 0.015)
    rect(group, 0.61, 0.03, 0.015, 0, -h * 0.5 + 0.028, 0.134, light('#cccccc'), 0.012)
  }
  let display: T.Texture | undefined
  let disposed = false
  const face = caption(p.name, p.id.toUpperCase(), w, h)
  face.position.z = 0.116
  group.add(face)
  if (image) {
    new T.TextureLoader().load(
      image,
      (t) => {
        if (disposed) {
          t.dispose()
          return
        }
        t.colorSpace = T.SRGBColorSpace
        t.anisotropy = 4
        const a = t.image.width / t.image.height
        const x = Math.min(w, h * a),
          r = x / a
        if (ratio) {
          t.repeat.set(Math.min(1, w / h / a), Math.min(1, (a * h) / w))
          t.offset.set((1 - t.repeat.x) * 0.5, 1 - t.repeat.y)
          display = t
        } else face.scale.set(x / w, r / h, 1)
        face.material.map?.dispose()
        face.material.map = t
        face.material.needsUpdate = true
        ready()
      },
      undefined,
      () => {},
    )
  } else {
    const c = caption(p.id.toUpperCase(), p.tech.join(' • ').toUpperCase(), w * 0.82, h * 0.2)
    c.position.set(0, -0.8, 0.13)
    group.add(c)
  }
  return {
    group,
    dispose: () => {
      disposed = true
      dispose(group)
    },
    update: (t: number, pan = false) => {
      if (!display) return
      display.offset.set(
        (1 - display.repeat.x) * (pan ? 0.5 + 0.48 * Math.sin(t * 0.7) : 0.5),
        (1 - display.repeat.y) * (pan ? 0.5 + 0.5 * Math.cos(t * 0.7) : 1),
      )
    },
  }
}
export function labStage(f: LabFrame) {
  const group = new T.Group(),
    marks = new Map<string, T.Vector3>()
  const count = f.items.length,
    rows = Math.ceil(count / 2)
  const steel = mat('#8c9ca3'),
    graphite = mat('#1c242c'),
    lit = light('#7ff5cf')
  const cards = f.items.map(({ id, title, detail }, i) => {
    const o = new T.Group()
    const last = count % 2 && i === count - 1
    const x = last ? 0 : (i % 2 ? (Math.floor(i / 2) % 2 ? -1 : 1) : Math.floor(i / 2) % 2 ? 1 : -1) * 2
    o.position.set(x, ((rows - 1) * 0.5 - Math.floor(i / 2)) * 1.91, 0.16 * (i % 2))
    marks.set(id, o.position)
    o.userData.key = id
    const active = id === f.active
    rect(o, 3.06, 1.15, 0.42, 0, 0, 0, active ? lit : steel, 0.082)
    rect(o, 3, 1.1, 0.17, 0, 0, 0.21, graphite)
    const display = caption(title, detail || '0' + (i + 1), 2.88, 0.97, active ? '#98ffdd' : '#b9ccdc')
    display.position.z = 0.31
    o.add(display)
    group.add(o)
    return o
  })
  const wire = light('#6aafa3')
  const curves = new Map<string, T.CatmullRomCurve3>()
  for (const [a, b] of f.edges) {
    const A = marks.get(a),
      B = marks.get(b)
    if (!A || !B) continue
    const m = A.clone().lerp(B, 0.5)
    m.z -= 0.21
    const path = new T.CatmullRomCurve3([A, m, B])
    curves.set(a + '|' + b, path)
    group.add(new T.Mesh(new T.TubeGeometry(path, 16, 0.028, 5), wire))
  }
  const orb = new T.Mesh(new T.OctahedronGeometry(0.143), light('#b3ffe9'))
  group.add(orb)
  const route = f.packet.map((id) => marks.get(id)).filter((a) => !!a) as T.Vector3[]
  const from = new T.Vector3()
  return {
    group,
    cards,
    marks,
    dispose: () => dispose(group),
    update: (elapsed: number) => {
      const n = route.length - 1,
        progress = Math.min(n, elapsed * 1.48)
      orb.visible = n > 0 && progress >= 0
      if (n <= 0 || !orb.visible) return
      const j = Math.min(n - 1, Math.floor(progress))
      orb.position.lerpVectors(route[j], route[j + 1], progress - j)
      orb.position.z += 0.58
      orb.rotation.y = elapsed * 3
      return from.copy(orb.position)
    },
  }
}
