import * as T from 'three'
import { projects, technologies, nameFor, tx, norm } from './registry'

type Options = {
  project: string
  tech: string
  category: string
  query: string
  en: boolean
  low: boolean
  projectMode: boolean
}
type Star = { key: string; label: string; at: T.Vector3 }
const V = T.Vector3,
  TAU = 2 * Math.PI
const mint = '#64ffda',
  iris = '#97a3ff'
const color = (s: Star) => (s.key.startsWith('p:') ? mint : iris)

// The diagram is bipartite: no inferred connections between siblings.
// Re-rooting on either type only changes its layout and which edges are lit.
export function makeGalaxy({ project, tech, category, query, en, low, projectMode }: Options) {
  const group = new T.Group()
  const nodes = new Map<string, Star>()
  const links: [Star, Star][] = []
  const textures = new Set<T.Texture>()
  const add = (key: string, label: string) => {
    const s = { key, label, at: new V() }
    nodes.set(key, s)
    return s
  }
  const filtered = technologies.filter(
    (t) => (!category || category === t.family) && norm(tx(t.label, en)).includes(norm(query)),
  )
  const focusTech = filtered.find((t) => t.id === tech)
  const focusProject = projects.find((p) => p.id === project) ?? projects[0]
  const limited = Boolean(category || norm(query))
  for (const p of projects)
    if (!limited || (!focusTech && p === focusProject) || filtered.some((t) => t.projects.includes(p)))
      add('p:' + p.id, nameFor(p, en))
  for (const t of filtered) {
    const b = add('t:' + t.id, tx(t.label, en))
    for (const p of t.projects) links.push([nodes.get('p:' + p.id)!, b])
  }
  const root = nodes.get(focusTech ? 't:' + tech : 'p:' + focusProject.id)!
  const direct: Star[] = [],
    far: Star[] = []
  for (const s of nodes.values())
    if (s !== root)
      (links.some(([a, b]) => (a === root && b === s) || (b === root && a === s)) ? direct : far).push(s)
  const count = direct.length
  const radius = projectMode ? 2.99 : 2.48
  direct.forEach((s, i) => {
    const a = ((i + (count % 2 === 0 ? 0.5 : 0)) * TAU) / count + (count === 1 ? Math.PI / 2 : 0)
    s.at.set(
      Math.sin(a) * radius * 0.97,
      count <= 2 ? 0 : Math.cos(a) * radius + 0.12,
      Math.cos(a * 2 + 0.6) * 0.32,
    )
  })
  const captions: T.Sprite[] = []
  caption(root, true)
  direct.forEach((s) => caption(s, false))
  // Depth and alternating tracks keep adjacent peripheral nodes distinct.
  far.forEach((s, i) => {
    const a = (TAU * (i + 0.33)) / far.length
    const z = 0.88 * Math.cos(3 * a - 0.43) - 0.35
    let radius = 3.61 + 0.19 * (i % 2 === 0 ? -1 : 1)
    // Keep peripheral picks out of labels at the default camera position.
    for (const text of captions) {
      const size = 13 / (13 - text.position.z)
      const x = (text.position.x + (0.5 - text.center.x) * text.scale.x) * size
      const y = (text.position.y + (0.5 - text.center.y) * text.scale.y) * size
      const width = text.scale.x * text.userData.halfWidth * size + 0.16
      const height = text.scale.y * 0.19 * size + 0.16
      while (
        radius < 3.96 &&
        Math.abs(radius * Math.cos(a) - x) < width &&
        Math.abs(radius * Math.sin(a) - y) < height
      )
        radius += 0.08
    }
    const r = radius * (1 - z / 13)
    s.at.set(r * Math.cos(a), r * Math.sin(a), z)
  })
  function texture(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    paint(canvas.getContext('2d')!)
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    textures.add(tex)
    return tex
  }
  function sprite(map: T.Texture, p: T.Vector3, w: number, h: number, key = '', order = 0) {
    const material = new T.SpriteMaterial({ map, depthWrite: false, depthTest: false, toneMapped: false })
    const obj = new T.Sprite(material)
    obj.position.copy(p)
    obj.scale.set(w, h, 1)
    obj.renderOrder = order
    obj.userData.key = key
    group.add(obj)
    return obj
  }
  function caption(s: Star, primary: boolean) {
    const font = primary ? 71 : 64
    let width = 0
    const map = texture(1024, 176, (c) => {
      c.font = '600 ' + font + 'px "Inter Variable", Arial, sans-serif'
      width = c.measureText(s.label).width
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.shadowColor = '#030812'
      c.shadowBlur = 22
      c.lineJoin = 'round'
      c.lineWidth = 14
      c.strokeStyle = '#040d1eee'
      c.strokeText(s.label, 512, 90, 980)
      c.fillStyle = primary ? '#ffffff' : '#eaf6ff'
      c.fillText(s.label, 512, 90, 980)
    })
    const max = primary ? 2.56 : Math.min(count >= 8 ? 2.13 : 2.68, (4.27 - Math.abs(s.at.x)) * 2)
    const scale = Math.min((primary ? 0.366 : low ? 0.296 : 0.245) / font, max / Math.min(980, width))
    const text = sprite(map, s.at, 1024 * scale, 176 * scale, s.key, 8)
    text.center.y = primary ? 0.5 + 0.97 / text.scale.y : 0.5 + (0.255 + font * scale * 0.49) / text.scale.y
    if (!primary && Math.abs(s.at.y) > radius * 0.75 && Math.abs(s.at.x) > 0.1) {
      // Move the inner end of a long name away from its opposite neighbour.
      const offset = Math.max(0, Math.min(980, width) * scale * 0.5 + 0.1 - Math.abs(s.at.x))
      text.center.x -= (Math.sign(s.at.x) * offset) / text.scale.x
    }
    if (!primary && !projectMode && s.at.y < -0.01 && Math.abs(s.at.x) > 1.4) {
      const offset = Math.min(0.33, Math.max(0, Math.min(980, width) * scale * 0.5 + Math.abs(s.at.x) - 2.94))
      text.center.x += (Math.sign(s.at.x) * offset) / text.scale.x
    }
    text.userData.halfWidth = Math.min(980, width) / 2048
    captions.push(text)
  }
  // Background dust is not part of the graph or its picking targets.
  let seed = 16079
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const dust: number[] = [],
    shades: number[] = []
  for (let i = 0; i < (low ? 3300 : 8700); i++) {
    const a = TAU * random(),
      r = 5 + 26 * random()
    const z = random() * 2 - 1,
      span = Math.sqrt(1 - z * z) * r
    dust.push(Math.cos(a) * span, Math.sin(a) * span, z * r)
    const b = 0.06 + 0.75 * random() ** 6
    shades.push(b * 0.62, b * 0.83, b)
  }
  const field = new T.BufferGeometry()
  field.setAttribute('position', new T.Float32BufferAttribute(dust, 3))
  field.setAttribute('color', new T.Float32BufferAttribute(shades, 3))
  const stars = new T.Points(
    field,
    new T.PointsMaterial({
      vertexColors: true,
      size: 1.38,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      toneMapped: false,
    }),
  )
  stars.renderOrder = -2
  group.add(stars)
  const glow = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [a, b] of [
      [0, 1],
      [0.14, 0.6],
      [0.48, 0.21],
      [1, 0],
    ])
      g.addColorStop(a, 'rgba(255,255,255,' + b + ')')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  for (const [x, y, tint] of [
    [-2, -0.6, '#163960'],
    [2, 1.2, '#30376e'],
    [0, 0, '#125556'],
  ] as const) {
    const nebula = sprite(glow, new V(x, y, -1), 13, 10, '', -3)
    nebula.material.color.set(tint)
    nebula.material.opacity = 0.58
    nebula.material.blending = T.AdditiveBlending
  }
  const orbital = new T.Group()
  group.add(orbital)
  const inner: number[] = [],
    outer: number[] = [],
    rings: number[] = [],
    ticks: number[] = []
  function line(points: number[], a: T.Vector3, b: T.Vector3) {
    points.push(a.x, a.y, a.z, b.x, b.y, b.z)
  }
  function arc(list: number[], r: number, start: number, len: number, center = new V(), scale = 1) {
    const n = Math.ceil(31 * len)
    const pt = (a: number) => new V(r * Math.cos(a) * scale, r * Math.sin(a), 0).add(center)
    for (let i = 0; i < n; i++) line(list, pt(start + (len * i) / n), pt(start + (len * (i + 1)) / n))
  }
  function draw(points: number[], color: string, opacity: number, parent: T.Object3D = group) {
    if (!points.length) return
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    const lines = new T.LineSegments(
      geometry,
      new T.LineBasicMaterial({
        transparent: true,
        opacity,
        color,
        toneMapped: false,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    parent.add(lines)
  }
  const paths: T.QuadraticBezierCurve3[] = []
  for (const [a, b] of links) {
    const active = a === root || b === root
    if (projectMode && !active) continue
    const start = a.at,
      end = b.at
    const middle = start.clone().lerp(end, 0.5)
    const diff = end.clone().sub(start)
    middle.addScaledVector(new V(-diff.y, diff.x, active ? 0.85 : 2), active ? 0.13 : 0.19)
    const curve = new T.QuadraticBezierCurve3(start, middle, end)
    if (active) paths.push(curve)
    const pts = curve.getPoints(active ? 40 : 18)
    for (let i = 1; i < pts.length; i++) line(active ? inner : outer, pts[i - 1], pts[i])
  }
  draw(outer, '#668af9', 0.18)
  draw(inner, '#8de8ff', 0.66)
  if (count > 2) arc(rings, radius, 0, TAU, new V(0, 0.12, 0), 0.97)
  if (!projectMode && far.length) arc(rings, 3.61, 0, TAU)
  arc(rings, 1.06, 0, TAU)
  for (let i = 0; i < 120; i++) {
    const a = (TAU * i) / 120
    const dir = new V(Math.cos(a), Math.sin(a), 0)
    line(
      ticks,
      dir.clone().multiplyScalar(0.79),
      dir.multiplyScalar(i % 10 === 0 ? 0.94 : i % 5 === 0 ? 0.875 : 0.826),
    )
  }
  for (let i = 0; i < 4; i++) arc(ticks, 0.72, (i * TAU) / 4, 1.26)
  draw(rings, '#7cbbfd', 0.24)
  draw(ticks, color(root), 0.7, orbital)
  // The outer ring batches billboards into just two GPU draws, one per node class.
  const bodies = new Map<string, T.Texture>()
  function body(s: Star, kind: 'focus' | 'near' | 'far') {
    const tint = color(s)
    const key = tint + kind
    const dim = kind === 'focus' ? 1.68 : 0.84
    if (!bodies.has(key))
      bodies.set(
        key,
        texture(256, 256, (c) => {
          c.translate(128, 128)
          const radial = (r: number, stops: string[]) => {
            const g = c.createRadialGradient(0, 0, 0, 0, 0, r)
            stops.forEach((stop, i) => g.addColorStop(i / (stops.length - 1), stop))
            c.fillStyle = g
            c.beginPath()
            c.arc(0, 0, r, 0, TAU)
            c.fill()
          }
          radial(128, [tint, tint + '89', tint + '30', tint + '08', tint + '00'])
          if (kind === 'focus') {
            radial(78, ['#faffff', '#edffff', tint, tint + 'e8', '#082332', '#123244', tint])
            c.strokeStyle = '#e7ffff'
            c.lineWidth = 1.5
            for (const r of [78, 84]) {
              c.beginPath()
              c.arc(0, 0, r, 0, TAU)
              c.stroke()
            }
          } else {
            radial(kind === 'far' ? 31 : 37, ['#fff', '#ffffff', tint])
            c.lineWidth = 3.4
            c.strokeStyle = tint
            c.beginPath()
            c.arc(0, 0, 58, 0, TAU)
            c.stroke()
          }
        }),
      )
    if (kind === 'far') return
    sprite(bodies.get(key)!, s.at, dim, dim, s.key, 2)
  }
  body(root, 'focus')
  for (const s of direct) body(s, 'near')
  if (!projectMode)
    for (const tint of [mint, iris]) {
      const batch = far.filter((s) => color(s) === tint)
      if (!batch.length) continue
      body(batch[0], 'far')
      const geo = new T.InstancedBufferGeometry()
      const plane = new T.PlaneGeometry(0.47, 0.47)
      geo.setIndex(plane.index)
      geo.setAttribute('position', plane.attributes.position)
      geo.setAttribute('uv', plane.attributes.uv)
      geo.setAttribute(
        'anchor',
        new T.InstancedBufferAttribute(new Float32Array(batch.flatMap((s) => s.at.toArray())), 3),
      )
      geo.instanceCount = batch.length
      const mat = new T.ShaderMaterial({
        uniforms: { starMap: { value: bodies.get(tint + 'far') } },
        transparent: true,
        depthWrite: false,
        depthTest: false,
        toneMapped: false,
        vertexShader: `attribute vec3 anchor;varying vec2 vUv;
        void main(){vUv=uv;vec4 eye=modelViewMatrix*vec4(anchor,1.);eye.xy+=position.xy;gl_Position=projectionMatrix*eye;}`,
        fragmentShader: `varying vec2 vUv;uniform sampler2D starMap;
        void main(){gl_FragColor=texture2D(starMap,vUv);
        #include <colorspace_fragment>
        }`,
      })
      const belt = new T.Mesh(geo, mat)
      belt.renderOrder = 1
      belt.frustumCulled = false
      group.add(belt)
    }
  const pulses = paths.map(() => sprite(glow, new V(), 0.18, 0.18, '', 3))
  const pool = [root, ...direct, ...(projectMode ? [] : far)]
  return {
    group,
    update(t: number) {
      orbital.rotation.z = t * 0.086
      stars.rotation.z = -t * 0.002
      paths.forEach((path, i) => path.getPoint((t * 0.325 + i * 0.618) % 1, pulses[i].position))
    },
    pick(ray: T.Raycaster) {
      group.updateMatrixWorld(true)
      const local = ray.ray.clone().applyMatrix4(group.matrixWorld.clone().invert())
      let nearest = '',
        distance = Infinity
      for (const node of pool) {
        const d = local.distanceToPoint(node.at)
        if (d < distance && d < (node === root ? 0.62 : direct.includes(node) ? 0.34 : 0.17)) {
          nearest = node.key
          distance = d
        }
      }
      if (nearest || !ray.camera) return nearest
      for (const hit of ray.intersectObjects(captions, false)) {
        if (hit.uv && Math.abs(hit.uv.x - 0.5) < hit.object.userData.halfWidth + 0.01)
          return hit.object.userData.key as string
      }
      return ''
    },
    dispose() {
      group.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.LineSegments || o instanceof T.Points) {
          o.geometry.dispose()
          o.material.dispose()
        }
        if (o instanceof T.Sprite) o.material.dispose()
      })
      for (const t of textures) t.dispose()
      group.clear()
    },
  }
}
