import * as T from 'three'
import type { Frame } from './shared'
type Bounds = [number, number, number, number, number, number]
// Each interactive volume is in the same space as the physical module it represents.
export const regions: Record<string, Bounds[]> = {
  integrations: [-1, 0, 1].map((n) => [n * 1.842, 1.52, 0.25, 1.73, 2.2, 0.55] as Bounds),
  flow: [
    [-2.176, 3.124],
    [0, 3.124],
    [2.176, 3.124],
    [2.176, 1.151],
    [0, 1.151],
    [-2.176, 1.151],
  ].map(([x, y]) => [x, y, 0.36, 1.79, 1.58, 0.5] as Bounds),
  team: [-1, 0, 1].map((side) => [side * 2.166, 2.42, side ? -0.94 : -1.64, 1.95, 1.29, 0.5] as Bounds),
}
export function ports(canvas: HTMLCanvasElement, camera: T.Camera, get: () => Frame) {
  const ray = new T.Raycaster(),
    point = new T.Vector3(),
    box = new T.Box3()
  const hover = new T.LineSegments(
    new T.EdgesGeometry(new T.BoxGeometry()),
    new T.LineBasicMaterial({ color: 0xb1faff, transparent: true, opacity: 0.8 }),
  )
  const chosen = new T.LineSegments(
    hover.geometry,
    new T.LineBasicMaterial({ color: 0xd9ff49, depthTest: false, transparent: true, opacity: 0.9 }),
  )
  chosen.renderOrder = 6
  let at = -1
  function hit(e: PointerEvent) {
    const rec = regions[get().panel ?? '']
    if (!rec) return -1
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - rect.x) * 2) / rect.width - 1,
        1 - ((e.clientY - rect.y) * 2) / rect.height,
      ),
      camera,
    )
    let distance = Infinity,
      id = -1
    if (camera.position.z < 2) return -1
    rec.forEach(([x, y, z, w, h, d], i) => {
      box.setFromCenterAndSize(new T.Vector3(x, y, z), new T.Vector3(w, h, d))
      if (ray.ray.intersectBox(box, point)) {
        const len = point.distanceTo(camera.position)
        if (len < distance) {
          distance = len
          id = i
        }
      }
    })
    return id
  }
  function updateOne(m: T.LineSegments, i: number) {
    const area = regions[get().panel ?? '']?.[i]
    m.visible = !!area
    if (!area) return
    const [x, y, z, w, h, d] = area
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
  }
  function focus(i: number) {
    canvas.style.cursor = i === -1 ? '' : 'pointer'
    const diff = i !== at
    at = i
    return diff
  }
  return {
    hover,
    chosen,
    update() {
      updateOne(hover, at)
      updateOne(chosen, get().pending)
    },
    hit,
    focus,
  }
}
