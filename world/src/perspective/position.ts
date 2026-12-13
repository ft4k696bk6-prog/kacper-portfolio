// The same reading stops in both stories, in document order. Pricing belongs
// with services and the detailed architecture belongs with technical projects.
const landmarks = [
  ['#opinie', '#cv'],
  ['section[aria-labelledby="leadership-intro"]', '#technical-projects'],
  ['#services', '#engineering-map'],
  ['#automations', '#playground'],
  ['#faq', '#experience'],
] as const

function measure(engineering: boolean) {
  const home = document.querySelector('.portfolio-home:not([hidden])')
  const shared = home?.querySelector('#projects')
  if (!home || !shared) return
  const nav = document.querySelector('.site-nav')
  // This header is fixed at top:0. During a switch to the shorter page,
  // WebKit can report its old viewport offset for a frame after clamping
  // scrollY. Its height already includes the second row and iOS safe area.
  const line = (nav?.getBoundingClientRect().height ?? 0) + 18
  const start = scrollY + shared.getBoundingClientRect().bottom - line
  const end = Math.max(start, document.documentElement.scrollHeight - innerHeight)
  const anchor = (selector: string) => {
    const target = home.querySelector(selector)
    return target?.getClientRects().length ? scrollY + target.getBoundingClientRect().top - line : undefined
  }
  const stops = landmarks.map(pair => anchor(pair[engineering ? 1 : 0]))
  return { start, end, stops, anchor }
}

export function readPosition(engineering: boolean) {
  const layout = measure(engineering)
  if (!layout || scrollY < layout.start - 20 || layout.end <= layout.start) return
  const { start, end, stops, anchor } = layout
  // Allow for small differences between the sections' native scroll margins.
  let index = -1
  for (const [i, top] of stops.entries()) {
    if (top !== undefined && top <= scrollY + 20) index = i
  }
  const top = stops[index] ?? start
  const span = (stops[index + 1] ?? end) - top
  const offset = scrollY - top
  // A subsection without a counterpart can still anchor a return visit.
  const local = engineering ? ['#architecture', '#tech-stack', '#open-source', '#certifications'] : ['#cennik', '#contact']
  let sub: { selector: string; offset: number } | undefined
  for (const selector of local) {
    const y = anchor(selector)
    if (y !== undefined && y > top && y <= scrollY + 20) sub = { selector, offset: scrollY - y }
  }
  return {
    engineering, index, offset, sub, width: innerWidth, lang: document.documentElement.lang,
    fraction: span > 0 ? Math.max(0, offset / span) : 0,
    progress: (scrollY - start) / (end - start),
    bottom: end - scrollY <= 1,
  }
}

export type ReadingPosition = NonNullable<ReturnType<typeof readPosition>>

export function resolvePosition(point: ReadingPosition, engineering: boolean) {
  const layout = measure(engineering)
  if (!layout) return
  const { start, end, stops } = layout
  if (point.bottom) return end
  const exact = point.engineering === engineering && point.width === innerWidth && point.lang === document.documentElement.lang
  if (exact && point.sub) {
    const y = layout.anchor(point.sub.selector)
    if (y !== undefined) return Math.min(end, y + point.sub.offset)
  }
  const top = stops[point.index]
  if (top === undefined) return start + (end - start) * point.progress
  const span = (stops[point.index + 1] ?? end) - top
  // Keep the exact line on return even if a section above has changed height.
  // Across modes or after reflow, scale within the matching section instead.
  const keepOffset = exact && (span <= 0 || point.offset < span)
  return Math.min(end, top + (keepOffset ? point.offset : point.fraction * span))
}
