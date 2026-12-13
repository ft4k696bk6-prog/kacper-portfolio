import { memo, useLayoutEffect, useRef } from 'react'
import { lightField } from './lightField'

// A single, decorative scene for both perspectives, including the content below the fold.
export const Backdrop = memo(function Backdrop({ engineering }: { engineering: boolean }) {
  const panel = useRef<HTMLCanvasElement>(null)
  const field = useRef<ReturnType<typeof lightField>>(undefined)
  useLayoutEffect(() => {
    const scene = lightField(panel.current!)
    field.current = scene
    return () => { scene?.dispose(); field.current = undefined }
  }, [])
  useLayoutEffect(() => { field.current?.tune(engineering) }, [engineering])
  return <canvas className="current" aria-hidden="true" ref={panel} />
})
