import { memo, useEffect, useRef, useState } from 'react'
import { mountProjector, observeCanvas } from './projector'
import { kindOf, nameOf, tintOf, type Pose } from './poses'

export function useStill() {
  // Keep the first render still until the visitor's preferences are known.
  const [still, setStill] = useState(true)
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)')
    function update() {
      const connection = (navigator as Navigator & { connection?: { saveData: boolean } }).connection
      setStill(!!(query.matches || connection?.saveData || document.documentElement.hasAttribute('data-still')))
    }
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return still
}

// The same separated points continue into the two waves behind the mark.
function drawSky(canvas: HTMLCanvasElement, still: boolean) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  let frame = 0, width = 0, height = 0, time = 0, last = 0
  let visible = true, px = 0, py = 0, targetX = 0, targetY = 0
  let seed = 391
  const rand = () => {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }
  const particles = Array.from({ length: 2300 }, () => ({
    u: rand(), v: rand(), z: rand(), size: .3 + Math.pow(rand(), 6) * 1.65, delay: rand() * 6.28,
  }))
  const strands = [
    { hue: ['#5876ff', '#81caff', '#9581fa', '#bd8bff', '#663aee'] },
    { hue: ['#6750f6', '#6565e6', '#a8bbfe', '#848bff', '#9966dd'] },
  ]
  function paint() {
    if (!ctx || !width || !height) return
    const mobile = width < 670
    const amp = height * (mobile ? .62 : 1)
    ctx.clearRect(0, 0, width, height)
    ctx.globalCompositeOperation = 'lighter'
    const wave = (u: number, h: number, s: number) => {
      const x = u - .5
      const breadth = Math.pow(Math.abs(x * 2), 1.32)
      const phase = time * .24 + s * 2.7
      const displacement = (.145 * Math.cos(x * 7.7 + phase * .7 + h * 2.4 + s)
        + .086 * Math.sin(x * 14 + phase - h * 1.9) + h * .12) * breadth
      return height * .48 + amp * (displacement + .016 * Math.sin(phase + x * 14 + h) + .032 * h)
        + (py * 28 + px * x * 24) * (1 - breadth) * Math.cos(h)
    }
    for (let s = 0; s < strands.length; s++) {
      const grad = ctx.createLinearGradient(0, 0, width, 0)
      strands[s].hue.forEach((c, i) => grad.addColorStop(i / 4, c))
      ctx.fillStyle = grad
      const n = mobile ? 20 : 32
      for (let line = 0; line < n; line++) {
        const h = (line / (n - 1) - .5) * 2
        ctx.globalAlpha = (.043 + Math.pow(1 - Math.abs(h), 1.5) * .34) * (s ? .74 : 1)
        ctx.beginPath()
        const points = Math.min(290, Math.round(width / (mobile ? 5 : 6)))
        const r = (line % 7 ? .72 : .96) * (mobile ? .85 : 1)
        const drift = line * .618 + time * (.32 + .05 * h) * (s ? 1 : -1)
        for (let i = 0; i < points; i++) {
          const u = (i + drift - Math.floor(drift)) / points
          const x = u * width, y = wave(u, h, s)
          ctx.moveTo(x + r, y)
          ctx.arc(x, y, r, 0, Math.PI * 2)
        }
        ctx.fill()
      }
      ctx.fillStyle = grad
      for (let i = s; i < (mobile ? 1040 : particles.length); i += 2) {
        const p = particles[i]
        const u = (p.u + time * .0035 * (1 + p.z)) % 1
        const h = (p.v - .5) * 2
        const spread = h * h * (p.z - .5) * height * 1.25
        const y = wave(u, h, s) + spread + 3 * Math.sin(p.delay + time * .3) + py * p.z * 16
        const x = width * u + px * p.z * 16
        const light = (.56 + .4 * Math.cos(p.delay + time * .65))
        const size = p.size * (mobile ? .7 : .94)
        ctx.globalAlpha = light * (.28 + .84 * p.z)
        ctx.fillRect(x, y, size, size)
        if (p.size > 1.76 && p.z > .38) {
          ctx.globalAlpha = light * .18
          ctx.fillRect(x - size, y + size * .4, size * 3, .7)
          ctx.fillRect(x + size * .4, y - size, .7, size * 3)
          ctx.globalAlpha = light * .045
          ctx.beginPath()
          ctx.arc(x, y, size * 3, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
    ctx.globalAlpha = 1
  }
  function tick(now: number) {
    if (now - last >= 1000 / 30 - 1) {
      time += Math.min(60, now - last) * .001
      last = now
      px += (targetX - px) * .065
      py += (targetY - py) * .065
      paint()
    }
    frame = requestAnimationFrame(tick)
  }
  function visibility() {
    cancelAnimationFrame(frame)
    if (visible && !still && !document.hidden) frame = requestAnimationFrame(tick)
  }
  const stopResize = observeCanvas(canvas, () => {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const scale = Math.min(devicePixelRatio, width < 800 ? 1.75 : 1.4)
    if(canvas.width!==Math.floor(width*scale))canvas.width = width * scale
    if(canvas.height!==Math.floor(height*scale))canvas.height = height * scale
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    paint()
  })
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; visibility() })
  function follow(e: PointerEvent) {
    if (e.pointerType === 'touch') return
    targetX = e.clientX / innerWidth - .5
    targetY = e.clientY / innerHeight - .5
  }
  observer.observe(canvas)
  document.addEventListener('visibilitychange', visibility)
  if (!still) window.addEventListener('pointermove', follow, { passive: true })
  return () => {
    cancelAnimationFrame(frame)
    stopResize()
    observer.disconnect()
    document.removeEventListener('visibilitychange', visibility)
    window.removeEventListener('pointermove', follow)
  }
}

function Sky({ still }: { still: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => drawSky(canvas.current!, still), [still])
  return <div className="ba-sky" aria-hidden="true"><canvas ref={canvas}/></div>
}

type SculptureProps = { still: boolean; cue: Pose; en: boolean; active: boolean; chosen?: { name: Pose }; preview?: boolean }
export const Sculpture = memo(function Sculpture({ still, cue, en, active, chosen, preview }: SculptureProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const engine = useRef<ReturnType<typeof mountProjector>>(undefined)
  const [current, set] = useState<Pose>(cue)
  useEffect(() => {
    engine.current = mountProjector(canvas.current!, button.current!, still, set, preview)
    return () => engine.current?.dispose()
  }, [still, preview])
  useEffect(() => {
    engine.current?.respond(cue)
  }, [cue, still])
  useEffect(() => {
    if (chosen) engine.current?.choose(chosen.name)
  }, [chosen, still])
  const label = nameOf(current, en)
  const help = preview ? en ? 'Rotate preview' : 'Obróć podgląd' : en ? 'Change shape' : 'Zmień kształt'
  return <div className="ba-emblem" data-shape={kindOf(current)} data-colour={tintOf(current)}>
    {!active && <Sky still={still}/>}
    <button className="ba-mark" ref={button} type="button" aria-label={help + ' · ' + label}
      aria-description={preview ? en ? 'Rotate with the arrow keys.' : 'Obracaj strzałkami.'
        : en ? 'Drag to rotate. Use the arrow keys to change shape.' : 'Przeciągnij, żeby obrócić. Zmieniaj kształt strzałkami.'}>
      <img width="220" height="220" src="/bai/orbit.svg" alt="" draggable={false}/>
      <canvas ref={canvas} aria-hidden="true"/>
      {!preview && <span aria-hidden="true">{label} · {en ? 'Next' : 'Dalej'} ↗</span>}
    </button>
  </div>
})

const greetings = [
  ['pl', 'Co mam za Ciebie zrobić?'], ['en', 'What can I do for you?'],
  ['es', '¿Qué puedo hacer por ti?'], ['fr', 'Que puis-je faire pour vous ?'],
  ['de', 'Was kann ich für dich tun?'], ['it', 'Cosa posso fare per te?'],
  ['ja', '何をお手伝いしましょうか？'], ['uk', 'Що мені зробити для вас?'],
]
const codes = '⌁↗✦/░Σ#010≡×<>01Δ▒+'
export function Greeting({ en, paused, project }: { en: boolean; paused: boolean; project: boolean }) {
  const initial = en ? 1 : 0
  const [text, setText] = useState(greetings[initial][1])
  const [lang, setLang] = useState(greetings[initial][0])
  useEffect(() => {
    setLang(greetings[initial][0])
    setText(greetings[initial][1])
    if (paused) return
    let turn = 0, last = 0, elapsed = 0, frame = 0
    const list = [initial, 1 - initial, 2, initial, 3, 4, initial, 5, 6, 7]
    function advance(now: number) {
      elapsed += Math.min(100, now - last)
      last = now
      if (elapsed < 1550) {
        const from = greetings[list[turn]][1]
        const to = greetings[list[(turn + 1) % list.length]][1]
        const step = Math.floor(elapsed / 80)
        const length = Math.round(from.length + (to.length - from.length) * elapsed / 1550)
        let result = ''
        for (let i = 0; i < length; i++) {
          const progress = elapsed / 1550 - i / length * .67
          result += progress >= .32 ? to[i] || '' : progress <= 0 ? from[i] || ''
            : to[i] === ' ' ? ' ' : codes[(step * 7 + 11 * i) % codes.length]
        }
        setText(result)
        frame = requestAnimationFrame(advance)
      } else {
        turn = (turn + 1) % list.length
        setLang(greetings[list[turn]][0])
        setText(greetings[list[turn]][1])
        timer = window.setTimeout(start, list[turn] === initial ? 16000 : 8200)
      }
    }
    function start() {
      if (document.hidden || window.scrollY > innerHeight * .65) {
        timer = window.setTimeout(start, 3000)
        return
      }
      setLang('und')
      elapsed = 0
      last = performance.now()
      frame = requestAnimationFrame(advance)
    }
    let timer = window.setTimeout(start, 16000)
    return () => { clearTimeout(timer); cancelAnimationFrame(frame) }
  }, [paused, initial])
  // Keep the accessible heading stable while the visible question animates.
  const title = project ? (en ? 'B-AI for business' : 'B-AI dla firm') : 'B-AI'
  return <h1 className="ba-greeting" aria-label={title + ' · ' + greetings[initial][1]}>
    <span className="ba-sr">{title} · </span>
    <span aria-hidden="true" lang={lang}>{text.replace('za Ciebie','za\u00a0Ciebie')}</span>
  </h1>
}
