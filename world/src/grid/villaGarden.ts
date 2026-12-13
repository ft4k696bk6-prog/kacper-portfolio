import { colors as C, type Kit } from './villaKit'

const { cos, sin, PI } = Math
const tau = 2 * PI
export function garden(k: Kit, low: boolean) {
  const { box, rod, make, pool, shadow, blade, stage, rand } = k
  const { ink, stucco, bone, paper, steel, rubber, linen, timber, trim } = C
  stage(k.ground)
  // Slender composite decking runs from facade to the edge of the plunge pool.
  function boards(x: number, z: number, w: number, d: number) {
    box(0x51331f, x, 0.108, z, w, 0.197, d, 'oak', 0.035)
    const n = Math.ceil(w / 0.167)
    for (let i = 0; i < n; i++)
      box(
        [0xbd7647, 0xbb8254, 0xc48e60, 0xa9744f][Math.floor(rand() * 4)],
        x - w / 2 + ((i + 0.5) * w) / n,
        0.221,
        z,
        w / n - 0.006,
        0.03,
        d,
        'oak',
        0.059,
      )
  }
  boards(-3.93, 3.319, 9.33, 2.52)
  boards(-8.304, 6.376, 0.578, 3.6)
  boards(-0.436, 6.376, 2.341, 3.6)
  box(ink, 0.733, 0.214, 5.12, 0.025, 0.048, 6.06, 'metal')
  box(paper, 0.747, 0.185, 5.119, 0.022, 0.023, 6.012, 'matte', 1.756)
  box(ink, -3.93, 0.085, 8.232, 9.28, 0.17, 0.1, 'metal')
  box(paper, -3.93, 0.161, 8.289, 9.14, 0.026, 0.023, 'matte', 1.96)
  // Pale coping, small-format blue tile, submerged steps and brushed handrails.
  const px = -4.802,
    pz = 6.362,
    pw = 6.42,
    pd = 3.63
  box(0x308484, px, 0.088, pz, pw, 0.181, pd, 'pool', -0.165)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++)
      box(
        bone,
        px - pw / 2 + ((i + 0.5) * pw) / 8,
        0.214,
        pz + s * (pd / 2 - 0.121),
        pw / 8 - 0.005,
        0.06,
        0.244,
        'stone',
        0.026,
      )
    for (let i = 0; i < 4; i++)
      box(
        stucco,
        px + s * (pw / 2 - 0.121),
        0.214,
        pz - pd / 2 + 0.24 + (i + 0.5) * 0.787,
        0.242,
        0.06,
        0.78,
        'stone',
        0.043,
      )
  }
  // Variable saturation gives the water a deeper centre and a pale, stepped shelf.
  const w = pw - 0.476,
    d = pd - 0.472,
    cols = 16,
    rows = 9
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const c =
        i < 1
          ? 0x9ae5d5
          : i < 2
            ? 0x62c5c8
            : i < 3
              ? 0x4abcbb
              : j === 0 || j === rows - 1 || i === cols - 1
                ? 0x259897
                : 0x168284
      make(
        'plane',
        c,
        px + ((i + 0.5) / cols - 0.5) * w,
        0.181,
        pz + ((j + 0.5) / rows - 0.5) * d,
        w / cols,
        d / rows,
        1,
        'water',
        0,
        -PI / 2,
      )
    }
  }
  for (const x of [-2.782, -2.253]) {
    for (const z of [7.71, 8.055]) rod(steel, x, 0.416, z, 0.04, 0.5, 'metal')
    for (let i = 0; i < 8; i++) {
      const a = (PI * (i + 0.5)) / 8
      rod(steel, x, 0.664 + 0.172 * sin(a), 7.883 + 0.172 * cos(a), 0.04, 0.074, 'metal', 0, -a)
    }
  }
  for (let i = 0; i < 2; i++) box(steel, -2.522, 0.244 + i * 0.149, 7.708, 0.553, 0.027, 0.063, 'metal')
  // Two teak reclining sunbeds with an adjustable back, removable bolster and drinks stand.
  for (const x of [-1.025, 0.105]) {
    shadow(x, 0.243, 6.183, 1.52, 2.66, 0.53)
    for (const s of [-1, 1]) {
      box(timber, x + s * 0.384, 0.436, 6.212, 0.062, 0.105, 2.048, 'oak')
      for (const z of [5.312, 7.12]) box(0x79502e, x + s * 0.349, 0.323, z, 0.056, 0.2, 0.11, 'oak')
    }
    for (let j = 0; j < 9; j++) box(timber, x, 0.456, 5.991 + j * 0.138, 0.797, 0.077, 0.129, 'oak')
    make('round', linen, x, 0.534, 6.547, 0.769, 0.169, 1.33, 'stone', 0.015)
    make('round', 0xf3ebd8, x, 0.761, 5.624, 0.763, 0.162, 0.72, 'stone', 0.015, 0.65)
    make('round', 0xabae94, x, 0.931, 5.508, 0.65, 0.14, 0.245, 'stone', 0.02, 0.65)
  }
  rod(ink, -0.485, 0.351, 5.008, 0.245, 0.238)
  rod(stucco, -0.485, 0.517, 5.008, 0.484, 0.085, 'stone')
  // Front steps are built up from the existing entrance threshold.
  box(0x44413b, 1.91, 0.034, 3.693, 2.261, 0.068, 3.202, 'stone')
  for (let i = 0; i < 3; i++) {
    const y = 0.238 - i * 0.055,
      z = 2.684 + 1.008 * i
    box(bone, 1.909, y - 0.032, z, 2.357, 0.069, 1.02, 'stone', 0.146)
    box(ink, 1.909, y - 0.067, z + 0.51, 2.334, 0.041, 0.016, 'metal')
    box(paper, 1.91, y - 0.068, z + 0.52, 2.229, 0.016, 0.016, 'matte', 1.91)
    pool(1.861, y - 0.046, z + 0.675, 2.49, 0.47, 0.42)
  }
  box(0x413e39, 1.913, 0.016, 7.524, 2.27, 0.044, 4.93, 'stone')
  for (let i = 0; i < 5; i++) {
    box(0xc3bfb3, 1.925, 0.052, 5.751 + i * 0.941, 1.864, 0.065, 0.841, 'stone', 0.018)
  }
  // Porous driveway strips and drainage break.
  box(0x505150, 5.795, 0.022, 6.093, 5.565, 0.046, 7.809, 'stone')
  const slab = (i: number, j: number) => [0xafa99a, 0xb7b4ab, 0xbdb9ae, 0xc3c1b6][(i + j * 3) % 4]
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 7; j++) {
      box(
        slab(i, j),
        4.009 + i * 1.815,
        0.088 - 0.0068 * j,
        2.761 + j * 1.111,
        1.79,
        0.075,
        1.081,
        'stone',
        j < 2 ? 0.093 : 0.006,
      )
    }
  box(0x444642, 5.843, 0.109, 2.186, 5.38, 0.048, 0.095, 'metal')
  for (let j = 0; j < 24; j++) box(0x1d201f, 3.369 + j * 0.218, 0.136, 2.181, 0.175, 0.006, 0.056)
  for (let i = 0; i < 9; i++) box(0xabafa4, 9.182, 0.034, -4.238 + i * 1.048, 0.82, 0.07, 0.852, 'stone')
  for (let i = 0; i < 12; i++) box(0xbfbeb6, -8.768 + i * 1.62, 0.026, -6.151, 1.518, 0.055, 0.817, 'stone')
  // Dry-stacked folded walls either side of the garden and entrance.
  function cheek(x: number, z: number, w: number, h: number, d: number) {
    shadow(x, 0.017, z, w + 1.6, d + 1.35, 0.59)
    box(0x73746e, x, 0.091, z, w, 0.182, d, 'stone')
    box(0xd1cdc0, x, (h + 0.16) / 2, z, w, h - 0.143, d, 'stone', 0.022)
    box(0x544e42, x, h, z, w + 0.011, 0.033, d + 0.011, 'stone')
    box(stucco, x, h + 0.037, z, w + 0.062, 0.058, d + 0.061, 'stone', 0.032)
  }
  cheek(-10.02, 9.526, 5.416, 0.707, 0.296)
  cheek(-2.082, 9.528, 5.059, 0.44, 0.302)
  cheek(10.876, 9.526, 3.658, 0.592, 0.296)
  cheek(-12.613, -0.165, 0.227, 0.74, 19.53)
  cheek(12.669, -0.196, 0.237, 0.571, 19.62)
  cheek(0.015, -9.699, 25.298, 0.873, 0.252)
  // Clipped hedging, hostas, ornamental grasses and blue salvia.
  function grass(x: number, y: number, z: number, h: number, kind: number) {
    const dark = [0x354e30, 0x54723e, 0x525231, 0x416254][kind],
      light = [0x97b65a, 0xdae692, 0xd1b87c, 0x8db696][kind]
    const count = low ? 9 : 18
    for (let i = 0; i < count; i++) {
      const a = (tau * i) / count + rand() * 0.41,
        size = (0.26 + 0.73 * rand()) * h
      const w = size * (kind === 1 ? 0.07 : kind === 3 ? 0.27 : 0.101)
      blade(
        x + cos(a) * h * 0.125,
        y,
        z + sin(a) * h * 0.125,
        a,
        size,
        (1 - (size / h) * 0.46) * h * 0.59,
        w,
        dark,
        light,
      )
    }
  }
  function bush(x: number, z: number, h: number, flower = false) {
    shadow(x, 0.013, z, 1.79 * h, 1.65 * h, 0.735)
    const green = rand() < 0.52 ? 0x395635 : 0x546935
    make('ball', green, x, h * 0.356, z, h * 1.05, h * 0.796, h, 'matte')
    const n = low ? 14 : 32
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996,
        u = (i + 0.5) / n,
        r = h * 0.415 * Math.sqrt(1 - u * u)
      const X = x + cos(a) * r,
        Z = z + sin(a) * r,
        Y = h * (0.386 + u * 0.36)
      const w = (0.22 + rand() * 0.18) * h
      if (i % 3 === 0) make('pebble', rand() > 0.42 ? green : 0x657944, X, Y, Z, w, w * 0.979, w, 'matte')
      blade(X, Y, Z, a, w * 0.613, w * 0.5, w * 0.262, green, 0xa6b869)
      if (!low) {
        blade(X, Y, Z, a + 1.151, w * 0.398, w * 0.756, w * 0.239, green, 0x93ac64)
        blade(X, Y, Z, a - 0.811, w * 0.496, w * 0.705, w * 0.224, green, 0x809756)
      }
      if (flower && i % 3 === 1 && u > 0.34) {
        const c = rand() > 0.5 ? 0xf9eed7 : 0xb8c788
        make('pebble', c, X, Y + 0.083, Z, 0.124, 0.116, 0.141)
      }
    }
  }
  function planting(x: number, z: number, w: number, d: number, count: number) {
    box(0x292a20, x, 0.011, z, w, 0.021, d, 'stone')
    for (let i = 0; i < count; i++) {
      const X = x + (rand() - 0.5) * w * 0.917,
        Z = z + (rand() - 0.5) * d * 0.89
      if (i % 5 === 4) {
        const s = 0.121 + 0.263 * rand()
        make(
          'pebble',
          rand() > 0.5 ? 0x665d53 : 0x978e7a,
          X,
          0.051,
          Z,
          s,
          s * 0.584,
          s * 0.72,
          'stone',
          0,
          0,
          i,
        )
      } else if (i % 6 === 1) bush(X, Z, 0.376 + rand() * 0.411, i % 4 === 1)
      else {
        const h = 0.242 + rand() * 0.469
        shadow(X, 0.026, Z, h * 1.58, h * 1.57, 0.571)
        grass(X, 0.024, Z, h, i % 4)
        if (i % 4 === 0) {
          for (let j = 0; j < (low ? 2 : 4); j++) {
            const cx = X + rand() * 0.192 - 0.097,
              cz = Z + rand() * 0.174 - 0.09
            const hh = h * (0.817 + rand() * 0.385)
            blade(cx, 0.025, cz, j, hh, 0.027, 0.018, 0x546754, 0x73754e)
            make('pebble', j % 3 === 0 ? 0xc7abdb : 0x9882b3, cx, hh, cz, 0.051, 0.172, 0.051)
          }
        }
      }
    }
  }
  planting(-3.984, 8.91, 9.357, 1.129, 42)
  planting(-9.095, 4.314, 0.946, 8.776, 40)
  planting(9.542, 6.871, 1.733, 4.917, 30)
  planting(10.281, -0.116, 1.241, 7.174, 31)
  planting(-4.493, -7.696, 10.43, 1.525, 26)
  // Hedge planting on boundaries. Interlocking crowns avoid the look of repeated props.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 19; i++) bush(12.086 * side, -8.8 + i * 0.978, 1.051 + rand() * 0.25, i % 7 === 1)
    for (let i = 0; i < 10; i++) bush((0.727 + i * 1.17) * side, -8.959, 1.064 + rand() * 0.179)
  }
  for (const z of [2.251, 7.209]) {
    bush(-10.273, z, 1.262, true)
    grass(-10.322, 0.016, z + 0.744, 0.866, 3)
  }
  // Recessed corten path bollards. No extra dynamic point lights.
  function lamp(x: number, z: number, h: number) {
    shadow(x, 0.029, z, 0.723, 0.591, 0.558)
    box(ink, x, h * 0.5, z, 0.116, h, 0.127, 'metal')
    box(paper, x, h - 0.074, z, 0.125, 0.073, 0.133, 'matte', 2.92)
    box(trim, x, h, z, 0.143, 0.069, 0.154, 'metal')
    pool(x, 0.147, z, 1.51, 1.639, 0.48)
  }
  for (const z of [4.215, 6.85, 9.11]) lamp(8.736, z, 0.697)
  for (const z of [5.493, 7.376, 9.235]) lamp(0.866, z, 0.529)
  for (const x of [-7.827, -4.726, -1.132]) lamp(x, 8.725, 0.59)
  // Planters on the sheltered terrace.
  for (const [x, z, r] of [
    [-8.003, 3.458, 0.388],
    [-7.341, 3.723, 0.245],
    [0.113, 3.229, 0.255],
  ]) {
    shadow(x, 0.245, z, 2.5 * r, 2.56 * r, 0.66)
    make('taper', rubber, x, 0.229 + r * 0.86, z, r * 1.72, r * 1.72, r * 1.72, 'stone')
    rod(0x2a281a, x, 0.246 + r * 1.72, z, r * 1.535, 0.039)
    grass(x, 0.242 + r * 1.72, z, r * 2.729, 3)
  }
  // Twin reclining patio chairs facing the pool.
  for (const x of [-5.987, -4.743]) {
    shadow(x, 0.245, 3.49, 1.682, 1.694, 0.428)
    for (const sx of [-1, 1]) {
      box(0x724728, x + sx * 0.429, 0.664, 3.468, 0.066, 0.059, 0.948, 'oak')
      for (const sz of [-1, 1])
        box(0x794729, x + sx * 0.429, 0.491, 3.469 + sz * 0.337, 0.06, 0.49, 0.059, 'oak')
    }
    make('round', linen, x, 0.599, 3.492, 0.798, 0.167, 0.771, 'stone', 0.069)
    make('round', linen, x, 0.887, 3.163, 0.794, 0.641, 0.163, 'stone', 0.095, -0.236)
    make('round', 0x88996f, x + 0.108, 0.829, 3.363, 0.43, 0.32, 0.184, 'stone', 0.093, -0.378)
  }
  rod(0x907552, -3.342, 0.485, 3.54, 0.339, 0.481, 'oak')
  rod(0xe5ddd0, -3.342, 0.735, 3.54, 0.684, 0.057, 'stone', 0.083)
}
