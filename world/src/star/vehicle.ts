import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import type { Part } from './schema'
import { binary } from './binary'
import { champagne } from './shared'

// All bodywork, rims, lamps, glazing, interior and badges are meshes from BMW Car IT.
// See STAR-ASSETS.md and licenses/bmw-g05.txt for the CC BY 4.0 asset and changes.
export interface VehicleSettings {
  paint: string
  lights: boolean
  explode: number
  doors: number
  hood: number
  technical: boolean
}
type Node = T.Object3D
type Surface = T.MeshStandardMaterial
type Resources = { badge: T.Texture; tire?: T.Texture; flake?: T.Texture }
const rad = T.MathUtils.degToRad

function loadPlate() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 224
  const c = canvas.getContext('2d')!
  c.fillStyle = '#101216'
  c.fillRect(0, 0, 1024, 224)
  c.strokeStyle = '#4e5053'
  c.lineWidth = 7
  c.strokeRect(17, 17, 990, 190)
  c.fillStyle = '#e7e8eb'
  c.font = 'bold 112px Arial,sans-serif'
  c.textAlign = 'center'
  c.fillText('S T A R C A R S', 512, 154)
  const m = new T.CanvasTexture(canvas)
  m.colorSpace = T.SRGBColorSpace
  m.flipY = false
  return m
}

function finishes(images: Resources, transport: boolean) {
  const std = (
    color: number,
    metalness = 0.1,
    roughness = 0.45,
    params: T.MeshStandardMaterialParameters = {},
  ) =>
    new T.MeshStandardMaterial({
      color,
      metalness: transport ? metalness * 0.39 : metalness,
      roughness,
      vertexColors: true,
      side: T.DoubleSide,
      ...params,
    })
  const glass = (color: number, opacity: number, roughness = 0.09, intensity = 0.72) =>
    std(color, 0.4, roughness, {
      transparent: true,
      opacity,
      depthWrite: false,
      envMapIntensity: intensity,
      side: T.DoubleSide,
    })
  const paint = transport
    ? std(0xb7a792, 0.58, 0.3)
    : new T.MeshPhysicalMaterial({
        color: champagne,
        metalness: 0.63,
        roughness: 0.193,
        clearcoat: 1,
        clearcoatRoughness: 0.074,
        vertexColors: true,
        side: T.DoubleSide,
        normalMap: images.flake || null,
        normalScale: new T.Vector2(0.006, 0.006),
      })
  const bright = std(0xe4e9f0, 0.82, 0.176),
    graphite = std(0x32353a, 0.74, 0.24),
    shadow = std(0x1b1c1e, 0.58, 0.28)
  const wheel = std(0xb8b9b8, 0.91, 0.24, { envMapIntensity: 1.15 })
  const lug = std(0x535351, 0.76, 0.35)
  const leather = std(0x3e302a, 0.035, 0.61)
  const dash = std(0x242528, 0.06, 0.52)
  const hard = std(0x151619, 0.12, 0.48),
    dark = std(0x080a0c, 0.04, 0.68)
  const chrome = std(0xa7acb4, 0.97, 0.135)
  const badge = std(0xbbbbbb, 0.03, 0.56, {
    vertexColors: false,
    map: images.badge,
    envMapIntensity: 0.12,
    emissive: 0x626262,
    emissiveMap: images.badge,
  })
  const plate = std(0xffffff, 0.03, 0.38, { vertexColors: false, map: loadPlate() })
  const tire = std(0x19191b, 0.025, 0.665, {
    normalMap: images.tire ?? null,
    normalScale: new T.Vector2(0.92, 0.92),
  })
  const led = std(0xd0d8e4, 0.33, 0.2, {
    emissive: 0xbcdeff,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  const beam = std(0xbfd9f1, 0.68, 0.155, { emissive: 0xc2e3ff })
  const rear = std(0x9e0807, 0.36, 0.225, { emissive: 0xff1009 })
  const covers = glass(0xcfdde9, 0.24, 0.067, 1)
  const tail = glass(0xa20b09, 0.53, 0.105, 0.62)
  const shade = glass(0x151b21, 0.72, 0.103, 1)
  const cabin = glass(0x212932, 0.51, 0.094, 1.05)
  const sky = glass(0x212936, 0.76, 0.112, 1)
  const black = std(0x121418, 0.6, 0.129)
  const steel = std(0x797f85, 0.78, 0.33)
  const disc = std(0x75797c, 0.66, 0.48)
  const caliper = std(0xb0100b, 0.41, 0.275)
  const gray = std(0x51555d, 0.72, 0.331)
  const xray = std(0x89b3c9, 0.35, 0.62, {
    wireframe: true,
    transparent: true,
    opacity: 0.175,
    depthWrite: false,
    vertexColors: false,
  })
  const library: Record<string, Surface> = {
    Paint: paint,
    Emblem: badge,
    Chrome: chrome,
    Chrome_matte: graphite,
    Aluminum_light: steel,
    Aluminum_matte_black: shadow,
    Plastic_grained_black: hard,
    Plastic_glossy_black: black,
    Plastic_matte_black: hard,
    Glass_2sided_dark: sky,
    Glass_1sided: cabin,
    Glass_Print_dark: dark,
    Emission: led,
    Glass_glossy_smokedgray: shadow,
    Glass_opaque_lightgray: bright,
    Glass_opaque_red: rear,
    Lens_red: tail,
    Lens_clear: covers,
    Aluminum_glossy_vaporized: bright,
    Tire: tire,
    Rim_Paint_silver: wheel,
    Aluminum_finegrained: steel,
    Brake_Discs: disc,
    Rim_Paint_gray: caliper,
    Aluminum_brushed: gray,
    M_I_common_general: dash,
    M_none: dark,
    M_E_ParadoxCat_LicensePlate: plate,
  }
  function get(family: string, part: number, finish: string) {
    const key = finish.replace('M_E_common_', '')
    if (family === 'Headlights') {
      if (part === 2) return led
      if (part === 8) return beam
    }
    if (family === 'Exterior_non-Paint') {
      if (part === 6) return graphite // dark trim around the kidney grille
      if (part === 0) return graphite
      if (part === 9) return cabin
    }
    if (family === 'Wheels') {
      if (part === 1) return wheel
      if (part === 3) return lug
    }
    if (family === 'Seats' && key === 'M_I_common_general') return leather
    if ((family === 'Tailgate' || family === 'Doors_B') && key === 'Glass_1sided') return shade
    return library[key] ?? hard
  }
  return {
    get,
    paint,
    led,
    beam,
    rear,
    xray,
    dispose() {
      new Set([...Object.values(library), leather, beam, covers, shade, xray, plate, lug]).forEach((m) =>
        m.dispose(),
      )
      plate.map?.dispose()
    },
  }
}
function ancestry(n: Node, re: RegExp): Node | undefined {
  for (let obj: Node | null = n; obj; obj = obj.parent) if (re.test(obj.name)) return obj
}
function zone(n: Node): Part | 'wheels' {
  if (ancestry(n, /^G05_Wheel/)) return 'wheels'
  if (ancestry(n, /^G05_Hood/)) return 'engine'
  if (ancestry(n, /^G05_Tail|^LicensePlate_B/)) return 'rear'
  if (ancestry(n, /^G05_Door_._L/)) return 'left'
  if (ancestry(n, /^G05_Door_._R/)) return 'right'
  if (ancestry(n, /^Interior_full/)) return 'interior'
  if (ancestry(n, /^G05_Headlights|^LicensePlate_F/)) return 'front'
  return 'roof'
}
function release(root: Node) {
  const used = new Set<T.BufferGeometry>()
  root.traverse((n) => {
    if (n instanceof T.Mesh) used.add(n.geometry)
  })
  used.forEach((g) => g.dispose())
}

export function createVehicle(ready: () => void, fail: () => void, transport = false, compact = transport) {
  const root = new T.Group()
  root.name = 'BMW X5 G05'
  const request = new AbortController()
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const textures = new T.TextureLoader()
  let alive = true,
    apply: ((options: VehicleSettings) => void) | undefined
  let settings: VehicleSettings = {
    paint: champagne,
    lights: true,
    hood: 0,
    doors: 0,
    technical: false,
    explode: 0,
  }
  let palette: ReturnType<typeof finishes> | undefined
  const resources: T.Texture[] = []
  const variants = new Map<Surface, Surface>()
  const texture = async (url: string, color = false) => {
    const t = await textures.loadAsync(url)
    if (!alive) {
      t.dispose()
      return t
    }
    t.flipY = false
    t.anisotropy = 4
    if (color) t.colorSpace = T.SRGBColorSpace
    resources.push(t)
    return t
  }
  async function assemble() {
    const [car, badge, tire, flake] = await Promise.all([
      binary(compact ? '/star/g05/transport.glb' : '/star/g05/bmw-x5.glb', request.signal)
        .then((buffer) => loader.parseAsync(buffer, '/star/g05/')),
      texture('/star/g05/badge.png', true),
      compact ? undefined : texture('/star/g05/tire.png'),
      compact ? undefined : texture('/star/g05/flake.png'),
    ])
    if (!alive) {
      release(car.scene)
      return
    }
    if (flake) {
      flake.wrapS = flake.wrapT = T.RepeatWrapping
    }
    const materials = (palette = finishes({ badge, tire, flake }, transport))
    const source = new Set<T.Material>(),
      swaps: { mesh: T.Mesh; normal: Surface }[] = []
    const hinges: { n: Node; degrees: number }[] = []
    const wheels: { n: Node; pos: T.Vector3; side: number }[] = []
    const hood = car.scene.getObjectByName('G05_Hood')!,
      rest = hood.position.clone()
    const tailgate = car.scene.getObjectByName('G05_Tailgate_U')!,
      gateRest = tailgate.position.clone()
    const hoodPivot = car.scene.getObjectByName('Pivot_G05_Hood')!
    const cap = car.scene.getObjectByName('003_Hood_void')
    if (cap) hood.add(cap) // keep supplied opaque underbonnet cover fixed when lifting the bonnet
    car.scene.traverse((n) => {
      if (/^Pivot_G05_Door_[FB]_[LR]$/.test(n.name))
        hinges.push({ n, degrees: n.name.includes('_F_') ? 63 : 65 })
      if (/^G05_Wheel_[FB]_[LR]$/.test(n.name))
        wheels.push({ n, pos: n.position.clone(), side: n.name.endsWith('L') ? 1 : -1 })
      if (!(n instanceof T.Mesh)) return
      const info = n.parent!.userData
      const mat = materials.get(info.family, info.part, info.finish)
      source.add(n.material)
      if (!transport) n.layers.enable(1)
      n.userData.zone = zone(n)
      n.userData.shell = info.family === 'Exterior_Paint' || info.family === 'Exterior_non-Paint'
      n.material = mat
      if (mat === materials.paint && flake && !n.geometry.attributes.uv) {
        // Project only the microscopic clearcoat flake normal field onto the original surface.
        const pos = n.geometry.attributes.position
        const uv = new Float32Array(pos.count * 2)
        for (let i = 0; i < pos.count; i++) {
          uv[i * 2] = (pos.getX(i) + 0.33 * pos.getY(i)) * n.scale.x * 3.6
          uv[i * 2 + 1] = (pos.getZ(i) + 0.81 * pos.getY(i)) * n.scale.x * 3.6
        }
        n.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2))
      }
      if (!n.geometry.attributes.color && mat.vertexColors) {
        n.material = mat.clone()
        n.material.vertexColors = false
        variants.set(n.material, mat)
      }
      if (n.userData.shell || mat === materials.paint || mat.transparent)
        swaps.push({ mesh: n, normal: n.material })
      n.castShadow = transport && !mat.transparent
      n.receiveShadow = transport
      if (transport && n.userData.zone === 'interior') n.visible = false
    })
    source.forEach((m) => m.dispose())
    root.add(car.scene)
    let wire = false
    let activePaint = ''
    let activeLights: boolean | undefined
    apply = ({ paint, lights, doors, hood: open, technical, explode: e }) => {
      if (paint !== activePaint || lights !== activeLights) {
        activePaint = paint
        activeLights = lights
        materials.paint.color.set(paint || champagne).multiplyScalar(0.91)
        materials.led.emissiveIntensity = lights ? 2.45 : 0.015
        materials.beam.emissiveIntensity = lights ? 3.1 : 0.013
        materials.rear.emissiveIntensity = lights ? 1.15 : 0.011
        for (const [variant, material] of variants) {
          variant.color.copy(material.color)
          variant.emissiveIntensity = material.emissiveIntensity
        }
      }
      if (technical !== wire) {
        wire = technical
        swaps.forEach(({ mesh, normal }) => (mesh.material = wire ? materials.xray : normal))
      }
      for (const { n, degrees } of hinges) {
        n.rotation.y = -rad(degrees) * doors * (1 - e) - e * 0.14
        n.position.z = e * 0.98
        n.position.y = e * 0.23
      }
      for (const { n, pos, side } of wheels) {
        n.position.copy(pos)
        n.position.z += side * e * 0.82
        n.position.x += Math.sign(pos.x - 1) * e * 0.12
      }
      hoodPivot.rotation.z = -rad(50) * open * (1 - e)
      hood.position.copy(rest).addScaledVector(hoodOffset, e)
      tailgate.position.copy(gateRest).addScaledVector(tailOffset, e)
      tailgate.rotation.z = rad(20) * e
    }
    apply(settings)
    ready()
  }
  const hoodOffset = new T.Vector3(-0.26, 1, 0),
    tailOffset = new T.Vector3(0.82, 0.43, 0)
  void assemble().catch(() => {
    if (alive) fail()
  })
  return {
    root,
    update(next: VehicleSettings) {
      settings = next
      apply?.(next)
    },
    dispose() {
      if (!alive) return
      alive = false
      request.abort()
      root.removeFromParent()
      release(root)
      palette?.dispose()
      variants.forEach((_, material) => material.dispose())
      resources.forEach((t) => t.dispose())
    },
  }
}
