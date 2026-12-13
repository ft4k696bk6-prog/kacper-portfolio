import * as T from 'three'
import type { Preview } from '../card/productArt'

type Model = {
  group: T.Group
  update: (timeSeconds: number) => void
  dispose: () => void
}
type ExhibitID = 'cardevo' | 'starcars' | 'energy' | 'b-ai'

// Each exhibit owns its own geometry, textures and lifecycle. The mounted chapter
// and its simulation are not imported here. The hall supplies light and camera.
export async function makeModel(id: ExhibitID, low: boolean, signal: AbortSignal): Promise<Model> {
  switch (id) {
    case 'starcars':
      return car(low, signal)
    case 'cardevo':
      return wallet(signal)
    case 'energy':
      return house(low, signal)
    case 'b-ai':
      return core(low, signal)
  }
}

async function car(low: boolean, signal: AbortSignal): Promise<Model> {
  // BMW Car IT, BMW X5 G05 (2018), CC BY 4.0. Conversion and finishes in
  // StarCars. STAR-ASSETS.md and licenses/bmw-g05.txt document this asset.
  const { createVehicle } = await import('../star/vehicle')
  if (signal.aborted) throw signal.reason
  return new Promise<Model>((resolve, reject) => {
    const v = createVehicle(
      () => {
        signal.removeEventListener('abort', cancel)
        const group = new T.Group()
        const pose = new T.Group()
        v.update({ paint: '#a5bed4', lights: true, hood: 0, doors: 0, technical: false, explode: 0 })
        const b = new T.Box3().setFromObject(v.root, true)
        v.root.position.sub(b.getCenter(new T.Vector3()))
        pose.add(v.root)
        pose.rotation.y = -Math.PI - 0.35
        pose.scale.setScalar(0.955)
        group.add(pose)
        resolve({
          group,
          update(t) {
            pose.rotation.y = -Math.PI - 0.35 + 0.048 * Math.sin(t * 0.36)
          },
          dispose: v.dispose,
        })
      },
      () => {
        signal.removeEventListener('abort', cancel)
        v.dispose()
        reject(new Error('BMW G05'))
      },
      low,
    )
    function cancel() {
      v.dispose()
      reject(signal.reason)
    }
    signal.addEventListener('abort', cancel, { once: true })
  })
}

async function core(low: boolean, signal: AbortSignal): Promise<Model> {
  const { makeRotor } = await import('../orch/rotor')
  if (signal.aborted) throw signal.reason
  const rotor = makeRotor(low)
  const group = new T.Group()
  rotor.root.scale.setScalar(0.79)
  rotor.root.rotation.set(-0.19, 0.33, 0)
  group.add(rotor.root)
  const update = (t: number) => rotor.update(t, 0, 0, 0, 0)
  update(0)
  return { group, update, dispose: rotor.dispose }
}

async function wallet(signal: AbortSignal): Promise<Model> {
  const [{ models, release }, { createGame }, coffee, identity] = await Promise.all([
    import('../card/productModel'),
    import('../card/engine'),
    new T.ImageLoader().loadAsync('/cardevo/cafe.webp'),
    new T.ImageLoader().loadAsync('/cardevo-lockup.svg'),
  ])
  if (signal.aborted) throw signal.reason
  const source = new T.Scene()
  const show: Preview = {
    mode: 'studio',
    platform: 'apple',
    program: createGame().program,
    amount: 3,
    code: 'LUMA-DEMO',
    motion: false,
    quality: 'Balanced',
    en: false,
  }
  const rig = models(source, show)
  rig.paint(show, { coffee, identity })
  rig.stamp.visible = false
  rig.separate(0)
  const group = new T.Group(),
    pose = new T.Group()
  // The original studio's background shadows are not part of this display case.
  pose.add(rig.phone, rig.card)
  group.add(pose)
  pose.rotation.set(-0.21, 0.38, 0, 'YXZ')
  pose.scale.setScalar(0.725)
  pose.position.set(-0.18, 0.03, -0.3)
  rig.phone.position.set(-1.65, 0, -0.22)
  rig.phone.rotation.set(-0.035, 0.25, -0.084)
  rig.card.position.set(1.38, 0.05, 0.49)
  const update = (t: number) => {
    rig.card.rotation.set(0.055, -0.215 + 0.055 * Math.sin(0.63 * t), 0.078)
    rig.card.position.y = 0.045 + 0.079 * Math.sin(t * 0.91)
  }
  update(0)
  return {
    group,
    update,
    dispose() {
      source.add(rig.phone, rig.card)
      release(source)
    },
  }
}

async function house(low: boolean, signal: AbortSignal): Promise<Model> {
  const [{ makeVilla }, { equipment }, { defaults, day, devices }] = await Promise.all([
    import('../grid/villa'),
    import('../grid/equipment'),
    import('../grid/engine'),
  ])
  if (signal.aborted) throw signal.reason
  const scene = new T.Scene()
  const villa = makeVilla(scene, low)
  const gear = equipment(scene, structuredClone(villa.anchors), low, () => {})
  const config = { ...defaults(), panels: Array.from({ length: 18 }, (_, i) => i), capacity: 10 }
  const frame = day(config).find((f) => f.hour === 18)!
  const power = Object.fromEntries(devices.map((d) => [d, frame.served[d] > 0]))
  gear.update(config, frame, 0, 'home', false, 0, false)
  // The original terrain covers the whole district. This crop just closes the
  // underside of the garden and the driveway on the miniature plot.
  const plot = new T.Mesh(
    new T.BoxGeometry(26, 0.68, 20.2),
    new T.MeshStandardMaterial({ color: '#4c603e', roughness: 0.9 }),
  )
  plot.position.y = -0.339
  scene.add(plot)
  const group = new T.Group(),
    pose = new T.Group()
  pose.add(...scene.children)
  pose.rotation.x = 0.22
  pose.position.y = -0.24
  pose.scale.setScalar(0.183)
  group.add(pose)
  const update = (t: number) => villa.update(0, 0.66, power, t)
  update(0)
  return {
    group,
    update,
    dispose() {
      gear.dispose()
      villa.dispose()
      const textures = new Set<T.Texture>(),
        materials = new Set<T.Material>(),
        geos = new Set<T.BufferGeometry>()
      pose.traverse((obj) => {
        if (obj instanceof T.InstancedMesh) obj.dispose()
        if (!(obj instanceof T.Mesh || obj instanceof T.Line)) return
        geos.add(obj.geometry)
        for (const m of Array.isArray(obj.material) ? obj.material : [obj.material]) materials.add(m)
      })
      for (const m of materials) {
        for (const t of Object.values(m)) if (t instanceof T.Texture) textures.add(t)
        m.dispose()
      }
      geos.forEach((g) => g.dispose())
      textures.forEach((t) => t.dispose())
      pose.clear()
    },
  }
}
