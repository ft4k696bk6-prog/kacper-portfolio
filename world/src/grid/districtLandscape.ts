import * as T from 'three'
import { canvasMap, DistrictKit, randomGenerator, type XYZ } from './districtKit'

const { sin, cos, PI } = Math
const rot = 2 * PI
/** Repeating microtexture in world units. Larger variations come from terrain vertices. */
function grassMap(low: boolean) {
  const n = low ? 256 : 512,
    random = randomGenerator(880)
  const map = canvasMap(n, n, (c) => {
    const tex = c.createImageData(n, n),
      d = tex.data
    for (let y = 0; y < n; y++) {
      const blade = (Math.floor((y * 6) / n) % 2) * 8
      for (let x = 0; x < n; x++) {
        const i = (y * n + x) * 4,
          v = random() * 43 - 23 + blade
        d[i] = 105 + v
        d[i + 1] = 130 + v
        d[i + 2] = 72 + v * 0.78
        d[i + 3] = 255
      }
    }
    c.putImageData(tex, 0, 0)
    for (let i = 0; i < n * 11; i++) {
      const x = random() * n,
        y = random() * n
      c.fillStyle = i % 2 ? '#31462839' : '#e0db8627'
      c.fillRect(x, y, 3.8, 1.2)
    }
  })
  map.repeat.set(28, 28)
  return map
}
function elevation(x: number, z: number) {
  const distant = T.MathUtils.smoothstep(Math.hypot(x, z), 74, 134)
  return (
    distant *
    (12 +
      6.6 * sin(0.09 * x + sin(z * 0.075)) +
      4.3 * cos(0.14 * z + 0.058 * x) +
      2 * sin(x * 0.32) * cos(z * 0.27))
  )
}
function terrain(k: DistrictKit) {
  const n = k.low ? 68 : 98,
    geo = new T.PlaneGeometry(284, 284, n, n).rotateX(-PI * 0.5)
  const p = geo.getAttribute('position')
  const colors: number[] = []
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      h = elevation(x, z)
    p.setY(i, h)
    const v =
      0.82 + 0.073 * sin(x * 0.22) * cos(z * 0.28) + 0.081 * sin(x * 0.5 + 0.17 * z) + k.random() * 0.13
    colors.push(v, v, v * (1 + h * 0.024))
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  k.cast = false
  k.add(geo, new T.MeshStandardMaterial({ map: grassMap(k.low), vertexColors: true, roughness: 1 }))
  k.cast = true
}

/** Leaflets are painted once. Geometry consists of branching wood and sprays aligned to each branch. */
function leafCluster() {
  const random = randomGenerator(7642)
  return canvasMap(256, 256, (c) => {
    for (let b = 0; b < 42; b++) {
      const angle = b * 2.39996,
        rad = Math.sqrt(random()) * 92
      const x = 126 + cos(angle) * rad,
        y = 128 + sin(angle) * rad
      const shade = 0.68 + random() * 0.29
      c.strokeStyle = '#a7a998'
      c.lineWidth = 1.5
      c.beginPath()
      c.moveTo(132, 148)
      c.quadraticCurveTo(x, y + 20, x, y)
      c.stroke()
      for (let i = 0; i < 36; i++) {
        const a = random() * rot,
          r = Math.sqrt(random()) * 29
        const hue = Math.round(255 * Math.min(1, shade * (0.77 + 0.34 * random())))
        c.fillStyle = 'rgb(' + hue + ',' + hue + ',' + Math.round(0.96 * hue) + ')'
        c.beginPath()
        c.ellipse(
          x + r * cos(a),
          y + r * sin(a),
          2.6 + random() * 2,
          3.2 + random() * 4,
          a + random() * 0.55,
          0,
          rot,
        )
        c.fill()
      }
    }
  })
}
function foliage(k: DistrictKit) {
  // Let both sides of each perforated spray receive skylight, as a translucent leaf would.
  const mat = new T.MeshStandardMaterial({
    alphaTest: 0.39,
    side: T.DoubleSide,
    map: leafCluster(),
    roughness: 0.95,
    metalness: 0,
  })
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.windTime = k.time
    shader.vertexShader =
      'uniform float windTime;\n' +
      shader.vertexShader
        .replace(
          '#include <defaultnormal_vertex>',
          `#include <defaultnormal_vertex>
      vec3 n=normalize(instanceMatrix[2].xyz);
      transformedNormal=normalMatrix*normalize(vec3(n.x,.83+.14*n.y,n.z));`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
      vec3 center=instanceMatrix[3].xyz;
      float breeze=sin(windTime*1.6+dot(center.xz,vec2(.65,.39)))+sin(.51*center.y+windTime*.93);
      transformed.x+=.014*breeze*(.75+position.y);
      transformed.y+=.005*breeze;`,
        )
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''),
    )
  }
  return mat
}

const cultivars = [0x8eaa57, 0x719244, 0x486f47, 0x86a147, 0x537448, 0x799147, 0xacc867, 0x9aaa6d, 0x9d7038]
export function landscape(k: DistrictKit) {
  terrain(k)
  const leaf = foliage(k),
    random = k.random
  function convexSpray(segments: number) {
    const sprayMesh = new T.PlaneGeometry(1, 1, segments, segments)
    const vertices = sprayMesh.getAttribute('position')
    for (let i = 0; i < vertices.count; i++) {
      const u = vertices.getX(i),
        v = vertices.getY(i)
      // Convex, irregular sprays still have volume viewed edge on, even in a distant crown.
      vertices.setZ(i, 0.37 - 1.11 * (u * u + v * v) + 0.065 * sin(i * 26.7))
    }
    sprayMesh.computeVertexNormals()
    return sprayMesh
  }
  const compact = convexSpray(2)
  let sprayMesh = k.low ? compact : convexSpray(3)
  const tinted = (base: number, v: number) => new T.Color(base).multiplyScalar(v)
  const spray = (
    x: number,
    y: number,
    z: number,
    size: number,
    color: T.Color,
    angle: number,
    tilt: number,
  ) => {
    k.place(
      sprayMesh,
      leaf,
      color,
      x,
      y,
      z,
      size,
      size * (0.72 + random() * 0.42),
      size * 0.73,
      tilt,
      angle,
      random() * 2,
    )
  }
  function distant(x: number, y: number, z: number, h: number, tone: number) {
    const w = h * (0.48 + random() * 0.16)
    k.rod([x, y - 0.55, z], [x, y + h * 0.63, z], h * 0.049, 0x493a2a, true)
    for (let i = 0; i < 4; i++) {
      const a = i * 2.399
      spray(
        x + cos(a) * w * 0.15,
        y + h * (0.47 + 0.086 * i),
        z + sin(a) * w * 0.15,
        w,
        tinted(tone, 0.71 + i * 0.13),
        a,
        i % 2 ? -0.88 : 0.46,
      )
    }
  }
  function tree(x: number, z: number, h: number, cultivar: number, hero = false) {
    const bark = cultivar === 7 ? 0xb5ab96 : 0x665342,
      tone = cultivars[cultivar]
    const y = elevation(x, z),
      needle = cultivar === 7 || cultivar === 2
    const radius = h * (needle ? 0.245 : 0.335)
    const trunk: XYZ = [x, y - 0.04, z],
      fork: XYZ = [x + h * 0.017, y + h * 0.32, z - h * 0.015]
    const tip: XYZ = [x + h * 0.04, y + h * 0.83, z - h * 0.035]
    k.cast = hero || !k.low
    k.rod(trunk, fork, h * 0.058, bark, true)
    k.rod(fork, tip, h * 0.042, bark, true)
    k.shade(x, z, h * 0.75, h * 0.71, false, y + 0.006)
    k.shade(x, z, h * 0.19, h * 0.185, false, y + 0.012)
    const arms = hero ? (k.low ? 9 : 13) : k.low ? 5 : 7
    const n = hero ? (k.low ? 3 : 4) : 2
    const r0 = random() * rot
    for (let i = 0; i < arms; i++) {
      const a = r0 + i * 2.39996,
        t = i / arms
      const r = radius * (0.46 + 0.33 * Math.sin((t + 0.1) * PI)) * (0.8 + random() * 0.32)
      const by = y + h * (0.39 + t * 0.48),
        hx = x + cos(a) * r,
        hz = z + sin(a) * r
      const end: XYZ = [hx, by, hz]
      if (hero || i % 2 === 0) {
        const knot: XYZ = [x + cos(a) * r * 0.58, y + h * (0.315 + t * 0.43), z + sin(a) * r * 0.51]
        k.rod([x + 0.068, y + h * (0.24 + t * 0.42), z], knot, h * 0.024, bark, true)
        k.rod(knot, end, h * 0.014, bark, true)
      }
      const breadth = hero ? radius * 0.77 : radius * 1.16
      const v = 0.64 + 0.51 * t
      for (let j = 0; j < n; j++) {
        const b = a + j * 2.39996
        const p = radius * (0.084 + random() * 0.18)
        const px = hx + cos(b) * p,
          py = by + random() * radius * 0.29,
          pz = hz + sin(b) * p
        const leafColor = tinted(tone, v * (0.69 + 0.38 * random()))
        spray(px, py, pz, breadth, leafColor, b, j % 2 ? -1.03 : 0.31)
        if (hero) {
          k.layer = 'close'
          spray(px, py, pz, breadth * 0.94, leafColor, b + PI * 0.5, 0.92)
          k.rod(end, [px, py, pz], h * 0.006, bark, true)
          k.layer = 'main'
        }
      }
    }
    // A dense shaded core lets the edge sprays catch sunlight against an inner silhouette.
    for (let i = 0; i < 5; i++) {
      spray(
        x,
        y + h * (0.45 + i * 0.085),
        z,
        radius * 1.47,
        tinted(tone, 0.42 + i * 0.116),
        r0 + i * 2.399,
        -0.59,
      )
    }
  }
  function shrub(x: number, z: number, w: number, h: number, tone: number, count = 4) {
    k.shade(x, z, w * 1.6, w * 1.25, false, 0.007)
    for (let i = 0; i < count; i++) {
      const a = i * 2.39996
      k.place(
        sprayMesh,
        leaf,
        tinted(tone, 0.63 + random() * 0.66),
        x + cos(a) * 0.19 * w,
        h * (0.42 + 0.2 * random()),
        z + sin(a) * 0.19 * w,
        w,
        h,
        1,
        -0.38,
        a,
        0.13 * i,
      )
    }
  }
  const mainTrees = [
    [-11, -1.7, 7.3, 1],
    [-11.6, -7.2, 6.45, 7],
    [10.4, -7.3, 7.6, 3],
    [11.7, -4, 5.25, 2],
    [-14.45, 6, 6.4, 6],
    [-15, -7, 7.25, 0],
    [14.5, -11, 6.8, 4],
    [-6, -12.4, 5.7, 3],
    [6, -13, 6.6, 1],
    [9, -19.5, 6.15, 5],
    [-10, 17.4, 5.1, 2],
    [-15, 18, 6.8, 3],
  ]
  for (const [x, z, h, c] of mainTrees) tree(x, z, h, c, true)
  k.cast = false
  for (let i = 0; i < 14; i++) {
    shrub(
      -11.3 + random() * 1.85,
      -8 + random() * 14,
      1.02 + random(),
      0.46 + random() * 0.6,
      cultivars[i % 5],
    )
    shrub(
      10 + 2 * random(),
      -8.5 + random() * 6.5,
      0.84 + random(),
      0.52 + random() * 0.6,
      cultivars[(i + 2) % 6],
    )
  }
  for (const z of [-8.7, -7.7, -6.7, -5.7, -4.7, -3.7, -2.7, -1.7, 4.4, 5.3, 6.2]) {
    shrub(14.55, z, 1.22, 0.7, 0x6a8b51)
  }
  k.cast = true
  sprayMesh = compact
  // Parcel trees, kept clear of driveway sight lines and the distribution wires.
  for (const x of [-47, -35, -15, 11.8, 47.9]) {
    for (const z of [-53, -45, -37, -25, -14, -8, 6, 20, 29, 43, 52]) {
      if (Math.abs(x) < 20 && z > -24 && z < 20) continue
      tree(
        x === 47.9 && z === -25
          ? 50.55 + random() * 0.23
          : x + (x === 47.9 && z < -10 ? 1.27 : 0) + random() * 1.55,
        z + random() * 1.7,
        4.5 + random() * 3.5,
        Math.floor(random() * 8),
      )
    }
  }
  for (const z of [-37, -11.5, 18.3, 32]) {
    for (const x of [-49, -30, -24, -8, 2, 28, 44]) {
      if ((z === 18.3 || z === -11.5) && Math.abs(x) < 13) continue
      if (x > 20 && z < 0) continue
      tree(x + random() * 2, z + random() * 1.42, 3.7 + random() * 2.2, Math.floor(random() * 7))
    }
  }
  k.cast = false
  k.layer = 'wide'
  for (let i = 0; i < (k.low ? 225 : 435); i++) {
    const a = 6.28 * random(),
      r = 68 + random() * 52
    const x = sin(a) * r,
      z = cos(a) * r
    if (
      Math.abs(z - 13) < 5 ||
      Math.abs(x - 20) < 5 ||
      Math.abs(z + 31) < 4 ||
      Math.abs(z - 38) < 4 ||
      Math.abs(x + 40) < 4 ||
      Math.abs(x - 54) < 4
    )
      continue
    distant(x, elevation(x, z) - 0.8, z, 8 + random() * 8, cultivars[i % 8])
  }
  k.layer = 'main'
  for (let i = 0; i < (k.low ? 74 : 125); i++) {
    const a = 6.28 * random(),
      r = 59 + random() * 14
    const x = sin(a) * r,
      z = cos(a) * r
    if (
      Math.abs(z - 13) < 4 ||
      Math.abs(x - 20) < 4 ||
      Math.abs(z + 31) < 4 ||
      Math.abs(z - 38) < 4 ||
      Math.abs(x + 40) < 4 ||
      Math.abs(x - 54) < 4
    )
      continue
    distant(x, -0.35, z, 7 + random() * 7, cultivars[i % 8])
  }
  k.cast = false
  for (const z of [-20, 0.4, 24]) {
    for (const x of [-27, -5, 32]) {
      if ((x === -5 && z === 0.4) || (x === 32 && z < 0)) continue
      const dir = z === 0.4 ? 1 : -1
      for (let j = 0; j < 11; j++) {
        shrub(x - 4.9, z - 6.19 + j * 1.21, 1.8, 0.91 + 0.35 * random(), 0x547b46, 2)
        shrub(x + 8.38, z - 5.83 + j * 1.21, 1.77, 0.97 + 0.26 * random(), 0x668442, 2)
      }
      for (let i = 0; i < 7; i++) shrub(x - 3.54 + i * 0.8, z + 7.13 * dir, 0.97, 0.74, 0x638445, 2)
      for (let i = 0; i < 6; i++) shrub(x + 1.12 + i, z - 4.32 * dir, 0.9, 0.81, 0x98a262, 3)
    }
  }
  k.cast = true
}
