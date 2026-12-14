export const profiles = ['Performance', 'Balanced', 'Ultra'] as const
export type Profile = typeof profiles[number]
export type Device = { cores:number; memory?:number; saveData?:boolean; mobile:boolean; pixels:number }

export function selectProfile(value:string, device:Device):Profile {
  const manual = profiles.find(p => p.toLowerCase() === value.toLowerCase())
  if (manual) return manual
  const { cores, memory, saveData, mobile, pixels } = device
  if (saveData || cores <= 4 || (memory ?? 8) <= 3) return 'Performance'
  if (cores >= 8 && (memory ?? 8) >= 8 && !mobile && pixels <= 4_300_000) return 'Ultra'
  return 'Balanced'
}

export function resolveQuality(value:string):Profile {
  const hints = navigator as Navigator & {deviceMemory?:number; connection?:{saveData?:boolean}}
  return selectProfile(value, {
    cores:hints.hardwareConcurrency || 6,
    memory:hints.deviceMemory,
    saveData:hints.connection?.saveData,
    mobile:matchMedia('(pointer: coarse)').matches || innerWidth < 760,
    pixels:innerWidth * innerHeight * Math.min(devicePixelRatio, 2)**2,
  })
}

// Count completed frame intervals, ignoring long tab switches and the first shader compile.
// A brief hitch cannot pin the visitor to a lower resolution for the rest of the session.
export function governor(canvas: HTMLCanvasElement, value:string) {
  const profile = resolveQuality(value)
  const auto = value.toLowerCase() === 'auto'
  const low = profile === 'Performance'
  const ultra = profile === 'Ultra'
  canvas.dataset.profile = profile
  let ceiling = 1, ratio = 1, count = 0, cost = 0, smooth = 0
  return {
    low, ultra, interval: low ? 31 : 14,
    resize(w:number,h:number,mobile:boolean){
      const preferred = low ? (mobile ? 1 : 0.84) : Math.min(Math.max(1,devicePixelRatio),ultra ? 2 : mobile ? 1.65 : 1.4)
      ceiling = ratio = Math.min(preferred, Math.sqrt((low ? 950000 : ultra ? 4200000 : 2100000)/(w*h)))
      count = cost = smooth = 0
      return ratio
    },
    sample(ms:number, apply:(dpr:number)=>void){
      if (!auto || ms <= 0 || ms > 220) return
      cost += ms
      if (++count < 45) return
      const average = cost / count
      const before = ratio
      if (average > (low ? 45 : 23)) {
        ratio = Math.min(ceiling,Math.max(0.7,ratio * 0.85))
        smooth = 0
      } else if (average < (low ? 36 : 18) && ++smooth >= 4) {
        ratio = Math.min(ceiling,ratio * 1.08)
        smooth = 0
      } else if (average >= (low ? 36 : 18)) smooth = 0
      cost = count = 0
      if (ratio !== before) apply(ratio)
    },
  }
}
