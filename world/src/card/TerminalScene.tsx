import { useEffect, useRef } from 'react'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { dispose, env } from '../museum/exhibit'
import { handset } from './productModel'
import type { TerminalStage } from './Terminal'

export interface BenchProps {
  stage: TerminalStage
  en: boolean
  still: boolean
  cover: boolean
  turn: number
  quality: 'Performance' | 'Balanced' | 'Ultra'
  onReady: () => void
  onFailure: () => void
}

const plateFile = '/cardevo/sculta-nfc.glb'
const plateScale = 23
const ratio = { Performance: 1, Balanced: 1.6, Ultra: 2 }

function handsetScreen() {
  const canvas = document.createElement('canvas')
  canvas.width = 530
  canvas.height = 1130
  const c = canvas.getContext('2d')!
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  const material = new T.MeshBasicMaterial({ map: texture, toneMapped: false })
  function draw(stage: TerminalStage, en: boolean) {
    const localized = (pl: string, english: string) => en ? english : pl
    const width = canvas.width
    const height = canvas.height
    const wash = c.createLinearGradient(0, 0, width * .8, height)
    wash.addColorStop(0, '#222a27')
    wash.addColorStop(1, '#080d0c')
    c.fillStyle = wash
    c.fillRect(0, 0, width, height)
    c.fillStyle = '#e9e9df'
    c.font = '500 29px sans-serif'
    c.fillText('9:41', 35, 54)
    c.font = '600 27px sans-serif'
    c.fillText(stage >= 2 ? 'PORTFEL / WALLET' : 'CARDEVO', 35, 153)
    c.font = '650 60px sans-serif'
    c.fillText(stage === 0 ? 'Cardevo' : 'Luma Café', 35, 229)
    c.font = '400 28px sans-serif'
    c.fillStyle = '#c9d0c6'
    const details = [
      localized('Czeka na zbliżenie', 'Ready to tap'),
      localized('Karta do dodania', 'Pass available'),
      localized('Karta zapisana lokalnie', 'Pass saved locally'),
      localized('Pieczątka dodana', 'Stamp added'),
    ]
    c.fillText(details[stage], 35, 284)
    c.fillStyle = '#d7efd1'
    c.beginPath()
    c.roundRect(35, 400, 460, 425, 35)
    c.fill()
    c.fillStyle = '#172721'
    c.font = '600 41px sans-serif'
    c.fillText(stage === 0 ? 'NFC' : 'Luma Café', 67, 486)
    c.font = '400 25px sans-serif'
    c.fillText(localized('PRÓBA TECHNICZNA', 'TECHNICAL DEMO'), 67, 531)
    if (stage === 0) {
      c.beginPath()
      c.arc(218, 674, 9, 0, 2 * Math.PI)
      c.fill()
      c.lineWidth = 9
      c.lineCap = 'round'
      c.strokeStyle = '#172721'
      for (const r of [43, 74, 105]) {
        c.beginPath()
        c.arc(216, 674, r, -.65, .65)
        c.stroke()
      }
    } else {
      for (let i = 0; i < 6; i++) {
        const col = i % 3
        const row = Math.floor(i / 3)
        c.beginPath()
        c.arc(107 + 134 * col, 628 + 109 * row, 30, 0, 2 * Math.PI)
        if (stage === 3 && i === 0) c.fill()
        c.strokeStyle = '#52644d'
        c.lineWidth = 2
        c.stroke()
      }
    }
    texture.needsUpdate = true
  }
  return { material, draw }
}

function contactShade(x: number, width: number, depth: number) {
  const shade = new T.Mesh(new T.PlaneGeometry(width, depth), new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 tile; void main(){tile=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 tile; void main(){vec2 p=(tile-.5)*2.;float r=dot(p,p);gl_FragColor=vec4(.02,.015,.01,.46*exp(-4.2*r)*(1.-smoothstep(.65,1.,r)));}`,
  }))
  shade.rotation.x = -Math.PI / 2
  shade.position.set(x, .003, 0)
  shade.renderOrder = 2
  return shade
}

function mount(canvas: HTMLCanvasElement, live: { current: BenchProps }) {
  const options = { alpha: true, antialias: live.current.quality !== 'Performance', powerPreference: 'low-power' as const }
  const context = canvas.getContext('webgl2', options) as WebGL2RenderingContext | null
  if (!context) throw new Error('WebGL 2 unavailable')
  const renderer = new T.WebGLRenderer({ canvas, context, ...options })
  renderer.setClearColor(0, 0)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.17
  const scene = new T.Scene()
  const reflection = env()
  scene.environment = reflection
  scene.environmentIntensity = .95
  scene.add(new T.HemisphereLight(0xfff0d8, 0x43504f, 1.7))
  const key = new T.DirectionalLight(0xffedd5, 2.8)
  key.position.set(-4, 7, 7)
  const rim = new T.DirectionalLight(0xc0e1ed, 2.45)
  rim.position.set(6, 6, -6)
  scene.add(key, rim)
  const camera = new T.PerspectiveCamera(27, 1, .1, 52)
  const table = new T.Mesh(new RoundedBoxGeometry(7.7, .24, 4.65, 3, .11), new T.MeshStandardMaterial({
    color: 0x978879,
    metalness: .34,
    roughness: .39,
  }))
  table.position.set(0, -.12, -.46)
  scene.add(table)
  const plateShade = contactShade(-1.5, 3.25, 2.2)
  const phoneShade = contactShade(1.58, 2.75, 1.9)
  scene.add(plateShade, phoneShade)

  const plate = new T.Group()
  plate.position.set(-1.46, 0, 0)
  plate.scale.setScalar(plateScale)
  scene.add(plate)
  const phone = new T.Group()
  const screen = handsetScreen()
  handset(phone, screen.material, 'apple')
  phone.scale.setScalar(.63)
  scene.add(phone)

  let rearCover: T.Object3D | undefined
  let loaded = false
  let active = true
  let visible = true
  let notified = false
  let queued = 0
  let width = 0
  let height = 0
  let lastTime = 0
  let prevStage: TerminalStage | undefined
  let prevEn = !live.current.en
  let tapTime: number | undefined
  let tapSettled = false
  let prevTurn = 0
  let wasOpen = live.current.cover
  let dragAngle = 0
  let targetElevation = 0
  let yaw = 0
  let elevation = 0
  let separation = 0
  let lastTouch: { id: number; x: number; y: number } | undefined
  let slowFrames = 0
  let limit = 2

  function size() {
    width = Math.round(canvas.clientWidth)
    height = Math.round(canvas.clientHeight)
    if (!width || !height) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratio[live.current.quality], limit, Math.sqrt(1100000 / (width * height))))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    redraw()
  }
  function redraw() {
    if (active && visible && width && height && !document.hidden && !queued)
      queued = requestAnimationFrame(frame)
  }
  function frame(now: number) {
    queued = 0
    const p = live.current
    if (!active || !visible || document.hidden) return
    const delta = lastTime ? now - lastTime : 16
    lastTime = now
    if (delta > 37 && delta < 120) slowFrames++
    else slowFrames = Math.max(0, slowFrames - 1)
    if (slowFrames >= 6 && renderer.getPixelRatio() > 1) {
      limit = Math.max(1, renderer.getPixelRatio() - .22)
      slowFrames = 0
      size()
    }
    const a = p.still ? 1 : 1 - Math.exp(-Math.min(delta, 48) * .014)
    if (p.turn !== prevTurn || p.cover !== wasOpen || (p.stage !== prevStage && p.stage === 0)) {
      if (p.turn === 0) {
        dragAngle = 0
        targetElevation = 0
      } else dragAngle += (p.turn - prevTurn) * (Math.PI / 5)
      prevTurn = p.turn
    }
    wasOpen = p.cover
    if (p.stage !== prevStage || p.en !== prevEn) {
      if (p.stage === 1 && prevStage === 0) {
        tapTime = now
        tapSettled = false
      } else if (p.stage !== 1) tapTime = undefined
      prevStage = p.stage
      prevEn = p.en
      screen.draw(p.stage === 1 && !p.still && !tapSettled ? 0 : p.stage, p.en)
    }
    const tapProgress = p.still || tapTime === undefined ? 1 : Math.min(1, (now - tapTime) / 1080)
    if (p.stage === 1 && !tapSettled && tapProgress >= .57) {
      screen.draw(1, p.en)
      tapSettled = true
    }
    const tap = Math.sin(Math.PI * tapProgress) ** 2
    const aim = (p.cover ? Math.PI * .83 : -.18) + dragAngle
    yaw += (aim - yaw) * a
    elevation += (targetElevation - elevation) * a
    separation += ((p.cover ? 1 : 0) - separation) * a
    plate.rotation.y = yaw
    plate.position.x = -1.46 + .48 * separation
    plateShade.position.x = plate.position.x
    if (rearCover) {
      rearCover.position.set(.023 * separation, .026 * separation, -.046 * separation)
    }
    phone.position.set(1.47 - tap * 2.45, 1.83 + .1 * tap, .255 + tap * .47)
    phone.rotation.set(-.105, -.22 + tap * .72, .19 - tap * .4)
    phoneShade.position.x = phone.position.x
    const compactLandscape = height < 325 && camera.aspect > 1.35
    const span = Math.max(compactLandscape ? 1.17 : 1, 1.67 / camera.aspect)
    camera.position.set(0, 3.84 + elevation * 2.25 + .92 * (span - 1), 8.65 * span)
    camera.lookAt(0, 1.47, 0)
    if (loaded) {
      renderer.render(scene, camera)
      if (!notified) {
        notified = true
        p.onReady()
      }
    }
    const settling = Math.abs(aim - yaw) + Math.abs(targetElevation - elevation) + Math.abs((p.cover ? 1 : 0) - separation) > .001
    if (tapProgress < 1 || settling) redraw()
  }
  function down(event: PointerEvent) {
    if (lastTouch || !event.isPrimary || event.button !== 0) return
    canvas.setPointerCapture(event.pointerId)
    lastTouch = { id: event.pointerId, x: event.clientX, y: event.clientY }
    canvas.classList.add('is-grabbed')
  }
  function move(event: PointerEvent) {
    if (lastTouch?.id !== event.pointerId) return
    dragAngle += (event.clientX - lastTouch.x) * .014
    targetElevation = T.MathUtils.clamp(targetElevation + (event.clientY - lastTouch.y) * .009, -.75, .9)
    lastTouch = { id: event.pointerId, x: event.clientX, y: event.clientY }
    redraw()
  }
  function up(event: PointerEvent) {
    if (lastTouch?.id !== event.pointerId) return
    lastTouch = undefined
    canvas.classList.remove('is-grabbed')
  }
  function lost(event: Event) {
    event.preventDefault()
    live.current.onFailure()
  }

  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('lostpointercapture', up)
  canvas.addEventListener('webglcontextlost', lost)
  document.addEventListener('visibilitychange', redraw)
  const resize = new ResizeObserver(size)
  resize.observe(canvas)
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    redraw()
  })
  observer.observe(canvas)
  new GLTFLoader().load(plateFile, ({ scene: model }) => {
    if (!active) {
      dispose(model)
      return
    }
    model.traverse((part) => {
      if (part.name.startsWith('Gniazdo_tagu')) rearCover = part
    })
    plate.add(model)
    loaded = true
    redraw()
  }, undefined, () => {
    if (active) live.current.onFailure()
  })
  size()
  return {
    redraw,
    resize: size,
    destroy() {
      active = false
      cancelAnimationFrame(queued)
      resize.disconnect()
      observer.disconnect()
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('lostpointercapture', up)
      canvas.removeEventListener('webglcontextlost', lost)
      document.removeEventListener('visibilitychange', redraw)
      dispose(scene)
      reflection.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

export default function TerminalScene(props: BenchProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const input = useRef(props)
  const scene = useRef<ReturnType<typeof mount> | undefined>(undefined)
  input.current = props
  useEffect(() => {
    try {
      scene.current = mount(canvas.current!, input)
    } catch {
      input.current.onFailure()
    }
    return () => scene.current?.destroy()
  }, [])
  useEffect(() => {
    scene.current?.redraw()
  }, [props.stage, props.en, props.cover, props.turn, props.still])
  useEffect(() => {
    scene.current?.resize()
  }, [props.quality])
  return <canvas ref={canvas} className="cd-bench-canvas" data-profile={props.quality} aria-hidden="true" />
}
