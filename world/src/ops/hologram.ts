import * as T from 'three'
import land from './land.json'
import { modules, type Game } from './engine'

const pi = Math.PI
const point = (lon: number, lat: number, r: number) => {
  const x = (lon * pi) / 180,
    y = (lat * pi) / 180
  return new T.Vector3(r * Math.sin(x) * Math.cos(y), r * Math.sin(y), r * Math.cos(x) * Math.cos(y))
}

function geography() {
  // Natural Earth 1:110m land polygons. Sample equal-spaced dots only where the land mask is opaque.
  const atlas = document.createElement('canvas')
  atlas.width = 1440
  atlas.height = 720
  const pen = atlas.getContext('2d')!
  for (const ring of land) {
    pen.beginPath()
    for (const [a, b] of ring) pen.lineTo((a + 180) * 4, (90 - b) * 4)
    pen.closePath()
    pen.fill()
  }
  const mask = pen.getImageData(0, 0, 1440, 720)
  const positions = [],
    colors = []
  for (let y = -86; y < 90; y += 1.38) {
    for (let x = -180; x < 180; x += 1.38 / Math.cos((y * pi) / 180)) {
      const a = mask.data[4 * (Math.floor((90 - y) * 4) * 1440 + Math.floor((x + 180) * 4)) + 3]
      if (a < 120) continue
      const c = 0.58 + 0.42 * Math.sin(x * 77 + y * 17) ** 2
      positions.push(...point(x, y, 1.005).toArray())
      colors.push(0.22 * c, c, 0.82 * c)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return geo
}

export function hologram() {
  const group = new T.Group(),
    globe = new T.Group()
  group.add(globe)
  const shader = new T.ShaderMaterial({
    uniforms: { time: { value: 0 } },
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec3 pos; varying float edge;void main(){pos=position;vec4 p=modelViewMatrix*vec4(position,1.);edge=1.-clamp(dot(normalize(normalMatrix*normal),normalize(-p.xyz)),0.,1.);gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec3 pos;varying float edge;uniform float time;
  void main(){
   float scan=sin(pos.y*175.-time*2.)*.04;
   float f=pow(edge,2.4);
   gl_FragColor=vec4(vec3(.015,.178,.185)+vec3(.11,.8,.76)*f+scan,.80+f*.2);
  }`,
  })
  const sphere = new T.Mesh(new T.SphereGeometry(0.996, 72, 48), shader)
  sphere.renderOrder = 1
  globe.add(sphere)
  const points = new T.Points(
    geography(),
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      vertexColors: true,
      depthWrite: false,
      uniforms: { size: { value: 2.1 } },
      vertexShader: `varying vec3 tint;uniform float size;void main(){vec4 p=modelViewMatrix*vec4(position,1.);float side=smoothstep(-.2,.8,(normalMatrix*position).z);tint=color*(.13+.85*side);gl_Position=projectionMatrix*p;gl_PointSize=size;}`,
      fragmentShader: `varying vec3 tint;void main(){float a=1.-smoothstep(.26,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(tint,a);}`,
    }),
  )
  points.renderOrder = 3
  globe.add(points)
  const grid = new T.LineSegments(
    new T.WireframeGeometry(new T.SphereGeometry(1.002, 24, 12)),
    new T.LineBasicMaterial({ color: 0x78edff, opacity: 0.085, transparent: true, depthWrite: false }),
  )
  grid.renderOrder = 2
  globe.add(grid)
  function line(parent: T.Group, pts: T.Vector3[], color: number, alpha: number) {
    const path = new T.Line(
      new T.BufferGeometry().setFromPoints(pts),
      new T.LineBasicMaterial({
        color,
        transparent: true,
        opacity: alpha,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
    path.renderOrder = 4
    parent.add(path)
    return path
  }
  function ring(r: number, y: number, color: number, opacity: number, angle = 0, arc = 2 * pi) {
    return line(
      group,
      Array.from(
        { length: 121 },
        (_, i) =>
          new T.Vector3(r * Math.cos(angle + (arc * i) / 120), y, r * Math.sin(angle + (arc * i) / 120)),
      ),
      color,
      opacity,
    )
  }
  const spokes = []
  for (let i = 0; i < 120; i++) {
    const a = (i / 60) * pi
    for (const r of [1.29, i % 5 ? 1.32 : 1.38]) spokes.push(r * Math.cos(a), -1.28, r * Math.sin(a))
  }
  const coords = new T.BufferGeometry()
  coords.setAttribute('position', new T.Float32BufferAttribute(spokes, 3))
  group.add(
    new T.LineSegments(
      coords,
      new T.LineBasicMaterial({ color: 0x5aded3, transparent: true, opacity: 0.76 }),
    ),
  )
  const hoops = [0.52, 0.83, 1.25, 1.44].map((r, i) =>
    ring(r, -1.28 + i * 0.025, 0x4af9eb, 0.84, 0, 1.73 * pi),
  )
  const lines = new T.BufferGeometry()
  const beams = []
  for (let i = 0; i < 44; i++) {
    const a = (i * 2 * pi) / 44
    beams.push(0.34 * Math.cos(a), -1.29, 0.34 * Math.sin(a), 0.8 * Math.cos(a), -0.53, 0.8 * Math.sin(a))
  }
  lines.setAttribute('position', new T.Float32BufferAttribute(beams, 3))
  group.add(
    new T.LineSegments(
      lines,
      new T.LineBasicMaterial({
        color: 0x52fff2,
        transparent: true,
        opacity: 0.12,
        blending: T.AdditiveBlending,
      }),
    ),
  )
  const glow = new T.Mesh(
    new T.CylinderGeometry(0.92, 0.44, 0.78, 48, 1, true),
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      depthWrite: false,
      vertexShader:
        'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 v;void main(){gl_FragColor=vec4(.04,.97,.95,.15*pow(1.-v.y,2.));}',
    }),
  )
  glow.position.y = -0.91
  group.add(glow)
  const hub = point(21, 52, 1.03)
  const paths = [
    [-74, 40],
    [-50, -20],
    [36, -1],
    [78, 26],
    [122, 32],
    [-118, 34],
    [100, 1],
    [-5, 32],
    [56, 25],
  ].map(([x, y]) => {
    const end = point(x, y, 1.03)
    const curve = new T.QuadraticBezierCurve3(
      hub,
      hub
        .clone()
        .add(end)
        .normalize()
        .multiplyScalar(1.52 + hub.distanceTo(end) * 0.26),
      end,
    )
    const arc = line(globe, curve.getPoints(44), 0x8bc4ce, 0.22)
    const bead = new T.Mesh(new T.SphereGeometry(0.019, 8, 6), new T.MeshBasicMaterial({ color: 0xecff97 }))
    const pin = new T.Mesh(bead.geometry, bead.material)
    pin.position.copy(end)
    globe.add(bead, pin)
    return { curve, bead, arc, pin }
  })
  // One route per visible local record. Spare arcs provide a subdued grid;
  // their dots cannot be mistaken for a moving lead.
  const statusColor = { blocked: 0xffb77e, complete: 0xbaf5a3, active: 0xa2e9f2, guide: 0x6799a1 }
  return {
    group,
    update(t: number, game: Game, size: number) {
      points.material.uniforms.size.value = Math.max(1.0, size * 0.0105)
      shader.uniforms.time.value = t
      globe.position.y = Math.sin(t * 0.86) * 0.032
      globe.rotation.y = -0.4 + 0.22 * Math.sin(t * 0.25)
      globe.rotation.x = 0.18
      hoops.forEach((hoop, i) => (hoop.rotation.y = t * (i % 2 ? 0.35 : -0.27) + i * 2.15))
      paths.forEach(({ curve, bead, arc, pin }, i) => {
        const message = game.messages[i]
        arc.visible = !!message || i < 5
        pin.visible = !!message
        bead.visible = !!message && !message.done
        const status = !message ? 'guide' : message.fault ? 'blocked' : message.done ? 'complete' : 'active'
        arc.material.color.setHex(statusColor[status])
        arc.material.opacity = status === 'guide' ? 0.23 : status === 'blocked' ? 0.88 : 0.63
        if (!message) return
        bead.material.color.setHex(statusColor[status])
        const section = modules.indexOf(message.stage)
        const progress = message.fault ? 0.12 + section * 0.135 : 0.10 + section * 0.135 + 0.12 * ((t * 0.7) % 1)
        curve.getPoint(progress, bead.position)
      })
    },
  }
}
