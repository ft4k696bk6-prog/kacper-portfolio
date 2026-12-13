import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { devices, shade, type Config, type Frame } from './engine'
import type { View } from './campaign'
export type XYZ = [number, number, number]
type Anchors = Record<string, XYZ>
const vect = (p: XYZ) => new T.Vector3(...p)
function panelsMap() {
  const c = document.createElement('canvas')
  c.width = 640
  c.height = 400
  const a = c.getContext('2d')!
  a.fillStyle = '#8897a5'
  a.fillRect(0, 0, 640, 400)
  for (let row = 0; row < 6; row++)
    for (let col = 0; col < 10; col++) {
      let x = 4 + col * 63.3,
        y = 4 + row * 65.6
      a.fillStyle = (row + col) % 3 === 1 ? '#19334c' : '#152b44'
      a.beginPath()
      a.roundRect(x, y, 62, 64, 5)
      a.fill()
      a.fillStyle = '#455a694a'
      for (let j = 2; j < 62; j += 2) a.fillRect(x + 1, y + j, 60, 1)
      a.fillStyle = '#7898ae'
      for (let j = 10; j < 62; j += 21) a.fillRect(x + j, y, 1, 63)
    }
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export function equipment(s: T.Scene, anchors: Anchors, low: boolean, dirty: () => void) {
  let alive = true
  const kit = new T.Group()
  s.add(kit)
  const subs: Record<string, T.Group> = {}
  const box = new T.BoxGeometry()
  const mat = (color: number, metalness = 0.2, roughness = 0.42) =>
    new T.MeshStandardMaterial({ color, metalness, roughness })
  const pearl = mat(0xe4e8e7),
    alum = mat(0xa6a7a5, 0.72, 0.24),
    black = mat(0x171c22, 0.28, 0.33),
    rubber = mat(0x090b0d),
    gray = mat(0x42464b)
  const lit = new T.MeshBasicMaterial({ color: 0x7ff5aa }),
    red = new T.MeshBasicMaterial({ color: 0xff762e })
  const part = (parent: T.Object3D, p: XYZ, dim: XYZ, m: T.Material, r = 0) => {
    const o = new T.Mesh(r ? new RoundedBoxGeometry(...dim, 2, r) : box, m)
    if (!r) o.scale.set(...dim)
    o.position.set(...p)
    o.castShadow = o.receiveShadow = true
    parent.add(o)
    return o
  }
  const displays: Array<(f: Frame) => void> = []
  for (const id of ['meter', 'inverter', 'battery', 'ev']) {
    const g = new T.Group()
    g.userData.hit = id
    g.position.set(...anchors[id])
    subs[id] = g
    kit.add(g)
    if (id === 'battery') continue
    const w = id === 'ev' ? 0.48 : id === 'inverter' ? 0.75 : 0.54
    part(g, [0, 0, -0.074], [w + 0.03, 0.92, 0.16], gray, 0.034)
    part(g, [0, 0, 0.052], [w, 0.88, 0.18], pearl, 0.048)
    part(g, [0, 0.08, 0.14], [w * 0.77, 0.24, 0.046], black, 0.02)
    // Local live displays, redrawn only when their reading actually changes.
    const canvas = document.createElement('canvas')
    canvas.width = 320
    canvas.height = 132
    const screen = new T.CanvasTexture(canvas)
    screen.colorSpace = T.SRGBColorSpace
    const pen = canvas.getContext('2d')!
    const readout = new T.Mesh(
      new T.PlaneGeometry(w * 0.7, 0.184),
      new T.MeshBasicMaterial({ map: screen, toneMapped: false }),
    )
    readout.position.set(0, 0.08, 0.168)
    g.add(readout)
    let previous = ''
    displays.push((f) => {
      const live = f.online || f.island
      const value = (id === 'meter' ? f.grid : id === 'ev' ? f.ev : f.pv).toFixed(2)
      const key = live ? value : '—'
      if (previous === key) return
      previous = key
      pen.fillStyle = '#0c191d'
      pen.fillRect(0, 0, 320, 132)
      pen.fillStyle = live ? '#aaf4c5' : '#e99452'
      pen.font = 'bold 30px monospace'
      pen.fillText(id === 'meter' ? 'GRID' : id === 'inverter' ? 'PV  /  AC' : 'EV', 12, 34)
      pen.fillRect(283, 12, 23, 23)
      pen.font = 'bold 63px monospace'
      pen.fillText(key, 12, 107)
      pen.font = '32px monospace'
      pen.fillText('kW', 259, 105)
      screen.needsUpdate = true
    })
    for (let i = 0; i < 5; i++) part(g, [0, -0.196 - i * 0.027, 0.145], [w * 0.42, 0.009, 0.009], gray)
    for (const z of [-1, 1]) part(g, [z * w * 0.4, 0.37, 0.141], [0.024, 0.024, 0.01], alum)

    for (const z of [-1, 1]) part(g, [z * w * 0.27, -0.67, -0.028], [0.036, 0.55, 0.036], black)
    if (id === 'meter') {
      anchors.panel = [3.6, 0.81, -4.32]
      part(g, [0, -0.85, 0.02], [w, 0.55, 0.19], pearl, 0.02).userData.hit = 'panel'
      for (let i = 0; i < 6; i++)
        part(g, [-0.17 + i * 0.068, -0.81, 0.123], [0.051, 0.15, 0.03], i === 0 ? red : gray).userData.hit =
          'panel'
    }
  }
  const bat = subs.battery
  part(bat, [0, 0.045, -0.012], [1.33, 2, 0.495], black, 0.045)
  for (let i = 0; i < 2; i++) part(bat, [(i - 0.5) * 1.24, 0.05, 0], [0.12, 2.01, 0.54], pearl, 0.022)
  const fills = Array.from({ length: 8 }, (_, i) => {
    const y = -0.747 + i * 0.207
    part(bat, [0, y, 0.255], [1.1, 0.19, 0.076], gray, 0.015)
    part(bat, [0, y, 0.298], [0.98, 0.12, 0.02], rubber)
    return part(bat, [0, y, 0.314], [1, 0.092, 0.02], lit)
  })
  for (const side of [-0.62, 0.62])
    for (const y of [-0.86, 0, 0.92]) part(bat, [side, 0.05 + y, 0.271], [0.035, 0.035, 0.01], alum)
  const front = part(bat, [0, 0.055, 0.363], [1.19, 1.987, 0.068], pearl, 0.025)
  const tag = part(bat, [0, 0.91, 0.407], [0.72, 0.035, 0.01], lit)
  const ev = new T.Group()
  s.add(ev)
  ev.userData.hit = 'ev'
  ev.position.set(5.75, 0.12, -0.9)
  ev.rotation.y = Math.PI / 2
  let car: import('../star/vehicle').VehicleSettings | undefined,
    release: (() => void) | undefined,
    started = false
  const cord = new T.Mesh(
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        [
          [7.43, 1.13, -4.26],
          [7.54, 0.26, -3.67],
          [7.14, 0.18, -1.96],
          [6.8, 0.88, -2.36],
        ].map((p) => vect(p as XYZ)),
      ),
      22,
      0.034,
      6,
      false,
    ),
    rubber,
  )
  cord.userData.hit = 'ev'
  kit.add(cord)
  const modules = new T.Group()
  s.add(modules)
  anchors.pv = [-2.5, 4.35, -1.5]
  const matrix = new T.Object3D()
  const panelMat = new T.MeshPhysicalMaterial({
    color: 0xffffff,
    map: panelsMap(),
    metalness: 0.29,
    roughness: 0.27,
    clearcoat: low ? 0 : 0.65,
    clearcoatRoughness: 0.22,
  })
  const array = (size: XYZ, mt: T.Material) => {
    const m = new T.InstancedMesh(new T.BoxGeometry(...size), mt, 18)
    m.frustumCulled = false
    m.receiveShadow = true
    m.castShadow = true
    modules.add(m)
    return m
  }
  const cells = array([1.62, 0.04, 1.1], panelMat),
    frames = array([1.68, 0.072, 1.16], alum)
  const empty = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.35,
    color: 0x24454c,
    depthWrite: false,
  })
  const grid = array([1.66, 0.018, 1.16], empty)
  grid.castShadow = false
  const edge = new T.EdgesGeometry(grid.geometry)
  const outlines = new T.Group()
  modules.add(outlines)
  const rim = new T.LineBasicMaterial({ color: 0x99ffce, transparent: true, opacity: 0.91 }),
    bad = new T.LineBasicMaterial({ color: 0xffad59 })
  const position = (i: number): XYZ => [-6.89 + (i % 6) * 1.751, 3.862, -3.65 + Math.floor(i / 6) * 2.12]
  for (let i = 0; i < 18; i++) {
    const p = position(i)
    const line = new T.LineSegments(edge, shade(i) > 0 ? bad : rim)
    line.position.set(...p)
    outlines.add(line)
    grid.setMatrixAt(i, new T.Matrix4().makeTranslation(...p))
  }
  grid.userData.tiles = Array.from({ length: 18 }, (_, i) => i)
  cells.userData.hit = frames.userData.hit = 'pv'
  grid.userData.hit = 'pv'
  let last = ''
  const update = (
    c: Config,
    f: Frame,
    cut: number,
    view: View,
    evShow: boolean,
    spread: number,
    design: boolean,
  ) => {
    for (const display of displays) display(f)
    if (evShow && !started) {
      started = true
      import('../star/vehicle').then(({ createVehicle }) => {
        if (!alive) return
        const v = createVehicle(dirty, () => {}, true)
        car = { lights: false, explode: 0, hood: 0, doors: 0, technical: false, paint: '#e3e5ea' }
        v.update(car)
        ev.add(v.root)
        release = v.dispose
      }).catch(() => {
        // The EV is optional. The energy simulation still works without its model.
      })
    }
    ev.visible = evShow && view !== 'battery' && view !== 'xray'
    cord.visible = ev.visible && c.ev
    subs.ev.visible = evShow
    subs.inverter.visible = c.panels.length > 0 || design
    bat.visible = c.capacity > 0 || view === 'battery'
    front.position.x = tag.position.x = spread * -1.23
    front.visible = tag.visible = spread < 0.78
    for (const [i, m] of fills.entries()) {
      const p = T.MathUtils.clamp((f.soc / Math.max(1, c.capacity)) * 8 - i, 0, 1)
      m.scale.x = 0.93 * p
      m.position.x = -0.465 * (1 - p)
      m.visible = p > 0
    }
    modules.visible = cut < 0.65
    modules.position.y = 2 * cut
    grid.visible = outlines.visible = design
    const sig = [c.panels, c.tilt, c.direction, f.hour].join('|')
    if (last === sig) return
    last = sig
    cells.count = frames.count = c.panels.length
    cells.userData.tiles = frames.userData.tiles = c.panels
    for (const [k, i] of c.panels.entries()) {
      matrix.position.set(...position(i))
      const tilt = (c.tilt * Math.PI) / 180
      matrix.position.y += (c.direction === 'S' ? 0.6 : 0.86) * Math.sin(tilt) + 0.015
      matrix.rotation.set(
        c.direction === 'S' ? tilt : 0,
        0,
        c.direction === 'S' ? 0 : c.direction === 'W' ? -tilt : tilt,
      )
      matrix.updateMatrix()
      frames.setMatrixAt(k, matrix.matrix)
      matrix.translateY(0.054)
      matrix.updateMatrix()
      cells.setMatrixAt(k, matrix.matrix)
      cells.setColorAt(k, new T.Color().setScalar(1 - 0.7 * shade(i, f.hour)))
    }
    frames.instanceMatrix.needsUpdate = cells.instanceMatrix.needsUpdate = true
    if (cells.instanceColor) cells.instanceColor.needsUpdate = true
    cells.boundingSphere = frames.boundingSphere = null
  }
  return {
    update,
    dispose: () => {
      alive = false
      release?.()
    },
  }
}

export function link(parent: T.Object3D, path: XYZ[], color: number, thickness = 0.036) {
  const curve = new T.CatmullRomCurve3(path.map(vect), false, 'catmullrom', 0.16)
  const uniforms = {
    t: { value: 0 },
    p: { value: 1 },
    tint: { value: new T.Color(color) },
    len: { value: curve.getLength() },
  }
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float t,p,len;uniform vec3 tint; varying vec2 v;
   void main(){
    float phase=fract(v.x*len*.29*sign(p)-t*(.26+min(abs(p),8.)*.093));
    float glow=smoothstep(.71,.99,phase);
    gl_FragColor=vec4(mix(tint,vec3(1.),glow*.91),.49+.51*glow);
    #include <colorspace_fragment>
   }`,
  })
  const strand = new T.Mesh(
    new T.TubeGeometry(curve, Math.max(20, path.length * 10), thickness, 6, false),
    material,
  )
  strand.renderOrder = 3
  parent.add(strand)
  return (power: number, time: number) => {
    strand.visible = Math.abs(power) > 0.0001
    uniforms.t.value = time
    uniforms.p.value = power
  }
}

export function flows(s: T.Scene, a: Anchors) {
  const g = new T.Group()
  s.add(g)
  a.grid = [15.9, 1.65, 6.8]
  a.loads = [-2, 1.15, 0.6]
  a.ems = a.inverter
  const amber = 0xffbb58,
    mint = 0x5dff9d,
    ice = 0x64dfff
  const mains = link(
    g,
    [
      a.grid,
      [14.8, 0.56, 6.8],
      [9.2, 0.56, 6.8],
      [8.17, 0.57, 6.35],
      [7.83, 0.56, 3.55],
      [7.32, 0.56, 3.2],
      [3.85, 0.56, 3.2],
      [3.51, 0.56, 2.72],
      [3.57, 0.49, -3.65],
      a.meter,
    ],
    amber,
    0.076,
  )
  const layout = devices.map((id, i) =>
    link(
      g,
      [a.meter, [3.55, 0.31, -2.63], [2.7, 0.32, -1.3 + i * 0.25], [a[id][0], 0.33, -1.3 + i * 0.25], a[id]],
      ice,
      0.035,
    ),
  )
  const ac = link(g, [a.inverter, [4.47, 1.42, -3.94], [3.71, 1.42, -3.94], a.meter], mint, 0.04)
  const storage = link(g, [a.inverter, [4.65, 0.58, -3.65], [5.94, 0.52, -3.66], a.battery], mint, 0.045)
  const charging = link(g, [a.inverter, [4.58, 2.39, -3.7], [7.47, 2.39, -3.7], a.ev], ice, 0.03)
  const solar = link(
    g,
    [[-2.65, 4.5, -1.4], [2.25, 4.53, -1.4], [2.72, 4.18, -1.4], [2.7, 3.87, -3.94], a.inverter],
    mint,
    0.057,
  )
  const riser = link(g, [[4.55, 2.82, -4.21], a.inverter], mint, 0.032)
  const farm = link(
    g,
    [[33, 2, -43], [21, 1, -34], [16.4, 8, -25], [16.4, 8, -9], [16.4, 8, 7], a.grid],
    mint,
    0.084,
  )
  return (f: Frame, t: number, v: View, active: boolean) => {
    g.visible = active
    mains(f.grid, t)
    layout.forEach((cb, i) => cb(['xray', 'cut'].includes(v) ? f.served[devices[i]] : 0, t))
    storage(f.charge - f.discharge, t)
    charging(f.ev, t)
    const raised = ['xray', 'cut', 'ev', 'battery'].includes(v)
    ac(f.pv + f.discharge - f.charge - f.ev, t)
    solar(raised ? 0 : f.pv, t)
    riser(raised ? f.pv : 0, t)
    farm(v === 'wide' || v === 'industry' ? (f.online ? f.sun * 4 : 0) : 0, t)
  }
}
