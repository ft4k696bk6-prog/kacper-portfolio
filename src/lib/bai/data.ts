import { label, metricKeys, metrics, type Card, type Days } from './board'

// Stick to the same rolling sample when zooming between 7, 14 and 30 days.
// Rounding cumulative proportions keeps the displayed totals equal to the sum
// of their points, even for small, manually entered values.
export function distribute(amount: number, weights: number[]) {
  const sum = weights.reduce((n, w) => n + w, 0)
  if (!sum) return weights.map(() => 0)
  let soFar = 0, last = 0
  return weights.map(w => {
    soFar += w
    const next = Math.round(amount * soFar / sum)
    const value = next - last
    last = next
    return value
  })
}
function sum(data: number[]) {
  return data.reduce((n, x) => n + x, 0)
}

const pulse = [33, 54, 46, 64, 86, 54, 48, 61, 93, 82, 69, 89, 106, 98]
function sample(card: Card, part: number, amount: number) {
  const seed = metricKeys.indexOf(card.metric) * 5 + part * 7
  const series = Array.from({ length: 60 }, (_, i) => {
    const day = i - 46
    const offset = (day + 56 + seed) % pulse.length
    const trend = 0.83 + i / 290
    const wave = 0.98 + Math.sin((i + 15) * (seed + 1.7)) * 0.17
    return pulse[offset] * wave * trend
  })
  const baseline = sum(series.slice(-14))
  const prior = series.slice(0, -14)
  return [
    ...distribute(Math.round(sum(prior) * amount / baseline), prior),
    ...distribute(amount, series.slice(-14)),
  ]
}

export function chartData(card: Card, days: Days, en: boolean) {
  const spec = metrics[card.metric]
  const parts = spec.parts.map((pair, i) => {
    const history = sample(card, i, spec.weights[i])
    const previous = history.slice(-days * 2, -days)
    return { name: label(pair, en), values: history.slice(-days), prior: sum(previous), previous }
  }).filter((_, i) => !card.part || card.part === i + 1)
  if (card.total) {
    // A visitor's explicit figure is the sample total for the visible window.
    const adjusted = distribute(card.total, parts.flatMap(part => part.values))
    for (const part of parts) {
      const was = sum(part.values)
      part.values = adjusted.splice(0, days)
      part.prior = Math.round(part.prior * sum(part.values) / Math.max(was, 1))
      part.previous = part.prior ? distribute(part.prior, part.previous) : part.previous.map(() => 0)
    }
  }
  const values = Array.from({ length: days }, (_, i) => sum(parts.map(s => s.values[i])))
  const total = sum(values)
  const prior = sum(parts.map(s => s.prior))
  const change = prior ? Math.round((total / prior - 1) * 1000) / 10 : null
  const previous = Array.from({ length: days }, (_, i) => sum(parts.map(s => s.previous[i])))
  return { values, total, prior, previous, change, series: parts.map(s => ({ ...s, total: sum(s.values) })) }
}
export type ChartData = ReturnType<typeof chartData>

// A filtered count is the headline, not its own denominator. Keep the
// selected series first so its arc uses the visitor's chosen accent colour.
export function ringBreakdown(card: Card, days: Days, en: boolean, data = chartData(card, days, en)) {
  if (data.series.length > 1) return { series: data.series, total: data.total, focused: false }
  if (card.part && metrics[card.metric].parts.length > 1) {
    const all = chartData({ ...card, part: 0, total: undefined }, days, en)
    const series = [...data.series, ...all.series.filter((_, i) => i !== card.part - 1)]
    return { series, total: sum(series.map(s => s.total)), focused: true }
  }
  // A custom count has no other categories. Split the visible days into
  // three consecutive ranges instead of rendering a solid 100% circle.
  const series = [0, 1, 2].map(i => {
    const start = Math.round(days * i / 3)
    const end = Math.round(days * (i + 1) / 3)
    return { name: (en ? 'Days ' : 'Dni ') + (start + 1) + '–' + end, total: sum(data.values.slice(start, end)) }
  })
  return { series, total: data.total, focused: false }
}

export function format(value: number, en: boolean, currency = false) {
  const amount = new Intl.NumberFormat(en ? 'en-GB' : 'pl-PL', { useGrouping: true, maximumFractionDigits: 1 }).format(value)
  return amount + (currency ? en ? ' PLN' : ' zł' : '')
}
