import * as T from 'three'

// A tileable cut-stone albedo, built once. A single bitmap serves both the
// formed concrete and the diffusion/roughness term of the polished floor.
export function stoneMap(low: boolean) {
  const N = low ? 256 : 512,
    c = document.createElement('canvas')
  c.width = c.height = N
  const g = c.getContext('2d')!
  let seed = 3819
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const d = g.createImageData(N, N)
  const layers = new Float32Array(N * N)
  const octave = (nx: number, ny: number, weight: number) => {
    const field = new Float32Array(nx * ny).map(() => rand() - 0.5)
    for (let y = 0; y < N; y++) {
      const Y = (y * ny) / N,
        iy = Math.floor(Y),
        dy = Y - iy
      const top = iy * nx,
        bottom = ((iy + 1) % ny) * nx
      for (let x = 0; x < N; x++) {
        const X = (x * nx) / N,
          ix = Math.floor(X),
          jx = (ix + 1) % nx,
          dx = X - ix
        const a = field[top + ix] * (1 - dx) + field[top + jx] * dx
        const b = field[bottom + ix] * (1 - dx) + field[bottom + jx] * dx
        layers[y * N + x] += weight * (a + dy * (b - a))
      }
    }
  }
  octave(4, 4, 30)
  octave(13, 13, 28)
  octave(39, 39, 19)
  octave(128, 128, 26)
  octave(64, 3, 16)
  octave(224, 11, 15)
  for (let i = 0; i < layers.length; i++) {
    const n = 202 + layers[i] + (rand() - 0.5) * 53 - (rand() < 0.031 ? rand() * 80 : 0)
    d.data[4 * i] = n
    d.data[4 * i + 1] = n
    d.data[4 * i + 2] = n
    d.data[4 * i + 3] = 255
  }
  g.putImageData(d, 0, 0)
  for (let i = 0; i < 1100; i++) {
    const x = rand() * N,
      y = rand() * N,
      r = (rand() ** 3 * N) / 320 + 0.15
    g.fillStyle = 'rgba(255,255,255,.55)'
    g.beginPath()
    g.ellipse(x, y + r * 0.5, r, r * 0.86, 0, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = 'rgba(46,45,43,.48)'
    g.beginPath()
    g.ellipse(x, y, r, r * 0.86, 0, 0, Math.PI * 2)
    g.fill()
  }
  const tx = new T.CanvasTexture(c)
  tx.wrapS = tx.wrapT = T.RepeatWrapping
  tx.colorSpace = T.SRGBColorSpace
  tx.anisotropy = low ? 2 : 6
  return tx
}

export function printMap() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 1024
  const g = c.getContext('2d')!
  g.fillStyle = '#fff'
  g.textBaseline = 'top'
  for (let i = 0; i < 4; i++) {
    const x = (i % 2) * 512,
      y = (i >> 1) * 512
    g.fillStyle = '#fff'
    g.font = '500 37px monospace'
    g.fillText('B E R N E C K I', x + 28, y + 4)
    g.fillRect(x + 29, y + 65, 448, 2)
    g.fillRect(x + 29, y + 66, 123, 6)
    g.font = 'bold 356px Arial'
    g.fillText('0' + [6, 1, 3, 5][i], x + 14, y + 85)
    g.font = '500 32px monospace'
    g.fillText(['', 'EXHIBITION', 'TECHNOLOGY DNA', 'CODE OBSERVATORY'][i], x + 29, y + 443)
    g.beginPath()
    g.moveTo(x + 469, y + 23)
    g.lineTo(x + 411, y + 23)
    g.moveTo(x + 453, y + 7)
    g.lineTo(x + 469, y + 23)
    g.lineTo(x + 453, y + 39)
    g.strokeStyle = 'white'
    g.lineWidth = 4
    g.stroke()
  }
  const tx = new T.CanvasTexture(c)
  tx.colorSpace = T.SRGBColorSpace
  tx.anisotropy = 8
  return tx
}

export function wallWashMap() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const g = c.getContext('2d')!
  const glow = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  glow.addColorStop(0, 'rgba(255,255,255,1)')
  glow.addColorStop(0.24, 'rgba(255,255,255,.76)')
  glow.addColorStop(0.6, 'rgba(255,255,255,.2)')
  glow.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = glow
  g.fillRect(0, 0, 128, 128)
  const tx = new T.CanvasTexture(c)
  tx.colorSpace = T.SRGBColorSpace
  return tx
}

// The plan is radial. Intersect reflected rays with the actual light-band
// elevations, using a rough footprint instead of a second scene render.
export function tileFloor(map: T.Texture, low: boolean, printing: T.Texture) {
  return new T.ShaderMaterial({
    uniforms: { stone: { value: map }, liftPrint: { value: printing } },
    vertexShader: `
    varying vec3 vSurface;
    void main() {
      vec4 p=modelMatrix*vec4(position,1.);
      vSurface=p.xyz;
      gl_Position=projectionMatrix*viewMatrix*p;
    }
  `,
    fragmentShader: `
   varying vec3 vSurface;
   uniform sampler2D stone,liftPrint;

   vec2 arcHit(vec2 o,vec2 v,float radius){
    float b=dot(o,v);
    float t=sqrt(max(b*b+radius*radius-dot(o,o),.0001))-b;
    vec2 p=o+v*t;
    return vec2(atan(p.x,-p.y+.00001)+.4134,t);
   }
   float pin(float v,float w){return 1./(1.+v*v/(w*w));}
   float lines(float x){return abs(fract(x+.5)-.5);}
   float balcony(float a){return 11.9+1.5*sin(a*3.+1.1)+.46*cos(a*5.);}
   void main(){
    vec2 ground=vSurface.xz;
    float r=length(ground);
    vec3 dir=normalize(vSurface-cameraPosition);
    float height=max(.001,length(dir.xz));
    vec2 rd=dir.xz/height;
    float slope=-dir.y/height;
    vec2 uv=mat2(.9157,.4018,-.4018,.9157)*ground;
    float n=texture2D(stone,uv*.45).r-.59;
    float grain=texture2D(stone,uv*1.72).r-.59;
    float blur=n*.125+grain*.09;
    vec2 shell=arcHit(ground,rd,17.4);
    float a=shell.x+blur*.065;
    float h=shell.y*slope-2.85+blur*4.;
    float incidence=smoothstep(.02,.84,height);
    float ribs=lines(a*1.9098593+.5);
    float slits=lines(a*3.81971863);
    float glass=pin(ribs,.08)*.26+pin(ribs,.039)*.23;
    float opening=(1.-smoothstep(7.,10.,h))*smoothstep(-2.85,-.7,h);
    vec3 back=vec3(.11,.119,.122);
    back+=vec3(.71,.84,.96)*glass*opening;
    back+=vec3(1.,.79,.55)*pin(slits,.034)*opening*.32;
    back+=vec3(.4,.42,.45)*pin(h-5.3,1.)*.45;
    vec2 hit=arcHit(ground,rd,11.9);
    float ang=hit.x;
    float side=hit.y+(balcony(ang)-11.9);
    float gallery=side*slope-2.85+blur*2.7;
    vec3 warm=vec3(1.,.83,.63);
    float band=gallery-1.42;
    back*=1.-pin(band,.44)*.63;
    back+=warm*(pin(band,.10)*.29+pin(band,.29)*.15);
    back+=vec3(.29,.32,.34)*pin(band-.95,.12)*.29;
    float downlights=lines(1.9098593*ang+.5);
    back+=warm*pin(downlights,.053)*pin(gallery-1.,2.)*.52;
    back*=1.-smoothstep(8.,16.,gallery)*.84;
    ${
      low
        ? ''
        : `
    // Register the markings of each lift core in the same footprint. A heavily
    // filtered atlas and broad microfacet scatter keep the lettering subdued.
    vec2 pilot=arcHit(ground,rd,10.05);
    float bayNo=floor((pilot.x+.857)*.63661977+.5);
    float right=mod(bayNo,2.);
    float theta=-1.2704+bayNo*1.57079633+.164*right;
    vec2 normal=vec2(sin(theta),-cos(theta));
    float reach=(10.05+.6*right-dot(normal,ground))/max(.05,dot(normal,rd));
    vec2 at=ground+rd*reach;
    float u=dot(at,vec2(-normal.y,normal.x))+blur*1.15;
    float v=reach*slope-2.85+blur*4.;
    float core=(1.-smoothstep(2.08,2.55,abs(u)))*(1.-smoothstep(4.,6.,v))*smoothstep(-.1,.2,reach);
    float top=.5-floor(mod(bayNo,4.)*.5)*.5;
    vec2 atlas=vec2(right*.5,top)+clamp((vec2(u,v)+vec2(1.58,1.38))/6.32,.003,.497);
    float letters=textureLod(liftPrint,atlas,3.4).a;
    vec3 shaft=vec3(.118,.115,.114)+warm*(letters*.152+pin(abs(u)-2.08,.136)*.66+pin(v+2.7,.26)*.55);
    back=mix(back,shaft,core);
    `
    }

    // Reflected silhouette of the raised central plinth.
    float delta=dot(-ground,rd);
    float under=length(ground+delta*rd);
    float shadow=1.-smoothstep(2.62,3.54,under);
    float local=pin((delta-2.)*slope-.25,1.35)*smoothstep(1.85,3.8,delta)*shadow;
    back*=1.-.84*local;
    // Narrow, silver-white on-axis rim reflected from the cantilever.
    back+=vec3(.57,.74,.77)*pin((delta-2.62)*slope-.4,.108)*local;
    float nearBase=max(0.,r-2.85);
    float along=atan(ground.x,-ground.y+.00001)+.4134;
    float wash=pin(r-11.2,2.4)*pin(lines(along*1.9098593+.5),.05);
    vec3 base=vec3(.103,.111,.117);
    base+=warm*(.18*wash+.04*pin(r-9.,2.8));
    base+=vec3(.047,.075,.09)*pin(nearBase-1.15,1.7);
    vec3 col=base+incidence*back*.55;
    col+=(n*.102+grain*.054)*vec3(.98,.95,.93);
    col*=.43+.57*smoothstep(-.19,1.34,nearBase);
    col+=vec3(.11,.23,.19)*pin(r-2.95,.169);
    col*=1.-smoothstep(13.45,17.48,r)*.7;
    // Large-format slab joints. Derivatives keep the bevel below one pixel at depth.
    vec2 cell=uv*.58+.5;
    vec2 joint=abs(fract(cell+.5)-.5);
    vec2 width=max(vec2(.0038),fwidth(cell));
    vec2 f=(1.-smoothstep(vec2(.0),width,joint))*.004/width;
    col*=1.-.56*max(f.x,f.y);
    col+=.048*max(f.x,f.y);
    ${
      low
        ? ''
        : `
    float seam=abs(r-6.82);
    col+=vec3(.26,.26,.23)*(1.-smoothstep(.0,.034,seam));
    col*=.95+.05*sin(dot(floor(cell+.5),vec2(368.141,448.53)));
    `
    }
    gl_FragColor=vec4(pow(max(col,vec3(.01)),vec3(2.2)),1.);
    #include <colorspace_fragment>
   }
  `,
    toneMapped: false,
  })
}
