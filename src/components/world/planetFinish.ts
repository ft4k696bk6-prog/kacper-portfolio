import * as T from "three";

type Paint = (direction: T.Vector3, color: T.Color) => number;
const tau = Math.PI * 2;
const key = new T.Vector3(43, 55, 44).normalize();
const pixelChannel = (value: number) => Math.round(T.MathUtils.clamp(value, 0, 1) * 255);

/** Bake fine shore and ground detail once, then shade the planet in one pass. */
export function surfaceFinish(low: boolean, paint: Paint, waterColor: T.Color) {
  const width = low ? 512 : 1024;
  const height = width / 2;
  const texels = new Uint8Array(width * height * 4);
  const direction = new T.Vector3();
  const color = new T.Color();
  const longitude = Array.from({ length: width }, (_, x) => (x + .5) * tau / width);
  const cosines = longitude.map(angle => Math.cos(angle));
  const sines = longitude.map(angle => Math.sin(angle));
  for (let y = 0; y < height; y++) {
    const latitude = (1 - (y + .5) / height) * Math.PI;
    const spread = Math.sin(latitude);
    const up = Math.cos(latitude);
    for (let x = 0; x < width; x++) {
      direction.set(-cosines[x] * spread, up, sines[x] * spread);
      const water = paint(direction, color);
      // Direction-based variation stays continuous across the longitude seam and poles.
      const { x: nx, y: ny, z: nz } = direction;
      const weave = Math.sin(nx * 117 + ny * 63 + nz * 91) * Math.cos(nz * 109 - ny * 87);
      const flecks = Math.sin(nx * 241 - nz * 178) * Math.cos(ny * 192 + nz * 137);
      const wash = Math.sin(nx * 32 + nz * 27) * Math.sin(ny * 37 - nz * 17);
      color.multiplyScalar(1 + (1 - water) * (weave * .042 + flecks * .024 + wash * .047));
      color.convertLinearToSRGB();
      const index = (y * width + x) * 4;
      texels[index] = pixelChannel(color.r);
      texels[index + 1] = pixelChannel(color.g);
      texels[index + 2] = pixelChannel(color.b);
      texels[index + 3] = pixelChannel(water);
    }
  }
  const atlas = new T.DataTexture(texels, width, height, T.RGBAFormat);
  atlas.colorSpace = T.SRGBColorSpace;
  atlas.wrapS = T.RepeatWrapping;
  atlas.magFilter = T.LinearFilter;
  atlas.minFilter = T.LinearMipmapLinearFilter;
  atlas.generateMipmaps = true;
  atlas.needsUpdate = true;

  const material = new T.ShaderMaterial({
    toneMapped: false,
    uniforms: { atlas: { value: atlas }, lightDirection: { value: key }, waterColor: { value: waterColor } },
    vertexShader: /* glsl */ `
      varying vec2 surfaceUv;
      varying vec3 radialNormal, toEye;
      void main() {
        surfaceUv = uv;
        radialNormal = normalize(mat3(modelMatrix) * position);
        toEye = cameraPosition - (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D atlas;
      uniform vec3 lightDirection, waterColor;
      varying vec2 surfaceUv;
      varying vec3 radialNormal, toEye;
      void main() {
        vec4 surface = texture2D(atlas, surfaceUv);
        vec3 normal = normalize(radialNormal);
        vec3 eye = normalize(toEye);
        float sunlight = dot(normal, lightDirection);
        float day = smoothstep(-.35, .76, sunlight);
        vec3 diffuse = mix(vec3(.22, .29, .41), vec3(1.17, 1.10, 1.01), day);
        float rim = 1.0 - max(0.0, dot(normal, eye));
        float water = surface.a;
        // A broad satin reflection and a narrow highlight give the oceans a glazed finish.
        float halfLight = max(0.0, dot(normal, normalize(lightDirection + eye)));
        float satin = pow(halfLight, 13.0) * .065;
        float gloss = pow(halfLight, 58.0) * .19;
        vec3 reflection = water * ((satin + gloss) * vec3(.82, .91, 1.0) * day
          + pow(rim, 2.0) * mix(waterColor, vec3(.16, .29, .45), .28) * (.13 + day * .16));
        float softRim = pow(rim, 3.0) * (.035 + day * .065);
        vec3 light = surface.rgb * diffuse + reflection + vec3(.31, .48, .64) * softRim;
        gl_FragColor = vec4(light, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  material.addEventListener("dispose", () => atlas.dispose());
  return material;
}

export function planetAtmosphere(radius: number, hue: T.Color, low: boolean, strength = .65) {
  return new T.Mesh(new T.SphereGeometry(radius * 1.026, low ? 40 : 64, low ? 24 : 36), new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.BackSide,
    blending: T.AdditiveBlending,
    toneMapped: false,
    uniforms: { hue: { value: hue }, lightDirection: { value: key }, strength: { value: strength } },
    vertexShader: /* glsl */ `
      varying vec3 normalOnShell, toEye;
      void main() {
        normalOnShell = normalize(mat3(modelMatrix) * position);
        toEye = cameraPosition - (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 hue, lightDirection;
      uniform float strength;
      varying vec3 normalOnShell, toEye;
      void main() {
        vec3 normal = normalize(normalOnShell);
        float angle = abs(dot(normal, normalize(toEye)));
        float sun = smoothstep(-.65, .82, dot(normal, lightDirection));
        float glow = smoothstep(.018, .12, angle) * exp(-8.8 * angle) * (.14 + sun * 1.05);
        gl_FragColor = vec4(mix(hue, vec3(.66, .79, .96), sun * .26), glow * strength);
        #include <colorspace_fragment>
      }`,
  }));
}
