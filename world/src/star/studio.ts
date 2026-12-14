import * as T from 'three'
import { binary } from './binary'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'

// Emitters in metres, local to the reflection probe at the centre of the turntable.
// Softbox strips should follow the shoulder line while leaving a dark band in the doors.
const panels = [
  // centre X Y Z, width, height, radiance
  [0, 4.7, 1.9, 8, 0.35, 9],
  [0, 4.7, -1.9, 8, 0.35, 9],
  [0, 2.1, 5, 8, 0.21, 7],
  [0, 2.1, -5, 8, 0.21, 7],
  [0, 0.38, -6, 9, 0.09, 3],
  [-3.9, 3.8, 0.4, 4, 0.28, 10],
  [4.1, 3.5, 0, 6, 0.42, 10],
  [5.1, 0.2, 2.3, 0.32, 3, 3],
  [-5.1, 1, -2, 0.34, 4, 4],
  [2.4, -1.15, 5, 4, 0.32, 1],
  [5.4, 1.72, 0.8, 4.2, 0.17, 6.6],
  [4.1, -0.38, 4, 4, 0.105, 4],
  [-5.9, 1.5, -1.2, 6, 0.12, 7],
].map(([x, y, z, w, h, power]) => {
  const n = new T.Vector3(x, y, z),
    d = n.length()
  n.normalize()
  const u = new T.Vector3(n.z, 0, -n.x).normalize().multiplyScalar((2 * d) / w)
  const v = new T.Vector3()
    .crossVectors(n, u)
    .normalize()
    .multiplyScalar((2 * d) / h)
  return { n, u, v, power }
})

// Accumulate radiance once in linear space before the renderer prefilters the probe.
function expose(hdr: T.DataTexture) {
  const { width: w, height: h, data } = hdr.image
  const luminance = data as unknown as Uint16Array
  const dir = new T.Vector3(),
    { fromHalfFloat, toHalfFloat } = T.DataUtils
  for (let y = 0; y < h; y++) {
    const phi = ((y + 0.5) * Math.PI) / h
    const dy = Math.cos(phi),
      r = Math.sin(phi)
    const flag = 0.115 + 0.23 * T.MathUtils.smoothstep(dy, -0.25, 0.25)
    for (let x = 0; x < w; x++) {
      const theta = ((x + 0.5) / w - 0.5) * Math.PI * 2
      dir.set(r * Math.cos(theta), dy, r * Math.sin(theta))
      let flux = 0
      for (const { n, u, v, power } of panels) {
        const f = dir.dot(n)
        if (f <= 0 || Math.abs(dir.dot(v)) > f || Math.abs(dir.dot(u)) > f) continue
        flux += power
      }
      for (let k = 0; k < 3; k++) {
        const i = (y * w + x) * 4 + k
        luminance[i] = toHalfFloat(
          fromHalfFloat(luminance[i]) * flag + flux * (k === 0 ? 1 : k === 1 ? 0.964 : 0.912),
        )
      }
    }
  }
}

export function studioRig(scene: T.Scene, ready: () => void, refresh: () => void) {
  let alive = true
  const request = new AbortController()
  let hdr: T.DataTexture | undefined
  void binary('/star/g05/studio.hdr', request.signal)
    .then((buffer) => {
      if (!alive) return
      hdr = new HDRLoader().createDataTexture(buffer)
      expose(hdr)
      hdr.mapping = T.EquirectangularReflectionMapping
      scene.environment = hdr
      scene.environmentIntensity = 0.84
    })
    .catch(() => { /* Keep the fallback lights when the probe is unavailable. */ })
    .finally(() => {
      if (alive) ready()
    })

  // A separate cylindrical projection keeps hangar verticals upright through an orbit.
  const pano = new T.TextureLoader().load('/star/hangar.webp', (texture) => {
    if (!alive) {
      texture.dispose()
      return
    }
    texture.colorSpace = T.SRGBColorSpace
    texture.wrapS = T.RepeatWrapping
    const mat = new T.ShaderMaterial({
      uniforms: { pano: { value: texture } },
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 ray;
       void main(){
         ray=position;
         gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*ray,1.);
       }`,
      fragmentShader: `varying vec3 ray; uniform sampler2D pano;
       void main(){
         vec3 d=normalize(ray);
         float a=atan(d.z,d.x)+.78;
         float u=.952+a*.159155+.148*sin(2.*a);
         float v=.501+asin(d.y)*.782;
         vec3 col=texture2D(pano,vec2(u,max(.035,v))).rgb;
         col*=vec3(.35,.34,.335)*smoothstep(-.25,.45,v);
         gl_FragColor=vec4(col+vec3(.002,.003,.004),1.);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
       }`,
    })
    const room = new T.Mesh(new T.SphereGeometry(80, 48, 32), mat)
    room.frustumCulled = false
    room.renderOrder = -2
    scene.add(room)
    refresh()
  })
  return () => {
    alive = false
    request.abort()
    hdr?.dispose()
    pano.dispose()
  }
}

// A single downsampled planar reflection. Only the BMW and studio lights share layer 1.
// Project from below the turntable and filter mip levels to simulate satin steel.
export function brushedReflection(scene: T.Scene, renderer: T.WebGLRenderer) {
  const mirrored = new T.PerspectiveCamera()
  const target = new T.WebGLRenderTarget(512, 320, {
    generateMipmaps: true,
    minFilter: T.LinearMipMapLinearFilter,
    depthBuffer: true,
  })
  const clip = new T.Matrix4()
  const mat = new T.ShaderMaterial({
    uniforms: { reflection: { value: target.texture }, mirror: { value: clip } },
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec4 projected;
    uniform mat4 mirror;
    void main(){
      projected=mirror*modelMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `varying vec4 projected;
    uniform sampler2D reflection;
    void main(){
      vec2 uv=projected.xy/projected.w*.5+.5;
      vec2 edge=smoothstep(vec2(0.),vec2(.045),min(uv,1.-uv));
      vec4 c=texture2D(reflection,uv,2.1);
      gl_FragColor=vec4(c.rgb/max(c.a,.04),c.a*edge.x*edge.y*.182);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  const film = new T.Mesh(new T.CircleGeometry(3.51, 96), mat)
  film.position.y = 0.001
  film.rotation.x = -Math.PI / 2
  film.renderOrder = -2
  scene.add(film)
  const look = new T.Vector3()
  scene.traverse((n) => {
    if (n instanceof T.Light) n.layers.enable(1)
  })
  return {
    update(camera: T.PerspectiveCamera, focus: T.Vector3, show: boolean) {
      film.visible = show
      if (!show) return
      mirrored.copy(camera)
      mirrored.layers.set(1)
      mirrored.position.y *= -1
      look.copy(focus)
      look.y *= -1
      mirrored.lookAt(look)
      mirrored.updateMatrixWorld()
      clip.multiplyMatrices(mirrored.projectionMatrix, mirrored.matrixWorldInverse)
      const previous = scene.background
      scene.background = null
      renderer.setClearColor(0, 0)
      renderer.setRenderTarget(target)
      renderer.render(scene, mirrored)
      renderer.setRenderTarget(null)
      renderer.setClearColor(0, 1)
      scene.background = previous
    },
    dispose() {
      target.dispose()
    },
  }
}
