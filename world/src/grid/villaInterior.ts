import { colors as C, type Kit } from './villaKit'

const { PI, cos, sin } = Math
export function interior(k: Kit, low: boolean) {
  const { box, rod, make, pool, shadow, blade, stage, rand, appliance } = k
  const { ink, stucco, bone, paper, steel, rubber, linen, timber, trim, base, sofa, brass } = C
  stage(k.inside, 'house')
  const bookColors = [0x865939, 0x69745a, 0xafa484, 0xe6d9c1, 0x554937, 0x963c26, 0x3e474f]
  function plant(x: number, y: number, z: number, r: number, pot = 0xe0d4bd) {
    make('taper', pot, x, y + r * 0.623, z, 1.52 * r, 1.26 * r, 1.52 * r, 'stone', 0.104)
    rod(0x261e10, x, y + 1.264 * r, z, 1.38 * r, 0.037)
    for (let i = 0; i < 16; i++) {
      const a = i * 2.39996,
        h = r * (0.687 + 2.065 * rand())
      blade(
        x + cos(a) * r * 0.221,
        y + 1.28 * r,
        z + sin(a) * r * 0.221,
        a,
        h,
        r * (0.66 + rand() * 0.741),
        0.58 * r,
        0x2d531f,
        0x79923b,
      )
    }
  }
  // Sectional sofa, boucle rug, coffee table and two-tier side tables.
  shadow(-5.537, 0.253, 0.061, 4.76, 3.376, 0.451)
  box(0xb7af97, -5.47, 0.262, -0.013, 3.862, 0.027, 2.77, 'stone', 0.185)
  box(0xdacfbb, -5.47, 0.282, -0.013, 3.731, 0.021, 2.632, 'stone', 0.199)
  box(0x514839, -6.855, 0.364, -0.022, 0.992, 0.21, 2.38, 'oak', 0.084)
  make('round', sofa, -7.161, 0.766, -0.022, 0.333, 0.959, 2.444, 'stone', 0.233)
  for (let i = 0; i < 3; i++) {
    const z = -0.817 + i * 0.78
    make(
      'round',
      linen,
      -6.624 + (i === 2 ? 0.337 : 0),
      0.57,
      z,
      i === 2 ? 1.542 : 0.856,
      0.262,
      0.765,
      'stone',
      0.18,
    )
    make('round', sofa, -6.974, 0.968, z, 0.292, 0.668, 0.742, 'stone', 0.28, 0, 0, 0.097)
  }
  for (const z of [-1.235, 1.175]) make('round', sofa, -6.825, 0.724, z, 1.002, 0.547, 0.175, 'stone', 0.215)
  for (let i = 0; i < 3; i++) {
    make(
      'round',
      [0xc38e5e, 0x94a57d, 0xc4b698][i],
      -6.731,
      0.925,
      -0.884 + i * 0.847,
      0.261,
      0.47,
      0.525,
      'stone',
      0.229,
      0.128 * i,
      0,
      0.404,
    )
  }
  shadow(-5.308, 0.297, -0.077, 1.965, 1.865, 0.67)
  make('tube', 0x674832, -5.36, 0.452, -0.163, 1.025, 0.357, 0.848, 'oak', 0.117)
  make('tube', 0xe1d6bd, -5.36, 0.686, -0.163, 1.261, 0.108, 1.061, 'stone', 0.286)
  make('tube', 0x604333, -4.925, 0.423, 0.542, 0.404, 0.292, 0.404, 'oak', 0.071)
  rod(0x625441, -4.924, 0.584, 0.541, 0.67, 0.074, 'stone', 0.188)
  box(0x77523e, -5.19, 0.764, -0.03, 0.473, 0.048, 0.224, 'matte', 0.087, 0.17)
  box(0xe8dac0, -5.183, 0.799, -0.023, 0.417, 0.027, 0.207, 'matte', 0.133, 0.152)
  plant(-5.527, 0.733, -0.352, 0.126)
  plant(-7.467, 0.252, 1.292, 0.311, 0x795335)
  plant(-7.374, 0.254, -1.681, 0.214)
  // Dining suite is oriented along the light well.
  shadow(-2.906, 0.253, 0.234, 2.712, 2.537, 0.51)
  rod(0x67462c, -2.974, 0.61, 0.094, 0.595, 0.701, 'oak', 0.174)
  rod(0xb7804c, -2.974, 1.002, 0.094, 1.433, 0.118, 'oak', 0.258)
  plant(-2.852, 1.061, 0.103, 0.085, 0x443a34)
  for (let i = 0; i < 4; i++) {
    const a = PI * 0.5 * i + 0.063,
      x = -2.974 + cos(a) * 0.907,
      z = 0.094 + sin(a) * 0.907
    for (const side of [-1, 1])
      for (const offset of [-1, 1]) {
        const dx = cos(a) * 0.158 * side + sin(a) * 0.171 * offset,
          dz = sin(a) * 0.158 * side - cos(a) * 0.171 * offset
        rod(0x574031, x + dx, 0.473, z + dz, 0.037, 0.459, 'oak', 0.081)
      }
    make('round', 0xbba889, x, 0.712, z, 0.501, 0.115, 0.45, 'stone', 0.171, 0, -a)
    make(
      'round',
      0x987552,
      x + cos(a) * 0.218,
      0.956,
      z + sin(a) * 0.218,
      0.082,
      0.588,
      0.491,
      'oak',
      0.188,
      0,
      -a,
    )
    rod(0xd3c6b0, -2.974 + cos(a) * 0.477, 1.079, 0.094 + sin(a) * 0.477, 0.275, 0.023, 'stone', 0.304)
  }
  // Pendant lights disappear with the roof; diffusers remain suspended during the floor plan view.
  appliance('lights')
  for (const [x, z, r, y] of [
    [-4.9, 0.1, 0.547, 2.399],
    [-3.14, 0.023, 0.34, 2.279],
    [-2.871, 0.285, 0.215, 2.44],
    [-5.22, -1.936, 0.297, 2.149],
    [-4.67, -1.934, 0.297, 2.149],
  ]) {
    rod(ink, x, (y + 3.217) / 2, z, 0.012, 3.217 - y, 'metal')
    rod(brass, x, y + 0.095, z, 0.073, 0.175, 'metal', 0.109)
    make('taper', 0x68523d, x, y, z, r, 0.176, r, 'metal', 0.264, PI)
    rod(0xffecc1, x, y - 0.085, z, r * 0.945, 0.035, 'matte', 3.65)
  }
  // Storage against north wall. Recessed floor plinth, lower drawers and brass shadow gap.
  stage(k.inside, 'house', 'fridge')
  box(0x4c3f31, -4.513, 0.321, -4.101, 6.418, 0.149, 0.821, 'oak', 0.024)
  box(0x7d6146, -4.513, 1.321, -4.412, 6.483, 2.019, 0.476, 'oak', 0.09)
  for (let i = 0; i < 4; i++) {
    const x = -7.371 + i * 0.695
    for (let j = 0; j < 3; j++)
      box(j % 2 ? 0xa4764c : 0xb18050, x, 0.493 + j * 0.261, -3.982, 0.681, 0.25, 0.542, 'oak', 0.118)
    box(0xc69b6b, x, 2.074, -4.164, 0.68, 0.985, 0.404, 'oak', 0.17)
    box(0xfde5bf, x, 1.568, -4.01, 0.653, 0.03, 0.044, 'matte', 1.567)
    box(0xdbcab5, x, 1.375, -4.081, 0.68, 0.38, 0.034, 'stone', 0.31)
  }
  box(0xe3d2bc, -6.345, 1.153, -3.975, 2.809, 0.088, 0.748, 'stone', 0.227)
  for (const x of [-5.673, -3.764, -1.959]) {
    box(0x896445, x, 1.45, -4.023, 0.514, 2.224, 0.715, 'oak', 0.102)
    box(0xbb9669, x, 1.478, -3.66, 0.493, 2.101, 0.039, 'oak', 0.11)
    rod(0x2d261d, x + 0.13, 1.435, -3.604, 0.023, 0.483, 'metal')
  }
  // Stone waterfall island with inset sink, recessed tap and chopping board.
  stage(k.inside, 'house', 'oven')
  shadow(-4.986, 0.25, -2.032, 4.059, 1.498, 0.593)
  box(0x583f30, -5.065, 0.651, -2.075, 2.71, 0.766, 0.889, 'oak', 0.079)
  for (let i = 0; i < 20; i++)
    box(0xb88b57, -6.313 + i * 0.13, 0.712, -1.613, 0.091, 0.765, 0.041, 'oak', 0.164)
  box(bone, -5.067, 1.123, -2.071, 2.977, 0.097, 1.024, 'stone', 0.3)
  for (const x of [-6.468, -3.666]) box(stucco, x, 0.674, -2.071, 0.167, 0.889, 1.018, 'stone', 0.165)
  box(0x525354, -5.786, 1.173, -2.087, 0.696, 0.028, 0.476, 'metal')
  box(ink, -5.787, 1.192, -2.087, 0.635, 0.019, 0.423, 'metal')
  rod(steel, -5.787, 1.334, -2.381, 0.044, 0.32, 'metal')
  rod(steel, -5.787, 1.49, -2.284, 0.041, 0.217, 'metal', 0, PI / 2)
  box(timber, -4.432, 1.188, -1.925, 0.414, 0.034, 0.29, 'oak', 0.194, 0.144)
  for (let i = 0; i < 3; i++)
    make(
      'dome',
      0xba6438,
      -4.37 - 0.085 * i,
      1.261,
      -1.923 + sin(i * 4) * 0.068,
      0.121,
      0.11,
      0.119,
      'matte',
      0.128,
    )
  // Satin side-by-side refrigerator with recessed ice dispenser.
  appliance('fridge')
  const fx = -2.858
  box(0x404546, fx, 1.358, -4.069, 1.019, 2.088, 0.78, 'metal', 0.087)
  for (const s of [-1, 1]) {
    make('round', 0xbec5c3, fx + s * 0.255, 1.649, -3.649, 0.503, 1.46, 0.139, 'metal', 0.114)
    rod(0x414347, fx + s * 0.084, 1.691, -3.552, 0.041, 0.855, 'metal', 0.023)
  }
  make('round', steel, fx, 0.605, -3.642, 1.005, 0.598, 0.148, 'metal', 0.086)
  box(trim, fx, 0.823, -3.556, 0.778, 0.04, 0.05, 'metal')
  box(rubber, fx - 0.267, 1.55, -3.566, 0.277, 0.461, 0.044)
  box(0x89d7dd, fx - 0.267, 1.727, -3.536, 0.186, 0.039, 0.025, 'screen', -0.866)
  // Integrated oven and hob, with separate power-controlled heater and readout.
  appliance('oven')
  box(0x604530, -4.657, 1.397, -4.051, 0.912, 2.365, 0.798, 'oak', 0.122)
  box(0x464643, -4.658, 1.345, -3.642, 0.847, 0.982, 0.094, 'metal', 0.09)
  box(0x19191b, -4.658, 1.258, -3.566, 0.816, 0.777, 0.071, 'screen', 0.025)
  box(0x421f0e, -4.658, 1.255, -3.526, 0.625, 0.471, 0.025, 'screen', 0.838)
  for (let i = 0; i < 5; i++)
    box(0x241e1b, -4.658, 1.065 + i * 0.067, -3.506, 0.593, 0.009, 0.021, 'metal', 0.105)
  box(steel, -4.658, 1.608, -3.5, 0.684, 0.043, 0.039, 'metal')
  box(0xb9cacf, -4.658, 1.736, -3.578, 0.199, 0.051, 0.035, 'screen', -0.934)
  for (const x of [-4.94, -4.375]) rod(ink, x, 1.736, -3.562, 0.105, 0.085, 'metal', 0, PI / 2)
  box(ink, -6.899, 1.206, -3.925, 0.753, 0.029, 0.492, 'screen')
  for (const x of [-7.091, -6.707])
    for (const z of [-4.048, -3.809]) {
      make('ring', 0x692c12, x, 1.223, z, 0.179, 0.179, 0.105, 'matte', 0.518, PI / 2)
    }
  // Wall mounted split cooling unit, on the return facing the room.
  appliance('ac')
  make('round', bone, -7.581, 2.473, -2.625, 0.354, 0.472, 1.299, 'matte', 0.149)
  box(ink, -7.398, 2.328, -2.624, 0.023, 0.109, 1.166, 'matte')
  for (let i = 0; i < 3; i++)
    box(stucco, -7.386, 2.289 + 0.036 * i, -2.622, 0.096, 0.018, 1.161, 'metal', 0.037, 0, 0, -0.262)
  box(0x8dbbc7, -7.387, 2.501, -2.211, 0.023, 0.045, 0.147, 'screen', -0.751)
  // Outside heat-pump condenser. A separate hit zone includes the mounting brackets.
  appliance('heat')
  shadow(-8.995, 0.019, -4.121, 2.184, 1.855, 0.709)
  box(base, -9, 0.084, -4.008, 1.551, 0.164, 1.029, 'stone')
  for (const x of [-9.456, -8.554]) box(0x2c3030, x, 0.235, -4.046, 0.18, 0.142, 0.801)
  make('round', 0xa3a59d, -9, 0.823, -4.015, 1.319, 1.072, 0.695, 'stone', 0.055)
  rod(ink, -9.144, 0.836, -3.659, 0.896, 0.051, 'metal', 0, PI / 2)
  stage(k.rotor, 'heat', 'heat')
  for (let i = 0; i < 5; i++) {
    const a = i * 1.257
    make(
      'dome',
      0x535350,
      cos(a) * 0.228,
      sin(a) * 0.228,
      0,
      0.302,
      0.163,
      0.039,
      'metal',
      0.041,
      0,
      0,
      a + 0.517,
    )
  }
  appliance('heat')
  rod(steel, -9.144, 0.836, -3.61, 0.192, 0.054, 'metal', 0, PI / 2)
  for (let i = -9; i <= 9; i++) {
    box(
      0x292f2f,
      -9.144,
      0.832 + i * 0.044,
      -3.58,
      2 * Math.sqrt(0.434 ** 2 - (i * 0.044) ** 2),
      0.016,
      0.031,
      'metal',
    )
  }
  for (let i = 0; i < 9; i++) box(0x474b48, -8.533, 0.516 + i * 0.069, -3.659, 0.196, 0.035, 0.038, 'metal')
  box(0x8dd1ba, -8.542, 1.17, -3.647, 0.11, 0.042, 0.03, 'screen', -0.873)
  // Utility cupboard and washing machine above an inset drain.
  stage(k.inside, 'house', 'washer')
  for (const x of [-0.849, -0.267, 1.044, 1.627, 2.206, 2.568]) {
    box(0xc3b89f, x, 0.694, -4.061, 0.547, 0.851, 0.756, 'stone', 0.076)
    box(0x343b3c, x, 0.966, -3.669, 0.274, 0.028, 0.041, 'metal')
    box(0xe7dabe, x, 2.173, -4.304, 0.553, 0.764, 0.388, 'stone', 0.126)
  }
  box(0xd2c29e, 0.762, 1.249, -4.007, 3.957, 0.079, 0.919, 'stone', 0.24)
  box(0xc0ad85, 0.786, 1.162, -4.078, 3.963, 0.108, 0.839, 'oak', 0.082)
  box(0xaa9e84, 2.822, 1.474, -4.077, 0.097, 2.471, 0.93, 'oak', 0.084)
  box(C.bone, 0.742, 1.813, -4.569, 4.025, 1.409, 0.141, 'stone', 0.18)
  box(0x865c41, 0.778, 2.741, -4.121, 4.06, 0.105, 0.894, 'oak', 0.124)
  box(stucco, 0.777, 2.692, -4.037, 3.956, 0.071, 0.726, 'stone', 0.168)
  for (let i = 0; i < 4; i++)
    make(
      'round',
      i % 2 ? 0xd9d4c6 : 0xb2b998,
      1.727,
      1.34 + 0.076 * i,
      -3.961,
      0.604,
      0.09,
      0.374,
      'stone',
      0.137,
    )
  appliance('washer')
  box(0xe1e1dc, 0.378, 0.736, -4.025, 0.723, 0.959, 0.788, 'metal', 0.164)
  box(stucco, 0.373, 1.109, -3.613, 0.726, 0.184, 0.073, 'matte', 0.09)
  box(ink, 0.55, 1.115, -3.567, 0.208, 0.094, 0.032, 'screen', -0.17)
  rod(steel, 0.361, 1.115, -3.554, 0.121, 0.065, 'metal', 0.069, PI / 2)
  rod(ink, 0.374, 0.702, -3.598, 0.553, 0.071, 'screen', -0.049, PI / 2)
  rod(0x606a6c, 0.374, 0.704, -3.552, 0.42, 0.039, 'screen', -0.053, PI / 2)
  make('ring', steel, 0.374, 0.704, -3.546, 0.53, 0.53, 0.52, 'metal', 0.08)
  // Office console, bookshelf and swivel chair.
  stage(k.inside, 'house', 'pc')
  box(C.darkOak, -0.885, 1.26, 0.012, 0.422, 2.036, 1.787, 'oak', 0.11)
  for (let i = 0; i < 5; i++) {
    box(timber, -0.847, 0.367 + i * 0.46, 0.018, 0.485, 0.053, 1.773, 'oak', 0.16)
    const n = low ? 5 : 10
    for (let j = 0; j < n; j++) {
      const h = 0.216 + rand() * 0.129
      box(
        bookColors[(i * 3 + j) % 7],
        -0.618,
        0.401 + i * 0.46 + h * 0.5,
        -0.681 + j * 0.119,
        0.214,
        h,
        0.108,
        'stone',
        0.108,
      )
    }
  }
  box(0xc1ac8d, 0.661, 0.257, 0.194, 1.979, 0.019, 2.316, 'stone', 0.135)
  shadow(0.863, 0.271, 0.075, 2.437, 1.519, 0.55)
  box(timber, 0.839, 1.017, -0.047, 1.791, 0.077, 0.808, 'oak', 0.142)
  for (const x of [0.091, 1.593]) {
    box(ink, x, 0.625, -0.016, 0.046, 0.73, 0.697, 'metal', 0.072)
    box(rubber, x, 0.299, -0.018, 0.172, 0.042, 0.699)
  }
  plant(1.495, 1.052, -0.148, 0.091)
  rod(ink, 0.806, 0.517, 0.891, 0.081, 0.529, 'metal')
  for (let i = 0; i < 5; i++) {
    const a = (2 * PI * i) / 5
    box(
      0x383c39,
      0.805 + 0.135 * cos(a),
      0.323,
      0.891 + 0.135 * sin(a),
      0.291,
      0.045,
      0.059,
      'metal',
      0.05,
      -a,
    )
  }
  make('round', 0x595c53, 0.814, 0.757, 0.881, 0.598, 0.166, 0.61, 'stone', 0.074)
  make('round', 0x575958, 0.817, 1.067, 1.17, 0.616, 0.731, 0.167, 'stone', 0.074, 0.12)
  appliance('pc')
  box(0x393e40, 0.79, 1.078, -0.196, 0.371, 0.038, 0.228, 'metal', 0.046)
  box(0x47494a, 0.79, 1.249, -0.196, 0.06, 0.346, 0.065, 'metal', 0.051)
  box(rubber, 0.79, 1.484, -0.138, 0.996, 0.553, 0.071, 'metal', 0.012)
  box(0x192f3d, 0.79, 1.485, -0.095, 0.959, 0.499, 0.024, 'screen', -0.651)
  for (let i = 0; i < 8; i++) {
    const h = 0.039 + 0.197 * (0.5 + 0.5 * Math.sin(i * 1.7))
    box(0x50767e, 0.759 + i * 0.049, 1.318 + h * 0.5, -0.077, 0.036, h, 0.013, 'screen', -1.228)
    box(0x659197, 0.478, 1.313 + 0.042 * i, -0.077, 0.196 + rand() * 0.102, 0.019, 0.014, 'screen', -0.998)
  }
  box(ink, 0.781, 1.075, 0.208, 0.477, 0.026, 0.153)
  make('dome', 0x2c2d2b, 1.168, 1.091, 0.211, 0.086, 0.057, 0.118)
}
