import type { Fault, Fix, Game, Incident } from './schema.ts'

type Request = Incident['payload']

// A sandbox transaction remains staged while investigating. Only a consistent
// ledger + device pair can be committed, including after changing exercises.
function dispatch(g: Game, receipt: Request, payload: Request, connected: boolean, held: boolean) {
  const result = (status: number, code: string, accepted = false) => ({
    status,
    code,
    balance: g.customers[0].stamps + Number(accepted),
    queue: (accepted ? (held ? 'pending' : 'delivered') : 'empty') as Incident['queue'],
    solved: accepted && !held,
  })
  if (!connected) return result(503, 'RETRY_LATER')
  if (payload.amount <= 0 || payload.amount !== receipt.amount) return result(422, 'INVALID_AMOUNT')
  if (payload.cardId !== receipt.cardId) return result(404, 'CARD_NOT_FOUND')
  if (g.tx.some((t) => t.id === payload.id)) return result(409, 'DUPLICATE_ID')
  if (payload.id !== receipt.id) return result(422, 'INVALID_RECEIPT')
  return held ? result(202, 'UPDATE_PENDING', true) : result(200, 'DELIVERED', true)
}

export function createIncident(g: Game, fault: Fault): Incident {
  const receipt = { id: 'POS-' + (1001 + g.tx.length), cardId: g.customers[0].cardId, amount: g.rules.price }
  const payload = { ...receipt }
  if (fault === 'card') payload.cardId = 'CD-0000'
  if (fault === 'validation') payload.amount = 0
  if (fault === 'duplicate') payload.id = g.tx.find((t) => t.kind === 'purchase')!.id
  return {
    fault,
    receipt,
    payload,
    attempts: 0,
    ...dispatch(g, receipt, payload, fault !== 'network', fault === 'queue'),
  }
}

export function attemptRepair(g: Game, issue: Incident, fix: Fix): Incident {
  const { receipt } = issue
  const payload = { ...issue.payload }
  if (fix === 'amount') payload.amount = receipt.amount
  if (fix === 'lookup') payload.cardId = g.customers[0].cardId
  if (fix === 'receipt') payload.id = receipt.id
  // A queued purchase already reached the backend. Re-dispatching it must
  // never create a second credit. Only the delivery worker can finish it.
  const response =
    issue.queue === 'pending'
      ? fix === 'sync'
        ? { queue: 'delivered' as const, status: 200, code: 'DELIVERED', solved: true }
        : {}
      : dispatch(g, receipt, payload, issue.status !== 503 || fix === 'retry', false)
  const outcome = { ...issue, payload, attempts: issue.attempts + 1, ...response }
  if (
    outcome.solved &&
    outcome.balance === g.customers[0].stamps + 1 &&
    !g.tx.some((tx) => tx.id === receipt.id)
  ) {
    g.customers[0].stamps = outcome.balance
    g.tx.push({
      id: receipt.id,
      kind: 'purchase',
      amount: receipt.amount,
      balance: outcome.balance,
      customer: 0,
    })
    if (!g.solved.includes(issue.fault)) g.solved.push(issue.fault)
  } else {
    outcome.solved = false
  }
  return outcome
}
