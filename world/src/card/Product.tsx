import { useLayoutEffect, useRef } from 'react'
import * as T from 'three'
import { models, release } from './productModel.ts'
import { artwork, backPrint, galleryPrint, surface, type Photos, type Preview } from './productArt.ts'

export type ProductProps = Preview
const clamp = (x: number, min: number, max: number) => Math.min(Math.max(x, min), max)
const slow = (value: Preview['quality']) => [0, 'low', 'performance'].includes(value)
const ultra = (value: Preview['quality']) => [2, 'high', 'ultra'].includes(value)
const heading = () => ({ x: 0, y: 0, pitch: 0, yaw: 0 })
type View = ReturnType<typeof heading>
type Pose = [x: number, y: number, rx: number, ry: number, rz: number, scale: number]

// Local 2-D preview keeps pass editing, zoom and reverse-side inspection working without WebGL.
function flat(canvas: HTMLCanvasElement, p: Preview) {
  const c = canvas.getContext('2d')!
  const art = artwork()
  const back = surface(),
    plaque = surface(902, 558)
  function paint(current: Preview, files: Photos) {
    art.draw(current, files)
    backPrint(back, current, files)
    if (p.mode === 'gallery') galleryPrint(plaque, current, files)
  }
  function draw(
    view: Pose,
    w: number,
    h: number,
    r: number,
    layers: HTMLCanvasElement[],
    ratio = 0,
    phone = false,
  ) {
    const [x, y, rx, ry, rz, s] = view
    c.save()
    c.translate(x, -y)
    c.rotate(-rz)
    c.transform(s * Math.max(0.02, Math.abs(Math.cos(ry))), 0, rx * 0.09, s * Math.cos(rx), 0, 0)
    if (phone) {
      c.beginPath()
      c.roundRect(-1.32, -2.71, 2.64, 5.42, 0.47)
      c.lineWidth = 0.034
      c.strokeStyle = '#b7b8b8'
      c.fillStyle = '#090909'
      c.fill()
      c.stroke()
    }
    const panels = Math.cos(ry) < 0 ? [back.canvas] : layers
    panels.forEach((g, i) => {
      c.save()
      c.translate(i * 0.62 * ratio, i * 0.24 * ratio)
      c.beginPath()
      c.roundRect(-w * 0.5, -h * 0.5, w, h, r)
      c.clip()
      c.drawImage(g, -w * 0.5, -h * 0.5, w, h)
      if (ratio > 0.02) {
        c.lineWidth = 0.022
        c.strokeStyle = '#e6fce9'
        c.stroke()
      }
      c.restore()
    })
    c.restore()
  }
  function frame(size: number, phone: Pose, card: Pose, ratio: number) {
    c.resetTransform()
    c.clearRect(0, 0, canvas.width, canvas.height)
    c.translate(canvas.width / 2, canvas.height / 2)
    const factor = canvas.height / size
    c.scale(factor, factor)
    if (p.mode === 'studio' || p.mode === 'phone') draw(phone, 2.445, 5.2, 0.38, [art.screen.canvas], 0, true)
    if (p.mode === 'gallery') draw(card, 5.98, 3.7, 0.31, [plaque.canvas])
    else if (p.mode !== 'phone')
      draw(card, 3.3, 4.3, 0.217, [art.stock.canvas, art.fields.canvas, art.barcode.canvas], ratio)
  }
  return { paint, frame }
}

function hardware(canvas: HTMLCanvasElement, p: Preview) {
  const attrs = { alpha: true, antialias: !slow(p.quality), powerPreference: 'low-power' as const }
  try {
    const context = canvas.getContext('webgl2', attrs) as WebGL2RenderingContext | null
    if (!context) return null
    return new T.WebGLRenderer({ canvas, context, ...attrs })
  } catch {
    return null
  }
}

function mount(container: HTMLDivElement, initial: Preview) {
  let canvas = document.createElement('canvas')
  const renderer = hardware(canvas, initial)
  if (!renderer) canvas = document.createElement('canvas')
  canvas.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none'
  container.append(canvas)
  const camera = new T.PerspectiveCamera(26, 1, 0.2, 60)
  const scene = new T.Scene()
  camera.position.z = 15
  const files: Photos = {}
  let props = initial,
    rig: ReturnType<typeof models> | undefined,
    fallback: ReturnType<typeof flat> | undefined
  let width = 0,
    height = 0,
    density = 1,
    visible = true,
    destroyed = false
  let queued = 0,
    entered = 0,
    stamped = -Infinity,
    change = 0,
    last = 0,
    time = 0,
    slowFrames = 0,
    cap = 2.5
  let seen = '',
    currentImage = ''
  let zoom = 1,
    aim = 1
  const left = heading(),
    right = heading()
  let target = initial.mode === 'phone' ? left : right
  const touched = new Map<number, [number, number]>()
  const redraw = () => {
    if (!queued && visible && !document.hidden && width && height && !destroyed)
      queued = requestAnimationFrame(frame)
  }
  function resizeProduct() {
    width = container.clientWidth
    height = container.clientHeight
    if (!width || !height) return
    const limit = slow(props.quality) ? 1.15 : ultra(props.quality) ? 2.5 : 2
    // Tiny inspection views benefit from supersampling even on 1× displays:
    // a titanium highlight can occupy less than one physical pixel.
    const area = width * height
    const supersample = area <= 215000 ? 2 : area <= 390000 ? 1.5 : area <= 620000 ? 1.3 : 1
    const desired = renderer && !slow(props.quality) ? supersample : 1
    density = Math.min(
      Math.max(window.devicePixelRatio || 1, desired),
      limit,
      cap,
      Math.sqrt(1700000 / (width * height)),
    )
    const w = Math.round(width * density),
      h = Math.round(height * density)
    if (renderer) renderer.setSize(w, h, false)
    else {
      canvas.width = w
      canvas.height = h
    }
    camera.aspect = width / height
    redraw()
  }
  function paint() {
    if (destroyed) return
    rig?.paint(props, files)
    fallback?.paint(props, files)
    redraw()
  }
  function load(key: keyof Photos, url: string) {
    const img = new Image()
    img.onload = () => {
      if (destroyed || (key === 'gallery' && currentImage !== url)) return
      files[key] = img
      paint()
    }
    img.src = url
  }
  function reset() {
    Object.assign(left, heading())
    Object.assign(right, heading())
    zoom = aim = 1
    redraw()
  }
  function update(p: Preview) {
    const swap = p.mode !== props.mode || p.platform !== props.platform || (!rig && !fallback)
    if (p.quality !== props.quality) {
      cap = 2.5
      slowFrames = 0
      resizeProduct()
    }
    if (swap) {
      release(scene)
      if (renderer) rig = models(scene, p)
      else fallback = flat(canvas, p)
    }
    if (swap || p.image !== props.image || p.concept !== props.concept) {
      reset()
      target = p.mode === 'phone' ? left : right
      entered = performance.now()
      stamped = -Infinity
    } else if (p.amount > props.amount && p.code === props.code) stamped = performance.now()
    const signature = JSON.stringify([
      p.program,
      p.platform,
      p.amount,
      p.code,
      p.en,
      p.mode,
      p.image,
      p.concept,
    ])
    props = p
    if (p.mode === 'gallery' && (p.image || '') !== currentImage) {
      currentImage = p.image || ''
      files.gallery = undefined
      if (currentImage) load('gallery', currentImage)
    }
    if (swap && p.mode !== 'gallery' && !files.coffee) load('coffee', '/cardevo/cafe.webp')
    if (p.concept === 'voucher' && !files.voucher && signature !== seen)
      load('voucher', '/cardevo/voucher-art.webp')
    if (signature !== seen || swap) {
      seen = signature
      change = performance.now()
      paint()
    }
    redraw()
  }
  function settle(view: View, alpha: number) {
    view.pitch += (view.x - view.pitch) * alpha
    view.yaw += (view.y - view.yaw) * alpha
  }
  function pose(g: T.Group, values: Pose, z: number) {
    g.position.set(values[0], values[1], z)
    g.rotation.set(values[2], values[3], values[4], 'YXZ')
    g.scale.setScalar(values[5])
  }
  function frame(now: number) {
    queued = 0
    if (destroyed || !visible || document.hidden || !width || !height) return
    const motion = props.motion
    const animating =
      motion && (touched.size || now - entered < 850 || now - change < 620 || now - stamped < 700)
    const elapsed = now - last
    if (motion && elapsed < (animating ? 14 : slow(props.quality) ? 49 : 31)) {
      redraw()
      return
    }
    const dt = clamp(elapsed, 0, 80) / 1000
    last = now
    if (motion && elapsed < 210 && elapsed > 62 && ++slowFrames > 25 && density > 1.15) {
      slowFrames = 0
      cap = Math.max(1.1, density * 0.84)
      resizeProduct()
    } else if (elapsed < 45 && slowFrames > 0) slowFrames--
    time = motion ? time + dt : 0
    const alpha = motion ? 1 - Math.exp(-19 * dt) : 1
    settle(left, alpha)
    settle(right, alpha)
    zoom += (aim - zoom) * alpha
    const floating = motion ? Math.sin(time * 1.25) : 0
    const studio = props.mode === 'studio',
      phone = props.mode === 'phone',
      layers = props.mode === 'layers'
    const intro = motion ? Math.pow(1 - clamp((now - entered) / 735, 0, 1), 3) : 0
    const pulse = motion ? Math.sin(clamp((now - change) / 360, 0, 1) * Math.PI) : 0
    const split = layers ? 1 - intro : studio ? 0.74 * intro : 0
    const extent = (studio ? 6.91 : phone ? 3.45 : layers ? 5.5 : 6.76) / camera.aspect
    const size = Math.max(extent, studio ? 6.15 : phone ? 5.93 : layers ? 5.92 : 4.85)
    const expansion = studio && zoom > 1 ? zoom - 1 : 0
    const a = target === left ? zoom : zoom - expansion * 0.75
    const b = target === right ? zoom : zoom - expansion * 0.75
    const dx = (target === left ? 0.54 : -0.54) * expansion
    const phonePose: Pose = [
      (studio ? -1.675 : 0) + dx - intro * 0.24,
      floating * 0.044 - 0.19 * intro,
      left.pitch - 0.048,
      left.yaw + (studio ? 0.282 : 0.154) + floating * 0.048 + intro * 0.56,
      studio ? -0.048 : -0.028,
      a * (1 + pulse * 0.012),
    ]
    const cardPose: Pose = [
      (studio ? 1.275 : 0) + dx - 0.54 * split,
      (studio ? 0.026 : 0) - floating * 0.071 + 0.24 * split,
      right.pitch + 0.025 + split * 0.15,
      right.yaw + (studio ? -0.16 : -0.118) + 0.038 * floating + 0.61 * split - 0.62 * intro,
      (studio ? 0.057 : -0.032) + 0.047 * intro,
      b * (1 + 0.014 * pulse),
    ]
    if (renderer && rig) {
      camera.zoom = (2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360)) / size
      camera.updateProjectionMatrix()
      pose(rig.phone, phonePose, -0.05)
      pose(rig.card, cardPose, studio ? 0.96 : 0)
      rig.separate(split)
      const t = motion ? clamp((now - stamped) / 640, 0, 1) : 1
      rig.stamp.visible = t < 1
      if (rig.stamp.visible) {
        const height = phone
          ? props.platform === 'apple'
            ? 1.0
            : -0.8
          : props.platform === 'apple'
            ? 0.98
            : -1.58
        rig.stamp.position.set(
          (phone ? -0.38 : -0.6) * t,
          height * t,
          (phone ? 0.27 : 0.082) + 2.7 * (1 - t) ** 2,
        )
        rig.stamp.rotation.set(0, -Math.PI * 2 * t, -0.65 * (1 - t))
        rig.stamp.scale.setScalar(Math.min(1, (1 - t) * 2.4))
      }
      renderer.render(scene, camera)
    } else fallback?.frame(size, phonePose, cardPose, split)
    if (motion) redraw()
  }

  function choose(clientX: number) {
    const px = clientX - container.getBoundingClientRect().left
    target = props.mode === 'phone' || (props.mode === 'studio' && px < width * 0.45) ? left : right
  }
  let tap = false,
    lastTap = 0,
    travel = 0
  function pointerDown(e: PointerEvent) {
    if (e.button !== 0) return
    container.setPointerCapture(e.pointerId)
    touched.set(e.pointerId, [e.clientX, e.clientY])
    tap = e.pointerType === 'touch' && touched.size === 1
    travel = 0
    if (touched.size === 1) choose(e.clientX)
    container.style.cursor = 'grabbing'
  }
  function pointerMove(e: PointerEvent) {
    const prev = touched.get(e.pointerId)
    if (!prev) return
    const x = e.clientX,
      y = e.clientY
    travel += Math.hypot(x - prev[0], y - prev[1])
    if (touched.size === 1) {
      target.y += (x - prev[0]) * 0.013
      target.x = clamp(target.x + (y - prev[1]) * 0.009, -0.91, 0.91)
    } else {
      const [x2, y2] = Array.from(touched).find(([id]) => id !== e.pointerId)![1]
      aim = clamp(
        (aim * Math.hypot(x - x2, y - y2)) / Math.max(1, Math.hypot(prev[0] - x2, prev[1] - y2)),
        0.72,
        1.75,
      )
    }
    touched.set(e.pointerId, [x, y])
    redraw()
  }
  function pointerUp(e: PointerEvent) {
    touched.delete(e.pointerId)
    if (touched.size) return
    container.style.cursor = 'grab'
    if (tap && travel < 8 && e.type === 'pointerup') {
      if (lastTap && performance.now() - lastTap < 290) reset()
      lastTap = performance.now()
    } else lastTap = 0
  }
  function zoomWheel(e: WheelEvent) {
    if (e.ctrlKey || e.metaKey) return
    e.preventDefault()
    choose(e.clientX)
    aim = clamp(aim * Math.exp(-0.0014 * e.deltaY), 0.72, 1.75)
    redraw()
  }
  function shortcut(e: KeyboardEvent) {
    switch (e.key) {
      case 'ArrowLeft':
        target.y -= 0.35
        break
      case 'ArrowRight':
        target.y += 0.35
        break
      case 'ArrowUp':
        target.x = Math.max(-0.91, target.x - 0.14)
        break
      case 'ArrowDown':
        target.x = Math.min(0.91, target.x + 0.14)
        break
      case '+':
      case '=':
        aim = Math.min(1.75, aim + 0.1)
        break
      case '-':
        aim = Math.max(0.72, aim - 0.1)
        break
      case 'Home':
      case '0':
        reset()
        break
      default:
        return
    }
    e.stopPropagation()
    e.preventDefault()
    redraw()
  }

  const signal = new AbortController()
  const options = { signal: signal.signal }
  container.addEventListener('keydown', shortcut, options)
  container.addEventListener('dblclick', reset, options)
  container.addEventListener('wheel', zoomWheel, { ...options, passive: false })
  container.addEventListener('pointerdown', pointerDown, options)
  container.addEventListener('pointermove', pointerMove, options)
  container.addEventListener('pointerup', pointerUp, options)
  container.addEventListener('pointercancel', pointerUp, options)
  document.addEventListener('visibilitychange', redraw, options)
  const bounds = new ResizeObserver(resizeProduct)
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    redraw()
  })
  watch.observe(container)
  bounds.observe(container)
  resizeProduct()
  update(initial)

  load('identity', '/cardevo-lockup.svg')
  document.fonts?.ready.then(paint)
  return {
    update,
    dispose() {
      destroyed = true
      bounds.disconnect()
      watch.disconnect()
      signal.abort()
      cancelAnimationFrame(queued)
      release(scene)
      renderer?.dispose()
      renderer?.forceContextLoss()
      canvas.remove()
    },
  }
}

export function Product(props: Preview) {
  const host = useRef<HTMLDivElement>(null)
  const display = useRef<ReturnType<typeof mount> | null>(null)
  useLayoutEffect(() => {
    const view = mount(host.current!, props)
    display.current = view
    return () => {
      view.dispose()
      display.current = null
    }
  }, [])
  useLayoutEffect(() => {
    display.current?.update(props)
  }, [props])
  const hint = props.en
    ? 'Rotate with arrows or drag. Pinch or use + and − to zoom. Double tap or Home to reset.'
    : 'Obracaj strzałkami lub przeciągając. Przybliż dwoma palcami lub klawiszami + i −. Podwójne dotknięcie lub Home przywraca widok.'
  const target =
    props.mode === 'gallery'
      ? props.en
        ? 'Pass gallery'
        : 'Galeria kart'
      : [
          props.program.name,
          props.platform === 'apple' ? 'Apple Wallet' : 'Google Wallet',
          props.amount + ' / ' + props.program.goal,
          props.program.reward,
          'Demo',
        ].join(', ')
  return (
    <div
      ref={host}
      role="group"
      tabIndex={0}
      aria-label={target + '. ' + hint}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        touchAction: 'none',
        cursor: 'grab',
      }}
    />
  )
}
export default Product
