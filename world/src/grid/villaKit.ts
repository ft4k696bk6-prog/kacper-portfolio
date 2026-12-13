import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { devices, type Device } from './engine'

export type P3 = [number, number, number]
type Coat =
  'stone' | 'oak' | 'matte' | 'metal' | 'glass' | 'water' | 'foliage' | 'shadow' | 'pool' | 'spill' | 'screen'
type Buffer = {
  p: number[]
  n: number[]
  c: number[]
  uv: number[]
  glow: number[]
  index: number[]
  parent: T.Group
  hit: string
  surface: Coat
}
export const colors = {
  bone: 0xf0eade,
  stucco: 0xd9d3c6,
  base: 0xa8a496,
  ink: 0x15191c,
  trim: 0x2a2b2a,
  shade: 0x141714,
  timber: 0xbb7944,
  oak: 0xd59756,
  darkOak: 0x59351e,
  glass: 0x547480,
  paper: 0xffe6bc,
  steel: 0xb8bdba,
  silver: 0xd5d4cb,
  rubber: 0x1d2121,
  veil: 0xd7cab0,
  brass: 0xc59961,
  rug: 0xb8a991,
  sofa: 0xded1b7,
  linen: 0xede2c7,
  screen: 0x13181b,
}

const tau = Math.PI * 2
const sat = (u: number) => Math.max(0, Math.min(1, u))
function random(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

// Small repeatable surface swatches. The grain is generated in metre-based UV
// space so the ceiling and the individual battens use the same material scale.
function finish(kind: 'limestone' | 'timber' | 'ripples' | 'soft' | 'glow' | 'tiles') {
  const N = kind === 'soft' || kind === 'glow' ? 64 : 256
  const bytes = new Uint8Array(N * N * 4)
  const rand = random(134)
  const field = Array.from({ length: 64 }, () => rand())
  const noise = (x: number, y: number) => {
    const X = Math.floor(x),
      Y = Math.floor(y)
    const read = (i: number, j: number) => field[(i & 7) + 8 * (j & 7)]
    return T.MathUtils.lerp(
      T.MathUtils.lerp(read(X, Y), read(X + 1, Y), x - X),
      T.MathUtils.lerp(read(X, Y + 1), read(X + 1, Y + 1), x - X),
      y - Y,
    )
  }
  for (let y = 0; y < N; y++) {
    const v = (y + 0.5) / N
    for (let x = 0; x < N; x++) {
      const u = (x + 0.5) / N,
        i = (y * N + x) * 4
      let level = 1
      if (kind === 'soft' || kind === 'glow') {
        const d = Math.hypot((u - 0.5) * 2, (v - 0.5) * 2)
        bytes[i + 3] = 255 * Math.pow(sat(1 - d * d), kind === 'soft' ? 2.1 : 3.1)
      } else bytes[i + 3] = 255
      if (kind === 'timber') {
        const grainX = 48 * u + 0.42 * noise(8 * u, 8 * v) + 0.25 * Math.sin(tau * (v + u))
        level =
          0.71 +
          0.13 * noise(56 * u, 8 * v) +
          0.05 * noise(112 * u, 8 * v) +
          0.09 * (0.5 + 0.5 * Math.sin(tau * grainX)) +
          0.1 * rand()
      } else if (kind === 'limestone') {
        level =
          0.85 +
          0.052 * noise(8 * u, 8 * v) +
          0.044 * noise(32 * u, 32 * v) +
          0.056 * rand() -
          (rand() < 0.023 ? 0.13 : 0)
      } else if (kind === 'tiles') {
        level = 0.68 + 0.12 * noise(16 * u, 16 * v) + 0.2 * noise(56 * u, 56 * v)
        if (x % 16 === 0 || y % 16 === 0) level *= 0.82
      } else if (kind === 'ripples') {
        const a =
          0.1 * (noise(32 * u, 24 * v) - 0.5) +
          0.055 * Math.sin(tau * (5 * u + 6 * v + noise(24 * u, 24 * v) * 0.4))
        const b =
          0.12 * (noise(48 * u, 16 * v) - 0.5) +
          0.1 * Math.cos(tau * (u + 13 * v + noise(24 * u, 16 * v) * 0.5))
        bytes[i] = Math.round(127 + 127 * a)
        bytes[i + 1] = Math.round(127 + 127 * b)
        bytes[i + 2] = 254
        continue
      }
      bytes[i] = bytes[i + 1] = bytes[i + 2] = sat(level) * 255
    }
  }
  const tex = new T.DataTexture(bytes, N, N)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipMapLinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}

export function craft(scene: T.Scene, low: boolean) {
  const root = new T.Group()
  root.name = 'House · north courtyard'
  scene.add(root)
  function group(name: string) {
    const g = new T.Group()
    g.name = name
    root.add(g)
    return g
  }
  const ground = group('Terraces'),
    inside = group('Fittings'),
    shell = group('Envelope'),
    roof = group('Cantilever roof'),
    panes = group('Glazing'),
    tracks = group('Floor plan')
  const rotor = group('Condenser rotor')
  rotor.position.set(-9.144, 0.836, -3.629)
  const batches = new Map<string, Buffer>()
  const rand = random(428)
  const levels = { value: new Float32Array(7) },
    wind = { value: 0 }
  const oak = finish('timber'),
    stone = finish('limestone'),
    ripples = finish('ripples'),
    soft = finish('soft'),
    spill = finish('glow'),
    tiles = finish('tiles')
  const pbr = (opts: T.MeshStandardMaterialParameters) =>
    new T.MeshStandardMaterial({ vertexColors: true, ...opts })
  const coats: Record<Coat, T.Material> = {
    oak: pbr({ map: oak, roughness: 0.65 }),
    stone: pbr({ map: stone, roughness: 0.83 }),
    metal: pbr({ metalness: 0.73, roughness: 0.31 }),
    matte: pbr({ roughness: 0.67 }),
    glass: pbr({
      metalness: 0.5,
      roughness: 0.095,
      transparent: true,
      opacity: 0.43,
      depthWrite: false,
      envMapIntensity: 1.75,
      side: T.DoubleSide,
    }),
    foliage: pbr({ roughness: 0.9, side: T.DoubleSide }),
    water: pbr({ normalMap: ripples, roughness: 0.13, metalness: 0.38, envMapIntensity: 1.3, map: tiles }),
    pool: pbr({ map: tiles, roughness: 0.34 }),
    shadow: new T.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false, vertexColors: true }),
    spill: new T.MeshBasicMaterial({
      map: spill,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexColors: true,
    }),
    screen: pbr({ metalness: 0.32, roughness: 0.23 }),
  }
  // Baked light channels. Each mesh stores the fixture circuit of each vertex.
  // Uniform values come from the engine and are shared by all material variants.
  for (const [type, mat] of Object.entries(coats)) {
    if (type === 'shadow' || type === 'spill') continue
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uLamps = levels
      shader.uniforms.uWind = wind
      shader.vertexShader =
        'attribute vec3 vCircuit; uniform float uLamps[7]; uniform float uWind; varying vec2 vLobe;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n vLobe=vCircuit.xy*uLamps[int(vCircuit.z+.5)];' +
            (type === 'foliage'
              ? '\n transformed.x+=.018*uv.y*sin(position.z*1.8+position.x*.37+uWind*1.5);'
              : ''),
        )
      shader.fragmentShader =
        'varying vec2 vLobe;\n' +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\n totalEmissiveRadiance+=(vec3(1.,.51,.155)*vLobe.x+vec3(.11,.65,1.)*vLobe.y)*(.24+.76*diffuseColor.rgb);',
        )
    }
    mat.customProgramCacheKey = () => (type === 'foliage' ? 'garden-breeze' : 'luminaire-bank')
  }
  const primitive = {
    cube: new T.BoxGeometry(),
    round: new RoundedBoxGeometry(1, 1, 1, 1, 0.13),
    tube: new T.CylinderGeometry(0.5, 0.5, 1, low ? 10 : 16, 1),
    taper: new T.CylinderGeometry(0.5, 0.36, 1, low ? 8 : 12, 1),
    dome: new T.SphereGeometry(0.5, low ? 8 : 12, low ? 5 : 7),
    ring: new T.TorusGeometry(0.446, 0.054, low ? 5 : 7, low ? 16 : 22),
    pebble: new T.IcosahedronGeometry(0.5),
    ball: new T.IcosahedronGeometry(0.5, 1),
    plane: new T.PlaneGeometry(),
  }
  let parent = ground,
    hit = '',
    channel = 0
  function stage(layer: T.Group, id = '', circuit: Device = 'lights') {
    parent = layer
    hit = id
    channel = devices.indexOf(circuit)
  }
  function appliance(id: Device) {
    stage(group(id), id, id)
  }
  function batch(surface: Coat) {
    const key = parent.id + '-' + surface + '-' + hit
    let b = batches.get(key)
    if (!b) {
      b = { p: [], n: [], c: [], uv: [], glow: [], index: [], parent, surface, hit }
      batches.set(key, b)
    }
    return b
  }
  const M = new T.Matrix4(),
    N = new T.Matrix3(),
    q = new T.Quaternion(),
    a = new T.Vector3(),
    n = new T.Vector3(),
    c = new T.Color(),
    origin = new T.Vector3(),
    size = new T.Vector3(),
    angles = new T.Euler()
  type Shape = keyof typeof primitive
  function make(
    shape: Shape,
    col: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    finish: Coat = 'matte',
    glow = 0,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const b = batch(finish),
      s = primitive[shape],
      start = b.p.length / 3,
      p = s.attributes.position
    M.compose(origin.set(x, y, z), q.setFromEuler(angles.set(rx, ry, rz, 'YXZ')), size.set(w, h, d))
    N.getNormalMatrix(M)
    c.set(col)
    const softPlane = finish === 'shadow' || finish === 'spill'
    for (let i = 0; i < p.count; i++) {
      a.fromBufferAttribute(p, i).applyMatrix4(M)
      n.fromBufferAttribute(s.attributes.normal, i).applyMatrix3(N).normalize()
      b.p.push(a.x, a.y, a.z)
      b.n.push(n.x, n.y, n.z)
      const fade = shape === 'ball' ? 0.6 + 0.4 * (p.getY(i) + 0.5) : 1
      b.c.push(c.r * fade, c.g * fade, c.b * fade)
      if (softPlane) {
        b.c.push(glow)
        b.uv.push(s.attributes.uv.getX(i), s.attributes.uv.getY(i))
      } else {
        const horiz = Math.abs(n.y) > 0.71
        const u = Math.abs(n.x) > 0.71 ? a.z : a.x,
          v = horiz ? a.z : a.y
        b.uv.push(u * 0.74, v * 0.74)
        if (finish === 'water') {
          // Sample the attenuation at the shared vertices so the light lobes
          // remain continuous across tile boundaries and at oblique angles.
          const zDist = Math.abs(Math.abs(a.z - 6.362) - 1.21)
          const xDist = a.x + 4.8 - Math.round((a.x + 4.8) / 1.88) * 1.88
          const attenuation = 0.195 + 0.72 / (1 + 5 * (zDist * zDist + xDist * xDist))
          b.glow.push(0, attenuation, channel)
        } else b.glow.push(Math.max(0, glow), Math.max(0, -glow), channel)
      }
    }
    if (s.index) for (let i = 0; i < s.index.count; i++) b.index.push(s.index.getX(i) + start)
    else for (let i = 0; i < p.count; i++) b.index.push(i + start)
  }
  function box(
    col: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    finish: Coat = 'matte',
    glow = 0,
    ry = 0,
    rx = 0,
    rz = 0,
  ) {
    make('cube', col, x, y, z, w, h, d, finish, glow, rx, ry, rz)
  }
  function rod(
    col: number,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    finish: Coat = 'matte',
    glow = 0,
    rx = 0,
    rz = 0,
  ) {
    make('tube', col, x, y, z, r, h, r, finish, glow, rx, 0, rz)
  }
  function shadow(x: number, y: number, z: number, w: number, d: number, opacity = 0.55) {
    make('plane', 0x090806, x, y, z, w, d, 1, 'shadow', opacity, -Math.PI / 2)
  }
  function pool(x: number, y: number, z: number, w: number, d: number, intensity = 0.75, color = 0xff952c) {
    make('plane', color, x, y, z, w, d, 1, 'spill', intensity, -Math.PI / 2)
  }
  function blade(
    x: number,
    y: number,
    z: number,
    angle: number,
    h: number,
    r: number,
    w: number,
    col: number,
    pale: number,
  ) {
    const b = batch('foliage'),
      j = b.p.length / 3
    const dx = Math.cos(angle),
      dz = Math.sin(angle)
    const half = 0.5 * w
    b.p.push(
      x,
      y,
      z,
      x + dx * r * 0.38 - dz * half,
      y + h * 0.54,
      z + dz * r * 0.38 + dx * half,
      x + dx * r,
      y + h,
      z + dz * r,
      x + dx * r * 0.38 + dz * half,
      y + h * 0.54,
      z + dz * r * 0.38 - dx * half,
    )
    for (let i = 0; i < 4; i++) {
      b.n.push(dx * 0.54, 0.82, dz * 0.54)
      c.set(i === 2 ? pale : col)
      b.c.push(c.r, c.g, c.b)
      b.uv.push(0, i === 2 ? 1 : i === 0 ? 0 : 0.42)
      b.glow.push(0, 0, 0)
    }
    b.index.push(j, j + 1, j + 2, j, j + 2, j + 3)
  }
  function bake() {
    for (const b of batches.values()) {
      const geom = new T.BufferGeometry()
      const add = (name: string, arr: number[], size: number) =>
        geom.setAttribute(name, new T.Float32BufferAttribute(arr, size))
      add('position', b.p, 3)
      add('normal', b.n, 3)
      add('color', b.c, b.glow.length ? 3 : 4)
      add('uv', b.uv, 2)
      if (b.glow.length) add('vCircuit', b.glow, 3)
      geom.setIndex(b.index)
      geom.computeBoundingSphere()
      const mesh = new T.Mesh(geom, coats[b.surface])
      mesh.name = b.parent.name + ' · ' + b.surface
      mesh.userData.hit = b.hit
      const flat = b.surface === 'shadow' || b.surface === 'spill'
      mesh.castShadow =
        !flat &&
        b.surface !== 'water' &&
        b.surface !== 'glass' &&
        b.surface !== 'pool' &&
        (!low || b.surface !== 'foliage')
      mesh.receiveShadow = !flat && b.surface !== 'glass'
      if (flat) {
        mesh.renderOrder = b.surface === 'shadow' ? 1 : 2
        mesh.raycast = () => {}
      }
      if (b.surface === 'glass') mesh.renderOrder = 3
      b.parent.add(mesh)
    }
    for (const geo of Object.values(primitive)) geo.dispose()
    batches.clear()
  }
  const xrayMaterials = new Map<T.Material, T.Material>()
  let ghost = false
  let lastTime = 0
  function update(cut: number, night: number, powered: Record<string, boolean>, time: number, xray = false) {
    const t = sat(cut)
    if (xray !== ghost) {
      ghost = xray
      shell.traverse((m) => {
        if (!(m instanceof T.Mesh) || Array.isArray(m.material)) return
        if (ghost) {
          const normal = m.material as T.Material
          let translucent = xrayMaterials.get(normal)
          if (!translucent) {
            translucent = normal.clone()
            translucent.transparent = true
            translucent.opacity = 0.14
            translucent.depthWrite = false
            xrayMaterials.set(normal, translucent)
          }
          m.userData.original = normal
          m.material = translucent
        } else m.material = m.userData.original
      })
    }
    roof.position.y = 2 * t
    roof.visible = t < 0.65
    shell.scale.y = 1 - 0.91 * sat((t - 0.05) / 0.93)
    tracks.scale.y = 1 - 0.58 * sat((t - 0.05) / 0.93)
    if (xray) shell.scale.y = 1
    panes.scale.y = shell.scale.y
    panes.visible = t < 0.8
    coats.glass.opacity = (1 - t) * (0.46 - night * 0.115)
    for (let i = 0; i < devices.length; i++) levels.value[i] = powered[devices[i]] ? 0.08 + 0.92 * night : 0
    coats.spill.opacity = levels.value[0]
    if (powered.heat) rotor.rotation.z += Math.max(0, Math.min(0.2, time - lastTime)) * 7.5
    lastTime = time
    wind.value = time
    ripples.offset.set((time * 0.019) % 1, (time * 0.013) % 1)
  }
  function dispose() {
    for (const mat of xrayMaterials.values()) mat.dispose()
    root.removeFromParent()
    root.traverse((m) => {
      if (m instanceof T.Mesh) m.geometry.dispose()
    })
    for (const mat of Object.values(coats)) mat.dispose()
    for (const t of [oak, stone, ripples, soft, spill, tiles]) t.dispose()
  }
  return {
    ground,
    inside,
    shell,
    roof,
    panes,
    tracks,
    rotor,
    stage,
    rand,
    make,
    box,
    rod,
    shadow,
    pool,
    blade,
    appliance,
    bake,
    update,
    dispose,
  }
}
export type Kit = ReturnType<typeof craft>
