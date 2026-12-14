import * as T from 'three'
import { lots } from './cost'
import type { Game } from './schema'
import { assembly, hauler, cargoVessel } from './shippingModels'
import { createVehicle } from './vehicle'

type Forge = ReturnType<typeof assembly>
const V = T.Vector3,
  PI = Math.PI,
  clamp = T.MathUtils.clamp
const marine = 0x394751,
  red = 0xaa4934,
  iron = 0x605e5a,
  anthracite = 0x191f24,
  ochre = 0xf7a444,
  frost = 0xd4e3ee,
  milk = 0xfff0cb
function water(scene: T.Scene, offshore: boolean) {
  const sea = new T.Mesh(
    new T.PlaneGeometry(440, 440),
    new T.ShaderMaterial({
      uniforms: { clock: { value: 0 }, atSea: { value: offshore ? 1 : 0 } },
      vertexShader: `
    varying vec3 vWorld;
    void main(){vec4 world=modelMatrix*vec4(position,1.); vWorld=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`,
      fragmentShader: `
    varying vec3 vWorld;uniform float clock;uniform float atSea;
    float noise(vec2 p){return fract(sin(dot(p,vec2(125.34,612.73)))*4131.27);}
    void main(){
      vec2 p=vWorld.xz;
      vec2 relative=p;
      p.x+=atSea*clock*1.4;
      float u=sin(p.x*.51+clock*.82+p.y*.47+sin(p.y*.111+p.x*.087+clock*.127)*1.89)+sin(p.y*1.78-clock*2.7+p.x*.72)+sin(p.x*3.1-p.y+clock*1.28)*.56+sin(p.y*3.46+p.x*4.4)*.23;
      float ripple=sin(u*3.44+p.y*13.+sin(p.x*7.68+clock*.7+p.y)*.71+clock*2.);
      float white=pow(max(0.,ripple),8.)*.3;
      float shadow=smoothstep(3.,9.,abs(p.y+8.))*smoothstep(2.,4.,-p.y)+atSea;
      vec3 sea=mix(vec3(.006,.026,.037),vec3(.039,.135,.179),clamp(.34+shadow*.17+u*.16,0.,1.));
      vec2 d=relative-vec2(0.,-8.);
      float beam=exp(-abs(relative.x+12.+u*2.)*.19)*smoothstep(8.,56.,-p.y);
      float swell=exp(-abs(abs(d.y)-(6.-d.x*.11)+u*.46)*1.5)*(1.-smoothstep(10.,17.,d.x));
      vec3 col=sea+mix(vec3(.15,.24,.31),vec3(1.,.67,.43),beam)*(white*.52+beam*.43);
      col+=vec3(.2,.35,.4)*swell*(.28+white+noise(floor(vec2(p.x+clock*3.,p.y)*8.))*.33)*atSea;
      gl_FragColor=vec4(mix(col,vec3(.19,.254,.32),smoothstep(27.,144.,length(relative))),1.);
      #include <colorspace_fragment>
    }`,
    }),
  )
  sea.position.y = -1.6
  sea.rotation.x = -PI * 0.5
  scene.add(sea)
  return (time: number) => {
    sea.material.uniforms.clock.value = time
  }
}

function yard(make: Forge, slow: boolean, engaged: boolean) {
  const { root, box, light, cylinder, container, ao, beam, finish } = make()
  box(0, -1.62, 39, 256, 3.16, 78, 0x596068)
  // Loaded quay, navigation lights, rubber fenders and crane rails.
  box(0, -0.093, 1.1, 170, 0.16, 2.2, 0x838991)
  for (const z of [1.71, 12.77]) {
    box(0, 0.026, z, 168, 0.075, 0.16, iron)
    box(0, 0.07, z, 168, 0.045, 0.095, 0xced3d7)
    for (let i = -43; i < 43; i++) box(i * 1.9, 0.05, z, 0.12, 0.038, 0.34, anthracite)
  }
  for (let i = -39; i <= 39; i++) {
    box(i * 2, -0.25, 0, 1.98, 0.49, 0.15, i % 2 ? anthracite : ochre)
    if (i % 4 === 0) {
      box(i * 2, -0.87, -0.37, 0.67, 1.62, 0.49, 0x13181d)
      cylinder(i * 2, 0.21, 0.6, 0.365, 0.442, 0.365, ochre)
      cylinder(i * 2, 0.429, 0.601, 0.546, 0.111, 0.546, ochre)
      light(i * 2 + 0.8, 0.2, 0.6, 0.16, 0.135, 0.16, milk)
    }
  }
  for (const s of [-1, 1]) {
    for (let i = -28; i <= 28; i++) box(3.2 * i, 0.005, 7.29 + s * 2.37, 1.8, 0.019, 0.123, frost)
    box(0, 0.002, 7.21 + s * 3.15, 190, 0.017, 0.19, ochre)
    for (let i = 0; i < 10; i++)
      box(s * (6 + i * 0.464), 0.027, 7.23, 0.167, 0.012, 3.72, 0xa9a89e, 0, -s * 0.2)
  }
  for (let x = -70; x <= 70; x += 7)
    for (let y = 0; y < 3; y++) {
      box(x, 0.004, 16 + 6 * y, 0.18, 0.01, 5.6, 0xc3b492)
      box(x + 3.45, 0.004, 13.3 + 6 * y, 7, 0.01, 0.1, 0xc3b492)
    }
  const colors = [0x8c331e, 0xae6032, 0x07636d, 0x315572, 0x7d8c8d, red, 0x225256]
  for (let n = 0; n < 15; n++) {
    const x = (n - 7) * 6.89
    if (Math.abs(x) > 33) {
      for (let d = 0; d < 3; d++) {
        for (let i = 0; i < 1 + ((n + d) % 3); i++)
          container(
            x,
            1.34 + i * 2.69,
            14.95 + d * 2.86,
            colors[(n + d + i * 3) % 7],
            false,
            !slow && d === 0,
          )
      }
      ao(x, 0.04, 16, 11, 15)
    }
  }
  for (const x of [-84, -58, -36, 37, 62, 81]) {
    const z = 4
    cylinder(x, 7, z, 0.32, 14, 0.32, iron)
    box(x, 14, z, 0.25, 0.95, 4, 0x23252b)
    for (let i = 0; i < 4; i++) light(x + 0.123, 14, z - 1.6 + i * 1.02, 0.08, 0.72, 0.81, milk)
  }
  // Opposite terminal with illuminated warehouses and container stacks.
  box(0, -2, -66, 288, 4, 60, iron)
  for (let i = -21; i <= 21; i++) {
    const x = i * 6.37
    for (let j = 0; j <= 1 + ((i * i) % 4); j++)
      container(x, 1.28 + 2.7 * j, -39, colors[Math.abs(i + j * 3) % 7], false, false)
    if (i % 3 === 0) {
      const h = 7 + ((i * i * 0.79) % 20)
      box(x, h * 0.5, -58, 17, h, 23, marine)
      box(x, h, -58, 17.3, 0.44, 23.3, iron)
      for (let a = 0; a < 9; a++)
        for (let b = 0; b < h - 2; b += 3)
          light(
            x + a * 1.56 - 6.46,
            b + 2.2,
            -46.48,
            0.93,
            0.49,
            0.09,
            (a + Math.trunc(b / 3) * 3) % 7 < 4 ? 0x303f54 : i % 4 ? 0xe6b777 : 0xbad1e5,
          )
    }
    if (i % 6 === 0) {
      box(x, 11, -39, 3, 22, 3, 0x943332)
      box(x, 19, -34, 1.56, 1.72, 25, 0xaa402b)
      beam(x, 22, -39, 19, -22, 0.24, iron)
      light(x, 20, -21.5, 0.41, 0.38, 0.38, red)
    }
  }
  // A pair of tyre-mounted dockside gantries straddle the loading lanes.
  for (const dx of slow ? [0] : [-39, 0, 39]) {
    for (const s of [-1, 1]) {
      const x = dx + s * 9.44
      for (const z of dx === 0 && !engaged ? [1.71] : [1.71, 12.77]) {
        for (const a of [-1, 1]) {
          cylinder(x + a * 0.696, 0.519, z, 1.014, 0.72, 1.014, anthracite, PI * 0.5)
          cylinder(x + a * 0.696, 0.519, z + 0.38, 0.57, 0.13, 0.57, iron, PI * 0.5)
        }
        box(x, 1.141, z, 3.18, 0.82, 1.32, red)
        box(x, 1.643, z, 2.03, 0.61, 1.159, iron)
        box(x, 8.96, z, 1.01, 14.8, 1.05, red)
        box(x, 17.3, z, 0.94, 2.36, 1.05, red)
        for (let k = 0; k < 6; k++)
          box(x, 2 + k * 0.478, z + 0.55, 0.96, 0.29, 0.06, k % 2 ? anthracite : ochre)
        light(x, 17.74, z, 0.22, 0.33, 0.23, 0xff3e32)
        ao(x, 0.05, z, 5, 4)
        for (let k = 0; k < 6; k++) box(x + 0.49, k * 2 + 4, z, 0.15, 1.58, 0.86, 0xb5331b)
      }
      if (engaged || dx !== 0) {
        beam(x, 6, 1.71, 14.85, 12.77, 0.4, red)
        beam(x, 6, 12.77, 14.85, 1.71, 0.4, red)
      }
      box(x, 16.18, -0.34, 1.39, 1.32, 34.9, red)
      for (let i = 0; i < 12; i++) {
        box(x, 17.2, -17.35 + i * 3, 0.122, 1, 0.116, rim)
        beam(x, 16.8, -17.45 + i * 3, 17.58, -14.5 + i * 3, 0.11, rim)
      }
      box(x, 17.65, -0.38, 0.19, 0.175, 34.9, rim)
      light(x, 15.46, 7.45, 0.76, 0.14, 3.2, milk)
      light(x, 16.91, -17.71, 0.24, 0.24, 0.24, red)
      beam(x, 18.42, 1.68, 16.52, -16.46, 0.167, iron)
    }
    for (const z of [1.71, -17.49]) {
      box(dx, 16.18, z, 19.5, 1.15, 1.05, red)
    }
    box(dx - 7.27, 13.82, 1.706, 3.18, 0.35, 3.52, steel)
    box(dx - 7.27, 14.64, 1.706, 2.693, 1.52, 2.848, frost)
    box(dx - 7.27, 14.78, 1.706, 2.763, 1.063, 2.927, 0x142937)
    light(dx - 7, 13.59, 2.58, 1.83, 0.14, 0.71, milk)
  }
  // Baked tarmac grain remains inexpensive even in low quality.
  const tex = document.createElement('canvas')
  tex.width = tex.height = 256
  const p = tex.getContext('2d')!,
    im = p.createImageData(256, 256)
  for (let i = 0; i < 256 * 256; i++) {
    const v = 82 + ((Math.sin(i * 3179.4167) * 9235.653) % 1) * 10
    im.data.set([v - 5, v, v + 5, 255], i * 4)
  }
  p.putImageData(im, 0, 0)
  p.strokeStyle = '#282f325b'
  p.strokeRect(0, 0, 256, 256)
  const map = new T.CanvasTexture(tex)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(28, 9)
  const asphalt = new T.Mesh(
    new T.PlaneGeometry(140, 45),
    new T.MeshStandardMaterial({ map, roughness: 0.7, metalness: 0.14 }),
  )
  asphalt.position.set(0, -0.009, 24.7)
  asphalt.rotation.x = -PI / 2
  asphalt.receiveShadow = true
  root.add(asphalt)
  return finish()
}
const rim = 0xc4c9ca,
  steel = 0x646e79

function hoist(make: Forge) {
  const top = make(),
    spreader = make(),
    ropes = make()
  for (const s of [-1, 1]) {
    top.box(0, 15.143, s * 0.836, 18.993, 0.52, 0.86, steel)
    top.box(0, 14.67, s * 0.79, 6.83, 0.58, 0.728, ochre)
    for (const k of [-1, 1]) {
      top.cylinder(k * 2.576, 14.6, s * 1.117, 0.71, 0.44, 0.71, anthracite, PI * 0.5)
      spreader.box(k * 2.55, 0.222, s * 1.102, 0.6, 0.52, 0.52, ochre)
      spreader.light(k * 2.55, 0.39, s * 1.374, 0.211, 0.09, 0.093, 0xefffff)
      ropes.box(k * 2.576, 0.5, s * 1.117, 0.065, 1, 0.071, anthracite)
      ropes.box(k * 2.49, 0.5, s * 1.117, 0.025, 1, 0.031, silver)
    }
    spreader.box(0, 0.31, s * 1.11, 6.27, 0.421, 0.21, ochre)
    spreader.box(2.56 * s, 0.32, 0, 0.373, 0.435, 2.36, ochre)
  }
  const deck = top.finish(),
    hook = spreader.finish(),
    line = ropes.finish()
  return (z: number, y: number) => {
    deck.position.z = z
    line.position.set(0, y + 0.34, z)
    line.scale.y = Math.max(0.08, 14.55 - y - 0.34)
    hook.position.set(0, y, z)
  }
}
const silver = 0xabb7c6
function crate(make: Forge, carrier: T.Group) {
  const body = make(carrier)
  body.container(0, 1.31, 0, 0xd03124)
  const box = body.finish()
  const t = document.createElement('canvas')
  t.width = 768
  t.height = 160
  const c = t.getContext('2d')!
  c.fillStyle = '#ab2821'
  c.fillRect(0, 0, 768, 160)
  c.fillStyle = '#fff9ed'
  c.font = '700 91px Arial,sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText('S T A R C A R S', 384, 84)
  const map = new T.CanvasTexture(t)
  map.colorSpace = T.SRGBColorSpace
  const plate = new T.Mesh(new T.PlaneGeometry(4.23, 0.875), new T.MeshBasicMaterial({ map }))
  plate.position.set(0.56, 1.46, 1.347)
  box.add(plate)
  return box
}
const go = (t: number, a: number, b: number) => {
  const u = clamp((t - a) / (b - a), 0, 1)
  return u * u * (3 - 2 * u)
}
export function harbour(
  scene: T.Scene,
  g: Game,
  slow: boolean,
  paint: string | undefined,
  invalidate: () => void,
  failed: () => void,
) {
  const stage = g.shipping.stage
  const offshore = stage === 4,
    engaged = stage === 2 || stage === 3 || stage === 5
  const camera = new T.PerspectiveCamera(35, 1, 0.085, 285)
  const make = assembly(scene, slow)
  const sky = new T.HemisphereLight(0xf4f5f2, 0x969184, 1.16)
  scene.add(sky)
  scene.fog = new T.FogExp2(0x929fa5, offshore ? 0.007 : 0.0075)
  scene.background = new T.Color(0x9da8ad)
  const sun = new T.DirectionalLight(0xffe3c2, 2.85)
  sun.position.set(-16, 37, 22)
  sun.target.position.set(0, 2, 2)
  scene.add(sun, sun.target)
  const edge = new T.DirectionalLight(0xc8dced, 1.43)
  edge.position.set(17, 10, -16)
  scene.add(edge)
  if (!slow && !offshore) {
    sun.castShadow = true
    Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 26, bottom: -26, near: 0.5, far: 106 })
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.normalBias = 0.038
    sun.shadow.bias = -0.0002
    sun.shadow.camera.updateProjectionMatrix()
  }
  if (!offshore) yard(make, slow, engaged)
  const waves = water(scene, offshore)
  const crane = engaged ? hoist(make) : null
  const ship = cargoVessel(make, slow)
  const truck = offshore ? null : hauler(make)
  const payload = new T.Group()
  scene.add(payload)
  const sealed = stage >= 2 && stage <= 5
  const container = sealed ? crate(make, payload) : null
  // Only an open carrier needs the G05. In transit the sealed container occludes it.
  const exposed = !sealed || stage === 2 || (stage === 5 && !g.shipping.event)
  let disposed = false
  let vehicle: ReturnType<typeof createVehicle> | undefined
  let loaded = false
  const auto = new T.Group()
  payload.add(auto)
  if (exposed) {
    // The carrier faces +X while the asset faces −X.
    auto.rotation.y = PI
    const contact = make(auto)
    contact.ao(0, 0.021, 0, 6.83, 3.37)
    for (const x of [-1.58, 1.415])
      for (const side of [-1, 1]) contact.ao(x, 0.011, side * 0.847, 1.16, 0.64)
    contact.finish()
    vehicle = createVehicle(
      () => {
        if (disposed) return
        loaded = true
        invalidate()
      },
      () => {
        if (!disposed) failed()
      },
      true,
    )
    vehicle.update({
      paint: paint || lots[g.lot].color,
      lights: false,
      explode: 0,
      doors: 0,
      hood: 0,
      technical: false,
    })
    auto.add(vehicle.root)
  }
  const target = new V()
  const lane = 7.21,
    berth = -8.05,
    loading = berth + 2.79
  function draw(
    w: number,
    h: number,
    time: number,
    elapsed: number,
    angle: number,
    tilt: number,
    zoom: number,
    motion: boolean,
  ) {
    const t = motion ? elapsed : 10
    const aspect = w / h
    let x = 0,
      y = 1.162,
      z = lane
    let range = 17,
      focusX = 1.25,
      focusY = 2,
      focusZ = lane - 0.55,
      yaw = 0.56,
      pitch = 0.29
    const paused = !!g.shipping.event
    let travel = go(t, 0, 3.8)
    if (paused) travel = 0.22
    ship.position.set(0, Math.sin(time * 0.7) * 0.043, berth)
    if (stage === 1 || stage >= 6) {
      x = (stage === 1 ? -17 : 17) * (stage === 1 ? 1 - travel : travel)
      focusX = x + 1.32
      yaw = 0.51 + 0.135 * travel
    }
    if (offshore) {
      z = loading
      y = 2.58 + ship.position.y
      range = 42.5
      focusX = 0
      focusY = 3.12
      focusZ = berth
      yaw = 0.51 + 0.18 * travel
      pitch = 0.42
    }
    if (engaged) {
      // A stopped shipment cannot leave the quay until the player resolves the incident.
      const k = stage === 2 ? 0 : stage === 3 ? (paused ? 0 : t) : paused ? 4.7 : Math.max(0, 4.7 - t)
      const lift = go(k, 0.24, 1.59),
        swing = go(k, 1.32, 3.04),
        lower = go(k, 3.18, 4.51)
      z = lane + (loading - lane) * swing
      y = 1.162 + lift * 6.53 - lower * 5.09
      const pickup = stage === 2 && !paused ? (1 - go(t, 0.16, 2.6)) * 8 : 0
      crane?.(z, y + 2.628 + pickup)
      range = stage === 2 ? 20 : 25.5
      focusX = 0.9
      focusY = stage === 2 ? 3.5 : Math.max(4.3, y + 0.94)
      focusZ = stage === 2 ? 6.32 : 1.04 + z * 0.75
      yaw = stage === 2 ? 0.23 : 0.15 - 0.128 * swing
      pitch = stage === 2 ? 0.37 : 0.408 + 0.046 * swing
      if (stage === 2) range += 3 * (1 - go(t, 0, 2.5))
    }
    truck?.(x, lane)
    const displayOpen = stage === 2 || (stage === 5 && t > 4.65 && !paused)
    if (container) container.visible = !displayOpen
    auto.visible = loaded && (!container || displayOpen)
    payload.position.set(x, y, z)
    // Keep detail and legibility across portrait and ultrawide viewports.
    const vertical = Math.max(range / aspect, range * (engaged ? 0.62 : 0.58))
    const distance = vertical / (2 * Math.tan((PI * camera.fov) / 360) * zoom)
    target.set(focusX, focusY, focusZ)
    const az = engaged ? clamp(yaw + angle, -0.295, 0.318) : yaw + angle,
      el = clamp(pitch + tilt, offshore ? 0.2 : 0.15, 1.22)
    camera.position
      .set(
        distance * Math.sin(az) * Math.cos(el),
        distance * Math.sin(el),
        distance * Math.cos(el) * Math.cos(az),
      )
      .add(target)
    camera.aspect = aspect
    camera.lookAt(target)
    camera.updateProjectionMatrix()
    waves(time)
    return null
  }
  return {
    camera,
    draw,
    cleanup() {
      disposed = true
      vehicle?.root.removeFromParent()
      vehicle?.dispose()
      sun.shadow.dispose()
    },
  }
}
