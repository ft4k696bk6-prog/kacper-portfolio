import { afterEach, describe, expect, it, vi } from 'vitest'
import { initialBoard } from './board'
import { directReply, outsideScope, questionLimit } from './intent'
import { effort, passEstimate, validWorkload, workerDraft, workerTasks } from './planner'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('digital employee planner', () => {
  it('calculates monthly minutes without rounding each case or promising a return', () => {
    expect(effort([420, 9, 3])).toEqual({ before: 3780, after: 1260, difference: 2520 })
    expect(effort([1, 1, 0]).difference).toBe(1)
    expect(effort([1, 1, 1]).difference).toBe(0)
    for (const invalid of [[0, 9, 2], [1, 0, 0], [1, 9, -1], [1, 9, 10], [1.5, 9, 1],
      [50001, 9, 1], [1, 181, 2], [1, NaN, 0], [1, 2], [1, 2, 1, 2], ['1', 9, 2], null]) {
      expect(validWorkload(invalid)).toBe(false)
    }
  })

  it('only hands an editable business question to the selected task once', () => {
    const cache = new Map<string, string>()
    vi.stubGlobal('sessionStorage', {
      getItem: (k: string) => cache.get(k) ?? null,
      removeItem: (k: string) => cache.delete(k),
      setItem: (k: string, value: string) => cache.set(k, value),
    })
    for (const task of workerTasks) for (const en of [true, false]) {
      expect(validWorkload(task.initial)).toBe(true)
      passEstimate(task, [420, 9, 3])
      const question = workerDraft('#ask-' + task.id, en)
      expect(question).toContain(task.task[en ? 1 : 0])
      expect(question).toContain('420')
      expect(question.length).toBeLessThan(questionLimit)
      expect(outsideScope(question)).toBe(false)
      expect(directReply(question, initialBoard(), en)).toBeUndefined()
      expect(cache.size).toBe(0)
      expect(workerDraft('#ask-' + task.id, en)).not.toContain('420')
    }
    vi.useFakeTimers()
    passEstimate(workerTasks[0], [420, 9, 3])
    vi.advanceTimersByTime(61000)
    expect(workerDraft('#ask-support', false)).not.toContain('420')
    passEstimate(workerTasks[0], [420, 9, 3])
    expect(workerDraft('#ask-sales', true)).not.toContain('420')
    expect(workerDraft('#ask-anything', false)).toBe('')
    expect(workerDraft('#ask-support&message=custom', true)).toBe('')
  })

  it('works with blocked storage and never reads arbitrary text from a handoff', () => {
    vi.stubGlobal('sessionStorage', {
      getItem: () => JSON.stringify({ task: 'orders', data: ['private', 9, 3], expires: Date.now() + 50000 }),
      removeItem: vi.fn(),
    })
    expect(workerDraft('#ask-orders', true)).not.toContain('private')
    vi.stubGlobal('sessionStorage', undefined)
    passEstimate(workerTasks[0], [420, 9, 3])
    expect(workerDraft('#ask-support', true)).toContain('Instagram')
  })
})
