import type { ReactNode } from 'react'
import type { Game, Action, Text, Part } from './schema'
export type Area = 'map' | 'play' | 'garage' | 'dev' | 'crm' | 'lead' | 'lab' | 'about'
export interface Context {
  game: Game
  en: boolean
  send: (a: Action) => void
  detail: (title: string, node: ReactNode) => void
  close: () => void
  reset: () => void
  go: (area: Area) => void
}
export type Task = {
  title: string
  hint: string
  controls?: ReactNode
  action: string
  run: () => void
  disabled?: boolean
}
export const local = (en: boolean) => (pl: string, english: string) => (en ? english : pl)
export const tr = (en: boolean) => (text: Text) => (en ? text.en : text.pl)
export const num = (n: number) => Math.round(n).toLocaleString('fr-FR').replaceAll('\u202f', '\u00a0')
export const zl = (n: number) => num(n) + '\u00a0zł'
export const steps = [
  'Incoming Lead',
  'Find the Right Car',
  'Inspect the Damage',
  'The Real Cost',
  'The Auction',
  'Global Logistics',
  'Documents & Compliance',
  'Build the Offer',
  'Final Delivery',
]
export const zones = (en: boolean): Record<Part | 'wheels', string> =>
  en
    ? {
        front: 'Front',
        rear: 'Rear',
        left: 'Left side',
        right: 'Right side',
        roof: 'Roof',
        interior: 'Cabin',
        engine: 'Engine',
        wheels: 'Wheels',
      }
    : {
        front: 'Przód',
        rear: 'Tył',
        left: 'Lewy bok',
        right: 'Prawy bok',
        roof: 'Dach',
        interior: 'Wnętrze',
        engine: 'Silnik',
        wheels: 'Koła',
      }
export type View = {
  paint: string
  lights: boolean
  doors: boolean
  hood: boolean
  explode: boolean
  technical: boolean
  inside: boolean
}
export const defaultView: View = {
  paint: '',
  lights: true,
  doors: false,
  hood: false,
  explode: false,
  technical: false,
  inside: false,
}
export const champagne = '#b7a792'

const renderViews = ['front', 'rear', 'wheels', 'engine', 'interior']
export const photoPath = (zone: Part | 'wheels') =>
  '/star/g05/studio-' + (renderViews.includes(zone) ? zone : 'front') + '.webp'
