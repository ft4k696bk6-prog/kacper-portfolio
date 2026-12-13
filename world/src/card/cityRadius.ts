import * as T from 'three'
import { PARK } from './cityBlocks'
import type { Geo } from './schema'

export function field(scene: T.Scene) {
  const mesh = new T.Group()
  mesh.visible = false
  scene.add(mesh)
  const curtain = new T.Mesh(
    new T.CylinderGeometry(200, 200, 30, 160, 1, true),
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      transparent: true,
      side: T.DoubleSide,
      vertexShader: `
    varying vec2 p;
    void main() {
      p=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `
    varying vec2 p;
    void main() {
      float rib=smoothstep(.86,1.,fract(p.x*128.));
      float a=mix(.025,.35,pow(1.-p.y,3.))+rib*.09+step(.963,p.y)*.45;
      gl_FragColor=vec4(.64,1.,.1,a);
      #include <colorspace_fragment>
    }`,
    }),
  )
  curtain.position.y = 15
  curtain.renderOrder = 10
  mesh.add(curtain)
  function ring(from: number, to: number, color: number, opacity: number) {
    const m = new T.Mesh(
      new T.RingGeometry(from, to, 164),
      new T.MeshBasicMaterial({
        color,
        opacity,
        transparent: true,
        side: T.DoubleSide,
        depthTest: false,
        depthWrite: false,
        fog: false,
      }),
    )
    m.rotation.x = -Math.PI * 0.5
    m.renderOrder = 11
    mesh.add(m)
    return m
  }
  ring(0, 200, 0xc6ed3e, 0.09)
  ring(198, 200, 0xc6ed3e, 0.94)
  ring(97, 98, 0xcdff66, 0.25)
  const sweep = ring(194, 199, 0xc6ed3e, 0.45)
  const axis = new T.Group()
  scene.add(axis)
  const dash = new T.Line(
    new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3(400, 0, 0)]),
    new T.LineDashedMaterial({
      color: 0xffffff,
      dashSize: 7,
      gapSize: 6,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      opacity: 0.61,
    }),
  )
  dash.computeLineDistances()
  dash.renderOrder = 14
  axis.add(dash)
  const trail = new T.Mesh(
    new T.BoxGeometry(1, 0.01, 2.1),
    new T.MeshBasicMaterial({
      color: 0xffdeb3,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      opacity: 0.85,
    }),
  )
  trail.renderOrder = 15
  axis.add(trail)
  const pulse = new T.Mesh(
    new T.SphereGeometry(3.9, 12, 8),
    new T.MeshBasicMaterial({ color: 0xf0ffba, depthTest: false, depthWrite: false, transparent: true }),
  )
  pulse.renderOrder = 16
  axis.add(pulse)
  let reveal = 0
  return (g: Geo, dt: number, t: number, motion: boolean) => {
    const x = g.location * PARK
    axis.position.set(x, 1, 0)
    axis.rotation.y = -g.route * Math.PI * 0.5
    mesh.position.x = x
    mesh.visible = g.active
    if (!g.active) reveal = 0
    else reveal = motion ? Math.min(1, reveal + dt * 1.35) : 1
    mesh.scale.setScalar(Math.max(0.001, 1 - (1 - reveal) ** 3))
    trail.material.color.setHex(g.inside ? 0xddff66 : 0xffe6be)
    trail.scale.x = g.distance
    trail.position.x = g.distance * 0.5
    pulse.visible = g.active
    pulse.position.x = g.distance * ((t * 0.57) % 1)
    const spread = (t * 0.33) % 1
    sweep.scale.setScalar(Math.max(0.001, spread))
    sweep.material.opacity = 0.4 * (1 - spread)
  }
}
