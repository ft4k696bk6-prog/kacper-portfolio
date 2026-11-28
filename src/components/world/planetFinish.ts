import * as T from "three";

type Paint = (direction: T.Vector3, color: T.Color) => number;
const tau = Math.PI * 2;
const key = new T.Vector3(43, 55, 44).normalize();

export function createPlanetWeather(onLoad: () => void) {
  const uniforms = {
    cloudMap: { value: null as T.Texture | null },
    cloudReady: { value: 0 },
    planetTime: { value: 0 },
    nightfall: { value: 0 },
    weatherEffects: { value: 1 },
  };
  let disposed = false;
  new T.TextureLoader().load("/images/world/planet-clouds.webp", texture => {
    if (disposed) { texture.dispose(); return; }
    texture.wrapS = T.RepeatWrapping;
    uniforms.cloudMap.value = texture;
    uniforms.cloudReady.value = 1;
    onLoad();
  });
  return {
    uniforms,
    update(time: number, night: number, effects: boolean) {
      uniforms.planetTime.value = time;
      uniforms.nightfall.value = night;
      uniforms.weatherEffects.value = effects ? 1 : 0;
    },
    dispose() {
      disposed = true;
      uniforms.cloudMap.value?.dispose();
      uniforms.cloudMap.value = null;
    },
  };
}

export type PlanetWeather = ReturnType<typeof createPlanetWeather>;
const stillWeather = {
  cloudMap: { value: null }, cloudReady: { value: 0 }, planetTime: { value: 0 },
  nightfall: { value: 0 }, weatherEffects: { value: 0 },
};
const pixelChannel = (value: number) => Math.round(T.MathUtils.clamp(value, 0, 1) * 255);

/** Bake fine shore and ground detail once, then shade the planet in one pass. */
export function surfaceFinish(
  low: boolean, paint: Paint, waterColor: T.Color, weather?: PlanetWeather,
  cloudCover = .50, cloudOffset = 0,
) {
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
    uniforms: {
      ...(weather?.uniforms ?? stillWeather),
      atlas: { value: atlas }, lightDirection: { value: key }, waterColor: { value: waterColor },
      cloudCover: { value: cloudCover }, cloudOffset: { value: cloudOffset },
    },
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
      uniform sampler2D atlas, cloudMap;
      uniform vec3 lightDirection, waterColor;
      uniform float nightfall, planetTime, cloudReady, cloudCover, cloudOffset, weatherEffects;
      varying vec2 surfaceUv;
      varying vec3 radialNormal, toEye;
      void main() {
        vec4 surface = texture2D(atlas, surfaceUv);
        vec3 normal = normalize(radialNormal);
        vec3 eye = normalize(toEye);
        float sunlight = dot(normal, lightDirection);
        float day = smoothstep(-.32, .78, sunlight) * (1.0 - nightfall * .64);
        vec3 diffuse = mix(vec3(.17, .245, .39), vec3(1.28, 1.17, 1.01), day);
        float rim = 1.0 - clamp(dot(normal, eye), 0.0, 1.0);
        float water = surface.a;
        vec3 light = surface.rgb * diffuse;
        if (water > .01) {
          float wave = sin(dot(normal, vec3(37., 82., 61.)) + planetTime * .61);
          float crossWave = sin(dot(normal, vec3(-121., 86., 107.)) - planetTime * .79);
          vec3 waveNormal = normalize(normal + vec3(.024 * wave, .013 * crossWave, -.02 * wave));
          float halfLight = max(0.0, dot(waveNormal, normalize(lightDirection + eye)));
          float sheen = pow(halfLight, 14.0) * .13;
          float gloss = pow(halfLight, 77.0) * (.43 + crossWave * .17);
          float fresnel = pow(rim, 2.5);
          vec3 reflection = (sheen + gloss) * vec3(1.0, .89, .74) * day
            + fresnel * mix(waterColor, vec3(.13, .25, .38), .36) * (.17 + day * .22);
          light += water * reflection;
        }
        if (cloudCover * cloudReady * weatherEffects > .0) {
          vec2 movingUv = surfaceUv + vec2(cloudOffset + planetTime * .0018, 0.0);
          float cloud = texture2D(cloudMap, movingUv).r;
          float cloudShadow = texture2D(cloudMap, movingUv + vec2(-.014, .022)).r;
          float distanceFade = smoothstep(12.0, 28.0, length(toEye));
          float cloudAmount = distanceFade * cloudCover;
          light *= 1.0 - cloudAmount * cloudShadow * day * .19;
          vec3 cloudColor = mix(vec3(.08, .13, .23), vec3(.84, .90, .95), day);
          light = mix(light, cloudColor, cloudAmount * cloud * (.34 + day * .48));
        }
        float haze = pow(rim, 3.4) * (.06 + day * .15);
        vec3 hazeColor = mix(vec3(.10, .17, .36), vec3(.30, .55, .72), day);
        light = mix(light, hazeColor, haze);
        gl_FragColor = vec4(light, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  material.addEventListener("dispose", () => atlas.dispose());
  return material;
}

export function planetAtmosphere(radius: number, hue: T.Color, low: boolean, strength = .65) {
  return new T.Mesh(new T.SphereGeometry(radius * 1.039, low ? 46 : 76, low ? 32 : 44), new T.ShaderMaterial({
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
        float sun = smoothstep(-.55, .77, dot(normal, lightDirection));
        float glow = smoothstep(.0, .22, angle) * exp(-6.8 * angle) * (.19 + sun * 1.28);
        float edge = smoothstep(.16, .29, angle) * (.06 + sun * .12);
        gl_FragColor = vec4(mix(hue, vec3(.44, .67, .92), sun * .42), (glow + edge) * strength);
        #include <colorspace_fragment>
      }`,
  }));
}

export function orbitalDebris(radius: number, tint: T.Color, low: boolean, style: "dust" | "rail") {
  const inner = 1.26;
  const outer = 1.68;
  const mesh = new T.Mesh(new T.RingGeometry(inner, outer, low ? 84 : 144), new T.ShaderMaterial({
    depthWrite: false,
    transparent: true,
    side: T.DoubleSide,
    forceSinglePass: true,
    toneMapped: false,
    uniforms: {
      tint: { value: tint }, lightDirection: { value: key },
      metal: { value: style === "rail" ? 1 : 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 orbitPosition;
      varying vec3 worldOffset;
      void main() {
        orbitPosition = position.xy;
        worldOffset = normalize(mat3(modelMatrix) * position) * length(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 tint, lightDirection;
      uniform float metal;
      varying vec2 orbitPosition;
      varying vec3 worldOffset;
      float track(float coordinate, float center, float width) {
        return 1.0 - smoothstep(width, width + .014, abs(coordinate - center));
      }
      void main() {
        float distanceFromCenter = length(orbitPosition);
        float band = (distanceFromCenter - ${inner}) / ${(outer - inner).toFixed(2)};
        float angle = atan(orbitPosition.y, orbitPosition.x);
        float shadow = step(0.0, -dot(worldOffset, lightDirection))
          * (1.0 - smoothstep(.89, 1.055, length(cross(worldOffset, lightDirection))));
        float strands = .51 + .18 * sin(band * 145.0) + .14 * sin(band * 74.0 + 1.4) + .10 * sin(band * 283.0);
        float layer = smoothstep(.03, .16, band) * (1.0 - smoothstep(.82, .93, band));
        float gaps = (1.0 - track(band, .42, .042)) * (1.0 - track(band, .69, .026));
        float dust = layer * strands * gaps * .55;
        dust += track(band, .17, .021) * .22 + track(band, .88, .01) * .25;
        float segments = smoothstep(-.36, -.26, cos(angle * 12.0 + .25));
        float rails = track(band, .36, .017) * .53 + track(band, .63, .012) * .33;
        rails += segments * track(band, .498, .11) * .19;
        vec3 reflected = mix(tint, vec3(.64, .70, .83), smoothstep(.10, .76, band) * .46);
        gl_FragColor = vec4(reflected, mix(dust, rails, metal) * (1.0 - shadow * .83));
        #include <colorspace_fragment>
      }`,
  }));
  mesh.scale.setScalar(radius);
  mesh.rotation.set(1.14, style === "rail" ? .15 : -.31, .12);
  return mesh;
}
