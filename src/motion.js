import { Vector3 } from 'three'
const V = (...a) => new Vector3(...a),
  pi = Math.PI,
  UP = V(0, 1, 0)
export const clamp = (a, b = 0, c = 1) => Math.min(c, Math.max(a, b))
export const mix = (a, b, t) => a + (b - a) * t
export function smooth(a, b, t) {
  const u = clamp((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
const arc = (t) => 4 * clamp(t) * (1 - clamp(t))
export const moves = {
  jab: { duration: 0.32, hit: 0.4, damage: 5, reach: 1.55, limb: 0 },
  cross: { duration: 0.38, hit: 0.43, damage: 7, reach: 1.55, limb: 1 },
  kick: { technique: 'High Roundhouse', duration: 0.49, hit: 0.48, damage: 8, reach: 1.85, limb: 3 },
  sweep: { technique: 'Low Sweep', duration: 0.53, hit: 0.5, damage: 8, reach: 1.82, limb: 2 },
  knee: {
    technique: 'Oni Knee',
    duration: 0.43,
    hit: 0.44,
    space: 1.05,
    damage: 9,
    reach: 1.4,
    limb: 3,
    levels: [1.27],
    joint: 'knee',
    push: 0.67,
  },
  crusher: {
    technique: 'Cinder Heel',
    duration: 0.56,
    hit: 0.55,
    damage: 9,
    reach: 1.73,
    limb: 2,
    levels: [1.01],
    push: 1.54,
  },
  hook: { technique: 'Fox Hook', duration: 0.39, hit: 0.5, damage: 7, reach: 1.78, limb: 2, levels: [1.59] },
  swallow: {
    technique: 'Swallow Turn',
    duration: 0.49,
    hit: 0.56,
    damage: 8,
    reach: 1.88,
    limb: 3,
    levels: [1.42],
  },
  stamp: {
    technique: 'Iron Stamp',
    duration: 0.54,
    hit: 0.53,
    damage: 9,
    reach: 1.63,
    limb: 2,
    levels: [0.48],
    push: 1.51,
  },
  boot: {
    technique: 'Mountain Push',
    duration: 0.57,
    hit: 0.47,
    damage: 10,
    reach: 1.87,
    limb: 3,
    levels: [1.05],
    push: 2.26,
  },
  reap: {
    technique: 'Reed Cutter',
    duration: 0.41,
    hit: 0.44,
    damage: 7,
    reach: 1.88,
    limb: 3,
    levels: [0.29],
    push: 0.7,
  },
  windmill: {
    technique: 'Windmill',
    duration: 0.62,
    hit: 0.57,
    damage: 9,
    reach: 1.9,
    limb: 2,
    levels: [1.46],
  },
  piston: {
    technique: 'Piston Kick',
    duration: 0.35,
    hit: 0.41,
    damage: 7,
    reach: 1.7,
    limb: 2,
    levels: [1.08],
    push: 1.71,
  },
  recoil: {
    technique: 'Jet Reversal',
    duration: 0.49,
    hit: 0.53,
    damage: 9,
    reach: 1.92,
    limb: 3,
    levels: [1.31],
  },
  crane: {
    technique: 'Crane Wing',
    duration: 0.45,
    hit: 0.47,
    damage: 8,
    reach: 1.79,
    limb: 2,
    levels: [1.65],
    push: 0.82,
  },
  lunar: {
    technique: 'Moonrise',
    duration: 0.62,
    hit: 0.36,
    damage: 8,
    reach: 1.95,
    limb: 3,
    levels: [1.52],
  },
  moon: {
    label: 'Moonfall',
    special: true,
    duration: 1.21,
    hit: 0.739,
    beats: [0.186, 0.473, 0.739],
    limbs: [2, 3, 2],
    levels: [0.71, 1.58, 1.18],
    space: 1.23,
    damage: 14,
    launch: 0.63,
    reach: 2.06,
    limb: 2,
  },
  snap: { duration: 0.44, hit: 0.46, damage: 8, reach: 1.8, limb: 2, levels: [1.15] },
  body: { duration: 0.34, hit: 0.45, damage: 7, reach: 1.58, limb: 1, levels: [0.98] },
  rise: {
    space: 1.04,
    launch: 0.83,
    duration: 0.66,
    hit: 0.48,
    damage: 13,
    reach: 1.58,
    limb: 1,
    label: 'Sky Breaker',
  },
  wheel: { duration: 0.72, hit: 0.59, damage: 16, reach: 1.93, limb: 3, label: 'Cyclone Kick' },
  fly: { duration: 0.69, hit: 0.57, damage: 15, reach: 2, limb: 2, label: 'Flying Dragon' },
  axe: { duration: 0.66, hit: 0.56, damage: 15, reach: 1.97, limb: 3, label: 'Falling Star' },
  backfist: { duration: 0.66, hit: 0.57, damage: 15, reach: 1.62, limb: 1, label: 'Iron Whirl' },
  palms: { duration: 0.62, hit: 0.48, damage: 16, reach: 1.61, limb: 0, levels: [1.12], label: 'Twin Palms' },
  comet: { duration: 0.71, hit: 0.52, damage: 16, reach: 1.72, limb: 1, label: 'Comet Punch' },
  scissors: {
    duration: 0.85,
    hit: 0.29,
    beats: [0.29, 0.62],
    limbs: [2, 3],
    levels: [1.11, 1.58],
    damage: 12,
    reach: 1.91,
    limb: 3,
    label: 'Scissor Kick',
  },
  storm: {
    duration: 1.24,
    hit: 0.738,
    beats: [0.072, 0.257, 0.738],
    limbs: [0, 1, 3],
    space: 1.24,
    special: true,
    damage: 12,
    reach: 2.08,
    limb: 3,
    label: 'Thunder Rush',
  },
  eclipse: {
    label: 'Solar Eclipse',
    special: true,
    duration: 1.29,
    hit: 0.744,
    beats: [0.182, 0.43, 0.744],
    limbs: [0, 3, 1],
    levels: [1.32, 1.52, 1.09],
    space: 1.18,
    damage: 22,
    launch: 0.72,
    reach: 2.08,
    limb: 1,
  },
  inferno: {
    duration: 1.04,
    hit: 0.58,
    beats: [0.22, 0.58],
    limbs: [0, 1],
    levels: [1, 1.67],
    special: true,
    space: 1.09,
    launch: 0.93,
    damage: 18,
    reach: 1.84,
    limb: 1,
    label: 'Hellfire Fist',
  },
  bloom: {
    duration: 1.22,
    hit: 0.68,
    beats: [0.21, 0.445, 0.68],
    limbs: [3, 3, 3],
    levels: [0.91, 1.39, 1.64],
    special: true,
    damage: 13,
    reach: 2.01,
    limb: 3,
    label: 'Blossom Spiral',
  },
  quake: {
    duration: 1.02,
    hit: 0.595,
    levels: [0.21],
    special: true,
    launch: 1.03,
    space: 1.72,
    damage: 24,
    reach: 2.6,
    limb: 1,
    label: 'Earth Splitter',
  },
  gale: {
    duration: 0.95,
    hit: 0.687,
    beats: [0.23, 0.687],
    limbs: [2, 3],
    levels: [0.38, 1.28],
    special: true,
    damage: 16,
    reach: 1.99,
    limb: 3,
    label: 'Jade Tempest',
  },
  pulse: {
    duration: 1.16,
    hit: 0.726,
    beats: [0.105, 0.223, 0.341, 0.459, 0.726],
    limbs: [0, 1, 0, 1, 0],
    levels: [1.51, 1.22, 1.51, 1.22, 1.33],
    special: true,
    space: 1.13,
    damage: 7,
    reach: 2.17,
    limb: 0,
    label: 'Void Barrage',
  },
}
export const combos = {
  JJJ: 'rise',
  JJK: 'wheel',
  JKK: 'fly',
  JKJ: 'backfist',
  KKK: 'axe',
  KKJ: 'comet',
  KJJ: 'palms',
  KJK: 'scissors',
}

// A queued input can start while the previous limb is still returning to guard.
// Continue the outgoing pose briefly without delaying the next impact.
export function motion(f, t) {
  const next = poseFor(f, t)
  const recovery = f.action?.recovery
  if (!recovery || f.stun > 0 || f.down) return next
  const spec = moves[f.action.key]
  const dt = f.action.u * spec.duration
  const weight = smooth(0, Math.min(0.104, (spec.beats?.[0] ?? spec.hit) * spec.duration * 0.79), dt)
  if (weight >= 1) return next
  const u = Math.min(1, recovery.u + dt / moves[recovery.key].duration)
  const prev = poseFor({ ...f, action: { key: recovery.key, u } }, t)
  const angle = (a, b) => b + Math.atan2(Math.sin(a - b), Math.cos(a - b)) * (1 - weight)
  for (const key of ['h', 'dx', 'blend']) next[key] = mix(prev[key], next[key], weight)
  for (const key of ['hip', 'twist', 'lean', 'roll', 'look', 'spin', 'flip'])
    next[key] = angle(prev[key], next[key])
  for (let i = 0; i < 2; i++) {
    for (const key of ['hands', 'feet']) next[key][i].lerp(prev[key][i], 1 - weight)
    for (const key of ['palm', 'pitch', 'toe']) next[key][i] = angle(prev[key][i], next[key][i])
    if (prev.knee[i]) {
      if (next.knee[i]) next.knee[i].lerp(prev.knee[i], 1 - weight)
      else next.knee[i] = prev.knee[i]
    }
  }
  return next
}

function poseFor(f, t) {
  const time = t + (f.cpu ? 1.4 : 0),
    breathe = Math.sin(time * 4.8),
    step = Math.sin(f.step) * f.walk
  const p = {
    dx: 0.024 * breathe,
    h: 0.876 + 0.024 * breathe + 0.042 * Math.abs(step),
    hip: -0.66,
    twist: -0.87 + 0.05 * breathe,
    lean: -0.123,
    roll: 0,
    look: -0.145,
    spin: 0,
    flip: 0,
    feet: [
      V(0.525 + 0.16 * step, 0.113 + Math.max(0, Math.cos(f.step) * f.walk) * 0.14, -0.207),
      V(-0.542 - 0.16 * step, 0.113 + Math.max(0, -Math.cos(f.step) * f.walk) * 0.14, 0.229),
    ],
    toe: [-0.17, -1.16],
    pitch: [0, 0],
    hands: [
      V(0.684 + 0.032 * breathe, 0.611 + 0.022 * breathe, -0.142),
      V(0.223, 0.548 - 0.023 * breathe, 0.351),
    ],
    knee: [null, null],
    blend: 0,
    palm: [0.68, 0.98],
  }
  function body(w, h, dx, twist, lean, hip = twist * 0.73, look = -0.1) {
    for (const [k, v] of Object.entries({ h, dx, twist, lean, hip, look })) p[k] = mix(p[k], v, w)
  }
  const fist = (i, w, x, y, z, angle = 0) => {
    p.hands[i].lerp(V(x, y, z), w)
    p.palm[i] = mix(p.palm[i], angle, w)
  }
  function foot(i, w, x, y, z, pitch = 0, toe = 0, knee) {
    p.feet[i].lerp(V(x, y, z), w)
    p.pitch[i] = mix(p.pitch[i], pitch, w)
    p.toe[i] = mix(p.toe[i], toe, w)
    if (knee) {
      p.knee[i] = knee
      p.blend = w
    }
  }
  function turn(theta) {
    p.spin = theta
    p.hip += theta
    p.twist += theta
    p.look += theta
    for (let i = 0; i < 2; i++) {
      p.feet[i].applyAxisAngle(UP, theta)
      p.toe[i] += theta
      p.knee[i]?.applyAxisAngle(UP, theta)
    }
  }
  switch (f.character?.special) {
    case 'eclipse':
      body(1, 0.916 + 0.02 * breathe, -0.049, -0.27, -0.052)
      fist(0, 1, 0.49, 0.543, -0.318, 1.3)
      fist(1, 1, 0.154, 0.212, 0.443, 0.17)
      p.feet[1].x -= 0.102
      break
    case 'quake':
      body(1, 0.79 + 0.019 * breathe, -0.042, -0.42, -0.22)
      fist(0, 1, 0.586, 0.443, -0.33, 1.27)
      fist(1, 1, 0.244, 0.367, 0.372, 1.34)
      p.feet[0].x += 0.086
      p.feet[1].x -= 0.086
      break
    case 'bloom':
      body(1, 0.941 + 0.033 * breathe, 0, -1.126, -0.094)
      fist(0, 1, 0.726, 0.528 + 0.041 * breathe, -0.081, 1.37)
      fist(1, 1, 0.069, 0.701, 0.203, 1.01)
      p.feet[0].x -= 0.121
      p.feet[1].x += 0.119
      break
    case 'gale':
      body(1, 0.776 + 0.016 * breathe, -0.128, -1.093, -0.262)
      fist(0, 1, 0.723, 0.412, -0.19, 0.324)
      fist(1, 1, -0.089, 0.154, 0.28, 0.394)
      break
    case 'moon':
      body(1, 0.963 + 0.014 * breathe, -0.093, -1.033, -0.038)
      fist(0, 1, 0.698, 0.439 + 0.051 * breathe, -0.12, 1.223)
      fist(1, 1, 0.213, 0.503, 0.261, 1.19)
      p.feet[1].x += 0.207
      foot(0, 1 - f.walk, 0.211, 0.429 + 0.018 * breathe, -0.131, -0.977, 0, V(0.914, 0.4, -0.14))
      break
    case 'pulse':
      fist(0, 1, 0.511, 0.786, -0.139, 1.16)
      fist(1, 1, 0.321, 0.564, 0.292, 1.09)
      p.lean = -0.196
      break
  }
  if (f.block) {
    body(1, 0.79, -0.063, -0.57, -0.19)
    fist(0, 1, 0.44, 0.809, -0.11, 1.3)
    fist(1, 1, 0.393, 0.811, 0.136, 1.3)
  }
  if (f.warn > 0) {
    const q = smooth(0.4, 0.1, f.warn)
    body(q, 0.75, -0.126, -1.18, -0.21)
    fist(1, q, -0.124, 0.31, 0.272)
  }
  if (f.stun > 0 || f.down) {
    const a = f.down
      ? 1
      : Math.sin(clamp(f.stun / f.stunTotal) * 1.69) * mix(0.22, 1, smooth(0, 0.077, f.stunTotal - f.stun))
    const fall = f.down ? smooth(0.09, 0.59, f.fall) : 0
    const lift = f.launch * arc(f.down ? f.fall / 0.52 : 1 - f.stun / f.stunTotal)
    body(a, 0.87 + lift - 0.672 * fall, -0.21 - 0.11 * fall, -0.38, 0.49 + fall * 1.07, -0.38, -0.45)
    fist(0, a, 0.471, 0.325, -0.41)
    fist(1, a, -0.126, 0.21, 0.558)
    foot(0, a, 0.55, 0.114 + lift + 0.13 * fall, -0.19, 0.73 * a)
    foot(1, a, -0.604 + fall * 1.04, 0.115 + lift + 0.062 * fall, 0.26, 0.7 * fall, -0.86)
    p.roll = 0.12 * a
    return p
  }
  if (!f.action) return p
  let { key, u } = f.action
  if (key === 'storm') {
    if (u < 0.36) {
      key = u < 0.18 ? 'jab' : 'cross'
      u = (u % 0.18) / 0.18
    } else {
      // Thunder Rush ends with a tucked forward somersault into a heel drop.
      u = (u - 0.36) / 0.64
      const load = smooth(0, 0.085, u) * (1 - smooth(0.085, 0.244, u))
      const tuck = smooth(0.04, 0.236, u) * (1 - smooth(0.63, 0.91, u))
      const drop = smooth(0.416, 0.587, u) * (1 - smooth(0.675, 0.93, u))
      const height = 0.904 + 0.887 * arc((u - 0.086) / 0.788)
      body(load, 0.663, -0.03, -0.83, -0.4)
      body(tuck, height, 0.036, 0.42, -0.295)
      body(drop, height, 0.079, 0.931, 0.637)
      fist(0, tuck, 0.154, 0.443, -0.385, 0.48)
      fist(1, tuck, 0.266, 0.452, 0.314, 0.93)
      foot(0, tuck, -0.292, height - 0.577, -0.13, -1.33, -0.38, V(0.72, 0.49, -0.19))
      foot(1, tuck, 0.292, height - 0.347, 0.242, -0.86, 0, V(0.51, 1.31, 0.19))
      foot(1, drop, 1.231, height - 0.128, 0.028, -0.26, 0, V(0.516, 0.72, 0.24))
      p.flip = -2 * pi * smooth(0.104, 0.571, u)
      return p
    }
  }
  const spec = moves[key],
    strike = spec.hit
  const wind = smooth(0, strike * 0.52, u) * (1 - smooth(strike * 0.5, strike, u))
  const snap = smooth(strike * 0.41, strike, u) * (1 - smooth(strike + 0.086, 1, u))
  const full = smooth(0, strike * 0.57, u) * (1 - smooth(strike + 0.13, 1, u))
  const lift = arc((u - 0.17) / 0.73)
  // Chamber, extension and recovery share a continuous time base with hit detection.
  const beat = (t, peak, before, after) =>
    smooth(peak - before, peak, t) * (1 - smooth(peak + 0.027, peak + after, t))
  if (key === 'knee') {
    body(wind, 0.71, -0.08, -1.15, -0.3)
    body(snap, 1.15, 0.362, 0.92, -0.118, 1.035)
    foot(1, full, 0.434, 0.73, 0.147, -1.36, -0.43, V(1, 0.73, 0.09))
    foot(0, snap, -0.219, 0.383, -0.106, -0.85, -0.35)
    fist(0, full, 0.13, 0.8, -0.25, 1.4)
    fist(1, wind, 0.31, 0.947, 0.23, 1.06)
    fist(1, snap, 0.51, 0.19, 0.28, -0.89)
  } else if (key === 'crusher') {
    const cut = smooth(0.29, 0.57, u)
    const reach = smooth(0.1, 0.294, u) * (1 - smooth(0.61, 0.96, u))
    body(full, 0.978, 0.023, -1.03, 0.236)
    body(snap, 0.804, 0.132, -0.875, -0.214)
    foot(1, full, -0.23, 0.114, 0.174, 0, -0.96)
    foot(
      0,
      reach,
      0.152 + 1.052 * Math.cos(1.16 - cut),
      0.875 + 1.094 * Math.sin(1.16 - cut),
      -0.12,
      0.99 - 0.72 * cut,
      0,
      V(0.51, 1, -0.13),
    )
    fist(0, full, 0.36, 0.91 - 0.68 * cut, -0.32, -0.57)
    fist(1, full, -0.4, 0.28, 0.24, -0.75)
  } else if (key === 'hook') {
    const hook = smooth(0.24, 0.79, u) * pi
    body(full, 0.994, 0.052, -1.38, 0.414)
    foot(1, full, -0.13, 0.114, 0.124, 0, -1.34)
    foot(
      0,
      full,
      0.566 + 0.526 * Math.sin(hook),
      1.39 + 0.191 * Math.sin(hook),
      -0.73 * Math.cos(hook),
      0.13,
      -0.78 * Math.cos(hook),
      V(0.42, 1, -0.32),
    )
    fist(0, full, 0.44, 0.44, -0.358, 1.38)
    fist(1, full, -0.63, 0.65, 0.16, 0.45)
  } else if (key === 'swallow') {
    const h = 0.871 + lift * 0.59
    body(wind, 0.676, -0.093, -1.213, -0.36)
    body(full, h, 0.067, 1.3, 0.77, 1.51)
    foot(0, full, -0.536, h - 0.661, -0.115, -1.263, -0.76, V(0.5, 0.4, -0.23))
    foot(1, full, 0.303, h - 0.392, 0.296, -0.92, -0.38)
    foot(1, snap, 1.259, h + 0.062, 0.073, -0.16, 0, V(0.45, 0.86, 0.21))
    fist(0, full, -0.846, 0.171, -0.493)
    fist(1, full, 0.085, 0.768, 0.536, 0.78)
    turn(-2 * pi * smooth(0.018, strike, u))
  } else if (key === 'stamp') {
    body(wind, 0.943, -0.179, -1.083, 0.113)
    body(snap, 0.666, 0.189, -0.672, -0.302)
    foot(1, full, -0.396, 0.114, 0.298, 0, -1.128)
    foot(0, full, 0.268, 0.746, -0.33, 0.012, 0, V(1, 0.71, -0.53))
    foot(0, snap, 1.211, 0.468, -0.123, 0.352, 0, V(0.77, 0.74, -0.45))
    fist(0, wind, 0.464, 0.932, -0.31, 1.08)
    fist(0, snap, 0.61, 0.052, -0.267, -0.49)
    fist(1, full, 0.015, 0.427, 0.43, 0.774)
  } else if (key === 'boot') {
    body(full, 0.919, 0.03, 0.631, 0.156)
    body(snap, 0.921, 0.146, 1.229, 0.595)
    foot(0, full, -0.113, 0.114, -0.166, 0, -1.47)
    foot(1, full, 0.386, 0.799, 0.136, 0.317, 0, V(0.8, 1, 0.26))
    foot(1, snap, 1.289, 1.043, 0.091, 1.131, 0, V(0.76, 1, 0.27))
    fist(0, full, -0.69, 0.562, -0.243, 1.47)
    fist(1, full, 0.538, 0.61, 0.13, 1.166)
  } else if (key === 'reap') {
    body(full, 0.38, 0.096, 1.14, 0.47, 1.28)
    foot(0, full, -0.384, 0.114, -0.206, 0, -1.495, V(0.44, 0.938, -0.568))
    foot(1, full, 0.35, 0.269, 0.668, -0.14, -1.15)
    foot(1, snap, 1.251, 0.275, 0.476 - 0.877 * smooth(0.252, 0.686, u), -0.064, 0.17, V(0.6, 0.58, 0.21))
    fist(0, full, -0.666, -0.259, -0.178, -1.25)
    fist(1, full, 0.45, 0.562, 0.24, 1.03)
  } else if (key === 'windmill') {
    // Drop onto one hand and scissor both legs overhead.
    const plant = smooth(0, 0.388, u) * (1 - smooth(0.686, 0.978, u))
    body(plant, 0.832, 0.083, -0.83, 1.85, -0.962, 0.21)
    fist(1, plant, -0.681, -0.722, 0.182, -1.62)
    fist(0, plant, -0.719, 0.383, -0.387, 2.52)
    foot(1, plant, -0.428, 1.764, 0.186, 1.56, 0, V(0.34, 0.1, 0.79))
    foot(0, plant, 0.673, 0.34, -0.368, -0.619)
    foot(0, snap, 1.085, 1.472, -0.035, 0.316, 0, V(0.58, 0.814, -0.25))
  } else if (key === 'piston') {
    body(full, 0.859, 0.16, -1.37, 0.071)
    foot(1, full, -0.414, 0.114, 0.151, 0, -0.886)
    foot(0, full, 0.346, 0.723, -0.106, 0.227, 0, V(0.7, 0.82, -0.2))
    foot(0, snap, 1.322, 1.095, -0.016, 0.656, 0, V(0.91, 1, -0.13))
    fist(0, full, 0.342, 0.742, -0.093, 1.19)
    fist(1, full, 0.213, 0.632, 0.129, 1.23)
  } else if (key === 'recoil') {
    const spin = smooth(0, strike, u)
    body(full, 0.998, 0.084, 2.46, 1.128, 2.024, 1.02)
    foot(0, full, -0.215, 0.115, -0.194, 0, -1.373)
    foot(1, full, 0.22, 0.711, 0.191, -1.183, -0.353, V(-0.691, -0.116, 0.37))
    foot(1, snap, 1.224, 1.32, -0.046, -0.754, 0, V(-0.2, -0.77, 0.218))
    fist(0, full, -0.539, 0.286, -0.225, 1.62)
    fist(1, full, -0.914, 0.589, 0.299, 2.89)
    turn(2 * pi * spin)
  } else if (key === 'crane') {
    body(full, 1.062, 0.087, -1.133, 0.263)
    foot(1, full, -0.087, 0.139, 0.147, -0.147, -0.923)
    foot(0, full, 0.12, 0.781, -0.194, -1.28, 0, V(0.86, 0.61, -0.24))
    foot(0, snap, 1.104, 1.66, -0.128, 0.602, 0, V(0.37, 1, -0.14))
    fist(0, full, 0.575, 0.564, -0.519, 0.123)
    fist(1, full, -0.663, 0.92, 0.19, 2.13)
  } else if (key === 'lunar') {
    const h = 0.914 + 0.79 * arc((u - 0.086) / 0.777)
    const air = smooth(0.087, 0.281, u) * (1 - smooth(0.7, 0.925, u))
    const rise = beat(u, strike, 0.208, 0.266)
    body(wind, 0.692, -0.14, -0.27, -0.32)
    body(air, h, 0.04, 0.58, 0.077)
    body(rise, h, 0.074, 1.23, 0.506)
    fist(0, air, -0.44, 0.72, -0.44, 2.15)
    fist(1, air, 0.294, 0.376, 0.267, 1.53)
    foot(0, air, -0.269, h - 0.722, -0.14, -1.15, -0.46)
    foot(1, air, 0.303, h - 0.434, 0.151, -0.971, 0, V(0.95, 0.83, 0.116))
    foot(1, rise, 1.239, h - 0.094, 0.082, 0.295, 0, V(0.686, 1, 0.21))
    p.flip = 2 * pi * smooth(strike, 0.811, u)
  } else if (key === 'moon') {
    // Launch from a low kick, spin at the apex, then dive heel first.
    const [low, high, dive] = spec.beats
    const a = beat(u, low, 0.17, 0.165),
      b = beat(u, high, 0.17, 0.156),
      c = beat(u, dive, 0.156, 0.223)
    const h = 0.829 + 0.914 * arc((u - 0.223) / 0.61)
    const air = smooth(0.204, 0.35, u) * (1 - smooth(0.722, 0.887, u))
    body(a, 0.723, 0.062, -1.19, -0.196)
    body(air, h, 0.047, 0.45, 0.16)
    body(b, h, 0.046, 1.1, 0.71)
    body(c, h, 0.074, -1.35, 0.312)
    foot(0, a, 1.177, 0.702, -0.098, 0.113, 0, V(0.8, 0.6, -0.19))
    foot(1, a, -0.275, 0.114, 0.26, 0, -0.91)
    foot(0, air, -0.311, h - 0.673, -0.116, -1.32, -0.7, V(0.6, 0.55, -0.158))
    foot(1, air, 0.222, h - 0.442, 0.254, -0.707, 0, V(0.77, 0.81, 0.19))
    foot(1, b, 1.224, h - 0.166, 0.023, -0.163, 0, V(0.66, 0.83, 0.14))
    foot(0, c, 1.24, h - 0.145, -0.101, 0.391, 0, V(0.71, 0.93, -0.21))
    foot(1, c, -0.512, h - 0.589, 0.113, -1.216, -0.63)
    fist(0, air, -0.274, 0.621, -0.36, 1.56)
    fist(1, air, 0.049, 0.52, 0.314, 1.27)
    fist(0, b, -0.951, 0.112, -0.163, 2.77)
    fist(1, c, -0.598, 0.835, 0.227, 2.1)
    fist(0, c, 0.367, 0.497, -0.412, 0.61)
    turn(2 * pi * smooth(low + 0.043, high, u))
  } else if (key === 'snap') {
    body(full, 0.953, 0.008, -1.23, 0.22)
    foot(1, full, -0.222, 0.114, 0.19, 0, -0.96)
    foot(0, full, 0.52, 0.78, -0.18, -0.86, 0, V(0.91, 1, -0.17))
    foot(0, snap, 1.173, 1.16, -0.086, 0.16, 0, V(0.5, 1, -0.12))
    fist(0, full, 0.295, 0.58, -0.291, 0.78)
    fist(1, full, -0.365, 0.29, 0.26)
  } else if (key === 'body') {
    body(wind, 0.69, -0.12, -1.36, -0.28)
    body(snap, 0.632, 0.242, 0.79, -0.415)
    fist(1, wind, -0.191, 0.305, 0.28)
    fist(1, snap, 0.977, 0.334, 0.021, 0.23)
    fist(0, full, 0.014, 0.635, -0.255, 1.25)
    foot(1, snap, -0.461, 0.16, 0.24, -0.39, -0.44)
  } else if (key === 'palms') {
    body(wind, 0.655, -0.17, -0.28, -0.088)
    body(snap, 0.762, 0.294, -0.045, -0.283)
    for (let i = 0; i < 2; i++) {
      const side = i * 2 - 1
      fist(i, wind, 0.075, 0.306, 0.32 * side, 1.5)
      fist(i, snap, 0.86, 0.37 + 0.095 * side, 0.128 * side, 1.47)
    }
    foot(1, snap, -0.604, 0.138, 0.26, -0.175, -0.79)
    foot(0, snap, 0.742, 0.113, -0.16)
  } else if (key === 'backfist') {
    body(full, 0.794, 0.072, 0.756, -0.147)
    fist(1, full, 0.176, 0.682, -0.092, 1.8)
    fist(1, snap, 1.021, 0.739, 0.018, 0.32)
    fist(0, full, -0.234, 0.306, -0.317, 0.85)
    foot(0, full, -0.087, 0.115, -0.152, 0, -0.55)
    foot(1, full, 0.476, 0.289, 0.218, -0.74, 0.65)
    foot(1, snap, 0.595, 0.113, 0.156)
    turn(2 * pi * smooth(0.018, 0.58, u))
  } else if (key === 'comet') {
    body(wind, 0.62, -0.095, -1.31, -0.42)
    body(full, 0.862 + 0.534 * lift, 0.057, 0.786, -0.71)
    fist(1, full, 0.209, 0.721, 0.37)
    fist(1, snap, 1.161, 0.257, 0.035, -0.08)
    fist(0, full, -0.228, 0.321, -0.396)
    foot(0, full, -0.9, 0.357 + lift * 0.62, -0.128, -0.71)
    foot(1, full, 0.143, 0.334 + lift * 0.28, 0.223, -1.28, -0.46, V(0.79, 0.315, 0.215))
  } else if (key === 'scissors') {
    const high = arc((u - 0.065) / 0.84),
      a = beat(u, 0.29, 0.177, 0.169),
      b = beat(u, 0.62, 0.178, 0.225)
    const air = smooth(0.024, 0.225, u) * (1 - smooth(0.713, 0.958, u))
    const y = 0.836 + 0.561 * high
    body(air, y, 0, mix(-1.25, 1.012, smooth(0.305, 0.597, u)), 0.57)
    for (let i = 0; i < 2; i++) {
      const side = 2 * i - 1
      foot(i, air, -0.183, y - 0.73, side * 0.206, -1.29, -0.45, V(0.72, 0.15, 0.23 * side))
      fist(i, air, -0.064, 0.49, 0.478 * side, 0.88)
    }
    foot(0, a, 1.212, 1.098, -0.091, -0.225, 0, V(1, 1, -0.18))
    foot(1, b, 1.189, 1.585, 0.034, 0.187, 0, V(1, 1, 0.18))
  } else if (key === 'eclipse') {
    // A palm strike, turning kick and overhead smash in a single leap.
    const [palm, kick, smash] = spec.beats
    const a = beat(u, palm, 0.15, 0.15),
      b = beat(u, kick, 0.144, 0.186),
      c = beat(u, smash, 0.157, 0.246)
    const leap = arc((u - 0.217) / 0.518)
    body(a, 0.762, 0.204, -1.061, -0.225)
    fist(0, a, 1.013, 0.56, -0.075, 1.44)
    body(leap, 0.92 + 0.588 * leap, 0.052, 0.916, 0.323)
    foot(0, leap, -0.363, 0.171 + 0.63 * leap, -0.215, -0.92, -0.72)
    foot(1, leap, 0.244, 0.871, 0.167, -1.23, 0, V(0.51, 1.04, 0.23))
    foot(1, b, 1.211, 1.514, 0.067, 0.041, 0, V(0.46, 1, 0.17))
    fist(0, leap, -0.556, 0.344, -0.282, 2.52)
    fist(1, leap, 0.21, 1.069, 0.328, 1.496)
    body(c, 0.697, 0.19, 0.976, -0.55)
    foot(0, c, -0.492, 0.12, -0.22, 0, -1.186)
    foot(1, c, 0.688, 0.114, 0.117)
    fist(1, c, 1.041, 0.371, 0.086, -0.71)
    fist(0, c, 0.016, 0.344, -0.29, 0.349)
    turn(2 * pi * smooth(palm + 0.028, kick, u))
  } else if (key === 'inferno') {
    const dig = beat(u, 0.22, 0.186, 0.171),
      load = beat(u, 0.377, 0.16, 0.166)
    body(dig, 0.67, 0.213, -1.144, -0.387)
    fist(0, dig, 0.99, 0.33, -0.105)
    body(load, 0.591, -0.168, -1.253, -0.388)
    fist(1, load, -0.131, 0.175, 0.28)
    const launch = beat(u, 0.58, 0.174, 0.389)
    body(launch, 1.186, 0.226, 1.1, 0.063)
    fist(1, launch, 0.904, 0.682, 0.11, 1.186)
    fist(0, launch, -0.315, 0.264, -0.344)
    foot(0, launch, -0.53, 0.31, -0.12, -0.91, -0.41)
    foot(1, launch, 0.401, 0.68, 0.145, -1.189, 0, V(0.76, 0.6, 0.126))
  } else if (key === 'bloom') {
    const air = smooth(0.012, 0.19, u) * (1 - smooth(0.751, 0.96, u))
    const y = 0.808 + 0.496 * arc((u - 0.114) / 0.732)
    body(air, y, 0.03, 0.992, 0.535, 0.981)
    fist(0, air, -0.611, 0.41, -0.236, 0.33)
    fist(1, air, 0.344, 0.574, 0.258, 1.37)
    foot(0, air, -0.105, y - 0.706, -0.157, -1.146, 0, V(0.63, 0.08, -0.24))
    foot(1, air, 0.452, y - 0.387, 0.24, -0.739, 0, V(0.68, 1, 0.24))
    for (const [j, time] of spec.beats.entries()) {
      const a = beat(u, time, 0.113, 0.148)
      foot(1, a, 1.183, spec.levels[j], 0.041, (j - 1) * 0.307, 0, V(0.56, 1, 0.21))
    }
    turn(2 * pi * (smooth(0.211, 0.446, u) + smooth(0.453, 0.682, u)))
  } else if (key === 'quake') {
    const leap = arc((u - 0.051) / 0.533),
      slam = beat(u, 0.603, 0.184, 0.39)
    const up = beat(u, 0.315, 0.28, 0.234)
    body(up, 0.839 + leap * 0.69, -0.036, -0.1, 0.306)
    body(slam, 0.408, 0.318, -0.131, -1.05)
    for (let i = 0; i < 2; i++) {
      const s = i * 2 - 1
      fist(i, up, -0.187, 1.121, 0.167 * s, 1.483)
      fist(i, slam, 0.795, -0.254, 0.166 * s, -0.635)
      foot(i, up, 0.084, 0.886, 0.28 * s, -1.287, 0, V(0.78, 0.32, s * 0.34))
      foot(i, slam, i === 1 ? -0.481 : 0.678, 0.116, 0.339 * s, 0, -0.74, V(0.34, 0.51, 0.5 * s))
    }
  } else if (key === 'gale') {
    const low = beat(u, 0.23, 0.216, 0.241),
      high = beat(u, 0.687, 0.217, 0.279)
    body(low, 0.411, 0.052, 0.23, 0.235)
    foot(0, low, 1.168, 0.348, -0.149, 0.056, -0.135, V(0.88, 0.52, -0.216))
    foot(1, low, -0.22, 0.114, 0.247, 0, -1.27)
    fist(1, low, -0.31, -0.263, 0.29, -1.34)
    body(high, 0.956, 0.068, 1.879, 0.876, 1.37, 0.47)
    fist(1, high, -0.246, 0.344, 0.321, 0.48)
    fist(0, high, -0.54, 0.246, -0.38)
    foot(0, high, -0.054, 0.114, -0.194, 0, -1.74)
    foot(1, high, 1.185, 1.272, 0.106, 0.024, 0, V(0.67, 0.59, 0.19))
    turn(-2 * pi * smooth(0.222, 0.695, u))
  } else if (key === 'pulse') {
    const charge = beat(u, 0.588, 0.11, 0.105),
      fin = beat(u, 0.726, 0.098, 0.25)
    for (let j = 0; j < 4; j++) {
      const punch = beat(u, spec.beats[j], 0.08, 0.091),
        i = j % 2
      body(punch, i ? 0.753 : 0.897, 0.196, i ? 0.899 : -1.109, -0.244)
      fist(i, punch, 1.027, i ? 0.431 : 0.619, 0, 0.074)
      fist(1 - i, punch, -0.137, 0.32, i ? -0.29 : 0.29)
    }
    body(charge, 0.633, -0.185, -1.32, -0.44)
    body(fin, 0.831, 0.261, -1.428, -0.472)
    fist(0, fin, 1.161, 0.471, -0.012)
    fist(1, fin, -0.713, 0.287, 0.222)
    foot(1, fin, -0.611, 0.159, 0.217, -0.357, -0.46)
    foot(0, fin, 0.694, 0.114, -0.112)
  } else if (key === 'jab' || key === 'cross' || key === 'rise') {
    const i = key === 'jab' ? 0 : 1,
      s = i * 2 - 1,
      up = key === 'rise'
    body(wind, up ? 0.625 : 0.807, -0.114, i ? -1.31 : -0.45, -0.22)
    fist(i, wind, -0.107, 0.249, s * 0.279)
    body(snap, up ? 1.084 : 0.875, 0.213, i ? 0.92 : -1.25, up ? 0.064 : -0.293, i ? 0.36 : -0.83, 0.014)
    fist(i, snap, up ? 0.624 : 1.116, up ? 0.994 : 0.628, s * 0.075, up ? 1.36 : -0.167)
    fist(1 - i, snap, -0.061, 0.355, -s * 0.286, 0.6)
    foot(1, snap, -0.416, up ? 0.456 : 0.182, 0.193, -0.434, -0.5)
    foot(0, snap, up ? 0.526 : 0.623, up ? 0.641 : 0.115, -0.191, up ? -0.9 : 0, -0.116)
  } else if (key === 'sweep') {
    body(full, 0.434, 0.018, 0.618, 0.279, 0.417)
    foot(0, wind, 0.23, 0.313, -0.37, 0.35, 0, V(0.71, 0.7, -0.234))
    foot(0, snap, 1.183, 0.213, -0.054, 0.161, -0.1, V(0.75, 0.34, -0.236))
    foot(1, full, -0.282, 0.114, 0.331, 0, -1.28, V(0.76, 0, 0.4))
    fist(0, full, -0.534, 0.176, -0.352)
    fist(1, full, 0.46, 0.452, 0.185)
  } else if (key === 'fly') {
    const a = smooth(0.1, 0.45, u) * (1 - smooth(0.61, 0.96, u))
    body(wind, 0.69, -0.106, -0.67, -0.23)
    body(a, 0.92 + lift * 0.582, 0.03, -1.21, 0.36)
    foot(0, a, 0.285, 1.166, -0.174, -0.9, 0, V(0.8, 1, -0.135))
    foot(0, snap, 1.219, 1.59, -0.121, 0.08, 0, V(0.8, 1, 0))
    foot(1, a, -0.207, 0.867, 0.156, -1.23, -0.677, V(0.65, 0.38, 0.14))
    fist(1, a, -0.656, 0.326, 0.22)
    fist(0, a, 0.536, 0.451, -0.33)
  } else if (key === 'kick' || key === 'wheel' || key === 'axe') {
    const spin = key === 'wheel',
      axe = key === 'axe'
    const jump = spin ? 0.377 * lift : 0
    body(wind, 0.81, -0.088, -1.21, -0.217)
    body(full, 0.964 + jump, 0.04, 0.58, 0.24, 0.815)
    body(snap, 0.937 + jump, 0.069, 1.063, 0.546, 1.057, 0.195)
    fist(0, full, -0.32, 0.414, -0.434)
    fist(1, full, 0.441, 0.48, 0.316)
    foot(0, full, -0.036, 0.114 + jump, -0.158, -jump * 1.44, -1.16)
    foot(1, full, 0.314, 0.813 + jump, 0.264, -0.686, 0, V(0.56, 1, 0.27))
    const angle = axe ? mix(1.197, 0.209, smooth(0.393, 0.624, u)) : spin ? 0.28 : 0.48
    const stretch = axe ? smooth(0.22, 0.382, u) * (1 - smooth(0.65, 0.962, u)) : snap
    foot(
      1,
      stretch,
      0.173 + Math.cos(angle) * 1.128,
      0.924 + jump + Math.sin(angle) * 1.128,
      0.08,
      angle - 0.159,
      0.014,
      V(0.631, 1, 0.1),
    )
    if (spin) {
      turn(2 * pi * smooth(0.104, 0.644, u))
    }
  }
  return p
}
