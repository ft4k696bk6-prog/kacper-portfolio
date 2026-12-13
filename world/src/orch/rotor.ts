import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const { cos, sin, PI } = Math,
  tau = 2 * PI
type Coat = [number, number, number, number?] // albedo, metalness, roughness, emitter strength
const ivory: Coat = [0xe9e9e3, 0.32, 0.28],
  pearl: Coat = [0xc9cdcd, 0.42, 0.34],
  nickel: Coat = [0xb9b7bd, 0.86, 0.24],
  steel: Coat = [0x48525c, 0.79, 0.27],
  carbon: Coat = [0x20272d, 0.69, 0.36],
  shadow: Coat = [0x0b1115, 0.46, 0.39],
  copper: Coat = [0xb5754a, 0.76, 0.26],
  amber: Coat = [0xff5700, 0.2, 0.3, 3.3],
  hot: Coat = [0xff850d, 0.14, 0.27, 3.6],
  icy: Coat = [0xd4eaff, 0.32, 0.22, 2.4]
type Corner = [number, number, Coat]

// Cylindrical decal atlas. All metal inside the rotor shares a single draw material.
function dial(low: boolean) {
  const paper = document.createElement('canvas'),
    s = low ? 1 : 2
  paper.width = 1024 * s
  paper.height = 512 * s
  const ctx = paper.getContext('2d')!
  ctx.scale(s, s)
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, 1024, 512)
  ctx.fillStyle = '#17222a'
  ctx.font = 'bold 34px monospace'
  ctx.fillText('B-AI', 54, 78)
  ctx.fillRect(168, 47, 3, 33)
  ctx.font = '20px monospace'
  ctx.fillText('ORCHESTRATOR', 204, 72)
  for (let i = 0; i < 48; i++) {
    ctx.fillRect(745 + i * 4, 42, (i % 3) + 1, 36)
  }
  for (let i = 0; i < 5; i++) {
    ctx.save()
    ctx.translate(508 + 19 * i, 50)
    ctx.transform(1, 0, -0.52, 1, 0, 0)
    ctx.fillRect(0, 0, 11, 26)
    ctx.restore()
  }
  ctx.fillStyle = '#252c33'
  for (let i = 0; i < 89; i++) {
    let h = i % 11 === 0 ? 36 : i % 2 === 0 ? 21 : 10
    ctx.fillRect(28 + i * 11, 245 - h, i % 11 === 0 ? 4 : 1.75, h)
  }
  ctx.font = '19px monospace'
  for (let i = 0; i < 9; i++) ctx.fillText(String(i * 10).padStart(2, '0'), 20 + i * 121, 194)
  ctx.fillStyle = '#30373b'
  ctx.fillRect(20, 315, 983, 3)
  ctx.fillRect(20, 389, 983, 3)
  for (let i = 0; i < 64; i++) {
    ctx.fillRect(20 + i * 15.51, 329, 10, 49)
  }
  const texture = new T.CanvasTexture(paper)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 1
  return texture
}

export function makeRotor(low: boolean) {
  const root = new T.Group()
  root.name = 'Orchestrator'
  const atlas = dial(low)
  const energize = { value: 0 },
    emergency = { value: 0 },
    confirm = { value: 0 }
  const body = new T.MeshStandardMaterial({ map: atlas, vertexColors: true, side: T.DoubleSide })
  body.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { energize, emergency, confirm })
    shader.vertexShader =
      'attribute vec3 surface; varying vec3 vSurface,spin;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n vSurface=surface;spin=vec3(length(position.xy),position.z,-dot(normalize(position),normal));',
      )
    shader.fragmentShader =
      'varying vec3 vSurface,spin; uniform float emergency,energize,confirm;\n' +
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
    float r=spin.x,z=abs(spin.y);
    // Milled ceramic channels, brushed aluminium and occlusion at the seams.
    float inside=clamp(spin.z,0.,1.);
    float bevel=clamp(1.-abs(spin.z),0.,1.);

    float matSeal=1.-smoothstep(.056,.067,z);
    float alphaSeal=step(2.398,r)*matSeal;
    vec3 pickup=normalize(vViewPosition);
    vec3 boxRay=reflect(-pickup,normal);
    float falloff=1.-smoothstep(.83,2.38,r);
    vec3 signal=mix(mix(vec3(1.,.232,.026),vec3(1.,.012,.003),emergency),vec3(.09,.95,.51),confirm);
    vec3 channel=mix(vColor.rgb,vec3(1.,.026,.006),emergency*.84);
    channel=mix(channel,vec3(.18,1.,.71),confirm);
    totalEmissiveRadiance+=channel*vSurface.z*(1.+energize*.55);
    float bounce=(.032+.21*falloff)*inside*inside*(.55+energize*.7);
    totalEmissiveRadiance+=signal*bounce;
    float brush=sin(480.*(r+spin.y))*sin(309.*(r+spin.y))*.016;
    float occ=.62+.38*smoothstep(.02,.23,z+.09*bevel);
    float shell=(1.-smoothstep(.008,.015,abs(z-.112)))*step(2.399,r);
    float rail=1.-smoothstep(.003,.011,abs(r-2.147));
    diffuseColor.rgb*=max(.05,occ*(1.-alphaSeal*.8-shell*.86-rail*.58)+brush);
    roughnessFactor+=brush*1.6;
    float studio=exp(-abs(boxRay.y-.33+.26*boxRay.x)*29.)
      + exp(-abs(boxRay.x-.65)*16.)*.48;
    totalEmissiveRadiance+=vColor.rgb*metalnessFactor*studio*vec3(.42,.52,.62);`,
        )
  }
  const group = (parent: T.Group = root) => {
    const g = new T.Group()
    parent.add(g)
    return g
  }
  // Batches are separated by moving part, rather than by finish.
  const geometries: T.BufferGeometry[] = []
  const p: number[] = [],
    n: number[] = [],
    uv: number[] = [],
    col: number[] = [],
    surf: number[] = [],
    faces: number[] = []
  const vColor = new T.Color()
  function vertex(
    r: number,
    a: number,
    z: number,
    rad: number,
    az: number,
    up: number,
    finish: Coat,
    u = 0.5,
    v = 0.05,
  ) {
    const c = cos(a),
      s = sin(a)
    p.push(r * c, r * s, z)
    n.push(rad * c - az * s, rad * s + az * c, up)
    vColor.setHex(finish[0])
    col.push(vColor.r, vColor.g, vColor.b)
    surf.push(finish[1], finish[2], finish[3] ?? 0)
    uv.push(u, v)
  }
  function batch() {
    const geom = new T.BufferGeometry()
    for (const [id, arr, count] of [
      ['position', p, 3],
      ['normal', n, 3],
      ['uv', uv, 2],
      ['color', col, 3],
      ['surface', surf, 3],
    ] as const) {
      geom.setAttribute(id, new T.Float32BufferAttribute(arr, count))
      arr.length = 0
    }
    geom.setIndex(faces)
    faces.length = 0
    geometries.push(geom)
    return geom
  }
  function flush(parent: T.Group) {
    parent.add(new T.Mesh(batch(), body))
  }
  // Revolve a hard-surface profile through a precise angular interval. Shared edge
  // normals are continuous around the drum but break along each machined bevel.
  function lathe(profile: Corner[], a = 0, w = tau, printed = -1, strip = 0) {
    const d = Math.max(1, Math.ceil(w * (low ? 8 : 16)))
    for (let i = 0; i < profile.length; i++) {
      const [r, z, f] = profile[i],
        [r1, z1] = profile[(i + 1) % profile.length]
      const len = Math.hypot(z1 - z, r1 - r)
      const radial = (z1 - z) / len,
        up = (r - r1) / len
      const base = p.length / 3,
        ink = i === printed
      for (let j = 0; j <= d; j++) {
        const part = j / d,
          theta = a + w * part
        const u = ink ? 0.99 - part * 0.98 : 0.5
        vertex(r, theta, z, radial, 0, up, f, u, ink ? 0.99 - strip * 0.277 : 0.05)
        vertex(r1, theta, z1, radial, 0, up, f, u, ink ? 0.762 - strip * 0.277 : 0.05)
        if (j < d) {
          let k = base + 2 * j
          faces.push(k, k + 2, k + 1, k + 2, k + 3, k + 1)
        }
      }
    }
    if (w < tau - 0.0001) {
      for (const sign of [-1, 1]) {
        let base = p.length / 3
        for (const [r, z] of profile) vertex(r, a + ((sign + 1) * w) / 2, z, 0, sign, 0, profile[0][2])
        for (let i = 2; i < profile.length; i++) {
          if (sign === -1) faces.push(base, base + i - 1, base + i)
          else faces.push(base, base + i, base + i - 1)
        }
      }
    }
  }
  function strip(r: number, R: number, z: number, Z: number, f: Coat, a = 0, w = tau, bevel = 0, ink = -1) {
    if (bevel > 0) {
      const b = Math.min(bevel, (R - r) * 0.44, (Z - z) * 0.44)
      lathe(
        [
          [R, z + b, f],
          [R, Z - b, f],
          [R - b, Z, f],
          [r + b, Z, f],
          [r, Z - b, f],
          [r, z + b, f],
          [r + b, z, f],
          [R - b, z, f],
        ],
        a,
        w,
        ink >= 0 ? 2 : -1,
        ink,
      )
    } else
      lathe(
        [
          [R, z, f],
          [R, Z, f],
          [r, Z, f],
          [r, z, f],
        ],
        a,
        w,
        ink >= 0 ? 1 : -1,
        ink,
      )
  }
  const outer = group(),
    spine = group(outer),
    leaves: T.Group[] = []
  outer.name = 'Ceramic shell'
  spine.name = 'Motor'
  strip(2.001, 2.193, -0.35, 0.35, shadow, 0, tau, 0.018)
  strip(2.17, 2.27, -0.141, 0.141, steel, 0, tau, 0.03)
  strip(2.26, 2.31, -0.057, 0.057, copper)
  strip(2.31, 2.315, -0.025, 0.025, amber)
  strip(1.988, 2.067, -0.395, 0.395, nickel, 0, tau, 0.028)
  strip(1.986, 1.99, -0.036, 0.036, amber)
  for (let i = 0; i < 3; i++) {
    const a = (tau * i) / 3
    strip(2.058, 2.344, -0.379, 0.379, carbon, a - 0.122, 0.244, 0.042)
    for (let j = -3; j <= 3; j++) {
      const k = a + j * 0.031
      strip(2.1, 2.378, -0.415, 0.415, j === 0 ? copper : steel, k - 0.009, 0.018, 0.016)
      if (Math.abs(j) === 2) strip(2.118, 2.32, 0.414, 0.43, amber, k - 0.005, 0.01)
    }
  }
  flush(spine)
  for (let i = 0; i < 3; i++) {
    const a = (tau * i) / 3,
      leaf = group(outer)
    leaves.push(leaf)
    for (const sign of [1, -1]) {
      const center = sign * 0.265
      strip(2.068, 2.351, center - 0.189, center + 0.189, steel, a + 0.114, tau / 3 - 0.227, 0.029)
      strip(2.078, 2.385, center - 0.208, center + 0.208, nickel, a + 0.133, tau / 3 - 0.266, 0.027)
      strip(
        2.091,
        2.411,
        center - 0.217,
        center + 0.217,
        sign === 1 ? ivory : pearl,
        a + 0.145,
        tau / 3 - 0.29,
        0.047,
        sign === 1 ? i : -1,
      )
      for (const delta of [0.205, tau / 3 - 0.205]) {
        strip(2.408, 2.416, center - 0.159, center + 0.159, carbon, a + delta, 0.021)
      }
      strip(2.402, 2.415, center - 0.076, center + 0.076, shadow, a + 0.31, 0.35, 0.004)
      strip(2.414, 2.422, center - 0.024, center + 0.024, hot, a + 0.328, 0.27)
    }
    // Recessed coolant outlets and keyed slots on the two ceramic shells.
    for (const side of [-1, 1]) {
      const z = side * 0.265
      strip(2.405, 2.429, z - 0.147, z + 0.147, carbon, a + 1.425, 0.255, 0.008)
      for (let i = 0; i < 6; i++)
        strip(2.426, 2.434, z - 0.123, z + 0.123, nickel, a + 1.442 + i * 0.039, 0.016)
      strip(2.405, 2.412, z - 0.126, z + 0.126, steel, a + 1.201, 0.018)
      strip(2.405, 2.412, z - 0.126, z + 0.126, steel, a + 1.232, 0.018)
    }
    strip(2.18, 2.32, -0.047, 0.047, shadow, a + 0.202, tau / 3 - 0.404)
    strip(2.322, 2.336, -0.027, 0.027, amber, a + 0.27, tau / 3 - 0.54)
    flush(leaf)
  }
  // Twelve recessed accelerator cassettes. Each cassette occupies a physical
  // slot in a leaf, including when that leaf slides out in the technical view.
  strip(2.086, 2.397, -0.194, 0.194, carbon, -0.118, 0.236, 0.022)
  strip(2.221, 2.406, -0.211, 0.211, steel, -0.112, 0.224, 0.015)
  strip(2.249, 2.409, -0.221, 0.221, shadow, -0.082, 0.164)
  strip(2.336, 2.417, -0.236, 0.236, nickel, -0.066, 0.132, 0.011)
  strip(2.372, 2.425, -0.24, 0.24, carbon, -0.054, 0.108)
  strip(2.393, 2.429, -0.25, 0.25, shadow, -0.048, 0.096)
  strip(2.429, 2.439, -0.164, 0.164, amber, -0.019, 0.038)
  for (let i = 0; i < 5; i++) {
    strip(2.364, 2.424, -0.174 + i * 0.078, -0.151 + i * 0.078, nickel, -0.115, 0.23, 0.007)
  }
  const drawers = new T.InstancedMesh(batch(), body, 12)
  drawers.frustumCulled = false
  outer.add(drawers)
  const travel = new T.Matrix4(),
    carrier = new T.Vector3()
  drawers.name = 'Accelerator cassettes'
  const belt = group()
  belt.name = 'Indexer'
  strip(1.612, 1.858, -0.267, 0.267, carbon, 0, tau, 0.034)
  strip(1.59, 1.642, -0.25, 0.25, copper, 0, tau, 0.023)
  strip(1.585, 1.59, -0.036, 0.036, amber)
  strip(1.858, 1.903, -0.185, 0.185, shadow)
  strip(1.902, 1.911, -0.025, 0.025, amber)
  for (const sign of [1, -1]) {
    const z = 0.278 * sign
    strip(1.813, 1.887, z - 0.033, z + 0.033, nickel, 0, tau, 0.011)
    strip(1.688, 1.731, z - 0.02, z + 0.02, copper)
    strip(1.658, 1.684, z - 0.022, z + 0.022, amber)
  }
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * tau
    strip(1.743, 1.932, -0.354, 0.354, i % 6 === 0 ? nickel : steel, a, 0.052, low ? 0 : 0.022)
    strip(1.78, 1.883, 0.352, 0.364, i % 6 === 0 ? icy : shadow, a + 0.012, 0.026)
    if (i % 6 === 1) strip(1.848, 1.948, -0.104, 0.104, copper, a, 0.385, 0.017)
  }
  flush(belt)
  const gyro = group()
  strip(1.224, 1.467, -0.154, 0.154, carbon, 0, tau, 0.031)
  strip(1.214, 1.25, -0.139, 0.139, copper)
  strip(1.213, 1.222, -0.04, 0.04, hot)
  strip(1.465, 1.505, -0.045, 0.045, nickel)
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    strip(1.268, 1.516, -0.21, 0.21, i % 3 === 0 ? pearl : copper, a + 0.04, 0.443, 0.026)
    strip(1.501, 1.523, -0.046, 0.046, shadow, a + 0.04, 0.444)
    strip(1.308, 1.46, 0.209, 0.22, shadow, a + 0.12, 0.284)
    strip(1.352, 1.396, 0.221, 0.227, i % 3 === 0 ? icy : amber, a + 0.13, 0.264)
  }
  flush(gyro)
  const axis = group()
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    strip(0.939, 1.042, -0.295, 0.295, steel, a, 0.391, 0.027)
    strip(0.963, 1.072, -0.172, 0.172, shadow, a + 0.026, 0.33, 0.043)
    strip(0.941, 1.006, -0.313, 0.313, amber, a + 0.38, 0.054)
    strip(0.973, 1.053, 0.297, 0.31, hot, a + 0.026, 0.304)
  }
  flush(axis)
  const heart = group()
  heart.name = 'Computation lattice'
  // Nested dielectric layers. Intersect the actual viewing ray with the nested
  // cells analytically; the glints and internal parallax survive camera orbit.
  const tick = { value: 0 },
    tint = { value: new T.Color() },
    sun = { value: new T.Color() }
  const state = { tick, tint, sun, energize, emergency, confirm }
  const matrixMaterial = new T.ShaderMaterial({
    uniforms: state,
    vertexShader: `
    varying vec3 localPos,localNormal,ray;
    void main(){
      localPos=position;localNormal=normal;
      ray=normalize(position-(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    uniform vec3 tint,sun;
    uniform float tick,energize,emergency,confirm;
    varying vec3 localPos,localNormal,ray;
    mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
    float cell(vec3 p,vec3 d,float r){
      vec3 u=1./(d+vec3(.00001));
      vec3 n=u*(-r-p), f=u*(r-p);
      vec3 a=min(n,f), b=max(n,f);
      float nearT=max(a.x,max(a.y,a.z)),farT=min(b.x,min(b.y,b.z));
      if(nearT>farT||farT<0.)return 0.;
      vec3 q=abs(p+d*max(0.,nearT));
      float side=max(min(q.x,q.y),min(q.z,max(q.x,q.y)));
      float border=max(0.,r-side);
      float bands=cos(side*212.)*.025;
      return .032+bands + .46*exp(-border*22.) + 2.0*exp(-border*160.);
    }
    void main(){
      vec3 N=normalize(localNormal);
      vec3 d=normalize(ray);
      vec3 p=localPos;
      float grazing=pow(max(0.,1.+dot(d,N)),3.4);
      vec3 face=abs(N);
      vec2 uv=face.x>face.y&&face.x>face.z?p.zy:face.y>face.z?p.xz:p.xy;
      float edge=.519-max(abs(uv.x),abs(uv.y));
      vec3 D=normalize(mix(d,-N,.22));
      vec3 center=p-D*dot(p,D);
      float dist=length(center);
      float beam=exp(-dist*dist*11.);
      float fire=.82+sin(tick*1.6)*.085+.49*energize;
      float intensity=.3+4.0*beam*fire;
      vec3 q=p;
      vec3 dir=mix(D,d,.73);
      intensity+=cell(q,dir,.432)*.51;
      mat2 swing=turn(.46+tick*.24);
      q.xz=swing*q.xz;dir.xz=swing*dir.xz;
      q.xy=swing*q.xy;dir.xy=swing*dir.xy;
      intensity+=cell(q,dir,.302)*1.1;
      swing=turn(tick*-.45-.14);
      q.zy=swing*q.zy;dir.zy=swing*dir.zy;
      intensity+=cell(q,dir,.202)*1.9;
      intensity+=cell(q,dir,.128)*2.5;
      float split=min(abs(abs(uv.x)-.162),abs(abs(uv.y)-.162));
      float wall=max(0.,edge);
      float channels=smoothstep(.002,.011,split);
      float rails=smoothstep(.004,.01,abs(wall-.036));
      intensity*=.62+.38*min(channels,rails);
      vec3 c=tint*intensity + sun*(.41*pow(beam,1.3)+.09*intensity*intensity);
      c*=.48+.65*smoothstep(.018,.19,edge);
      c+=sun*exp(-40.*wall)*1.22;
      c+=tint*grazing*1.6;
      c+=vec3(.71,.81,1.)*pow(max(0.,dot(normalize(vec3(-.2,.9,.3)),reflect(d,N))),5.)*.32;
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  const crystal = new T.Mesh(new RoundedBoxGeometry(1.038, 1.038, 1.038, low ? 1 : 3, 0.029), matrixMaterial)
  heart.add(crystal)
  // Carbon frame. Opposed yokes open around the active lattice in X-ray mode.
  const yokeMaterial = new T.MeshStandardMaterial({ color: 0x8c8171, metalness: 0.8, roughness: 0.19 })
  const yokes = new T.InstancedMesh(new RoundedBoxGeometry(0.045, 0.045, 0.244, 1, 0.012), yokeMaterial, 24)
  const mat = new T.Matrix4(),
    ry = new T.Matrix4().makeRotationY(PI / 2),
    rx = new T.Matrix4().makeRotationX(PI / 2)
  const cornerFace = new T.Color(),
    cap = new T.Color(0xefb070)
  yokes.frustumCulled = false
  heart.add(yokes)
  for (let i = 0; i < 24; i++) yokes.setColorAt(i, i % 3 === 0 ? cap : cornerFace)
  const aura = new T.ShaderMaterial({
    uniforms: state,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
    varying vec2 coord;
    void main(){
      coord=position.xy;
      vec4 origin=modelViewMatrix*vec4(0.,0.,0.,1.);
      origin.xy+=position.xy*4.8;
      origin.z+=.88;
      gl_Position=projectionMatrix*origin;
    }`,
    fragmentShader: `
    varying vec2 coord;
    uniform float tick,energize,emergency,confirm;
    uniform vec3 tint,sun;
    void main(){
      vec2 p=coord*2.;float r2=dot(p,p);
      float halo=exp(-4.5*r2)*.24+exp(-9.8*r2)*.20;
      float ray=exp(-abs(p.y)*105.)*exp(-p.x*p.x*5.);
      float a=halo+ray*(.18+.09*cos(tick*2.7));
      vec3 c=(tint*2.+sun*.11)*a;
      gl_FragColor=vec4(c,(.31+energize*.13)*(1.-smoothstep(.86,1.,r2)));
    }`,
  })
  const halo = new T.Mesh(new T.PlaneGeometry(1, 1), aura)
  halo.renderOrder = 3
  halo.frustumCulled = false
  halo.raycast = () => {}
  heart.add(halo)
  let last = -1,
    phase = 0
  const amberColor = new T.Color(0xff5808),
    dangerColor = new T.Color(0xff1102),
    okColor = new T.Color(0x24f7aa)
  const fireColor = new T.Color(0xffb131),
    alarmColor = new T.Color(0xff4818),
    approvedColor = new T.Color(0x9bffe6)

  return {
    root,
    update(t: number, load: number, explode: number, alarm: number, approved: number) {
      // The animation clock can pause or rewind. Do not feed timings back to
      // the simulator; angular travel is a purely visual integral of queue pressure.
      if (last >= 0 && t > last) phase += Math.min(0.1, t - last) * load
      last = t
      energize.value = load
      emergency.value = alarm
      confirm.value = approved
      outer.rotation.set(
        -0.24 + sin(t * 0.19) * 0.21,
        0.53 + sin(t * 0.17) * 0.24,
        0.26 + t * 0.053 + phase * 0.14,
      )
      belt.rotation.set(
        -0.21 + 0.35 * sin(t * 0.23),
        -0.514 + sin(t * 0.21) * 0.244,
        -0.3 - t * 0.115 - phase * 0.32,
      )
      gyro.rotation.set(-0.949 + 0.18 * sin(t * 0.35), 0.075 + 0.44 * sin(t * 0.22), t * 0.24 + phase * 0.64)
      axis.rotation.set(-0.126 + 0.21 * sin(t * 0.4), -0.079 + sin(t * 0.29) * 0.254, -t * 0.4 - phase * 0.73)
      heart.rotation.set(0.59 + 0.147 * sin(t * 0.26), t * 0.24 + 0.78 + phase * 0.41, -0.06)
      for (let i = 0; i < 3; i++) {
        const a = (i * tau) / 3 + PI / 3
        const k = load * 0.105 + explode * 0.44
        leaves[i].position.set(k * cos(a), k * sin(a), explode * 0.3)
      }
      const requested = T.MathUtils.clamp(Math.max(load, explode), 0, 1)
      drawers.count = Math.min(12, Math.ceil(requested * 12))
      for (let i = 0; i < drawers.count; i++) {
        const segment = i % 3,
          angle = (segment * tau) / 3 + 0.448 + Math.floor(i / 3) * 0.395
        const extension = 0.285 * T.MathUtils.smoothstep(requested * 12 - i, 0, 1) - 0.027
        carrier.set(extension * cos(angle), extension * sin(angle), 0).add(leaves[segment].position)
        drawers.setMatrixAt(i, travel.makeRotationZ(angle).setPosition(carrier))
      }
      drawers.instanceMatrix.needsUpdate = drawers.count > 0
      belt.position.z = 0.37 * explode
      gyro.position.z = 0.76 * explode
      axis.position.z = 1.112 * explode
      heart.position.z = 1.78 * explode
      tick.value = t
      tint.value.copy(amberColor).lerp(dangerColor, alarm).lerp(okColor, approved)
      sun.value.copy(fireColor).lerp(alarmColor, alarm).lerp(approvedColor, approved)
      const gap = 0.507 + explode * 0.106 + load * 0.042
      let idx = 0
      for (const x of [-gap, gap])
        for (const y of [-gap, gap])
          for (const z of [-gap, gap]) {
            yokes.setMatrixAt(idx++, mat.copy(ry).setPosition(x * 0.806, y, z))
            yokes.setMatrixAt(idx++, mat.copy(rx).setPosition(x, y * 0.806, z))
            yokes.setMatrixAt(idx++, mat.identity().setPosition(x, y, z * 0.806))
          }
      yokes.instanceMatrix.needsUpdate = true
    },
    dispose() {
      drawers.dispose()
      yokes.dispose()
      yokes.geometry.dispose()
      yokeMaterial.dispose()
      crystal.geometry.dispose()
      matrixMaterial.dispose()
      for (const g of geometries) g.dispose()
      body.dispose()
      atlas.dispose()
      aura.dispose()
      halo.geometry.dispose()
    },
  }
}
