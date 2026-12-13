import * as T from 'three'

// All decals are drawn locally, and reused across sectors.
function sheet(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) {
  const bitmap = document.createElement('canvas')
  bitmap.width = w
  bitmap.height = h
  paint(bitmap.getContext('2d')!)
  const map = new T.CanvasTexture(bitmap)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function stencils(low: boolean) {
  const N = low ? 128 : 256
  return sheet(N * 4, N * 4, (g) => {
    g.scale(N / 256, N / 256)
    for (let i = 0; i < 16; i++) {
      g.save()
      g.translate((i % 4) * 256, (i >> 2) * 256)
      g.fillStyle = '#192128'
      g.fillRect(0, 0, 256, 256)
      g.fillStyle = '#738189'
      g.fillRect(20, 18, 216, 3)
      g.font = '600 15px monospace'
      g.fillText('COMPUTE    /    BAY', 20, 46)
      g.font = 'bold 165px Arial'
      g.fillStyle = '#a1acae'
      g.fillText(String(i + 1).padStart(2, '0'), 20, 187, 211)
      g.fillStyle = '#52606a'
      for (let j = 0; j < 20; j++) g.fillRect(20 + 11 * j, 213, 3, 20)
      g.fillStyle = '#d4935c'
      g.fillRect(20, 213, 3 + 11 * (i % 5), 20)
      g.restore()
    }
  })
}
export function cabinet(low: boolean) {
  const N = low ? 128 : 256
  return sheet(N * 4, N * 4, (g) => {
    g.scale(N / 256, N / 256)
    for (let i = 0; i < 4; i++) {
      g.save()
      g.translate(i * 256, 0)
      g.fillStyle = '#080d11'
      g.fillRect(0, 0, 256, 1024)
      for (let j = 0; j < 24; j++) {
        const y = 4 + j * 42.3,
          hot = (j * 31 + i * 23) % 17
        g.fillStyle = hot % 3 ? '#28323c' : '#212b31'
        g.fillRect(6, y, 244, 36)
        g.fillStyle = '#4c575c'
        g.fillRect(6, y, 244, 2)
        g.fillStyle = '#10171c'
        g.fillRect(14, y + 3, 12, 30)
        g.fillRect(230, y + 3, 12, 30)
        g.fillRect(29, y + 7, 189, 22)
        g.fillStyle = '#727d81'
        for (const x of [18, 234]) for (const offset of [7, 24]) g.fillRect(x, y + offset, 3, 3)
        for (let x = 0; x < 30; x++) {
          g.fillStyle = x % 6 ? '#323b42' : '#515d60'
          g.fillRect(32 + 4 * x, y + 8, 2, 20)
        }
        for (let x = 0; x < 6; x++) {
          const mix = (x * 29 + hot * 11 + i * 3) % 23
          g.fillStyle = mix < 2 ? '#ffbf74' : mix < 5 ? '#bce3f4' : mix < 10 ? '#6299a1' : '#20343a'
          g.fillRect(164 + x * 9, y + 13, 5, 7)
        }
      }
      g.restore()
    }
  })
}
export function alloyGrain() {
  return sheet(256, 256, (g) => {
    let seed = 6729
    const hash = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296
    for (let y = 0; y < 256; y++) {
      let c = 190 + Math.round(hash() * 61)
      for (let x = 0; x < 256; x += 16) {
        let h = Math.round(c + hash() * 26 - 13)
        g.fillStyle = 'rgb(' + h + ',' + h + ',' + h + ')'
        g.fillRect(x, y, 16, 1)
      }
    }
  })
}
export function lens() {
  return sheet(64, 256, (g) => {
    const l = g.createLinearGradient(0, 0, 64, 0)
    ;['#ffffff00', '#ffffff18', '#ffffff44', '#ffffffb0', '#ffffff44', '#ffffff18', '#ffffff00'].forEach(
      (c, i) => l.addColorStop(i / 6, c),
    )
    g.fillStyle = l
    g.fillRect(0, 0, 64, 256)
    g.globalCompositeOperation = 'destination-in'
    const f = g.createLinearGradient(0, 0, 0, 256)
    f.addColorStop(0, '#fff0')
    f.addColorStop(0.22, '#fff')
    f.addColorStop(0.8, '#fff')
    f.addColorStop(1, '#fff0')
    g.fillStyle = f
    g.fillRect(0, 0, 64, 256)
  })
}

// Soft strip reflections on the floor, by ray intersection against the service gallery.
// Includes occlusion at the pedestal and diffuse light returned by the floating core.
export function deckMaterial(base: boolean, pulse: T.Vector3) {
  const material = new T.MeshStandardMaterial({
    color: base ? 0x3e474b : 0x363f47,
    roughness: base ? 0.34 : 0.46,
    metalness: base ? 0.64 : 0.43,
  })
  material.customProgramCacheKey = () => (base ? 'chamber-mount' : 'chamber-floor')
  material.onBeforeCompile = (shader) => {
    shader.uniforms.deckPower = { value: pulse }
    shader.vertexShader =
      'varying vec3 vBay;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n vBay=(modelMatrix*vec4(transformed,1.)).xyz;',
      )
    shader.fragmentShader =
      'varying vec3 vBay;uniform vec3 deckPower;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
     float r=length(vBay.xz);
     float a=atan(vBay.x, -vBay.z+.00001);
     vec3 toCam=normalize(cameraPosition-vBay);
     vec3 reflected=vec3(-toCam.x,toCam.y,-toCam.z);
     float aa=max(.00001,dot(reflected.xz,reflected.xz));
     float b=dot(vBay.xz,reflected.xz);
     float t=(sqrt(max(b*b+(289.-r*r)*aa,.00001))-b)/aa;
     vec3 mirror=vBay+reflected*t;
     float noise=fract(sin(dot(mod(floor(vBay.xz*vec2(125.,83.)),500.),vec2(47.3415,67.533)))*12133.47);
     float s=atan(mirror.x, -mirror.z+.0001)*2.546479+noise*.02;
     float band=abs(fract(s+.5)-.5);
     float sheen=exp(-19.*band)*.31+exp(-62.*band)*.57;
     float falloff=smoothstep(-3.,3.,mirror.y)*(1.-smoothstep(7.,15.,mirror.y));
     vec3 tint=mix(vec3(.86,.34,.075),vec3(.98,.095,.03),deckPower.y);
     float c=dot(-vBay,reflected);
     float center=length(vBay+c*reflected);
     float flame=exp(-.77*center*center)*smoothstep(0.,2.,c);
     float lightEnergy=.75+.48*deckPower.x;
     float angular=.9+.1*sin(a*12.+deckPower.z*.28);
     outgoingLight*=.92+.135*noise;
     outgoingLight/=1.+.95*dot(outgoingLight,vec3(.2126,.7152,.0722));
     outgoingLight+=vec3(.55,.65,.78)*sheen*falloff*(1.-toCam.y*.6)*.43;
     outgoingLight+=tint*lightEnergy*(angular*.74*flame+.15*exp(-.28*r*r));
     ${
       base
         ? `
       outgoingLight*=1.-smoothstep(1.69,2.1,r)*.6;
       outgoingLight+=tint*.08*exp(-16.*abs(r-1.48));
     `
         : `
       outgoingLight*=.19+.81*smoothstep(3.21,4.52,r);
       outgoingLight*=1.-smoothstep(13.,17.,r)*.92;
       float tile=abs(fract(a*7.639437+.5)-.5);
       float joint=abs(fract(r*.63+.5)-.5);
       float w=max(.012,fwidth(r));
       float u=max(.021,fwidth(a)*7.639437);
       float seam=max((1.-smoothstep(.0,u,tile))*.021/u,(1.-smoothstep(.0,w,joint))*.012/w);
       outgoingLight*=1.-.41*seam;
     `
     }
     #include <opaque_fragment>
   `,
      )
  }
  return material
}
