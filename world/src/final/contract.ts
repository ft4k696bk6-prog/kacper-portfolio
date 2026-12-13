/** Public contract. All human copy is PL~EN, read with tx(value,en). */
export type District = 'b-crm' | 'cardevo' | 'starcars' | 'energy' | 'b-ai' | 'world'
export type Brand = 'cardevo' | 'starcars' | 'energy' | 'dev'
export const modules = ['core', 'queue', 'ai', 'crm', 'offer', 'qa', 'gate', 'monitor'] as const
export type Module = (typeof modules)[number]
export const scenarios = ['http', 'tenant', 'duplicate', 'permission'] as const
export type Scenario = (typeof scenarios)[number]
export type Phase = 'connect' | 'run' | 'collapse' | 'repair' | 'control' | 'done'
export type Status = 'queued' | 'running' | 'failed' | 'blocked' | 'review' | 'approved' | 'rejected' | 'done'
export type Job = {
  id: string
  title: string
  brand: Brand
  district: District
  input: string
  stage: Module
  status: Status
  agent: string
  draft: string
  edited: boolean
  priority: boolean
  attempts: number
  code: number
  trace: Log[]
  data: Record<string, string | number>
}
export type Log = {
  at: number
  job: string
  module: Module
  district: District
  code: number
  text: string
  payload: Record<string, unknown>
}
export type Action =
  | { type: 'wire'; module: Module; from: Module } // activates module, sets upstream (core from core starts it)
  | { type: 'off'; module: Module }
  | { type: 'agent'; module: 'ai' | 'crm' | 'qa'; agent: 'inbox' | 'crm' | 'qa' }
  | { type: 'step' } // connect→run once valid, then one batch per click, collapse→repair, repair→retry
  | { type: 'priority'; id: string }
  | { type: 'fix'; key: string } // changes policy, then step to retry
  | { type: 'edit'; id: string; text: string }
  | { type: 'approve' | 'reject'; id: string }
export type Game = {
  flows: Partial<Record<Brand, import('../orch/engine.ts').State>>
  scenario: Scenario
  phase: Phase
  tick: number
  wires: Partial<Record<Module, Module>>
  agents: Record<'ai' | 'crm' | 'qa', 'inbox' | 'crm' | 'qa'>
  jobs: Job[]
  logs: Log[]
  policies: string[]
  notice: string
  leads: Record<Brand, string[]>
  outputs: Record<Brand, string[]>
  failures: number
  recovered: number
  denied: number
}
export type Option = { key: string; title: string; hint: string }
