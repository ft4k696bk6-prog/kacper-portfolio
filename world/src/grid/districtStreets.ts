import * as T from 'three'
import { canvasMap, DistrictKit, randomGenerator } from './districtKit'

const chalk = 0xd4d3c8,
  edge = 0x9ca098,
  slate = 0x30363c,
  charcoal = 0x23282d
const halfPI = Math.PI / 2

function asphalt() {
  const rand = randomGenerator(950)
  const map = canvasMap(1024, 256, (c) => {
    const tex = c.createImageData(1024, 256)
    for (let i = 0; i < tex.data.length; i += 4) {
      const offset = rand() * 21 - 10
      const y = Math.floor(i / 4096)
      const wheelTracks = 3.4 * Math.cos((y * Math.PI) / 32)
      const v = offset + wheelTracks
      tex.data[i] = 67 + v
      tex.data[i + 1] = 71 + v
      tex.data[i + 2] = 75 + v
      tex.data[i + 3] = 255
    }
    c.putImageData(tex, 0, 0)
    for (let i = 0; i < 36; i++) {
      c.fillStyle = i % 2 ? '#191a1c12' : '#eff3e706'
      c.fillRect(rand() * 1024, rand() * 256, rand() * 256, 1)
    }
  })
  map.repeat.x = 6
  return new T.MeshStandardMaterial({ map, roughness: 0.83 })
}

function lamp(k: DistrictKit, x: number, z: number, dir: number) {
  const y = 5.25
  k.cast = true
  k.rod([x, 0, z], [x, y, z], 0.098, slate)
  k.rod([x, 0, z], [x, 0.67, z], 0.165, charcoal)
  k.rod([x, y, z], [x, y + 0.17, z + dir * 0.92], 0.08, slate)
  k.box(x, y + 0.175, z + dir * 0.91, 0.31, 0.095, 0.64, charcoal, k.metal)
  k.box(x, y + 0.12, z + dir * 0.91, 0.312, 0.066, 0.625, 0xfffbeb, k.lights[0])
  k.pool(x, z + dir * 1.3, 9, 10, 0, 0.146)
  k.shade(x, z, 0.79, 0.78, false, 0.149)
  k.cast = false
}

export function streets(k: DistrictKit) {
  const road = asphalt()
  k.cast = false
  const avenues = [-40, 20, 54]
  for (const z of [-31, 13, 38]) {
    k.place(k.plane, road, 0xffffff, 0, 0.021, z, 144, 6, 1, -halfPI)
    for (const dir of [-1, 1]) {
      const curb = z + dir * 3
      for (const [x, w] of [
        [-57.8, 28.4],
        [-10, 52.8],
        [37, 26.8],
        [64.8, 14.4],
      ]) {
        k.box(x, 0.031, curb - dir * 0.23, w, 0.012, 0.052, 0xb7b8b2)
      }
      for (let x = -70; x < 69; x += 1.6) {
        if (avenues.some((ax) => Math.abs(x - ax) < 3.42)) continue
        const dropped = z === 13 && dir < 0 && x > 0 && x < 9
        if (!dropped) {
          k.box(x, 0.063, curb, 1.596, 0.124, 0.159, edge)
          const villaFront = z === 13 && dir < 0 && Math.abs(x) < 13.7
          k.box(
            x,
            0.058,
            curb + dir * (villaFront ? 0.176 : 0.474),
            1.59,
            0.111,
            villaFront ? 0.196 : 0.79,
            0xc0c1b8,
          )
        } else k.box(x, 0.016, curb, 1.596, 0.026, 0.13, edge)
      }
    }
    for (let x = -70; x < 70; x += 4.2)
      if (avenues.every((ax) => Math.abs(x - ax) > 6)) k.box(x, 0.035, z, 1.96, 0.008, 0.075, chalk)
    for (let i = 0; i < 7; i++) {
      k.box(14, 0.036, z - 2.37 + i * 0.79, 1.58, 0.007, 0.43, chalk)
      k.box(26, 0.036, z - 2.37 + i * 0.79, 1.58, 0.007, 0.43, chalk)
    }
    for (let i = 0; i < 7; i++) k.box(17.59 + i * 0.8, 0.041, z + 5.66, 0.47, 0.008, 1.61, chalk)
    k.box(12.37, 0.036, z + 1.53, 0.22, 0.007, 2.55, chalk)
    k.box(27.5, 0.036, z - 1.53, 0.22, 0.007, 2.55, chalk)
    for (const x of [-52, -35, -16, 13.65, 33, 50]) lamp(k, x, z - 3.57, 1)
    for (const x of [-44.8, -28, -7, 26, 43, 59]) lamp(k, x, z + 3.46, -1)
    for (const x of [-9, 9.75, -19, 30]) {
      k.box(x, 0.036, z - 2.76, 0.46, 0.014, 0.3, slate)
      for (let i = 0; i < 7; i++)
        k.box(x - 0.18 + 0.06 * i, 0.046, z - 2.76, 0.023, 0.009, 0.29, edge, k.metal)
    }
  }
  for (const x of avenues) {
    k.place(k.plane, road, 0xffffff, x, 0.026, 0, 146, 5.64, 1, -halfPI, halfPI)
    for (let z = -67; z < 69; z += 4.15) {
      if ([-31, 13, 38].every((zi) => Math.abs(zi - z) > 6)) k.box(x, 0.037, z, 0.077, 0.009, 1.86, chalk)
    }
    for (const [z, d] of [
      [-51.5, 33.2],
      [-9, 36],
      [25.5, 17],
      [55, 26],
    ]) {
      for (const dir of [-1, 1]) {
        k.box(x + dir * 2.83, 0.061, z, 0.152, 0.118, d, edge)
        k.box(x + dir * 3.23, 0.057, z, 0.706, 0.111, d, 0xc0c1b8)
        k.box(x + dir * 2.57, 0.037, z, 0.059, 0.009, d, 0xb7b8b2)
      }
    }
  }
  k.cast = true
}

function house(k: DistrictKit, x: number, z: number, direction: number, index: number, near: boolean) {
  const gable = index % 3 !== 0,
    top = !gable && index % 2 === 0
  const w = index % 2 ? 7.46 : 8.6
  const skin = [0xc9c6ba, 0xacb0ac, 0xe3dbce, 0x939b95, 0xcac9b8][index % 5]
  const timber = index % 3 === 0 ? 0xab7450 : 0x9b8064
  const dark = 0x252c31
  const circuit = (index % 3) + 1
  const active = k.lights[circuit]
  const facade = (
    a: number,
    y: number,
    b: number,
    l: number,
    h: number,
    d: number,
    tint: number,
    material: T.Material = k.cube,
    r = 0,
  ) => {
    k.box(x + a, y, z + b * direction, l, h, d, tint, material, r * direction)
  }
  function window(a: number, y: number, b: number, width: number, height: number, light: boolean) {
    const outward = Math.sign(b)
    facade(a, y, b, width + 0.14, height + 0.13, 0.116, dark)
    facade(
      a,
      y,
      b + 0.076 * outward,
      width,
      height,
      0.028,
      light ? 0xb7c7c9 : 0x839ca8,
      light ? active : k.glazing,
    )
    const style = near
    if (style) {
      for (const dir of [-1, 1])
        facade(a + dir * width * 0.405, y, b + 0.105 * outward, width * 0.19, height, 0.027, 0xc0ad8e)
      for (let j = 0; j < 4; j++)
        facade(a - width * 0.462 + width * 0.038 * j, y, b + 0.134 * outward, 0.056, height, 0.026, 0x897755)
    }
    if (near) {
      for (let i = 1; i < Math.ceil(width / 1.53); i++)
        facade(
          a + (i / Math.ceil(width / 1.53) - 0.5) * width,
          y,
          b + 0.151 * outward,
          0.083,
          height,
          0.064,
          slate,
        )
      facade(a, y - height / 2 - 0.055, b + 0.1 * outward, width + 0.22, 0.058, 0.24, edge)
    } else {
      for (const sign of [-1, 1])
        facade(a + sign * width * 0.175, y, b + 0.108 * outward, 0.094, height, 0.06, slate)
    }
  }
  function roofPanels(y: number, b: number, r: number) {
    const c = Math.cos(r),
      s = Math.sin(r)
    for (let row = 0; row < 2; row++)
      for (let j = 0; j < 5; j++) {
        const dz = (row - 0.5) * 1.58
        facade((j - 2) * 1.03, y - s * dz, b + c * dz, 0.994, 0.065, 1.55, 0xebeffa, k.pv, r)
      }
  }

  k.cast = near || !k.low
  k.shade(x + 0.96, z, w + 7.8, 10.55, true)
  facade(0, 0.19, 0, w + 0.12, 0.37, 7.28, 0x737b77)
  facade(0, 1.74, 0, w, 3.04, 7.14, skin)
  if (gable) {
    const r = 0.413,
      h = 3.14
    for (const dir of [-1, 1]) {
      facade(0, h + 0.89, dir * 2.007, w + 0.59, 0.21, 4.445, dark, k.metal, r * dir)
      if (near)
        for (let i = -6; i <= 6; i++)
          facade((i * w) / 12, h + 1.01, dir * 2.007, 0.022, 0.034, 4.33, 0x4c5357, k.metal, r * dir)
    }
    // Continuous timber gable infill below the pitched standing-seam roof.
    for (let i = 0; i < 10; i++)
      facade(0, h + 0.038 + i * 0.166, 0, w - 0.017, 0.172, 7.14 - 0.756 * i, timber)
    if (index % 2) roofPanels(4.22, 2.006, r)
    if (near) {
      facade(-1.5, 4.18, -2.015, 1.3, 0.145, 1.77, slate, k.metal, -r)
      facade(-1.5, 4.264, -1.978, 1.154, 0.03, 1.65, 0x7994a8, k.glazing, -r)
    }
    facade(w * 0.34, 4.77, -1.03, 0.47, 1.42, 0.51, 0x53504b)
    facade(w * 0.34, 5.54, -1.03, 0.61, 0.12, 0.65, slate)
  } else {
    facade(0, 3.27, 0, w + 0.88, 0.18, 8.06, dark)
    facade(0, 3.41, 0, w + 0.64, 0.135, 7.89, skin)
    if (top) {
      facade(-0.84, 4.89, -0.62, w - 0.97, 2.93, 6.34, timber)
      facade(-0.84, 6.45, -0.62, w - 0.36, 0.23, 7.01, slate, k.metal)
      window(-1.3, 4.91, 2.56, w * 0.61, 1.94, index % 4 === 0)
    } else if (index % 2) roofPanels(3.96, -0.3, 0.19)
  }
  // Timber bay, living room and side glazing
  facade(w / 2 - 1.05, 1.67, 3.61, 2.1, 3.03, 0.2, timber)
  facade(w / 2 - 0.91, 1.41, 3.74, 1.11, 2.32, 0.08, dark)
  facade(w / 2 - 0.51, 1.44, 3.81, 0.06, 0.64, 0.06, 0x9c9b8c, k.metal)
  facade(w / 2 - 1.08, 2.77, 4.03, 2.49, 0.117, 0.88, slate)
  window(-1.08, 1.68, 3.6, w - 0.3 - 2.94, 2.43, index % 3 !== 0)
  window(-1.17, 1.63, -3.66, w - 2.94, 2.38, index % 3 !== 0)
  if (near) {
    facade(-1.18, 2.972, -4.76, w - 1.42, 0.155, 2.76, dark)
    for (const dir of [-1, 1]) facade(-1.18 + dir * (w - 1.8) * 0.5, 1.45, -5.91, 0.121, 2.94, 0.119, dark)
    facade(-1.18, 0.128, -5.23, w - 1.31, 0.24, 3.54, timber)
    for (let i = 0; i < 6; i++) facade(-1.18, 0.258, -3.92 - 0.55 * i, w - 1.31, 0.034, 0.53, 0xab825b)
    facade(0.94, 0.58, -6.82, 1.18, 0.67, 0.4, slate)
    facade(w / 2 - 1.08, 1.59, -3.636, 1.85, 3.04, 0.159, timber)
    for (let i = 0; i < 7; i++) facade(w / 2 - 1.869 + i * 0.24, 1.6, -3.73, 0.062, 3, 0.066, 0x594337)
    facade(w / 2 + 0.63, 1.51, -3.56, 1.09, 2.78, 0.023, slate)
    facade(w / 2 + 2.212, 1.6, -3.57, 1.57, 1.04, 0.037, 0x8c999d, k.glazing)
    facade(w / 2 + 2.212, 1.6, -3.62, 0.078, 1.12, 0.065, dark)
    k.pool(x - 1, z - 5.22 * direction, 7.84, 5.54, circuit, 0.28)
  }
  for (const dir of [-1, 1]) {
    facade(dir * (w * 0.5 + 0.02), 1.81, -0.49, 0.085, 2.07, 4.12, dark)
    facade(dir * (w * 0.5 + 0.066), 1.82, -0.5, 0.026, 1.9, 3.94, 0x64787f, index % 2 ? active : k.glazing)
    for (let j = -1; j < 2; j++) facade(dir * (w * 0.5 + 0.078), 1.8, -0.52 + j, 0.05, 1.92, 0.055, slate)
  }
  const gx = w * 0.5 + 1.77
  facade(gx, 1.44, -0.13, 3.52, 2.87, 6.68, skin)
  facade(gx, 2.95, -0.13, 3.81, 0.17, 7.08, dark, k.metal)
  if (near) {
    facade(gx + 1.784, 1.85, -0.68, 0.083, 1.07, 2.88, slate)
    for (let i = 0; i < 3; i++)
      facade(gx + 1.84, 1.85, -1.562 + i * 0.886, 0.05, 0.937, 0.825, 0x7b96a5, k.glazing)
  }
  facade(gx, 1.32, 3.25, 3.16, 2.51, 0.1, 0x65594d)
  if (near) {
    for (let i = 0; i < 7; i++) facade(gx, 0.1 + i * 0.36, 3.31, 3.13, 0.027, 0.02, dark)
    for (let i = 0; i < 7; i++) facade(-1, 0.11, 3.87 + i * 0.54, 5.34, 0.19, 0.52, 0xa7a698)
    facade(w / 2 - 1.87, 2.31, 3.75, 0.13, 0.29, 0.12, 0xffdc92, active)
    k.pool(x + 1.1, z + 4.41 * direction, 8.55, 6.32, circuit, 0.224)
  }
  const extension = z === 24 || z === 49 ? 4.7 : z === -45 ? 7.53 : z === -20 ? 4.67 : 6.25
  const slabs = Math.ceil(extension * 1.03)
  for (let i = 0; i < slabs; i++)
    facade(
      gx,
      0.045,
      3.21 + (extension * (i + 0.5)) / slabs,
      3.35,
      0.078,
      extension / slabs - 0.027,
      0x8e928b,
    )
  for (let i = 0; i < slabs; i++)
    facade(
      gx - 2.62,
      0.053,
      3.21 + (extension * (i + 0.5)) / slabs,
      1.31,
      0.094,
      extension / slabs - 0.072,
      0xa9a7a1,
    )
  facade(-w / 2 - 0.89, 0.31, -0.02, 0.62, 0.65, 12.77, 0x455b36)
  facade(w / 2 + 4.29, 0.37, 0.6, 0.681, 0.81, 12.15, 0x496035)
  for (let i = 0; i < 4; i++) facade(-w / 2 + 0.63 + i * 1.5, 0.22, 7.34, 1.49, 0.45, 0.48, 0x4f6338)
}

export function homes(k: DistrictKit) {
  let index = 0
  for (const z of [-45, -20, 0.4, 24, 49]) {
    const dir = z === -45 || z === 0.4 ? 1 : -1
    for (const x of [-27, -5, 32]) {
      if ((x === -5 && z === 0.4) || (x === 32 && z < 0)) continue
      house(k, x, z, dir, ++index, Math.abs(z) < 31)
    }
  }
  // A second row of low-rise apartment terraces beyond the residential streets.
  k.cast = false
  for (const x of [-56, -35, -11, 11, 36, 55]) {
    for (const z of [-64, 64]) {
      const dir = -Math.sign(z)
      const n = 2 + Math.floor(k.random() * 3)
      k.shade(x, z, 24, 15, true)
      k.box(x, n * 1.56, z, 14, n * 3.12, 8.67, 0x969892)
      for (let i = 0; i < n; i++) {
        k.box(x, i * 3.12 + 3.01, z + 0.61 * dir, 14.46, 0.27, 10.39, slate)
        k.box(x, i * 3.12 + 1.6, z + 4.38 * dir, 12.98, 2.17, 0.23, darkGlass)
        for (let j = 0; j < 6; j++)
          k.box(
            x - 5.3 + j * 2.1,
            i * 3.12 + 1.56,
            z + 4.57 * dir,
            1.6,
            1.88,
            0.18,
            0x81939c,
            k.random() > 0.54 ? k.lights[(i % 3) + 1] : k.glazing,
          )
      }
      k.box(x - 2, n * 3.12 + 0.66, z - 1.36, 5, 1.32, 3.67, slate)
    }
  }
  k.cast = true
}

const darkGlass = 0x273337
