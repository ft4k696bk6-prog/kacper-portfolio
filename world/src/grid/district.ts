import * as T from 'three'
import { DistrictKit, canvasMap, type XYZ } from './districtKit'
import { landscape } from './districtLandscape'
import { streets, homes } from './districtStreets'

const zinc = 0xb3b6b1,
  iron = 0x48515a,
  deep = 0x222931,
  concrete = 0xa7a8a2,
  warm = 0xd6d2c8,
  ochre = 0xe7ab3c
const { PI } = Math

function distribution(k: DistrictKit) {
  const xs = 16.4
  const spans = [-57, -41, -25, -9, 7, 18, 34, 50, 66]
  const wire: number[] = []
  k.group = 'grid'
  // Pole line, ceramic standoffs and the cable drop.
  for (let i = 0; i < spans.length; i++) {
    const z = spans[i]
    k.rod([xs - 0.035, 0, z], [xs, 7.92, z], 0.234, 0x939694)
    k.rod([xs - 0.03, 0, z], [xs - 0.03, 0.82, z], 0.303, 0x535550)
    k.box(xs, 7.7, z, 2.38, 0.118, 0.165, iron, k.metal)
    for (const dir of [-1, 1]) k.rod([xs, 7.05, z], [xs + dir * 0.94, 7.68, z], 0.064, zinc)
    for (const offset of [-0.97, 0, 0.97]) {
      const x = xs + offset,
        h = offset === 0 ? 8.21 : 8
      k.rod([x, 7.73, z], [x, h, z], 0.102, 0x405e60)
      for (const y of [h - 0.056, h - 0.15]) k.rod([x, y - 0.025, z], [x, y + 0.025, z], 0.189, 0x547677)
      if (!i) continue
      const start = spans[i - 1]
      const point = (t: number): XYZ => [x, h - 1.42 * t * (1 - t), start + (z - start) * t]
      for (let j = 0; j < 10; j++) wire.push(...point(j * 0.1), ...point((j + 1) * 0.1))
    }
    k.shade(xs, z, 1.3, 1.5)
  }
  k.rod([16.26, 7.64, 7], [16.26, 2.3, 7], 0.07, deep)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(wire, 3))
  const lineMaterial = new T.LineBasicMaterial({ color: 0x293133, transparent: true, opacity: 0.76 })
  const cables = new T.LineSegments(geometry, lineMaterial)
  cables.raycast = () => {}
  cables.name = 'Zasilanie dzielnicy'
  k.root.add(cables)
  k.group = ''
  k.shade(15.65, 6.8, 3.8, 3.34, true)
  k.group = 'grid'
  k.box(15.69, 0.105, 6.8, 2.52, 0.21, 2.32, concrete)
  k.box(15.65, 0.23, 6.8, 2.21, 0.18, 2.06, iron)
  k.box(15.65, 1.29, 6.8, 2.13, 2.07, 1.98, 0x979e98, k.metal)
  k.box(15.65, 2.407, 6.8, 2.31, 0.153, 2.15, iron, k.metal)
  k.box(15.54, 1.28, 7.793, 1.36, 1.96, 0.06, 0x323d40)
  for (let i = 0; i < 2; i++) {
    k.box(15.21 + i * 0.67, 1.28, 7.832, 0.657, 1.91, 0.042, 0x737e79, k.metal)
    k.box(15.21 + i * 0.67, 0.79, 7.855, 0.51, 0.49, 0.038, deep)
    for (let j = 0; j < 5; j++)
      k.box(15.21 + i * 0.67, 0.59 + j * 0.095, 7.884, 0.49, 0.039, 0.041, zinc, k.metal, 0.3)
  }
  k.box(14.55, 1.41, 6.85, 0.087, 1.29, 1.46, deep)
  for (let j = 0; j < 10; j++) k.box(14.48, 0.86 + j * 0.123, 6.85, 0.106, 0.066, 1.49, 0x79817f, k.metal)
  k.box(15.451, 1.28, 7.894, 0.044, 0.21, 0.076, deep)
  k.box(16.42, 1.81, 7.812, 0.121, 0.092, 0.047, 0xc0e1c4, k.lights[2])
  // A legible hazard placard at the entrance.
  const label = canvasMap(128, 128, (c) => {
    c.fillStyle = '#ffcf49'
    c.strokeStyle = '#1f221c'
    c.lineWidth = 7
    c.beginPath()
    c.moveTo(64, 7)
    c.lineTo(120, 113)
    c.lineTo(8, 113)
    c.closePath()
    c.fill()
    c.stroke()
    c.fillStyle = '#202217'
    c.beginPath()
    c.moveTo(69, 35)
    c.lineTo(50, 72)
    c.lineTo(66, 72)
    c.lineTo(60, 98)
    c.lineTo(81, 63)
    c.lineTo(65, 63)
    c.closePath()
    c.fill()
  })
  k.place(
    k.plane,
    new T.MeshStandardMaterial({ map: label, alphaTest: 0.5 }),
    0xffffff,
    15.87,
    1.68,
    7.862,
    0.291,
    0.291,
    1,
  )
  k.group = ''
  return () => {
    geometry.dispose()
    lineMaterial.dispose()
  }
}

function plant(k: DistrictKit) {
  k.shade(36, -21, 29, 21, true, 0.016)
  k.group = 'industry'
  // Insulated production hall, raised loading dock, service area and sawtooth vents.
  k.box(36, 0.115, -21, 22.64, 0.211, 16.64, concrete)
  k.box(36, 3.45, -21, 22, 6.69, 16, 0x9ca5ac, k.metal)
  k.box(36, 6.667, -21, 22.39, 0.545, 16.39, deep, k.metal)
  k.box(36, 6.965, -21, 22.23, 0.08, 16.18, 0xc8cac4)
  k.box(36, 1.32, -12.97, 22.12, 2.51, 0.15, 0x75797c)
  for (let i = 0; i < 42; i++) k.box(25.21 + i * 0.522, 4.18, -12.935, 0.07, 4.21, 0.12, zinc, k.metal)
  for (let i = 0; i < 31; i++) k.box(24.96, 3.51, -28.76 + i * 0.512, 0.105, 5.87, 0.07, zinc, k.metal)
  for (const x of [27.7, 32.5, 37.3]) {
    k.box(x, 2.26, -12.88, 4.26, 4.32, 0.19, iron, k.metal)
    k.box(x, 2.19, -12.765, 3.8, 4.1, 0.11, warm)
    k.box(x, 2.16, -12.69, 3.77, 0.6, 0.055, deep, k.glazing)
    for (let j = 0; j < 3; j++) k.box(x - 0.98 + j * 0.98, 2.18, -12.65, 0.07, 0.63, 0.1, zinc, k.metal)
    for (const sign of [-1, 1])
      k.rod([x + sign * 2.08, 0.12, -12.16], [x + sign * 2.08, 1.14, -12.16], 0.14, ochre)
    k.box(x, 4.69, -12.62, 3.71, 0.095, 0.7, iron)
    k.box(x, 4.61, -12.51, 1.42, 0.09, 0.21, 0xffe6bf, k.lights[1])
    k.pool(x, -11.8, 5, 6.8, 1, 0.253)
  }
  k.box(36.05, 5.51, -12.84, 21.46, 0.92, 0.11, deep)
  for (let i = 0; i < 16; i++)
    k.box(26.02 + i * 1.333, 5.51, -12.761, 1.24, 0.81, 0.065, 0x728a94, i % 5 ? k.lights[1] : k.glazing)
  k.box(43.86, 1.98, -12.49, 6.39, 3.9, 1.15, 0x394751)
  k.box(43.86, 2.01, -11.89, 6.1, 2.8, 0.05, 0x7495a2, k.lights[3])
  k.box(43.86, 4.026, -12.12, 6.74, 0.22, 2.08, zinc, k.metal)
  for (let j = 0; j < 5; j++) k.box(41.8 + j, 2.01, -11.85, 0.067, 2.89, 0.1, iron)
  k.box(36, 0.123, -9.41, 24, 0.208, 7.89, concrete)
  k.box(25.46, 0.098, -7.7, 5.064, 0.17, 4.13, 0x75797e)
  for (let i = 0; i < 4; i++) k.box(25.28 + i * 4.85, 0.244, -9.25, 0.076, 0.02, 6.12, 0xffdf7c)
  // Two banks on the roof, with a service aisle between the DC strings.
  for (let row = 0; row < 6; row++)
    for (let j = 0; j < 15; j++) {
      const x = 26.42 + j * 1.11 + (j > 7 ? 0.78 : 0)
      k.box(x, 7.3, -27.11 + 2.42 * row, 1.075, 0.07, 1.94, 0xecfeff, k.pv, 0.191)
    }
  for (const z of [-27, -21, -15]) {
    k.box(45.29, 7.51, z, 1.58, 1.01, 2.03, zinc, k.metal)
    k.box(45.29, 8.018, z, 1.26, 0.084, 1.71, deep)
    for (let j = 0; j < 5; j++) k.box(45.29, 8.072, z - 0.68 + j * 0.33, 1.19, 0.052, 0.09, iron)
  }
  // Commercial storage with heat exchangers and distribution cabinets.
  for (const x of [31.3, 38.52]) {
    k.box(x, 0.193, -31.58, 6.76, 0.39, 2.72, concrete)
    k.box(x, 1.62, -31.58, 6.09, 2.51, 2.48, 0xbec5ba)
    k.box(x, 2.96, -31.58, 6.23, 0.19, 2.58, zinc, k.metal)
    for (let i = 0; i < 16; i++) k.box(x - 2.95 + i * 0.384, 1.56, -30.31, 0.08, 2.28, 0.069, zinc, k.metal)
    k.box(x + 3.066, 1.56, -31.58, 0.116, 2.21, 2.19, iron, k.metal)
    for (let i = 0; i < 8; i++) k.box(x + 3.15, 0.74 + i * 0.235, -31.58, 0.08, 0.113, 2.01, zinc)
  }
  for (let i = 0; i < 3; i++) {
    const x = 41.68 + i * 2.12
    k.box(x, 1.04, -9, 0.62, 1.66, 0.362, 0xe3e5e0)
    k.box(x, 1.45, -8.792, 0.51, 0.5, 0.054, deep)
    k.box(x, 1.53, -8.761, 0.33, 0.15, 0.035, 0x98d1aa, k.lights[1])
    k.box(x - 0.98, 0.238, -7.85, 0.062, 0.015, 4.41, 0xe0e0cb)
  }
  // Switchgear and offset battery cabinets on the east service platform.
  k.box(48.54, 0.18, -20.3, 3.55, 0.36, 9.43, concrete)
  k.box(48.46, 0.468, -20.3, 2.47, 0.215, 8.514, deep, k.metal)
  for (let i = 0; i < 5; i++) {
    const z = -23.63 + i * 1.665
    k.box(48.53, 1.86, z, 2.17, 2.73, 1.602, 0xcfdbd6)
    k.box(48.53, 3.29, z, 2.21, 0.17, 1.642, zinc, k.metal)
    k.box(49.68, 1.89, z, 0.122, 2.49, 1.418, iron)
    k.box(49.76, 2.61, z, 0.066, 0.552, 1.31, 0xc0caca)
    k.box(49.81, 2.617, z + 0.35, 0.064, 0.125, 0.319, 0x90d68f, k.lights[1])
    for (let j = 0; j < 7; j++) k.box(49.76, 0.87 + j * 0.194, z, 0.088, 0.083, 1.27, 0x828b8d, k.metal)
  }
  for (const z of [-24.76, -21.59, -18.96, -15.99]) {
    k.rod([50, 0.36, z], [50, 1.31, z], 0.085, ochre)
    k.rod([50, 0.93, z], [50, 1.186, z], 0.095, deep)
  }
  k.rod([50, 1.29, -24.76], [50, 1.29, -15.99], 0.081, ochre)
  for (let i = 0; i < 5; i++) {
    const z = -27.67 + i * 3.01
    k.box(47.085, 4.25, z, 0.17, 1.647, 2.74, deep)
    for (let j = 0; j < 3; j++)
      k.box(
        47.182,
        4.25,
        z - 0.861 + j * 0.861,
        0.038,
        1.459,
        0.795,
        0x8c97a1,
        i % 2 ? k.glazing : k.lights[1],
      )
  }
  // Ground-mounted solar park, including support legs and narrow maintenance paths.
  for (let i = 0; i < 5; i++) {
    const z = -50.8 + i * 3.69
    k.shade(35.55, z, 25.55, 3.77, true, 0.013)
    k.box(35.55, 0.026, z + 0.94, 25.64, 0.051, 0.77, 0x9a9f80)
    for (let j = 0; j < 20; j++) {
      const x = 23.91 + 1.16 * j + (j > 9 ? 1.3 : 0)
      k.box(x, 1.49, z, 1.133, 0.075, 2.08, 0xeaffff, k.pv, 0.46)
      if (j % 2 === 0) k.box(x, 0.721, z, 0.097, 1.54, 0.12, zinc, k.metal)
    }
    k.box(35.55, 1.369, z, 24.3, 0.135, 0.11, iron, k.metal)
  }
  k.group = ''
}

export function makeDistrict(scene: T.Scene, low: boolean) {
  const kit = new DistrictKit(low)
  landscape(kit)
  streets(kit)
  homes(kit)
  const releaseLine = distribution(kit)
  plant(kit)
  kit.compile()
  scene.add(kit.root)
  kit.update(0, 0, 0, false)
  return {
    update(night: number, blackout: number, time: number, wide: boolean) {
      kit.update(night, blackout, time, wide)
    },
    dispose() {
      releaseLine()
      kit.dispose()
    },
  }
}
