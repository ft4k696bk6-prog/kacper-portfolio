import { useRef, useLayoutEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
export function Sheet({
  title,
  node,
  close,
  en,
}: {
  title: string
  node: ReactNode
  close: () => void
  en: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onPointerDown={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="cd-sheet">
        <header>
          <h2>{title}</h2>
          <button aria-label={en ? 'Close' : 'Zamknij'} onClick={close}>
            <X />
          </button>
        </header>
        <div className="cd-sheetbody">{node}</div>
      </div>
    </dialog>
  )
}
