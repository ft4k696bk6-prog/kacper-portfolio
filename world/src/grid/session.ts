import { useEffect, useMemo, useState } from 'react'
import { read, write } from '../data'
import { isAudioEnabled, tone } from '../sound'
import {
  fresh,
  changes,
  audit,
  clock,
  views,
  restore,
  times,
  steps,
  translation,
  name,
  type View,
  type State,
} from './campaign'
import { day, type Config, type Weather, type Device, devices } from './engine'
export function useSession() {
  const [g, set] = useState(() => restore(read<State | null>('grid.v1', null)))
  const { c, mission: m, weather, tick } = g
  const [en, lang] = useState(!read('pl', true)),
    [quality, graphics] = useState(read('quality', 'Auto')),
    [motion, animate] = useState(!read('still', matchMedia('(prefers-reduced-motion: reduce)').matches)),
    [sound, audio] = useState(isAudioEnabled),
    [vibration, vibe] = useState(read('crm.vibrate', false))
  const [mode, sheet] = useState(''),
    [view, setView] = useState<View>(g.read && m === 1 ? 'cut' : views[m - 1]),
    [dev, vision] = useState(false),
    [flow, toggle] = useState(true),
    [reset, focus] = useState(0),
    [selected, pin] = useState<Device>('oven'),
    [speed, play] = useState(0),
    [toast, tell] = useState('')
  const t = translation(en)
  const frames = useMemo(() => day(c, weather, g.test ? g.hours : 0), [c, weather, g.test, g.hours])
  const f = frames[tick]
  const n = (s: string) => name(s, en)
  function change(p: Partial<State>) {
    set((prev) => ({
      ...prev,
      ...p,
      ...(p.weather && p.weather !== prev.weather ? { report: null, test: false } : {}),
    }))
  }
  function ping(message?: string) {
    if (message) tell(message)
    tone(480, 0.11)
    if (vibration) navigator.vibrate?.(13)
  }
  function patch(p: Partial<Config>) {
    set((s) => {
      const next = changes(s.c, p)
      const keep = Object.keys(p).every((k) =>
        ['pvPrice', 'batteryPrice', 'extras', 'buy', 'sell', 'upkeep'].includes(k),
      )
      return {
        ...s,
        c: next,
        previous: s.c,
        report: keep ? s.report : null,
        test: keep ? s.test : false,
        client: '',
        log: [...s.log.slice(-49), clock(s.tick / 4) + '  ' + Object.keys(p).join(' + ')],
      }
    })
  }
  function setWeather(w: Weather) {
    change({ weather: w, visited: [...new Set([...g.visited, w])] })
  }
  function open(id: string) {
    sheet(id)
    play(0)
    tone(300, 0.09)
  }
  function close() {
    sheet('')
  }
  function camera(v: View) {
    setView(v)
    focus((n) => n + 1)
    vision(false)
    close()
    ping()
  }
  function move(i: number, extra: Partial<State> = {}) {
    if (!steps[i - 1]) return
    set((s) => ({
      ...s,
      mission: i,
      tick: times[i - 1],
      reached: Math.max(s.reached, i),
      test: false,
      ...extra,
    }))
    camera(views[i - 1])
    play(0)
    tell('')
    tone(705, 0.23)
  }
  function pick(id: string, slot?: number) {
    if (id === 'house') {
      if (m === 1 && !g.read) change({ read: true })
      camera(view === 'home' ? 'cut' : 'home')
      return
    }
    if (id === 'pv' && view === 'roof' && slot !== undefined) {
      const remove = c.panels.includes(slot)
      patch({ panels: remove ? c.panels.filter((i) => i !== slot) : [...c.panels, slot] })
      ping(remove ? t('Usunięto moduł', 'Panel removed') : t('Zamontowano moduł', 'Panel fitted'))
      return
    }
    if (devices.includes(id as Device)) pin(id as Device)
    if (id === 'industry' && g.reached < 10) {
      ping(t('Strefę otworzy ukończenie kampanii', 'Finish the campaign to visit the factory'))
      return
    }
    open(id)
  }
  function test() {
    const report = audit(c, weather, g.hours)
    change({ report, test: true, tick: report.ok ? 79 + g.hours * 4 : report.first * 4 })
    play(0)
    camera('wide')
    ping(report.ok ? t('Zasilanie utrzymane', 'Backup sustained') : t('Awaria zasilania', 'Power lost'))
  }
  function restart() {
    for (const key of ['grid.ops.v1', 'grid.compare.v1'])
      try {
        localStorage.removeItem('bw:' + key)
      } catch {}
    set(fresh())
    camera('home')
    play(0)
    pin('oven')
    toggle(true)
    tell('')
    write(
      'done',
      read<number[]>('done', []).filter((i) => i !== 4),
    )
  }
  useEffect(() => {
    write('grid.v1', g)
    if (g.reached === 10) write('done', [...new Set([...read<number[]>('done', []), 4])])
  }, [g])
  useEffect(() => {
    if (!speed || mode || dev) return
    const timer = setInterval(
      () => {
        if (!document.hidden) set((s) => ({ ...s, tick: (s.tick + 1) % 96 }))
      },
      speed === 1 ? 950 : speed === 2 ? 345 : 130,
    )
    return () => clearInterval(timer)
  }, [speed, mode, dev])
  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => tell(''), 1800)
      return () => clearTimeout(id)
    }
  }, [toast])
  useEffect(() => {
    document.documentElement.lang = en ? 'en' : 'pl'
    write('pl', !en)
    write('quality', quality)
    write('still', !motion)
    write('crm.vibrate', vibration)
  }, [quality, en, motion, vibration])
  useEffect(() => {
    const vv = visualViewport
    const size = () => {
      const typing =
        document.activeElement?.matches('input:not([type=range]),textarea,select') &&
        vv &&
        vv.height < innerHeight * 0.82
      document.documentElement.style.setProperty('--cdH', typing ? vv.height + 'px' : '100dvh')
      document.documentElement.style.setProperty('--cdTop', typing ? vv.offsetTop + 'px' : '0px')
    }
    size()
    vv?.addEventListener('resize', size)
    vv?.addEventListener('scroll', size)
    return () => {
      vv?.removeEventListener('resize', size)
      vv?.removeEventListener('scroll', size)
      document.documentElement.style.removeProperty('--cdH')
      document.documentElement.style.removeProperty('--cdTop')
    }
  }, [])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        mode ||
        document.querySelector('dialog[open]') ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        document.activeElement?.matches('select,input,textarea')
      )
        return
      if (e.key === 'Escape') {
        if (dev) vision(false)
        else camera(views[m - 1])
      }
      if (e.key.toLowerCase() === 'v') vision(!dev)
      if (e.key === ' ' && !document.activeElement?.matches('button,a') && !dev) {
        e.preventDefault()
        play(speed ? 0 : 1)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return {
    g,
    c,
    m,
    tick,
    f,
    frames,
    weather,
    en,
    t,
    n,
    dev,
    quality,
    motion,
    vibration,
    sound,
    mode,
    selected,
    toast,
    view,
    reset,
    speed,
    flow,
    change,
    patch,
    ping,
    open,
    close,
    camera,
    move,
    pick,
    test,
    restart,
    lang,
    graphics,
    animate,
    audio,
    vibe,
    vision,
    pin,
    play,
    toggle,
    setWeather,
  }
}
export type Session = ReturnType<typeof useSession>
