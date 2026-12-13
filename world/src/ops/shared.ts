import { Mail, Workflow, Users, FileText, Cable, SquareTerminal } from 'lucide-react'
import type { Panel, Game } from './engine'

export const stations: Panel[] = ['integrations', 'inbox', 'flow', 'team', 'offers', 'logs']
export const symbols = {
  integrations: Cable,
  inbox: Mail,
  flow: Workflow,
  team: Users,
  offers: FileText,
  logs: SquareTerminal,
}
export const names = (pl: boolean) =>
  pl
    ? {
        integrations: 'Integracje',
        inbox: 'Skrzynka',
        flow: 'Automatyzacje',
        team: 'Zespół',
        offers: 'Oferty',
        logs: 'Dziennik zdarzeń',
      }
    : {
        integrations: 'Integrations',
        inbox: 'Inbox',
        flow: 'Automations',
        team: 'Team',
        offers: 'Quotes',
        logs: 'Event log',
      }
export type Mode = Panel | 'dev' | null
export interface Frame {
  game: Game
  pl: boolean
  panel: Mode
  still: boolean
  node: number
  quality: number
  pending: number
  plan: boolean
  replay?: boolean
  guide?: { key: string; station: Panel; index: number }
}
export type CameraAction = 'in' | 'out' | 'reset' | 'left' | 'right'
export const seq = (n: number) => String(n + 1).padStart(2, '0')
