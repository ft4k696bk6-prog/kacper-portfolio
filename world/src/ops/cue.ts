import * as T from 'three'
import { regions } from './interaction'
import type { Frame } from './shared'
import type { Panel } from './engine'

type Guide = NonNullable<Frame['guide']>
type Box = [number, number, number, number, number, number]
const { sin, cos, abs, max } = Math

// Bounds of the visible hardware, separate from the decorative plinth. The
// lower, forward trays and cable runs have their own bounds so tall screens
// can use their full width without clipping the jacks in landscape.
const hardware: Record<Panel, Box[]> = {
  integrations: [
    [-3.2, 0, -1.92, 3.2, 3.88, 0.5],
    [-2.52, 0.1, 1, 2.52, 0.82, 3.02],
  ],
  flow: [
    [-3.45, 0, -1.31, 3.45, 4.08, 0.65],
    [-2.59, 0.01, 0.58, 2.61, 3.05, 1.56],
  ],
  inbox: [
    [-3.39, 0, -1.75, 3.39, 1.45, 0.95],
    [-3.38, 1.38, -1.42, 3.38, 4, -0.17],
    [-2.15, 0, 1, -0.47, 1.89, 2.76],
  ],
  team: [
    [-3.48, 0, -1.84, 3.48, 3.29, 1.94],
    [-1.8, 3.4, -2.16, 1.8, 4.21, -1.63],
  ],
  offers: [
    [-3.21, 0, -1.64, 3.21, 1.2, 1.31],
    [-2.9, 1, -2, 2.87, 4, 1.61],
  ],
  logs: [[-3.52, 0, -1.5, 3.52, 4.28, 1.09]],
}

// Compute a distance for the desired orientation by fitting all 8 corners
// of each volume against the camera frustum rather than stretching the model.
export function guidedShot(guide: Guide, camera: T.PerspectiveCamera) {
  const { station, index } = guide
  const [x, y] = regions[station]?.[index] ?? [0, 2]
  const yaw =
    station === 'offers' ? 0.16 : station === 'inbox' ? 0.105 : station === 'team' ? -0.082 * x : x * 0.082
  const pitch =
    station === 'offers'
      ? 0.54
      : station === 'flow'
        ? 0.35 - 0.043 * (y - 2)
        : station === 'team'
          ? 0.32
          : 0.265
  const aimX = station === 'offers' ? -0.13 : x * 0.086
  const aimY =
    station === 'flow'
      ? 1.91 + 0.14 * (y - 2)
      : station === 'offers'
        ? 1.74
        : station === 'integrations'
          ? 1.43
          : 1.75
  const vy = Math.tan(T.MathUtils.degToRad(camera.fov) * 0.5)
  const vx = vy * camera.aspect
  let distance = 10.4
  for (const [x0, y0, z0, x1, y1, z1] of hardware[station]) {
    for (const a of [x0 - aimX, x1 - aimX])
      for (const b of [y0 - aimY, y1 - aimY])
        for (const c of [z0, z1]) {
          const u = a * cos(yaw) - c * sin(yaw)
          const z = a * sin(yaw) + c * cos(yaw)
          const v = b * cos(pitch) - z * sin(pitch)
          const depth = z * cos(pitch) + b * sin(pitch)
          distance = max(distance, depth + max(abs(u) / (vx * 0.89), abs(v) / (vy * 0.82)))
        }
  }
  return { yaw, pitch, aimX, aimY, distance }
}

// Match the local transform of the actual display or socket in modules.ts.
// The anchor sits away from the readable part of the display.
function surface({ station, index }: Guide) {
  const [x, y] = regions[station]?.[index] ?? [0, 0]
  const point = new T.Vector3(),
    rotation = new T.Euler(0, 0, 0, 'YXZ'),
    anchor = new T.Vector3()
  let w = 1.8,
    h = 1.62
  switch (station) {
    case 'integrations':
      if (index < 0) {
        point.set(0, 3.17, 0.23)
        w = 5.44
        h = 0.83
      } else {
        point.set(x, y, 0.27)
        w = 1.73
        h = 2.19
        anchor.set(0, -0.51, 0.25)
      }
      break
    case 'flow':
      point.set(x, y, 0.51)
      anchor.set(0, -0.37, 0.17)
      if (index < 0) {
        point.y = 2.13
        w = 6.3
        h = 3.63
      }
      break
    case 'team': {
      const side = Math.sign(x)
      rotation.set(0, -side * 0.285, 0)
      point
        .set(0, 0, -0.788)
        .applyEuler(rotation)
        .add(new T.Vector3(x, 2.424, side ? -0.117 : -0.804))
      rotation.x = -0.116
      w = 2.11
      h = 1.67
      anchor.set(0.55, -0.4, 0)
      if (index < 0) {
        point.set(0, 3.812, -1.79)
        rotation.set(0, 0, 0)
        w = 3.48
        h = 0.71
        anchor.set(0, 0, 0)
      }
      break
    }
    case 'inbox':
      point.set(0, 2.86, -1.006)
      rotation.x = -0.094
      w = 3.59
      h = 2.24
      anchor.set(1.35, -0.73, 0)
      break
    case 'offers':
      rotation.set(-0.618, 0.115, 0)
      point
        .set(0, 0.018, 0.225)
        .applyEuler(rotation)
        .add(new T.Vector3(-1.292, 2.464, -0.421))
      w = 2.48
      h = 3.17
      anchor.set(0.96, -1.22, 0)
      break
    case 'logs':
      point.set(0, 2.495, 0.151)
      rotation.x = -0.089
      w = 3.93
      h = 2.63
      anchor.set(1.6, -1.03, 0)
  }
  return { point, rotation, w, h, anchor: anchor.applyEuler(rotation) }
}

const ndc = new T.Vector3()
export function projectBeacon(
  world: T.Vector3,
  camera: T.Camera,
  width: number,
  height: number,
  back = false,
) {
  const beacon = document.getElementById('op-beacon')
  if (!beacon) return
  ndc.copy(world).project(camera)
  // Leave the camera controls on the right accessible at every zoom.
  if (back) {
    ndc.x = -1
    ndc.y = 0
  }
  const marginX = ndc.x > 0 ? max(0.58, 1 - 174 / width) : max(0.15, 1 - 68 / width)
  const marginY = max(0.15, 1 - 72 / height)
  const factor = max(1, abs(ndc.x) / marginX, abs(ndc.y) / marginY)
  const outside = factor > 1
  if (beacon.dataset.edge !== String(outside)) beacon.dataset.edge = String(outside)
  beacon.style.left = 50 + (50 * ndc.x) / factor + '%'
  beacon.style.top = 50 - (50 * ndc.y) / factor + '%'
  if (outside) beacon.style.setProperty('--bearing', Math.atan2(ndc.x, ndc.y) + 'rad')
  beacon.style.visibility = 'visible'
}

export function spatialCue() {
  // Eight strokes, one draw call. Slightly lift the frame off the physical
  // panel so it remains readable across changes of viewing angle.
  const vertices: number[] = []
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) {
      const rectangle = (x: number, y: number, u: number, v: number) => {
        for (const [a, b] of [
          [x, y],
          [u, y],
          [x, v],
          [x, v],
          [u, y],
          [u, v],
        ])
          vertices.push(sx * a, sy * b, 0)
      }
      rectangle(0.339, 0.477, 0.5, 0.5)
      rectangle(0.477, 0.311, 0.5, 0.477)
    }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  const material = new T.MeshBasicMaterial({
    color: 0xcaff46,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  })
  const target = new T.Mesh(geometry, material)
  target.renderOrder = 8
  target.visible = false
  const normal = new T.Vector3(),
    toCamera = new T.Vector3(),
    button = new T.Vector3()
  const plane = new T.Plane(),
    inverse = new T.Quaternion(),
    ray = new T.Raycaster(),
    position = new T.Vector3()
  let current: ReturnType<typeof surface> | undefined
  let signature = ''
  function update(
    state: Frame,
    t: number,
    camera: T.Camera,
    width: number,
    height: number,
    lift: number,
    loaded: boolean,
  ) {
    const cue = state.guide
    target.visible = false
    if (!cue || !loaded || state.plan || state.panel !== cue.station) return
    const id = cue.station + '/' + cue.index
    if (!current || signature !== id) {
      signature = id
      current = surface(cue)
      target.rotation.copy(current.rotation)
      inverse.copy(target.quaternion).invert()
      normal.set(0, 0, 1).applyQuaternion(target.quaternion)
    }
    target.position.copy(current.point)
    target.position.y += lift
    target.visible = toCamera.subVectors(camera.position, target.position).normalize().dot(normal) > 0.17
    const pulse = state.still ? 0.58 : 0.5 + 0.5 * cos(t * 4.6)
    material.opacity = 0.62 + 0.37 * pulse
    const scale = 1 + 0.038 * pulse
    target.scale.set(current.w * scale, current.h * scale, 1)
    button.copy(target.position).add(current.anchor)
    projectBeacon(button, camera, width, height, !target.visible)
  }
  function hit(canvas: HTMLCanvasElement, camera: T.Camera, e: PointerEvent) {
    if (!target.visible || !current) return false
    const box = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(((e.clientX - box.x) * 2) / box.width - 1, 1 - ((e.clientY - box.y) * 2) / box.height),
      camera,
    )
    plane.setFromNormalAndCoplanarPoint(normal, target.position)
    if (!ray.ray.intersectPlane(plane, position)) return false
    position.sub(target.position).applyQuaternion(inverse)
    return abs(position.x) <= current.w * 0.5 + 0.11 && abs(position.y) <= current.h * 0.5 + 0.11
  }
  return { target, update, hit }
}
