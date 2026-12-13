import * as T from 'three'
import land from '../ops/land.json'
import type { Game } from './schema'
import { lots, routes } from './engine'

export type XY = [number, number]
const PI = Math.PI,
  RAD = PI / 180
const places: Record<string, XY> = {
  Philadelphia: [-75.165, 39.953],
  Chicago: [-87.63, 41.88],
  Toronto: [-79.39, 43.65],
  Denver: [-104.99, 39.74],
  Newark: [-74.15, 40.68],
  Baltimore: [-76.6, 39.25],
  Halifax: [-63.6, 44.65],
  Bremerhaven: [8.57, 53.54],
  Rotterdam: [4.29, 51.92],
  Gdynia: [18.53, 54.55],
  Warszawa: [21.01, 52.23],
}
const at = (key: string) => places[key.split(',')[0]] ?? places.Newark

// Waypoints are schematic, including Chesapeake Bay and the Danish straits.
export function itinerary(g: Game) {
  const lot = lots[g.lot] || lots[0],
    entry = lot.port,
    exit = routes(g)[Math.max(0, g.shipping.route)]?.port || 'Bremerhaven'
  const inland: XY[] = [at(lot.city), at(entry)]
  const sea: XY[] = [
    at(entry),
    ...(entry === 'Baltimore'
      ? ([
          [-76.2, 38.8],
          [-76.2, 37.1],
          [-75.3, 36.8],
          [-70, 38.5],
        ] as XY[])
      : entry === 'Halifax'
        ? ([[-62, 43.2]] as XY[])
        : ([
            [-73.4, 40.4],
            [-71, 40.1],
          ] as XY[])),
    [-55, 42.5],
    [-42, 45.7],
    [-25, 48.2],
    [-9, 48.7],
    [-5, 49.5],
    [-2, 49.7],
    [1.5, 50.9],
    [2.7, 51.6],
    ...(exit === 'Gdynia'
      ? ([
          [4.7, 53.6],
          [7, 54.6],
          [7.8, 56.9],
          [10.6, 58.05],
          [11.3, 56.7],
          [11.1, 55.25],
          [11.7, 54.6],
          [14.4, 55.15],
        ] as XY[])
      : exit === 'Bremerhaven'
        ? ([
            [4.5, 53.5],
            [8.25, 53.96],
          ] as XY[])
        : []),
    at(exit),
  ]
  const road: XY[] = [at(exit), at('Warszawa')]
  return { lot, entry, exit, inland, sea, road }
}

function random() {
  let seed = 127
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

const loc = (lon: number, lat: number, r = 1) =>
  new T.Vector3(
    Math.sin(lon * RAD) * Math.cos(lat * RAD) * r,
    Math.sin(lat * RAD) * r,
    Math.cos(lon * RAD) * Math.cos(lat * RAD) * r,
  )

function base(
  ctx: CanvasRenderingContext2D,
  x: (lon: number) => number,
  y: (lat: number) => number,
  width: number,
  height: number,
) {
  ctx.fillStyle = '#08192b'
  ctx.fillRect(0, 0, width, height)
  for (const ring of land) {
    ctx.beginPath()
    for (const [lon, lat] of ring) ctx.lineTo(x(lon), y(lat))
    ctx.closePath()
    ctx.fillStyle = '#304256'
    ctx.fill()
    ctx.strokeStyle = '#5e839b'
    ctx.lineWidth = 1.5
    ctx.stroke()
  }
  ctx.beginPath()
  for (let lon = -180; lon <= 180; lon += 10) {
    ctx.moveTo(x(lon), y(-90))
    ctx.lineTo(x(lon), y(90))
  }
  for (let lat = -80; lat <= 80; lat += 10) {
    ctx.moveTo(x(-180), y(lat))
    ctx.lineTo(x(180), y(lat))
  }
  ctx.strokeStyle = '#a5becf26'
  ctx.lineWidth = 1
  ctx.stroke()
}
function seaMap(slow: boolean) {
  const surface = document.createElement('canvas'),
    s = slow ? 5 : 9
  surface.width = 360 * s
  surface.height = 180 * s
  const ctx = surface.getContext('2d')!
  const x = (a: number) => (180 + a) * s,
    y = (b: number) => (90 - b) * s
  base(ctx, x, y, surface.width, surface.height)
  const rand = random()
  // Generate stylised light clusters over land; these are scenery only.
  const mask = ctx.getImageData(0, 0, surface.width, surface.height).data
  function spot(lon: number, lat: number, n: number) {
    for (let i = 0; i < n; i++) {
      const radius = rand() ** 1.5 * 4.5,
        alpha = rand() * PI * 2
      const u = x(lon + Math.sin(alpha) * radius),
        v = y(lat + Math.cos(alpha) * radius * 0.55)
      if (mask[(Math.floor(v) * surface.width + Math.floor(u)) * 4] < 43) continue
      const r = rand() ** 7 * 2 + 0.6
      ctx.fillStyle = rand() < 0.2 ? '#ffcd79bc' : '#fff3d884'
      ctx.fillRect(u, v, r, r)
    }
  }
  for (const [lon, lat] of Object.values(places)) spot(lon, lat, 110)
  for (const [lon, lat] of [
    [-71, 42],
    [-79, 35],
    [-83, 32],
    [-100, 31],
    [-86, 39],
    [-85, 42],
    [-1, 51],
    [0, 48],
    [9, 49],
    [-3, 54],
    [2, 43],
    [14, 45],
    [12, 51],
  ])
    spot(lon, lat, 190)
  for (let i = 0; i < 6400; i++) {
    const u = x(-115 + 149 * rand()),
      v = y(20 + 40 * rand())
    if (mask[(Math.floor(v) * surface.width + Math.floor(u)) * 4] > 44) {
      ctx.fillStyle = rand() < 0.1 ? '#ffc68b6f' : '#9bb2bf66'
      ctx.fillRect(u, v, 1.8, 1.8)
    }
  }
  const tex = new T.CanvasTexture(surface)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 2
  return tex
}

export function paintFallback(canvas: HTMLCanvasElement, g: Game, w: number, h: number) {
  const { inland, road, sea } = itinerary(g)
  canvas.width = w * 2
  canvas.height = h * 2
  const ctx = canvas.getContext('2d')!
  ctx.scale(2, 2)
  const west = Math.min(-94, inland[0][0] - 10)
  const x = (lon: number) => (w * (lon - west)) / (34 - west),
    y = (lat: number) => (h * (78 - lat)) / 64
  base(ctx, x, y, w, h)
  const stage = g.shipping.stage
  for (const [s, path] of [
    [1, inland],
    [4, sea],
    [6, road],
  ] as const) {
    ctx.beginPath()
    for (const [a, b] of path) ctx.lineTo(x(a), y(b))
    ctx.lineWidth = 2
    ctx.strokeStyle = stage >= s ? '#ff403d' : '#dbe9fb'
    ctx.stroke()
    for (const [a, b] of [path[0], path[path.length - 1]]) {
      ctx.fillStyle = ctx.strokeStyle
      ctx.beginPath()
      ctx.arc(x(a), y(b), 4, 0, PI * 2)
      ctx.fill()
    }
  }
  return [
    [x(sea[0][0]), y(sea[0][1])],
    [x(road[0][0]), y(road[0][1])],
  ]
}

export function atlas(scene: T.Scene, g: Game, slow: boolean) {
  const globe = new T.Group()
  scene.add(globe)
  const p = itinerary(g)
  const camera = new T.PerspectiveCamera(36, 1, 0.1, 15)
  const mesh = new T.Mesh(
    new T.SphereGeometry(1, slow ? 74 : 112, slow ? 44 : 68),
    new T.ShaderMaterial({
      uniforms: { raster: { value: seaMap(slow) } },
      vertexShader: `
      varying vec2 vUV; varying vec3 vNormal; varying vec3 vEye;
      void main(){
       vUV=uv; vNormal=normalMatrix*normal;
       vec4 eye=modelViewMatrix*vec4(position,1.0); vEye=-eye.xyz;gl_Position=projectionMatrix*eye;
      }`,
      fragmentShader: `
      uniform sampler2D raster; varying vec2 vUV; varying vec3 vNormal; varying vec3 vEye;
      void main(){
       vec3 N=normalize(vNormal);float rim=1.-clamp(dot(N,normalize(vEye)),0.,1.);
       vec3 tex=texture2D(raster,vUV).rgb;
       float sun=dot(N,normalize(vec3(.21,.89,.45)));
       vec3 light=vec3(.73,.84,1.)*(.92+max(0.,sun)*.32);
       vec3 edge=vec3(.095,.33,.62)*(pow(rim,2.4)*.36+pow(rim,7.)*1.65);
       gl_FragColor=vec4(tex*light+edge,1.);
       #include <colorspace_fragment>
      }`,
    }),
  )
  mesh.rotation.y = -PI / 2
  globe.add(mesh)
  const sky = new T.Mesh(
    new T.SphereGeometry(1.038, 88, 54),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.BackSide,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec3 n; varying vec3 e; void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec3 n; varying vec3 e;void main(){float v=abs(dot(normalize(n),normalize(e)));
      gl_FragColor=vec4(.15,.55,1.,smoothstep(.007,.34,v)*.62);}`,
    }),
  )
  globe.add(sky)
  const stars: number[] = [],
    rng = random()
  for (let i = 0; i < 780; i++) stars.push((rng() - 0.5) * 8, (rng() - 0.5) * 6, -1.7)
  const dots = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(stars, 3))
  scene.add(
    new T.Points(
      dots,
      new T.PointsMaterial({
        color: 0x9fafc4,
        size: 1.75,
        sizeAttenuation: false,
        transparent: true,
        opacity: 0.6,
      }),
    ),
  )
  const stage = g.shipping.stage
  let progress: T.TubeGeometry | undefined
  const routeTubes = [p.inland, p.sea, p.road].map((pts, i) => {
    const seq = [1, 4, 6][i]
    const knots = pts.map(([a, b]) => loc(a, b, 1.016))
    if (knots.length === 2) knots.splice(1, 0, knots[0].clone().lerp(knots[1], 0.5).setLength(1.016))
    const path = new T.CatmullRomCurve3(knots)
    const tube = new T.Mesh(
      new T.TubeGeometry(path, 100, 0.0047, 6),
      new T.MeshBasicMaterial({
        color: stage > seq ? 0xff443a : 0xb7daea,
        transparent: true,
        opacity: 0.94,
      }),
    )
    globe.add(tube)
    if (stage === seq) {
      progress = new T.TubeGeometry(path, 100, 0.0058, 6)
      globe.add(new T.Mesh(progress, new T.MeshBasicMaterial({ color: 0xff443a })))
    }
    return path
  })
  const pinGeo = new T.RingGeometry(0.018, 0.026, 28)
  const ports = [p.inland[0], p.sea[0], p.road[0], p.road[1]].map(([a, b], i) => {
    const marker = new T.Group()
    marker.position.copy(loc(a, b, 1.018))
    marker.lookAt(loc(a, b, 1.2))
    marker.add(new T.Mesh(pinGeo, new T.MeshBasicMaterial({ color: 0xfff8ee, side: T.DoubleSide })))
    const badge = new T.Mesh(
      new T.SphereGeometry(0.014, 12, 8),
      new T.MeshBasicMaterial({ color: [0, 2, 5, 7][i] <= stage ? 0xff2e2a : 0xe9effd }),
    )
    marker.add(badge)
    globe.add(marker)
    return marker
  })
  const focus = new T.Group()
  const pulse = new T.Mesh(new T.SphereGeometry(0.029, 20, 12), new T.MeshBasicMaterial({ color: 0xff382e }))
  const ring = new T.Mesh(
    new T.RingGeometry(0.038, 0.044, 44),
    new T.MeshBasicMaterial({ color: 0xffb899, side: T.DoubleSide, transparent: true }),
  )
  focus.add(pulse, ring)
  globe.add(focus)
  const projection = (idx: number, w: number, h: number) => {
    const pos = ports[idx].getWorldPosition(new T.Vector3()).project(camera)
    return [w * (0.5 + 0.5 * pos.x), h * (0.5 - 0.5 * pos.y)]
  }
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
    const t = motion ? Math.min(elapsed / 2.6, 1) : 1
    const ix = stage < 4 ? 0 : stage < 6 ? 1 : 2
    const transit = stage === 1 || stage === 4 || stage === 6
    const s =
      stage === 0
        ? 0
        : stage === 1 && g.shipping.event
          ? 0.22
          : transit
            ? 0.04 + (stage === 6 ? 0.78 : 0.58) * (1 - (1 - t) ** 2)
            : 1
    // Each of the 100 intervals has six radial segments with six indices.
    progress?.setDrawRange(0, Math.round(s * 100) * 36)
    focus.position.copy(routeTubes[ix].getPointAt(s))
    focus.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), focus.position.clone().normalize())
    const tick = (time * 0.65) % 1
    ring.scale.setScalar(1 + tick * 0.82)
    ring.material.opacity = 1 - tick * 0.83
    const aspect = w / h,
      arc = aspect > 1.3 ? 0.8 : 0.1
    camera.aspect = aspect
    camera.position.set(0, 0, 1 + Math.max(1.03, 2.42 / aspect, 1.32) / zoom + (motion ? (1 - t) * 0.24 : 0))
    globe.position.set(0, -0.112 - 0.1 * arc, 0)
    globe.rotation.order = 'XYZ'
    globe.rotation.set((44 + arc * 4) * RAD + tilt, (g.lot === 3 ? 39 : 31) * RAD + angle, 0)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    globe.updateMatrixWorld(true)
    return [projection(1, w, h), projection(2, w, h)]
  }
  return {
    camera,
    draw,
    cleanup() {
      mesh.material.uniforms.raster.value.dispose()
    },
  }
}
