export type MissionProps = {
  id: number
  pl: boolean
  complete: () => void
  signal: (step: number, value?: number) => void
}
export type Quality = 'Auto' | 'Ultra' | 'Balanced' | 'Performance'
export type SceneState = {
  id: number
  focus: boolean
  quality: Quality
  still: boolean
  wire: boolean
  done: number[]
  finale: boolean
  open: boolean
}
