import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {
  artwork,
  backPrint,
  galleryPrint,
  printStamp,
  surface,
  type Photos,
  type Preview,
} from './productArt.ts'

const quarter = Math.PI / 2
const bevelSteps = 7,
  corners = 21
const count = corners * 4
function perimeter(i: number, w: number, h: number, r: number) {
  const q = Math.floor(i / corners)
  const theta = (q + (i % corners) / (corners - 1)) * quarter
  const x = (w / 2 - r) * (q === 0 || q === 3 ? 1 : -1)
  const y = (h / 2 - r) * (q === 0 || q === 1 ? 1 : -1)
  return [x, y, Math.cos(theta), Math.sin(theta)]
}
// Sweeping the edge profile keeps the corners perfectly round through all the bevels.
// A rounded box with the same radius would collapse on the thin dimension.
function rounded(w: number, h: number, r: number, depth = 0, bevel = 0) {
  const positions: number[] = [],
    normals: number[] = [],
    indices: number[] = [],
    uv: number[] = []
  function ring(phi: number, front: boolean) {
    const radius = r - bevel * (1 - Math.cos(phi))
    const z = (depth / 2 - bevel) * (front ? 1 : -1) + Math.sin(phi) * bevel
    for (let i = 0; i < count; i++) {
      const [x, y, u, v] = perimeter(i, w, h, r)
      positions.push(x + radius * u, y + radius * v, z)
      normals.push(u * Math.cos(phi), v * Math.cos(phi), Math.sin(phi))
      uv.push(0.5 + (x + radius * u) / w, 0.5 + (y + radius * v) / h)
    }
  }
  if (depth > 0) {
    for (let i = -bevelSteps; i <= 0; i++) ring((i * quarter) / bevelSteps, false)
    for (let i = 0; i <= bevelSteps; i++) ring((i * quarter) / bevelSteps, true)
    for (let j = 0; j < 2 * bevelSteps + 1; j++) {
      for (let i = 0; i < count; i++) {
        const a = j * count + i,
          b = j * count + ((i + 1) % count)
        indices.push(a, b, b + count, a, b + count, a + count)
      }
    }
    for (let i = 1; i < count - 1; i++) indices.push(0, i + 1, i)
  } else ring(quarter, true)
  const last = positions.length / 3 - count
  for (let i = 1; i < count - 1; i++) indices.push(last, last + i, last + i + 1)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  return geo
}

// Analytical studio softboxes: no HDR download, framebuffer pass or PMREM setup per visit.
// F0 is the linear reflectance of each metal or a dielectric cover glass.
function polish(f0: number, matte: number, glass = false) {
  return new T.ShaderMaterial({
    uniforms: {
      f0: { value: new T.Color(f0) },
      rough: { value: matte },
      cover: { value: glass },
    },
    transparent: glass,
    depthWrite: !glass,
    vertexShader: `
      varying vec3 eye;
      varying vec3 n;
      varying vec3 local;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position,1.);
        eye = -mv.xyz;
        n = normalMatrix * normal;
        local = position;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 eye;
      varying vec3 n;
      varying vec3 local;
      uniform vec3 f0;
      uniform float rough;
      uniform bool cover;
      float strip(float v, float center, float width, float feather){
        float footprint = min(.38, fwidth(v)*.52);
        float coverage = 1. - smoothstep(width - footprint, width + feather + footprint, abs(v-center));
        return coverage * (1.-.84*footprint);
      }
      void main() {
        vec3 N = normalize(n);
        vec3 V = normalize(eye);
        vec3 R = reflect(-V,N);
        vec3 F = f0 + (1.-f0)*pow(clamp(1.-dot(N,V),0.,1.),5.);
        float slope = R.x + .46*R.y;
        vec3 sky = vec3(.24,.26,.29) * (.44 + .34*R.y);
        float fill = strip(slope,.72,.24,rough+.07) * .82;
        float key = strip(slope,-.42,.09,rough) * (1.25+.5*R.y);
        float rail = strip(R.y + .16*R.x,.4,.03,.025+rough)*1.5;
        float rim = strip(R.z - .1*R.y,0.,.062,.065) * .9;
        vec3 room = sky + vec3(.8,.9,1.)*fill + vec3(1.,.94,.84)*key + vec3(rail+rim);
        if(cover) {
          float wash = smoothstep(.3,.34,slope)*(.18+.21*R.y);
          gl_FragColor = vec4(vec3(.84,.9,1.), clamp(F.r*(.75*(fill+key)+.28*rail)+.14*wash,0.,.5));
        } else {
          float grain = fract(sin(dot(floor(local.xy*vec2(1100.,4600.)),vec2(12.,17.))) * 987.1);
          gl_FragColor = vec4(F * room * (1.+.14*rough*(grain-.5)),1.);
        }
        #include <colorspace_fragment>
      }`,
  })
}
function mesh(g: T.Group, geo: T.BufferGeometry, mat: T.Material, x = 0, y = 0, z = 0) {
  const obj = new T.Mesh(geo, mat)
  obj.position.set(x, y, z)
  g.add(obj)
  return obj
}
function printed(ctx: CanvasRenderingContext2D, transparent = false) {
  const map = new T.CanvasTexture(ctx.canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return new T.MeshBasicMaterial({ map, transparent, depthWrite: !transparent, toneMapped: false })
}
// The housing moves as one part. Batch lens rings, buttons and speaker holes by
// their optical finish so a second phone does not add dozens of draw calls.
function batchHousing(owner: T.Group) {
  owner.updateMatrixWorld(true)
  const batches = new Map<T.Material, T.Mesh[]>()
  owner.traverse((part) => {
    if (!(part instanceof T.Mesh) || part.material.transparent) return
    const list = batches.get(part.material) ?? []
    list.push(part)
    batches.set(part.material, list)
  })
  for (const [material, parts] of batches) {
    if (parts.length === 1) continue
    const originals = parts.map((part) => {
      const geo: T.BufferGeometry = part.geometry
      geo.applyMatrix4(part.matrixWorld)
      if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i))
      part.removeFromParent()
      return geo
    })
    mesh(owner, mergeGeometries(originals), material)
    originals.forEach((g) => g.dispose())
  }
}
export function handset(owner: T.Group, screen: T.Material, platform: Preview['platform']) {
  const apple = platform === 'apple'
  const titanium = polish(0xcac9c4, 0.26),
    polished = polish(0xe4e4e6, 0.035)
  const graphite = polish(0x46484a, 0.38),
    bezel = polish(0x222326, 0.04)
  const glass = polish(0x383838, 0.08, true)
  const lens = polish(0x1b2b48, 0.17),
    black = new T.MeshBasicMaterial({ color: 0x080809 })
  const rad = apple ? 0.48 : 0.38
  mesh(owner, rounded(2.64, 5.42, rad, 0.317, 0.062), titanium)
  mesh(owner, rounded(2.582, 5.362, rad - 0.029, 0.054, 0.024), polished, 0, 0, 0.143)
  mesh(owner, rounded(2.552, 5.332, rad - 0.044, 0.044, 0.021), bezel, 0, 0, 0.16)
  mesh(owner, rounded(2.445, 5.2, rad - 0.097), screen, 0, 0, 0.184)
  mesh(owner, rounded(2.52, 5.3, rad - 0.06), glass, 0, 0, 0.186).renderOrder = 8
  mesh(owner, rounded(0.53, 0.028, 0.013), black, 0, 2.645, 0.187)
  for (const sign of [-1, 1]) {
    for (const y of [-2.025, 2.025]) {
      mesh(owner, new RoundedBoxGeometry(0.079, 0.032, 0.303, 3, 0.035), graphite, sign * 1.283, y)
    }
  }
  for (const [sign, y, h] of [
    [-1, 1.58, 0.24],
    [-1, 0.967, 0.48],
    [-1, 0.335, 0.48],
    [1, 0.573, 0.865],
  ]) {
    mesh(owner, new RoundedBoxGeometry(0.076, h + 0.028, 0.145, 3, 0.04), bezel, sign * 1.306, y)
    mesh(owner, new RoundedBoxGeometry(0.08, h, 0.123, 3, 0.04), polished, sign * 1.317, y)
  }
  const port = mesh(owner, rounded(0.32, 0.114, 0.057), black, 0, -2.712)
  port.rotation.x = quarter
  for (const sign of [-1, 1])
    for (let i = 0; i < 5; i++) {
      mesh(owner, new T.CircleGeometry(0.032, 12), black, sign * (0.395 + 0.102 * i), -2.712).rotation.x =
        quarter
    }
  // Rear camera block, titanium bezels and recessed sapphire lenses.
  const rear = new T.Group()
  owner.add(rear)
  rear.rotation.y = Math.PI
  mesh(rear, rounded(2.55, 5.34, rad - 0.045, 0.048, 0.022), graphite, 0, 0, 0.15)
  mesh(
    rear,
    apple ? rounded(1.29, 1.33, 0.29, 0.14, 0.06) : rounded(2.31, 0.75, 0.35, 0.14, 0.06),
    apple ? graphite : titanium,
    apple ? -0.47 : 0,
    1.84,
    0.213,
  )
  const cameras = apple
    ? [
        [-0.755, 2.136],
        [-0.755, 1.544],
        [-0.23, 1.84],
      ]
    : [
        [-0.76, 1.84],
        [-0.17, 1.84],
        [0.42, 1.84],
      ]
  for (const [x, y] of cameras) {
    for (const [r, z, m] of [
      [0.28, 0.303, polished],
      [0.247, 0.317, black],
      [0.155, 0.324, lens],
    ] as const) {
      mesh(rear, new T.CylinderGeometry(r, r, 0.088, 28), m, x, y, z).rotation.x = quarter
    }
    mesh(rear, new T.CircleGeometry(0.057, 20), black, x, y, 0.37)
  }
  mesh(
    rear,
    new T.CircleGeometry(0.089, 20),
    new T.MeshBasicMaterial({ color: 0xe7d9bb }),
    apple ? -0.23 : 0.87,
    apple ? 2.285 : 1.84,
    0.286,
  )
  batchHousing(owner)
}

// A small contact penumbra under the floating hardware. Analytical falloff
// avoids allocating a shadow map or another mobile render pass.
function penumbra(root: T.Scene, x: number, y: number, width: number) {
  const shape = new T.Mesh(
    new T.PlaneGeometry(width, 0.48),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec2 v;
      void main() {
        v = (uv - .5) * 2.;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec2 v;
      void main() {
        float d = dot(v,v);
        gl_FragColor = vec4(0.,0.,0.,(.42*exp(-4.*d)+.14*exp(-11.*d))*(1.-smoothstep(.64,1.,d)));
      }`,
    }),
  )
  shape.position.set(x, y, -0.77)
  shape.renderOrder = -1
  root.add(shape)
}
export function models(scene: T.Scene, initial: Preview) {
  const phone = new T.Group(),
    card = new T.Group(),
    stamp = new T.Group()
  const studio = initial.mode === 'studio',
    gallery = initial.mode === 'gallery'
  const onlyPhone = initial.mode === 'phone'
  if (studio) {
    penumbra(scene, -1.65, -2.985, 3.63)
    penumbra(scene, 1.26, -2.88, 4.07)
  } else if (gallery) penumbra(scene, 0, -2.26, 6.43)
  else if (onlyPhone) penumbra(scene, 0, -2.932, 3.78)
  const art = gallery ? null : artwork()
  const update: T.MeshBasicMaterial[] = []
  function texture(c: CanvasRenderingContext2D, alpha = false) {
    const m = printed(c, alpha)
    update.push(m)
    return m
  }
  if (studio || onlyPhone) {
    handset(phone, texture(art!.screen), initial.platform)
    scene.add(phone)
  }
  const back = onlyPhone ? null : surface(gallery ? 930 : 760, gallery ? 577 : 990)
  const plaque = gallery ? surface(902, 558) : null
  const seal = surface(240, 240)
  const parts: T.Mesh[] = [],
    plates: T.Mesh[] = []
  if (!onlyPhone) {
    const w = gallery ? 5.98 : 3.3,
      h = gallery ? 3.7 : 4.3,
      r = gallery ? 0.32 : 0.21
    const metal = polish(0xe1e0df, 0.084)
    mesh(card, rounded(w, h, r, 0.064, 0.023), metal)
    mesh(card, rounded(w - 0.03, h - 0.03, r - 0.015), texture(back!), 0, 0, -0.034).rotation.y = Math.PI
    const front = rounded(w - 0.035, h - 0.035, r - 0.0175)
    mesh(card, front, texture(plaque ?? art!.stock), 0, 0, 0.034)
    if (!gallery) {
      for (const [i, layer] of [art!.fields, art!.barcode].entries()) {
        const panel = mesh(card, front, texture(layer, true))
        panel.renderOrder = 2 * i + 2
        parts.push(panel)
        const foil = new T.MeshBasicMaterial({ color: 0xd7fcea, transparent: true, depthWrite: false })
        const guide = mesh(card, rounded(w, h, r, 0.017, 0.007), foil)
        guide.renderOrder = 2 * i + 1
        plates.push(guide)
      }
    }
    const frontGlass = mesh(card, front, polish(0x343434, 0.066, true), 0, 0, 0.049)
    frontGlass.renderOrder = 7
    scene.add(card)
  }
  if (!gallery) {
    const rim = mesh(stamp, new T.CylinderGeometry(0.63, 0.63, 0.12, 64), polish(0xe1e0df, 0.084))
    rim.rotation.x = quarter
    mesh(stamp, new T.CircleGeometry(0.6, 64), texture(seal), 0, 0, 0.062)
    const target = onlyPhone ? phone : card
    target.add(stamp)
  }

  function paint(p: Preview, files: Photos) {
    if (plaque) galleryPrint(plaque, p, files)
    else {
      art!.draw(p, files)
      printStamp(seal, p.program)
    }
    if (back) backPrint(back, p, files)
    plates.forEach((g, i) => {
      const m = g.material as T.MeshBasicMaterial
      m.color.set(p.program.color).lerp(new T.Color(0xd7fcea), i ? 0.62 : 0.16)
    })
    update.forEach((m) => {
      if (m.map) m.map.needsUpdate = true
    })
  }
  function separate(ratio: number) {
    parts.forEach((obj, i) => {
      const z = (i + 1) * ratio
      obj.position.set(0.56 * z, -0.22 * z, 0.038 + i * 0.005 + z * 0.5)
      const glass = plates[i]
      glass.visible = ratio > 0.1
      glass.position.copy(obj.position)
      glass.position.z -= 0.01
      const foil = glass.material as T.MeshBasicMaterial
      foil.opacity = (i ? 0.165 : 0.36) * ratio
    })
  }
  return { phone, card, stamp, paint, separate }
}

export function release(scene: T.Scene) {
  const geos = new Set<T.BufferGeometry>(),
    mats = new Set<T.Material>()
  scene.traverse((obj) => {
    if (!(obj instanceof T.Mesh)) return
    geos.add(obj.geometry)
    mats.add(obj.material)
  })
  geos.forEach((g) => g.dispose())
  mats.forEach((m) => {
    if (m instanceof T.MeshBasicMaterial) m.map?.dispose()
    m.dispose()
  })
  scene.clear()
}
