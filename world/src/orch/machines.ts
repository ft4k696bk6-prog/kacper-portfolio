import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { accents, titles, roles } from './engine'
export const point = (...p: [number, number, number]) => new T.Vector3(...p)
export const phi = Math.PI * 2
export function mat(color: string, metalness = 0.5, roughness = 0.3) {
  return new T.MeshStandardMaterial({ color, roughness, metalness })
}
export function accent(color: string) {
  return new T.MeshBasicMaterial({ color, toneMapped: false })
}
export function band(parent: T.Object3D, radius: number, thick: number, m: T.Material, z = 0, len = phi) {
  const v = new T.Mesh(new T.TorusGeometry(radius, thick, 6, 64, len), m)
  v.position.z = z
  parent.add(v)
  return v
}
function parts() {
  const groups = new Map<T.Material, T.BufferGeometry[]>()
  function shape(m: T.Material, g: T.BufferGeometry, x: number, y: number, z: number, rz = 0) {
    let a = groups.get(m)
    if (!a) {
      a = []
      groups.set(m, a)
    }
    g.rotateZ(rz)
    g.translate(x, y, z)
    a.push(g)
  }
  function box(
    m: T.Material,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    r = 0.014,
    rz = 0,
  ) {
    shape(m, new RoundedBoxGeometry(w, h, d, 1, r), x, y, z, rz)
  }
  function bake(parent: T.Object3D) {
    for (const [m, gs] of groups) {
      const g = mergeGeometries(gs, false)
      parent.add(new T.Mesh(g, m))
      gs.forEach((k) => k.dispose())
    }
    groups.clear()
  }
  return { box, bake, shape }
}
function display(text: string, color: string) {
  const c = document.createElement('canvas')
  c.width = 384
  c.height = 192
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#061017'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 384, 13)
  ctx.font = '600 80px monospace'
  ctx.textAlign = 'center'
  ctx.translate(192, 132)
  ctx.scale(Math.min(1, 344 / ctx.measureText(text).width), 1)
  ctx.fillText(text, 0, 0)
  const tx = new T.CanvasTexture(c)
  tx.colorSpace = T.SRGBColorSpace
  return new T.MeshBasicMaterial({ map: tx, toneMapped: false })
}
export function machine(i: number) {
  const group = new T.Group(),
    caseL = new T.Group(),
    caseR = new T.Group(),
    unit = new T.Group(),
    marquee = new T.Group()
  group.add(unit, caseL, caseR, marquee)
  const { box, shape, bake } = parts()
  const color = accents[i],
    white = mat('#dce0dd', 0.35, 0.27),
    carbon = mat('#171f26', 0.63, 0.32),
    silver = mat('#a3aeb8', 0.86, 0.22)
  const led = accent(color),
    pillar = mat('#44494b')
  const size = i === 2 ? 0.49 : i === 0 ? 0.37 : 0.43
  const wheel = (
    m: T.Material,
    r: number,
    h: number,
    x: number,
    y: number,
    z: number,
    front = false,
    n = 20,
  ) => {
    const g = new T.CylinderGeometry(r, r, h, n)
    if (front) g.rotateX(Math.PI / 2)
    shape(m, g.toNonIndexed(), x, y, z, Math.PI / n)
  }
  box(carbon, 0.89, 0.76, 0.76, 0, 0, 0, 0.1)
  box(pillar, 0.79, 0.69, 0.08, 0, 0, 0.39, 0.04)
  box(carbon, 0.72, 0.46, 0.085, 0, 0, 0.435, 0.048)
  for (let j = 0; j < 7; j++) box(silver, 0.56, 0.035, 0.038, 0, 0.038 * j - 0.115, -0.39)
  for (let y of [-1, 1]) box(silver, 0.75, 0.07, 0.45, 0, y * 0.365, -0.035)
  bake(unit)
  // Equipment at the crown doubles as the agent's silhouette.
  const head = new T.Group()
  group.add(head)
  if (i === 0) {
    for (const s of [-1, 1]) {
      box(white, 0.47, 0.13, 0.41, s * 0.223, 0.503, -0.04, 0.024, s * 0.39)
      box(led, 0.4, 0.037, 0.03, s * 0.223, 0.494, 0.17, 0.008, s * 0.39)
    }
    box(silver, 0.665, 0.31, 0.05, 0, 0.508, -0.2, 0.015, -0.09)
    box(carbon, 0.52, 0.021, 0.022, 0, 0.58, -0.16, 0.004, -0.09)
  } else if (i === 1) {
    for (let j = 0; j < 3; j++) {
      wheel(white, 0.369, 0.073, 0, 0.398 + j * 0.113, 0)
      wheel(j === 1 ? led : carbon, 0.328, 0.04, 0, 0.454 + j * 0.113, 0)
    }
    wheel(silver, 0.296, 0.02, 0, 0.688, 0)
  } else if (i === 2) {
    // Quality seal with checkmark.
    for (const [m, r, z] of [
      [white, 0.265, 0.074],
      [silver, 0.218, 0.1],
      [carbon, 0.193, 0.124],
    ] as const)
      wheel(m, r, 0.12, 0, 0.491, z, true, 8)
    box(led, 0.118, 0.049, 0.025, -0.072, 0.458, 0.19, 0.012, -0.81)
    box(led, 0.212, 0.049, 0.025, 0.031, 0.489, 0.19, 0.012, 0.84)
  } else if (i === 3) {
    for (const [m, r, z, h] of [
      [white, 0.224, -0.06, 0.5],
      [silver, 0.199, 0.204, 0.082],
      [carbon, 0.18, 0.263, 0.071],
      [led, 0.148, 0.301, 0.014],
      [carbon, 0.112, 0.313, 0.021],
    ] as const)
      wheel(m, r, h, 0, 0.484, z, true)
    wheel(white, 0.033, 0.015, -0.044, 0.523, 0.328, true)
  } else if (i === 4) {
    for (let j = 0; j < 3; j++) {
      const x = (j - 1) * 0.117,
        y = 0.548 - j * 0.042,
        z = (j - 1) * 0.155,
        a = (1 - j) * 0.28
      box(white, 0.47, 0.388, 0.092, x, y, z, 0.025, a)
      box(j === 2 ? led : carbon, 0.374, 0.072, 0.02, x - 0.072 * Math.sin(a), y + 0.08, z + 0.049, 0.008, a)
      box(carbon, 0.26, 0.025, 0.02, x - 0.04, y, z + 0.049, 0.006, a)
    }
  } else if (i === 5) {
    wheel(silver, 0.21, 0.08, 0, 0.417, 0)
    wheel(led, 0.128, 0.071, 0, 0.466, 0)
    for (const s of [-1, 1])
      shape(
        white,
        new T.TorusGeometry(0.302, 0.046, 6, 16, 1.15).toNonIndexed(),
        0,
        0.45,
        0,
        s === 1 ? -0.22 : 2.31,
      )
  } else if (i === 6) {
    for (let j = 0; j < 5; j++) {
      const h = [0.153, 0.214, 0.087, 0.29, 0.357][j],
        x = (j - 2) * 0.154
      box(white, 0.115, h, 0.315, x, 0.38 + h / 2, 0)
      box(led, 0.115, 0.041, 0.315, x, 0.397 + h, 0)
    }
  } else {
    shape(white, new T.CylinderGeometry(0.225, 0.097, 0.424, 20).toNonIndexed(), 0.037, 0.51, 0, -1.23)
    shape(silver, new T.CylinderGeometry(0.104, 0.104, 0.22, 20).toNonIndexed(), -0.252, 0.406, 0, -1.23)
    shape(led, new T.CylinderGeometry(0.232, 0.232, 0.054, 20).toNonIndexed(), 0.25, 0.586, 0, -1.23)
    shape(carbon, new T.CylinderGeometry(0.186, 0.186, 0.018, 20).toNonIndexed(), 0.286, 0.6, 0, -1.23)
  }
  bake(head)
  const screen = new T.Mesh(
    new T.PlaneGeometry(0.664, 0.335),
    display(i === 7 ? 'ADS' : titles[roles[i]].replace(' Media', '').toUpperCase(), color),
  )
  screen.position.z = 0.5
  unit.add(screen)
  for (const side of [-1, 1]) {
    const blade = side < 0 ? caseL : caseR
    box(white, 0.192, i === 2 ? 0.94 : i === 1 ? 0.79 : 0.87, 0.82, side * 0.488, 0, 0, 0.06)
    box(carbon, 0.045, 0.58, 0.52, side * 0.589, 0, 0, 0.02)
    const n = 2 + (i % 4)
    for (let k = 0; k < n; k++)
      box(white, 0.14, 0.53 / n, 0.32, side * 0.58, ((k - (n - 1) * 0.5) * 0.62) / n, 0, 0.015)
    box(carbon, 0.1, 0.607, 0.045, side * 0.493, 0, 0.405)
    box(led, 0.048, 0.431, 0.028, side * 0.493, 0.05, 0.429)
    box(white, 0.058, 0.044, 0.026, side * 0.493, -0.237, 0.429)
    box(carbon, 0.21, 0.08, 0.56, side * 0.39, -0.33, 0)
    if (i === 5) {
      box(silver, 0.049, 0.525, 0.057, 0.539 * side, 0.49, 0, 0.016, -0.24 * side)
      wheel(led, 0.059, 0.095, 0.6 * side, 0.728, 0)
    }
    bake(blade)
  }
  const wings = band(marquee, 0.72, 0.025, silver, -0.16, phi * 0.78)
  wings.scale.y = i % 2 ? 0.98 : 1.13
  const ring = band(marquee, 0.765, 0.016, led, -0.12, phi * size)
  if (i % 3 === 0) {
    const lens = band(marquee, 0.712, 0.024, led, -0.24, phi * 0.13)
    lens.rotation.z = 3.14
  }
  return {
    group,
    update(t: number, amount: number, active: boolean, ok: boolean, exploded: number) {
      group.visible = amount > 0.003
      const delta = (1 - amount) * 1.24 + exploded * 0.46
      head.position.y = delta * 0.72 + (active ? 0.05 * (1 + Math.sin(4 * t + i)) : 0)
      head.rotation.y = (i === 3 || i === 7 ? 0.31 : 0.04) * Math.sin(t * 1.35 + i)
      if (i === 2) head.rotation.y += exploded * phi
      if (i === 6) head.scale.y = 1 + 0.09 * Math.sin(t * 5) * +active
      caseL.position.x = -delta
      caseR.position.x = delta
      group.scale.setScalar(amount * (active ? 1.13 : 0.94))
      led.color.set(ok ? color : '#f6804c').multiplyScalar(active ? 1.5 : 0.85)
      marquee.rotation.z = t * (0.26 + Math.sin(i) * 0.07) * (i % 2 ? 1 : -1)
      marquee.position.z = -delta
      ring.rotation.z = t * (active ? 0.51 : 0.15)
      group.rotation.y = 0.1 * Math.sin(t * 0.63 + i) - group.position.x * 0.044
      group.rotation.x = 0.1 * Math.sin(i + t * 0.48)
    },
  }
}
export function gateModel() {
  const group = new T.Group()
  const { box, shape, bake } = parts()
  const alloy = mat('#e6e8ed', 0.31, 0.26),
    black = mat('#15191e'),
    lit = accent('#ffbc6c'),
    steel = mat('#88939f', 0.78, 0.23)
  const latchY = -0.34
  const disk = (m: T.Material, r: number, z: number, n = 8, x = 0, y = 0) => {
    const g = new T.CylinderGeometry(r, r, 0.046, n).rotateX(Math.PI / 2).toNonIndexed()
    shape(m, g, x, y, z, Math.PI / n)
  }
  for (const d of [-1, 1]) {
    const arm = (m: T.Material, points: number[][], depth: number, z: number) => {
      const path = new T.Shape(points.map(([x, y]) => new T.Vector2(d * x, y)))
      shape(
        m,
        new T.ExtrudeGeometry(path, { depth, bevelThickness: 0.016, bevelSize: 0.014, bevelSegments: 1 }),
        0,
        0,
        z - depth / 2,
      )
    }
    box(black, 0.24, 1.88, 0.28, d * 0.75, -0.04, 0, 0.048)
    box(steel, 0.26, 0.88, 0.36, d * 0.75, 0, 0, 0.047)
    for (const s of [-1, 1]) {
      arm(
        alloy,
        [
          [0.54, 0.9],
          [0.7, 1.01],
          [0.89, 0.96],
          [0.89, 0.5],
          [0.81, 0.32],
          [0.69, 0.32],
          [0.69, 0.66],
          [0.54, 0.77],
        ].map(([x, y]) => [x, y * s]),
        0.4,
        0,
      )
      box(lit, 0.038, 0.49, 0.09, d * 0.635, s * 0.41, 0.05)
      for (let j = 0; j < 3; j++)
        box(black, 0.114, 0.023, 0.019, d * 0.79, s * (0.57 + j * 0.053), 0.21, 0.004)
      disk(steel, 0.046, 0.2, 12, d * 0.764, s * 0.86)
      disk(black, 0.024, 0.208, 6, d * 0.764, s * 0.86)
    }
    box(black, 0.294, 0.55, 0.44, 0.75 * d, 0, 0.016, 0.06)
    box(alloy, 0.272, 0.449, 0.45, 0.75 * d, 0, 0.038, 0.055)
    disk(steel, 0.106, 0.27, 12, 0.75 * d)
    disk(black, 0.089, 0.29, 12, 0.75 * d)
    disk(lit, 0.048, 0.3, 12, 0.75 * d)
    box(black, 0.46, 0.14, 0.53, d * 0.76, -1.055, 0, 0.037)
    box(steel, 0.42, 0.055, 0.49, d * 0.76, -0.965, 0)
    box(lit, 0.28, 0.021, 0.029, d * 0.76, -1.04, 0.267, 0.005)
    for (let j = 0; j < 2; j++)
      box(lit, 0.022, 0.129, 0.033, d * (0.477 - 0.075 * j), latchY, 0.022, 0.005, 0.35 * d)
  }
  // Floating safety latch, turned from stacked octagonal plates.
  disk(steel, 0.267, 0.092, 8, 0, latchY)
  disk(lit, 0.25, 0.109, 8, 0, latchY)
  disk(black, 0.227, 0.122, 8, 0, latchY)
  shape(lit, new T.TorusGeometry(0.074, 0.022, 6, 16, Math.PI).toNonIndexed(), 0, latchY + 0.054, 0.157)
  for (const d of [-1, 1]) box(lit, 0.043, 0.06, 0.04, d * 0.074, latchY + 0.029, 0.16)
  box(lit, 0.214, 0.16, 0.05, 0, latchY - 0.045, 0.16, 0.021)
  disk(black, 0.029, 0.167, 12, 0, latchY - 0.03)
  box(black, 0.03, 0.056, 0.02, 0, latchY - 0.065, 0.182, 0.005)
  bake(group)
  const shield = new T.Mesh(
    new T.PlaneGeometry(1.38, 1.75),
    new T.ShaderMaterial({
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      vertexShader:
        'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `
   varying vec2 v;
   void main(){
    vec2 p=abs(v-.5)*2.;
    float rail=pow(p.x,6.);
    float height=abs(2.*v.y-1.-(${latchY})/.875);
    float belt=1.-smoothstep(.19,.2,height);
    float edge=1.-smoothstep(.0,.018,abs(height-.205));
    float bars=step(.86,fract(v.y*22.));
    vec3 color=mix(vec3(.09,.12,.16),vec3(1.,.51,.19),.25+rail*.6+bars*.24+belt*.25);
    gl_FragColor=vec4(mix(color,vec3(1.,.76,.39),edge),.09+.5*rail+.12*bars+.31*belt+.68*edge);
   }`,
    }),
  )
  group.add(shield)
  return group
}
export function proxy(i: number) {
  const group = new T.Group(),
    { box, bake } = parts()
  const silver = mat('#b4c1ce'),
    carbon = mat('#181d25'),
    a = accent(['#c6ed3e', '#ff7155', '#87ef98', '#84cfff'][i])
  box(carbon, 1.75, 0.15, 1.2, 0, -0.51, 0)
  box(a, 1.66, 0.018, 1.1, 0, -0.42, 0)
  if (!i) {
    for (let j = 0; j < 3; j++) {
      box(silver, 0.9, 0.57, 0.07, j * 0.14 - 0.18, j * 0.12 - 0.06, j * 0.17, 0.05, -0.21)
      box(carbon, 0.81, 0.11, 0.08, j * 0.14 - 0.18, j * 0.12 - 0.01, j * 0.17, 0.01, -0.21)
    }
  }
  if (i === 1) {
    for (const x of [-0.47, 0.47]) {
      const wheel = band(group, 0.42, 0.085, carbon)
      wheel.position.x = x
      for (let j = 0; j < 8; j++) box(silver, 0.7, 0.019, 0.03, x, 0, 0, 0.004, (j * phi) / 16)
    }
  }
  if (i === 2) {
    box(silver, 1.22, 0.55, 0.72, 0, -0.12, 0)
    box(carbon, 1.09, 0.39, 0.19, 0, -0.1, 0.355)
    box(silver, 1.45, 0.09, 0.96, 0, 0.21, 0)
    for (let n = 0; n < 4; n++) box(carbon, 0.28, 0.05, 0.79, (n - 1.5) * 0.31, 0.28, 0)
  }
  if (i === 3) {
    for (let n = 0; n < 3; n++) {
      box(silver, 0.98, 0.18, 0.59, 0, -0.27 + n * 0.24, 0)
      box(a, 0.46, 0.055, 0.03, -0.12, -0.27 + n * 0.24, 0.31)
    }
  }
  bake(group)
  return group
}
