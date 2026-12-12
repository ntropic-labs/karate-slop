import * as T from 'three'
import { yunaHead, yunaGi, yunaLimbs } from './yuna.js'
import { group, mesh, V, box, ball, cyl, form, rod, pi, bake, glow, radial, UP } from './art.js'

const ink = 0x100f1b,
  black = 0x1b1924,
  brass = 0xe79936
const down = V(0, -1, 0),
  lateral = V(0, 0, 1)
const local = (x, y, z, angle) => V(x, y, z).applyAxisAngle(UP, angle)

function signatureHead(head, character, shine) {
  const { special, skin, dark, accent } = character
  if (special === 'quake') {
    ball(head, skin, -0.014, 0.042, 0, 0.172, 0.181, 0.159)
    // Shaved crown, temple dots, squared beard and gold hoops.
    for (const s of [-1, 1]) {
      rod(head, black, V(0.11, 0.027, 0.093 * s), V(0.137, -0.124, 0.069 * s), 0.029, 0.064)
      ball(head, brass, -0.017, -0.064, 0.165 * s, 0.023, 0.039, 0.028)
      for (let j = 0; j < 3; j++) ball(head, dark, 0.143 - j * 0.012, 0.065 + j * 0.032, s * 0.044, 0.011)
    }
    form(head, black, [
      [-0.267, 0.034, 0.054, 0.093],
      [-0.161, 0.123, 0.119, 0.078],
      [-0.106, 0.108, 0.122, 0.084],
      [-0.074, 0.042, 0.071, 0.122],
    ])
    ball(head, skin, 0.164, -0.062, 0, 0.04, 0.031, 0.044)
    for (const s of [-1, 1])
      rod(head, ink, V(0.186, -0.094, 0.005 * s), V(0.193, -0.145, 0.096 * s), 0.035, 0.012)
  } else if (special === 'bloom') {
    const hair = 0x45162f
    ball(head, hair, -0.056, 0.058, 0, 0.174, 0.179, 0.17)
    ball(head, brass, -0.192, 0.143, 0, 0.073)
    // A tied fan of long, tapered locks trails the fox mask.
    for (let i = -2; i <= 2; i++) {
      const bend = V(-0.352, 0.215 - 0.031 * i, 0.034 * i)
      rod(head, hair, V(-0.219, 0.163, 0), bend, 0.05, 0.077)
      rod(
        head,
        i % 2 ? 0x832653 : hair,
        bend,
        V(-0.59 + i * 0.042, -0.13 - 0.074 * i, 0.041 * i),
        0.079,
        0.001,
        5,
      )
    }
    const ivory = 0xffeed9
    form(head, ivory, [
      [-0.159, 0.046, 0.048, 0.118],
      [-0.099, 0.111, 0.114, 0.079],
      [-0.061, 0.12, 0.143, 0.055],
      [0.049, 0.119, 0.16, 0.039],
      [0.169, 0.086, 0.093, 0.027],
    ])
    ball(head, black, 0.193, -0.092, 0, 0.038, 0.025, 0.039)
    for (const s of [-1, 1]) {
      rod(head, ivory, V(0.014, 0.092, s * 0.101), V(-0.058, 0.351, s * 0.177), 0.087, 0.004, 5)
      rod(head, 0xed1652, V(0.062, 0.127, s * 0.129), V(-0.023, 0.298, s * 0.18), 0.043, 0.005, 4)
      const eye = group(head, 0.14, -0.013, s * 0.078)
      eye.rotation.y = -s * 0.584
      box(eye, 0xab0c39, 0.011, 0.008, 0, 0.036, 0.055, 0.134).rotation.x = -s * 0.328
      box(eye, ink, 0.028, 0.002, 0, 0.015, 0.029, 0.103).rotation.x = -s * 0.357
      box(eye, shine, 0.037, 0, 0, 0.01, 0.014, 0.078).rotation.x = -s * 0.357
      for (let i = 0; i < 2; i++)
        rod(
          head,
          0xd7164f,
          V(0.148, -0.079 - i * 0.025, 0.071 * s),
          V(0.061, -0.036 - i * 0.026, 0.151 * s),
          0.009,
          0.013,
        )
      ball(head, brass, -0.008, -0.099, s * 0.161, 0.023, 0.051, 0.023)
    }
    box(head, accent, 0.155, 0.091, 0, 0.016, 0.046, 0.046).rotation.x = pi / 4
  } else if (special === 'gale') {
    ball(head, ink, -0.027, 0.023, 0, 0.17, 0.164, 0.161)
    form(head, dark, [
      [-0.181, 0.119, 0.089, 0.036],
      [-0.084, 0.153, 0.149, 0.031],
      [-0.041, 0.171, 0.151, 0.02],
    ])
    const hat = group(head, 0, 0.099)
    hat.rotation.z = -0.106
    cyl(hat, 0x60351f, 0, 0, 0, 0.392, 0.401, 0.038, 24)
    cyl(hat, 0xdf9141, 0, 0.097, 0, 0.051, 0.394, 0.173, 24)
    for (let i = 0; i < 24; i++) {
      const a = (i * pi) / 12
      rod(
        hat,
        i % 2 ? 0xa66029 : 0x754421,
        V(0, 0.202, 0),
        V(Math.cos(a) * 0.394, 0.014, Math.sin(a) * 0.394),
        0.004,
        0.009,
        5,
      )
    }
    cyl(hat, dark, 0, 0.173, 0, 0.055, 0.113, 0.035)
    cyl(hat, brass, 0, 0.2, 0, 0.047, 0.061, 0.023)
    for (const s of [-1, 1]) {
      rod(hat, brass, V(-0.12, 0, s * 0.341), V(-0.12, -0.137, s * 0.341), 0.006)
      ball(hat, accent, -0.12, -0.156, s * 0.341, 0.023, 0.044, 0.023)
    }
  } else if (special === 'pulse') {
    form(
      head,
      0x2d2447,
      [
        [-0.178, 0.082, 0.081, 0.066],
        [-0.089, 0.167, 0.148, 0.019],
        [0.096, 0.185, 0.165],
        [0.188, 0.141, 0.129, -0.023],
        [0.218, 0.069, 0.081, -0.051],
      ],
      10,
    )
    for (const s of [-1, 1]) {
      const visor = group(head, 0.164, 0.008, 0.078 * s)
      visor.rotation.y = -s * 0.521
      box(visor, ink, 0, 0, 0, 0.046, 0.095, 0.193).rotation.x = -s * 0.262
      box(visor, shine, 0.024, 0, 0, 0.017, 0.031, 0.19).rotation.x = -s * 0.262
      for (let j = 0; j < 3; j++) box(visor, accent, 0.014, -0.072 - j * 0.018, 0.028, 0.013, 0.008, 0.089)
      rod(head, accent, V(-0.026, 0.018, 0.13 * s), V(-0.026, 0.018, 0.194 * s), 0.079, 0.074)
      rod(head, black, V(-0.026, 0.018, 0.187 * s), V(-0.026, 0.018, 0.207 * s), 0.061, 0.052)
      for (let j = 0; j < 2; j++)
        rod(
          head,
          j ? dark : accent,
          V(-0.047, 0.082 + j * 0.039, 0.139 * s),
          V(-0.334 + j * 0.052, 0.185 + j * 0.142, 0.165 * s),
          0.07,
          0.002,
          4,
        )
    }
    box(head, accent, 0.014, 0.191, 0, 0.227, 0.036, 0.042)
  }
  bake(head)
}

function makeHead(head, character, shine) {
  if (character.special === 'moon') return yunaHead(head, character, shine)
  const { special, skin, dark, accent } = character
  const oni = special === 'inferno' || special === 'eclipse'
  const hair = oni ? 0xd4c0ac : ink
  form(head, skin, [
    [-0.155, 0.075, 0.075, 0.046],
    [-0.092, 0.131, 0.122, 0.019],
    [0.028, 0.152, 0.145],
    [0.127, 0.124, 0.121],
    [0.161, 0.064, 0.071],
  ])
  for (let s of [-1, 1]) {
    ball(head, skin, -0.02, -0.038, s * 0.14, 0.037, 0.055, 0.028)
    const eye = group(head, 0.136, -0.022, s * 0.065)
    eye.rotation.y = -s * 0.51
    box(eye, ink, 0, 0, 0, 0.027, 0.052, 0.109).rotation.x = -s * 0.23
    box(eye, shine, 0.015, -0.007, 0, 0.009, 0.019, 0.082).rotation.x = -s * 0.25
    box(eye, ink, 0.006, 0.02, 0, 0.028, 0.022, 0.13).rotation.x = -s * 0.29
  }
  if (!oni && special !== 'storm') return signatureHead(head, character, shine)
  form(head, dark, [
    [-0.175, 0.07, 0.07, 0.047],
    [-0.11, 0.146, 0.131, 0.02],
    [-0.056, 0.164, 0.149, 0.01],
    [-0.036, 0.15, 0.142, 0.006],
  ])
  ball(head, oni ? 0xbd1b13 : black, 0.133, -0.092, 0, 0.065, 0.078, 0.088)
  if (oni) {
    for (let s of [-1, 1]) {
      rod(head, 0xffdb94, V(0.16, -0.138, 0.065 * s), V(0.213, -0.073, 0.07 * s), 0.024, 0.001)
      rod(head, 0xd18e54, V(0.078, 0.08, 0.102 * s), V(0.14, 0.193, 0.162 * s), 0.053, 0.032)
      rod(head, 0xffda8b, V(0.14, 0.193, 0.162 * s), V(0.216, 0.289, 0.174 * s), 0.033, 0.001)
    }
  }
  form(head, hair, [
    [-0.11, 0.104, 0.128, -0.052],
    [0.012, 0.177, 0.167, -0.019],
    [0.136, 0.16, 0.17, -0.027],
    [0.212, 0.096, 0.103, -0.063],
  ])
  for (let j = 0; j < 20; j++) {
    const a = 2.4 * j,
      u = (j + 0.5) / 20,
      b = Math.sqrt(1 - u * u)
    const v = V(b * Math.cos(a), u, b * Math.sin(a))
    const start = v.clone().multiplyScalar(0.114)
    start.y += 0.036
    const end = v.multiplyScalar(0.206 + 0.055 * Math.sin(j * 4) ** 2).add(V(-0.105, 0.056, 0))
    rod(head, j % 3 === 0 ? (oni ? 0xefe1cc : 0x282639) : hair, start, end, 0.084, 0.002, 5)
  }
  for (const s of [-1, 1]) {
    rod(head, hair, V(0.074, 0.131, s * 0.101), V(0.051, -0.079, s * 0.165), 0.071, 0.003, 5)
    rod(head, hair, V(0.092, 0.161, s * 0.07), V(0.187, 0.019, s * 0.095), 0.071, 0.002, 5)
  }
  cyl(head, accent, 0, 0.046, 0, 0.183, 0.182, 0.061, 14).scale.x = 1.052
  cyl(head, dark, 0, 0.074, 0, 0.185, 0.186, 0.012, 14).scale.x = 1.052
  if (special === 'eclipse') {
    // A black lacquer helmet with a gold crescent crest.
    form(
      head,
      ink,
      [
        [0.066, 0.212, 0.211],
        [0.162, 0.237, 0.242],
        [0.273, 0.143, 0.154],
        [0.302, 0.067, 0.079],
      ],
      12,
    )
    cyl(head, accent, 0, 0.117, 0, 0.236, 0.241, 0.031, 12)
    for (const s of [-1, 1]) {
      const root = V(0.204, 0.091, 0),
        bend = V(0.209, 0.169, s * 0.221),
        tip = V(0.164, 0.436, s * 0.319)
      rod(head, accent, root, bend, 0.047, 0.069)
      rod(head, accent, bend, tip, 0.069, 0.004)
      rod(head, 0xffed87, V(0.244, 0.185, 0.217 * s), tip, 0.027, 0.003)
      for (let j = 0; j < 3; j++) {
        const plate = group(head, -0.063, 0.043 - j * 0.082, (0.19 + j * 0.02) * s)
        plate.rotation.x = -s * 0.195
        box(plate, dark, 0, 0, 0, 0.246, 0.109, 0.039)
        box(plate, accent, 0, -0.041, 0, 0.243, 0.012, 0.046)
      }
    }
    box(head, accent, 0.222, 0.085, 0, 0.038, 0.119, 0.119).rotation.x = 0.785
    box(head, 0xdb1c11, 0.244, 0.085, 0, 0.021, 0.063, 0.063).rotation.x = 0.785
  }
  box(head, brass, 0.188, 0.046, 0, 0.012, 0.044, 0.044).rotation.x = pi / 4
  bake(head)
}

function makeTorso(t, character) {
  if (character.special === 'moon') return yunaGi(t, character)
  const { gi, shade, skin, accent, dark, special } = character
  const oni = special !== 'storm'
  form(
    t,
    gi,
    [
      [-0.177, 0.194, 0.296],
      [-0.12, 0.185, 0.281],
      [0.036, 0.145, 0.186],
      [0.181, 0.153, 0.201],
      [0.41, 0.2, 0.29],
      [0.52, 0.185, 0.296],
      [0.617, 0.13, 0.161],
    ],
    16,
    0.049,
  )
  form(t, skin, [
    [0.25, 0.04, 0.055, 0.154],
    [0.448, 0.101, 0.163, 0.116],
    [0.562, 0.115, 0.174, 0.071],
    [0.625, 0.104, 0.108],
    [0.791, 0.09, 0.087],
  ])
  for (let s of [-1, 1]) {
    const lapel = group(t, 0.165, 0.421, s * 0.106)
    lapel.rotation.order = 'ZXY'
    lapel.rotation.z = 0.092
    lapel.rotation.x = s * 0.475
    box(lapel, shade, 0, 0, 0, 0.067, 0.482, 0.082)
    box(lapel, oni ? dark : gi, 0.019, 0, 0, 0.052, 0.495, 0.061)
    box(lapel, oni ? accent : shade, 0.046, 0.001, -s * 0.021, 0.008, 0.481, 0.012)
    rod(t, shade, V(0.148, 0.59, 0.19 * s), V(-0.086, 0.585, 0.137 * s), 0.046, 0.043)
    rod(t, shade, V(0.121, 0.073, 0.105 * s), V(0.125, 0.22, 0.151 * s), 0.025, 0.003)
    // Tied belt and hanging ends
    const tail = group(t, 0.196, 0.035, s * 0.04)
    tail.rotation.x = -s * 0.51
    tail.rotation.z = s * 0.15
    box(tail, ink, 0, -0.153, 0, 0.03, 0.325, 0.061)
    for (let k = 0; k < 3; k++) box(tail, brass, 0.017, -0.29 + k * 0.026, 0, 0.004, 0.012, 0.06)
  }
  for (let y of [0.014, 0.064]) cyl(t, ink, 0, y, 0, 0.174, 0.181, 0.054).scale.z = 1.29
  box(t, black, 0.18, 0.039, 0, 0.077, 0.089, 0.129).rotation.x = 0.32
  cyl(t, dark, 0, 0.634, 0, 0.152, 0.183, 0.121).scale.z = 1.23
  cyl(t, accent, 0.004, 0.651, 0, 0.156, 0.194, 0.079).scale.z = 1.24
  ball(t, accent, -0.166, 0.661, 0, 0.073)
  if (special === 'quake') {
    for (let i = 0; i < 22; i++) {
      const a = (i * pi) / 11
      ball(
        t,
        i === 0 ? brass : 0x401e16,
        0.242 * Math.cos(a),
        0.578 - 0.199 * Math.cos(a),
        0.306 * Math.sin(a),
        0.051,
      )
    }
  }
  if (special === 'bloom' || special === 'gale') {
    const co = special === 'bloom' ? 0xffefd9 : 0x123634
    for (const s of [-1, 1]) {
      const panel = group(t, -0.106, -0.128, s * 0.237)
      panel.rotation.x = -s * 0.307
      panel.rotation.z = -0.432
      box(panel, co, 0, 0, 0, 0.306, 0.436, 0.059)
      box(panel, brass, 0, -0.183, 0, 0.311, 0.021, 0.063)
    }
    cyl(t, accent, 0, 0.063, 0, 0.188, 0.19, 0.107).scale.z = 1.28
  }
  if (special === 'eclipse') {
    for (let i = 0; i < 5; i++) {
      const y = 0.183 + i * 0.072
      box(t, dark, 0.161 + i * 0.015, y, 0, 0.084, 0.085, 0.35 + i * 0.031)
      box(t, accent, 0.206 + i * 0.015, y - 0.037, 0, 0.015, 0.013, 0.35 + i * 0.031)
    }
    for (const s of [-1, 1]) {
      const shoulder = group(t, -0.024, 0.573, s * 0.327)
      shoulder.rotation.x = -s * 0.4
      for (let i = 0; i < 3; i++) {
        box(shoulder, gi, 0, -i * 0.082, s * i * 0.054, 0.415, 0.105, 0.238)
        box(shoulder, accent, 0, -i * 0.082 - 0.043, s * i * 0.054, 0.428, 0.022, 0.251)
      }
    }
    box(t, accent, 0.262, 0.44, 0, 0.036, 0.142, 0.142).rotation.x = 0.785
    box(t, shade, 0.283, 0.44, 0, 0.023, 0.093, 0.093).rotation.x = 0.785
  }
  if (special === 'pulse') {
    for (let j = 0; j < 4; j++)
      box(t, j === 3 ? accent : black, 0.179, 0.146 + 0.073 * j, 0, 0.044, 0.059, 0.289 + 0.026 * j)
  }
  bake(t)
}

function makeLimbs(root, s, character) {
  const { gi, shade, skin, accent, dark, special } = character
  const oni = special !== 'storm'
  const pants =
    special === 'moon'
      ? 0x221f48
      : special === 'bloom'
        ? 0x411b36
        : special === 'quake'
          ? 0x38222a
          : special === 'gale'
            ? 0x162632
            : gi
  const thigh = group(root),
    shin = group(root),
    foot = group(root)
  const upper = group(root),
    lower = group(root),
    hand = group(root)
  // Limb shapes run down the negative Y axis, with cloth gathering at the joints.
  form(
    thigh,
    pants,
    [
      [-0.59, 0.111, 0.104],
      [-0.51, 0.151, 0.137],
      [-0.451, 0.14, 0.133],
      [-0.414, 0.164, 0.147],
      [-0.246, 0.155, 0.157],
      [-0.122, 0.179, 0.17],
      [0.008, 0.144, 0.139],
      [0.098, 0.097, 0.083],
    ],
    14,
    0.081,
  )
  form(
    shin,
    pants,
    [
      [-0.394, 0.108, 0.103],
      [-0.383, 0.132, 0.125],
      [-0.325, 0.124, 0.12],
      [-0.259, 0.161, 0.143],
      [-0.11, 0.143, 0.143],
      [-0.036, 0.137, 0.127],
      [0.068, 0.092, 0.099],
    ],
    14,
    0.084,
  )
  cyl(shin, shade, 0, -0.391, 0, 0.121, 0.113, 0.034)
  cyl(shin, dark, 0, -0.456, 0, 0.088, 0.08, 0.161)
  for (let i = 0; i < 3; i++)
    cyl(shin, i === 1 ? accent : ink, 0, -0.486 + 0.034 * i, 0, 0.091, 0.09, 0.025).rotation.z =
      i * 0.08 - 0.05
  form(foot, ink, [
    [-0.113, 0.193, 0.091, 0.078],
    [-0.066, 0.2, 0.103, 0.08],
    [-0.013, 0.16, 0.093, 0.051],
    [0.064, 0.093, 0.085],
  ])
  form(foot, black, [
    [-0.116, 0.201, 0.102, 0.077],
    [-0.091, 0.204, 0.103, 0.078],
  ])
  rod(foot, dark, V(0.067, 0, 0), V(0.134, -0.04, 0), 0.089, 0.072)
  ball(upper, skin, 0, -0.237, 0, 0.119, 0.209, 0.117)
  form(
    upper,
    gi,
    [
      [-0.22, 0.154, 0.147],
      [-0.185, 0.142, 0.145],
      [-0.134, 0.154, 0.166],
      [0.023, 0.139, 0.149],
      [0.104, 0.094, 0.1],
      [0.137, 0.045, 0.045],
    ],
    12,
    0.054,
  )
  cyl(upper, shade, 0, -0.213, 0, 0.155, 0.159, 0.024)
  cyl(upper, oni ? accent : shade, 0, -0.167, 0, 0.151, 0.15, 0.014)
  form(lower, skin, [
    [-0.34, 0.068, 0.065],
    [-0.149, 0.093, 0.094],
    [-0.07, 0.104, 0.102],
    [0.026, 0.08, 0.078],
    [0.075, 0.055, 0.056],
  ])
  cyl(lower, dark, 0, -0.27, 0, 0.099, 0.071, 0.172)
  for (let j = 0; j < 4; j++)
    cyl(
      lower,
      j === 3 ? accent : black,
      0,
      -0.324 + j * 0.038,
      0,
      0.087 + j * 0.006,
      0.084 + j * 0.006,
      0.031,
    ).rotation.z = j * 0.092 - 0.1
  cyl(lower, brass, 0, -0.341, 0, 0.084, 0.082, 0.021)
  ball(hand, dark, 0.015, 0, 0, 0.121, 0.12, 0.099)
  ball(hand, accent, 0.052, 0.016, 0, 0.099, 0.105, 0.106)
  for (let i = 0; i < 4; i++)
    box(hand, black, 0.07, -0.068, (i - 1.5) * 0.043, 0.088, 0.065, 0.04).rotation.z = -0.42
  ball(hand, dark, 0.036, -0.02, -0.081 * s, 0.075, 0.054, 0.041)
  if (special === 'quake') {
    ball(upper, skin, 0, -0.079, 0, 0.186, 0.234, 0.186)
    cyl(lower, brass, 0, -0.221, 0, 0.118, 0.098, 0.219)
    for (let j = 0; j < 3; j++)
      cyl(lower, dark, 0, -0.149 - 0.064 * j, 0, 0.121 - 0.007 * j, 0.118 - 0.007 * j, 0.014)
  } else if (special === 'pulse' || special === 'gale') {
    for (let i = 0; i < 3; i++) {
      const r = 0.175 - 0.006 * i
      cyl(upper, special === 'gale' ? 0x1e3337 : 0x574b78, 0, 0.024 - i * 0.092, 0, r - 0.036, r, 0.111, 8)
      cyl(upper, i === 1 ? accent : dark, 0, -0.032 - i * 0.092, 0, r, r, 0.021, 8)
    }
    cyl(shin, dark, 0, -0.265, 0, 0.168, 0.126, 0.302, 8)
    cyl(shin, accent, 0, -0.147, 0, 0.168, 0.165, 0.025, 8)
  } else if (special === 'bloom') {
    cyl(lower, 0xffefd9, 0, -0.227, 0, 0.105, 0.083, 0.234)
    cyl(shin, 0xffefd9, 0, -0.241, 0, 0.154, 0.124, 0.324)
    for (let i = 0; i < 3; i++)
      cyl(shin, accent, 0, -0.307 + i * 0.067, 0, 0.144 + 0.009 * i, 0.143 + 0.009 * i, 0.027).rotation.z =
        i % 2 ? 0.28 : -0.28
  }
  if (special === 'eclipse') {
    for (const [part, r] of [
      [lower, 0.125],
      [shin, 0.171],
    ]) {
      for (let i = 0; i < 3; i++) {
        cyl(part, dark, 0, -0.108 - i * 0.098, 0, r, r - 0.013, 0.112, 8)
        cyl(part, accent, 0, -0.153 - i * 0.098, 0, r, r, 0.021, 8)
      }
    }
  }
  const parts = { thigh, shin, foot, upper, lower, hand }
  if (special === 'moon') yunaLimbs(parts, character)
  for (const part of Object.values(parts)) bake(part)
  return parts
}

// Analytic two-link IK, with an independent plane of flexion for every joint.
function solve(a, b, start, end, pole, l1, l2) {
  const axis = end.clone().sub(start),
    d = T.MathUtils.clamp(axis.length(), 0.052, l1 + l2 - 0.001)
  axis.normalize()
  const t = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
  const joint = start
    .clone()
    .addScaledVector(axis, t)
    .addScaledVector(
      pole.addScaledVector(axis, -pole.dot(axis)).normalize(),
      Math.sqrt(Math.max(0, l1 * l1 - t * t)),
    )
  a.position.copy(start)
  b.position.copy(joint)
  for (const [bone, target, len] of [
    [a, joint, l1],
    [b, end, l2],
  ]) {
    const dir = target.clone().sub(bone.position)
    bone.scale.y = dir.length() / len
    bone.quaternion.setFromUnitVectors(down, dir.normalize())
  }
}

export function fighter(scene, character) {
  const { special, accent, build, height } = character
  const root = group(scene),
    body = group(root),
    head = group(root)
  root.scale.set(1, height, build)
  const pony = makeHead(head, character, glow(character.light))
  makeTorso(body, character)
  const sides = [-1, 1].map((s) => makeLimbs(root, s, character))
  if (special === 'quake' || special === 'eclipse') {
    body.scale.x = 1.137
    sides.forEach((l) => l.hand.scale.setScalar(1.16))
  }
  const tails = (special === 'quake' || special === 'pulse' ? [] : [0, 1]).map(() => {
    const geo = new T.PlaneGeometry(1, 1, 18, 1)
    return mesh(
      root,
      geo,
      new T.MeshStandardMaterial({ color: accent, side: T.DoubleSide, roughness: 0.7, flatShading: true }),
    )
  })
  const shadow = mesh(
    root,
    new T.PlaneGeometry(2.42, 1.14),
    new T.MeshBasicMaterial({
      map: radial,
      color: 0x24071a,
      transparent: true,
      opacity: 0.91,
      depthWrite: false,
    }),
  )
  shadow.rotation.x = -pi / 2
  shadow.position.y = 0.019
  function pose(p, t) {
    const base = V(p.dx, p.h, 0)
    body.position.copy(base)
    body.rotation.set(p.roll, p.twist, p.lean + p.flip, 'ZXY')
    const at = (x, y, z) => V(x, y, z).applyQuaternion(body.quaternion).add(base)
    head.position.copy(at(0.028, 0.833, 0))
    head.rotation.set(p.roll * 0.7, p.look, p.lean * 0.42 - 0.086 + p.flip, 'ZXY')
    if (pony) {
      pony.rotation.z =
        -0.31 + 0.088 * Math.sin(t * 5) - 0.28 * Math.sin(p.flip) - 0.38 * Math.max(0, p.h - 1)
      pony.rotation.y = 0.108 * Math.sin(t * 4.3) - 0.47 * Math.sin(p.spin * 0.5)
    }
    sides.forEach(({ thigh, shin, foot, upper, lower, hand }, i) => {
      const s = i * 2 - 1
      const hip = local(0, 0, s * 0.139, p.hip)
        .applyAxisAngle(lateral, p.flip)
        .add(base)
      foot.position.copy(p.feet[i]).sub(base).applyAxisAngle(lateral, p.flip).add(base)
      foot.rotation.set(0, p.toe[i], p.pitch[i] + p.flip, 'ZYX')
      const pole = local(1, 0.17, s * 0.54, p.hip)
      if (p.knee[i]) pole.lerp(p.knee[i], p.blend)
      solve(thigh, shin, hip, foot.position, pole.applyAxisAngle(lateral, p.flip), 0.535, 0.532)
      const shoulder = at(0, 0.492, s * 0.281)
      hand.position.copy(p.hands[i]).applyAxisAngle(UP, p.spin).applyAxisAngle(lateral, p.flip).add(base)
      hand.rotation.set(0, p.spin, p.palm[i] + p.flip, 'ZXY')
      solve(
        upper,
        lower,
        shoulder,
        hand.position,
        local(-0.35, -1, s * 0.61, p.twist).applyAxisAngle(lateral, p.flip),
        0.362,
        0.372,
      )
    })
    tails.forEach((m, k) => {
      const attr = m.geometry.attributes.position,
        anchor = pony ? at(-0.167, 0.076, 0) : at(-0.167, 0.653, 0)
      for (let j = 0; j < 19; j++) {
        const f = j / 18,
          phase = t * 6 - f * 5 + k * 0.9
        const a = p.spin - 0.59 * f * Math.sin(p.spin) - 0.15 * Math.sin(phase)
        const v = local(
          -(0.84 - 0.19 * k) * f,
          -(0.29 + 0.29 * k) * f + f * 0.132 * Math.sin(phase) + 0.055 * Math.sin(f * 6),
          0.105 * f * Math.cos(phase),
          a,
        ).add(anchor)
        if (pony) v.y = Math.max(0.086, v.y)
        const r = (0.063 - 0.014 * k) * (1 - 0.45 * f)
        attr.setXYZ(j, v.x, v.y + r, v.z)
        attr.setXYZ(j + 19, v.x - 0.03 * f, v.y - r, v.z + 0.015)
      }
      attr.needsUpdate = true
      m.geometry.computeVertexNormals()
      m.frustumCulled = false
    })
    shadow.material.opacity = 0.93 - Math.max(0, p.h - 0.91) * 0.43
  }
  return { root, pose, sides, head, body }
}
