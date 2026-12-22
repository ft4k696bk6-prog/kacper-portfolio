import { baiEvent } from '@/lib/bai/analytics'
import { projectPreview } from '@/lib/project-preview'
import { projectLinks } from '../engineering/bridge'
import { experiencePath } from '../routes'
import { useEffect, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { categories, projects, projectURL } from './projectData'
import { Line } from './Line'
import './projects.css'

type Filter = keyof typeof categories
const filters = Object.keys(categories) as Filter[]

type Grab = {
  x: number
  y: number
  left: number
  limit: number
  pointer: number | null
  book: HTMLElement | null
  held: boolean
}

function useBookShelf(filter: Filter, engineering: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const shelf = ref.current!
    const controller = new AbortController()
    const { signal } = controller
    let grab: Grab | null = null
    let hold: number | undefined
    let suppressClick = false

    function release() {
      window.clearTimeout(hold)
      if (!grab) return
      const { book, pointer } = grab
      grab = null
      if (pointer !== null && shelf.hasPointerCapture(pointer)) shelf.releasePointerCapture(pointer)
      delete shelf.dataset.dragging
      if (book) {
        delete book.dataset.lifted
        book.style.removeProperty('--grab-x')
        book.style.removeProperty('--grab-y')
        book.style.removeProperty('--grab-tilt')
      }
    }

    function lift() {
      if (!grab) return
      grab.held = suppressClick = true
      shelf.dataset.dragging = 'true'
      if (grab.book) grab.book.dataset.lifted = 'true'
    }

    function begin(target: EventTarget | null, point: PointerEvent | Touch, pointer: number | null) {
      release()
      suppressClick = false
      if (!(target instanceof Element) || target.closest('a')) return
      const book = target.closest<HTMLElement>('.project-book')
      if (!book && pointer === null) return
      grab = {
        x: point.clientX, y: point.clientY, left: shelf.scrollLeft,
        limit: Math.max(0, shelf.scrollWidth - shelf.clientWidth), pointer, book, held: false,
      }
      if (pointer === null) hold = window.setTimeout(lift, 330)
    }

    // Keep source order and the active project. At either stop the book
    // stretches a little past the rail, then springs back on release.
    function move(g: Grab, dx: number, dy: number) {
      const requested = g.left - dx
      const bounded = Math.max(0, Math.min(g.limit, requested))
      shelf.scrollLeft = bounded
      const pull = Math.tanh(dx / 75)
      const stretch = Math.tanh((bounded - requested) / 80)
      g.book?.style.setProperty('--grab-x', (pull * 6 + stretch * 30) + 'px')
      g.book?.style.setProperty('--grab-y', (Math.tanh(dy / 55) * 6) + 'px')
      g.book?.style.setProperty('--grab-tilt', (pull * 0.85) + 'deg')
    }

    shelf.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch' && e.isPrimary && e.button === 0) begin(e.target, e, e.pointerId)
    }, { signal })
    shelf.addEventListener('pointermove', e => {
      if (!grab || grab.pointer !== e.pointerId) return
      const dx = e.clientX - grab.x
      if (!grab.held) {
        if (Math.abs(dx) <= 5) return
        shelf.setPointerCapture(e.pointerId)
        lift()
      }
      move(grab, dx, e.clientY - grab.y)
    }, { signal })
    const endPointer = (e: PointerEvent) => {
      if (grab?.pointer === e.pointerId && !shelf.hasPointerCapture(e.pointerId)) release()
    }
    shelf.addEventListener('pointerleave', endPointer, { signal })
    shelf.addEventListener('lostpointercapture', endPointer, { signal })
    shelf.addEventListener('pointerup', e => { if (grab?.pointer === e.pointerId) release() }, { signal })
    shelf.addEventListener('pointercancel', e => { if (grab?.pointer === e.pointerId) release() }, { signal })

    // Normal swipes keep native scrolling and momentum. Claim the touch
    // only after a stationary hold, before Safari starts scrolling.
    shelf.addEventListener('touchstart', e => {
      if (e.touches.length === 1) begin(e.target, e.touches[0], null)
      else release()
    }, { signal, passive: true })
    shelf.addEventListener('touchmove', e => {
      if (grab?.pointer !== null || e.touches.length !== 1) return
      const dx = e.touches[0].clientX - grab.x
      const dy = e.touches[0].clientY - grab.y
      if (!grab.held) {
        if (Math.hypot(dx, dy) > 7) release()
        return
      }
      if (e.cancelable) e.preventDefault()
      move(grab, dx, dy)
    }, { signal, passive: false })
    shelf.addEventListener('touchend', e => {
      if (grab?.pointer !== null) return
      if (grab.held && e.cancelable) e.preventDefault()
      release()
    }, { signal, passive: false })
    shelf.addEventListener('touchcancel', release, { signal })
    shelf.addEventListener('contextmenu', e => {
      if (grab?.pointer === null) e.preventDefault()
    }, { signal })
    shelf.addEventListener('click', e => {
      if (suppressClick && e.detail > 0) {
        e.preventDefault()
        e.stopPropagation()
        suppressClick = false
      }
    }, { signal, capture: true })
    window.addEventListener('blur', release, { signal })
    document.addEventListener('visibilitychange', release, { signal })
    return () => { release(); controller.abort() }
  }, [filter, engineering])
  return ref
}

export default function Projects({ engineering, en }: { engineering: boolean; en: boolean }) {
  const [active, select] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const shelf = useBookShelf(filter, engineering)
  const items = projects.filter((p) => filter === 'all' || p.category === filter)
  const t = (text: string) => {
    const [pl, english] = text.split('~')
    return en && english ? english : pl
  }
  const line = (business: string, technical: string, visible = true) => {
    const value = t(engineering ? technical : business)
    return visible ? <Line value={value} other={t(engineering ? business : technical)} /> : value
  }
  return (
    <section id="projects" aria-labelledby="projects-heading">
      <div className="book-shelf">
        <p className="book-eyebrow">
          {line('Projekty i współprace~Projects & collaborations', 'Architektura i integracje~Architecture & integrations')}
        </p>
        <h2 id="projects-heading">{line('Realizacje~Selected work.', 'Kod i systemy~Technical work.')}</h2>
        <div className="book-filters" role="group" aria-label={en ? 'Project categories' : 'Kategorie realizacji'}>
          {filters.map((id) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => {
              if (filter !== id) { setFilter(id); select('') }
            }}>
              {t(categories[id])}
            </button>
          ))}
        </div>
        <p className="book-browse-hint">
          <span>{en ? 'Click or drag a project' : 'Kliknij lub przeciągnij projekt'}</span>
          <span>{en ? 'Swipe or hold to lift a project' : 'Przesuń lub przytrzymaj projekt'}</span>
        </p>
        <div ref={shelf} key={filter} className="project-accordion image-books">
          {items.map((p) => {
            const selected = (active || items[0].path) === p.path
            const title = t(p.title)
            return (
              <article key={p.path} className="project-book" data-active={selected}>
                <button
                  type="button"
                  className="project-book-toggle"
                  aria-expanded={selected}
                  aria-label={(en ? 'Expand ' : 'Rozwiń ') + title}
                  onClick={() => select(p.path)}
                >
                  <span className="book-identity" aria-hidden="true">
                    {p.image === 'b-ai' ? (
                      <span className="book-bai"><img src="/bai/orbit.svg" width="32" height="32" alt="" draggable="false" /><img src="/bai/wordmark.svg" width="65" height="24" alt="" draggable="false" /></span>
                    ) : p.logo ? (
                      <span className="book-brand-logo"><img src={'/images/brands/' + p.logo} alt="" draggable={false} /></span>
                    ) : p.mark}
                  </span>
                  {!selected && <Plus size={20} aria-hidden="true" />}
                </button>
                <div className="project-book-preview" aria-hidden="true">
                  {selected && (p.image ? (
                    <img {...projectPreview(p.image === 'b-ai'
                      ? '/bai/showcase/' + (en ? 'en' : 'pl') + '-desktop-panel.jpg'
                      : '/images/projects/' + p.image + '.jpg', 'book')} alt="" loading="lazy" decoding="async" draggable={false} />
                  ) : (
                    <div className="editorial-cover">
                      <span>{t(categories[p.category])}</span>
                      <strong>{t(p.editorial!)}</strong>
                    </div>
                  ))}
                </div>
                <div className="project-book-content" aria-hidden={!selected}>
                  <p className="book-category">{line(categories[p.category], p.technology, selected)}</p>
                  <h3>{title}</h3>
                  <p className="book-description">{line(p.business, p.engineering, selected)}</p>
                  <div className="project-book-links">
                    <a href={engineering ? projectLinks(p.path, en)?.engineering ?? projectURL(p.path, en) : projectURL(p.path, en)} tabIndex={selected ? 0 : -1}>
                      {engineering ? (en ? 'View project' : 'Zobacz projekt') : t(p.link)}
                    </a>
                    {!engineering && p.path === '/case-studies/b-crm' ? (
                      <a href={en ? '/en/contact?service=CRM' : '/kontakt?usluga=CRM'} tabIndex={selected ? 0 : -1}>
                        {en ? 'Book a demo' : 'Umów demo'}
                      </a>
                    ) : p.path === '/case-studies/b-ai' ? (
                      <a href={en ? '/en/b-ai/' : '/b-ai/'} tabIndex={selected ? 0 : -1} onClick={() => baiEvent('bai_try', 'projects')}>
                        {en ? 'Try it' : 'Wypróbuj'}
                      </a>
                    ) : p.demo && (
                      <a href={p.demo} target={p.demo.startsWith('/') ? undefined : '_blank'} rel="noopener noreferrer" tabIndex={selected ? 0 : -1}>
                        {p.demo === experiencePath ? (en ? 'Play' : 'Zagraj') : 'Live'}
                      </a>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
