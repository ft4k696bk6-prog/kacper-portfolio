import * as T from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { rig } from './camera'
import { city } from './city'
import { district } from './models'
import { coords } from './data'
import type { SceneState } from './types'
type Session = {
  state: () => SceneState
  visit: (id: number) => void
  fail: () => void
  firstFrame?: () => void
}
export type World = ReturnType<typeof world>

// A short trip on a desktop can reuse the city's compiled shaders. Only
// retain this low-detail hub, never a chapter. Do not retain React callbacks.
let parked: ReturnType<typeof createCity> | undefined
let eviction = 0
function release() {
  clearTimeout(eviction)
  parked?.dispose()
  parked = undefined
  window.removeEventListener('pagehide', release)
}
export function world(host: HTMLElement, state: Session['state'], visit: Session['visit'],
  fail: Session['fail'], firstFrame?: Session['firstFrame']) {
  if (parked?.lost() || state().focus) release()
  const city = parked ?? createCity()
  parked = undefined
  release()
  city.attach(host, { state, visit, fail, firstFrame })
  return {
    ...city.controls,
    dispose() {
      const memory = (navigator as Navigator & {deviceMemory?:number}).deviceMemory
      const desktop = matchMedia('(pointer:fine)').matches && innerWidth >= 900
      if (!desktop || (memory ?? 4) < 4 || state().focus || city.lost() || document.documentElement.dataset.scene === 'portfolio') {
        city.dispose()
        return
      }
      city.detach()
      parked = city
      eviction = window.setTimeout(release, 30000)
      window.addEventListener('pagehide', release, {once:true})
    }
  }
}

function createCity() {
  let session: Session | undefined
  const asleep: SceneState = {id:-1, focus:false, quality:'Auto', still:true, wire:false, done:[], finale:false, open:false}
  const get = () => session?.state() ?? asleep
  const canvas = document.createElement('canvas')
  const context =
    canvas.getContext('webgl2', {
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: true,
    }) || canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!context) throw new Error('WebGL 2')
  const ext = context.getExtension('WEBGL_debug_renderer_info')
  const cpu =
    !!ext && /swiftshader|llvmpipe|software/i.test(context.getParameter(ext.UNMASKED_RENDERER_WEBGL))
  const renderer = new T.WebGLRenderer({ canvas, context })
  const scene = new T.Scene()
  let env: T.WebGLRenderTarget | undefined
  if (!cpu) {
    const envMaker = new T.PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    env = envMaker.fromScene(room, 0.04, 0.1, 100, { size: 128 })
    envMaker.dispose()
    room.dispose()
    scene.environment = env.texture
  }
  const fog = new T.FogExp2(0x415b72, 0.013)
  scene.fog = fog
  scene.background = fog.color
  const sun = new T.DirectionalLight(0xe4f6ff, 2.4)
  sun.position.set(12, 21, 5)
  const rim = new T.DirectionalLight(0x7dc7ff, 2.6)
  rim.position.set(-5, 3, -7)
  scene.add(sun, rim, new T.HemisphereLight(0xe1f2ff, 0x405971, 0.95))
  const updateCity = city(scene, cpu)
  const flags = coords.map(() => [0, 0])
  const models = coords.slice(1).map(([x, z], i) => {
    const model = district(i + 1)
    model.group.position.set(x, 0, z)
    scene.add(model.group)
    return model
  })
  const cast = new T.Raycaster(),
    ndc = new T.Vector2()
  const stations = coords.map(([x, z], i) => new T.Sphere(new T.Vector3(x, i ? 1.2 : 3, z), i ? 4.7 : 5.5))
  const control = rig(
    canvas,
    (x, y) => {
      ndc.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2)
      cast.setFromCamera(ndc, control.camera)
      const point = new T.Vector3()
      let id = -1,
        nearest = Infinity
      stations.forEach((sphere, i) => {
        if (!cast.ray.intersectSphere(sphere, point)) return
        const d = point.distanceTo(control.camera.position)
        if (d < nearest) {
          nearest = d
          id = i
        }
      })
      if (id >= 0) session?.visit(id)
    },
    get,
  )
  const cam = control.camera
  const tags = coords.map(([x, z], i) => new T.Vector3(x, [9.2, 5.7, 7.1, 5.1, 5, 5.4, 5.3][i], z))
  const tmp = new T.Vector3()
  function labels() {
    tags.forEach((v, i) => {
      const el = document.getElementById('node' + i)
      if (!el) return
      tmp.copy(v).project(cam)
      const x = (tmp.x * 0.5 + 0.5) * innerWidth,
        y = (0.5 - tmp.y * 0.5) * innerHeight
      el.style.visibility =
        tmp.z < 1 && tmp.z > 0 && x > 35 && x < innerWidth - 35 && y > 95 && y < innerHeight - 65
          ? 'visible'
          : 'hidden'
      el.style.transform = `translate3d(clamp(50% + 6px, ${Math.round(x)}px, 100vw - 50% - 6px), ${Math.round(y - 10)}px, 0)`
    })
  }
  let last = 0,
    start = 0,
    frames = 0,
    quality = '',
    w = 0,
    h = 0,
    scale = 1,
    time = 0,
    wire = false,
    raf = 0,
    disposed = false,
    fps = 0,
    lastFocus = -1
  let fence: WebGLSync | null = null
  let lastStill = '',
    dirty = true
  const seen = new Set<T.Material>()
  function setWire(value: boolean) {
    scene.traverseVisible((obj) => {
      if (obj instanceof T.Mesh && 'wireframe' in obj.material) {
        obj.material.wireframe = value
        seen.add(obj.material)
      }
    })
    if (!value)
      seen.forEach((m) => {
        if ('wireframe' in m) m.wireframe = false
      })
    wire = value
  }
  function frame(now: number) {
    if (disposed) return
    raf = requestAnimationFrame(frame)
    const state = get()
    // Let a slow chapter load finish without drawing an invisible city.
    if (!state.open || document.hidden || control.parked()) {
      last = 0
      start = 0
      dirty = true
      return
    }
    const dt = last ? Math.min(0.24, (now - last) * 0.001) : 0.016
    last = now
    if (!state.still) time += dt
    if (quality !== state.quality) {
      quality = state.quality
      scale =
        quality === 'Ultra'
          ? Math.min(devicePixelRatio, 2)
          : quality === 'Performance'
            ? cpu
              ? 0.5
              : 0.65
            : quality === 'Auto'
              ? cpu
                ? 0.68
                : navigator.hardwareConcurrency <= 4
                  ? 0.9
                  : Math.min(devicePixelRatio, 1.3)
              : 1
      w = 0
    }
    if (w !== innerWidth || h !== innerHeight) {
      w = innerWidth
      h = innerHeight
      renderer.setPixelRatio(scale)
      renderer.setSize(w, h)
      dirty = true
    }
    const focus = state.id
    if (lastFocus !== focus) {
      lastFocus = focus
      dirty = true
    }
    control.update(dt)
    if (fence) {
      if (context!.clientWaitSync(fence, 0, 0) === context!.TIMEOUT_EXPIRED) return
      context!.deleteSync(fence)
      fence = null
    }
    const snap =
      cam.position.toArray().join(',') +
      cam.rotation.toArray().join(',') +
      state.done.length +
      state.finale +
      state.wire
    if (state.still && snap === lastStill && !dirty) return
    dirty = false
    lastStill = state.still ? snap : ''
    if (!start) {
      start = now
      frames = 0
    }
    frames++
    if (now - start > 1800) {
      fps = (frames * 1000) / (now - start)
      if (quality === 'Auto' && !state.still && fps < 29 && scale > 0.79) {
        scale = Math.max(0.76, scale - 0.22)
        w = 0
      }
      start = now
      frames = 0
    }
    const night = focus === 4 && flags[4][0] === 1
    sun.intensity = night ? 0.3 : focus === 4 ? 3.5 : cpu ? 3 : 2.4
    scene.environmentIntensity = night ? 0.18 : 0.53
    const dist = cam.position.y
    fog.density = 0.46 / Math.max(23, dist * 1.55)
    fog.color.setHex(night ? 0x0a1427 : focus === 4 ? 0x91bdd1 : focus >= 0 ? 0x1e3043 : 0x182b40)
    models.forEach(({ update }, i) => update(time, flags[i + 1][0], flags[i + 1][1], focus !== i + 1))
    updateCity(time, flags[0][0], focus, state.done, state.finale, scale < 0.7, state.still)
    if (wire !== state.wire || state.wire) setWire(state.wire)
    if (focus < 0) labels()
    renderer.render(scene, cam)
    if (cpu) fence = context!.fenceSync(context!.SYNC_GPU_COMMANDS_COMPLETE, 0)
    if (session?.firstFrame) {
      // Shader compilation can be slow. The first interactive frame should
      // still start near the portal on devices with a long initial paint.
      last = 0
      session.firstFrame()
      session.firstFrame = undefined
    }
    const output = document.getElementById('debug')
    if (output)
      output.textContent =
        Math.floor(fps) +
        ' FPS / ' +
        renderer.info.render.calls +
        ' CALLS / ' +
        renderer.info.render.triangles +
        ' TRI / ' +
        (focus < 0 ? 'WORLD' : 'STEP ' + flags[focus][0])
  }
  const lost = () => {
    if (disposed) return
    cancelAnimationFrame(raf)
    session?.fail()
  }
  canvas.addEventListener('webglcontextlost', lost)
  return {
    lost: () => context.isContextLost(),
    attach(host: HTMLElement, owner: Session) {
      session = owner
      host.append(canvas)
      control.cancelDeparture()
      last = start = frames = 0
      dirty = true
      raf = requestAnimationFrame(frame)
    },
    detach() {
      cancelAnimationFrame(raf)
      canvas.remove()
      control.blur()
      session = undefined
    },
    controls: {
      reset: control.reset,
      depart: control.depart,
      cancelDeparture: control.cancelDeparture,
      signal(id: number, step: number, value: number) {
        flags[id] = [step, value]
        dirty = true
      },
    },
    dispose() {
      if (disposed) return
      disposed = true
      cancelAnimationFrame(raf)
      canvas.removeEventListener('webglcontextlost', lost)
      control.dispose()
      if (fence) context.deleteSync(fence)
      const resources = new Set<T.BufferGeometry | T.Material | T.Texture>()
      scene.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose()
        if ('geometry' in o && o.geometry instanceof T.BufferGeometry) resources.add(o.geometry)
        if (!('material' in o)) return
        for (const material of Array.isArray(o.material) ? o.material : [o.material]) {
          if (!(material instanceof T.Material) || resources.has(material)) continue
          for (const value of Object.values(material)) if (value instanceof T.Texture) resources.add(value)
          resources.add(material)
        }
      })
      resources.forEach((value) => value.dispose())
      env?.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
