import type { District, Game } from './contract.ts'
import { tx, findProject } from '../museum/registry.ts'

export const sites: { id: District; label: string; color: string; x: number; z: number; route: string }[] = [
  { id: 'b-crm', label: 'B-CRM', color: '#69dfff', x: -4.98, z: -5.28, route: 'b-crm' },
  { id: 'b-ai', label: 'B-AI', color: '#bb9aff', x: 4.98, z: -5.28, route: 'orchestrator' },
  { id: 'cardevo', label: 'Cardevo', color: '#c6ed3e', x: -6.24, z: 0.05, route: 'cardevo' },
  { id: 'energy', label: 'Re-Energy', color: '#ffce65', x: 6.24, z: 0.05, route: 're-energy' },
  { id: 'starcars', label: 'StarCars', color: '#ff9d67', x: -4.06, z: 4.17, route: 'starcars' },
  { id: 'world', label: 'Muzeum~Museum', color: '#89f4db', x: 4.06, z: 4.17, route: 'museum' },
]
export const siteFor = (id: District) => sites.find((x) => x.id === id)!
export const districtName = (id: District, en: boolean) => tx(siteFor(id).label, en)
export const fileMode =
  location.protocol === 'file:' ||
  location.hash.startsWith('#/final') ||
  (location.pathname.endsWith('.html') && !location.pathname.endsWith('index.html'))
export const path = (to: string) => (fileMode ? '#' + to : to)
export const nodes = sites.map((s) => ({ ...s, project: findProject(s.id) }))
export const movieLength = 14.7
export type Visual = {
  g: Game
  landing: boolean
  motion: boolean
  quality: string
  hidden: boolean
  movie: number
  focus: District | null
  xray: boolean
  highlight: District | null
  intro: boolean
  pulse: number
  reset: number
  zoom: number
  probe: number
  turn: number
  pathJob: string
  secret: boolean
}
export type SceneProps = Visual & { onPick: (id: District | 'core') => void; onMove: () => void; onReady: () => void }
