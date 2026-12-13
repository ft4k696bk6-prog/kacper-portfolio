import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { architecture } from './knowledge'

type Params = { motion: boolean; active: number; blocked: number; pending: boolean }
const nodes = architecture()
const lime = 0xc6ed3e,
  red = 0xff8050,
  amber = 0xffbf5b
const V = T.Vector3
const stride = 10
const sides = 0.76,
  elevation = Math.sqrt(1 - sides * sides)
const palettes = { chrome: 0x9ca5ac, body: 0x343a42, glass: 0x171b21, trim: 0x666d77, brass: 0xa89773 }
export function startGraph(parent: HTMLDivElement, grid: HTMLDivElement, quality: string) {
  const cheap = quality === 'Performance'
  const canvas = document.createElement('canvas')
  const attrs = { alpha: true, antialias: !cheap }
  const context = canvas.getContext('webgl2', attrs) as WebGL2RenderingContext | null
  if (!context) throw new Error('No WebGL 2 context')
  const renderer = new T.WebGLRenderer({ canvas, context, ...attrs })
  parent.replaceChildren(renderer.domElement)
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 160)
  camera.position.set(0, 70 * sides, 70 * elevation)
  camera.lookAt(0, 0, 0)
  const environment = new RoomEnvironment()
  const gen = new T.PMREMGenerator(renderer)
  const map = gen.fromScene(environment, 0.03)
  environment.dispose()
  gen.dispose()
  scene.environment = map.texture
  scene.environmentIntensity = 1.35
  const sun = new T.DirectionalLight(0xfff9dd, 1.8)
  sun.position.set(-5, 9, 7)
  const rim = new T.DirectionalLight(0xc3e6ff, 2.1)
  rim.position.set(5, 3, -8)
  scene.add(sun, rim)
  const plate = new RoundedBoxGeometry(7.05, 0.48, 5, 2, 0.16)
  const metal = new T.MeshStandardMaterial({ roughness: 0.26, metalness: 0.86 })
  const epoxy = new T.MeshStandardMaterial({ roughness: 0.37, metalness: 0.43 })
  const lineMaterial = new T.MeshBasicMaterial()
  const box = new T.BoxGeometry()
  const batches = [
    new T.InstancedMesh(plate, metal, 48),
    new T.InstancedMesh(plate, epoxy, 48),
    new T.InstancedMesh(box, metal, 1200),
    new T.InstancedMesh(box, lineMaterial, 180),
  ]
  for (const batch of batches) {
    batch.frustumCulled = false
    scene.add(batch)
  }
  const chips = nodes.map(() => new V())
  const group = new T.Group()
  scene.add(group)
  let params: Params = { motion: false, active: 0, blocked: -1, pending: false }
  let frame = 0,
    size = 1,
    ready = false
  const dummy = new T.Object3D(),
    col = new T.Color()
  const drawPins = () => {
    for (const batch of batches) batch.count = 0
    const base = new T.Object3D()
    for (const [i, p] of chips.entries()) {
      const accent =
        params.blocked === i
          ? red
          : i === 10 && params.pending
            ? amber
            : i === params.active
              ? lime
              : 0x81b3c0
      base.position.copy(p)
      base.rotation.y = 0.18
      base.scale.setScalar(size)
      base.updateMatrixWorld()
      function put(
        idx: number,
        tint: number,
        x: number,
        y: number,
        z: number,
        w: number,
        h: number,
        d: number,
      ) {
        dummy.position.set(x, y, z)
        dummy.scale.set(w, h, d)
        dummy.updateMatrix()
        const batch = batches[idx]
        batch.setMatrixAt(batch.count, dummy.matrix.premultiply(base.matrixWorld))
        batch.setColorAt(batch.count++, col.setHex(tint))
      }
      put(1, 0x11151c, 0, 0.1, 0, 1.13, 1.3, 1.13)
      put(0, palettes.trim, 0, 0.39, 0, 1.06, 0.7, 1.05)
      put(1, palettes.glass, 0, 0.6, 0, 1, 0.65, 1)
      put(0, palettes.chrome, 0, 0.82, 0, 0.92, 0.6, 0.92)
      put(1, palettes.body, 0, 0.98, 0, 0.87, 0.3, 0.86)
      put(0, palettes.trim, 0, 1.09, 0, 0.84, 0.29, 0.82)
      for (const sign of [-1, 1]) {
        for (let j = 0; j < 12; j++) {
          put(2, palettes.brass, 0.54 * (j - 5.5), 0.25, sign * 2.99, 0.23, 0.17, 0.94)
        }
        for (let j = 0; j < 9; j++) {
          put(2, palettes.chrome, 4.07 * sign, 0.28, (j - 4) * 0.51, 0.85, 0.14, 0.21)
        }
        for (let j = 0; j < 4; j++)
          put(2, palettes.glass, sign * 2.52, 1.18, 0.27 * (j - 1.5), 0.53, 0.1, 0.093)
        put(3, accent, 0, 0.63, 2.52 * sign, 5.9, 0.1, 0.045)
        put(3, accent, sign * 3.35, 0.86, 0, 0.08, 0.07, 3.54)
        put(3, accent, 0, 1.19, sign * 1.95, 4.95, 0.07, 0.07)
      }
      for (let j = 0; j < 3; j++)
        put(3, j === 0 ? accent : 0x8b96a1, 2.45 - j * 0.43, 1.2, 1.56, 0.22, 0.07, 0.16)
    }
    for (const batch of batches) {
      batch.instanceMatrix.needsUpdate = true
      if (batch.instanceColor) batch.instanceColor.needsUpdate = true
    }
  }
  const dot = new T.SphereGeometry(0.16, 8, 6)
  const pulse = new T.MeshBasicMaterial({ color: lime })
  const flows: { curve: T.CubicBezierCurve3; packet: T.Mesh }[] = []
  const clear = () => {
    flows.length = 0
    group.children.forEach((o) => {
      if (o instanceof T.Mesh && o.geometry !== dot) {
        o.geometry.dispose()
        o.material.dispose()
      }
    })
    group.clear()
  }
  function paths() {
    clear()
    const seen = new Set<string>()
    for (const [i, node] of nodes.entries())
      for (const id of node.links) {
        const j = nodes.findIndex((n) => n.id === id)
        const active = i === params.active || j === params.active
        const key = [i, j].sort().join(',')
        if (seen.has(key)) continue
        seen.add(key)
        const from = chips[i].clone(),
          to = chips[j].clone()
        const broken = params.blocked === i || params.blocked === j
        const start = from.clone().lerp(to, 0.3)
        const end = from.clone().lerp(to, 0.7)
        const height = active ? from.distanceTo(to) * 0.24 : 0
        start.y = end.y = height
        const curve = new T.CubicBezierCurve3(from, start, end, to)
        const colour = broken ? red : active ? lime : 0x89b2bf
        const cable = new T.Mesh(
          new T.TubeGeometry(curve, 24, active ? 0.052 : 0.035, 5, false),
          new T.MeshBasicMaterial({
            color: colour,
            transparent: true,
            opacity: active ? 0.77 : broken ? 0.55 : 0.29,
          }),
        )
        group.add(cable)
        if (active && !broken) {
          const packet = new T.Mesh(dot, pulse)
          group.add(packet)
          flows.push({ curve, packet })
        }
      }
  }
  let previous = 0
  function render(now = 0) {
    cancelAnimationFrame(frame)
    if (!ready || document.hidden || context?.isContextLost()) return
    if (!now || now - previous > 30) {
      previous = now
      flows.forEach(({ curve, packet }, index) => {
        curve.getPoint((now * 0.00037 + index * 0.287 + 0.32) % 1, packet.position)
        packet.scale.setScalar(1.3)
      })
      renderer.render(scene, camera)
    }
    if (params.motion && flows.length) frame = requestAnimationFrame(render)
  }
  function layout() {
    const w = parent.clientWidth,
      h = parent.clientHeight
    ready = w > 0 && h > 0
    if (!ready) return
    const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length === 3 ? 3 : 4
    const rows = 12 / columns
    const span = columns * stride,
      depth = (span * h) / w
    camera.left = -span / 2
    camera.right = span / 2
    camera.top = depth / 2
    camera.bottom = -depth / 2
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(cheap ? 1 : quality === 'Ultra' ? 2 : 1.55, devicePixelRatio))
    renderer.setSize(w, h, false)
    size = Math.min(0.99, depth / (rows * 7.6))
    chips.forEach((v, i) =>
      v.set(
        stride * ((i % columns) - (columns - 1) / 2),
        0,
        ((depth / rows) * (Math.floor(i / columns) - (rows - 1) / 2) + size * 0.58) / sides,
      ),
    )
    drawPins()
    paths()
    render()
  }
  const observer = new ResizeObserver(layout)
  observer.observe(parent)
  function resume() {
    render()
  }
  canvas.addEventListener('webglcontextrestored', layout)
  document.addEventListener('visibilitychange', resume)
  return {
    update(next: Params) {
      params = next
      layout()
    },
    dispose() {
      observer.disconnect()
      canvas.removeEventListener('webglcontextrestored', layout)
      document.removeEventListener('visibilitychange', resume)
      cancelAnimationFrame(frame)
      clear()
      batches.forEach((b) => b.dispose())
      for (const item of [plate, metal, epoxy, lineMaterial, box, dot, pulse, map]) item.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    },
  }
}
