import QR from 'qrcode'
import type { Program, Wallet } from './schema.ts'

export interface Preview {
  program: Program
  platform: Wallet
  amount: number
  code: string
  en: boolean
  mode: 'studio' | 'phone' | 'layers' | 'gallery'
  image?: string
  concept?: string
  motion: boolean
  quality: string | number
}
export type Photos = {
  coffee?: HTMLImageElement
  identity?: HTMLImageElement
  gallery?: HTMLImageElement
  voucher?: HTMLImageElement
}
type C = CanvasRenderingContext2D
const TAU = Math.PI * 2
const font = '"Inter Variable", -apple-system, Arial, sans-serif'
const white = '#ffffff',
  black = '#090909'

export function surface(w = 760, h = 990) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')!
}
const box = (c: C, x: number, y: number, w: number, h: number, r: number, color: string) => {
  c.fillStyle = color
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fill()
}
function label(
  c: C,
  message: string,
  x: number,
  y: number,
  size: number,
  weight: number,
  ink: string,
  width: number,
  align: CanvasTextAlign = 'left',
) {
  c.fillStyle = ink
  c.textAlign = align
  c.font = weight + ' ' + size + 'px ' + font
  if (c.measureText(message).width > width) {
    c.font =
      weight + ' ' + Math.max(size * 0.72, (size * width) / c.measureText(message).width) + 'px ' + font
  }
  c.fillText(message, x, y, width)
}
function contrast(color: string) {
  const [r, g, b] = [1, 3, 5].map((i) => ((parseInt(color.slice(i, i + 2), 16) / 255 + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.195 ? black : white
}
// These are selectable demo café glyphs, separate from the actual Cardevo wordmark.
function symbol(c: C, logo: Program['logo'], x: number, y: number, d: number, color: string) {
  c.save()
  c.translate(x, y)
  c.scale(d / 48, d / 48)
  c.strokeStyle = c.fillStyle = color
  c.lineCap = c.lineJoin = 'round'
  c.lineWidth = 3.1
  c.beginPath()
  if (logo === 'cup') {
    c.stroke(
      new Path2D(
        'M-16 -6H12V2Q12 13 2 13H-6Q-16 13 -16 2Z M12 -5C23 -6 22 5 12 5 M-18 18H15 M-10 -12C-6 -15 -13 -16 -9 -20 M-2 -12C2 -15 -5 -16 -1 -20 M6 -12C10 -15 3 -16 7 -20',
      ),
    )
  } else if (logo === 'bean') {
    c.rotate(0.68)
    c.stroke(new Path2D('M0 -19C19 -19 20 19 0 19C-20 19 -19 -19 0 -19Z M0 -19C-11 -7 11 7 0 19'))
  } else {
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 10 : 20
      c.lineTo(Math.sin((i * TAU) / 10) * r, -Math.cos((i * TAU) / 10) * r)
    }
    c.closePath()
    c.stroke()
  }
  c.restore()
}
function qr(c: C, code: string, top: number, d: number) {
  const matrix = QR.create(code || 'BW-DEMO', { errorCorrectionLevel: 'M' }).modules
  const size = matrix.size,
    cell = Math.floor(d / (size + 8))
  const left = Math.round(380 - (cell * size) / 2)
  const y = top + Math.round((d - cell * size) / 2)
  box(c, 380 - d / 2, top, d, d, 25, white)
  c.fillStyle = '#090909'
  for (let row = 0; row < size; row++)
    for (let x = 0; x < size; x++)
      if (matrix.get(row, x)) c.fillRect(left + x * cell, y + row * cell, cell, cell)
}
function strip(c: C, program: Program, amount: number, y: number, photo?: HTMLImageElement) {
  c.save()
  c.beginPath()
  c.rect(0, y, 760, 250)
  c.clip()
  c.translate(0, y)
  const ink = contrast(program.color)
  if (program.background === 'plain') {
    c.fillStyle = ink === white ? '#ffffff12' : '#0000000e'
    c.fillRect(0, 0, 760, 250)
    c.globalAlpha = 0.26
    symbol(c, program.logo, 585, 127, 195, ink)
    c.globalAlpha = 1
  } else {
    const seasonal = program.background === 'season'
    c.fillStyle = seasonal ? '#0d3d39' : '#241c17'
    c.fillRect(0, 0, 760, 250)
    if (photo) {
      c.globalAlpha = seasonal ? 0.57 : 1
      c.drawImage(photo, 0, -117, 760, 428)
      c.globalAlpha = 1
    }
    if (seasonal) {
      const gradient = c.createLinearGradient(0, 0, 760, 100)
      gradient.addColorStop(0, '#0f4c38')
      gradient.addColorStop(1, '#09584811')
      c.fillStyle = gradient
      c.fillRect(0, 0, 760, 250)
      c.strokeStyle = '#e6dda7'
      for (let i = 0; i < 18; i++) {
        c.save()
        c.translate(425 + ((59 * i) % 330), (i * 43) % 248)
        const r = 2 + (i % 6)
        c.beginPath()
        for (let n = 0; n < 3; n++) {
          c.rotate(Math.PI / 3)
          c.moveTo(-r, 0)
          c.lineTo(r, 0)
        }
        c.stroke()
        c.restore()
      }
    }
  }
  const fg = program.background === 'plain' ? ink : white
  if (program.type === 'points') {
    label(c, amount + ' / ' + program.goal, 38, 158, 95, 650, fg, 348)
  } else {
    const cols = Math.min(6, Math.ceil(program.goal / (program.goal > 4 ? 2 : 1)))
    const spacing = Math.min(108, 406 / cols)
    for (let i = 0; i < program.goal; i++) {
      const x = 30 + (0.5 + (i % cols)) * spacing,
        cy = 125 + (program.goal > 4 ? (Math.floor(i / cols) - 0.5) * spacing : 0)
      const r = spacing * 0.41,
        active = i < amount
      c.fillStyle = active ? program.color : '#00000025'
      c.strokeStyle = active ? program.color : fg
      c.lineWidth = 2.5
      c.beginPath()
      c.arc(x, cy, r, 0, TAU)
      c.fill()
      c.stroke()
      c.globalAlpha = active ? 1 : 0.7
      symbol(c, program.logo, x, cy, r * 1.36, active ? ink : fg)
      c.globalAlpha = 1
    }
  }
  c.restore()
}
export function artwork() {
  const stock = surface(),
    fields = surface(),
    barcode = surface(),
    screen = surface(760, 1616)
  function draw(p: Preview, files: Photos) {
    const { program: a, amount, code, platform, en } = p
    const apple = platform === 'apple',
      fg = contrast(a.color)
    const stamps = a.type === 'stamps'
    const unit = stamps ? (en ? 'Stamps' : 'Pieczątki') : en ? 'Points' : 'Punkty'
    const reward = en ? 'Reward' : 'Nagroda'
    const serial = /^(https?:|data:)/i.test(code) ? 'BW · DEMO' : code || 'BW · DEMO'
    for (const layer of [stock, fields, barcode]) layer.clearRect(0, 0, 760, 990)
    stock.fillStyle = a.color
    stock.fillRect(0, 0, 760, 990)
    strip(stock, a, amount, apple ? 144 : 740, files.coffee)
    box(fields, 32, 32, 80, 80, 40, fg)
    symbol(fields, a.logo, 72, 72, 57, a.color)
    label(fields, a.name, 132, 87, 47, 675, fg, apple ? 391 : 584)
    const balance = amount + ' / ' + a.goal
    if (apple) {
      label(fields, unit.toUpperCase(), 726, 58, 22, 675, fg, 172, 'right')
      label(fields, balance, 726, 108, 48, 550, fg, 172, 'right')
      label(fields, reward.toUpperCase(), 34, 455, 25, 650, fg, 670)
      label(fields, a.reward, 34, 511, 52, 550, fg, 680)
      qr(barcode, code, 555, 330)
      label(barcode, serial, 380, 938, 29, 560, fg, 600, 'center')
    } else {
      box(fields, 0, 138, 760, 2, 0, fg + '35')
      qr(barcode, code, 173, 320)
      label(barcode, serial, 380, 551, 29, 560, fg, 600, 'center')
      label(fields, unit, 36, 622, 31, 490, fg, 210)
      label(fields, balance, 36, 687, 53, 620, fg, 218)
      label(fields, reward, 724, 622, 31, 490, fg, 420, 'right')
      label(fields, a.reward, 724, 687, 48, 560, fg, 420, 'right')
    }

    // Phone chrome and a local message preview are deliberately outside the Wallet artwork.
    const c = screen
    const bg = c.createLinearGradient(0, 0, 760, 1616)
    bg.addColorStop(0, apple ? '#242529' : '#20252b')
    bg.addColorStop(0.72, '#111113')
    bg.addColorStop(1, '#09090a')
    c.fillStyle = bg
    c.fillRect(0, 0, 760, 1616)
    label(c, '9:41', 78, 71, 33, 680, white, 120)
    box(c, apple ? 262 : 347, 20, apple ? 236 : 66, 66, 36, '#030303')
    box(c, apple ? 433 : 358, 31, 44, 44, 22, '#101116')
    box(c, apple ? 443 : 368, 40, 22, 22, 11, '#172035')
    box(c, apple ? 450 : 375, 42, 7, 7, 4, '#697994')
    for (let i = 0; i < 4; i++) box(c, 555 + i * 12, 58 - i * 6, 8, 10 + i * 6, 3, white)
    box(c, 623, 41, 58, 28, 8, '#b1b1b3')
    box(c, 681, 49, 5, 12, 3, '#b1b1b3')
    box(c, 626, 44, 52, 22, 6, '#1e1e1e')
    box(c, 629, 47, 39, 16, 4, white)
    if (apple) {
      box(c, 31, 113, 96, 96, 48, '#ffffff15')
      box(c, 519, 113, 205, 96, 48, '#ffffff15')
      c.lineWidth = 4
      c.lineJoin = c.lineCap = 'round'
      c.strokeStyle = white
      c.stroke(
        new Path2D(
          'M61 144L97 180M61 180L97 144M566 155H557V182H595V155H586M576 165V133M566 143L576 133L586 143',
        ),
      )
    } else {
      c.lineWidth = 4
      c.strokeStyle = white
      c.stroke(new Path2D('M70 137L48 159L70 181M48 159H93'))
    }
    if (!apple) label(c, en ? 'Google Wallet' : 'Portfel Google', 380, 178, 40, 620, white, 380, 'center')
    for (let i = -1; i <= 1; i++)
      box(c, 663 + (apple ? 15 * i : 0), 157 + (apple ? 0 : 15 * i), 8, 8, 4, white)
    c.save()
    c.beginPath()
    c.roundRect(24, 246, 712, 928, apple ? 32 : 52)
    c.clip()
    for (const layer of [stock, fields, barcode]) c.drawImage(layer.canvas, 24, 246, 712, 928)
    c.restore()
    box(c, 24, 1233, 712, 251, 38, '#222327')
    if (files.identity) c.drawImage(files.identity, 54, 1270, 175, 33)
    label(c, 'DEMO', 699, 1300, 25, 600, '#c6ed3e', 125, 'right')
    const words = a.message.trim().split(/\s+/)
    let line = '',
      second = ''
    c.font = '540 37px ' + font
    for (const word of words) {
      if (!second && c.measureText(line + ' ' + word).width < 620) line += (line ? ' ' : '') + word
      else second += (second ? ' ' : '') + word
    }
    label(c, line, 55, 1378, 37, 540, white, 648)
    label(c, second, 55, 1435, 37, 540, white, 648)
    box(c, 247, 1581, 266, 10, 5, white)
  }
  return { stock, fields, barcode, screen, draw }
}

export function backPrint(c: C, p: Preview, files: Photos) {
  const { width: w, height: h } = c.canvas
  const g = c.createLinearGradient(0, 0, w * 0.8, h)
  g.addColorStop(0, '#393b3b')
  g.addColorStop(0.42, '#1a1b1b')
  g.addColorStop(0.9, '#0f1010')
  g.addColorStop(1, '#282a2a')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  c.strokeStyle = '#ffffff10'
  for (let i = 0; i < 80; i++) {
    c.beginPath()
    c.ellipse(w * 0.85, h * 1.15, w * 0.8, h * 0.37 + i * 7, -0.39, 0, TAU)
    c.stroke()
  }
  if (files.identity) c.drawImage(files.identity, 0.21 * w, 0.46 * h - w * 0.055, w * 0.58, w * 0.11)
  label(c, 'WALLET    /    DEMO', 0.5 * w, 0.65 * h, 22, 530, '#c6ed3e', 0.66 * w, 'center')
}

export function printStamp(c: C, a: Program) {
  const { width: d } = c.canvas
  c.fillStyle = a.color
  c.fillRect(0, 0, d, d)
  const ink = contrast(a.color)
  c.strokeStyle = ink
  c.lineWidth = d * 0.015
  c.beginPath()
  c.arc(d / 2, d / 2, d * 0.45, 0, TAU)
  c.stroke()
  symbol(c, a.logo, d / 2, d / 2, d * 0.63, ink)
}

// Cards without public artwork are explicitly fictional and never carry a production pass ID.
export function galleryPrint(c: C, p: Preview, files: Photos) {
  const img = files.gallery
  if (img) {
    c.fillStyle = '#181819'
    c.fillRect(0, 0, 902, 558)
    // Public showcase images have different transparent margins and shadow extents.
    const inset: Record<string, [number, number]> = {
      stamps: [49, 39],
      points: [21, 29],
      gift: [20, 32],
      membership: [17, 26],
      vip: [17, 26],
      coupon: [29, 33],
      event: [29, 21],
      pass: [21, 26],
      business: [34, 39],
    }
    const [x, y] = inset[p.concept || 'stamps'] || [35, 37]
    c.drawImage(img, x, y, img.width - 2 * x, img.height - 2 * y, 0, 0, 902, 558)
    return
  }
  if (p.image) {
    backPrint(c, p, files)
    return
  }
  const voucher = p.concept === 'voucher',
    fan = p.concept === 'fan'
  const color = voucher ? '#fae8c7' : fan ? '#131746' : '#12171d'
  const ink = voucher ? '#553b1d' : '#f8fafb'
  const accent = voucher ? '#8a623b' : fan ? '#ffb361' : '#86e5e9'
  c.fillStyle = color
  c.fillRect(0, 0, 902, 558)
  c.save()
  c.globalAlpha = 0.37
  c.strokeStyle = accent
  for (let i = 0; i < 20; i++) {
    c.lineWidth = i % 4 === 3 ? 2 : 1
    c.beginPath()
    if (fan) c.ellipse(771 + i * 7, 71, 240 + i * 9, 300 + i * 3, -0.83, 0, TAU)
    else if (voucher) c.ellipse(694, 287, 274, 164, -0.7 + i * 0.12, 0, TAU)
    else c.roundRect(547 + i * 14, -350 + i * 18, 455, 591, 123)
    c.stroke()
  }
  c.restore()
  if (voucher && files.voucher) c.drawImage(files.voucher, 627, 69, 173, 397)
  const title = voucher
    ? 'Voucher'
    : fan
      ? p.en
        ? 'Fan card'
        : 'Karta kibica'
      : p.en
        ? 'Service card'
        : 'Karta serwisowa'
  const subtitle = voucher
    ? p.en
      ? 'AURA SPA   /   MASSAGE'
      : 'AURA SPA   /   MASAŻ'
    : fan
      ? p.en
        ? 'STADIUM STORE'
        : 'SKLEP STADIONOWY'
      : p.en
        ? 'NEXT INSPECTION'
        : 'NASTĘPNY PRZEGLĄD'
  label(c, 'WALLET    /    DEMO', 58, 83, 26, 650, accent, 319)
  label(c, title, 53, 208, 73, 685, ink, 620)
  label(c, subtitle, 58, 379, 25, 625, accent, 408)
  label(c, voucher ? '60 min' : fan ? '−10%' : '12.02.2027', 53, 477, 85, 530, ink, 479)
  c.save()
  c.translate(335, 0)
  qr(c, 'BW-DEMO-' + (p.concept || 'CARD'), 282, 216)
  c.restore()
}
