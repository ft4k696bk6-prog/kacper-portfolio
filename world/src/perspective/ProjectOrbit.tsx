import { useEffect, useRef } from 'react'
import { baiEvent } from '@/lib/bai/analytics'
import type { Signal } from '../bai/signals'
import './projectOrbit.css'

const shapes: Record<string, Signal> = {
  starcars: 'car', isto: 'cup', crm: 'chart', cardevo: 'card', bai: 'bulb',
}

// The link works before hydration. Only load the 3D surfaces when the
// portrait is in view. The projector handles visibility and frame pacing.
export function ProjectOrbit({ en }: { en: boolean }) {
  const tile = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    const link = tile.current!
    const canvas = link.querySelector('canvas')!
    const scene = link.parentElement!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    const events = new AbortController()
    const { signal } = events
    let visible = false, loading = false
    let player: ReturnType<typeof import('../bai/projector').mountProjector>
    const still = () => motion.matches || connection?.saveData || document.documentElement.hasAttribute('data-still')
    function update() {
      if (still()) {
        player?.dispose()
        player = undefined
        delete link.dataset.shape
        return
      }
      if (!visible || player || loading) return
      loading = true
      void import('../bai/projector').then(({ mountProjector }) => {
        if (signal.aborted || still()) return
        player = mountProjector(canvas, link, false, pose => {
          if (typeof pose === 'string') link.dataset.shape = pose
        })
        react()
      }).catch(() => { /* Keep the static mark if the optional chunk is unavailable. */ })
        .finally(() => { loading = false })
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update() })
    observer.observe(link)
    motion.addEventListener('change', update, { signal })
    let focused = '', pointed = ''
    const react = () => player?.respond(shapes[pointed || focused] ?? 'orbit')
    for (const project of scene.querySelectorAll<HTMLElement>('[data-portfolio-tile]')) {
      const id = project.dataset.portfolioTile!
      project.addEventListener('pointerenter', () => { pointed = id; react() }, { signal })
      project.addEventListener('pointerleave', () => { pointed = ''; react() }, { signal })
      project.addEventListener('focus', () => { focused = id; react() }, { signal })
      project.addEventListener('blur', () => { focused = ''; react() }, { signal })
    }
    return () => {
      events.abort()
      observer.disconnect()
      player?.dispose()
    }
  }, [])
  return (
    <a ref={tile} href={en ? '/en/b-ai/' : '/b-ai/'} data-portfolio-tile="bai" className="project-orbit"
      aria-label={en ? 'Explore B-AI' : 'Poznaj B-AI'} onClick={() => baiEvent('bai_try','hero')}>
      <span className="project-form" aria-hidden="true">
        <img src="/bai/orbit.svg" alt="" width="137" height="137" draggable={false}/>
        <canvas width="270" height="270"/>
      </span>
      <span className="project-sign">
        <img src="/bai/wordmark.svg" alt="" width="49" height="18" draggable={false}/>
      </span>
    </a>
  )
}
