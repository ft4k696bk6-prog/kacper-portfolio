import * as T from 'three'

// One PBR draw per floating assembly. The last three fields are alloy,
// microsurface roughness and the light output of a printed circuit.
type Finish = [number, number, number, number?]
type Pt = [number, number]
type Label = [number, number, number, number]
const ivory: Finish = [0xebece5, 0.26, 0.26],
  aluminum: Finish = [0xb2b9bc, 0.71, 0.3],
  bright: Finish = [0xe7eeed, 0.84, 0.19],
  slate: Finish = [0x405059, 0.67, 0.23],
  graphite: Finish = [0x212c31, 0.56, 0.27],
  seal: Finish = [0x080e13, 0.26, 0.5],
  glass: Finish = [0x102126, 0.37, 0.11],
  gold: Finish = [0xd4a775, 0.68, 0.26],
  signal: Finish = [0x2dffc2, 0.08, 0.23, 1.34],
  soft: Finish = [0x26d4ad, 0.14, 0.22, 0.52],
  white: Finish = [0xe9ffff, 0.08, 0.23, 1.27],
  amber: Finish = [0xffa45a, 0.05, 0.22, 0.7]
const mark: Pt[] = [
  [12, 1],
  [45, 1],
  [51, 7],
  [48, 16],
  [42, 20],
  [46, 24],
  [43, 34],
  [36, 39],
  [0, 39],
  [8, 14],
  [17, 14],
  [11.8, 31],
  [34, 31],
  [36.5, 25],
  [18, 25],
  [20.5, 17],
  [37, 17],
  [40, 9],
  [9.5, 9],
] // public/mark.svg
const mint = '#89ffe0'
const PI = Math.PI
const labels = ['DATA', 'ACCESS', 'SERVER', 'CLIENT', 'UI']

function instrumentAtlas(low: boolean) {
  const c = document.createElement('canvas'),
    s = low ? 0.5 : 1
  c.width = 2048 * s
  c.height = 1024 * s
  const ctx = c.getContext('2d')!
  ctx.scale(s, s)
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, 2048, 1024)
  const text = (
    label: string,
    size: number,
    x: number,
    y: number,
    color: string,
    weight = 600,
    face = 'monospace',
  ) => {
    ctx.font = weight + ' ' + size + 'px ' + face
    ctx.fillStyle = color
    ctx.fillText(label, x, y)
  }
  const slab = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  for (let i = 0; i < 5; i++) {
    const y = i * 154,
      num = '0' + (5 - i)
    slab(0, y, 880, 146, '#071117')
    text(labels[i], i === 1 || i === 2 ? 87 : 96, 24, y + 105, '#ecffff', 600, 'sans-serif')
    if (i === 4)
      for (let j = 0; j < 3; j++) {
        slab(181 + j * 75, y + 30, 52, 84, j < 2 ? '#3e5b61' : mint)
        slab(190 + j * 75, y + 41, 34, 11, '#08141b')
      }
    for (let n = 0; n < 15; n++)
      slab(490 + n * 11, y + 34, 6, n % 3 ? 28 : 40, n < 15 - i * 2 ? mint : '#3e4a4b')
    text(['STORE', 'POLICY', 'LOGIC', 'VIEW', 'INTERFACE'][i], 32, 490, y + 117, '#859da5')
    text(num, 100, 720, y + 110, mint, 500)
    text(num, 106, 916, y + 111, '#061014', 700)
    slab(1092, y + 5, 3, 121, '#10242e')
    text('B-CRM', 54, 1121, y + 60, '#0e1c23')
    text(['DATABASE', 'IDENTITY', 'OPERATIONS', 'FRONTEND', 'INTERFACE'][i], 34, 1124, y + 111, '#16262e')
    for (let n = 0; n < 39; n++) slab(1470 + n * 7, y + 24, 2 + (n % 4), 72, '#0d191e')
    text('MUSEUM  /  06', 29, 1470, y + 128, '#0d191e')
    slab(1800, y, 240, 146, '#06141b')
    for (let n = 0; n < 15; n++)
      slab(
        16 * n + 1801,
        y + 115 - ((n * 74 + i * 6) % 93),
        8,
        10 + ((n * 74 + i * 6) % 93),
        n % 4 ? mint : '#5d9d94',
      )
  }

  slab(620, 793, 1180, 222, '#041018')
  text('06', 114, 647, 942, mint)
  text('BUSINESS OPERATIONS', 44, 860, 889, '#ffffff')
  text('CONTACT   /   STATUS   /   TASK', 32, 862, 965, '#9aaeb5')
  for (let j = 0; j < 20; j++) slab(1500 + j * 14, 908 + Math.sin(j * 0.6) * 26, 8, 8, mint)
  const tx = new T.CanvasTexture(c)
  tx.colorSpace = T.SRGBColorSpace
  tx.anisotropy = 1
  return tx
}

function alloy(map: T.Texture, top: boolean) {
  const select = { value: 0 },
    time = { value: 0 }
  const material = new T.MeshStandardMaterial({ map, vertexColors: true, side: T.DoubleSide })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uPick = select
    shader.uniforms.uClock = time
    shader.vertexShader =
      'attribute vec3 surface;varying vec3 vSurface,localPos;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n vSurface=surface;localPos=position;',
      )
    shader.fragmentShader =
      'varying vec3 vSurface,localPos;uniform float uPick,uClock;\n' +
      shader.fragmentShader
        .replace(
          '#include <metalnessmap_fragment>',
          '#include <metalnessmap_fragment>\nmetalnessFactor=vSurface.x;',
        )
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\nroughnessFactor=vSurface.y;',
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
    vec3 n=normalize(vViewPosition);
    vec3 r=reflect(-n,normal);
    vec3 glow=vec3(.012,1.,.69);
    float back=smoothstep(.15,.55,normal.y);
    float lip=abs(localPos.y);
    float recess=1.-smoothstep(.056,.16,lip);
    float groove=1.-smoothstep(.002,.006,abs(lip-.107));
    float brush=sin(localPos.y*685.+sin(localPos.x*124.))*sin(localPos.y*549.+localPos.z*.17);
    float lightwell=exp(-19.*abs(r.x+.37*r.y-.35))+.72*exp(-16.*abs(r.x+.72));
    float lightline=exp(-85.*abs(r.y-.52));
    float reflectivity=metalnessFactor*metalnessFactor;
    diffuseColor.rgb*=(1.-.41*recess-.18*groove+brush*.044);
    diffuseColor.rgb*=1.-.18*step(.14,localPos.y)*${top ? '0.' : '1.'};
    roughnessFactor+=brush*.028;
    float glass=1.-smoothstep(.136,.161,vSurface.y);
    float skylight=abs(r.x-.21*r.z+.18*r.y);
    float sweep=.34*(1.-smoothstep(.18,.2,skylight))+.51*(1.-smoothstep(.015,.021,abs(skylight-.228)));
    float radial=max(abs(localPos.x*.515),abs(localPos.z*.644));
    float bevel=smoothstep(.55,1.,radial);
    totalEmissiveRadiance+=(.068+.64*lightwell+lightline)*vColor.rgb*reflectivity;
    totalEmissiveRadiance+=vec3(.69,.87,.96)*sweep*.193*glass*back;
    totalEmissiveRadiance+=vec3(.86,1.,.98)*.33*reflectivity*lightline*smoothstep(.96,.982,radial);
    totalEmissiveRadiance+=glow*bevel*.032*glass;
    diffuseColor.rgb*=1.-.32*glass*(1.-bevel);
    totalEmissiveRadiance+=glow*(.016+uPick*.054)*smoothstep(.112,.158,lip)*(${top ? '1.-back' : '1.'});
    totalEmissiveRadiance+=diffuseColor.rgb*vSurface.z*(1.55+uPick*1.14);
    float pick=exp(-98.*abs(lip-.13));
    totalEmissiveRadiance+=glow*uPick*(.49*pick+.041);
    float scan=fract(.13*localPos.x+.07*localPos.z-.31*uClock);
    totalEmissiveRadiance+=glow*diffuseColor.rgb*vSurface.z*pow(scan,18.)*.56;
   `,
        )
  }
  material.customProgramCacheKey = () => (top ? 'museumLid' : 'museumPart')
  return { material, select, time }
}

// Indexed geometry writer. Every perimeter section has a continuous brushed
// bevel with side, chamfer, and landing normals.
function writer(low: boolean) {
  const position: number[] = [],
    normal: number[] = [],
    color: number[] = [],
    surface: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  const tint = new T.Color()
  function v(
    f: Finish,
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    u = 1930,
    t = 929,
  ) {
    tint.setHex(f[0])
    position.push(x, y, z)
    normal.push(nx, ny, nz)
    color.push(tint.r, tint.g, tint.b)
    surface.push(f[1], f[2], f[3] || 0)
    uv.push(u / 2048, 1 - t / 1024)
  }
  function quad(a: number, b: number, c: number, d: number) {
    indices.push(a, b, c, c, d, a)
  }
  function slab(
    f: Finish,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0.09,
    b = 0.014,
    faceted = false,
  ) {
    const n = faceted || r < 0.057 ? 1 : low ? 2 : r < 0.1 ? 2 : r < 0.14 ? 3 : 5,
      count = (n + 1) * 4
    b = Math.min(b, h * 0.475, r * 0.94)
    r = Math.min(r, d * 0.49, w * 0.49)
    const k = position.length / 3,
      route = b
        ? [
            [-1, 0, 1, -1],
            [-1, 1, 0, 0],
            [1, 1, 0, 0],
            [1, 0, 1, 1],
          ]
        : [
            [-1, 1, 0, 0],
            [1, 1, 0, 0],
          ]
    for (let q = 0; q < route.length; q++) {
      const [side, wall, taper, slope] = route[q]
      for (let j = 0; j < count; j++) {
        const corner = Math.floor(j / (n + 1)),
          a = ((corner + (j % (n + 1)) / n) * PI) / 2,
          c = Math.cos(a),
          s = Math.sin(a)
        const radius = r - taper * b
        v(
          f,
          x + (corner === 0 || corner === 3 ? 1 : -1) * (w / 2 - r) + c * radius,
          y + side * (h * 0.5 - wall * b),
          z + (corner > 1 ? -1 : 1) * (d / 2 - r) + s * radius,
          c * (1 - 0.944 * taper),
          slope,
          s * (1 - 0.944 * taper),
        )
        const prev = k + q * count,
          l = prev + j,
          m = prev + ((j + 1) % count)
        if (q > 0) quad(l - count, l, m, m - count)
        if ((!q || q === route.length - 1) && j > 0 && j < count - 1) indices.push(prev, q ? m : l, q ? l : m)
      }
    }
  }
  function block(f: Finish, x: number, y: number, z: number, w: number, h: number, d: number, angle = 0) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    for (const [a, up, b] of [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
      [-1, 0, 0],
      [0, 0, -1],
      [0, -1, 0],
    ]) {
      const k = position.length / 3
      for (const [du, dv] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const dx = 0.5 * w * (a + (up ? du : du * b)),
          dy = 0.5 * h * (up || dv),
          dz = 0.5 * d * (b - (up ? dv * up : du * a))
        v(f, x + c * dx - s * dz, y + dy, z + s * dx + c * dz, c * a - s * b, up, s * a + c * b)
      }
      quad(k, k + 1, k + 2, k + 3)
    }
  }
  function label(
    f: Finish,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    area: Label,
    face = 'front',
  ) {
    const [u, t, dw, dh] = area,
      k = position.length / 3
    for (const [a, b] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      const dx = (a - 0.5) * w,
        dy = (b - 0.5) * h
      if (face === 'top') v(f, x + dx, y, z - dy, 0, 1, 0, u + a * dw, t + (1 - b) * dh)
      if (face === 'front') v(f, x + dx, y + dy, z, 0, 0, 1, u + a * dw, t + (1 - b) * dh)
      if (face === 'right') v(f, x, y + dy, z - dx, 1, 0, 0, u + a * dw, t + (1 - b) * dh)
    }
    quad(k, k + 1, k + 2, k + 3)
  }
  function logo(x: number, y: number, z: number, s: number, h: number) {
    const path = mark.map(([mx, my]) => new T.Vector2((mx - 25.5) * s, (my - 20) * s))
    const k = position.length / 3
    path.forEach((a) => v(bright, x + a.x, y + h, z + a.y, 0, 1, 0))
    for (const [a, b, c] of T.ShapeUtils.triangulateShape(path, [])) indices.push(k + c, k + b, k + a)
    path.forEach((v1, i) => {
      const v2 = path[(i + 1) % path.length]
      const m = position.length / 3,
        d = v2.clone().sub(v1).normalize()
      for (const [a, u] of [
        [v1 as T.Vector2, 0],
        [v1, h],
        [v2, h],
        [v2, 0],
      ] as [T.Vector2, number][])
        v(soft, x + a.x, y + u, z + a.y, d.y, 0, -d.x)
      quad(m, m + 1, m + 2, m + 3)
    })
  }
  function bake() {
    const g = new T.BufferGeometry()
    for (const [id, p, n] of [
      ['position', position, 3],
      ['normal', normal, 3],
      ['color', color, 3],
      ['surface', surface, 3],
      ['uv', uv, 2],
    ] as const)
      g.setAttribute(id, new T.Float32BufferAttribute(p, n))
    g.setIndex(indices)
    g.computeBoundingSphere()
    return g
  }
  // Solid enamel B-CRM lettering milled into the front face.
  function wordmark(x: number, z: number) {
    function glyph(offset: number, loop: Pt[], holes: Pt[][] = []) {
      const point = ([a, b]: Pt) => new T.Vector2(x + 0.001616 * (offset + a), 0.00147 * (b - 50))
      const outer = loop.map(point),
        counters = holes.map((h) => h.map(point))
      const k = position.length / 3,
        depth = 0.015
      const c: Finish = [0x132029, 0.7, 0.25]
      const list = [outer, ...counters]
      list.forEach((loop) => loop.forEach((a) => v(c, a.x, a.y, z + depth, 0, 0, 1)))
      for (const [a, b, d] of T.ShapeUtils.triangulateShape(outer, counters))
        indices.push(k + a, k + b, k + d)
      for (const loop of list) {
        for (let i = 0; i < loop.length; i++) {
          const a = loop[i],
            b = loop[(i + 1) % loop.length],
            delta = b.clone().sub(a).normalize(),
            index = position.length / 3
          v(slate, a.x, a.y, z, delta.y, -delta.x, 0)
          v(slate, b.x, b.y, z, delta.y, -delta.x, 0)
          v(slate, b.x, b.y, z + depth, delta.y, -delta.x, 0)
          v(slate, a.x, a.y, z + depth, delta.y, -delta.x, 0)
          quad(index, index + 1, index + 2, index + 3)
        }
      }
    }
    glyph(
      0,
      [
        [0, 0],
        [61, 0],
        [78, 17],
        [78, 40],
        [67, 51],
        [76, 60],
        [76, 84],
        [60, 100],
        [0, 100],
      ],
      [
        [
          [21, 18],
          [21, 43],
          [52, 43],
          [58, 37],
          [58, 24],
          [52, 18],
        ],
        [
          [21, 60],
          [21, 82],
          [50, 82],
          [55, 77],
          [55, 65],
          [50, 60],
        ],
      ],
    )
    glyph(94, [
      [0, 40],
      [48, 40],
      [48, 59],
      [0, 59],
    ])
    glyph(157, [
      [0, 19],
      [19, 0],
      [64, 0],
      [84, 20],
      [84, 33],
      [62, 33],
      [62, 26],
      [54, 18],
      [28, 18],
      [20, 26],
      [20, 74],
      [28, 82],
      [54, 82],
      [62, 74],
      [62, 67],
      [84, 67],
      [84, 80],
      [64, 100],
      [19, 100],
      [0, 81],
    ])
    glyph(
      257,
      [
        [0, 0],
        [21, 0],
        [21, 35],
        [42, 35],
        [63, 0],
        [88, 0],
        [64, 37],
        [79, 52],
        [79, 84],
        [63, 100],
        [0, 100],
      ],
      [
        [
          [21, 53],
          [21, 82],
          [52, 82],
          [58, 76],
          [58, 59],
          [52, 53],
        ],
      ],
    )
    glyph(358, [
      [0, 0],
      [20, 0],
      [20, 66],
      [47, 18],
      [55, 18],
      [82, 66],
      [82, 0],
      [102, 0],
      [102, 100],
      [80, 100],
      [51, 50],
      [22, 100],
      [0, 100],
    ])
  }
  return { slab, block, label, logo, wordmark, bake }
}

// Inlaid backplanes. Connector lands coincide on all five assemblies.
const rails: Pt[] = [
  [-1.53, 1.18],
  [1.53, 1.18],
  [-1.53, -1.18],
  [1.53, -1.18],
  [-0.83, -1.11],
  [0.83, -1.11],
]
function assembly(i: number, low: boolean) {
  const { slab, block, label, logo, wordmark, bake } = writer(low)
  const row = 154 * i
  const inner = i === 1 || i === 3,
    cap = i === 4,
    base = i === 0
  const w = inner ? 3.646 : 3.86,
    d = inner ? 2.945 : 3.09
  const edge = d * 0.5,
    side = w * 0.5,
    finish = cap ? ivory : inner ? graphite : base ? slate : aluminum
  const count = low ? 20 : 36
  const card: Finish = [0x89a1a0, 0.25, 0.44],
    nameBar: Finish = [0xffffff, 0.064, 0.26, 0.89]
  // Profile of the alloy case. A dark floating gasket separates each horizon.
  slab(seal, 0, -0.116, 0, w - 0.23, 0.059, d - 0.23, 0.228, 0.015)
  slab(baseFinish(i), 0, -0.109, 0, w - 0.048, 0.067, d - 0.048, 0.23, 0.015)
  slab(inner ? signal : soft, 0, -0.075, 0, w - 0.109, 0.021, d - 0.109, 0.222, 0.006)
  slab(graphite, 0, 0.002, 0, w - 0.055, 0.147, d - 0.058, 0.208, 0.02)
  slab(finish, 0, 0.093, 0, w, 0.079, d, 0.221, 0.018)
  slab(bright, 0, 0.129, 0, w - 0.031, 0.017, d - 0.033, 0.22, 0.006)
  slab(glass, 0, 0.138, 0, w - 0.127, 0.025, d - 0.124, 0.192, 0.009)
  // A lower field with milled recesses and a rim of visible conductive traces.
  slab(graphite, 0, -0.137, 0, w - 0.52, 0.044, d - 0.52, 0.18, 0.012)
  slab(slate, 0, -0.158, 0, w - 0.75, 0.022, d - 0.75, 0.127, 0.005)
  for (let n = 0; n < 6; n++) block(graphite, 0, -0.169, (n - 2.5) * 0.24, 2.14, 0.005, 0.028)
  for (let n = 0; n < 6; n++) block(soft, -1.07, -0.17, (n - 2.5) * 0.24, 0.088, 0.005, 0.027)
  // Industrial face strip, with a mostly continuous aluminium upper lid.
  slab(cap ? ivory : inner ? slate : finish, 0, -0.003, edge - 0.154, 3.14, 0.244, 0.315, 0.089, 0.02)
  if (!cap) {
    slab(seal, 0.365, 0.002, edge - 0.041, 2.217, 0.189, 0.128, 0.043, 0.012)
    label(nameBar, -0.122, 0.001, edge + 0.024, 1.07, 0.169, [4, row + 2, 872, 140])
    if (i === 0) {
      // removable solid-state bays
      for (let n = 0; n < 3; n++) {
        const x = 0.621 + n * 0.296
        block(slate, x, 0.002, edge + 0.027, 0.262, 0.111, 0.025)
        block(graphite, x, 0.002, edge + 0.044, 0.217, 0.022, 0.015)
        block(n === 0 ? amber : signal, x + 0.054, 0.003, edge + 0.056, 0.069, 0.021, 0.014)
      }
    } else if (i === 1) {
      // Seven keys and a backlit bar.
      for (let n = 0; n < 7; n++) {
        const x = 0.54 + n * 0.116
        block(n === 0 ? bright : slate, x, 0.001, edge + 0.025, 0.067, 0.102, 0.008)
        block(n === 0 ? glass : soft, x, 0.001, edge + 0.031, 0.028, 0.052, 0.009)
      }
      block(gold, 1.305, 0.003, edge + 0.041, 0.06, 0.105, 0.041)
    } else if (i === 2) {
      for (let j = 0; j < 24; j++) {
        const high = 0.028 + 0.099 * Math.pow(Math.sin(0.37 * j), 2)
        block(j % 7 === 0 ? amber : signal, 0.517 + j * 0.031, 0.001, edge + 0.025, 0.018, high, 0.008)
      }
      block(white, 1.33, 0.002, edge + 0.03, 0.032, 0.082, 0.021)
    } else {
      for (let j = 0; j < 20; j++) {
        const isActive = (j + 5 * i) % 19 < 8 + i * 2
        block(
          isActive ? (j % 5 === 0 ? white : signal) : slate,
          0.508 + j * 0.023,
          0.001,
          edge + 0.025,
          0.014,
          j % 5 === 0 ? 0.104 : 0.071,
          0.008,
        )
      }
      for (let j = 0; j < 3; j++)
        block(j === i % 3 ? amber : slate, 1.069 + j * 0.119, 0, edge + 0.025, 0.081, 0.017, 0.007)
    }
    label(ivory, -1.058, 0, edge + 0.005, 0.578, 0.106, [900, row + 6, 838, 136])
    for (let n = 0; n < 2; n++) block(bright, -1.381 + n * 0.658, 0.002, edge + 0.003, 0.006, 0.136, 0.003)
  } else {
    wordmark(-1.303, edge + 0.005)
    slab(seal, 0.57, 0.001, edge - 0.023, 1.829, 0.197, 0.104, 0.033, 0.007)
    label(nameBar, 0.195, 0.002, edge + 0.03, 1.017, 0.166, [4, row + 2, 873, 140])
    for (let j = 0; j < 3; j++)
      block(j === 0 ? glass : graphite, -0.466 + j * 0.042, 0.001, edge + 0.011, 0.019, 0.142, 0.017)
    for (let j = 0; j < 12; j++)
      block(j % 4 === 0 ? white : signal, 0.875 + 0.046 * j, 0.004, edge + 0.031, 0.027, 0.093, 0.003)
  }
  // Satin side rails, contact ports, indexed ribs, strain relief.
  for (let sign of [-1, 1]) {
    const sx = side * sign
    const gap = inner ? 0.905 : 1.04
    for (let n = 0; n < 2; n++) {
      const signZ = n ? 1 : -1
      slab(finish, sx - sign * 0.105, 0, signZ * gap, 0.227, 0.259, 0.488, 0.08, 0.019)
      for (let j = 0; j < 3; j++)
        block(
          n === 1 && j === 0 ? signal : seal,
          sx + sign * 0.007,
          0.006,
          signZ * (gap + 0.1 - j * 0.1),
          0.012,
          0.076,
          0.044,
        )
      slab(
        cap ? ivory : aluminum,
        1.548 * sign,
        0.005,
        (edge - 0.097) * signZ,
        0.333,
        0.244,
        0.209,
        0.081,
        0.019,
      )
      block(soft, 1.548 * sign, 0.005, (edge + 0.009) * signZ, 0.135, 0.036, 0.009)
    }
    block(seal, sx - 0.043 * sign, 0, 0, 0.075, 0.149, 1.57)
    if (i === 1) {
      for (let n = 0; n < 7; n++) {
        block(aluminum, sx, 0, 0.61 - n * 0.202, 0.047, 0.151, 0.117)
        block(n < 3 ? soft : signal, sx + 0.032 * sign, 0, 0.61 - n * 0.202, 0.016, 0.088, 0.085)
      }
    } else if (i === 3 || cap) {
      for (let j = 0; j < 11; j++)
        block(ribFinish(j), sx - 0.005 * sign, 0.002, 0.516 - 0.041 * j, 0.034, 0.142, 0.019)
      if (sign === 1) {
        label(nameBar, sx + 0.013, 0, -0.116, 0.249, 0.145, [1803, row + 8, 236, 133], 'right')
        label(
          nameBar,
          sx + 0.013,
          0,
          -0.453,
          0.249,
          0.145,
          [1803, ((i + 1) % 5) * 154 + 8, 236, 133],
          'right',
        )
      }
      block(soft, sx + 0.004 * sign, 0, -0.676, 0.013, 0.105, 0.017)
    } else {
      for (let j = 0; j < count; j++) {
        const z = (j / (count - 1) - 0.5) * 1.48
        const l = base ? bright : j % 6 ? aluminum : gold
        block(l, sx - 0.021 * sign, 0, z, 0.075, 0.164, 0.65 / count)
      }
    }
    if (!cap)
      for (let n = 0; n < 5; n++) block(signal, sx - 0.017 * sign, -0.075, (n - 2) * 0.49, 0.018, 0.019, 0.34)
    for (let j = 0; j < 15; j++) {
      block(j % 4 === 0 ? gold : aluminum, sign * (0.39 + j * 0.063), 0, -edge + 0.01, 0.034, 0.123, 0.039)
    }
    slab(finish, sign * 1.443, -0.003, -edge + 0.097, 0.461, 0.224, 0.193, 0.038, 0.015)
  }
  // Shadow line and alignment land.
  for (let sign of [-1, 1]) {
    if (!cap) {
      const ticks = low ? 8 : 16
      for (let j = 0; j < ticks; j++) {
        const anchor = (j / (ticks - 1)) * 0.84 + 0.16
        block(
          j % 4 === 0 ? signal : slate,
          sign * anchor,
          0.157,
          edge - 0.232,
          0.019,
          0.007,
          j % 4 === 0 ? 0.096 : 0.047,
        )
        block(
          j % 5 === 0 ? gold : slate,
          sign * (side - 0.245),
          0.157,
          -0.806 + (j * 1.613) / (ticks - 1),
          0.093,
          0.007,
          0.024,
        )
      }
    }
    block(soft, 0, 0.155, sign * (edge - 0.157), 2.52, 0.012, 0.017)
    block(soft, sign * (side - 0.151), 0.155, 0, 0.017, 0.012, 1.72)
  }
  const socket = (x: number, z: number, y: number, direction: number) => {
    const m = direction
    slab(bright, x, y, z, 0.236, 0.017, 0.236, 0.116, 0.005)
    slab(seal, x, y + 0.009 * m, z, 0.19, 0.016, 0.19, 0.094, 0.004)
    slab(cap && m > 0 ? slate : gold, x, y + 0.015 * m, z, 0.133, 0.012, 0.133, 0.065, 0.003)
    slab(cap && m > 0 ? aluminum : signal, x, y + 0.021 * m, z, 0.089, 0.008, 0.089, 0.044, 0.002)
    if (cap && m > 0) block(graphite, x, y + 0.026, z, 0.052, 0.006, 0.012, 0.412)
  }
  for (const [x, z] of rails) {
    socket(x, z, 0.154, 1)
    if (!base) socket(x, z, -0.157, -1)
  }
  // The top face has an embossed Bernecki symbol, two sunken displays
  // and a dimensional kanban board in the same language as the CRM.
  if (cap) {
    slab(aluminum, -0.467, 0.153, 0, 1.847, 0.029, 2.316, 0.088, 0.012)
    slab(seal, -0.47, 0.169, -0.013, 1.751, 0.029, 2.183, 0.074, 0.009)
    slab(glass, -0.47, 0.187, -0.116, 1.578, 0.017, 1.62, 0.061, 0.007)
    logo(-0.488, 0.195, -0.141, 0.0248, 0.069)
    label(nameBar, -0.479, 0.19, 0.906, 1.542, 0.255, [624, 795, 1172, 216], 'top')
    slab(ivory, 0.99, 0.157, 0, 1.0, 0.031, 1.954, 0.075, 0.012)
    slab(graphite, 0.99, 0.177, 0, 0.926, 0.019, 1.852, 0.044, 0.007)
    for (let j = 0; j < 3; j++) {
      const x = 0.704 + j * 0.286
      block([soft, amber, white][j], x, 0.194, -0.825, 0.238, 0.017, 0.076)
      for (let n = 0; n < 4 - (j === 0 ? 0 : 1); n++) {
        const z = -0.573 + 0.382 * n
        slab(j === 0 ? card : slate, x, 0.198, z, 0.23, 0.018, 0.307, 0.025, 0.005)
        block(j === 1 ? amber : soft, x, 0.212, z + 0.079, 0.162, 0.007, 0.029)
        block(j === 2 ? white : aluminum, x, 0.212, z - 0.075, 0.152, 0.007, 0.021)
        block(aluminum, x - 0.026, 0.212, z - 0.011, 0.104, 0.007, 0.017)
      }
    }
    slab(ivory, 0, 0.15, 1.23, 2.62, 0.03, 0.204, 0.014, 0.006)
    for (let j = 0; j < 86; j++)
      block(j % 4 ? slate : graphite, -1.2 + 0.028 * j, 0.166, 1.23, 0.009, 0.005, j % 5 ? 0.046 : 0.126)
    for (let n = 0; n < 19; n++)
      block(n % 3 ? slate : soft, -1.556, 0.16, 0.753 - 0.081 * n, 0.138, 0.011, 0.036)
  } else {
    // I/O lanes are etched on the exposed circuit boards.
    const trackCount = low ? 4 : 8
    for (let a of [-1, 1])
      for (let sign of [-1, 1]) {
        for (let j = 0; j < trackCount; j++) {
          const f = j % 3 === 0 ? soft : slate
          const pos = (j - (trackCount - 1) / 2) * 0.045,
            dx = 0.415 + pos
          block(f, a * 0.898, 0.153, sign * (0.518 + pos), 0.85, 0.004, 0.012)
          block(f, a * 1.319, 0.153, sign * (0.518 + pos + 0.19), 0.012, 0.004, 0.38)
          block(f, a * dx, 0.153, sign * 0.887, 0.011, 0.004, 0.396)
          block(f, a * (dx + 0.239), 0.153, sign * 1.083, 0.478, 0.004, 0.011)
          block(gold, a * (dx + 0.458), 0.154, sign * 1.083, 0.033, 0.006, 0.039)
        }
      }
    if (i === 2) {
      slab(slate, 0, 0.158, 0, 1.31, 0.026, 1.31, 0.082, 0.009)
      slab(aluminum, 0, 0.173, 0, 1.15, 0.019, 1.15, 0.079, 0.008)
      slab(glass, 0, 0.184, 0, 0.992, 0.011, 0.992, 0.064, 0.005)
      logo(0, 0.19, 0, 0.013, 0.006)
      for (let n = 0; n < 24; n++)
        for (const a of [-1, 1]) {
          const x = (n - 11.5) * 0.045
          block(gold, a * 0.65, 0.168, x, 0.131, 0.017, 0.019)
          block(gold, x, 0.168, a * 0.65, 0.019, 0.017, 0.131)
        }
    } else {
      for (let n = 0; n < 3; n++)
        for (let j = 0; j < 3; j++) {
          const x = (n - 1) * 0.774,
            z = (j - 1) * 0.47
          slab(outer(i), x, 0.161, z, 0.659, 0.034, 0.398, 0.035, 0.01)
          block(glass, x, 0.177, z, 0.531, 0.011, 0.29)
          for (let l = 0; l < 6; l++)
            block(l === j ? signal : slate, x + (l - 2.5) * 0.072, 0.185, z, 0.041, 0.013, 0.144)
        }
    }
  }
  return bake()
}
function outer(i: number) {
  return i === 0 ? bright : i === 1 ? gold : slate
}
function baseFinish(i: number) {
  return i === 0 ? aluminum : i === 2 ? slate : graphite
}
function ribFinish(j: number) {
  return j % 4 === 0 ? bright : aluminum
}

// A single cylindrical optical ribbon per group of contact pins. The
// transfer pulse follows the height of the gap, even while the model moves.
function fibers() {
  const p: number[] = [],
    local: number[] = [],
    index: number[] = []
  for (const [x, z] of rails) {
    for (let n = 0; n < 16; n++) {
      const k = p.length / 3,
        a = (PI * n) / 8,
        b = (PI * (n + 1)) / 8
      for (const [q, y] of [
        [a, 0],
        [a, 1],
        [b, 1],
        [b, 0],
      ]) {
        const c = Math.cos(q),
          s = Math.sin(q)
        p.push(x + 0.113 * c, y, z + 0.113 * s)
        local.push(c, y, s)
      }
      index.push(k, k + 1, k + 2, k, k + 2, k + 3)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('radial', new T.Float32BufferAttribute(local, 3))
  g.setIndex(index)
  g.computeBoundingSphere()
  return g
}

export function makeObject(low: boolean) {
  const atlas = instrumentAtlas(low)
  const group = new T.Group()
  const finishes = labels.map((_, i) => alloy(atlas, i === 4))
  const bodies = labels.map((_, i) => assembly(i, low))
  const layers = labels.map((name, i) => {
    const layer = new T.Group()
    layer.name = name
    const mesh = new T.Mesh(bodies[i], finishes[i].material)
    layer.add(mesh)
    group.add(layer)
    return layer
  })
  const weave = fibers()
  const links = layers.slice(0, 4).map((_, i) => {
    const m = new T.ShaderMaterial({
      uniforms: { phase: { value: 0 }, energy: { value: 1 } },
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader: `
      attribute vec3 radial;
      varying float h,stroke;
      void main(){
       vec4 eye=modelViewMatrix*vec4(position,1.);
       vec3 n=normalize(normalMatrix*vec3(radial.x,0.,radial.z));
       vec3 axis=normalize(modelViewMatrix[1].xyz);
       vec3 d=normalize(eye.xyz-dot(eye.xyz,axis)*axis);
       stroke=dot(n,d);
       h=radial.y;
       gl_Position=projectionMatrix*eye;
      }
     `,
      fragmentShader: `
      uniform float phase,energy;
      varying float h,stroke;
      void main(){
        float ray=smoothstep(.935,.981,abs(stroke));
        float pulse=1.-smoothstep(.0,.32,abs(h-phase));
        float e=1.-smoothstep(.0,.16,min(h,1.-h));
        vec3 hue=mix(vec3(.12,.98,.79),vec3(.82,1.,1.),ray*pulse);
        float mask=ray*(.58+.63*pulse)+abs(stroke)*(.11+.38*e+.34*pulse);
        gl_FragColor=vec4(hue,min(1.,mask*energy));
      }
     `,
    })
    const strand = new T.Mesh(weave, m)
    strand.name = 'bridge' + i
    group.add(strand)
    return strand
  })
  return {
    group,
    layers,
    update(timeSeconds: number, spread: number, active: number) {
      finishes.forEach((f, i) => {
        f.time.value = timeSeconds
        f.select.value = active === i ? 1 : 0
      })
      links.forEach((m, i) => {
        const from = layers[i],
          to = layers[i + 1]
        const y = from.position.y + 0.16
        const h = to.position.y - y - 0.16
        m.visible = h > 0.042 && from.visible && to.visible
        if (!m.visible) return
        m.position.y = y
        m.scale.y = h
        m.material.uniforms.phase.value = ((timeSeconds * 1.54 - i + 9) % 4.5) - 0.25
        m.material.uniforms.energy.value = active === i || active === i + 1 ? 1.32 : 0.78 + 0.2 * spread
      })
    },
    dispose() {
      for (const mat of finishes) mat.material.dispose()
      for (const g of bodies) g.dispose()
      for (const m of links) m.material.dispose()
      atlas.dispose()
      weave.dispose()
    },
  }
}
