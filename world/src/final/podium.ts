import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { dispose } from '../museum/exhibit'
const tau = 2 * Math.PI
const steel = new T.Color('#827e72')
function disk(r: number, inside: number, y: number, w: number, start = 0, len = tau, segs = 92) {
  // Turned titanium profiles with an actual front, back and shooting bevel.
  const profile = [
    [inside, -w],
    [r - 0.025, -w],
    [r, -w + 0.025],
    [r, -0.022],
    [r - 0.022, 0],
    [inside, 0],
    [inside, -w],
  ]
  return new T.LatheGeometry(
    profile.map(([x, h]) => new T.Vector2(x, h + y)),
    segs,
    start,
    len,
  )
}
function combine(group: T.Group, all: T.BufferGeometry[], material: T.Material) {
  const g = mergeGeometries(all)
  all.forEach((a) => a.dispose())
  const mesh = new T.Mesh(g, material)
  group.add(mesh)
  return mesh
}
export function pedestal(low: boolean) {
  const group = new T.Group()
  const dark: T.BufferGeometry[] = [],
    satin: T.BufferGeometry[] = [],
    inset: T.BufferGeometry[] = [],
    emit: T.BufferGeometry[] = []
  const flat = (c: string, metal: number, rough: number) =>
    new T.MeshStandardMaterial({ color: c, metalness: metal, roughness: rough })
  const ring = (r: number, h: number) =>
    new T.TorusGeometry(r, 0.012, 4, low ? 64 : 112)
      .rotateX(-Math.PI / 2)
      .translate(0, h, 0)
      .toNonIndexed()
  dark.push(disk(1.91, 0, -0.055, 1.96), disk(2, 0.05, -0.3, 0.14), disk(1.76, 0.02, -0.018, 0.12))
  satin.push(disk(1.86, 1.75, 0, 0.086), disk(1.93, 1.82, -0.225, 0.07), disk(1.74, 1.63, -0.007, 0.06))
  inset.push(disk(1.64, 0.01, 0.004, 0.06))
  const pieces = low ? 20 : 32
  for (let i = 0; i < pieces; i++) {
    const a = (tau * i) / pieces
    satin.push(disk(1.986, 1.9, -0.113, 0.124, a, tau / pieces - 0.02, 4))
    if (i % 2 === 0) emit.push(disk(1.959, 1.88, -0.265, 0.059, a, (tau / pieces) * 1.9, 8))
  }
  for (let i = 0; i < 88; i++) {
    const a = (i / 88) * tau
    inset.push(disk(1.835, i % 4 === 0 ? 1.751 : 1.777, 0.004, 0.05, a, 0.012, 1))
  }
  // A machined skirt under each instrument, with a second recessed collar.
  if (!low) {
    for (let i=0; i<56; i++) {
      const a=i*tau/56
      satin.push(disk(1.931,1.844,-0.51,0.82,a,0.026,2))
    }
    satin.push(disk(1.961,1.88,-1.31,0.06), disk(1.953,1.77,-1.59,0.08))
  }
  combine(group, dark, flat('#171e24', 0.66, 0.32))
  combine(group, satin, flat('#ab9c89', 0.83, 0.25))
  combine(group, inset, flat('#28373e', 0.63, 0.265))
  const bars = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })
  combine(group, emit, bars)
  const lines = mergeGeometries([ring(1.65, 0.022), ring(1.935, -0.07), ring(1.975, -0.47)])
  group.add(new T.Mesh(lines, bars))
  const shadow = new T.Mesh(
    new T.PlaneGeometry(3.21, 3.21).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 v;void main(){gl_FragColor=vec4(0.,0.,.01,.92*(1.-smoothstep(.05,.5,length(v-.5))));}',
    }),
  )
  shadow.position.y = 0.018
  group.add(shadow)
  return { group, bars }
}
export function engineDeck(low: boolean) {
  const group = new T.Group()
  const platform = pedestal(low)
  platform.group.scale.setScalar(1.34)
  platform.group.position.y = 0.18
  group.add(platform.group)
  const led = platform.bars
  const matte = new T.MeshStandardMaterial({ color: steel, roughness: 0.31, metalness: 0.8 })
  const blades = [],
    inlays = []
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * tau
    blades.push(disk(2.26, 1.67, 0.315, 0.16, a, 0.16, 4))
    if (i % 3 !== 0) inlays.push(disk(2.19, 2.1, 0.328, 0.04, a, 0.16, 4))
    if (i % 3 === 0) blades.push(disk(1.69, 1.38, 0.49, 0.3, a, 0.47, 8))
  }
  blades.push(disk(1.22, 0.91, 0.64, 0.53), disk(0.84, 0.6, 0.78, 0.62))
  inlays.push(disk(1.25, 1.21, 0.61, 0.09), disk(1.4, 1.29, 0.43, 0.09), disk(0.91, 0.82, 0.67, 0.06))
  const disks = combine(group, blades, matte)
  const bands = combine(group, inlays, led)
  const beam = new T.Mesh(
    new T.CylinderGeometry(0.24, 0.68, 3.43, 40, 1, true),
    new T.ShaderMaterial({
      uniforms: { t: { value: 0 }, ink: { value: led.color } },
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader:
        'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 v;uniform float t;uniform vec3 ink;void main(){float ray=pow(max(0.,sin(138.23*v.x+t+.7*sin(v.x*25.13))),13.);gl_FragColor=vec4(ink,(.045+.25*ray+.22*pow(1.-v.y,3.))*(1.-smoothstep(.66,1.,v.y)));}',
    }),
  )
  beam.position.y = 2.374
  group.add(beam)
  const spin = new T.Group()
  const node = new T.Mesh(new T.TorusGeometry(2.975, 0.014, 5, 120), led)
  node.rotation.x = 1.57
  spin.add(node)
  const plate = []
  for (let i = 0; i < 24; i++) plate.push(disk(3.25, 3.05, 0.076, 0.085, (tau * i) / 24, 0.226, 5))
  combine(spin, plate, matte)
  spin.position.y = -0.65
  group.add(spin)
  const steelwork = [],
    rails = []
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * tau
    steelwork.push(disk(8.54, 8.35, -1.7, 0.45, a, 0.37, 8), disk(8.75, 8.58, -1.56, 0.23, a, 0.36, 9))
    rails.push(disk(8.65, 8.61, -1.539, 0.062, a, 0.323, 8))
  }
  combine(group, steelwork, matte)
  combine(group, rails, new T.MeshBasicMaterial({ color: 0x557c9c }))
  return {
    group,
    update(t: number, alert: number) {
      const a = 0.06 * t
      disks.rotation.y = bands.rotation.y = a
      spin.rotation.y = -a * 1.8
      beam.material.uniforms.t.value = t
      led.color.set('#65e7ff').lerp(new T.Color('#ff5431'), alert)
    },
    dispose: () => dispose(group),
  }
}
export function glowMap() {
  const cv = document.createElement('canvas')
  cv.width = cv.height = 128
  const ctx = cv.getContext('2d')!,
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(0.14, '#ffffffac')
  g.addColorStop(0.38, '#ffffff44')
  g.addColorStop(0.78, '#ffffff08')
  g.addColorStop(1, '#ffffff00')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(cv)
}
export function halo(
  root: T.Object3D,
  map: T.Texture,
  c: string,
  size: number,
  at: T.Vector3,
  opacity: number,
) {
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map,
      color: c,
      depthWrite: false,
      transparent: true,
      opacity,
      blending: T.AdditiveBlending,
      toneMapped: false,
    }),
  )
  sprite.scale.setScalar(size)
  sprite.position.copy(at)
  root.add(sprite)
  return sprite
}
