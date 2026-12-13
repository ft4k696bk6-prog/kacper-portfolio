import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { channels, modules, load, total, type Game, type Panel } from './engine'

type XYZ = [number, number, number]
type Change = (game: Game, pl: boolean) => void
type Frame = (time: number) => void
const half = Math.PI / 2,
  turn = Math.PI * 2
const rubber = 0x0d1116,
  black = 0x1e2529,
  carbon = 0x2a333b,
  gunmetal = 0x47535d,
  steel = 0x788791,
  nickel = 0xb3c2c8,
  alloy = 0xd6e0e3
const chartreuse = 0xcbff49,
  orange = 0xff9949,
  cool = 0x85e6ed,
  porcelain = 0xf5f2e7
const dim = '#89a8b5',
  teal = '#7eebeb',
  lime = '#d3ff63',
  amber = '#ffab5d',
  white = '#f5fbff',
  blue = '#0a1a21',
  mid = '#1b353f'
const origin: XYZ = [0, 0, 0]
const v = (p: XYZ) => new T.Vector3(...p)
const mat = (p: XYZ, r: XYZ) =>
  new T.Matrix4().makeRotationFromEuler(new T.Euler(...r, 'YXZ')).setPosition(...p)
const cash = (n: number) => n.toLocaleString('pl-PL') + ' PLN'
const truncate = (name: string, n: number) => (name.length > n ? name.slice(0, n - 1) + '…' : name)
const channelName = (i: number, pl: boolean) => ['E-MAIL', pl ? 'FORMULARZ' : 'FORM', pl ? 'CZAT' : 'CHAT'][i]
const nodeNames = (pl: boolean) =>
  pl
    ? ['SKRZYNKA', 'AI', 'CRM', 'OPIEKUN', 'ZADANIE', 'OFERTA']
    : ['INBOX', 'AI', 'CRM', 'ASSIGN', 'TASK', 'OFFER']

// HiDPI screens have their own GPU texture but no render loop of their own.
class Display {
  map: T.CanvasTexture
  ctx: CanvasRenderingContext2D
  constructor(
    public width: number,
    public height: number,
  ) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    this.ctx = canvas.getContext('2d')!
    this.map = new T.CanvasTexture(canvas)
    this.map.colorSpace = T.SRGBColorSpace
    this.map.anisotropy = 4
  }
  clear(color = blue) {
    this.rect(0, 0, this.width, this.height, color)
    this.map.needsUpdate = true
  }
  rect(x: number, y: number, w: number, h: number, c: string) {
    this.ctx.fillStyle = c
    this.ctx.fillRect(x, y, w, h)
  }
  type(
    s: string,
    x: number,
    y: number,
    size: number,
    color = white,
    align: CanvasTextAlign = 'left',
    max = this.width - x - 12,
    mono = false,
  ) {
    const c = this.ctx
    c.fillStyle = color
    c.font =
      '600 ' + size + 'px ' + (mono ? '"IBM Plex Mono",monospace' : '"Inter Variable",Arial,sans-serif')
    c.textAlign = align
    c.fillText(s, x, y, align === 'left' ? max : this.width - 24)
  }
  rule(y: number) {
    this.rect(16, y, this.width - 32, 2, mid)
  }
  header(name: string, id: string) {
    this.clear()
    this.rect(0, 0, this.width, 72, mid)
    this.rect(19, 22, 6, 26, teal)
    this.type(name, 44, 47, 30, white)
    this.type(id, this.width - 22, 46, 26, teal, 'right')
  }
}

// Mesh assembly is done once in station-local coordinates. Transforms apply to
// all rigid parts, fasteners, decals, shadows and moving sockets alike.
class Station {
  group = new T.Group()
  changed: Change[] = []
  animated: Frame[] = []
  batches: T.BufferGeometry[][] = [[], [], []]
  pose = new T.Matrix4()
  last?: Game
  pl?: boolean
  shadowMap?: T.CanvasTexture
  local(p: XYZ, r: XYZ, fn: () => void) {
    const prev = this.pose
    this.pose = prev.clone().multiply(mat(p, r))
    fn()
    this.pose = prev
  }
  add(g: T.BufferGeometry, p: XYZ, c: number, finish = 0, r: XYZ = origin) {
    const geo = g.index ? g.toNonIndexed() : g
    if (geo !== g) g.dispose()
    geo.deleteAttribute('uv')
    geo.clearGroups()
    geo.applyMatrix4(this.pose.clone().multiply(mat(p, r)))
    const rgb = new T.Color(c),
      values = new Float32Array(geo.attributes.position.count * 3)
    for (let i = 0; i < values.length; i += 3) rgb.toArray(values, i)
    geo.setAttribute('color', new T.BufferAttribute(values, 3))
    this.batches[finish].push(geo)
  }
  box(p: XYZ, s: XYZ, c = carbon, rad = 0, mode = 0, r: XYZ = origin) {
    this.add(rad ? new RoundedBoxGeometry(...s, 1, rad) : new T.BoxGeometry(...s), p, c, mode, r)
  }
  post(p: XYZ, diam: number, h: number, c = gunmetal, mode = 0, n = 16, r: XYZ = origin, top = diam) {
    this.add(new T.CylinderGeometry(top / 2, diam / 2, h, n), p, c, mode, r)
  }
  wire(points: XYZ[], width: number, c = black, mode = 1) {
    const path = new T.CatmullRomCurve3(points.map(v))
    this.add(new T.TubeGeometry(path, points.length * 5, width, 7, false), origin, c, mode)
    return path
  }
  screws(w: number, h: number, z: number) {
    for (const x of [-w, w])
      for (const y of [-h, h]) this.post([x, y, z], 0.05, 0.021, nickel, 0, 6, [half, 0, 0])
  }
  mount(obj: T.Object3D, p: XYZ, r: XYZ = origin) {
    obj.applyMatrix4(this.pose.clone().multiply(mat(p, r)))
    this.group.add(obj)
  }
  shadow(p: XYZ, w: number, d: number, r: XYZ = [-half, 0, 0]) {
    if (!this.shadowMap) {
      const ctx = document.createElement('canvas').getContext('2d')!
      ctx.canvas.width = ctx.canvas.height = 128
      const color = ctx.createRadialGradient(64, 64, 6, 64, 64, 64)
      color.addColorStop(0, 'rgba(0,0,0,.92)')
      color.addColorStop(0.51, 'rgba(0,0,0,.61)')
      color.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = color
      ctx.fillRect(0, 0, 128, 128)
      this.shadowMap = new T.CanvasTexture(ctx.canvas)
    }
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: this.shadowMap }),
    )
    this.mount(mesh, p, r)
  }
  panel(
    p: XYZ,
    w: number,
    h: number,
    paint: (d: Display, g: Game, pl: boolean) => void,
    r: XYZ = origin,
    width = 768,
  ) {
    const d = new Display(width, Math.round((width * h) / w))
    const panel = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: d.map, toneMapped: false }),
    )
    this.mount(panel, p, r)
    this.changed.push((g, pl) => paint(d, g, pl))
  }
  lamp(p: XYZ, s: XYZ, active: (g: Game) => number) {
    const mat = new T.MeshBasicMaterial({ toneMapped: false })
    this.mount(new T.Mesh(new T.BoxGeometry(...s), mat), p)
    this.changed.push((g) => mat.color.setHex(active(g)))
  }
  heartbeat(p: XYZ, offset = 0) {
    const led = new T.MeshBasicMaterial({ color: cool, toneMapped: false })
    this.mount(new T.Mesh(new T.SphereGeometry(0.039, 8, 6), led), p)
    this.animated.push((t) => led.color.setHex((t * 1.35 + offset) % 1 < 0.84 ? cool : 0x1d484f))
  }
  finish() {
    const finishes = [
      new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.59, roughness: 0.31 }),
      new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.15, roughness: 0.64 }),
      new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    ]
    this.batches.forEach((batch, index) => {
      if (batch.length) {
        const merged = mergeGeometries(batch, false)
        this.group.add(new T.Mesh(merged, finishes[index]))
        batch.forEach((g) => g.dispose())
        batch.length = 0
      } else finishes[index].dispose()
    })
    return {
      group: this.group,
      update: (game: Game, pl: boolean, time: number) => {
        if (this.last !== game || this.pl !== pl) {
          this.changed.forEach((cb) => cb(game, pl))
          this.last = game
          this.pl = pl
        }
        this.animated.forEach((cb) => cb(time))
      },
    }
  }
}

function terminal(
  s: Station,
  w: number,
  h: number,
  content: (d: Display, g: Game, pl: boolean) => void,
  res = 768,
) {
  s.box([0, 0, -0.076], [w + 0.14, h + 0.16, 0.174], black, 0.064)
  s.box([0, 0, -0.176], [w * 0.66, h * 0.72, 0.112], carbon, 0.052)
  s.box([0, 0, 0.003], [w + 0.066, h + 0.06, 0.035], rubber, 0.013, 1)
  s.box([0, -h / 2 - 0.046, 0.024], [w - 0.091, 0.044, 0.023], gunmetal)
  s.box([w * 0.435, -h / 2 - 0.042, 0.044], [0.089, 0.018, 0.009], cool, 0, 2)
  s.panel([0, 0, 0.024], w, h, content, origin, res)
}
function keyboard(s: Station, small = false) {
  const u = small ? 0.081 : 0.123
  s.box([0, 0.045, 0], [u * 15.3, 0.093, u * 5.73], carbon, 0.044)
  s.box([0, 0.093, 0], [u * 14.75, 0.026, u * 5.2], rubber)
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 14; j++) {
      if (i === 4 && j >= 4 && j <= 9) continue
      s.box(
        [(j - 6.5) * u, 0.121, (i - 2) * u],
        [u * 0.83, 0.044, u * 0.84],
        i === 0 && j === 0 ? orange : steel,
      )
    }
  s.box([0, 0.122, u * 2], [u * 5.79, 0.042, u * 0.83], nickel)
}
function chair(s: Station) {
  // Five-spoke rolling base, breathable seat back and hinged armrests.
  for (let i = 0; i < 5; i++)
    s.local(origin, [0, (i * turn) / 5, 0], () => {
      s.box([0, 0.203, 0.282], [0.093, 0.079, 0.646], gunmetal, 0, 0, [0.125, 0, 0])
      s.post([0, 0.087, 0.549], 0.166, 0.149, rubber, 1, 10, [0, 0, half])
    })
  s.post([0, 0.423, 0], 0.148, 0.537, steel)
  s.post([0, 0.276, 0], 0.233, 0.276, black)
  s.box([0, 0.676, 0], [1.13, 0.207, 0.96], black, 0.083, 1)
  s.box([0, 0.764, 0], [1.04, 0.132, 0.926], carbon, 0.064, 1)
  for (const x of [-0.576, 0.576]) {
    s.box([x, 0.861, 0.007], [0.066, 0.406, 0.078], steel)
    s.box([x, 1.083, 0], [0.151, 0.087, 0.515], black, 0.038, 1)
  }
  s.local([0, 1.243, 0.485], [0.147, 0, 0], () => {
    s.box([0, 0, 0], [1.044, 1.223, 0.222], black, 0.109, 1)
    s.box([0, 0, 0.104], [0.863, 1.02, 0.049], rubber, 0.022)
    for (let i = 0; i < 15; i++) s.box([0, -0.45 + i * 0.063, 0.132], [0.796, 0.018, 0.015], carbon)
    s.box([0, -0.307, 0.158], [0.152, 0.836, 0.077], gunmetal, 0.035)
    s.box([0, -0.048, 0.193], [0.773, 0.063, 0.071], gunmetal, 0.031)
  })
}
function deskLeg(s: Station, h: number, w: number, d: number) {
  s.box([0, h * 0.49, 0], [w * 0.89, h * 0.98, d * 0.9], rubber, 0.079, 1)
  s.box([0, h * 0.532, 0], [w, h * 0.822, d], gunmetal, 0.079)
  s.box([0, h * 0.558, d * 0.5], [w * 0.881, h * 0.754, 0.051], black, 0.024)
  for (let i = 0; i < 3; i++) {
    s.box([0, h * (0.296 + 0.223 * i), d * 0.523], [w * 0.788, h * 0.197, 0.052], carbon, 0.018)
    s.box([0, h * (0.332 + 0.223 * i), d * 0.548], [w * 0.378, 0.028, 0.017], nickel)
  }
  s.box([0, h * 0.943, d * 0.51], [w * 0.79, 0.036, 0.021], orange, 0, 2)
  s.shadow([0, 0.024, 0], w * 2, d * 1.72)
}
function coffee(s: Station) {
  s.post([0, 0.174, 0], 0.302, 0.342, porcelain, 1, 24, origin, 0.362)
  s.post([0, 0.35, 0], 0.318, 0.015, 0x331d14, 1, 24)
  s.add(new T.TorusGeometry(0.098, 0.023, 6, 14), [0.196, 0.186, 0], porcelain, 1)
}
function inbox(s: Station) {
  // Triple display with the live inbox in the centre and two angled status wings.
  for (const x of [-2.46, 2.46]) s.local([x, 0, -0.416], origin, () => deskLeg(s, 1.36, 1.11, 1.805))
  s.shadow([0, 0.015, -0.37], 7.6, 4)
  s.box([0, 1.22, -0.41], [6.688, 0.153, 2.597], black, 0.064)
  s.box([0, 1.301, -0.41], [6.745, 0.066, 2.652], steel, 0.032)
  s.box([0, 1.359, -0.41], [6.712, 0.082, 2.612], carbon, 0.04)
  s.box([0, 1.25, 0.913], [3.312, 0.022, 0.028], cool, 0, 2)
  s.box([0, 0.92, -1.333], [4.288, 0.53, 0.156], black, 0.066)
  s.box([0, 1.42, 0.206], [3.22, 0.04, 1.124], black, 0.017, 1)
  s.local([-0.192, 1.441, 0.25], origin, () => keyboard(s))
  s.box([1.173, 1.507, 0.273], [0.237, 0.148, 0.398], gunmetal, 0.072)
  s.box([1.173, 1.582, 0.194], [0.042, 0.016, 0.083], alloy)
  s.local([1.959, 1.406, 0.268], origin, () => coffee(s))
  s.shadow([1.959, 1.407, 0.268], 0.812, 0.812)
  s.shadow([-0.207, 1.444, 0.24], 2.644, 1.026)
  for (let i = 0; i < 3; i++)
    s.local(
      [i === 1 ? 0 : (i - 1) * 2.59, 2.859, i === 1 ? -1.061 : -0.696],
      [-0.094, (1 - i) * 0.459, 0],
      () => {
        const w = i === 1 ? 3.46 : 1.482
        const h = 2.102
        s.box([0, -0.793, -0.281], [0.161, 1.351, 0.18], gunmetal, 0.036)
        s.box([0, -1.422, -0.153], [0.861, 0.112, 0.465], black, 0.044)
        s.wire(
          [
            [0.182, -0.397, -0.239],
            [0.292, -0.734, -0.407],
            [0.28, -1.082, -0.39],
            [0.041, -1.477, -0.276],
          ],
          0.034,
        )
        terminal(
          s,
          w,
          h,
          (d, g, pl) => {
            if (i === 1) {
              const messages = g.messages.slice(0, 5)
              d.header(pl ? 'Wiadomości' : 'Messages', 'B-CRM  /  ' + g.messages.length)
              messages.forEach((m, j) => {
                const y = 95 + j * 97
                const color = m.done ? lime : m.fault ? amber : teal
                d.rect(20, y, 7, 67, color)
                d.type(m.name, 48, y + 24, 33, white, 'left', 470)
                d.type(m.time, d.width - 24, y + 24, 27, dim, 'right')
                d.type(truncate(m.body[pl ? 'pl' : 'en'], 52), 49, y + 64, 26, dim)
                d.rule(y + 80)
              })
              const current = messages.find((m) => !m.done) ?? messages.at(-1)
              if (current && messages.length < 4) {
                const y = 95 + messages.length * 97
                const color = current.fault ? amber : lime
                d.rect(20, y, d.width - 40, 65, mid)
                d.type(
                  '#' + current.id + '    ' + nodeNames(pl)[modules.indexOf(current.stage)],
                  41,
                  y + 43,
                  29,
                  teal,
                )
                d.type(current.fault?.code ?? 'OK', d.width - 42, y + 43, 27, color, 'right')
                if (messages.length < 3) {
                  const text = current.body[pl ? 'pl' : 'en'].match(/.{1,55}(?:\s|$)/g) ?? []
                  text.slice(0, 3).forEach((line, j) => d.type(line, 44, y + 128 + 42 * j, 31, white))
                }
                if (messages.length === 1) {
                  const track = modules.indexOf(current.stage)
                  modules.forEach((key, k) => {
                    const x = 27 + k * 153
                    d.rect(x, 494, 141, 12, k < track ? teal : k === track ? color : mid)
                    d.type(nodeNames(pl)[k], x, 549, 23, k > track ? dim : white)
                  })
                }
              }
            } else if (i === 0) {
              d.clear()
              d.type(pl ? 'KANAŁY' : 'CHANNELS', 18, 51, 30, teal)
              channels.forEach((ch, j) => {
                const n = g.messages.filter((m) => m.channel === ch).length,
                  y = 97 + j * 143
                d.rule(y - 14)
                d.type(channelName(j, pl), 17, y + 23, 24, white)
                d.type(String(n).padStart(2, '0'), 16, y + 91, 54, g.channels[ch] ? lime : amber)
                d.type(g.channels[ch] ? 'ON' : 'OFF', 337, y + 84, 22, g.channels[ch] ? lime : amber, 'right')
              })
            } else {
              d.clear()
              d.type(pl ? 'PRÓG AI' : 'AI LIMIT', 18, 49, 32, teal)
              d.type(g.threshold + '%', 16, 133, 64)
              g.messages.slice(0, 6).forEach((m, j) => {
                const y = 178 + j * 55
                d.type('#' + m.id, 17, y + 11, 20, dim)
                d.rect(126, y, 213, 13, mid)
                d.rect(
                  126,
                  y,
                  (213 * m.confidence) / 100,
                  13,
                  m.intent || m.confidence >= g.threshold ? teal : amber,
                )
              })
            }
          },
          i === 1 ? 960 : 360,
        )
      },
    )
  s.local([-1.333, 0, 1.883], [0, -0.542, 0], () => chair(s))
  s.shadow([-1.333, 0.023, 1.883], 2.359, 2.359)
  s.local([-2.721, 1.412, 0.231], [0, 0.252, 0], () => {
    s.box([0, 0.082, 0], [0.589, 0.155, 0.726], rubber, 0.044)
    for (let i = 0; i < 3; i++)
      s.box([0, 0.173 + 0.062 * i, 0], [0.596, 0.058, 0.711], i === 2 ? gunmetal : steel)
  })
}
function chassis(s: Station, w: number, h: number, depth: number, z: number) {
  s.shadow([0, 0.021, z], w * 1.41, depth * 2.153)
  s.box([0, 0.19, z], [w - 0.112, 0.357, depth - 0.082], rubber, 0.105, 1)
  s.box([0, h - 0.001, z], [w - 0.461, 0.033, depth * 0.633], rubber, 0.012)
  for (let i = 0; i < 33; i++)
    s.box([-0.434 * w + 0.027 * w * i, h + 0.029, z], [0.079, 0.024, depth * 0.593], carbon)
  s.box([0, h / 2 + 0.116, z], [w, h - 0.212, depth], gunmetal, 0.144)
  s.box([0, h / 2 + 0.111, z], [w - 0.207, h - 0.202, depth + 0.075], black, 0.127)
  for (const side of [-1, 1]) {
    s.box([side * (w * 0.5 - 0.17), h / 2 + 0.152, z + depth * 0.5], [0.183, h - 0.536, 0.214], steel, 0.069)
    for (const y of [0.467, h - 0.234])
      s.post([side * (w * 0.5 - 0.175), y, z + depth * 0.5 + 0.106], 0.078, 0.034, black, 1, 6, [half, 0, 0])
    for (let i = 0; i < 9; i++)
      s.box([side * (w * 0.5 + 0.008), h - 0.61 - i * 0.128, z], [0.032, 0.053, depth * 0.588], rubber)
  }
}
function integrations(s: Station) {
  chassis(s, 6.386, 3.825, 1.98, -0.916)
  s.local([0, 3.167, 0.151], origin, () =>
    terminal(
      s,
      5.333,
      0.687,
      (d, g, pl) => {
        d.clear()
        d.type(pl ? 'B-CRM   /   KANAŁY' : 'B-CRM   /   CHANNELS', 26, 81, 39, teal)
        d.type(channels.filter((c) => g.channels[c]).length + ' / 3', d.width - 29, 87, 58, white, 'right')
      },
      960,
    ),
  )
  channels.forEach((ch, j) => {
    const x = (j - 1) * 1.842
    const clean = (g: Game) =>
      ch !== 'form' || !g.messages.some((m) => m.channel === ch && !m.payload[g.mapping]?.includes('@'))
    s.local([x, 1.516, 0.121], origin, () => {
      s.box(origin, [1.745, 2.147, 0.191], carbon, 0.066)
      s.screws(0.764, 0.989, 0.099)
      s.panel(
        [0, 0.512, 0.103],
        1.466,
        0.743,
        (d, g, pl) => {
          d.clear()
          const on = g.channels[ch],
            ok = clean(g)
          d.type(channelName(j, pl), 208, 68, 35, white, 'center')
          d.type(
            !on ? (pl ? 'ODŁĄCZONY' : 'OFFLINE') : ok ? 'ONLINE' : pl ? 'BŁĘDNE POLE' : 'BAD FIELD',
            208,
            146,
            38,
            on && ok ? lime : amber,
            'center',
          )
        },
        origin,
        416,
      )
      s.lamp([0, 0.043, 0.118], [1.055, 0.046, 0.017], (g) =>
        !g.channels[ch] ? 0x576369 : clean(g) ? chartreuse : orange,
      )
      s.post([0, -0.507, 0.179], 0.839, 0.168, steel, 0, 8, [half, 0, 0])
      s.post([0, -0.507, 0.279], 0.68, 0.112, rubber, 1, 20, [half, 0, 0])
      s.post([0, -0.507, 0.337], 0.445, 0.061, 0x76513b, 0, 16, [half, 0, 0])
      s.post([0, -0.507, 0.377], 0.279, 0.024, rubber, 1, 16, [half, 0, 0])
    })
    // Each detachable lead is plugged into the front jack or parked in its dock.
    s.shadow([x, 0.034, 2.194], 2.366, 2.761)
    s.box([x, 0.142, 2.092], [1.288, 0.275, 0.902], gunmetal, 0.108)
    s.box([x, 0.248, 2.092], [1.146, 0.146, 0.748], black, 0.061)
    s.box([x, 0.301, 2.122], [0.527, 0.078, 0.561], rubber, 0.037)
    const plug = new Station()
    plug.post(origin, 0.463, 0.338, nickel, 0, 16, [half, 0, 0])
    plug.post([0, 0, 0.172], 0.506, 0.121, black, 1, 16, [half, 0, 0])
    plug.lamp([0, 0, 0.264], [0.27, 0.28, 0.05], (g) => (g.channels[ch] ? cool : orange))
    const collar = new T.Mesh(new T.CylinderGeometry(0.247, 0.247, 0.069, 16), new T.MeshBasicMaterial())
    collar.rotation.x = half
    collar.position.z = 0.273
    plug.group.add(collar)
    for (let i = 0; i < 5; i++)
      plug.post([0, 0, 0.359 + 0.076 * i], 0.446 - i * 0.041, 0.061, carbon, 0, 12, [half, 0, 0])
    const body = plug.finish().group
    const light = new T.MeshBasicMaterial({ toneMapped: false })
    const signal = new T.Mesh(new T.SphereGeometry(0.089, 10, 6), light)
    const wire = new T.Mesh(
      new T.BufferGeometry(),
      new T.MeshStandardMaterial({ color: 0x151f25, roughness: 0.43 }),
    )
    const line = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial())
    s.group.add(body, signal, wire, line)
    let factor = -1,
      target = 0,
      last = 0,
      curve: T.CatmullRomCurve3
    function place(value: number) {
      const y = 0.492 + 0.517 * T.MathUtils.smoothstep(value, 0, 0.62)
      const z = 1.391 - 0.861 * T.MathUtils.smoothstep(value, 0.36, 1)
      body.position.set(x, y, z)
      const route: XYZ[] = [
        [x, y, z + 0.305],
        [x, y, z + 0.768],
        [x + 0.233, 0.321, 2.636],
        [x - 0.125, 0.144, 2.94],
        [x - 0.424, 0.136, 2.389],
        [x - 0.381, 0.284, 2.138],
      ]
      wire.geometry.dispose()
      line.geometry.dispose()
      wire.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(route.map(v)), 32, 0.115, 8, false)
      curve = new T.CatmullRomCurve3(route.map(([x, y, z]) => new T.Vector3(x, y + 0.105, z)))
      line.geometry = new T.TubeGeometry(curve, 32, 0.027, 6, false)
      line.material.color.setHex(value === 1 ? cool : steel)
      collar.material.color.setHex(value === 1 ? cool : orange)
      signal.visible = value === 1
      factor = value
    }
    s.changed.push((g) => {
      target = Number(g.channels[ch])
      if (factor < 0 || document.documentElement.hasAttribute('data-still')) place(target)
      light.color.setHex(clean(g) ? chartreuse : orange)
    })
    s.animated.push((t) => {
      if (factor !== target)
        place(
          factor +
            Math.sign(target - factor) * Math.min(Math.abs(target - factor), Math.max(0, t - last) * 2.1),
        )
      last = t
      if (signal.visible) curve.getPoint(1 - ((t * 0.592 + j * 0.317) % 1), signal.position)
    })
  })
}
function flow(s: Station) {
  // On the patch bay, the top row goes left-to-right, bottom right-to-left.
  const positions: XYZ[] = [
    [-2.176, 3.124, 0.06],
    [0, 3.124, 0.06],
    [2.176, 3.124, 0.06],
    [2.176, 1.151, 0.06],
    [0, 1.151, 0.06],
    [-2.176, 1.151, 0.06],
  ]
  chassis(s, 6.889, 4.031, 1.223, -0.683)
  for (const x of [-2.27, 2.27]) s.box([x, 0.093, 0.122], [0.616, 0.186, 2.576], black, 0.084)
  for (const y of [1.192, 2.091, 3.194]) s.box([0, y, 0.031], [6.511, 0.197, 0.144], steel, 0.056)
  for (let i = 0; i < 34; i++) s.box([-3.122 + i * 0.19, 2.092, 0.106], [0.065, 0.104, 0.024], rubber)
  modules.forEach((key, i) => {
    const [x, y, z] = positions[i]
    s.local([x, y, z], origin, () => {
      s.box(origin, [1.769, 1.548, 0.372], rubber, 0.126)
      s.box([0, 0, 0.187], [1.624, 1.463, 0.371], steel, 0.06)
      s.box([0, 0.021, 0.365], [1.484, 1.294, 0.096], carbon, 0.021)
      s.screws(0.731, 0.662, 0.381)
      s.panel(
        [0, 0.209, 0.423],
        1.283,
        0.737,
        (d, g, pl) => {
          const error = g.messages.some((m) => m.fault?.panel === 'flow' && m.stage === key)
          const outgoing = g.links.find(([a]) => a === key)
          const color = error ? amber : outgoing ? lime : teal
          d.clear()
          d.type('0' + (i + 1), 21, 55, 33, color)
          d.type(nodeNames(pl)[i], 21, 125, 51)
          d.type(
            outgoing
              ? '→ ' + nodeNames(pl)[modules.indexOf(outgoing[1])]
              : i === 5
                ? pl
                  ? 'KONIEC'
                  : 'END'
                : '—',
            21,
            188,
            30,
            color,
          )
        },
        origin,
        384,
      )
      for (const side of [-1, 1]) {
        s.post([side * 0.341, -0.377, 0.463], 0.313, 0.156, gunmetal, 0, 8, [half, 0, 0])
        s.post([side * 0.341, -0.377, 0.551], 0.211, 0.045, rubber, 1, 16, [half, 0, 0])
      }
      s.lamp([0, -0.382, 0.425], [0.089, 0.247, 0.043], (g) =>
        g.messages.some((m) => m.stage === key && !m.done) ? chartreuse : 0x487384,
      )
      for (let j = 0; j < 5; j++) s.box([-0.51 + j * 0.246, 0.719, 0.315], [0.13, 0.061, 0.084], black)
    })
  })
  let last = ''
  const wires = new T.Group()
  s.group.add(wires)
  const pulses: Array<{ mesh: T.Mesh; path: T.CatmullRomCurve3 }> = []
  s.changed.push((g) => {
    const signature = JSON.stringify(g.links)
    if (last === signature) return
    last = signature
    wires.children.forEach((w) => {
      if (w instanceof T.Mesh) {
        w.geometry.dispose()
        w.material.dispose()
      }
    })
    wires.clear()
    pulses.length = 0
    const cables = new Station()
    g.links.forEach(([from, to], idx) => {
      const i = modules.indexOf(from),
        j = modules.indexOf(to),
        rev = i < 3 ? 1 : -1
      const [x, y] = positions[i],
        [u, h] = positions[j]
      const a = x + 0.341 * rev,
        b = u + (j < 3 ? -0.341 : 0.341)
      const normal = j === i + 1
      const route: XYZ[] = [
        [a, y - 0.377, 0.633],
        [a, y - 0.377, 1.015],
        [(a + b) / 2 + (i === 2 ? 0.391 : 0), (y + h) / 2 - (i === 2 ? 0.383 : 0.718), 1.281 + idx * 0.061],
        [b, h - 0.377, 1.018],
        [b, h - 0.377, 0.633],
      ]
      const path = cables.wire(route, 0.073, normal ? 0x327278 : 0xca7130, 1)
      cables.wire(
        route.map(([x, y, z]) => [x, y, z + 0.064]),
        0.019,
        normal ? cool : orange,
        2,
      )
      for (const p of [route[0], route[4]]) {
        cables.post(p, 0.227, 0.221, black, 1, 12, [half, 0, 0])
        cables.post([p[0], p[1], p[2] + 0.122], 0.222, 0.063, normal ? chartreuse : orange, 2, 12, [
          half,
          0,
          0,
        ])
      }
      const mesh = new T.Mesh(
        new T.SphereGeometry(0.099, 10, 7),
        new T.MeshBasicMaterial({ color: normal ? chartreuse : orange, toneMapped: false }),
      )
      pulses.push({ mesh, path })
      wires.add(mesh)
    })
    const bundle = cables.finish().group
    if (bundle.children.length) wires.add(...bundle.children.slice())
  })
  s.animated.push((t) =>
    pulses.forEach(({ mesh, path }, i) => mesh.position.copy(path.getPointAt((t * 0.621 + i * 0.31) % 1))),
  )
}
function team(s: Station) {
  const skill = (pl: boolean) =>
    pl
      ? { website: 'WWW', automation: 'Automatyzacja', support: 'Wsparcie' }
      : { website: 'Web', automation: 'Automation', support: 'Support' }
  for (let i = 0; i < 3; i++) {
    const side = i - 1
    s.local([side * 2.166, 0, side ? -0.117 : -0.804], [0, -side * 0.285, 0], () => {
      s.local([0, 0, -0.514], origin, () => deskLeg(s, 1.224, 1.861, 1.358))
      s.box([0, 1.284, -0.495], [2.203, 0.163, 1.741], steel, 0.073)
      s.box([0, 1.368, -0.495], [2.131, 0.064, 1.679], black, 0.028)
      s.box([0, 1.868, -1.207], [0.391, 1.134, 0.233], gunmetal, 0.058)
      s.box([0, 1.443, -0.949], [0.864, 0.116, 0.552], carbon, 0.052)
      s.local([-0.192, 1.402, -0.081], origin, () => keyboard(s, true))
      s.box([0.74, 1.485, -0.069], [0.196, 0.128, 0.296], gunmetal, 0.06)
      s.local([0, 2.424, -0.836], [-0.116, 0, 0], () => {
        terminal(
          s,
          1.992,
          1.528,
          (d, g, pl) => {
            const person = g.team[i]
            d.clear()
            if (!person) return
            const n = load(g, person.id),
              color = person.available ? lime : amber
            d.rect(0, 0, d.width, 13, color)
            d.type(person.name, 24, 90, 54)
            d.type(skill(pl)[person.skill], 24, 147, 36, teal)
            d.rule(185)
            d.type(n + ' / ' + person.capacity, 24, 286, 74, white)
            for (let k = 0; k < person.capacity; k++)
              d.rect(24 + k * (532 / person.capacity), 322, 514 / person.capacity, 28, k < n ? color : mid)
            d.type(person.available ? 'ONLINE' : pl ? 'POZA BIUREM' : 'AWAY', 24, 407, 29, color)
          },
          576,
        )
        s.lamp([0, 0.857, -0.048], [0.864, 0.054, 0.096], (g) => (g.team[i]?.available ? chartreuse : orange))
      })
      s.local([0, 0, 1.103], [0, -0.211 + side * 0.276, 0], () => chair(s))
      s.shadow([0, 0.024, 1.103], 1.864, 1.891)
    })
  }
  s.local([0, 3.812, -1.852], origin, () => {
    s.box([0, -0.42, -0.266], [0.143, 1.104, 0.126], steel)
    terminal(
      s,
      3.342,
      0.598,
      (d, g, pl) => {
        d.clear()
        const mode = pl
          ? { fixed: 'Stały opiekun', skill: 'Specjalizacja', least: 'Najmniej zadań' }
          : { fixed: 'Fixed owner', skill: 'Specialty', least: 'Least busy' }
        d.type(pl ? 'REGUŁA' : 'RULE', 24, 73, 28, teal)
        d.type(mode[g.rule], d.width - 23, 75, 43, white, 'right')
      },
      648,
    )
  })
}
function offers(s: Station) {
  const current = (game: Game) =>
    game.messages.find((m) => m.quote && !m.quote.approved) ??
    [...game.messages].reverse().find((m) => m.quote)
  const ink = '#19272e'
  s.shadow([0, 0.021, -0.085], 7.6, 4.575)
  for (const x of [-2.183, 2.183]) s.local([x, 0, -0.214], origin, () => deskLeg(s, 0.959, 1.291, 2.251))
  s.box([0, 0.95, -0.167], [6.406, 0.173, 2.927], black, 0.076)
  s.box([0, 1.066, -0.167], [6.334, 0.111, 2.866], steel, 0.054)
  s.box([0, 1.14, -0.167], [6.167, 0.061, 2.761], carbon, 0.03)
  // Printer bed supports the current estimate. Only real game line items appear.
  s.local([-1.292, 2.464, -0.421], [-0.618, 0.115, 0], () => {
    s.box([0, 0, -0.283], [3.015, 3.502, 0.572], black, 0.129)
    s.box([0, 0, -0.068], [2.831, 3.596, 0.232], gunmetal, 0.051)
    s.box([0, -0.394, 0.034], [2.521, 2.975, 0.167], rubber, 0.064)
    s.box([0, 0.018, 0.148], [2.359, 3.081, 0.087], alloy, 0.013, 1)
    s.panel([0, 0.018, 0.196], 2.358, 3.077, (d, g, pl) => {
      const m = current(g),
        lines = m?.quote?.lines ?? []
      d.clear('#e8e8de')
      d.type('B-CRM', 36, 78, 43, ink)
      d.type(m ? '#' + m.id : '—', d.width - 36, 73, 29, ink, 'right')
      for (let k = 0; k < 33; k++) d.rect(402 + k * 7, 42, 1 + ((k * k) % 5), 39, ink)
      d.rect(36, 111, d.width - 72, 4, ink)
      d.type(pl ? 'Oferta' : 'Estimate', 36, 204, 82, ink)
      d.type(m?.name ?? (pl ? 'Brak oferty' : 'No quote yet'), 36, 264, 38, '#385562')
      for (let j = 0; j < 5; j++) d.rect(36, 294 + 86 * j, d.width - 72, 2, '#bfc9c9')
      lines.slice(0, 5).forEach(({ name, qty, price }, i) => {
        const y = 346 + 86 * i
        d.type(qty + ' × ' + truncate(name, 22), 36, y, 29, ink, 'left', 434)
        d.type(cash(qty * price), d.width - 36, y, 30, ink, 'right')
      })
      d.rect(36, 746, d.width - 72, 3, ink)
      d.type(pl ? 'SUMA' : 'TOTAL', 36, 821, 33, ink)
      d.type(m ? cash(total(lines)) : '—', d.width - 36, 821, 54, ink, 'right')
      if (m) {
        const approved = m.quote?.approved
        d.rect(36, 871, d.width - 72, 77, approved ? '#b3d648' : '#f2b56c')
        d.type(
          approved ? (pl ? 'ZATWIERDZONO' : 'APPROVED') : pl ? 'WERSJA ROBOCZA' : 'DRAFT',
          d.width / 2,
          923,
          38,
          ink,
          'center',
        )
      }
    })
    s.box([0, 1.671, 0.193], [2.732, 0.267, 0.438], black, 0.075)
    s.post([0, 1.568, 0.209], 0.201, 2.361, steel, 0, 24, [0, 0, half])
    s.lamp([0, 1.672, 0.421], [1.323, 0.047, 0.021], (g) => (current(g)?.quote?.approved ? chartreuse : cool))
  })
  s.local([1.511, 2.223, 0.092], [-0.748, -0.142, 0], () => {
    s.box([0, 0, -0.323], [2.231, 3.105, 0.802], black, 0.167)
    s.box([0, 0, 0.108], [2.09, 2.961, 0.183], steel, 0.068)
    s.box([0, 0, 0.212], [1.944, 2.8, 0.048], carbon, 0.021)
    s.panel(
      [0, 0.899, 0.244],
      1.748,
      0.711,
      (d, g, pl) => {
        d.clear()
        const m = current(g)
        d.type(pl ? 'SUMA' : 'TOTAL', 26, 55, 33, teal)
        d.type('PLN', d.width - 26, 55, 32, teal, 'right')
        d.type(
          m ? total(m.quote!.lines).toLocaleString('pl-PL') : '—',
          d.width - 29,
          163,
          91,
          lime,
          'right',
          454,
          true,
        )
      },
      origin,
      512,
    )
    const keys = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '·', '=', '+']
    // All key legends share a single cut-out atlas.
    const d = new Display(512, 512)
    d.clear('rgba(0,0,0,0)')
    keys.forEach((label, i) => {
      const x = i % 4,
        y = Math.floor(i / 4)
      s.box(
        [(x - 1.5) * 0.443, 0.234 - y * 0.443, 0.314],
        [0.381, 0.381, 0.177],
        i === 14 ? chartreuse : x === 3 ? steel : black,
        0.054,
        i === 14 ? 2 : 0,
      )
      d.type(label, 64 + 128 * x, 86 + 128 * y, 69, i === 14 ? ink : white, 'center')
    })
    s.mount(
      new T.Mesh(
        new T.PlaneGeometry(1.772, 1.772),
        new T.MeshBasicMaterial({ map: d.map, transparent: true, depthWrite: false, toneMapped: false }),
      ),
      [0, -0.431, 0.408],
    )
  })
}
function logs(s: Station) {
  // Live log recorder flanked by independently cooled service racks.
  s.shadow([0, 0.021, -0.08], 8.058, 4.876)
  s.box([0, 0.163, -0.174], [6.609, 0.302, 2.16], rubber, 0.119)
  s.box([0, 0.309, -0.174], [6.58, 0.096, 2.152], steel, 0.041)
  s.box([0, 2.01, -0.862], [4.791, 3.546, 0.493], carbon, 0.085)
  for (const side of [-1, 1])
    s.local([side * 2.761, 0, -0.249], [0, -side * 0.158, 0], () => {
      s.box([0, 2.218, 0], [1.339, 3.986, 1.976], gunmetal, 0.079)
      s.box([0, 2.232, 0.979], [1.199, 3.824, 0.149], rubber, 0.06)
      s.box([0, 4.077, 1.061], [1.028, 0.026, 0.072], cool, 0, 2)
      s.box([0, 2.144, -1.033], [1.168, 3.565, 0.131], black, 0.041)
      for (let i = 0; i < 11; i++) {
        const y = 0.574 + i * 0.313
        s.box([0, y, 1.079], [1.079, 0.266, 0.159], i % 3 ? carbon : gunmetal)
        for (let j = 0; j < 7; j++) s.box([-0.224 + j * 0.087, y, 1.162], [0.041, 0.17, 0.027], rubber)
        for (const x of [-0.451, 0.451]) s.box([x, y, 1.182], [0.059, 0.208, 0.092], steel)
        if (i % 4) s.box([-0.326, y, 1.166], [0.031, 0.126, 0.027], i % 2 ? cool : chartreuse, 0, 2)
        else s.heartbeat([-0.326, y, 1.181], i * 0.31 + side * 0.4 + 1)
        s.box([0, y, -1.109], [0.955, 0.118, 0.023], rubber)
      }
      for (let i = 0; i < 21; i++)
        s.box([side * 0.673, 0.743 + i * 0.147, -0.082], [0.02, 0.049, 1.341], black)
      // Twin fan grilles and a covered cable race on the rear.
      for (const y of [1.328, 2.93]) {
        s.post([0, y, -1.134], 0.934, 0.104, gunmetal, 0, 24, [half, 0, 0])
        s.post([0, y, -1.182], 0.829, 0.054, rubber, 1, 24, [half, 0, 0])
        for (let j = 0; j < 4; j++)
          s.box([0, y, -1.225], [0.882, 0.029, 0.041], steel, 0, 0, [0, 0, (j * Math.PI) / 4])
      }
    })
  s.local([0, 2.495, 0.102], [-0.089, 0, 0], () => {
    terminal(
      s,
      3.832,
      2.541,
      (d, g, pl) => {
        d.header(pl ? 'Dziennik zdarzeń' : 'Event log', 'SYS / ' + g.events.length)
        g.events.slice(0, 4).forEach(({ time, text, level }, i) => {
          const shade = level === 'ok' ? lime : level === 'info' ? teal : amber
          const y = 108 + i * 84
          d.rect(19, y - 18, 9, 47, shade)
          d.type(time, 47, y + 17, 28, dim)
          d.type(truncate(text[pl ? 'pl' : 'en'], 35), 204, y + 17, 33, white, 'left', 554)
          d.type(level.toUpperCase(), d.width - 31, y + 17, 27, shade, 'right')
          d.rule(y + 52)
        })
        const issue = g.messages.find((m) => m.fault)?.fault
        d.rect(18, 423, 892, 89, mid)
        d.type(issue?.code ?? 'OK', 42, 479, 39, issue ? amber : lime)
        d.type(pl ? 'DIAGNOSTYKA' : 'DIAGNOSTICS', 888, 477, 26, dim, 'right')
        const recent = g.events.slice(0, 30).reverse()
        for (let k = 0; k < 30; k++) {
          const level = recent[k]?.level
          const color = level === 'ok' ? lime : level === 'info' ? teal : level ? amber : mid
          const h = level === 'error' ? 73 : level === 'warn' ? 61 : level === 'ok' ? 49 : level ? 35 : 13
          d.rect(22 + k * 29.8, 588 - h, 22, h, color)
        }
      },
      928,
    )
  })
  s.box([0, 0.745, -0.094], [4.055, 0.94, 1.598], black, 0.112)
  s.box([0, 0.949, 0.725], [3.875, 0.155, 0.244], steel, 0.049)
  s.lamp([0, 0.936, 0.852], [3.549, 0.033, 0.036], (g) =>
    g.messages.some((m) => m.fault) ? orange : chartreuse,
  )
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.873
    s.box([x, 0.511, 0.739], [0.781, 0.271, 0.133], gunmetal, 0.057)
    s.box([x, 0.528, 0.824], [0.539, 0.062, 0.047], rubber)
    s.heartbeat([x + 0.292, 0.528, 0.844], i * 0.177)
  }
}
const stations: Record<Panel, (s: Station) => void> = { inbox, integrations, flow, team, offers, logs }

export function makeModule(panel: Panel) {
  const station = new Station()
  station.group.name = 'B-CRM / ' + panel
  stations[panel](station)
  return station.finish()
}
