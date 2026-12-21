import { X } from 'lucide-react'
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'

export function Dialog({ en, close, title, type = '', busy = false, children }: {
  en: boolean; close: () => void; title: string; type?: string; busy?: boolean; children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} className={'ba-dialog ' + type} aria-labelledby={id}
    onCancel={e => { e.preventDefault(); close() }}
    onClick={e => { if (e.target === ref.current) close() }}>
    <div className="ba-dialog-content">
      <header><h2 id={id}>{title}</h2><button className="ba-icon" disabled={busy} onClick={close} aria-label={en ? 'Close' : 'Zamknij'}><X/></button></header>
      {children}
    </div>
  </dialog>
}

export const privacyUrl = (en: boolean) => en ? '/en/privacy' : '/polityka-prywatnosci'
