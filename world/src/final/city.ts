import * as T from 'three'

// Scale of the city is independent of the enlarged exhibits at the hub.
// Each row in this repeatable atlas holds clusters of offices sharing light.
function officeWindows(random: () => number, low: boolean) {
  const n = low ? 8 : 16
  const cv = document.createElement('canvas')
  cv.width = cv.height = 64 * n
  const g = cv.getContext('2d')!
  g.fillStyle = '#030511'
  g.fillRect(0, 0, cv.width, cv.height)
  g.scale(n / 16, n / 16)
  for (let j = 0; j < 64; j++) {
    const floor = j * 16
    const cap = j % 11 === 0 || j % 21 === 0
    const floorLight = cap ? 0.04 : random() * 0.81
    for (let i = 0; i < 64;) {
      const size = 1 + Math.floor(random() ** 1.5 * 8)
      const tone = random()
      const light = random() < floorLight ? 0.41 + random() * 0.61 : 0.04 + random() * 0.13
      const blinds = random() ** 3
      for (let k = 0; k < size && i < 64; k++, i++) {
        const w = i * 16,
          y = floor + 1
        const direct = random() > 0.9 ? 0.34 : 1
        const gamma = light * (0.64 + random() * 0.52) * direct
        const lamp = tone > 0.84 ? [255, 192, 132] : tone > 0.37 ? [232, 247, 255] : [139, 194, 249]
        const color = (e: number) => 'rgb(' + lamp.map((c) => Math.round(gamma * c * e)).join(',') + ')'
        g.fillStyle = color(0.67)
        g.fillRect(w + 1, y, 14, 11)
        g.fillStyle = color(1)
        g.fillRect(w + 1, y, 14, Math.max(3, 8 - Math.round(6 * blinds)))
        g.fillStyle = color(1.33)
        g.fillRect(w + 1, y, 14, 2)
        g.fillStyle = '#000a'
        g.fillRect(w + Math.floor(6 * random()), y + 9, 4 + Math.floor(5 * random()), 3)
        if (random() > 0.64) g.fillRect(w + 7, y, 1, 11)
      }
    }
  }
  const map = new T.CanvasTexture(cv)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 2
  return map
}

const fog = `
uniform float xray;
uniform float time;
vec3 haze(vec3 color, float d, float y){
  float air=1.-exp(-.00042*max(d-6.,0.)*max(d-6.,0.));
  float lower=1.-smoothstep(-6.5,2.,y);
  // Skylight falls off between buildings. The amber horizon is fixed to west.
  vec3 mist=mix(vec3(.226,.306,.402),vec3(.113,.198,.257),lower);
  float veil=smoothstep(1.,11.,y)*smoothstep(20.,50.,d);
  mist+=vec3(.31,.143,.056)*veil;
  color=mix(color,mist,air*.948);
  color+=lower*(1.-air)*vec3(.007,.036,.061);
  return mix(color,color*vec3(.19,.28,.36),xray);
}
// Physical cutaway for orbiting cameras. Buildings never intrude on the rig.
float squeeze(vec2 plot){
  float axis=dot(plot, normalize(cameraPosition.xz+.0001));
  float approach=smoothstep(.15,.83,axis/max(length(plot),.01));
  return 1.-.73*approach;
}
`

// A unit tower with a bevelled, rectangular or elliptical footprint.
// UV.x measures distance along its perimeter; one storey is mapped in the shader.
function profile(round: boolean, cut: number) {
  const xyz: number[] = [],
    uv: number[] = [],
    norm: number[] = []
  const a = 0.5 - cut,
    count = round ? 20 : 8,
    loop = round
      ? Array.from({ length: count }, (_, i) => [
          Math.sin((i * 2 * Math.PI) / count) * 0.5,
          Math.cos((i * 2 * Math.PI) / count) * 0.5,
        ])
      : [
          [-a, 0.5],
          [a, 0.5],
          [0.5, a],
          [0.5, -a],
          [a, -0.5],
          [-a, -0.5],
          [-0.5, -a],
          [-0.5, a],
        ]
  let u = 0
  for (let i = 0; i < loop.length; i++) {
    const [x, z] = loop[i],
      [X, Z] = loop[(i + 1) % count]
    const len = Math.hypot(X - x, Z - z)
    const add = (rx: number, h: number, rz: number, s: number) => {
      xyz.push(rx, h, rz)
      uv.push(s, h)
      if (round) norm.push(2 * rx, 0, 2 * rz)
      else norm.push((z - Z) / len, 0, (X - x) / len)
    }
    add(x, 0, z, u)
    add(X, 0, Z, u + len)
    add(x, 1, z, u)
    add(x, 1, z, u)
    add(X, 0, Z, u + len)
    add(X, 1, Z, u + len)
    xyz.push(0, 1, 0, x, 1, z, X, 1, Z)
    uv.push(0.5, 0.5, x + 0.5, z + 0.5, X + 0.5, Z + 0.5)
    norm.push(0, 1, 0, 0, 1, 0, 0, 1, 0)
    u += len
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setAttribute('normal', new T.Float32BufferAttribute(norm, 3))
  return geometry
}

const elevation =
  fog +
  `
attribute vec4 facade;
attribute vec2 plot;
varying vec4 vGlass;
varying vec4 vCoord;
varying vec4 vParams;
varying vec4 vSpace;
varying vec3 vNormal;
void main(){
  vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));

  vec3 w=(instanceMatrix*vec4(position,1.)).xyz;
  w.y=(w.y+6.5)*squeeze(plot)-6.5;
  vec4 mv=modelViewMatrix*vec4(w,1.);
  gl_Position=projectionMatrix*mv;
  float floors=max(1.,floor(.5+dims.y*(4.54+facade.y*1.52)));
  float offices=max(2.,floor(.5+(dims.x+dims.z)*(.5*(7.5+facade.z*4.))));
  vec2 pane=vec2(uv.x*offices,uv.y*floors);
  vGlass=vec4(pane,position.xz);
  vCoord=vec4(uv,dims.y,normal.y);
  vParams=facade;
  vSpace=vec4(w,-mv.z);
  vNormal=mat3(instanceMatrix)*normal/dot(dims,abs(normal));
}
`

const glass =
  fog +
  `
uniform sampler2D atlas;
varying vec4 vGlass;
varying vec4 vCoord;
varying vec4 vParams;
varying vec4 vSpace;
varying vec3 vNormal;
void main(){
  float seed=vParams.x;
  float variant=vParams.y;
  float style=vParams.w;
  vec3 n=normalize(vNormal);
  vec3 view=normalize(cameraPosition-vSpace.xyz);
  float sun=dot(n,vec3(-.72,.38,.48))*.5+.5;
  vec2 key=floor(vec2(seed*64.,variant*64.));
  float fr=1.-abs(dot(n,view));
  vec3 col;
  if(style<-.5){
    float gleam=sun*.73+fr*.27;
    col=style < -3.5 ? vec3(.34,.54,.73)*(.5+seed):
        style < -2.5 ? vec3(1.,.76,.49)*(.42+seed*.63):
        style < -1.5 ? vec3(.095,.137,.185)*(.55+.97*gleam):
        vec3(.033,.052,.082)*(.68+gleam);
  }else if(vCoord.w>.5){
    vec2 dist=abs(vCoord.xy-.5);
    float edge=max(dist.x,dist.y);
    float lip=smoothstep(.459,.483,edge);
    float roof=texture2D(atlas,(vCoord.xy*19.+key)/64.).g;
    col=vec3(.064,.089,.129)*(.75+roof*.35+seed*.6);
    col+=vec3(.088,.13,.16)*lip;
  }else{
    vec2 cell=vGlass.xy;
    vec3 pane=texture2D(atlas,(cell+key)/64.).rgb;
    float interval=abs(fract(cell.y*.083333)-.5);
    float belt=smoothstep(.414,.449,interval);
    float frame=abs(fract(cell.x*.25)-.5);
    float vertical=smoothstep(.421,.481,frame);
    float column=abs(fract(cell.x*.115+.08*seed)-.5);
    float strut=smoothstep(.428,.486,column);
    float corner=smoothstep(.396,.49,min(abs(vGlass.z),abs(vGlass.w)));
    float sky=smoothstep(-5.3,8.,vSpace.y);
    float floorMask=1.-smoothstep(.06,.12,min(1.-vCoord.y,vCoord.y));
    float veil=.5+.5*sin(cell.x*.22+seed*80.);
    vec3 glaze=vec3(.022,.046,.078)*(.7+sun*.75+sky*.46+fr*fr);
    vec3 rim=vec3(.107,.216,.33)*(fr*.47+veil*.16+.17)*(.32+sky*.75);
    vec3 base=glaze+rim;
    float emission=.31+variant*.84;
    float shade=1.;
    if(style<.5){
      shade=1.-.77*max(corner,strut);
      base+=.61*glaze*vertical;
    }else if(style<1.5){
      shade=1.-max(belt*.93,vertical*.42);
      base+=belt*glaze*.55;
    }else if(style<2.5){
      shade=1.-.8*max(corner,vertical);
      base+=strut*(glaze+.37*rim);
    }else{
      shade=.77-.63*max(strut,belt);
      base+=.5*glaze*strut;
    }
    float grad=(.48+.52*sky)*(1.-floorMask*.42);
    vec3 tint=mix(vec3(.61,.86,1.04),vec3(1.43,.88,.44),smoothstep(.23,.77,vParams.z));
    col=base*grad+pane*shade*tint*emission*(.64+.43*sky);
    if(xray>.0){
      col+=xray*(vec3(.08,.27,.39)*max(corner,floorMask*.65));
    }
  }
  vec3 ray=normalize(vSpace.xyz-cameraPosition);
  vec3 west=normalize(vec3(.259,-.152,-1.));
  float glare=max(0.,dot(ray,west));
  float distanceFade=smoothstep(20.,54.,vSpace.w);
  float reflected=max(0.,dot(reflect(ray,n),normalize(vec3(.51,-.14,.86))));
  float glaze=pow(reflected,38.)*smoothstep(-2.,12.,vSpace.y);
  vec3 city=haze(col,vSpace.w,vSpace.y);
  city+=vec3(1.,.51,.22)*(1.-xray)*(.25*glaze+distanceFade*(.43*pow(glare,46.)+.37*pow(glare,265.)));
  gl_FragColor=vec4(city,1.);
}
`

type Segment = {
  plotX: number
  plotZ: number
  x: number
  y: number
  z: number
  w: number
  h: number
  d: number
  a: number
  seed: number
  variant: number
  warmth: number
  style: number
}
const plan = 3.25,
  base = -6.5
function layout(random: () => number, low: boolean) {
  const sections: Segment[][] = [[], [], []]
  const beacons: number[] = []
  const row = low ? 14 : 20
  const gap = plan
  for (let i = -row; i < row; i++)
    for (let j = -row; j < row; j++) {
      const x = (i + 0.5) * gap,
        z = (j + 0.5) * gap,
        r = Math.hypot(x, z)
      if (r > row * gap || r < 4) continue
      const outer = r > 39,
        close = r < 27
      const avenue = Math.abs(x) < 3.8
      const tall = r >= 13
      const special = [
        [-4, -3],
        [3, -4],
        [-6, -6],
        [5, -5],
        [-3, -7],
        [2, -8],
        [-1, -10],
        [1, -10],
        [-5, 0],
        [4, 0],
      ].findIndex(([u, v]) => i === u && j === v)
      const hero = special !== -1
      if (!hero && random() < 0.14 && tall) continue
      let height = tall ? 1.97 + Math.pow(random(), 1.7) * (outer ? 9.5 : 10.45) : 1 + random() * 3.7
      if (avenue && tall) height *= 0.82
      if (hero) height = [13.76, 11.7, 14.66, 15.92, 12.3, 11.6, 8.35, 9.56, 9.3, 9.27][special]
      else if (tall && r < 19) height *= 0.81
      if (!tall && r < 9.5) height *= 0.78
      const w = hero ? 2.36 : 1.04 + random() * 1.49
      const d = hero ? 2.24 : 1.34 + random() * 1.23
      const x0 = x + (random() - 0.5) * (2.68 - w),
        z0 = z + (random() - 0.5) * (2.65 - d)
      // A lower visual corridor across the river behind the suspended core.
      if (!hero && tall) {
        const throat = Math.min(1, Math.abs(x) / 17)
        const farFall = Math.max(0, Math.min(1, (r - 26) / 25))
        height *= 1 - farFall * 0.33 * (1 - throat * 0.6) - 0.23 * (1 - throat)
      }
      const geometry = hero
        ? [0, 1, 1, 2, 0, 2, 1, 0, 0, 2][special]
        : random() < 0.078
          ? 2
          : random() > 0.55
            ? 1
            : 0
      const angle =
        Math.PI *
        (hero ? (special % 2 === 0 ? 0.108 : -0.099) : random() < 0.14 ? (random() - 0.5) * 0.23 : 0)
      const seed = random(),
        variant = hero ? 0.78 : random(),
        warmth = random()
      const style = Math.floor(random() * 4)
      function part(
        y: number,
        width: number,
        h: number,
        depth: number,
        finish = style,
        side = 0,
        fwd = 0,
        skin = geometry,
      ) {
        const X = x0 + side * Math.cos(angle) + fwd * Math.sin(angle)
        const Z = z0 - side * Math.sin(angle) + fwd * Math.cos(angle)
        sections[skin].push({
          plotX: x0,
          plotZ: z0,
          x: X,
          y: base + y,
          z: Z,
          w: width,
          d: depth,
          h,
          a: angle,
          seed,
          variant,
          warmth,
          style: finish,
        })
      }
      const led = random() < 0.35 ? -3 : -4
      if (outer || (low && !close)) {
        part(0, w, height, d)
        if (height > 8.5) part(height - 0.15, w + 0.03, 0.045, d + 0.03, led)
        continue
      }
      const podium = height * 0.19
      const tiers = height > 10 ? 3 : height > 6 ? 2 : 1
      const taper = geometry === 2 ? 0.71 : hero ? 0.85 : 0.78 + random() * 0.16
      let y = 0,
        roofW = w,
        roofD = d
      for (let n = 0; n < tiers; n++) {
        const end =
          tiers === 1
            ? height
            : n === 0
              ? height * (0.38 + seed * 0.28)
              : n === tiers - 1
                ? height
                : height * 0.84
        part(y, roofW, end - y, roofD)
        if (height > 6.4 || hero) {
          part(end - 0.122, roofW + 0.032, 0.125, roofD + 0.032, -2)
          if ((hero || seed > 0.65) && n === tiers - 1)
            part(end - 0.181, roofW + 0.029, 0.051, roofD + 0.029, led)
          if ((hero || seed < 0.48) && geometry !== 2 && close) {
            const half = roofW * (geometry === 0 ? 0.403 : 0.286)
            for (const s of [-1, 1]) {
              part(y, 0.085, end - y, roofD + 0.063, -2, half * s, 0, 0)
              if (hero && special !== 6 && n === 0 && s === 1)
                part(y + podium, 0.027, end - y - podium - 0.31, roofD + 0.09, led, half * s, 0, 0)
            }
          }
        }
        y = end
        if (n !== tiers - 1) {
          roofW *= taper
          roofD *= taper
        }
      }
      if (!outer && r > 9) part(0.02, Math.min(w + 0.82, 2.77), podium, Math.min(d + 0.53, 2.77), 1, 0, 0, 0)
      // Roof servicing: setback cores, louvres and stairwells
      if (!low || hero || height > 5) {
        const top = random() * 0.33 + 0.09
        part(height, roofW * 0.59, top, roofD * 0.56, -1)
        if (close) {
          for (let k = 0; k < (low ? 1 : 4); k++) {
            part(height + top, 0.067, 0.039, roofD * 0.34, -2, (k - 1.5) * 0.12, 0.033, 0)
          }
          part(height, roofW * 0.25, 0.117, roofD * 0.15, -2, -roofW * 0.14, roofD * 0.352, 0)
        }
        if (hero || (height > 8.1 && random() < 0.54)) {
          const spire = (special === 4 ? 3.5 : hero ? 1.65 : 1.05) * (0.55 + 0.55 * random())
          part(height + top, roofW * 0.22, spire * 0.25, roofD * 0.23, -2)
          part(height + top, 0.049, spire, 0.049, -1)
          if (hero) part(height + top, 0.029, 0.68 * spire, 0.029, -2, 0.183)
          beacons.push(x0, base + height + top + spire, z0)
        }
      }
      if (hero && special === 4) {
        part(height - 1.6, roofW * 1.12, 1.84, roofD * 1.11, -2)
        part(height - 0.97, roofW * 1.14, 0.77, roofD * 1.13, 0)
        for (let e = 0; e < 3; e++) {
          const w0 = roofW * (0.76 - 0.19 * e)
          part(height + 0.21 + e * 0.49, w0, 0.496, w0, -2)
          part(height + 0.21 + e * 0.49, w0 * 1.02, 0.054, w0 * 1.02, -4)
        }
      }
      // varied building crowns
      if (hero && special !== 4 && geometry !== 2) {
        const cap = height - 0.11
        for (const s of [-1, 1]) {
          part(cap, 0.125, 0.79, roofD * 0.58, -2, roofW * s * 0.404)
          part(cap, 0.032, 0.64, roofD * 0.59, led, roofW * s * 0.404)
        }
        if (special % 2 === 0) part(cap + 0.67, roofW * 0.91, 0.15, roofD * 0.61, -1)
      }
    }
  return { sections, beacons }
}

const streets =
  fog +
  `
varying vec3 vSurface;
float lane(float x,float w){return w*w/(x*x+w*w);}
float strip(float x){return abs(fract(x+.5)-.5);}
vec3 traffic(vec2 p){
  float block=floor(p.x/3.25+.5);
  float road=p.x-3.25*block;
  float speed=.36+fract(block*.5541)*.86;
  float run=p.y+time*speed*sign(road);
  float t=strip(run*.57+block);
  float car=lane(t,.042)+lane(t,.096)*.45;
  float busy=lane(abs(road)-.133,.033);
  float reflection=lane(abs(road)-.16,.135);
  vec3 headlights=mix(vec3(.86,.165,.044),vec3(.69,.85,1.),step(.0,road));
  vec3 streetlamp=vec3(.98,.57,.29);
  float lamp=lane(abs(road)-.35,.035)*lane(strip(p.y*.78),.062);
  lamp+=lane(abs(road)-.37,.17)*lane(strip(p.y*.78),.087)*.24;
  vec3 body=vec3(.032,.05,.083);
  body+=vec3(.079,.11,.13)*lane(abs(road)-.36,.026);
  body+=vec3(.34,.32,.28)*lane(road,.012)*step(.3,fract(p.y*4.8));
  body+=headlights*car*(busy*.79+reflection*.11)+streetlamp*lamp;
  return body;
}
void main(){
  vec2 p=vSurface.xz;
  float d=distance(cameraPosition,vSurface);
  vec3 col=traffic(p)+traffic(p.yx);
  float shadow=smoothstep(.35,1.3,min(strip(p.x/3.25),strip(p.y/3.25))*3.25);
  col*=1.-shadow*.76;
  col*=.47+.53*smoothstep(3.,11.,length(p));
  gl_FragColor=vec4(haze(col,d,-6.5),1.-smoothstep(41.,62.,length(p)));
}
`

export function city(low: boolean) {
  let seed = 381455
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const group = new T.Group()
  group.name = 'Metropolis'
  const { sections, beacons } = layout(random, low)
  const atlas = officeWindows(random, low)
  const time = { value: 0 },
    xray = { value: 0 }
  const skin = new T.ShaderMaterial({
    vertexShader: elevation,
    fragmentShader: glass,
    toneMapped: false,
    uniforms: { atlas: { value: atlas }, time, xray },
  })
  const buildings = sections.map((array, i) => {
    const shape = profile(i === 2, i === 0 ? 0.033 : 0.17)
    const towers = new T.InstancedMesh(shape, skin, array.length)
    const m = new T.Object3D()
    const info = new Float32Array(array.length * 4),
      origin = new Float32Array(array.length * 2)
    array.forEach((unit, j) => {
      m.position.set(unit.x, unit.y, unit.z)
      m.scale.set(unit.w, unit.h, unit.d)
      m.rotation.y = unit.a
      m.updateMatrix()
      towers.setMatrixAt(j, m.matrix)
      origin.set([unit.plotX, unit.plotZ], 2 * j)
      info.set([unit.seed, unit.variant, unit.warmth, unit.style], j * 4)
    })
    shape.setAttribute('plot', new T.InstancedBufferAttribute(origin, 2))
    shape.setAttribute('facade', new T.InstancedBufferAttribute(info, 4))
    group.add(towers)
    return towers
  })

  const lamps = new T.BufferGeometry()
  lamps.setAttribute('position', new T.Float32BufferAttribute(beacons, 3))
  const lights = new T.Points(
    lamps,
    new T.ShaderMaterial({
      uniforms: { time, xray },
      toneMapped: false,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      vertexShader:
        fog +
        `
    varying float power;
    void main(){
      vec3 pos=position.xyz;
      pos.y=(pos.y+6.5)*squeeze(pos.xz)-6.5;
      vec4 mv=modelViewMatrix*vec4(pos,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp(463./max(-mv.z,2.),4.,24.);
      power=(.51+.49*pow(.5+.5*cos(time*2.85+pos.x),10.))*(1.-xray);
    }`,
      fragmentShader: `
    varying float power;
    void main(){
      float r=length(gl_PointCoord-.5);
      float halo=exp(-r*8.)*.99+exp(-r*r*294.)*1.24;
      gl_FragColor=vec4(1.,.142,.055,halo*power);
    }`,
    }),
  )
  group.add(lights)
  const floor = new T.Mesh(
    new T.PlaneGeometry(126, 126).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: { xray, time },
      toneMapped: false,
      transparent: true,
      depthWrite: false,
      vertexShader: `
    varying vec3 vSurface;
    void main(){
      vSurface=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(vSurface,1.);
    }`,
      fragmentShader: streets,
    }),
  )
  floor.position.y = base
  floor.renderOrder = -5
  const road = viaduct(time, xray, low)
  group.add(floor, road)
  return {
    group,
    update(t: number, blueprint: number) {
      time.value = t
      xray.value = blueprint
    },
    dispose() {
      group.removeFromParent()
      buildings.forEach((t) => {
        t.geometry.dispose()
        t.dispose()
      })
      skin.dispose()
      atlas.dispose()
      lamps.dispose()
      lights.material.dispose()
      floor.geometry.dispose()
      floor.material.dispose()
      road.geometry.dispose()
      road.material.dispose()
      group.clear()
    },
  }
}

// An elevated ring road feeds the districts. Long-exposure traffic bands
// move in opposite directions and stay below the orchestration platform.
function viaduct(time: { value: number }, xray: { value: number }, low: boolean) {
  const pos: number[] = [],
    indices: number[] = [],
    uv: number[] = []
  const edges = [
    [-0.322, -0.23],
    [-0.322, 0.046],
    [-0.29, 0.046],
    [-0.29, 0],
    [0.29, 0],
    [0.29, 0.046],
    [0.322, 0.046],
    [0.322, -0.23],
  ]
  const steps = low ? 8 : 18
  let path = 0,
    lastX = 0,
    lastZ = 0
  const side = (x: number, z: number, dx: number, dz: number) => {
    const start = pos.length / 3,
      n = edges.length
    if (start > 0) path += Math.hypot(x - lastX, z - lastZ)
    for (const [w, h] of edges) {
      pos.push(x + dx * w, -2.61 + h, z + dz * w)
      uv.push(path, w)
    }
    if (start)
      for (let k = 0; k < n - 1; k++) {
        const i = start + k
        indices.push(i - n, i - n + 1, i, i, i - n + 1, i + 1)
      }
    lastX = x
    lastZ = z
  }
  for (let corner = 0; corner <= 4; corner++) {
    const x = corner === 2 || corner === 3 ? -6.5 : 6.5
    const z = corner === 1 || corner === 2 ? -6.5 : 6.5
    for (let i = 0; i <= (corner === 4 ? 0 : steps); i++) {
      const a = (corner + i / steps) * Math.PI * 0.5,
        dx = Math.sin(a),
        dz = Math.cos(a)
      side(x + 3.25 * dx, z + 3.25 * dz, dx, dz)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  return new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms: { time, xray },
      toneMapped: false,
      side: T.DoubleSide,
      vertexShader: `
    varying vec4 vRoad;
    void main(){
      vec4 mv=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*mv;
      vRoad=vec4(uv,position.y+2.61,-mv.z);
    }`,
      fragmentShader:
        fog +
        `
    varying vec4 vRoad;
    float unit(float delta,float radius){return radius*radius/(radius*radius+delta*delta);}
    void main(){
      float r=vRoad.x, offset=vRoad.y, h=vRoad.z;
      float lane=abs(offset);
      vec3 color=vec3(.025,.038,.06);
      if(h>=0.){
        float dist=abs(fract(r*.77)-.5);
        float speed=r*.29-time*sign(offset)*.535;
        float vehicle=abs(fract(speed)-.5);
        float trail=unit(vehicle,.02)+unit(vehicle,.046)*.28;
        float intensity=.31+.62*unit(abs(fract(.54*speed)-.5),.34);
        vec3 lamp=offset>0.?vec3(.69,.85,.98):vec3(.97,.28,.053);
        lamp*=intensity;
        color+=lamp*trail*(unit(lane-.125,.017)+unit(lane-.125,.088)*.31);
        color+=vec3(.082,.104,.124)*unit(lane,.014)*step(.18,dist);
        color+=vec3(.21,.117,.054)*unit(lane-.25,.02);
        color+=vec3(.059,.086,.099)*step(.29,lane);
      }else{
        float bridge=abs(fract(r*1.04)-.5);
        color+=vec3(.072,.099,.111)*unit(h+.013,.031);
        color+=vec3(.69,.37,.11)*unit(h+.041,.018)*unit(bridge,.057);
      }
      gl_FragColor=vec4(haze(color,vRoad.w,-2.61),1.);
    }`,
    }),
  )
}
