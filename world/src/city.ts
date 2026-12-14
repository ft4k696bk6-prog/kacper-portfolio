import * as T from 'three'
import { coords } from './data'
const tau = 2 * Math.PI
const lime = 0xccff36
const V = T.Vector3
function random(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
function stamp(glow: boolean) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  if (glow) {
    g.addColorStop(0, '#fff')
    g.addColorStop(0.12, '#ffffff8e')
    g.addColorStop(0.45, '#ffffff2b')
    g.addColorStop(1, '#ffffff00')
  } else {
    g.addColorStop(0, '#000')
    g.addColorStop(0.63, '#000b')
    g.addColorStop(1, '#0000')
  }
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(c)
}
// One instanced draw per primitive and material for the repeated city details.
function batch(parent: T.Object3D, geometry: T.BufferGeometry, material: T.Material) {
  const obj = new T.Object3D(),
    items: { m: T.Matrix4; c: T.Color }[] = []
  return {
    add(x: number, y: number, z: number, w: number, h: number, d: number, c: number, ry = 0, rz = 0) {
      obj.position.set(x, y, z)
      obj.scale.set(w, h, d)
      obj.rotation.set(0, ry, rz)
      obj.updateMatrix()
      items.push({ m: obj.matrix.clone(), c: new T.Color(c) })
    },
    bake() {
      const m = new T.InstancedMesh(geometry, material, items.length)
      items.forEach((v, i) => {
        m.setMatrixAt(i, v.m)
        m.setColorAt(i, v.c)
      })
      parent.add(m)
      return m
    },
  }
}
function skyline(scene: T.Scene, cpu: boolean) {
  const rand = random(18)
  const mat = new T.MeshLambertMaterial()
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 local;varying vec3 worldPos;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
 local=position; worldPos=(instanceMatrix*vec4(position,1.)).xyz;`,
      )
    s.fragmentShader =
      `varying vec3 local;
 varying vec3 worldPos;
 float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 ` +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 vec2 p=vec2(worldPos.x+worldPos.z,worldPos.y)*vec2(4.,3.);
 float fac=hash(floor(p));
 float floors=step(.51,fract(p.y))*step(.27,fract(p.x));
 float light=step(.86,fac)*step(.5,hash(floor(p*.125)));
 vec3 tone=mix(vec3(.2,.48,.86),vec3(.81,.93,1.),hash(floor(p.yx*.37)));
 tone=mix(tone,vec3(.98,.64,.34),.75*step(.77,hash(floor(p*.19))));
 float facade=1.-step(.4999,abs(local.y));
 float edge=smoothstep(.47,.5,max(abs(local.x),abs(local.z)));
 float grazing=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
 outgoingLight+=vec3(.048,.078,.115)*grazing*facade;
 outgoingLight*=.45+.55*(local.y+.5);
 outgoingLight+=mix(.035*edge, floors*light*fac,facade)*tone;
 outgoingLight*=smoothstep(-26.,-3.,worldPos.y)*.86+.04;
 #include <opaque_fragment>`,
      )
  }
  const towers = batch(scene, new T.BoxGeometry(), mat)
  const antenna = batch(scene, new T.BoxGeometry(), new T.MeshBasicMaterial())
  for (let i = -25; i <= 25; i++)
    for (let j = -25; j <= 25; j++) {
      const x = i * (cpu ? 4.6 : 3.4) + rand() - 0.5,
        z = j * (cpu ? 4.6 : 3.4) + rand() - 0.5,
        d = Math.hypot(x, z)
      if (d < 5 || d > (cpu ? 59 : 89) || rand() < 0.11) continue
      const w = rand() * 2 + (cpu ? 1.5 : 0.7),
        l = rand() * 2 + (cpu ? 1.5 : 0.7)
      const y = -18 + rand() ** 2 * (d > 35 ? 31 : 14)
      towers.add(
        x,
        (y - 35) * 0.5,
        z,
        w,
        y + 35,
        l,
        [0x151f2b, 0x263749, 0x16212b, 0x364554][(rand() * 4) | 0],
      )
      if (cpu) continue
      towers.add(x, y + 0.28, z, w * 0.82, 0.56, l * 0.75, 0x1d2b37)
      if (rand() > 0.74) {
        towers.add(x, y + 1.25, z, 0.067, 2, 0.067, 0x56728a)
        antenna.add(x, y + 2.25, z, 0.065, 0.16, 0.065, rand() < 0.86 ? 0xb7e5ff : 0xff7844)
        antenna.add(x, y - 0.24, z, w * 1.001, 0.062, l * 1.001, 0x7295a7)
      }
    }
  towers.bake()
  if (!cpu) antenna.bake()
}
export function city(scene: T.Scene, cpu: boolean) {
  const rand = random(297)
  const metal = cpu
    ? new T.MeshPhongMaterial({ shininess: 24 })
    : new T.MeshStandardMaterial({ roughness: 0.36, metalness: 0.63 })
  const led = new T.MeshBasicMaterial()
  const box = new T.BoxGeometry(),
    cyl = new T.CylinderGeometry(1, 1, 1, cpu ? 32 : 72)
  const panels = batch(scene, box, metal),
    strips = batch(scene, box, led)
  const discs = batch(scene, cyl, metal),
    rings = batch(scene, cyl, led)
  const sprite = stamp(true),
    shadow = stamp(false)
  function light(parent: T.Object3D, x: number, y: number, z: number, size: number, color = lime) {
    const node = new T.Sprite(
      new T.SpriteMaterial({
        map: sprite,
        color,
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    )
    node.position.set(x, y, z)
    node.scale.setScalar(size)
    parent.add(node)
    return node
  }
  skyline(scene, cpu)
  const steel = 0x46525e,
    gun = 0x202c38,
    black = 0x101924,
    ice = 0x97e2ff
  const ao = new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false })
  const plane = new T.PlaneGeometry(10, 10)
  coords.forEach(([x, z], i) => {
    discs.add(x, -10, z, 4.23, 19, 4.23, gun)
    const base = (y: number, r: number, h: number, c: number, lit = false) =>
      (lit ? rings : discs).add(x, y, z, r, h, r, c)
    base(-1.5, 5.25, 0.84, gun)
    base(-0.9, 5.37, 0.32, steel)
    base(-0.71, 5.36, 0.063, i ? ice : lime, true)
    base(-0.46, 5.42, 0.42, black)
    base(-0.19, 5.22, 0.28, steel)
    base(-0.05, 5.04, 0.07, i ? ice : lime, true)
    base(-0.05, 4.99, 0.1, gun)
    const shade = new T.Mesh(plane, ao)
    shade.rotation.x = -Math.PI * 0.5
    shade.position.set(x, 0.012, z)
    scene.add(shade)
    for (let k = 0; k < 64; k += cpu ? 2 : 1) {
      const a = (k * tau) / 64
      const part = (r: number, y: number, w: number, h: number, d: number, c: number, lit = false) =>
        (lit ? strips : panels).add(x + Math.sin(a) * r, y, z + Math.cos(a) * r, w, h, d, c, a)
      part(5.36, -0.43, cpu ? 0.96 : 0.47, 0.44, 0.28, k % 4 ? gun : steel)
      if (!cpu && k % 4 === 0) part(5.53, -.43, .072, .364, .044, 0xc98b57)
      part(5.18, -0.045, 0.04, 0.03, 0.19, black)
      if (k % 2 === 0) part(5.48, -0.42, 0.27, 0.12, 0.08, k % 8 ? ice : lime, true)
      part(4.3, -7.3, (cpu ? 0.62 : 0.28) + rand() * 0.45, 11.3, 0.42 + rand(), k % 3 ? gun : steel)
      part(4.82, -2.14, cpu ? 0.61 : 0.33, 0.83, 0.5, black)
      if (k % 3 === 0) part(4.82, -4.8, 0.068, 4.5, 0.1, ice, true)
      if (k % 8 === 0) {
        part(4.67, -4.85, 0.85, 5.8, 1, gun)
        part(5.19, -3.3, 0.41, 1.9, 0.05, steel)
        part(5.19, -4.8, 0.43, 0.13, 0.06, lime, true)
      }
    }
  })
  const routes = coords.slice(1).map(([x, z], i) => {
    const a = Math.atan2(x, z)
    panels.add(x / 2, -1, z / 2, 1.5, 0.5, 10, black, a)
    for (const side of [-0.61, 0, 0.61]) {
      const xx = x / 2 + side * Math.cos(a),
        zz = z / 2 - side * Math.sin(a)
      panels.add(xx, -0.66, zz, 0.21, 0.23, 10, steel, a)
      strips.add(xx, -0.53, zz, side ? 0.052 : 0.13, 0.05, 10, side ? ice : lime, a)
    }
    for (let j = 0; j < 20; j++) {
      const t = 0.28 + j * 0.023
      panels.add(x * t, -1.34, z * t, 1.62, 0.36, 0.19, gun, a)
    }
    const pulse = light(scene, 0, 0, 0, 2.1)
    const arc = new T.QuadraticBezierCurve3(new V(0, 3.8, 0), new V(x / 2, 9, z / 2), new V(x, 2.5, z))
    const line = new T.Mesh(
      new T.TubeGeometry(arc, 40, 0.023, 4, false),
      new T.MeshBasicMaterial({ color: lime, transparent: true, opacity: 0.68 }),
    )
    scene.add(line)
    line.visible = false
    const packet = light(scene, 0, 0, 0, 1.8)
    return (time: number, connect: boolean, fast: boolean) => {
      const f = (time * 0.52 + i * 0.376) % 1
      pulse.position.set(x * (0.26 + 0.48 * f), -0.38, z * (0.26 + 0.48 * f))
      line.visible = packet.visible = connect
      if (connect) arc.getPoint(fast ? (time * 1.12) % 1 : f, packet.position)
    }
  })
  panels.bake()
  strips.bake()
  discs.bake()
  rings.bake()
  // Mechanical orbital gate, matching the central portal on the cover.
  const gate = new T.Group()
  scene.add(gate)
  gate.position.y = 4.78
  const shell = batch(gate, box, metal),
    key = batch(gate, box, led)
  for (let j = 0; j < 96; j++) {
    const a = (j * tau) / 96
    const part = (r: number, z: number, w: number, h: number, d: number, c: number, lit = false) =>
      (lit ? key : shell).add(r * Math.cos(a), r * Math.sin(a), z, w, h, d, c, 0, a)
    part(4.04, 0, 0.86, 0.27, 0.92, j % 4 ? steel : gun)
    part(4.14, 0.49, 0.59, 0.252, 0.14, j % 6 ? gun : steel)
    part(3.71, 0.56, 0.08, 0.25, 0.07, 0x92a4b7)
    part(3.58, 0, 0.05, 0.235, 0.73, j % 16 < 7 ? lime : 0x273440, j % 16 < 7)
    part(3.62, 0.5, 0.067, 0.25, 0.11, j % 16 < 7 ? lime : gun, j % 16 < 7)
    part(4.49, 0, 0.14, 0.275, 0.7, black)
    if (j % 3 === 0) {
      part(4.46, 0.22, 0.33, 0.19, 0.72, steel)
      part(4.06, 0.59, 0.14, 0.08, 0.02, ice, true)
    }
  }
  shell.bake()
  key.bake()
  const core = new T.Group()
  scene.add(core)
  core.position.y = 4.75
  const crystal = new T.Mesh(
    new T.IcosahedronGeometry(1.34),
    new T.MeshStandardMaterial({ color: 0x617287, metalness: 0.82, roughness: 0.19, flatShading: true }),
  )
  core.add(crystal)
  const edges = new T.LineSegments(
    new T.EdgesGeometry(crystal.geometry),
    new T.LineBasicMaterial({ color: lime }),
  )
  edges.scale.setScalar(1.02)
  core.add(edges)
  const cage = new T.LineSegments(
    new T.EdgesGeometry(new T.OctahedronGeometry(2)),
    new T.LineBasicMaterial({ color: ice, transparent: true, opacity: 0.72 }),
  )
  core.add(cage)
  const beam = new T.Mesh(
    new T.CylinderGeometry(0.032, 0.032, 76, 8),
    new T.MeshBasicMaterial({ color: 0xf5ffa8 }),
  )
  beam.position.y = 37
  scene.add(beam)
  const column = new T.Mesh(
    new T.CylinderGeometry(0.32, 0.43, 54, 24, 1, true),
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader: `varying float facing;void main(){vec4 p=modelViewMatrix*vec4(position,1.);facing=max(0.,dot(normalMatrix*normal,normalize(-p.xyz)));gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying float facing;void main(){gl_FragColor=vec4(.71,1.,.04,.4*pow(facing,10.));}`,
    }),
  )
  column.position.y = 27
  scene.add(column)
  const flare = light(scene, 0, 0.45, 0, 5)
  const lamp = new T.PointLight(lime, 16, 6)
  lamp.position.set(0, 1, 1)
  scene.add(lamp)
  const stage = Array.from({ length: 8 }, (_, j) => {
    const a = (tau * j) / 8
    const m = new T.Mesh(new T.OctahedronGeometry(0.15), new T.MeshBasicMaterial({ color: ice }))
    m.position.set(2.94 * Math.sin(a), 4.75 + 2.94 * Math.cos(a), 0.12)
    scene.add(m)
    return m
  })
  const stars = new T.BufferGeometry(),
    pts = []
  for (let i = 0; i < 2200; i++) pts.push((rand() - 0.5) * 95, rand() * 33 - 8, (rand() - 0.5) * 95)
  stars.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  const dust = new T.Points(
    stars,
    new T.PointsMaterial({ color: 0xa8dfff, transparent: true, opacity: 0.82, size: 0.06 }),
  )
  scene.add(dust)
  // Fragments leave their original district and assemble around the gate.
  const fragments = new T.Group()
  scene.add(fragments)
  const pieces = coords.map(() => {
    const piece = new T.Mesh(new T.OctahedronGeometry(0.64), new T.MeshBasicMaterial({ color: lime }))
    light(piece, 0, 0, 0, 4)
    fragments.add(piece)
    return piece
  })
  let activation = -1
  return (
    time: number,
    step: number,
    focus: number,
    done: number[],
    finale: boolean,
    cheap: boolean,
    still: boolean,
  ) => {
    if (!finale) activation = -1
    else if (activation < 0) activation = time
    fragments.visible = finale
    if (finale) {
      pieces.forEach((piece, i) => {
        const u = still ? 1 : T.MathUtils.smoothstep(time - activation - i * 0.14, 0.25, 2.4)
        const a = (tau * i) / 7 + time * 0.72
        const [x, z] = coords[i]
        piece.position.set(
          x * (1 - u) + u * 6 * Math.sin(a),
          5 + 7 * Math.sin(Math.PI * u) + u * (3.4 + 1.6 * Math.cos(a)),
          z * (1 - u) + u * 6 * Math.cos(a),
        )
        piece.rotation.y = a * 3
      })
    }
    gate.rotation.z = time * 0.095
    core.rotation.set(0.65, time * 0.4, time * 0.26)
    cage.rotation.z = -time * 0.56
    dust.visible = !cheap
    dust.rotation.y = time * 0.013
    column.visible = !cheap
    lamp.intensity = 14 + 5 * Math.sin(time * 4)
    flare.scale.setScalar((finale ? 13 : 5) + Math.cos(time * 2.7))
    beam.scale.x = beam.scale.z = finale ? 5 : 1
    stage.forEach((s, i) => {
      const lit = step > i || finale
      s.scale.setScalar(lit ? 1.9 : 1)
      s.material.color.setHex(lit ? lime : ice)
      s.rotation.y = time + i
    })
    routes.forEach((update, i) =>
      update(
        time,
        finale || done.includes(i + 1) || (i === 1 && step >= 6) || focus === i + 1,
        finale || focus >= 0,
      ),
    )
  }
}
