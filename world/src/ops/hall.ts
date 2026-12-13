import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Game, Panel } from './engine'

const gunmetal = 0x43525c,
  steel = 0x5d6d75,
  silver = 0x95a6ae,
  carbon = 0x2a343b,
  black = 0x111921,
  lime = 0xd4ff48,
  ice = 0x90d6f3,
  warm = 0xffb358
const half = Math.PI / 2,
  turn = Math.PI * 2
type P = [number, number, number]
const stations: [Panel, number, number][] = [
  ['integrations', -6, -4.25],
  ['inbox', -6, 3.8],
  ['flow', 0, 5.25],
  ['team', 6, -4.25],
  ['offers', 6, 3.8],
  ['logs', 0, -5.1],
]
const outline = [
  [-8.37, -7.6],
  [8.37, -7.6],
  [10, -5.97],
  [10, 5.97],
  [8.37, 7.6],
  [-8.37, 7.6],
  [-10, 5.97],
  [-10, -5.97],
]
function deck() {
  const c = document.createElement('canvas')
  c.width = 2000
  c.height = 1520
  const p = c.getContext('2d')!
  let seed = 21
  function next() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  p.fillStyle = '#19242b'
  p.fillRect(0, 0, 2000, 1520)
  // Scored floor panels, equipment access hatches and countersunk screws.
  for (let i = 0; i < 20; i++)
    for (let j = 0; j < 16; j++) {
      const x = i * 100,
        z = j * 95,
        shade = Math.floor(44 + next() * 11)
      p.fillStyle = 'rgb(' + shade + ',' + (shade + 12) + ',' + (shade + 19) + ')'
      p.fillRect(x + 1, z + 1, 98, 93)
      p.fillStyle = '#667b85'
      p.fillRect(x + 1, z + 1, 98, 1)
      p.fillStyle = '#233039'
      for (const a of [6, 91]) for (const b of [6, 86]) p.fillRect(x + a, z + b, 3, 3)
      if (i === 1 || i === 18 || j === 1 || j === 14) {
        p.fillStyle = '#1b252a'
        for (let k = 0; k < 8; k++) p.fillRect(x + 18, z + 17 + k * 8, 64, 5)
      }
      if (next() < 0.19) {
        p.fillStyle = '#879498'
        p.fillRect(x + 39, z + 8, 22, 3)
      }
    }
  for (let i = 0; i < 32000; i++) {
    p.fillStyle = next() < 0.5 ? '#abbac512' : '#00000012'
    p.fillRect(next() * 2000, next() * 1520, next() * 18, 1)
  }
  p.translate(1000, 760)
  for (const [, x, z] of stations) {
    p.save()
    p.translate(x * 100, z * 100)
    p.strokeStyle = '#657680'
    p.lineWidth = 3
    p.beginPath()
    p.roundRect(-231, -165, 462, 330, 32)
    p.stroke()
    p.fillStyle = '#00000044'
    p.fill()
    const shade = p.createRadialGradient(0, 0, 0, 0, 0, 234)
    shade.addColorStop(0, 'rgba(0,0,0,.92)')
    shade.addColorStop(1, 'rgba(0,0,0,0)')
    p.scale(1, 0.73)
    p.fillStyle = shade
    p.fillRect(-240, -240, 480, 480)
    p.restore()
  }
  for (const side of [-1, 1]) {
    p.save()
    p.scale(side, 1)
    p.strokeStyle = '#9da9ad'
    p.lineWidth = 4
    p.strokeRect(877, -533, 46, 1066)
    p.fillStyle = '#121a21'
    p.fillRect(880, -529, 40, 1058)
    for (let i = -16; i <= 16; i++) {
      p.fillStyle = i % 4 ? '#77868a' : '#d7c66d'
      p.beginPath()
      p.moveTo(881, i * 31)
      p.lineTo(919, i * 31 - 15)
      p.lineTo(919, i * 31 - 2)
      p.lineTo(881, i * 31 + 13)
      p.fill()
    }
    p.fillStyle = '#17222a'
    p.fillRect(220, 698, 530, 43)
    p.translate(225, 702)
    p.transform(1, 0, -0.55, 1, 0, 0)
    for (let k = 1; k < 16; k++) {
      p.fillStyle = k < 5 ? '#e7cc77' : '#798b8c'
      p.fillRect(k * 32, 0, 14, 34)
    }
    p.restore()
  }
  const hub = p.createRadialGradient(0, 0, 240, 0, 0, 343)
  hub.addColorStop(0, 'rgba(0,0,0,.81)')
  hub.addColorStop(1, 'rgba(0,0,0,0)')
  p.fillStyle = hub
  p.fillRect(-355, -355, 710, 710)
  // Soft reflected ceiling light inside each recessed strip.
  p.globalCompositeOperation = 'lighter'
  for (const side of [-1, 1]) {
    p.save()
    p.scale(side, 1)
    for (let i = 0; i < 3; i++) {
      const glow = p.createRadialGradient(382 + i * 171, -681, 2, 382 + i * 171, -681, 194)
      glow.addColorStop(0, 'rgba(90,202,229,.48)')
      glow.addColorStop(1, 'rgba(25,112,148,0)')
      p.fillStyle = glow
      p.fillRect(130 + i * 171, -750, 507, 292)
    }
    const edge = p.createLinearGradient(826, 0, 994, 0)
    edge.addColorStop(0, 'rgba(25,112,148,0)')
    edge.addColorStop(1, 'rgba(90,202,229,.37)')
    p.fillStyle = edge
    p.fillRect(826, -562, 160, 1125)
    p.restore()
  }
  p.globalCompositeOperation = 'source-over'
  p.strokeStyle = '#68818c'
  p.lineWidth = 3
  p.beginPath()
  p.arc(0, 0, 306, 0, turn)
  p.stroke()
  const map = new T.CanvasTexture(c)
  map.anisotropy = 4
  map.colorSpace = T.SRGBColorSpace
  const shape = new T.Shape(outline.map(([x, z]) => new T.Vector2(x, -z)))
  const g = new T.ShapeGeometry(shape)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++)
    g.attributes.uv.setXY(i, pos.getX(i) / 20 + 0.5, pos.getY(i) / 15.2 + 0.5)
  const floor = new T.Mesh(g, new T.MeshStandardMaterial({ map, metalness: 0.36, roughness: 0.43 }))
  floor.rotation.x = -half
  floor.receiveShadow = true
  return floor
}

export function hall() {
  const group = new T.Group()
  const batches: T.BufferGeometry[][] = [[], [], []]
  function part(g: T.BufferGeometry, xyz: P, color: number, finish = 0, rot: P = [0, 0, 0]) {
    const a = g.index ? g.toNonIndexed() : g
    if (a !== g) g.dispose()
    a.deleteAttribute('uv')
    a.clearGroups()
    a.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rot, 'YXZ')))
    a.translate(...xyz)
    const rgb = new T.Color(color)
    const data = new Float32Array(a.attributes.position.count * 3)
    for (let i = 0; i < data.length; i += 3) rgb.toArray(data, i)
    a.setAttribute('color', new T.BufferAttribute(data, 3))
    batches[finish].push(a)
  }
  const box = (p: P, d: P, c = carbon, m = 0, r: P = [0, 0, 0]) => part(new T.BoxGeometry(...d), p, c, m, r)
  const disc = (y: number, r: number, h: number, c: number, m = 0) =>
    part(new T.CylinderGeometry(r, r, h, 80), [0, y, 0], c, m)
  function bar(a: P, b: P, w: number, d: number, c: number, m = 0) {
    const from = new T.Vector3(...a),
      to = new T.Vector3(...b)
    const dir = to.clone().sub(from)
    const g = new T.BoxGeometry(w, d, dir.length())
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), dir.normalize()))
    part(g, from.lerp(to, 0.5).toArray(), c, m)
  }
  group.add(deck())
  // Multi-layer deck slab and recessed luminous suspension band.
  const shape = new T.Shape(outline.map(([x, z]) => new T.Vector2(x, -z)))
  for (const [scale, y, h, c] of [
    [0.98, -0.593, 0.701, black],
    [0.988, -0.52, 0.083, steel],
    [1, -0.027, 0.371, carbon],
    [1.002, -0.038, 0.057, silver],
  ]) {
    const geo = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false })
    geo.scale(scale, scale, 1)
    part(geo, [0, y - h, 0], c, 0, [-half, 0, 0])
  }
  for (let i = 0; i < 8; i++) {
    const [x, z] = outline[i],
      [u, w] = outline[(i + 1) % 8]
    const len = Math.hypot(u - x, w - z)
    const count = Math.floor(len / 0.64)
    const at = (f: number, h: number): P => [(x + (u - x) * f) * 0.985, h, (z + (w - z) * f) * 0.985]
    for (let j = 0; j < count; j++) {
      if (i === 4 && Math.abs(at((j + 0.5) / count, 0)[0]) < 2) continue
      bar(
        at((j + 0.08) / count, -0.893),
        at((j + 0.92) / count, -0.893),
        0.206,
        0.584,
        j % 3 ? carbon : steel,
      )
      bar(at((j + 0.09) / count, -0.47), at((j + 0.91) / count, -0.47), 0.079, 0.051, j % 4 ? ice : warm, 1)
    }
  }
  // Central rotunda and four exposed service treads by the public entrance.
  disc(0.111, 2.85, 0.222, black)
  disc(0.246, 2.774, 0.14, steel)
  disc(0.331, 2.796, 0.037, lime, 1)
  disc(0.429, 2.82, 0.152, carbon)
  disc(0.52, 2.784, 0.057, steel)
  disc(0.552, 2.449, 0.015, black)
  disc(0.564, 2.019, 0.025, carbon)
  for (const [r, c, m] of [
    [2.391, lime, 1],
    [1.823, ice, 1],
    [1.703, silver, 0],
    [0.998, steel, 0],
  ]) {
    part(new T.TorusGeometry(r, 0.024, 5, 96), [0, 0.575, 0], c, m, [half, 0, 0])
  }
  for (let i = 0; i < 36; i++) {
    const a = (turn * i) / 36
    box([2.62 * Math.sin(a), 0.56, 2.62 * Math.cos(a)], [0.391, 0.044, 0.243], i % 3 ? gunmetal : carbon, 0, [
      0,
      a,
      0,
    ])
    if (!(i % 3))
      box([2.62 * Math.sin(a), 0.59, 2.62 * Math.cos(a)], [0.181, 0.027, 0.049], ice, 1, [0, a, 0])
  }
  for (let i = 0; i < 4; i++) {
    const y = -0.176 - i * 0.225,
      z = 7.685 + i * 0.235
    box([0, y, z], [3.397, 0.208, 0.466], carbon)
    box([0, y + 0.105, z + 0.154], [3.39, 0.041, 0.092], steel)
    box([0, y + 0.047, z + 0.241], [2.645, 0.021, 0.023], ice, 1)
  }
  for (const side of [-1, 1]) {
    bar([side * 1.697, 0.057, 7.41], [side * 1.697, -0.892, 8.666], 0.146, 0.212, steel)
    // Curtain wall, recessed data vaults, and floor-to-ceiling arch ribs.
    for (let i = 0; i < 3; i++) {
      const x = side * (3.681 + 1.708 * i)
      box([x, 1.744, -7.253], [1.664, 3.512, 0.24], black)
      for (let j = 0; j < 12; j++) {
        const y = 0.238 + j * 0.269
        box([x, y, -7.079], [1.454, 0.179, 0.168], carbon)
        box([x - 0.473, y, -6.985], [0.327, 0.043, 0.039], j % 4 ? ice : warm, 1)
        for (let k = 0; k < 4; k++)
          box([x + 0.124 + k * 0.151, y, -6.982], [0.055, 0.046, 0.039], (k + j + i) % 3 ? steel : ice, 1)
      }
      box([x, 1.816, -6.756], [1.621, 3.616, 0.062], 0x275360, 2)
      box([x, 3.445, -6.866], [1.338, 0.065, 0.185], ice, 1)
    }
    for (const x of [2.78, 4.52, 6.238, 8.012]) {
      box([side * x, 1.848, -6.953], [0.193, 3.697, 0.791], gunmetal)
      box([side * x, 1.798, -6.549], [0.088, 3.021, 0.042], steel)
      box([side * x, 3.659, -6.934], [0.536, 0.281, 0.957], carbon)
      bar([side * x, 3.859, -6.828], [side * x, 3.329, -6.105], 0.126, 0.21, silver)
    }
    box([side * 5.439, 3.639, -6.902], [5.551, 0.146, 1.012], steel)
    box([side * 5.439, 3.518, -6.435], [5.398, 0.091, 0.064], ice, 1)
    // Angled corner buttresses and cutaway catwalks, with an open field of view.
    const a: P = [side * 8.112, 0, -7.208],
      b: P = [side * 9.683, 0, -5.587]
    for (let i = 0; i < 14; i++) {
      const y = 0.124 + 0.224 * i
      bar([a[0], y, a[2]], [b[0], y, b[2]], 0.426, 0.179, i % 3 ? carbon : steel)
    }
    bar([a[0], 3.286, a[2]], [b[0], 3.286, b[2]], 0.543, 0.158, steel)
    bar([a[0], 3.387, a[2]], [b[0], 3.387, b[2]], 0.131, 0.061, ice, 1)
    box([side * 9.745, 0.182, 0], [0.459, 0.379, 11.774], carbon)
    box([side * 9.748, 0.398, 0], [0.192, 0.052, 11.755], ice, 1)
    box([side * 9.772, 0.911, -4.823], [0.252, 1.818, 2.687], 0x447289, 2)
    for (let i = 0; i < 5; i++) {
      const z = -5.548 + i * 2.744,
        h = i === 0 ? 3.23 : i === 1 ? 1.84 : 0.744
      box([side * 9.552, h / 2, z], [0.691, h, 0.453], gunmetal)
      box([side * 9.541, h + 0.027, z], [0.529, 0.103, 0.341], steel)
      box([side * 9.532, h + 0.084, z], [0.311, 0.038, 0.113], i % 2 ? warm : ice, 1)
      bar([side * 9.546, h * 0.819, z], [side * 9.577, 0.238, z + 0.788], 0.226, 0.147, carbon)
    }
    for (const x of [3.3, 5.655, 7.693]) {
      box([side * x, 0.155, 7.425], [1.817, 0.292, 0.286], steel)
      box([side * x, 0.186, 7.586], [1.623, 0.167, 0.076], black)
      box([side * x, 0.196, 7.633], [0.438, 0.042, 0.029], warm, 1)
    }
  }
  // Rear operations display. Only real queue and error values feed the matrix.
  box([0, 2.071, -6.972], [5.541, 4.128, 0.656], black)
  for (const side of [-1, 1]) {
    box([side * 1.12, 1.52, -6.572], [2.198, 3.027, 0.192], carbon)
    box([side * 1.12, 2.881, -6.466], [1.637, 0.051, 0.035], ice, 1)
    box([side * 2.293, 1.606, -6.524], [0.082, 2.626, 0.122], steel)
    box([side * 2.411, 1.606, -6.478], [0.041, 2.626, 0.122], ice, 1)
    for (let i = 0; i < 5; i++) box([side * 1.123, 2.716 - i * 0.109, -6.455], [1.432, 0.062, 0.047], black)
  }
  box([0, 3.79, -6.814], [5.737, 1.379, 0.608], steel)
  box([0, 3.736, -6.464], [5.625, 1.224, 0.134], black)
  box([0, 4.467, -6.76], [5.309, 0.047, 0.542], carbon)
  box([0, 4.491, -6.64], [5.309, 0.047, 0.083], ice, 1)
  const ctx = document.createElement('canvas').getContext('2d')!
  ctx.canvas.width = 960
  ctx.canvas.height = 192
  const map = new T.CanvasTexture(ctx.canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const screen = new T.Mesh(
    new T.PlaneGeometry(5.415, 1.081),
    new T.MeshBasicMaterial({ map, toneMapped: false }),
  )
  screen.position.set(0, 3.752, -6.378)
  group.add(screen)
  const routes = stations.map(([id, x, z], i) => {
    const dx = Math.sign(x),
      dz = Math.sign(z)
    const points: P[] = x
      ? [
          [dx * 2.373, 0.081, dz * 1.272],
          [dx * 3.188, 0.044, dz * 1.272],
          [dx * 4.324, 0.036, dz * 1.272],
          [x, 0.029, z - dz * 0.75],
        ]
      : [
          [0, 0.115, dz * 2.54],
          [0, 0.044, dz * 2.965],
          [0, 0.036, z - dz * 0.74],
        ]
    const rail = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    part(new T.TubeGeometry(rail, 21, 0.092, 6, false), [0, -0.062, 0], black)
    const status = new T.MeshBasicMaterial({ toneMapped: false })
    const strip = new T.Mesh(new T.TubeGeometry(rail, 24, 0.038, 6, false), status)
    const packet = new T.Mesh(
      new T.SphereGeometry(0.084, 8, 6),
      new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
    )
    group.add(strip, packet)
    return {
      id,
      status,
      move: (time: number) => packet.position.copy(rail.getPointAt((time * 0.48 + i / 6) % 1)),
    }
  })
  batches.forEach((batch, i) => {
    const geo = mergeGeometries(batch, false)
    const material =
      i === 1
        ? new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
        : new T.MeshStandardMaterial({
            vertexColors: true,
            metalness: i === 2 ? 0.2 : 0.48,
            roughness: i === 2 ? 0.16 : 0.369,
            transparent: i === 2,
            opacity: i === 2 ? 0.43 : 1,
            depthWrite: i !== 2,
          })
    const mesh = new T.Mesh(geo, material)
    group.add(mesh)
    batch.forEach((g) => g.dispose())
    batch.length = 0
  })
  let last: Game | undefined
  return {
    group,
    update(game: Game, time: number) {
      if (last !== game) {
        last = game
        const faults = game.messages.filter((m) => m.fault)
        ctx.fillStyle = '#102329'
        ctx.fillRect(0, 0, 960, 192)
        ctx.fillStyle = '#d9faff'
        ctx.font = 'bold 83px Arial'
        ctx.fillText('B–CRM', 26, 126)
        routes.forEach(({ id, status }, i) => {
          const error = faults.some((m) => m.fault?.panel === id)
          status.color.setHex(error ? warm : lime)
          ctx.fillStyle = error ? '#ffb355' : '#9adee8'
          ctx.fillRect(391 + i * 39, 52, 24, 85)
        })
        ctx.fillStyle = faults.length ? '#ffb355' : '#d4ff48'
        ctx.font = 'bold 61px monospace'
        ctx.fillText(faults.length ? 'ERR ' + faults.length : 'OK', 697, 119)
        map.needsUpdate = true
      }
      routes.forEach((route) => route.move(time))
    },
  }
}
