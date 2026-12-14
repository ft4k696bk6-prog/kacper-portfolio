import * as T from 'three'

const { sin, cos, PI } = Math,
  TAU = PI * 2
// Coatings share a single physically based shader. Permanent light strips are
// a separate property of the finish, so all operating states use the same draws.
type Finish = [number, number, number, number?]
const frost: Finish = [0xe9ebeb, 0.46, 0.29],
  pearl: Finish = [0xc0ad95, 0.66, 0.28],
  chrome: Finish = [0xc3c8ce, 0.87, 0.19],
  zinc: Finish = [0x897561, 0.84, 0.245],
  carbon: Finish = [0x132030, 0.62, 0.34],
  gap: Finish = [0x06090e, 0.51, 0.37],
  brass: Finish = [0xd19751, 0.78, 0.28],
  cobalt: Finish = [0x315275, 0.77, 0.24],
  trace: Finish = [0x0d2754, 0.2, 0.3, 1.3],
  light: Finish = [0x97e3f2, 0.18, 0.24, 1.68],
  ice: Finish = [0xf1ffff, 0.4, 0.21, 4.2]
type Rim = [number, number, Finish]

// Profiles are specified in (radius, depth) space, seen from the lower
// azimuth. Every mechanical subassembly gets a single indexed vertex batch.
function tooling(low: boolean, coat: T.Material) {
  const xyz: number[] = [],
    ns: number[] = [],
    ink: number[] = [],
    finish: number[] = [],
    index: number[] = []
  const color = new T.Color()
  function vertex(x: number, y: number, z: number, nx: number, ny: number, nz: number, c: Finish) {
    xyz.push(x, y, z)
    ns.push(nx, ny, nz)
    color.setHex(c[0])
    ink.push(color.r, color.g, color.b)
    finish.push(c[1], c[2], c[3] ?? 0)
  }
  function arc(shape: Rim[], a = 0, w = TAU) {
    const count = Math.ceil(w * (low ? 9 : 16))
    for (let i = 0; i < shape.length; i++) {
      const [r, z, c] = shape[i],
        [s, h] = shape[(i + 1) % shape.length]
      const len = Math.hypot(s - r, h - z)
      const radial = (h - z) / len,
        up = (r - s) / len
      for (let j = 0; j <= count; j++) {
        const u = a + (w * j) / count,
          x = cos(u),
          y = sin(u),
          k = xyz.length / 3
        vertex(r * x, r * y, z, radial * x, radial * y, up, c)
        vertex(s * x, s * y, h, radial * x, radial * y, up, c)
        if (j < count) index.push(k, k + 2, k + 1, k + 1, k + 2, k + 3)
      }
    }
    if (w < TAU - 1e-4)
      for (const e of [0, 1]) {
        const u = a + w * e,
          x = cos(u),
          y = sin(u),
          d = e ? 1 : -1,
          k = xyz.length / 3
        for (let j = 0; j < shape.length; j++) {
          const [r, z] = shape[j]
          vertex(r * x, r * y, z, -y * d, x * d, 0, zinc)
          if (j > 1) index.push(k, k + j - (1 - e), k + j - e)
        }
      }
  }
  function strip(r: number, s: number, z: number, d: number, c: Finish, a = 0, w = TAU) {
    arc(
      [
        [r, z - d, c],
        [s, z - d, c],
        [s, z + d, c],
        [r, z + d, c],
      ],
      a,
      w,
    )
  }
  function rim(
    r: number,
    s: number,
    d: number,
    c: Finish,
    b: number,
    a = 0,
    w = TAU,
    edge: Finish = chrome,
    side: Finish = c,
  ) {
    arc(
      [
        [r + b, -d, c],
        [s - b, -d, edge],
        [s, -d + b, side],
        [s, d - b, edge],
        [s - b, d, c],
        [r + b, d, edge],
        [r, d - b, side],
        [r, -d + b, edge],
      ],
      a,
      w,
    )
  }
  function stud(r: number, a: number, z: number, radius: number, c: Finish) {
    // Countersunk hex fasteners. The recess and its bevel have different normals.
    for (const [f, d, h, s] of [
      [gap, 1.25, 0, 1],
      [c, 1, 0.009, 0.61],
      [carbon, 0.6, 0.01, 0],
    ] as const) {
      for (let i = 0; i < 7; i++) {
        const q = (i * TAU) / 6 + a,
          x = radius * cos(q),
          y = radius * sin(q),
          k = xyz.length / 3
        const baseX = cos(a) * r,
          baseY = sin(a) * r
        vertex(baseX + d * x, baseY + d * y, z + h, 0.76 * cos(q), 0.76 * sin(q), 0.65, f)
        vertex(baseX + s * x, baseY + s * y, z + h + 0.007, 0, 0, 1, f)
        if (i < 6) index.push(k, k + 2, k + 1, k + 1, k + 2, k + 3)
      }
    }
  }
  // Flat calibration marks use the same mesh as the engraved part.
  function mark(r: number, s: number, z: number, c: Finish, a: number, w: number) {
    const count = Math.ceil(w * 16)
    for (let i = 0; i <= count; i++) {
      const k = xyz.length / 3,
        angle = a + w * (i / count - 0.5),
        x = cos(angle),
        y = sin(angle)
      vertex(r * x, r * y, z, 0, 0, 1, c)
      vertex(s * x, s * y, z, 0, 0, 1, c)
      if (i < count) index.push(k, k + 1, k + 2, k + 2, k + 1, k + 3)
    }
  }
  function build() {
    const g = new T.BufferGeometry()
    for (const [name, arr] of [
      ['position', xyz],
      ['normal', ns],
      ['color', ink],
      ['finish', finish],
    ] as const) {
      g.setAttribute(name, new T.Float32BufferAttribute(arr, 3))
      arr.length = 0
    }
    g.setIndex(index.splice(0))
    return new T.Mesh(g, coat)
  }
  return { arc, rim, strip, stud, mark, build }
}

function gyroscopes(low: boolean, coat: T.Material) {
  const { rim, strip, mark, stud, build } = tooling(low, coat)
  // Permanent backing and axial bearings.
  rim(2.121, 2.306, 0.152, carbon, 0.031)
  strip(2.128, 2.154, 0.154, 0.01, chrome)
  strip(2.163, 2.174, 0.154, 0.01, trace)
  strip(2.124, 2.137, 0, 0.079, cobalt)
  strip(2.113, 2.128, 0, 0.014, light)
  rim(2.33, 2.406, 0.091, gap, 0.014)
  strip(2.402, 2.411, 0, 0.02, trace)
  strip(2.411, 2.416, 0, 0.006, ice)
  for (let i = 0; i < 72; i++) {
    const a = (i * TAU) / 72
    strip(2.18, 2.31, 0.155, 0.018, i % 12 === 0 ? brass : zinc, a - 0.024, 0.048)
    mark(2.125, 2.145, 0.165, i % 6 === 0 ? light : carbon, a, 0.02)
  }
  const bearing = build()
  // Six ceramic sectors, each individually mounted between two couplers.
  for (let i = 0; i < 6; i++) {
    const b = (i * TAU) / 6
    rim(2.182, 2.427, 0.207, frost, 0.029, b + 0.115, 0.82, chrome, pearl)
    strip(2.428, 2.431, 0, 0.093, zinc, b + 0.135, 0.78)
    strip(2.433, 2.436, 0, 0.075, carbon, b + 0.142, 0.765)
    strip(2.437, 2.439, 0, 0.023, light, b + 0.17, 0.709)
    strip(2.183, 2.188, 0, 0.117, zinc, b + 0.14, 0.77)
    mark(2.355, 2.37, 0.2085, carbon, b + 0.521, 0.735)
    for (let n = 0; n < 36; n++) {
      mark(
        2.366,
        2.378 + (n % 6 === 0 ? 0.016 : 0),
        0.21,
        zinc,
        b + 0.177 + n * 0.0195,
        n % 6 === 0 ? 0.006 : 0.003,
      )
    }
    for (const q of [0.154, 0.895]) {
      stud(2.273, b + q, 0.208, 0.031, chrome)
      mark(2.202, 2.394, 0.209, zinc, b + (q < 0.5 ? 0.22 : 0.828), 0.009)
      mark(2.239, 2.322, 0.209, carbon, b + (q < 0.5 ? 0.262 : 0.786), 0.037)
      mark(2.244, 2.317, 0.21, brass, b + (q < 0.5 ? 0.262 : 0.786), 0.018)
    }
    // Instrument slit and recessed light pipe.
    mark(2.241, 2.319, 0.209, zinc, b + 0.524, 0.418)
    mark(2.249, 2.313, 0.21, gap, b + 0.524, 0.404)
    // The six recessed windows carry an indexed lamp code. They wake as
    // connections come online and share the same draw as the outer casing.
    const window: Finish = [0x142232, 0.3, 0.28, -1 - ((i + 5) % 6)]
    mark(2.257, 2.307, 0.211, window, b + 0.524, 0.346)
    mark(2.274, 2.29, 0.212, trace, b + 0.524, 0.34)
    for (let n = 0; n < 5; n++) mark(2.26, 2.309, 0.212, carbon, b + 0.347 + n * 0.008, 0.003)
    rim(2.15, 2.447, 0.188, carbon, 0.021, b - 0.102, 0.204, zinc, carbon)
    strip(2.161, 2.18, 0.19, 0.009, brass, b - 0.08, 0.16)
    rim(2.295, 2.418, 0.197, zinc, 0.012, b - 0.069, 0.138, chrome)
    mark(2.309, 2.4, 0.198, gap, b, 0.126)
    for (let n = -4; n <= 4; n++) {
      const a = b + n * 0.013
      strip(2.313, 2.396, 0.199, 0.011, n === 0 ? light : n % 2 ? zinc : chrome, a - 0.003, 0.006)
    }
    mark(2.207, 2.268, 0.189, gap, b, 0.133)
    for (const j of [-1, 0, 1]) mark(2.218, 2.252, 0.19, j === 0 ? ice : trace, b + j * 0.042, 0.03)
    if (!low) for (const j of [-1, 1]) stud(2.34, b + 0.087 * j, 0.189, 0.026, chrome)
  }
  const shell = build()
  // Elliptical projection of the two independently precessing gyroscopes.
  rim(1.846, 2.043, 0.114, carbon, 0.021, 0, TAU, chrome, gap)
  strip(1.845, 1.87, 0.11, 0.016, light)
  strip(1.914, 1.995, 0.113, 0.015, gap)
  strip(2.042, 2.049, 0, 0.053, zinc)
  strip(2.047, 2.052, 0, 0.015, light)
  for (let i = 0; i < 24; i++) {
    const a = (i * TAU) / 24
    rim(1.89, 2.021, 0.151, i % 3 === 0 ? pearl : zinc, 0.015, a + 0.012, 0.224, chrome, carbon)
    mark(1.914, 1.981, 0.152, gap, a + 0.123, 0.198)
    if (i % 3 === 0) {
      mark(1.927, 1.969, 0.153, light, a + 0.127, 0.163)
      mark(1.942, 1.954, 0.154, ice, a + 0.127, 0.159)
    } else {
      for (let n = 0; n < 7; n++)
        mark(1.922, 1.973, 0.153, n === 0 ? brass : chrome, a + 0.041 + n * 0.027, 0.013)
    }
    strip(2.032, 2.051, 0.105, 0.018, i % 3 === 0 ? brass : cobalt, a, 0.18)
  }
  const ring = build()
  rim(1.569, 1.731, 0.103, gap, 0.025, 0, TAU, zinc, carbon)
  strip(1.562, 1.57, 0, 0.043, light)
  strip(1.571, 1.595, 0.102, 0.008, brass)
  strip(1.624, 1.685, 0.102, 0.011, trace)
  strip(1.638, 1.674, 0.114, 0.004, light)
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12
    rim(1.55, 1.778, 0.144, i % 2 === 0 ? pearl : frost, 0.025, a + 0.059, 0.218, chrome, zinc)
    mark(1.597, 1.74, 0.146, zinc, a + 0.165, 0.011)
    mark(1.613, 1.697, 0.147, gap, a + 0.114, 0.043)
    if (!low) stud(1.654, a + 0.214, 0.146, 0.027, chrome)
    for (let n = 0; n < 8; n++) mark(1.694, 1.726, 0.105, n === 0 ? light : pearl, a + 0.3 + n * 0.022, 0.006)
  }
  const cage = build()
  // A slim inner encoder runs opposite the large carrier.
  strip(1.41, 1.446, 0, 0.035, cobalt)
  strip(1.423, 1.437, 0.034, 0.007, light)
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6
    rim(1.351, 1.475, 0.06, carbon, 0.011, a - 0.124, 0.248, chrome)
    mark(1.39, 1.459, 0.062, light, a, 0.105)
    for (let n = 0; n < 12; n++)
      mark(1.417 - (n % 2) * 0.02, 1.467, 0.037, n % 5 ? pearl : ice, a + 0.167 + n * 0.06, 0.008)
  }
  const encoder = build()
  return { bearing, shell, ring, cage, encoder }
}

function jewel() {
  const points: number[] = [],
    edges: number[] = [],
    axes: number[] = []
  const top = new T.Vector3(0, 1.31, 0),
    bottom = top.clone().negate()
  function tri(a: T.Vector3, b: T.Vector3, c: T.Vector3) {
    const N = b.clone().sub(a).cross(c.clone().sub(a)).normalize()
    if (N.dot(a) < 0) N.negate()
    for (const p of [a, b, c]) {
      points.push(p.x, p.y, p.z)
      axes.push(N.x, N.y, N.z)
    }
    edges.push(1, 0, 0, 0, 1, 0, 0, 0, 1)
  }
  function corner(i: number, y: number, r: number) {
    const a = (i * PI) / 2
    return new T.Vector3(cos(a) * r, y, sin(a) * r)
  }
  for (let i = 0; i < 4; i++) {
    const A = corner(i, 0.049, 1.088),
      B = corner(i + 1, 0.049, 1.088)
    const C = corner(i, -0.049, 1.088),
      D = corner(i + 1, -0.049, 1.088)
    const M = corner(i + 0.5, 0.375, 0.652),
      N = corner(i + 0.5, -0.375, 0.652)
    tri(A, B, M)
    tri(B, top, M)
    tri(top, A, M)
    tri(C, D, N)
    tri(D, bottom, N)
    tri(bottom, C, N)
    tri(A, B, D)
    tri(A, D, C)
  }
  const shape = new T.BufferGeometry()
  shape.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  shape.setAttribute('edge', new T.Float32BufferAttribute(edges, 3))
  shape.setAttribute('normal', new T.Float32BufferAttribute(axes, 3))
  return shape
}

export function reactor(low: boolean) {
  const group = new T.Group()
  group.name = 'Final Core'
  const tint = new T.Color(),
    flame = new T.Color(),
    cool = new T.Color(0.015, 0.66, 1),
    hot = new T.Color(1, 0.092, 0.008),
    recover = new T.Color(0.096, 0.96, 0.8)
  const coldFire = new T.Color(0.44, 0.974, 1),
    hotFire = new T.Color(1, 0.58, 0.087)
  const state = {
    tint: { value: tint },
    flame: { value: flame },
    tick: { value: 0 },
    drive: { value: 0 },
    scan: { value: 0 },
  }
  const coat = new T.MeshStandardMaterial({ vertexColors: true })
  coat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, state)
    shader.vertexShader =
      'attribute vec3 finish;varying vec3 spec; varying vec3 local;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n local=position;spec=finish;',
      )
    shader.fragmentShader =
      'varying vec3 spec,local; uniform vec3 tint,flame; uniform float tick,drive,scan;\n' +
      shader.fragmentShader
        .replace(
          '#include <metalnessmap_fragment>',
          '#include <metalnessmap_fragment>\n metalnessFactor=spec.x;',
        )
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\n roughnessFactor=spec.y;',
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
    float radius=length(local.xy);
    float sweep=max(0.,dot(local.xy/radius,vec2(cos(tick),sin(tick))));
    float load=(.8+drive*.29+pow(sweep,22.)*.73);
    vec3 incoming=normalize(vViewPosition);
    vec3 environmentRay=reflect(-incoming,normal);
    float wash=exp(-19.*abs(environmentRay.x*.34+environmentRay.y-.34));
    float pickup=exp(-17.*abs(environmentRay.x-.61));
    float edgeLight=pow(1.-abs(dot(incoming,normal)),3.);
    float inside=1.-smoothstep(1.42,2.38,radius);
    float brush=.022*sin(310.*radius)*cos(733.*radius+52.*local.z);
    float seat=smoothstep(.03,.16,abs(local.z));
    diffuseColor.rgb*=max(.05,.69+.31*seat+brush);
    roughnessFactor+=brush*1.3;
    totalEmissiveRadiance+=(wash*.41+pickup*.32)*spec.x*vec3(.69,.86,1.)*vColor.rgb;
    totalEmissiveRadiance+=tint*(.05+inside*.22)*(.15+edgeLight+.21*drive+.12*load);
    float lamp=mix(spec.z,.07+2.6*smoothstep(-.97,-.03,drive*6.+spec.z),step(spec.z,-.5));
    totalEmissiveRadiance+=mix(tint,flame,smoothstep(1.8,4.2,lamp))*lamp*load;
    totalEmissiveRadiance+=scan*tint*(.08+.5*edgeLight);`,
        )
  }
  const { bearing, shell, ring, cage, encoder } = gyroscopes(low, coat)
  const heart = new T.Mesh(
    jewel(),
    new T.ShaderMaterial({
      uniforms: state,
      side: T.DoubleSide,
      vertexShader: `
    attribute vec3 edge;
    varying vec3 local,N,V,seam;
    void main(){
      seam=edge;local=position;N=normal;
      V=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz-position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `
    varying vec3 local,N,V,seam;
    uniform vec3 tint,flame;
    uniform float tick,drive,scan;
    void main(){
      vec3 v=normalize(V);
      vec3 ray=normalize(refract(-v,N,.69));
      vec3 reflected=reflect(-v,N);
      float incidence=abs(dot(N,v));
      float fresnel=1.-incidence;
      float shade=.04+pow(incidence,4.)*.52;
      float direct=exp(-abs(reflected.y+.24*reflected.x-.46)*4.);
      float spark=exp(-abs(reflected.x-.24*reflected.y-.89)*12.);
      float jitter=.78+.12*cos(tick*2.7)+drive*.18;
      vec3 p=local*.96;
      float core=0., fringe=0., facets=0., stria=0.;
      // Analytic refractions between nested octahedra in local space.
      // No screen buffer read or cube-camera render is needed.
      for(int i=0;i<3;i++){
        float k=float(i);
        float nearHit=max(0.,-dot(ray,p));
        vec3 q=p+ray*nearHit;
        float d=dot(q,q);
        core+=exp(-d*10.)/(1.+k);
        float plane=dot(abs(q),vec3(.8,.71,.83));
        float facet=1.-smoothstep(0.,.04,abs(plane-.37));
        fringe+=facet/(k+1.);
        facets+=.21*step(.22,plane)*step(plane,.56)/(k+1.);
        float d1=abs(abs(q.x-q.z)+abs(q.y)*.65-.43);
        float d2=abs(abs(q.x+q.z)-.15);
        stria+=.25*exp(-d1*58.)+.19*exp(-d2*104.);

        vec3 bounce=normalize(sign(q+.001)*vec3(1.,.79,1.));
        p=q+.37*ray;
        ray=reflect(ray,bounce);
      }
      vec3 edgeDist=seam/max(fwidth(seam),vec3(.001));
      float dist=min(edgeDist.x,min(edgeDist.y,edgeDist.z));
      float polish=1.-smoothstep(.2,1.13,dist);
      float wire=1.-smoothstep(0.,.046,min(seam.x,min(seam.y,seam.z)));
      float gleam=direct*.72+spark*.53+.4*fringe;
      vec3 dark=vec3(.019,.052,.096)*(.2+fresnel);
      vec3 color=dark+tint*tint*tint*(.142+shade*.79+facets+stria);
      float rim=1.-smoothstep(.0,.35,abs(dot(abs(local),vec3(.62,.44,.74))-.78));
      color+=tint*tint*stria*rim*.69;
      color+=flame*gleam*(.34+drive*.10);
      color+=tint*tint*core*(.44+jitter)+flame*core*core*.55;
      color+=flame*(.12*wire+.067*fresnel)+polish*(.21+flame*.91+scan*.38);
      color+=.53*pow(max(0.,core-.24),2.);
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`,
    }),
  )
  const bloom = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      uniforms: state,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader: `
   varying vec2 uv0;
   void main(){
    uv0=position.xy*2.;
    vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);
    c.xy+=position.xy*5.7;
    c.z+=1.02;
    gl_Position=projectionMatrix*c;
   }`,
      fragmentShader: `
   varying vec2 uv0;
   uniform vec3 tint,flame;
   uniform float drive,tick;
   void main(){
    float d=dot(uv0,uv0);
    float glow=exp(-d*4.3)*.142+exp(-d*9.)*.16;
    float flare=exp(-abs(uv0.y)*89.)*exp(-uv0.x*uv0.x*2.6);
    gl_FragColor=vec4(tint*glow+flame*flare*(.19+.04*sin(tick*2.6)),(.66+.26*drive)*(1.-smoothstep(.64,1.,d)));
   }`,
    }),
  )
  bloom.raycast = () => {}
  bloom.frustumCulled = false
  bloom.renderOrder = 10
  group.add(bearing, shell, ring, cage, encoder, heart, bloom)
  const orient = (mesh: T.Object3D, axis: number, tilt: number, spin: number) => {
    mesh.rotation.set(0, 0, axis)
    mesh.rotateX(tilt)
    mesh.rotateZ(spin)
  }
  let previous = -1,
    phase = 0
  function update(t: number, connected: number, alert: number, sync: number, xray: number) {
    const dt = previous < 0 ? 0 : Math.min(0.1, Math.max(0, t - previous))
    previous = t
    phase += dt * (connected * 0.5 + sync * 1.24 - alert * 0.16)
    tint.copy(cool).lerp(hot, alert).lerp(recover, sync)
    flame.copy(coldFire).lerp(hotFire, alert)
    state.tick.value = t + phase
    state.drive.value = connected + sync * 0.6
    state.scan.value = xray
    const spread = 1 - sync * 0.65 - xray * 0.53
    const axis = -0.31 + 0.118 * sin(t * 0.26)
    orient(shell, axis, -0.15 + spread * (0.314 + 0.092 * cos(t * 0.27)), 0.29 + t * 0.047 + phase * 0.076)
    orient(bearing, axis, -0.15 + spread * (0.314 + 0.092 * cos(t * 0.27)), 0.21 - t * 0.118 - phase * 0.17)
    orient(
      ring,
      0.65 + 0.21 * sin(t * 0.27),
      -0.18 + (0.717 + 0.078 * cos(t * 0.33)) * spread,
      -0.4 - t * 0.15 - phase * 0.23,
    )
    orient(
      cage,
      -0.73 + 0.16 * cos(t * 0.34),
      -0.16 - (0.879 + 0.117 * sin(t * 0.31)) * spread,
      t * 0.19 + phase * 0.26,
    )
    orient(encoder, 0.46, -0.22 + 0.21 * cos(t * 0.53), -t * 0.31 - phase * 0.39)
    shell.position.z = -0.42 * xray
    bearing.position.z = -0.14 * xray
    ring.position.z = 0.29 * xray
    cage.position.z = 0.71 * xray
    encoder.position.z = 1.19 * xray
    const m = 1 + 0.13 * xray
    shell.scale.setScalar(m)
    heart.position.z = bloom.position.z = 1.67 * xray
    heart.rotation.set(-0.101 + 0.077 * sin(t * 0.49), 0.19 + 0.22 * t + phase * 0.31, 0.076 * sin(t * 0.45))
  }
  update(0, 0, 0, 0, 0)
  return {
    group,
    update,
    dispose() {
      group.removeFromParent()
      for (const mesh of [bearing, shell, ring, cage, encoder, heart, bloom]) mesh.geometry.dispose()
      coat.dispose()
      heart.material.dispose()
      bloom.material.dispose()
    },
  }
}
