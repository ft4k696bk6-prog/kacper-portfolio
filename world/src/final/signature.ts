import * as T from 'three'

// Coordinates from the BERNECKI.DEV paths in Intro.tsx. Keep the two counters of
// B, the counters of R and D, and the same kerning as the entry to the world.
const E = 'M0 1H71V19H21V35H67V51H21V67H71V85H0Z'
const letters: [number, string][] = [
  [
    0,
    'M0 1H55Q80 1 80 22V26Q80 38 68 42Q82 45 82 59V63Q82 85 57 85H0ZM21 18V35H52Q59 35 59 28V25Q59 18 52 18ZM21 51V68H54Q61 68 61 61V58Q61 51 54 51Z',
  ],
  [92, E],
  [174, 'M0 1H54Q82 1 82 26V33Q82 51 65 56L85 85H60L42 58H21V85H0ZM21 19V41H52Q61 41 61 32V28Q61 19 52 19Z'],
  [268, 'M0 1H26L66 55V1H87V85H62L21 30V85H0Z'],
  [368, E],
  [
    448,
    'M86 34H64Q64 19 50 19H37Q22 19 22 35V51Q22 67 37 67H50Q64 67 64 52H86Q86 86 53 86H34Q0 86 0 53V33Q0 0 34 0H53Q86 0 86 34Z',
  ],
  [545, 'M0 1H21V33H31L60 1H87L49 41L89 85H60L31 52H21V85H0Z'],
  [641, 'M0 1H22V85H0Z'],
  [675, 'M0 65H20V85H0Z'],
  [707, 'M0 1H50Q86 1 86 35V51Q86 85 50 85H0ZM22 20V66H47Q64 66 64 50V36Q64 20 47 20Z'],
  [803, E],
  [879, 'M0 1H24L47 63L71 1H94L60 85H34Z'],
]

function glyph(dx: number, path: string) {
  const shape = new T.Shape()
  let contour: T.Path = shape
  for (const cmd of path.match(/[MLHVQZ][^MLHVQZ]*/g)!) {
    const [x, y, a, b] = cmd.slice(1).split(' ').map(Number)
    const sy = (n: number) => 43 - n
    switch (cmd[0]) {
      case 'M':
        contour.moveTo(dx + x, sy(y))
        break
      case 'L':
        contour.lineTo(dx + x, sy(y))
        break
      case 'H':
        contour.lineTo(dx + x, contour.currentPoint.y)
        break
      case 'V':
        contour.lineTo(contour.currentPoint.x, sy(x))
        break
      case 'Q':
        contour.quadraticCurveTo(dx + x, sy(y), dx + a, sy(b))
        break
      case 'Z':
        contour.closePath()
        contour = new T.Path()
        break
    }
    if (cmd[0] === 'M' && contour !== shape) shape.holes.push(contour)
  }
  return shape
}

type Point = number[]
// Clip complete triangles to the machining grid. The separation animation
// therefore carries the actual bevels, curved strokes and cutouts with it.
function clip(p: Point[], axis: number, edge: number, dir: number) {
  if (!p.length) return p
  let a = p[p.length - 1],
    prev = (a[axis] - edge) * dir
  const out: Point[] = []
  for (const b of p) {
    const value = (b[axis] - edge) * dir
    if (prev < 0 !== value < 0) {
      const u = prev / (prev - value)
      out.push(a.map((x, j) => x + (b[j] - x) * u))
    }
    if (value >= 0) out.push(b)
    a = b
    prev = value
  }
  return out
}

type Tile = { cx: number; cy: number; sector: number; index: number }
const unit = 12 / 976
function fabricate(low: boolean) {
  const pos: number[] = [],
    norm: number[] = [],
    pivot: number[] = [],
    source: number[] = [],
    idx: number[] = []
  const pitch = low ? 20 : 14
  const tiles = new Map<string, Tile>()
  const counts = new Array<number>(6).fill(0)
  const refs: Tile[] = []
  for (const [dx, path] of letters) {
    const geom = new T.ExtrudeGeometry(glyph(dx, path), {
      depth: 17,
      bevelSegments: low ? 1 : 2,
      bevelSize: 1.24,
      bevelThickness: 1.58,
      curveSegments: low ? 4 : 8,
    })
    const p = geom.getAttribute('position'),
      n = geom.getAttribute('normal')
    const point = (i: number) => [p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)]
    for (let i = 0; i < p.count; i += 3) {
      const a = point(i),
        b = point(i + 1),
        c = point(i + 2)
      const minX = Math.floor((Math.min(a[0], b[0], c[0]) + 4) / pitch),
        maxX = Math.floor((Math.max(a[0], b[0], c[0]) + 4) / pitch)
      const minY = Math.floor((Math.min(a[1], b[1], c[1]) + 6) / pitch),
        maxY = Math.floor((Math.max(a[1], b[1], c[1]) + 6) / pitch)
      for (let j = minX; j <= maxX; j++) {
        const x = j * pitch - 4
        const stripe = clip(clip([a, b, c], 0, x, 1), 0, x + pitch, -1)
        if (stripe.length < 3) continue
        for (let k = minY; k <= maxY; k++) {
          const y = k * pitch - 6
          const poly = clip(clip(stripe, 1, y, 1), 1, y + pitch, -1)
          if (poly.length < 3) continue
          const key = dx + ':' + j + ':' + k
          let tile = tiles.get(key)
          if (!tile) {
            const sector = Math.floor((x + pitch / 2) / 164) % 6
            tile = {
              cx: (x + pitch / 2 - 486.5) * unit,
              cy: (y + pitch / 2) * unit,
              sector,
              index: counts[sector]++,
            }
            tiles.set(key, tile)
          }
          const first = pos.length / 3
          for (const [px, py, pz, nx, ny, nz] of poly) {
            pos.push((px - 486.5) * unit, py * unit, (pz - 8.5) * unit)
            norm.push(nx, ny, nz)
            pivot.push(tile.cx, tile.cy, dx === 675 ? 1 : 0)
            refs.push(tile)
          }
          for (let f = 2; f < poly.length; f++) idx.push(first, first + f - 1, first + f)
        }
      }
    }
    geom.dispose()
  }
  for (const { sector, index } of refs) {
    const cols = Math.ceil(counts[sector] / (low ? 3 : 4))
    const col = ((index % cols) + 0.5) / cols - 0.5,
      row = Math.floor(index / cols) - (low ? 1 : 1.5)
    source.push(
      (sector * Math.PI) / 3 + col * 0.91,
      3.43 + row * pitch * unit * 1.14,
      sector,
      ((index * 73 + sector * 47) % 101) / 101,
    )
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(norm, 3))
  geo.setAttribute('pivot', new T.Float32BufferAttribute(pivot, 3))
  geo.setAttribute('launch', new T.Float32BufferAttribute(source, 4))
  geo.setIndex(idx)
  return geo
}

const vertexShader = `
  attribute vec3 pivot;
  attribute vec4 launch;
  uniform float assembly;
  varying vec3 vNormal, vView, vRest;
  varying vec4 vState;
  mat2 rotate(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
  void main(){
    float x=assembly;
    float wave=(pivot.x+6.)/12.;
    float offset=.21+.215*wave+.154*launch.w;
    float f=smoothstep(offset,offset+.406,x);
    float flight=1.-f;
    float start=smoothstep(.075+.024*launch.w,.21,x);
    float theta=launch.x+1.6*x-.4+flight*f*(launch.w-.5)*.8;
    float radius=launch.y*(1.15-.15*start);
    vec3 sector=vec3(cos(theta)*radius,sin(theta)*radius*.87,1.3*sin(theta*2.)+(launch.w-.5)*.8);
    vec3 end=vec3(pivot.xy,0.);
    vec3 origin=mix(sector,end,f);
    origin.z+=4.*f*flight*(launch.w*3.-1.);
    vec3 delta=(position-end)*(1.-.08*flight);
    vec3 n=normal;
    mat2 a=rotate(flight*(launch.w-.5)*3.2);
    mat2 b=rotate(flight*(theta+1.57));
    delta.xz=a*delta.xz;
    n.xz=a*n.xz;
    delta.xy=b*delta.xy;
    n.xy=b*n.xy;
    vec4 eye=modelViewMatrix*vec4(origin+delta,1.);
    vView=-eye.xyz;
    vNormal=normalMatrix*n;
    vRest=position;
    vState=vec4(start,pivot.z,flight,launch.z);
    gl_Position=projectionMatrix*eye;
  }
`
const fragmentShader = `
  varying vec3 vNormal,vView,vRest;
  varying vec4 vState;
  uniform float clock, assembly;
  void main(){
    vec3 n=normalize(vNormal);
    vec3 v=normalize(vView);
    vec3 r=reflect(-v,n);
    float facing=smoothstep(.76,.929,n.z);
    float y=clamp(vRest.y+.53,0.,1.);
    float x=vRest.x;
    float shade=.74+.25*y+.075*sin(x*.93+clock*.61+y*.6);
    float glint=exp(-pow(abs(x-y*.62-((assembly*2.56-1.6)*8.)),2.));
    vec3 silver=mix(vec3(.64,.77,.94),vec3(1.,.992,.96),smoothstep(.05,.87,y));
    silver*=shade*(1.+.11*cos(y*6.28));
    silver+=glint*.65;
    vec3 metal=vec3(.034,.059,.095);
    float strip=pow(max(0.,dot(r,normalize(vec3(-.26,.94,.18)))),6.);
    strip+=pow(max(0.,dot(r,normalize(vec3(.56,-.56,.18)))),6.);
    metal+=vec3(.93,.975,1.)*strip*1.38;
    metal+=vec3(.34,.7,.98)*smoothstep(.96,1.,abs(r.x));
    float seam=1.-smoothstep(.006,.016,abs(vRest.z+.02));
    metal+=vec3(.04,.65,.95)*seam*step(n.z,.5);
    vec3 paint=mix(metal,silver,facing);
    vec3 ice=vec3(.024,.77,1.);
    paint=mix(paint,ice*vec3(.7,1.,1.)*(.8+.2*n.z),vState.y);
    vec3 accent=.57+.38*cos(vec3(0.,2.15,4.21)+vState.w*1.08+2.);
    paint+=accent*vState.z*.42+ice*.18*vState.z;
    gl_FragColor=vec4(paint,vState.x);
    #include <colorspace_fragment>
  }
`
export function signature(low: boolean) {
  const group = new T.Group()
  group.name = 'BERNECKI.DEV'
  group.visible = false
  const geometry = fabricate(low)
  const uniforms = { assembly: { value: 0 }, clock: { value: 0 } }
  // Animation runs entirely on a single mesh. Independent materials for each
  // tile would turn the final wordmark into hundreds of draw calls.
  const metal = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    toneMapped: false,
  })
  const logo = new T.Mesh(geometry, metal)
  logo.frustumCulled = false
  group.add(logo)
  const glow = new T.Mesh(
    new T.PlaneGeometry(1.63, 1.63),
    new T.ShaderMaterial({
      uniforms: { intensity: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      toneMapped: false,
      vertexShader: `
      varying vec2 vUV;
      void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
      fragmentShader: `
      varying vec2 vUV;
      uniform float intensity;
      void main(){
        float d=distance(vUV,vec2(.5));
        float scatter=.27*exp(-d*10.)+.17*exp(-abs(vUV.y-.5)*68.)*exp(-d*7.);
        gl_FragColor=vec4(.02,.77,1.,intensity*scatter*(1.-smoothstep(.32,.5,d)));
        #include <colorspace_fragment>
      }
    `,
    }),
  )
  glow.position.set((685 - 486.5) * unit, -32 * unit, 0.15)
  group.add(glow)
  return {
    group,
    update(t: number, progress: number) {
      group.visible = progress > 0.075
      uniforms.assembly.value = T.MathUtils.clamp(progress, 0, 1)
      uniforms.clock.value = t
      glow.material.uniforms.intensity.value =
        T.MathUtils.smoothstep(progress, 0.85, 0.98) * (0.95 + 0.05 * Math.sin(t * 2.5))
    },
    dispose() {
      group.removeFromParent()
      geometry.dispose()
      glow.geometry.dispose()
      glow.material.dispose()
      metal.dispose()
    },
  }
}
