import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
export function Sheet({
  title,
  en,
  close,
  children,
}: {
  title: string
  en: boolean
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  useEffect(() => {
    const area = ref.current?.querySelector('.oa-scroll')
    if (area) area.scrollTop = 0
  }, [title])
  return (
    <dialog
      className="oa-sheet"
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <article>
        <header>
          <h2>{title}</h2>
          <button aria-label={en ? 'Close' : 'Zamknij'} onClick={close}>
            <X />
          </button>
        </header>
        <div className="oa-scroll">{children}</div>
      </article>
    </dialog>
  )
}
