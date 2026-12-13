let enabled = false
let ctx: AudioContext | undefined
let ambient: GainNode
export function toggleAudio(on: boolean) {
  enabled = on
  if (!on) {
    ctx?.suspend()
    return
  }
  if (!ctx) {
    ctx = new AudioContext()
    ambient = ctx.createGain()
    ambient.gain.value = 0.025
    ambient.connect(ctx.destination)
    for (const hz of [55, 82.5, 110.2, 165]) {
      const o = ctx.createOscillator()
      o.frequency.value = hz
      o.connect(ambient)
      o.start()
    }
  }
  ctx.resume()
  tone(440)
}
export function tone(f = 330, d = 0.25) {
  if (ctx?.state !== 'running') return
  const t = ctx.currentTime,
    o = ctx.createOscillator(),
    g = ctx.createGain()
  o.frequency.setValueAtTime(f, t)
  o.frequency.exponentialRampToValueAtTime(f * 1.5, t + d)
  g.gain.setValueAtTime(0.00001, t)
  g.gain.linearRampToValueAtTime(0.052, t + 0.015)
  g.gain.exponentialRampToValueAtTime(0.00001, t + d)
  o.connect(g)
  g.connect(ctx.destination)
  o.start(t)
  o.stop(t + d)
}

export function isAudioEnabled() {
  return enabled
}
export function suspendAmbient() {
  void ctx?.suspend()
}
export function resumeAmbient() {
  if (enabled) void ctx?.resume()
}
