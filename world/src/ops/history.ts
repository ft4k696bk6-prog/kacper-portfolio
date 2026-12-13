import type { Game } from './engine.ts'

// Message snapshots share the event stream with the active game. Never keep
// a checkpoint after the beginning of its trace has fallen out of the log.
export type Checkpoint = Omit<Game, 'history' | 'events'> & { eventId: number }
export function capture(game: Game, next: Game) {
  const { history = [], events, ...state } = game
  const dropBefore = next.events.at(-1)?.id ?? 0
  return [...history.slice(-47), { ...state, eventId: events[0].id }].filter((p) => p.eventId >= dropBefore)
}
export function atDecision(game: Game, index: number): Game {
  const point = game.history?.[index]
  if (!point) return game
  const { eventId, ...state } = point
  return {
    ...state,
    history: game.history!.slice(0, index),
    events: game.events.filter((e) => e.id <= eventId),
  }
}
