import { useEffect, useState } from 'react'
import { read, write } from '../data'
import { isAudioEnabled, tone, toggleAudio } from '../sound'
import {
  type Role,
  type State,
  initial,
  add,
  record,
  ready,
  roles,
  brands,
  terminal,
  current,
  configure,
  titles,
  i18n,
  gate,
  run,
  type Ticket,
} from './engine'
import { freshFactory, factoryStats, type FactoryState } from './factory'
import { freshSurge, surgeStats, type SurgeState } from './surge'
import { freshStudio, studioStats, type StudioState } from './studio'
import type { Parcel } from './Scene'
export const steps = [
  'Build Your AI Workforce',
  'One Inbox for Everything',
  'Intelligent Routing',
  'Automation Factory',
  'Social Media Command',
  'Advertising Intelligence',
  'Human in the Loop',
  'System Overload',
  'The Cascade Failure',
  'The Orchestrator',
]
type SessionData = {
  s: State
  m: number
  reached: number
  factory: FactoryState
  studio: StudioState
  surge: SurgeState
}
const key = 'orch.1'
function fresh(): SessionData {
  return {
    s: initial(),
    m: 1,
    reached: 1,
    factory: freshFactory(),
    studio: freshStudio(),
    surge: freshSurge(),
  }
}
function restore() {
  const v = read<SessionData | null>(key, null)
  if (
    !v ||
    !steps[v.m - 1] ||
    !v.s?.team?.qa ||
    !Array.isArray(v.s?.jobs) ||
    !v.factory ||
    !v.studio ||
    !v.surge
  )
    return fresh()
  return v
}
export function useSession() {
  const [g, set] = useState(restore),
    { s, m } = g
  const [en, lang] = useState(!read('pl', true)),
    [quality, graphics] = useState(read('quality', 'Auto')),
    [motion, animate] = useState(!read('still', matchMedia('(prefers-reduced-motion: reduce)').matches)),
    [sound, audio] = useState(isAudioEnabled),
    [vibration, vibe] = useState(read('crm.vibrate', false))
  const [mode, panel] = useState(''),
    [dev, vision] = useState(false),
    [lab, workshop] = useState(false),
    [wide, zoom] = useState(false),
    [reset, focus] = useState(0),
    [packet, show] = useState(''),
    [toast, tell] = useState(''),
    [auto, play] = useState(false),
    [target, pick] = useState('')
  const t = i18n(en)
  const ss = studioStats(g.studio, m),
    fs = factoryStats(g.factory),
    qs = surgeStats(g.surge, m)
  const jobs = s.jobs.filter((a) => a.run === m),
    job = current(s, m)
  const needed: readonly Role[] = roles.slice(0, m < 3 ? 3 : m < 5 ? 4 : m === 5 ? 6 : 8)
  const missing = needed.filter((r) => !s.team[r].online),
    unwired = needed.filter((r) => !s.team[r].linked),
    forbidden = needed.filter((r) => !s.team[r].grant)
  const scoped = needed.find((r) => s.team[r].allow.length !== 4)
  const locked = !!(missing.length || unwired.length || forbidden.length || !s.wired || (m >= 4 && scoped))
  function ping(msg?: string) {
    if (msg) tell(msg)
    tone(485, 0.09)
    if (vibration) navigator.vibrate?.(12)
  }
  function update(action: (state: State) => void, text?: string) {
    set((v) => {
      const s = structuredClone(v.s)
      action(s)
      return { ...v, s }
    })
    ping(text)
  }
  function patch(p: Partial<SessionData>) {
    set((v) => ({ ...v, ...p }))
  }
  function close() {
    panel('')
    show('')
  }
  function open(id: string) {
    play(false)
    panel(id)
    tone(320, 0.05)
  }
  function camera() {
    pick('')
    zoom(false)
    focus((i) => i + 1)
    vision(false)
    workshop(false)
    close()
  }
  function move(i: number) {
    set((v) => ({ ...v, m: i, reached: Math.max(v.reached, i) }))
    play(false)
    camera()
    tell('')
    tone(710, 0.16)
  }
  function restart() {
    set(fresh())
    play(false)
    camera()
    tell('')
    write(
      'done',
      read<number[]>('done', []).filter((i) => i !== 5),
    )
  }
  function batch(x: State) {
    const work = x.jobs.filter((a) => a.run === m && !terminal(a))
    for (const a of work) run(x, a, en)
  }
  function start() {
    pick('')
    update((x) => {
      if (m === 1) add(x, 0, 1)
      if (m === 2) {
        for (const k of [1, 2, 3, 4, 1]) add(x, k, 2)
      }
      if (m === 3) {
        add(x, 5, 3)
        add(x, 6, 3)
        batch(x)
      }
      if (m === 7) {
        const a = add(x, 0, 7, {
          source: 'WWW',
          scope: ['starcars'],
          text: 'Audi Q5 z USA. Proszę potwierdzić koszt importu.',
          ref: 'DEMO-11',
        })
        run(x, a, en)
      }
    })
  }
  function jobAction(fn: (x: State, j: Ticket) => void, id = job?.id) {
    pick('')
    if (id)
      update((x) => {
        const j = x.jobs.find((j) => j.id === id)
        if (j) fn(x, j)
      })
  }
  function choose(id: string) {
    if (id === 'gate' && m === 8 && g.surge.wave.state === 'review') {
      show('gate')
      return
    }
    if (id.startsWith('job:')) {
      if (s.jobs.some((a) => a.id === id.slice(4))) open('inspect:' + id.slice(4))
      else if (m === 8 || m === 9) show(id.slice(4))
      else if (m === 5 || m === 6) open('history')
      else if (m === 10) open('summary')
      else open('inspect:' + id.slice(4))
    } else if (id === 'core') open('agents')
    else if (id === 'gate' && job?.stage === 'gate') open('decision:' + job.id)
    else if (id === 'gate') open('history')
    else if (brands.includes(id as any)) open('brand:' + id)
    else open('agent:' + id)
  }
  function install(r: Role) {
    update((x) => configure(x, r, { online: true }), titles[r] + ' · ' + t('moduł dodany', 'module fitted'))
    pick(r)
  }
  function authorize() {
    update(
      (x) => {
        for (const r of needed) configure(x, r, { grant: true })
      },
      t('Nadano uprawnienia', 'Permissions granted'),
    )
    close()
  }
  function toggleDev() {
    play(false)
    vision(!dev)
    close()
  }
  const gateVisible =
    job?.stage === 'gate' || ((m === 5 || m === 6) && ss.gate) || (m === 8 && g.surge.wave.state === 'review')
  const active =
    m === 5 || m === 6
      ? ss.agent
      : m >= 8 && m < 10
        ? qs.packets[0]?.agent || 'core'
        : job?.owner || (job && 'inbox')
  const flow: Parcel[] =
    m === 5 || m === 6
      ? [{ id: ss.detail, brand: ss.brand, agent: ss.agent, status: ss.gate ? 'gate' : 'active' }]
      : m >= 8
        ? qs.packets
        : jobs
            .filter((j) => !terminal(j))
            .map((a) => ({
              id: a.id,
              brand: a.brand,
              source: a.source,
              status: a.stage,
              agent: a.owner || 'inbox',
            }))
  const metrics = {
    cost: ss.cost + qs.cost + fs.cost + s.jobs.reduce((n, j) => n + j.paid, 0),
    elapsed: s.ticks + qs.elapsed + g.factory.elapsed + g.studio.audit.length,
    processed: ss.processed + qs.processed + g.factory.ledger.length + s.jobs.filter(terminal).length,
    approved: ss.approved + qs.approved + fs.approved + s.jobs.filter((j) => j.approved).length,
    errors: s.repaired + qs.errors + ss.errors + fs.errors,
    duplicates:
      s.jobs.filter((j) => j.stage === 'duplicate').length + qs.duplicates + ss.duplicates + fs.duplicates,
    backlog: m >= 8 ? qs.backlog : flow.length,
  }
  const alarm = !!job?.reason || qs.alarm
  // The inspection view can show committed transfers without adding to the queue.
  const sceneFlow =
    wide || m === 10
      ? [
          ...flow.filter((p) => p.status !== 'done'),
          ...s.jobs
            .filter((j) => j.approved)
            .map((j) => ({ id: j.id, agent: 'qa', brand: j.brand, status: 'done' })),
          ...flow.filter((p) => p.status === 'done'),
        ]
      : flow
  const display = {
    approved: metrics.approved,
    team: roles.map((role) => ({ role, active: s.team[role].online, ok: !ready(s, role) })),
    focus: wide ? '' : target || active || '',
    dispatch: m === 8 || m === 9,
    flow: sceneFlow,
    load: Math.min(1, metrics.backlog / 30 + (flow.length ? 0.15 : 0)),
    alarm,
    dev,
    wide,
    sync: m === 10 || wide,
    gate: !!gateVisible && !wide,
    reset,
    quality,
    motion,
    en,
    hit: choose,
  }
  useEffect(() => {
    write(key, g)
    if (g.reached === 10) write('done', [...new Set([...read<number[]>('done', []), 5])])
  }, [g])
  useEffect(() => {
    if (!toast) return
    const tm = setTimeout(() => tell(''), 1700)
    return () => clearTimeout(tm)
  }, [toast])
  useEffect(() => {
    if (job || !auto) return
    play(false)
  }, [job, auto])
  useEffect(() => {
    document.documentElement.lang = en ? 'en' : 'pl'
    write('pl', !en)
    write('quality', quality)
    write('still', !motion)
    write('crm.vibrate', vibration)
  }, [quality, en, motion, vibration])
  useEffect(() => {
    const vv = window.visualViewport
    const resize = () => {
      const key =
        vv && vv.height < innerHeight * 0.82 && document.activeElement?.matches('input,textarea,select')
      document.documentElement.style.setProperty('--cdH', key && vv ? vv.height + 'px' : '100dvh')
      document.documentElement.style.setProperty('--cdTop', key && vv ? vv.offsetTop + 'px' : '0px')
    }
    resize()
    vv?.addEventListener('resize', resize)
    vv?.addEventListener('scroll', resize)
    return () => {
      vv?.removeEventListener('resize', resize)
      vv?.removeEventListener('scroll', resize)
      document.documentElement.style.removeProperty('--cdH')
      document.documentElement.style.removeProperty('--cdTop')
    }
  }, [])
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if (
        document.querySelector('dialog[open]') ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        document.activeElement?.matches('input,textarea,select')
      )
        return
      if (e.key === 'Escape') camera()
      if (e.key.toLowerCase() === 'v') toggleDev()
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  })
  return {
    surgeErrors: qs.errors,
    g,
    s,
    m,
    en,
    t,
    quality,
    motion,
    sound,
    vibration,
    mode,
    dev,
    lab,
    wide,
    toast,
    packet,
    display,
    jobs,
    job,
    metrics,
    locked,
    missing,
    unwired,
    forbidden,
    needed,
    scoped,
    auto,
    lang,
    graphics,
    animate,
    speaker: () => {
      toggleAudio(!sound)
      audio(!sound)
    },
    vibe,
    open,
    close,
    update,
    patch,
    jobAction,
    batch,
    start,
    ping,
    install,
    authorize,
    pick,
    move,
    camera,
    workshop,
    toggleDev,
    zoom,
    restart,
    show,
    play,
  }
}
export type Session = ReturnType<typeof useSession>
