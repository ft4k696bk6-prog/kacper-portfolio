// Entirely synthesised, created only after the sound switch is pressed.
let ctx: AudioContext | undefined, bus: GainNode | undefined
let suspendTimer: number | undefined
let enabled = false
function note(
  hz: number,
  duration: number,
  level: number,
  delay = 0,
  slide = 1,
  shape: OscillatorType = 'sine',
) {
  if (!ctx || !bus || !enabled) return
  const start = ctx.currentTime + delay,
    voice = ctx.createOscillator(),
    gain = ctx.createGain()
  voice.type = shape
  voice.frequency.setValueAtTime(hz, start)
  voice.frequency.exponentialRampToValueAtTime(hz * slide, start + duration)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(level, start + 0.018)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  voice.connect(gain)
  gain.connect(bus)
  voice.start(start)
  voice.stop(start + duration + 0.01)
}
function visibility() {
  if (document.hidden) void ctx?.suspend()
  else if (enabled) void ctx?.resume()
}
export function disposeAudio() {
  document.removeEventListener('visibilitychange', visibility)
  clearTimeout(suspendTimer)
  enabled = false
  void ctx?.close()
  ctx = bus = undefined
}
export function audio(on: boolean, volume: number) {
  if (on && !ctx) {
    if (!window.AudioContext) return false
    ctx = new AudioContext()
    bus = ctx.createGain()
    bus.gain.value = 0
    bus.connect(ctx.destination)
    const ambience = ctx.createGain()
    ambience.gain.value = 0.028
    ambience.connect(bus)
    for (const n of [55, 82.407, 110, 110.25, 164.81]) {
      const voice = ctx.createOscillator()
      voice.frequency.value = n
      voice.connect(ambience)
      voice.start()
    }
    const swell = ctx.createOscillator(),
      depth = ctx.createGain()
    swell.frequency.value = 0.073
    depth.gain.value = 0.012
    swell.connect(depth)
    depth.connect(ambience.gain)
    swell.start()
    document.addEventListener('visibilitychange', visibility)
  }
  enabled = on
  if (ctx && bus) {
    clearTimeout(suspendTimer)
    if (on) void ctx.resume()
    bus.gain.setTargetAtTime(on ? volume : 0, ctx.currentTime, 0.04)
    if (!on)
      suspendTimer = window.setTimeout(() => {
        if (!enabled) void ctx?.suspend()
      }, 230)
  }
  return enabled
}
export function play(sound: 'connect' | 'alarm' | 'back' | 'pulse' | 'beat' | 'final' | 'open') {
  if (!enabled) return
  if (sound === 'connect') {
    note(138, 0.4, 0.32, 0, 0.32, 'triangle')
    note(1160, 0.16, 0.13, 0.06)
    note(880, 0.29, 0.12, 0.1)
  }
  if (sound === 'alarm') {
    note(196, 0.88, 0.25, 0, 0.56, 'triangle')
    note(208, 0.83, 0.3, 0.04, 0.5)
    note(295, 0.3, 0.24, 0.14, 0.83)
  }
  if (sound === 'back') {
    ;[220, 330, 440, 554].forEach((a, i) => note(a, 0.75, 0.22, 0.09 * i))
  }
  if (sound === 'pulse') note(660, 0.25, 0.13, 0, 1.15)
  if (sound === 'open') {
    note(440, 0.3, 0.12)
    note(880, 0.22, 0.1, 0.041)
  }
  if (sound === 'beat') {
    note(110, 0.85, 0.39, 0, 0.5)
    note(330, 0.55, 0.13, 0.04)
  }
  if (sound === 'final') {
    ;[55, 110, 164.81, 220, 329.63, 493.88, 554.36, 880].forEach((a, i) => note(a, 3.8, 0.18, i * 0.082))
  }
}
