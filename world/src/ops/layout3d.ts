import * as T from 'three'
import { makeModule } from './modules'
import { hall } from './hall'
import { projectBeacon } from './cue'
import type { Frame } from './shared'
import type { Panel } from './engine'
export const placement: Record<Panel, [number, number]> = {
  integrations: [-6, -4.25],
  logs: [0, -5.1],
  inbox: [-6, 3.8],
  team: [6, -4.25],
  offers: [6, 3.8],
  flow: [0, 5.25],
}
export function floorPlan() {
  const shell = hall()
  const group = shell.group
  const views = (Object.keys(placement) as Panel[]).map((id) => {
    const [x, z] = placement[id]
    const model = makeModule(id)
    model.group.position.set(x, 0, z)
    model.group.scale.setScalar(0.58)
    model.group.rotation.y = -x * 0.045
    model.group.traverse((o) => {
      if (o instanceof T.Mesh && !o.material.transparent && !o.material.map) o.castShadow = true
    })
    group.add(model.group)
    const center = new T.Vector3(x, 1, z)
    return {
      id,
      model,
      box: new T.Box3().setFromCenterAndSize(center, new T.Vector3(4.35, 2.4, 2.45)),
      pin: new T.Vector3(x, 2.62, z),
    }
  })
  const marker = new T.Mesh(
    new T.RingGeometry(2.07, 2.14, 64),
    new T.MeshBasicMaterial({ color: 0x9deeff, side: T.DoubleSide }),
  )
  marker.rotation.x = -Math.PI * 0.5
  group.add(marker)
  const ray = new T.Raycaster(),
    temp = new T.Vector3()
  return {
    group,
    update(state: Frame, t: number, camera: T.Camera, width: number, height: number) {
      shell.update(state.game, t)
      marker.visible = !!state.replay || !!state.guide
      if (state.replay) {
        const latest = state.game.events[0]
        const [x, z] = placement[latest.panel]
        marker.position.set(x, 0.064, z)
        marker.material.color.setHex(latest.level === 'error' ? 0xff984c : 0x9deeff)
        marker.scale.setScalar(1 + Math.sin(t * 3) * 0.06)
      } else if (state.guide) {
        const [x, z] = placement[state.guide.station]
        marker.position.set(x, 0.064, z)
        marker.material.color.setHex(0xcaff46)
        marker.scale.setScalar(state.still ? 1 : 1 + 0.047 * Math.sin(t * 4.6))
        projectBeacon(temp.set(x, 0.67, z), camera, width, height)
      }
      views.forEach(({ id, pin, model }) => {
        model.update(state.game, state.pl, t)
        const b = document.getElementById('plan-' + id)
        if (!b) return
        temp.copy(pin).project(camera)
        b.style.left = 50 + 50 * temp.x + '%'
        b.style.top = 50 - 50 * temp.y + '%'
        b.style.visibility =
          temp.z > 0 && temp.z < 1 && Math.abs(temp.x) < 0.98 && Math.abs(temp.y) < 0.98
            ? 'visible'
            : 'hidden'
      })
    },
    hit(ndc: T.Vector2, camera: T.Camera) {
      ray.setFromCamera(ndc, camera)
      let target: Panel | null = null,
        max = Infinity
      for (const { box, id } of views) {
        const cross = ray.ray.intersectBox(box, temp)
        if (!cross) continue
        const d = camera.position.distanceTo(cross)
        if (d < max) {
          max = d
          target = id
        }
      }
      return target
    },
  }
}
