import * as T from 'three'

/** Geometry in metres. Only batches of repeated forms are submitted to the GPU. */
export type XYZ = [number, number, number]
type Surface = T.Material
type Stamp = {
  geometry: T.BufferGeometry
  material: Surface
  matrices: T.Matrix4[]
  colors: T.Color[]
  hit: string
  cast: boolean
  layer: 'main' | 'close' | 'wide'
}

export function randomGenerator(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function canvasMap(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d')!)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  return tex
}

function bakedContact(rect: boolean) {
  return canvasMap(96, 96, (c) => {
    const pixels = c.createImageData(96, 96)
    for (let i = 0; i < 96 * 96; i++) {
      const x = Math.abs(((i % 96) + 0.5) / 48 - 1),
        y = Math.abs((Math.floor(i / 96) + 0.5) / 48 - 1)
      const dist = rect ? Math.hypot(Math.max(0, x - 0.69), Math.max(0, y - 0.69)) / 0.31 : Math.hypot(x, y)
      const a = 1 - T.MathUtils.smoothstep(dist, 0.03, 1)
      pixels.data.set([255, 255, 255, Math.round(a * a * 255)], i * 4)
    }
    c.putImageData(pixels, 0, 0)
  })
}

export function cellMap() {
  return canvasMap(256, 416, (c) => {
    c.fillStyle = '#849ab0'
    c.fillRect(0, 0, 256, 416)
    c.fillStyle = '#102236'
    c.fillRect(3, 3, 250, 410)
    for (let x = 0; x < 6; x++)
      for (let y = 0; y < 10; y++) {
        c.fillStyle = (x + y) % 3 === 1 ? '#253f5a' : '#263d55'
        c.fillRect(5 + x * 41, 5 + y * 40.6, 39, 39.7)
        c.fillStyle = '#51687c'
        c.fillRect(23 + x * 41, 5 + y * 40.6, 1, 39)
      }
    const sheen = c.createLinearGradient(0, 0, 206, 416)
    sheen.addColorStop(0, 'rgba(123,186,241,.27)')
    sheen.addColorStop(0.4, 'rgba(106,179,210,.08)')
    sheen.addColorStop(1, 'rgba(11,24,52,.28)')
    c.fillStyle = sheen
    c.fillRect(0, 0, 256, 416)
  })
}

const skipPicking = () => {}
const UP = new T.Vector3(0, 1, 0)
export class DistrictKit {
  root = new T.Group()
  random = randomGenerator(1701)
  unit = new T.BoxGeometry()
  plane = new T.PlaneGeometry()
  round = new T.CylinderGeometry(0.5, 0.5, 1, 8)
  branch = new T.CylinderGeometry(0.29, 0.5, 1, 6, 1, true)
  cube = new T.MeshStandardMaterial({ roughness: 0.84 })
  metal = new T.MeshStandardMaterial({ metalness: 0.6, roughness: 0.38 })
  pv = new T.MeshStandardMaterial({ map: cellMap(), metalness: 0.42, roughness: 0.235 })
  glazing = new T.MeshStandardMaterial({ metalness: 0.5, roughness: 0.2 })
  contact = new T.MeshBasicMaterial({
    map: bakedContact(false),
    transparent: true,
    opacity: 0.59,
    depthWrite: false,
  })
  contactRect = new T.MeshBasicMaterial({
    map: bakedContact(true),
    transparent: true,
    opacity: 0.67,
    depthWrite: false,
  })
  // Four independent street circuits go dark in sequence during a blackout.
  lights = Array.from(
    { length: 4 },
    (_, circuit) =>
      new T.MeshStandardMaterial({
        roughness: 0.39,
        color: 0x394550,
        metalness: 0.23,
        emissive: [0xffc674, 0xffb368, 0xffbd80, 0xffab5c][circuit],
        emissiveIntensity: 0,
      }),
  )
  pools = this.lights.map(
    () =>
      new T.MeshBasicMaterial({
        map: this.contact.map,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        opacity: 0,
      }),
  )
  time = { value: 0 }
  group = ''
  cast = true
  layer: Stamp['layer'] = 'main'
  private object = new T.Object3D()
  private lists = new Map<string, Stamp>()
  private near: T.Mesh[] = []
  private wide: T.Mesh[] = []
  private meshes = new Set<T.BufferGeometry>()
  private materials = new Set<T.Material>()
  constructor(readonly low: boolean) {
    this.root.name = 'Re-Energy • dzielnica'
  }
  private batch(geo: T.BufferGeometry, mat: Surface, color: number | T.Color) {
    const cast = this.cast && !mat.transparent
    const key = [geo.id, mat.uuid, cast, this.group, this.layer].join('|')
    let stamp = this.lists.get(key)
    if (!stamp) {
      stamp = {
        geometry: geo,
        material: mat,
        matrices: [],
        colors: [],
        hit: this.group,
        cast,
        layer: this.layer,
      }
      this.lists.set(key, stamp)
    }
    this.object.updateMatrix()
    stamp.matrices.push(this.object.matrix.clone())
    stamp.colors.push(typeof color === 'number' ? new T.Color(color) : color)
  }
  place(
    geo: T.BufferGeometry,
    mat: Surface,
    color: number | T.Color,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const o = this.object
    o.position.set(x, y, z)
    o.scale.set(w, h, d)
    o.rotation.set(rx, ry, rz, 'YXZ')
    this.batch(geo, mat, color)
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    mat: Surface = this.cube,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    this.place(this.unit, mat, color, x, y, z, w, h, d, rx, ry, rz)
  }
  rod(a: XYZ, b: XYZ, diameter: number, color: number, tapered = false) {
    const vec = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      o = this.object
    o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
    o.scale.set(diameter, vec.length(), diameter)
    o.quaternion.setFromUnitVectors(UP, vec.normalize())
    this.batch(tapered ? this.branch : this.round, tapered ? this.cube : this.metal, color)
  }
  shade(x: number, z: number, width: number, depth: number, rect = false, y = 0.009) {
    this.place(
      this.plane,
      rect ? this.contactRect : this.contact,
      0x0a0d16,
      x,
      y,
      z,
      width,
      depth,
      1,
      -Math.PI / 2,
    )
  }
  pool(x: number, z: number, width: number, depth: number, circuit: number, y = 0.05) {
    this.place(this.plane, this.pools[circuit], 0xffad5e, x, y, z, width, depth, 1, -Math.PI / 2)
  }
  add(geo: T.BufferGeometry, mat: Surface) {
    const mesh = new T.Mesh(geo, mat)
    this.materials.add(mat)
    this.meshes.add(geo)
    mesh.receiveShadow = true
    mesh.castShadow = this.cast
    mesh.raycast = skipPicking
    this.root.add(mesh)
    return mesh
  }
  compile() {
    for (const { geometry, material, matrices, colors, hit, cast, layer } of this.lists.values()) {
      const mesh = new T.InstancedMesh(geometry, material, matrices.length)
      for (let i = 0; i < matrices.length; i++) {
        mesh.setMatrixAt(i, matrices[i])
        mesh.setColorAt(i, colors[i])
      }
      mesh.castShadow = cast
      mesh.receiveShadow = !material.transparent
      if (hit) mesh.userData.hit = hit
      else mesh.raycast = skipPicking
      if (layer === 'close') this.near.push(mesh)
      if (layer === 'wide') this.wide.push(mesh)
      if (material.transparent) mesh.renderOrder = material.blending === T.AdditiveBlending ? -3 : -4
      this.materials.add(material)
      this.meshes.add(geometry)
      this.root.add(mesh)
    }
    this.lists.clear()
  }
  update(night: number, blackout: number, time: number, wide: boolean) {
    this.time.value = time
    for (const mesh of this.near) mesh.visible = !wide
    for (const mesh of this.wide) mesh.visible = wide
    for (let i = 0; i < 4; i++) {
      const level = night * (1 - T.MathUtils.smoothstep(blackout, i * 0.235, i * 0.235 + 0.26))
      this.lights[i].emissiveIntensity = level * (i === 0 ? 2.36 : 0.97)
      this.pools[i].opacity = level * (i === 0 ? 0.34 : 0.24)
    }
  }
  dispose() {
    this.root.removeFromParent()
    for (const mesh of this.root.children) if (mesh instanceof T.InstancedMesh) mesh.dispose()
    const textures = new Set<T.Texture>()
    this.materials.forEach((m) => {
      for (const field of Object.values(m)) if (field instanceof T.Texture) textures.add(field)
      m.dispose()
    })
    for (const texture of textures) texture.dispose()
    this.meshes.forEach((g) => g.dispose())
    this.root.clear()
  }
}
