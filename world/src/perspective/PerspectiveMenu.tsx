import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useId, useRef } from 'react'
import { engineeringPath } from '../engineering/bridge'
import { experiencePath } from '../routes'
import './perspective-menu.css'

type Props = {
  en: boolean
  current: 'engineering' | 'world'
  world?: string
}

export function PerspectiveMenu({ en, current, world = experiencePath }: Props) {
  const panel = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const label = en ? 'Portfolio menu' : 'Menu portfolio'
  const links = [
    ['business', 'Business', en ? '/en/' : '/'],
    ['engineering', 'Engineering', engineeringPath(en)],
    ['world', 'World', world],
  ] as const

  return <>
    <button
      ref={trigger}
      className="perspective-menu-trigger"
      type="button"
      aria-label="Menu"
      aria-haspopup="dialog"
      aria-controls={panelId}
      onClick={() => panel.current?.showModal()}
    >
      <Menu size={19} aria-hidden />
      <span>Menu</span>
    </button>
    <dialog
      ref={panel}
      id={panelId}
      className="perspective-menu-dialog"
      data-perspective-menu
      aria-label={label}
      onClose={() => trigger.current?.focus({ preventScroll: true })}
      onClick={event => {
        if (event.target === event.currentTarget) panel.current?.close()
      }}
      onKeyDown={event => event.stopPropagation()}
    >
      <div className="perspective-menu-content">
        <div className="perspective-menu-heading">
          <h2>{label}</h2>
          <button type="button" className="perspective-menu-close" autoFocus aria-label={en ? 'Close menu' : 'Zamknij menu'} onClick={() => panel.current?.close()}>
            <X size={19} aria-hidden />
          </button>
        </div>
        <nav aria-label={en ? 'Perspective' : 'Perspektywa'}>
          {links.map(([key, text, href]) => (
            <a key={key} href={href} aria-current={current === key ? 'page' : undefined} onClick={event => {
              if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) panel.current?.close()
            }}>{text}<ArrowUpRight size={16} aria-hidden /></a>
          ))}
        </nav>
      </div>
    </dialog>
  </>
}
