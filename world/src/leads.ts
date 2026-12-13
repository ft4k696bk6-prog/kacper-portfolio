// Session-only handoffs. No personal information goes to disk or a server.
export type Lead = { source: string; facts: string; status: number }
const queue = new Map<string, Lead>()
export function handoff(source: string, facts: string) {
  queue.set(source, { source, facts, status: 0 })
}
export function inbound() {
  return [...queue.values()]
}
export function setStatus(record: Lead, status: number) {
  queue.set(record.source, { ...record, status })
  return inbound()
}
