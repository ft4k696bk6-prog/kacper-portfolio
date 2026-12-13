import * as T from 'three'
import { alloyGrain, cabinet, deckMaterial, lens, stencils } from './chamberSurfaces'

const tau = Math.PI * 2
const { cos, sin } = Math
type Vec = [number, number, number]
type UV = [number, number, number, number]
type Batch = { vertices: number[]; uv: number[]; colors: number[]; indices: number[] }
const gray = 0x5c6973,
  aluminium = 0x90999e,
  steel = 0x38464f,
  carbon = 0x242c32,
  dark = 0x0d1319
const hot = 0xffa456,
  white = 0xeaf0f4

// Milled sectors share an axis with the chamber. Radius increases toward the wall.
function polar(a: number, r: number, h: number, x = 0): Vec {
  return [r * sin(a) + x * cos(a), h, -r * cos(a) + x * sin(a)]
}

export function makeChamber(low: boolean) {
  const root = new T.Group()
  root.name = 'Orchestrator  /  Chamber'
  const pulse = new T.Vector3()
  const grain = alloyGrain()
  grain.wrapS = grain.wrapT = T.RepeatWrapping
  const materials = {
    frame: new T.MeshStandardMaterial({ metalness: 0.63, roughness: 0.43, vertexColors: true }),
    brushed: new T.MeshStandardMaterial({ metalness: 0.38, roughness: 0.5, map: grain, vertexColors: true }),
    bright: new T.MeshStandardMaterial({ metalness: 0.84, roughness: 0.24, vertexColors: true }),
    glazing: new T.MeshStandardMaterial({
      metalness: 0.47,
      roughness: 0.19,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      vertexColors: true,
    }),
    slits: new T.MeshBasicMaterial({ vertexColors: true }),
    line: new T.MeshBasicMaterial({ vertexColors: true }),
    spread: new T.MeshBasicMaterial({
      vertexColors: true,
      map: lens(),
      transparent: true,
      blending: T.AdditiveBlending,
      opacity: 0.31,
      depthWrite: false,
    }),
    numbers: new T.MeshBasicMaterial({ vertexColors: true, map: stencils(low) }),
    servers: new T.MeshBasicMaterial({ vertexColors: true, map: cabinet(low) }),
  }
  type Key = keyof typeof materials
  const batches = new Map<Key, Batch>()
  const c = new T.Color()
  function quad(k: Key, color: number, p: Vec, q: Vec, r: Vec, s: Vec, uv: UV = [0, 0, 1, 1], intensity = 1) {
    let b = batches.get(k)
    if (!b) {
      b = { vertices: [], uv: [], colors: [], indices: [] }
      batches.set(k, b)
    }
    const n = b.vertices.length / 3
    b.vertices.push(...p, ...q, ...r, ...s)
    b.uv.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3])
    c.setHex(color).multiplyScalar(intensity)
    for (let i = 0; i < 4; i++) b.colors.push(c.r, c.g, c.b)
    b.indices.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  // A load-bearing beam, optional inward rake at the top.
  function beam(
    angle: number,
    radius: number,
    height: number,
    w: number,
    h: number,
    d: number,
    color: number,
    x = 0,
    lean = 0,
    k: Key = 'frame',
  ) {
    const lo = height - h * 0.5,
      hi = height + h * 0.5,
      left = x - w * 0.5,
      right = x + w * 0.5
    const i = radius - d * 0.5,
      o = radius + d * 0.5
    const a = polar(angle, i, lo, left),
      b = polar(angle, i, lo, right),
      c = polar(angle, i + lean, hi, right),
      e = polar(angle, i + lean, hi, left)
    const f = polar(angle, o, lo, left),
      g = polar(angle, o, lo, right),
      j = polar(angle, o + lean, hi, right),
      l = polar(angle, o + lean, hi, left)
    quad(k, color, a, b, c, e)
    quad(k, color, b, g, j, c)
    quad(k, color, g, f, l, j)
    quad(k, color, f, a, e, l)
    quad(k, color, e, c, j, l)
    quad(k, color, f, g, b, a)
  }
  function face(
    k: Key,
    angle: number,
    radius: number,
    y: number,
    x: number,
    w: number,
    h: number,
    color: number,
    intensity = 1,
    uv?: UV,
    lean = 0,
  ) {
    const half = w * 0.5,
      lo = y - h * 0.5,
      hi = y + h * 0.5
    quad(
      k,
      color,
      polar(angle, radius, lo, x - half),
      polar(angle, radius, lo, x + half),
      polar(angle, radius + lean, hi, x + half),
      polar(angle, radius + lean, hi, x - half),
      uv,
      intensity,
    )
  }
  const detail = low ? 96 : 192
  // The section lines of a turned-steel housing, specified in radius/height pairs.
  function sweep(
    k: Key,
    col: number,
    r: number,
    h: number,
    R: number,
    H: number,
    a = 0,
    len = tau,
    power = 1,
  ) {
    const n = Math.max(1, Math.ceil((detail * len) / tau))
    for (let i = 0; i < n; i++) {
      const x = a + (len * i) / n,
        z = a + (len * (i + 1)) / n
      quad(k, col, polar(x, r, h), polar(z, r, h), polar(z, R, H), polar(x, R, H), [0, 0, 1, 1], power)
    }
  }
  const meshes: T.Mesh[] = []
  function add(geometry: T.BufferGeometry, material: T.Material) {
    const mesh = new T.Mesh(geometry, material)
    mesh.receiveShadow = true
    mesh.raycast = () => {}
    root.add(mesh)
    meshes.push(mesh)
    return mesh
  }
  const ground = deckMaterial(false, pulse)
  const alloy = deckMaterial(true, pulse)
  const floor = add(new T.CircleGeometry(22, detail), ground)
  floor.rotation.x = -Math.PI * 0.5
  floor.position.y = -3.45
  const pad = add(new T.CircleGeometry(2.42, detail), alloy)
  pad.rotation.x = -Math.PI * 0.5
  pad.position.y = -3
  // Pressure plate, contact seal, isolation gap, collar, calibration ticks.
  sweep('frame', dark, 2.38, -3.04, 3.27, -3.04)
  sweep('frame', dark, 3.22, -3.04, 3.22, -3.47)
  sweep('bright', gray, 3.22, -3.23, 3.31, -3.36)
  sweep('frame', carbon, 3.31, -3.36, 3.31, -3.44)
  sweep('frame', dark, 3.31, -3.44, 3.65, -3.44)
  sweep('bright', gray, 3.47, -3.435, 3.51, -3.435)
  sweep('frame', gray, 3.75, -3.444, 3.79, -3.444)
  sweep('line', hot, 3.228, -3.16, 3.228, -3.181) // inside lip
  sweep('bright', aluminium, 3.23, -3.181, 3.23, -3.225)
  sweep('bright', aluminium, 2.26, -2.998, 2.29, -2.998)
  sweep('frame', dark, 2.1, -2.997, 2.22, -2.997)
  sweep('bright', gray, 1.52, -2.994, 1.55, -2.994)
  sweep('frame', dark, 1.46, -2.994, 1.5, -2.994)
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    const len = tau / 12 - 0.014
    sweep('bright', i % 3 ? steel : gray, 2.39, -3.001, 2.47, -2.952, a, len)
    sweep('frame', i % 3 ? steel : gray, 2.47, -2.952, 3.135, -2.952, a, len)
    sweep('bright', aluminium, 3.135, -2.952, 3.16, -2.975, a, len)
    sweep('brushed', steel, 3.16, -2.975, 3.28, -3.11, a, len)
    sweep('bright', gray, 3.28, -3.11, 3.28, -3.16, a, len)
    sweep('frame', dark, 3.28, -3.16, 3.21, -3.16, a, len)
    sweep('frame', dark, 2.53, -2.95, 2.91, -2.95, a + 0.036, len - 0.072)
    sweep('bright', gray, 2.544, -2.947, 2.56, -2.947, a + 0.041, len - 0.08)
    sweep(i % 3 ? 'bright' : 'line', i % 3 ? gray : hot, 2.938, -2.95, 2.98, -2.95, a + 0.034, len - 0.068)
    for (let j = 0; j < 12; j++) {
      const angle = a + 0.049 + (j * (len - 0.083)) / 12
      beam(angle, 2.731, -2.946, 0.042, 0.024, 0.299, carbon, 0, 0, 'bright')
    }
    for (const off of [0.06, len - 0.06]) {
      beam(a + off, 3.045, -2.947, 0.048, 0.012, 0.05, dark)
      beam(a + off, 3.045, -2.94, 0.027, 0.009, 0.027, gray)
    }
    for (let j = 0; j < 15; j++) {
      const angle = a + (j * tau) / 180
      sweep('bright', j % 5 ? gray : aluminium, 2.114, -2.993, j % 5 ? 2.16 : 2.214, -2.993, angle, 0.007)
    }
    sweep('frame', gray, 5.55, -3.444, 5.595, -3.444, a + 0.022, len - 0.03)
    sweep('bright', gray, 7.63, -3.443, 7.72, -3.443, a + 0.014, len - 0.03)
    sweep('frame', dark, 7.72, -3.443, 7.95, -3.443, a + 0.014, len - 0.03)
    sweep('frame', gray, 9.34, -3.443, 9.37, -3.444, a + 0.014, len - 0.03)
    sweep('line', hot, 7.78, -3.441, 7.823, -3.441, a + 0.084, 0.112, 0.68)
    for (let j = 0; j < 8; j++) {
      const r = 7.774 + j * 0.017
      beam(a + 0.3, r, -3.439, 0.86, 0.006, 0.008, steel)
    }
  }
  // Two concentric service galleries.
  sweep('frame', dark, 20.8, -3.52, 20.8, 19.5)
  sweep('frame', dark, 16.3, 1.447, 18.75, 1.447)
  sweep('frame', steel, 16.31, 1.13, 16.31, 1.43)
  sweep('bright', gray, 16.28, 1.13, 16.28, 1.185)
  sweep('frame', dark, 18.75, 1.135, 16.31, 1.135)
  sweep('frame', carbon, 16.36, 1.9, 16.36, 1.953)
  sweep('bright', aluminium, 16.29, 2.35, 16.29, 2.404)
  sweep('frame', steel, 17.55, 7.18, 17.55, 7.56)
  sweep('frame', dark, 18.7, 7.18, 17.55, 7.18)
  sweep('bright', gray, 16.95, -3.371, 16.95, -3.208)
  sweep('frame', dark, 16.95, -3.208, 18.1, -3.208)
  const bays = 16,
    step = tau / bays
  for (let i = 0; i < bays; i++) {
    const a = i * step,
      b = a + step * 0.5
    const inner = 16.95
    // Paired tapering blades with an inset ivory strip and beveled rails.
    for (const sign of [-1, 1]) {
      const x = sign * 0.53
      beam(a, inner, 2.8, 0.51, 12.5, 1.56, gray, x, -1.7, 'brushed')
      beam(a, inner - 0.786, 2.75, 0.22, 12.4, 0.035, steel, x, -1.687)
      beam(a, inner - 0.827, 2.87, 0.04, 12.3, 0.048, aluminium, x + sign * 0.19, -1.67, 'bright')
      beam(a, inner + 0.38, 2.65, 0.148, 12.18, 1.45, carbon, x + sign * 0.37, -1.65)
    }
    beam(a, inner + 0.045, 2.85, 0.56, 12.51, 1.4, dark, 0, -1.7)
    beam(a, 16.46, -2.28, 2.04, 2.32, 1.68, carbon, 0, -0.17)
    beam(a, 15.596, -2.35, 1.86, 2.14, 0.085, steel, 0, -0.15, 'brushed')
    face(
      'numbers',
      a,
      15.502,
      -2.25,
      0,
      1.26,
      1.37,
      white,
      0.55,
      [
        (i % 4) / 4 + 0.002,
        1 - (1 + (i >> 2)) / 4 + 0.002,
        (1 + (i % 4)) / 4 - 0.002,
        1 - (i >> 2) / 4 - 0.002,
      ],
      -0.105,
    )
    // 4-way stepped sections form a luminous cove.
    const taper = -0.136
    for (const [h, H] of [
      [-0.61, 0.5],
      [1.87, 4.92],
      [6.02, 8.6],
    ]) {
      const start = 16.267 + (h + 3.45) * taper
      const power = h < 0 ? 0.18 : 1.08
      face('slits', a, start, (h + H) * 0.5, 0, 0.196, H - h, 0xfff3d9, power, undefined, (H - h) * taper)
      face(
        'spread',
        a,
        start - 0.246,
        (h + H) * 0.5,
        0,
        2.43,
        H - h + 2.35,
        0xe3eeff,
        h < 0 ? 0.64 : 1.94,
        undefined,
        (H - h + 2.35) * taper,
      )
    }
    for (const y of [1, 5.485]) {
      const r = 16.18 + (y + 3.45) * taper
      beam(a, r, y, 1.73, 0.91, 0.51, steel, 0, -0.127)
      beam(a, r - 0.27, y, 1.55, 0.755, 0.065, carbon, 0, -0.1)
      for (let j = 0; j < 4; j++)
        beam(
          a,
          r - 0.435 - (j - 2) * 0.018,
          y + (j - 2) * 0.127,
          1.36,
          0.049,
          0.065,
          aluminium,
          0,
          0,
          'bright',
        )
    }
    if (!low)
      for (const y of [1, 5.485]) {
        const r = 16.18 + (y + 3.45) * taper
        for (const sign of [-1, 1]) face('line', a, r - 0.51, y + 0.22, 0.655 * sign, 0.04, 0.055, hot, 0.76)
      }
    // Server cabinets behind dark glass. The LEDs are inventory lights, not task packets.
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 0.971
      const n = (j * 7 + i) % 4
      beam(b, 18.67, -1, 0.948, 4.23, 1.32, steel, x)
      face('servers', b, 18, -0.995, x, 0.842, 4.0, 0xffffff, 0.75, [
        n * 0.25 + 0.002,
        0.005,
        (n + 1) * 0.25 - 0.002,
        0.995,
      ])
      beam(b, 18.87, 4.59, 0.938, 4.95, 1.51, carbon, x)
      face('servers', b, 18.092, 4.72, x, 0.848, 4.62, white, 0.55, [
        ((n + 1) % 4) * 0.25 + 0.002,
        0.005,
        (((n + 1) % 4) + 1) * 0.25 - 0.002,
        0.995,
      ])
    }
    for (const x of [-2.64, -0.88, 0.88, 2.64]) {
      beam(b, 17.49, 2.41, 0.089, 10.3, 0.15, gray, x)
      if (!low) beam(b, 17.402, 2.38, 0.043, 10.32, 0.03, aluminium, x, 0, 'bright')
    }
    face('glazing', b, 17.46, 2.125, 0, 5.24, 10.51, 0x718496)
    for (let j = 0; j < 4; j++) {
      const angle = a + ((j + 0.5) * step) / 4
      beam(angle, 16.336, 1.91, 0.039, 0.885, 0.058, gray)
    }
    sweep('slits', 0xffeed9, 16.363, 1.033, 16.363, 1.074, a + 0.083, step - 0.166, 0.87)
    sweep('frame', dark, 16.374, 1.004, 16.374, 1.141, a + 0.058, step - 0.116)
    sweep('line', hot, 16.276, 1.29, 16.276, 1.345, a + 0.19, 0.072, 0.85)
    sweep('slits', 0xc6deeb, 17.255, -3.17, 17.255, -3.133, a + 0.113, step - 0.226, 0.37)
  }
  // The upper return-air plenum and architectural ceiling clear the orbital camera.
  sweep('frame', steel, 17.55, 7.53, 18.42, 8.19)
  sweep('frame', dark, 18.42, 8.19, 18.42, 18.8)
  sweep('brushed', steel, 15.4, 8.97, 15.4, 9.51)
  sweep('bright', gray, 15.4, 8.95, 15.4, 9.06)
  sweep('frame', carbon, 18.46, 8.95, 15.4, 8.95)
  sweep('slits', 0xf3edda, 17.68, 8.93, 16.58, 8.93)
  for (let i = 0; i < 16; i++) {
    const a = i * step
    beam(a, 15.78, 13.95, 1.12, 9.18, 1, steel, 0, 1.11)
    if (!low)
      for (let k = 0; k < 8; k++)
        beam(a + (step * (k + 0.5)) / 8, 17.79, 13.95, 0.067, 9.18, 0.71, steel, 0, 0.26)
  }
  // Roof baffles and alternating skylights visible during camera orbit.
  sweep('frame', dark, 21, 19.12, 0.001, 19.12)
  for (let i = 0; i < 16; i++) {
    const a = i * step
    beam(a, 10.81, 18.316, 0.83, 0.84, 13.07, carbon)
    beam(a, 10.81, 17.846, 0.21, 0.174, 12.77, gray)
    sweep('slits', white, 14.62, 18.88, 11.91, 18.88, a + 0.052, step - 0.104, 0.84)
  }
  sweep('frame', steel, 4.26, 17.74, 4.26, 19.15)
  sweep('frame', carbon, 5.12, 17.74, 4.26, 17.74)
  sweep('line', hot, 4.378, 17.72, 4.288, 17.72, 0, tau, 0.62)
  for (const [k, b] of batches) {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(b.vertices, 3))
    geometry.setAttribute('uv', new T.Float32BufferAttribute(b.uv, 2))
    geometry.setAttribute('color', new T.Float32BufferAttribute(b.colors, 3))
    geometry.setIndex(b.indices)
    geometry.computeVertexNormals()
    const mesh = add(geometry, materials[k])
    mesh.name = 'Chamber · ' + k
  }
  batches.clear()
  const amber = new T.Color(1, 0.89, 0.73)
  const error = new T.Color(1, 0.13, 0.025)
  return {
    root,
    update(time: number, load: number, explode: number, alarm: number) {
      pulse.set(load, alarm, time)
      materials.line.color
        .copy(amber)
        .lerp(error, alarm)
        .multiplyScalar(1.05 + load * 0.66 + alarm * 0.31 * (0.5 + 0.5 * sin(time * 4.2)))
      materials.servers.color.setScalar(0.78 + load * 0.27 + explode * 0.21)
      materials.spread.opacity = 0.56 + load * 0.056 - explode * 0.08
      materials.glazing.opacity = 0.22 - explode * 0.13
    },
    dispose() {
      root.removeFromParent()
      ground.dispose()
      alloy.dispose()
      for (const m of Object.values(materials)) {
        m.map?.dispose()
        m.dispose()
      }
      for (const m of meshes) m.geometry.dispose()
      root.clear()
    },
  }
}
