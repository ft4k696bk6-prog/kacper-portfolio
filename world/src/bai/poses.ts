import { plain, wantsEdit } from '@/lib/bai/intent'
import { pictogram } from '@/lib/bai/pictogram'
import type { Message } from './session'
import { signals, signalFor, type Signal } from './signals'

export type Tint = typeof signals[Signal][2]
export const tints: Tint[] = ['ice', 'lilac', 'mint', 'gold', 'rose', 'coral']
export type Drawing = [number, number][][]
export type Pose = Signal
  | { kind: 'flow'; tint: Tint; seed: number }
  | { kind: 'word'; tint: Tint; text: string }
  | { kind: 'sketch'; tint: Tint; strokes: Drawing }
  | { kind: 'glyph'; tint: Tint; symbol: string }

export const kindOf = (pose: Pose) => typeof pose === 'string' ? pose : pose.kind
export const tintOf = (pose: Pose) => typeof pose === 'string' ? signals[pose][2] : pose.tint
export function nameOf(pose: Pose, en: boolean) {
  if (typeof pose === 'string') return signals[pose][en ? 1 : 0]
  if (pose.kind === 'glyph') return 'Symbol ' + pose.symbol
  if (pose.kind === 'word') return en ? 'Lettering' : 'Napis'
  if (pose.kind === 'sketch') return en ? 'Your sketch' : 'Twój rysunek'
  return en ? 'New form' : 'Nowa bryła'
}

export function samePose(a: Pose, b: Pose) {
  if (a === b) return true
  if (typeof a === 'string' || typeof b === 'string' || a.tint !== b.tint) return false
  if (a.kind === 'flow' && b.kind === 'flow') return a.seed === b.seed
  if (a.kind === 'word' && b.kind === 'word') return a.text === b.text
  if (a.kind === 'glyph' && b.kind === 'glyph') return a.symbol === b.symbol
  return a.kind === 'sketch' && b.kind === 'sketch' && a.strokes === b.strokes
}

export function flow(text?: string) {
  let seed = 113
  if (text) {
    for (const char of text) seed = (Math.imul(seed, 31) + char.codePointAt(0)!) >>> 0
  } else seed = Math.floor(Math.random() * 2 ** 32)
  return { kind: 'flow' as const, seed, tint: tints[seed % tints.length] }
}

// Local hints work during typing, even if chat is unavailable. The answer
// can pick another subject from the entire embedded pictogram set.
const subjects: [string, RegExp][] = [
  ['🚲', /rower|bicycle|bike\b|bikes|cycling/],
  ['🦷', /dentyst|stomatol|\bz[ea]b[ayow]|dentist|dental|teeth/],
  ['🥐', /piekarn|rogal|bakery|bakeries|croissant|pieczyw/],
  ['🎂', /tort[ayu]?\b|cukiern|cake|pastry/],
  ['🍕', /pizz/], ['🍔', /burger/], ['🍣', /sushi/], ['🍦', /lodziar|ice cream/],
  ['🌷', /kwiat|kwiaciar|floryst|florist|tulip|flower/],
  ['💐', /bukiet|bouquet/], ['🌹', /\broz[aey]\b|rose\b/],
  ['🌲', /drzew|las\b|forest|tree\b/], ['🐝', /pasiek|pszcz|bee\b|honey/],
  ['🦋', /motyl|butterfl/], ['🐾', /weteryn|veterinar|pet shop/],
  ['🐕', /\b(pies|psa|psy|dog|dogs)\b/], ['🐈', /\b(kot|kota|koty|cat|cats)\b/],
  ['🐎', /stadnin|jezdziec|horse/], ['🐬', /delfin|dolphin/], ['🦊', /\blis(a|y)?\b|fox\b/],
  ['✂', /fryzjer|barber|haircut|hairdress|hair salon|krawiec|tailor/],
  ['💄', /makijaz|make[ -]?up|kosmet|beauty/], ['💅', /paznok|manicur|nail/],
  ['💍', /jubiler|pierscion|obracz|wedding|jewell?er|slub|wesel/],
  ['👗', /odzie[zż]|sukien|dress\b|fashion|clothing/],
  ['👟', /buty|obuw|shoes|sneaker/], ['🎒', /plecak|backpack/],
  ['🏋', /silown|trener|fitness|gym\b/], ['⚽', /pilk|football|soccer/],
  ['🎾', /tenis|tennis/], ['🎿', /nart|skiing/], ['🎯', /celow|target|kampani|campaign/],
  ['🏨', /hotel|pensjonat/], ['🏕', /kemping|namiot|camping/], ['⛵', /zaglow|jacht|sail|yacht/],
  ['✈', /samolot|lotni|flight|plane\b|podroz|travel/], ['🚆', /pociag|railway|train\b/],
  ['🛵', /skuter|scooter/], ['🏍', /motocykl|motorcycle/],
  ['🔧', /warsztat|napraw|repair|workshop|hydrauli|plumb/],
  ['🏗', /budow|konstruk|construction/], ['🛋', /mebl|furniture|sofa|wnetrz|interior/],
  ['🏥', /klinika|szpital|clinic|hospital/], ['🩺', /lekar|medycz|doctor|medical/],
  ['💊', /apte[kc]|pharmac/], ['🩹', /opatrun|bandage/],
  ['⚖', /kancelari|prawnik|lawyer|law firm/], ['🎓', /szkol[aye]|edukac|uczelni|school|educat/],
  ['📚', /ksiazk|bibliot|library|books\b/], ['💻', /laptop|komputer|computer/],
  ['🖨', /drukarn|drukark|printer|printing/], ['📱', /aplikac|smartfon|smartphone|mobile app/],
  ['🎸', /gitar|guitar/], ['🎹', /fortepian|pianin|piano/], ['🎧', /sluchawk|headphones/],
  ['🎮', /gr[aye] komputer|gaming|games?\b/], ['🎁', /prezent|upomin|gift/],
  ['🎟', /bilet|ticket/], ['🔐', /hasl|zamek\b|password|padlock/],
  ['🛸', /\bufo\b|spaceship/], ['🪐', /planet|kosmos|saturn/], ['🌈', /tecz[ay]|rainbow/],
  ['🌊', /fal[aei]|morze|ocean|wave/], ['🏔', /gory|mountain/], ['💎', /diament|brylant|diamond/],
]

export function subject(text: string) {
  const match = text.match(/\p{Extended_Pictographic}/u)
  return pictogram(match?.[0]) || subjects.find(([, re]) => re.test(text))?.[0]
}
function glyph(symbol: string): Pose {
  const tint = tints[symbol.codePointAt(0)! % tints.length]
  return { kind: 'glyph', symbol, tint }
}

// While a real reply is pending the mark reflects the kind of help requested.
// The labels describe the conversation, never access to an external system.
const states = {
  torch: ['Szukam rozwiązania', 'Looking for a solution'],
  bulb: ['Myślę', 'Thinking'],
  brain: ['Analizuję pytanie', 'Considering your question'],
  pen: ['Układam propozycję', 'Drafting a suggestion'],
  chart: ['Sprawdzam układ panelu', 'Checking the dashboard layout'],
  alert: ['Przygotowuję odpowiedź', 'Preparing a reply'],
} satisfies Partial<Record<Signal, string[]>>
export function activity(text: string, en: boolean) {
  const signal = signalFor(text)
  const kind: keyof typeof states = signal === 'torch' || signal === 'alert' || signal === 'brain' ? signal
    : wantsEdit(text) ? 'chart'
    : /napisz|stworz|zaprojekt|szkic|rysuj|write|draft|design|draw\b/.test(plain(text)) ? 'pen' : 'bulb'
  return { kind, label: states[kind][en ? 1 : 0] }
}

export function poseFor(text: string, reply?: Message): Pose {
  const clean = plain(text)
  if (!clean) return 'orbit'
  if (/^b[ -]?ai[!?.]*$/.test(clean)) return { kind: 'word', text: 'B-AI', tint: 'ice' }
  const signal = signalFor(clean)
  if (signal === 'alert' || ((reply?.retry || reply?.fallback) && !reply.context && !reply.proposal)) return 'alert'
  if (reply?.context?.area === 'field' || reply?.context?.area === 'appointments') return 'calendar'
  if (reply?.context?.area === 'transport' || reply?.context?.area === 'routes') return 'truck'
  if (reply?.board) return 'chart'
  if (signal === 'heart' || signal === 'smile') return signal
  if (!reply && (signal === 'torch' || signal === 'brain' || signal === 'bulb')) return signal
  if (signal === 'wallet' || signal === 'chart' || signal === 'cube') return signal
  const symbol = subject(clean) || pictogram(reply?.symbol)
  if (symbol) return glyph(symbol)
  if (reply && ['bulb', 'torch', 'brain', 'question', 'orbit'].includes(signal)) {
    const topic = signalFor(reply.content)
    return ['bulb', 'torch', 'brain', 'orbit', 'question'].includes(topic) ? flow(clean) : topic
  }
  return signal
}
