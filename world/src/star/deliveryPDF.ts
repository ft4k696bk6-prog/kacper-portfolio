import type { Game } from './schema'
import { quotation, words } from './deliveryQuote'

// One self-contained A4 image. Keep the system font's Polish diacritics on every
// reader without shipping a full font or sending client values to a PDF service.
export function jpegDocument(bytes: Uint8Array, width: number, height: number) {
  const blocks: BlobPart[] = [],
    offsets: number[] = []
  let length = 0
  function write(item: string | Uint8Array) {
    const buffer = typeof item === 'string' ? new TextEncoder().encode(item) : item
    blocks.push(buffer as BlobPart)
    length += buffer.length
  }
  function object(id: number, text: string) {
    offsets[id] = length
    write(id + ' 0 obj\n' + text + '\n')
  }
  write('%PDF-1.4\n%âãÏÓ\n')
  object(1, '<< /Type /Catalog /Pages 2 0 R >>\nendobj')
  object(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj')
  object(
    3,
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Pass 4 0 R >> >> /Contents 5 0 R >>\nendobj',
  )
  object(
    4,
    '<< /Type /XObject /Subtype /Image /Width ' +
      width +
      ' /Height ' +
      height +
      ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
      bytes.byteLength +
      ' >>\nstream',
  )
  write(bytes)
  write('\nendstream\nendobj\n')
  const draw = 'q\n595 0 0 842 0 0 cm\n/Pass Do\nQ\n'
  object(5, '<< /Length ' + draw.length + ' >>\nstream\n' + draw + 'endstream\nendobj')
  const start = length
  write('xref\n0 6\n0000000000 65535 f \n')
  for (let i = 1; i <= 5; i++) write(String(offsets[i]).padStart(10, '0') + ' 00000 n \n')
  write('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + start + '\n%%EOF\n')
  return new Blob(blocks, { type: 'application/pdf' })
}

export function downloadQuote(g: Game, en: boolean, hero: HTMLImageElement | null) {
  const t = words(en),
    q = quotation(g, en)
  const canvas = document.createElement('canvas')
  canvas.width = 1440
  canvas.height = 2038
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  const ink = '#101318',
    accent = '#24465e',
    pale = '#e9edf0',
    white = '#ffffff',
    pad = 76,
    right = 1364
  function line(
    text: string,
    x: number,
    y: number,
    sz: number,
    color = ink,
    max = right - pad,
    bold = false,
    rightAligned = false,
  ) {
    ctx!.font = (bold ? 'bold ' : '') + sz + 'px Arial, sans-serif'
    ctx!.fillStyle = color
    ctx!.textAlign = rightAligned ? 'right' : 'left'
    ctx!.fillText(text, x, y, max)
  }
  function rect(x: number, y: number, w: number, h: number, color: string) {
    ctx!.fillStyle = color
    ctx!.fillRect(x, y, w, h)
  }
  rect(0, 0, 1440, 2038, white)
  rect(0, 0, 1440, 314, ink)
  if (hero?.complete && hero.naturalWidth) {
    const w = hero.naturalWidth,
      h = hero.naturalHeight
    const scale = Math.max(536 / w, 314 / h)
    ctx.drawImage(
      hero,
      (w - 536 / scale) / 2,
      (h - 314 / scale) / 2,
      536 / scale,
      314 / scale,
      904,
      0,
      536,
      314,
    )
    const shade = ctx.createLinearGradient(904, 0, 1094, 0)
    shade.addColorStop(0, ink)
    shade.addColorStop(1, 'rgba(16,19,24,0)')
    ctx.fillStyle = shade
    ctx.fillRect(904, 0, 190, 314)
  }
  line('STARCARS   /   BERNECKI WORLD', pad, 82, 27, '#dae5eb', 760, true)
  line(q.title, pad, 177, 62, white, 822, true)
  line('DEMO   •   ' + q.status.toUpperCase(), pad, 251, 31, '#deeae8', 804)
  line(q.person, pad, 393, 35, ink, 770, true)
  line(q.vin, right, 393, 29, accent, 510, true, true)
  line(q.spec, pad, 447, 29, ink)
  line(q.journey, pad, 506, 31, ink, 1008, true)
  line(q.due, right, 506, 31, accent, 255, true, true)
  let y = 553
  function row([label, v]: [string, string], type = 0) {
    const h = type ? 74 : 55
    if (type) rect(pad - 18, y, right - pad + 36, h, type === 2 ? ink : pale)
    else rect(pad, y + h - 1, right - pad, 1, '#d1d6da')
    const color = type === 2 ? white : ink
    line(label, pad, y + h * 0.68, type ? 32 : 29, color, 888, !!type)
    line(v, right, y + h * 0.68, type ? 34 : 29, color, 390, !!type, true)
    y += h
  }
  q.costRows.forEach((pair) => row(pair))
  row(q.transport, 1)
  q.readiness.forEach((pair) => row(pair))
  row(q.allIn, 2)
  y += 60
  line(q.rates, pad, y, 27, accent)
  function block(heading: string, body: string, limit: number) {
    y += 54
    line(heading, pad, y, 27, accent, 1000, true)
    ctx!.font = '28px Arial, sans-serif'
    let lines = 1,
      s = ''
    for (const word of body.trim().split(/\s+/)) {
      const part = s ? s + ' ' + word : word
      if (s && ctx!.measureText(part).width > right - pad && lines < limit) {
        y += 35
        line(s, pad, y, 28)
        s = word
        lines++
      } else s = part
    }
    y += 35
    line(s, pad, y, 28)
  }
  block(t('ZAKRES', 'SCOPE'), q.scope, 3)
  block(t('ZAŁOŻENIA I RYZYKA', 'ASSUMPTIONS AND RISKS'), q.risks, 5)
  rect(pad, 1908, right - pad, 1, '#d1d6da')
  line(q.disclaimer, pad, 1953, 25, accent)
  line(t('Ilustracja gry', 'Game illustration') + '   ·   BERNECKI.DEV   /   STARCARS', pad, 1997, 24, accent)
  const data = atob(canvas.toDataURL('image/jpeg', 0.92).split(',')[1])
  const file = jpegDocument(
    Uint8Array.from(data, (x) => x.charCodeAt(0)),
    canvas.width,
    canvas.height,
  )
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = 'StarCars-DEMO-' + q.vin + '.pdf'
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 60000)
}
