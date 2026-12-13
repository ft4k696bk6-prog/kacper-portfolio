import type { Scene } from 'three'
import { craft, colors as C, type Kit, type P3 } from './villaKit'
import { interior } from './villaInterior'
import { garden } from './villaGarden'

const anchors: Record<string, P3> = {
  lights: [-4.9, 2.4, 0.1],
  fridge: [-2.85, 1.32, -3.82],
  ac: [-7.5, 2.32, -2.62],
  heat: [-9, 1, -4],
  washer: [0.36, 0.81, -3.88],
  oven: [-4.48, 1.35, -3.82],
  pc: [0.84, 1.35, 0.04],
  meter: [3.6, 1.6, -4.32],
  inverter: [4.55, 1.55, -4.32],
  battery: [5.95, 1.1, -4.2],
  ev: [7.42, 1.45, -4.32],
}

function envelope(k: Kit) {
  const { stage, box, rod, make, shadow, pool, rand, inside, shell, panes, roof } = k
  const { ink, base, bone, stucco, oak, paper, glass, trim, steel } = C
  stage(inside, 'house')
  // Exposed concrete raft with a vent shadow line and flush precast thresholds.
  box(base, -2.5, 0.1, -1.5, 11.31, 0.2, 7.23, 'stone')
  box(ink, -2.5, 0.193, -1.5, 11.27, 0.05, 7.18)
  box(0xc9bb9e, -2.5, 0.219, -1.5, 11.17, 0.03, 7.15, 'oak', 0.06)
  box(0x83837e, 5.55, 0.06, -1.44, 5.19, 0.12, 7.27, 'stone', 0.026)
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 7; j++)
      box(
        (i + j) % 3 === 0 ? 0xb8b5a9 : 0xc2bdb2,
        3.54 + i * 1.013,
        0.115,
        -4.47 + j * 1.014,
        1.005,
        0.014,
        1.007,
        'stone',
        0.095,
      )
  }
  // Plank flooring with seven-inch boards.
  for (let i = 0; i < 60; i++) {
    const x = -7.754 + 0.178 * i
    const wood = [0xcca175, 0xc79968, 0xc19a6c, 0xd3a974, 0xd3a776][Math.floor(rand() * 5)]
    box(wood, x, 0.239, -1.52, 0.175, 0.012, 6.91, 'oak', 0.38)
  }
  // Flush tracks in garage slab.
  for (const x of [3.51, 7.49]) box(0x40474a, x, 0.127, -1.11, 0.02, 0.006, 5.74, 'metal')
  for (let i = 0; i < 11; i++) box(0x424343, 3.48 + i * 0.411, 0.135, 1.95, 0.36, 0.025, 0.048, 'metal')
  shadow(-2.44, 0.008, -1.5, 17, 12, 0.54)
  shadow(5.5, 0.008, -1.42, 8, 11, 0.5)
  // Solid north service core, freestanding left return and independent garage.
  box(bone, -2.5, 1.76, -4.84, 11.2, 3.2, 0.3, 'stone', 0.14)
  box(bone, -7.95, 1.75, -1.94, 0.26, 3.13, 5.95, 'stone', 0.11)
  box(0x716b60, 5.5, 1.61, -4.74, 5.04, 3.19, 0.48, 'stone', 0.103)
  box(trim, 5.51, 1.55, -4.503, 4.76, 2.7, 0.018, 'metal', 0.1)
  for (let i = 0; i < 5; i++)
    box(0xa6a198, 3.612 + 0.948 * i, 1.56, -4.489, 0.933, 2.53, 0.014, 'stone', 0.124)
  // The standing rear wall acts as a service rack in the sectional view.
  box(0x282e2e, 5.51, 0.241, -4.461, 4.76, 0.152, 0.096, 'metal')
  box(0x212423, 5.51, 2.883, -4.432, 4.761, 0.108, 0.142, 'metal')
  box(paper, 5.484, 2.817, -4.375, 4.618, 0.034, 0.03, 'matte', 2.24)
  for (const x of [3.38, 4.508, 5.664, 6.84, 7.595]) {
    for (const y of [0.374, 2.689]) rod(steel, x, y, -4.473, 0.029, 0.012, 'metal', 0.015, Math.PI / 2)
  }
  for (const x of [3.637, 4.524, 5.922, 7.412]) {
    box(0x383735, x, 0.343, -4.433, 0.236, 0.297, 0.068, 'metal')
    box(0x605e58, x, 0.547, -4.454, 0.158, 0.679, 0.051, 'metal')
  }
  box(0x6f5845, -2.546, 2.876, -4.513, 10.324, 0.084, 0.257, 'oak', 0.162)
  box(paper, -2.546, 2.832, -4.402, 10.189, 0.028, 0.027, 'matte', 1.73)
  box(0x302924, -2.489, 3.173, -4.719, 11.081, 0.132, 0.368, 'metal')
  // The front and side screens slide away, with the grid mounting wall fixed in place.
  stage(shell, 'house')
  box(stucco, 2.98, 1.76, -1.32, 0.22, 3.12, 6.91, 'stone', 0.155)
  // The villa has a front glass curtain wall and a recessed, timber-clad porch.
  box(0x533321, 1.78, 1.76, 1.86, 2.2, 3.12, 0.18, 'oak', 0.13)
  box(ink, 1.936, 1.63, 1.97, 1.23, 2.87, 0.14)
  box(C.darkOak, 1.94, 1.624, 2.038, 1.11, 2.756, 0.067, 'oak', 0.074)
  for (let i = 0; i < 11; i++)
    box(i % 3 ? C.timber : oak, 1.448 + i * 0.098, 1.625, 2.08, 0.09, 2.69, 0.035, 'oak', 0.088)
  rod(0x303030, 2.345, 1.38, 2.169, 0.035, 1.49, 'metal')
  for (const y of [0.72, 2.04]) rod(0x242526, 2.345, y, 2.12, 0.029, 0.127, 'metal', 0, Math.PI / 2)
  for (let i = 0; i < 7; i++)
    box(i % 2 ? oak : C.timber, 0.76 + i * 0.091, 1.76, 2.026, 0.061, 3.12, 0.135, 'oak', 0.22)
  box(bone, 2.874, 1.76, 2.215, 0.46, 3.13, 1.006, 'stone', 0.2)
  box(ink, 2.695, 1.83, 2.731, 0.038, 1.69, 0.048)
  box(paper, 2.693, 1.83, 2.75, 0.026, 1.6, 0.022, 'matte', 2)
  // Travertine bookend with recessed mortar lines and a floating base.
  box(0xada895, -7.596, 1.77, 1.865, 1.042, 3.13, 1.75, 'stone')
  for (let r = 0; r < 6; r++) {
    box(r % 2 ? bone : stucco, -7.59, 0.48 + r * 0.527, 2.777, 1.066, 0.518, 0.088, 'stone', 0.26)
    box(r % 2 ? bone : stucco, -8.137, 0.48 + r * 0.527, 1.881, 0.048, 0.518, 1.82, 'stone')
  }
  box(ink, -7.276, 1.742, 2.836, 0.068, 1.77, 0.037, 'metal')
  box(paper, -7.27, 1.742, 2.86, 0.043, 1.72, 0.016, 'matte', 2.45)
  // Flush glazing, tracks, handles, and sheer curtains just inside both ends.
  for (const y of [0.275, 3.16]) box(ink, -3.16, y, 1.931, 7.92, 0.1, 0.152, 'metal')
  for (let i = 0; i <= 6; i++) {
    const x = -7.055 + 1.285 * i
    box(ink, x, 1.738, 1.938, i % 2 === 0 ? 0.092 : 0.046, 2.91, 0.121, 'metal', 0.011)
    if (i === 2 || i === 4) {
      box(0x444345, x + 0.065, 1.338, 2.035, 0.034, 0.45, 0.048, 'metal')
    }
  }
  for (const x of [-6.655, -1.46, 0.304]) {
    for (let i = 0; i < 8; i++)
      box(
        i % 2 ? 0xc1bba7 : 0xf9eed5,
        x + (i - 4) * 0.085,
        1.71,
        1.673 + 0.052 * (i % 2),
        0.092,
        2.82,
        0.092,
        'stone',
        i % 2 ? 1.32 : 1.72,
      )
  }
  // The brushed light slots graze the stone and walnut screens.
  for (const [x, z, w] of [
    [-7.334, 2.87, 0.55],
    [2.774, 2.77, 0.57],
    [7.873, 2.686, 0.67],
  ]) {
    make('plane', 0xffb05b, x, 1.747, z, w, 2.722, 1, 'spill', 0.65)
  }
  // Garage storage wall with shadow gaps below the oak tool bench and concealed lighting.
  box(0x4d3827, 3.117, 1.616, -0.768, 0.046, 2.946, 5.336, 'oak', 0.033)
  for (let i = 0; i < 39; i++)
    box(
      i % 3 === 1 ? 0x9b6946 : 0xb4804f,
      3.169,
      1.612,
      -3.355 + i * 0.135,
      0.069,
      2.948,
      0.079,
      'oak',
      0.189,
    )
  for (let i = 0; i < 5; i++) {
    const z = -2.901 + i * 0.918
    box(0x343b3c, 3.351, 0.542, z, 0.529, 0.818, 0.889, 'metal', 0.093)
    for (let j = 0; j < 3; j++) {
      box(0x484944, 3.625, 0.259 + 0.272 * j, z, 0.037, 0.256, 0.865, 'metal', 0.095)
      box(steel, 3.662, 0.326 + 0.272 * j, z, 0.036, 0.023, 0.47, 'metal', 0.114)
    }
  }
  box(C.timber, 3.426, 0.983, -1.082, 0.57, 0.082, 4.601, 'oak', 0.184)
  box(ink, 3.357, 2.519, -1.071, 0.379, 0.071, 4.624, 'metal', 0.112)
  box(paper, 3.48, 2.47, -1.054, 0.05, 0.042, 4.542, 'matte', 2.219)

  // Deep dark mullions on the right, with an open bay for the vehicle.
  box(0x343432, 7.985, 0.554, -1.28, 0.25, 0.96, 6.66, 'stone', 0.03)
  box(0x373535, 7.985, 2.938, -1.27, 0.25, 0.4, 6.66, 'stone', 0.04)
  for (let i = 0; i <= 5; i++) box(ink, 8.016, 1.769, -4.325 + 1.194 * i, 0.206, 2.1, 0.066, 'metal')
  box(0x43281c, 8.06, 1.58, 2.007, 0.67, 3.07, 1.086, 'oak')
  for (let j = 0; j < 11; j++)
    box(j % 3 === 0 ? 0x996334 : C.oak, 8.423, 1.59, 1.517 + j * 0.096, 0.087, 3.019, 0.063, 'oak', 0.097)
  for (let j = 0; j < 7; j++)
    box(j % 2 ? 0xb67643 : oak, 7.772 + j * 0.101, 1.59, 2.59, 0.067, 3.019, 0.109, 'oak', 0.28)
  box(ink, 7.75, 1.54, 2.623, 0.044, 2.3, 0.063, 'metal')
  box(paper, 7.75, 1.54, 2.661, 0.024, 2.19, 0.029, 'matte', 2.72)
  // Vertical rainscreen on the west elevation.
  for (let j = 0; j < 31; j++) {
    box(j % 4 === 0 ? C.timber : oak, -8.17, 1.74, -4.731 + j * 0.179, 0.145, 3.1, 0.068, 'oak', 0.02)
  }
  // Low-Iron facade. A single glazing sheet on each exposure avoids additive overdraw.
  stage(panes, 'house')
  make('plane', glass, -3.174, 1.718, 1.932, 7.81, 2.875, 1, 'glass', 0.475)
  make('plane', 0x496570, 8.008, 1.9, -1.385, 5.99, 1.764, 1, 'glass', 0.124, 0, Math.PI / 2)
  // Internal partitions are clipped along with exterior walls.
  stage(k.tracks, 'house')
  box(0xe4ddca, -1.284, 1.737, -2.93, 0.117, 3.06, 3.536, 'stone', 0.2)
  box(0xb78d60, -1.284, 1.734, 0.889, 0.145, 3.076, 1.81, 'oak', 0.11)
  for (let j = 0; j < 13; j++) box(oak, -1.364, 1.744, 0.069 + 0.136 * j, 0.058, 3.02, 0.08, 'oak', 0.135)
  box(0xece7db, 0.115, 1.724, -1.668, 2.78, 3.059, 0.12, 'stone', 0.106)
  box(0xece7db, 2.624, 1.724, -1.668, 0.54, 3.059, 0.12, 'stone', 0.106)
  for (const x of [1.507, 2.328]) box(0x6d4c36, x, 1.34, -1.668, 0.063, 2.24, 0.181, 'oak', 0.116)
  box(C.oak, 1.918, 2.884, -1.668, 0.778, 0.82, 0.16, 'oak', 0.111)
  // Recessed strip lights run along the wood soffits of both structures.
  stage(roof, 'house')
  box(0xb07545, -2.554, 3.292, -1.085, 11.65, 0.112, 8.185, 'oak', 0.25)
  for (let i = 0; i < 52; i++)
    box(0x644027, -8.206 + i * 0.221, 3.228, -1.12, 0.024, 0.016, 8.102, 'oak', 0.09)
  box(0xc48e56, 5.719, 3.105, -1.212, 5.68, 0.125, 7.8, 'oak', 0.33)
  box(0x252629, 5.75, 3.19, -1.265, 5.838, 0.149, 7.958, 'metal')
  for (const z of [-4.18, -0.36, 2.4]) {
    box(0x2a2924, 5.494, 3.038, z, 4.51, 0.025, 0.113)
    box(paper, 5.494, 3.017, z, 4.42, 0.022, 0.066, 'matte', 2.6)
  }
  // Garage canopy, warm interior and aluminium standing-seam roof.
  box(0x313336, 5.711, 3.319, -1.281, 5.712, 0.179, 7.996, 'metal')
  box(ink, 5.735, 3.224, 2.709, 5.738, 0.227, 0.08, 'metal')
  box(steel, 5.719, 3.424, 2.732, 5.711, 0.045, 0.089, 'metal')
  box(paper, 5.705, 3.146, 2.751, 5.416, 0.028, 0.022, 'matte', 1.72)
  for (let i = 0; i < 13; i++) {
    const x = 3.294 + i * 0.413
    box(i % 3 === 1 ? 0x494c4d : 0x434748, x, 3.415, -1.33, 0.409, 0.02, 7.724, 'metal')
    box(0x242425, x + 0.203, 3.436, -1.33, 0.027, 0.063, 7.719, 'metal')
  }
  for (const x of [3.104, 8.478]) box(ink, x, 3.459, -1.298, 0.122, 0.114, 7.94, 'metal')
  // Main roof is an 11 × 7 m solar mounting plane, with parapets kept outside.
  box(0x252727, -2.51, 3.398, -1.067, 11.775, 0.125, 8.217, 'metal')
  box(ink, -2.517, 3.505, -1.038, 11.894, 0.187, 8.367, 'stone')
  box(bone, -2.52, 3.627, -1.066, 11.881, 0.214, 8.418, 'stone', 0.051)
  box(0x57595b, -2.5, 3.764, -1.077, 11.782, 0.065, 8.235, 'metal')
  for (let i = 0; i < 24; i++) {
    const x = -8.009 + i * 0.479
    box(i % 2 ? 0x505559 : 0x4b5155, x, 3.793, -1.061, 0.474, 0.014, 7.961, 'metal')
    box(0x252c2e, x + 0.238, 3.796, -1.061, 0.009, 0.009, 7.961, 'metal')
  }
  for (const x of [-8.258, 3.224]) box(0xb9b5a7, x, 3.817, -1.086, 0.16, 0.135, 8.188, 'stone')
  for (const z of [-5.102, 2.925]) {
    box(0xbcb8a9, -2.515, 3.817, z, 11.642, 0.135, 0.156, 'stone')
    box(0x272b2c, -2.515, 3.895, z, 11.675, 0.029, 0.171, 'metal')
  }
  for (const x of [-8.258, 3.224]) box(0x272b2c, x, 3.895, -1.086, 0.171, 0.029, 8.206, 'metal')
  box(0x15181b, -2.51, 3.432, 3.155, 11.786, 0.158, 0.058, 'metal')
  box(paper, -2.55, 3.375, 3.187, 11.44, 0.042, 0.016, 'matte', 3.24)
  box(paper, -2.57, 3.207, 2.712, 11.082, 0.031, 0.061, 'matte', 2.57)
  for (const x of [-8.343, 3.345]) {
    box(paper, x, 3.361, -1.072, 0.026, 0.031, 7.947, 'matte', 2)
  }
  // Recessed downlight rows are registered in the same circuit as the room lights.
  for (const x of [-6.55, -4.52, -2.48, -0.41, 1.63]) {
    for (const z of [-3.88, -1.82, 0.39, 2.466]) {
      rod(ink, x, 3.205, z, 0.136, 0.03)
      rod(paper, x, 3.188, z, 0.098, 0.014, 'matte', 2.64)
    }
  }
  stage(inside, 'house')
  for (const x of [-6.55, -4.52, -2.48, -0.41, 1.63]) {
    pool(x, 0.258, 0.25, 2.9, 2.76, 0.32)
    pool(x, 0.248, 2.382, 2.693, 1.831, 0.283)
  }
  for (const z of [-3.82, -0.79, 1.928]) pool(5.478, 0.145, z, 5.164, 1.621, 0.225)
}

export function makeVilla(scene: Scene, low: boolean) {
  const kit = craft(scene, low)
  envelope(kit)
  interior(kit, low)
  garden(kit, low)
  kit.bake()
  return { anchors, update: kit.update, dispose: kit.dispose }
}
