import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const tau = 2 * Math.PI
export const bays = Array.from(
  { length: 9 },
  (_, i) => new T.Vector3(-6.5 * Math.sin((tau * i) / 9), 1.85, -6.5 * Math.cos((tau * i) / 9)),
)
// Nine work areas on the same circular floor. Reuse shared geometry across all desks.
export function makeCenter(scene: T.Scene) {
  const assembly = new T.Group()
  const steel = new T.MeshStandardMaterial({ color: 0x827b71, roughness: 0.39, metalness: 0.74 })
  const dark = new T.MeshStandardMaterial({ color: 0x25282b, roughness: 0.54, metalness: 0.43 })
  const red = new T.MeshBasicMaterial({ color: 0xa9644b })
  const display = new T.MeshBasicMaterial({ color: 0xc3cdd5 })
  const cargo = new T.MeshStandardMaterial({ color: 0x8e4639, roughness: 0.56, metalness: 0.21 })
  const jacket = new T.MeshStandardMaterial({ color: 0x414753, roughness: 0.6 })

  const boxes = new Map<T.Material, T.Matrix4[]>()
  bays.forEach((v, i) => {
    const station = new T.Group()
    station.position.set(v.x, -0.19, v.z)
    station.rotation.y = (tau * i) / 9
    station.updateMatrix()

    const add = (m: T.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const pieces = boxes.get(m) ?? []
      pieces.push(new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z).premultiply(station.matrix))
      boxes.set(m, pieces)
    }
    add(dark, 0, 0.065, 0, 3.83, 0.12, 2.52)
    add(steel, 0, 0.124, 0, 3.75, 0.025, 2.48)
    add(i % 3 ? display : red, 0, 0.14, 1.22, 2.9, 0.015, 0.025)
    // Wide strips across ribbed steel service dividers.
    add(dark, 0, 1.33, -1.07, 3.62, 2.42, 0.09)
    for (let k = -8; k <= 8; k++) add(steel, k * 0.2, 1.34, -1.01, 0.028, 2.36, 0.055)
    add(steel, 0, 2.76, -0.8, 3.9, 0.15, 0.65)
    add(display, 0, 2.66, -0.52, 3.57, 0.05, 0.06)
    if (i === 2 || i === 8) {
      for (const s of [-1, 1]) {
        add(steel, s * 1.52, 1.37, 0.03, 0.19, 2.55, 0.22)
        add(red, s * 1.52, 1.36, 0.15, 0.052, 2.45, 0.02)
        add(steel, s * 0.96, 0.23, 0.04, 1.19, 0.17, 0.22)
        add(dark, s * 0.63, 0.33, 0.06, 0.37, 0.09, 0.4)
      }
      add(steel, 0, 2.63, 0.02, 3.28, 0.17, 0.33)
      add(display, 0, 2.52, 0.04, 2.42, 0.05, 0.24)
      add(jacket, 0, 0.86, -0.76, 1.43, 1.31, 0.27)
      for (let j = 0; j < 5; j++) add(steel, 0, 0.4 + j * 0.22, -0.61, 1.22, 0.025, 0.02)
    } else if (i === 5 || i === 6) {
      for (let s = -1; s < 2; s++) {
        add(steel, s * 1.5, 0.99, -0.48, 0.06, 1.78, 0.5)
        for (let n = 0; n < 3; n++) {
          add(steel, s * 0.95, 0.3 + 0.62 * n, -0.48, 1.1, 0.07, 0.63)
          for (let j = 0; j < 4; j++)
            add(
              i === 5 ? cargo : j === 1 ? display : jacket,
              s * 0.95 + j * 0.245 - 0.36,
              0.58 + 0.62 * n,
              -0.48,
              0.22,
              0.46,
              0.54,
            )
        }
      }
      add(i === 5 ? cargo : dark, 0, 0.53, 0.44, 2.35, 0.76, 0.98)
      for (let j = -10; j <= 10; j++) add(i === 5 ? cargo : steel, j * 0.108, 0.53, 0.94, 0.045, 0.71, 0.055)
    } else {
      add(dark, 0, 0.61, 0.58, 2.4, 0.95, 0.66)
      add(steel, 0, 1.08, 0.56, 2.62, 0.06, 0.84)
      add(red, 0, 0.99, 0.92, 2.26, 0.025, 0.03)
      for (const x of i === 1 || i === 4 ? [-0.49, 0.49] : [0]) {
        add(steel, x, 1.26, 0.51, 0.1, 0.36, 0.1)
        add(dark, x, 1.57, 0.51, 0.94, 0.59, 0.08)
        add(jacket, x, 1.57, 0.56, 0.864, 0.51, 0.01)
        for (let n = 0; n < 4; n++)
          add(n === 1 ? red : display, x - 0.08, 1.73 - 0.11 * n, 0.57, 0.67 - n * 0.072, 0.03, 0.016)
        add(jacket, x, 1.12, 0.8, 0.55, 0.026, 0.186)
      }
      add(steel, 0, 0.52, -0.24, 0.11, 0.73, 0.11)
      add(dark, 0, 0.83, -0.24, 0.56, 0.145, 0.49)
      add(dark, 0, 1.06, -0.46, 0.56, 0.56, 0.11)
    }
  })
  const box = new T.BoxGeometry()
  for (const [mat, matrices] of boxes) {
    const mesh = new T.InstancedMesh(box, mat, matrices.length)
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m))
    assembly.add(mesh)
  }
  const floor = new T.Mesh(new T.CylinderGeometry(8.42, 8.52, 0.17, 96), dark)
  floor.position.y = -0.274
  assembly.add(floor)
  for (const r of [4.87, 5, 8.4]) {
    const rail = new T.Mesh(new T.TorusGeometry(r, 0.018, 5, 96), r === 5 ? red : steel)
    rail.rotation.x = Math.PI / 2
    rail.position.y = -0.186
    assembly.add(rail)
  }
  assembly.visible = false
  scene.add(assembly)
  return assembly
}

// A short reveal bound to a delivered vehicle. The player can orbit to end it immediately.
export function arrival(scene: T.Scene) {
  const unit = new T.Group()
  const door = new T.MeshStandardMaterial({ color: 0x844838, roughness: 0.57, metalness: 0.27 })
  const metal = new T.MeshStandardMaterial({ color: 0xbab4ac, metalness: 0.87, roughness: 0.28 })
  const panels = [-1, 1].map((s) => {
    const pivot = new T.Group()
    pivot.position.set(-2.78, 1.23, s * 1.38)
    const slab = new T.Mesh(new RoundedBoxGeometry(0.068, 2.39, 1.37, 1, 0.022), door)
    slab.position.z = -s * 0.69
    pivot.add(slab)
    for (let j = 0; j < 5; j++) {
      const bar = new T.Mesh(new T.BoxGeometry(0.045, 2.35, 0.125), door)
      bar.position.set(-0.05, 0, -s * (0.12 + j * 0.274))
      pivot.add(bar)
    }
    for (const z of [0.22, 1.19]) {
      const lock = new T.Mesh(new T.CylinderGeometry(0.032, 0.032, 2.38, 8), metal)
      lock.position.set(-0.114, 0, -s * z)
      pivot.add(lock)
      const handle = new T.Mesh(new T.BoxGeometry(0.052, 0.072, 0.38), metal)
      handle.position.set(-0.143, -0.33, lock.position.z + s * (z < 1 ? -0.14 : 0.14))
      pivot.add(handle)
    }
    unit.add(pivot)
    return pivot
  })
  scene.add(unit)
  return (value: number) => {
    unit.visible = value < 1
    panels.forEach((panel, i) => {
      const side = i === 0 ? -1 : 1
      panel.rotation.y = side * T.MathUtils.smootherstep(value, 0, 0.76) * Math.PI * 0.78
      panel.position.z = side * (1.38 + T.MathUtils.smootherstep(value, 0.36, 1) * 5)
    })
  }
}
