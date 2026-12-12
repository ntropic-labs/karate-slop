import * as T from 'three'
import { V, pi, group, box, ball, cyl, mesh, rod, bake, bakeGlow, halo, glow } from './art.js'

const sides = [-1, 1]
const bronze = 0x9c6131,
  ink = 0x181725

function skyline(g, rand) {
  const cyan = glow(0x56faff),
    pink = glow(0xff4195),
    steel = 0x353351
  const beacons = []
  for (let i = -6; i <= 6; i++) {
    const x = i * 1.72,
      light = i % 2 ? pink : cyan
    box(g, steel, x, 0.221, -3.92, 1.705, 0.445, 0.38)
    box(g, ink, x, 0.451, -3.92, 1.72, 0.054, 0.4)
    box(g, light, x, 0.31, -3.717, 1.48, 0.044, 0.022)
    box(g, ink, x, 0.528, -3.94, 0.18, 0.21, 0.2)
    box(g, light, x, 0.655, -3.94, 0.14, 0.052, 0.14)
    beacons.push(halo(g, x, 0.68, -3.818, 0.73, i % 2 ? 0xfd2479 : 0x159bff, 0.82))
    if (Math.abs(i) < 2) continue
    const tower = group(g, x * 1.44, 0.32, -6.61)
    const h = 1.1 + rand() * 1.41
    box(tower, ink, 0, h / 2, 0, 1.51, h, 1.37)
    for (let j = 0; j < 4; j++) box(tower, steel, 0, h - 0.19 - j * 0.1, 0.693, 1.3, 0.063, 0.029)
    box(tower, steel, -0.21, h + 0.155, 0, 0.667, 0.31, 0.81)
    cyl(tower, ink, 0.38, h + 0.65, 0, 0.02, 0.061, 1.41, 6)
    ball(tower, pink, 0.38, h + 1.36, 0, 0.051)
  }
  for (const s of sides) {
    const c = s === 1 ? pink : cyan
    for (let x of [3.8, 7.6]) {
      const p = group(g, x * s, 0, -3.41)
      box(p, ink, 0, 0.92, 0, 0.245, 1.84, 0.34)
      box(p, c, 0, 1, 0.177, 0.088, 1.54, 0.013)
      box(p, steel, 0, 1.91, 0, 0.421, 0.217, 0.53)
      for (const dx of [-0.092, 0.092]) box(p, c, dx, 1.94, 0.27, 0.11, 0.08, 0.019)
      halo(p, 0, 1.94, 0.37, 1.38, s === 1 ? 0xff127c : 0x19a8ff, 0.52)
      box(p, steel, 0.274 * s, 0.337, 0, 0.423, 0.671, 0.44)
      for (let j = 0; j < 4; j++) box(p, ink, 0.274 * s, 0.175 + j * 0.109, 0.226, 0.305, 0.068, 0.015)
    }
  }
  bakeGlow(g)
  // Keep the train's windows in a separate batch so they move with it.
  box(g, ink, 0, 0.896, -7.41, 43, 0.145, 0.32)
  const train = group(g, 0, 1.268, -7.42)
  for (let j = 0; j < 5; j++) {
    const x = j * 2.35
    box(train, steel, x, 0, 0, 2.29, 0.58, 0.54)
    box(train, 0x0d172e, x, 0.051, 0.267, 2.21, 0.323, 0.049)
    box(train, cyan, x, -0.186, 0.285, 2.25, 0.034, 0.027)
    for (let k = 0; k < 6; k++)
      box(train, k % 3 ? cyan : pink, x - 0.883 + k * 0.349, 0.05, 0.3, 0.275, 0.178, 0.018)
  }
  for (const s of sides) ball(train, pink, 4.7 + s * 5.856, -0.021, 0.18, 0.056)
  bake(train, false)
  bakeGlow(train)
  return (t) => {
    train.position.x = ((t * 5 + 14) % 55) - 33
    beacons.forEach((v, i) => (v.material.opacity = 0.6 + 0.32 * Math.sin(5 * t + i * 0.83)))
  }
}

function forest(g, rand) {
  const gold = glow(0xffea86),
    glints = []
  for (const s of sides) {
    for (let j = 0; j < 31; j++) {
      const radius = 0.051 + rand() * 0.096
      const p = group(g, s * (3.25 + rand() * 7), -0.06, -4 - rand() * 3.5)
      p.rotation.z = s * (rand() - 0.36) * 0.38
      const co = [0x123e2d, 0x105042, 0x192f22, 0x477338][j % 4]
      cyl(p, co, 0, 3.8, 0, radius * 0.7, radius, 7.6, 8)
      for (let i = 0; i < 7; i++) {
        const y = 0.45 + i * 0.933
        cyl(p, 0x719554, 0, y, 0, radius * 1.023, radius * 1.086, 0.034, 8)
        if (rand() < 0.58) {
          const a = V(0, y, 0),
            b = V((rand() - 0.5) * 1.46, y + 0.484, 0.03)
          rod(p, co, a, b, 0.027, 0.005)
          for (let k = 0; k < 4; k++) {
            const start = b.clone().lerp(a, k * 0.141)
            const leaf = ball(p, k % 2 ? 0x57993e : 0x216432, ...start, 0.253, 0.039, 0.096)
            leaf.rotation.z = rand() * 2.2 - 1.1
          }
        }
      }
    }
    for (let i = 0; i < 66; i++) {
      const x = s * (0.76 + rand() * 10),
        z = -3.3 - rand() * 2.7
      const r = rand() * 0.38 + 0.11
      ball(g, 0x293d39, x, 0.055, z, r * 1.76, r, r)
      ball(g, 0x437730, x, 0.04 + r * 0.785, z, r * 1.21, 0.07, r * 0.86)
    }
    for (let i = 0; i < 3; i++) {
      const p = group(g, s * (3.1 + i * 2.8), 0, -2.61)
      for (let y of [0.07, 0.22, 0.728]) cyl(p, 0x526364, 0, y, 0, 0.266, 0.316, 0.125, 6)
      cyl(p, 0x364448, 0, 0.486, 0, 0.145, 0.179, 0.46, 6)
      cyl(p, gold, 0, 0.953, 0, 0.218, 0.2, 0.365, 6)
      for (const a of [-1, 1]) box(p, ink, a * 0.16, 0.956, 0.123, 0.032, 0.386, 0.033)
      cyl(p, 0x28383b, 0, 1.26, 0, 0.111, 0.478, 0.281, 6)
      ball(p, 0x578632, 0, 1.389, 0, 0.233, 0.061, 0.215)
      ball(p, 0x4c5a50, 0, 1.483, 0, 0.106, 0.157, 0.106)
      glints.push(halo(p, 0, 0.96, 0.243, 1.23, 0xffb716, 0.7))
    }
  }
  return (t) => glints.forEach((v, i) => (v.material.opacity = 0.71 + 0.11 * Math.cos(4 * t + i)))
}

function summit(g, rand) {
  const snow = 0xd6f3ff,
    needles = 0x123249
  const flags = []
  const cloth = [0xf2bc1c, 0xcc272a, 0x136891, 0xe3f2ef, 0x139561].map(glow)
  for (const s of sides) {
    for (let i = 0; i < 20; i++) {
      const p = group(g, s * (2.68 + rand() * 7), -0.14, -4 - rand() * 3)
      p.scale.setScalar(0.35 + rand() * 0.789)
      cyl(p, 0x322530, 0, 0.8, 0, 0.101, 0.144, 1.84)
      for (let j = 0; j < 5; j++) {
        const width = 0.902 - 0.133 * j,
          y = 0.974 + 0.447 * j
        const tier = group(p, 0, y, 0)
        tier.rotation.y = j * 0.737
        cyl(tier, needles, 0, 0, 0, 0.007, width, 1.028, 7)
        cyl(tier, snow, 0, 0.157, 0, 0.018, width * 0.86, 0.912, 7)
        for (let l = 0; l < 7; l++) {
          const a = (pi * l * 2) / 7
          const end = V(Math.sin(a) * width, -0.441, Math.cos(a) * width)
          rod(tier, needles, V(), end, 0.148, 0.073, 5)
          rod(tier, snow, V(0, 0.14, 0), end.add(V(0, 0.116, 0)), 0.154, 0.025, 5)
        }
      }
    }
    for (let i = 0; i < 36; i++) {
      const x = rand() * 10 * s,
        z = -3.3 - rand() * 2.3,
        r = 0.268 + rand() * 0.37
      ball(g, 0x537494, x, -0.045, z, r * 1.31, r, r)
      ball(g, snow, x, r * 0.62, z, r * 1.259, r * 0.485, r)
    }
    for (let i = 0; i < 3; i++) {
      const x = s * (3.76 + i * 3)
      cyl(g, 0x4b2d26, x, 1.421, -3.92, 0.057, 0.086, 2.88)
      ball(g, bronze, x, 2.948, -3.92, 0.115, 0.196, 0.115)
      const pos = (k) => V(x + s * (k * 0.33 - 1.19), 2.82 - 0.355 * Math.sin((pi * k) / 12), -3.92)
      for (let k = 0; k < 12; k++) {
        rod(g, ink, pos(k), pos(k + 1), 0.012, 0.012, 4)
        const v = pos(k + 0.5),
          p = group(g, ...v)
        box(p, cloth[k % 5], 0, -0.213, 0, 0.262, 0.43, 0.018)
        flags.push(p)
      }
    }
  }
  return (t) =>
    flags.forEach((p, i) => {
      p.rotation.x = 0.39 * Math.sin(4 * t + 0.524 * i) - 0.31
      p.rotation.z = 0.16 * Math.sin(6 * t + 0.6 * i) + 0.328
    })
}

function crater(g, rand) {
  const lava = glow(0xff6611),
    coals = glow(0xffcf39)
  const fires = []
  for (let j = 0; j < 110; j++) {
    const x = (rand() - 0.5) * 21
    const h = (0.13 + rand() * 0.61) * (Math.abs(x) > 3.6 ? 2.45 : 0.61)
    const p = group(g, x, 0, -4.43 - rand() * 2.3)
    p.rotation.z = rand() * 0.61 - 0.305
    cyl(p, j % 2 ? 0x291e2a : 0x181627, 0, h / 2, 0, 0.24, 0.417, h, 6)
    if (j % 4 === 0) cyl(p, lava, 0, h, 0, 0.235, 0.242, 0.029, 6)
  }
  const link = new T.TorusGeometry(0.117, 0.026, 5, 10)
  for (const s of sides) {
    for (let k = 0; k < 3; k++) {
      const x = s * (3.56 + k * 3.71),
        p = group(g, x, 0, -3.16)
      for (let i = 0; i < 5; i++) {
        cyl(p, 0x2a2029, 0, 0.261 + i * 0.502, 0, 0.281, 0.321, 0.476, 6)
        cyl(p, i % 2 ? lava : bronze, 0, 0.502 + i * 0.502, 0, 0.306, 0.306, 0.043, 6)
      }
      cyl(p, ink, 0, 2.62, 0, 0.618, 0.27, 0.249, 8)
      cyl(p, bronze, 0, 2.752, 0, 0.632, 0.612, 0.071, 8)
      const fire = group(p, 0, 2.799)
      for (let i = 0; i < 12; i++) {
        const h = 0.373 + rand() * 0.649
        const m = cyl(
          fire,
          i % 3 ? lava : coals,
          (rand() - 0.5) * 0.615,
          h * 0.434,
          (rand() - 0.5) * 0.44,
          0,
          0.184,
          h,
          5,
        )
        m.rotation.z = rand() * 0.56 - 0.28
      }
      const glowLight = halo(p, 0, 3.06, 0.58, 2.6, 0xff4b06, 1)
      halo(p, 0, 2.964, 0.548, 0.89, 0xffdc46, 0.91)
      fires.push([fire, glowLight])
      for (let i = 0; i < 17; i++) {
        const chain = mesh(p, link, 0x4c3541, s * i * 0.22, 2.14 - 0.837 * Math.sin((pi * i) / 17), 0)
        chain.rotation.x = i % 2 ? 1.12 : 0.17
        chain.scale.x = 1.32
      }
    }
  }
  box(g, lava, 0, 0.025, -4.11, 21, 0.028, 1.17)
  for (let i = 0; i < 78; i++) {
    const x = rand() * 21 - 10.5
    ball(g, 0x261424, x, 0.054, -3.57 + rand() * 0.5, 0.129 + rand() * 0.393, 0.041 + rand() * 0.146, 0.236)
  }
  for (const s of sides) for (const x of [1.32, 3.29, 6.35]) halo(g, s * x, 0.11, -3.35, 1.59, 0xff2e03, 0.65)
  return (t) =>
    fires.forEach(([flame, sprite], i) => {
      flame.scale.y = 0.891 + 0.13 * Math.cos(t * 13 + i) + 0.091 * Math.sin(t * 21)
      flame.rotation.y = t * 1.3 + i
      flame.children.forEach((m, j) => {
        m.scale.y = 0.74 + 0.24 * Math.cos(t * 9 + j * 2)
        m.rotation.z = 0.23 * Math.sin(t * 7 + j)
      })
      sprite.material.opacity = 0.85 + 0.15 * Math.sin(t * 11 + i)
    })
}

function palace(g, rand) {
  const red = 0xb32533,
    gold = 0xfcc85b,
    lanterns = []
  for (let i = -9; i <= 9; i++) {
    const x = i * 1.14
    box(g, red, x, 0.489, -3.87, 0.135, 1, 0.135)
    box(g, ink, x, 0.998, -3.87, 0.183, 0.041, 0.183)
    ball(g, gold, x, 1.092, -3.87, 0.068, 0.116, 0.068)
    for (let j = 1; j <= 4; j++) box(g, red, x + j * 0.228, 0.387, -3.87, 0.04, 0.57, 0.07)
  }
  for (const h of [0.145, 0.717, 0.88]) box(g, red, 0, h, -3.87, 21, 0.092, 0.146)
  box(g, ink, 0, 0.935, -3.87, 21, 0.036, 0.17)
  for (const s of sides) {
    for (let i = 0; i < 3; i++) {
      const p = group(g, s * (5.17 + 2.7 * i), 0, -4.77)
      rod(p, 0x542345, V(0, 0, 0), V(-s * 0.437, 2.48, 0), 0.38, 0.184)
      for (let j = 0; j < 10; j++) {
        const x = rand() * 4 - 2 - s * 0.436,
          y = 3.09 + rand() * 1.17,
          z = rand() * 1.738 - 0.869
        rod(p, 0x582342, V(-s * 0.337, 1.88, 0), V(x, y, z), 0.107, 0.023)
        for (let l = 0; l < 9; l++) {
          const color = [0xf3a4cb, 0xfa7ea7, 0xffdaee, 0xffc7cd][l % 4]
          ball(p, color, x + rand() - 0.5, y + rand() * 0.61 - 0.29, z + rand() - 0.5, 0.54, 0.316, 0.522)
        }
      }
      const a = group(p, -s * 1.41, 3.29, 0.58)
      cyl(a, ink, 0, -0.238, 0, 0.013, 0.013, 0.52)
      ball(a, 0xf33347, 0, -0.819, 0, 0.254, 0.413, 0.254)
      for (let y of [-0.474, -1.16]) cyl(a, ink, 0, y, 0, 0.154, 0.154, 0.08)
      for (let y of [-0.668, -0.976]) cyl(a, gold, 0, y, 0, 0.224, 0.224, 0.025)
      cyl(a, gold, 0, -1.296, 0, 0.016, 0.063, 0.212)
      bake(a, false)
      lanterns.push(a)
    }
  }
  for (let i = 0; i < 184; i++) {
    const petal = ball(
      g,
      i % 2 ? 0xffddec : 0xf783a8,
      rand() * 17 - 8.5,
      0.008,
      rand() * 7 - 3.26,
      0.051,
      0.009,
      0.027,
    )
    petal.rotation.y = rand() * pi
  }
  return (t) => lanterns.forEach((p, i) => (p.rotation.z = 0.14 * Math.sin(t * 2 + i)))
}

function dunes(g, rand) {
  const limestone = 0xe0a963,
    teal = 0x127071,
    gold = 0xffc35e
  for (const s of sides) {
    for (let j = 0; j < 3; j++) {
      const p = group(g, s * (3.78 + j * 3.31), 0, -4.02)
      box(p, limestone, 0, 0.145, 0, 1.37, 0.29, 1.33)
      for (let i = 0; i < 7; i++) cyl(p, limestone, 0, 0.536 + i * 0.486, 0, 0.425, 0.447, 0.478, 14)
      for (let y of [0.397, 0.83, 3.32, 3.56]) {
        cyl(p, teal, 0, y, 0, 0.45, 0.45, 0.12, 14)
        cyl(p, gold, 0, y + 0.074, 0, 0.455, 0.455, 0.03, 14)
      }
      cyl(p, limestone, 0, 3.924, 0, 0.777, 0.428, 0.52)
      cyl(p, teal, 0, 4.136, 0, 0.773, 0.762, 0.11)
      box(p, limestone, 0, 4.325, 0, 1.56, 0.277, 1.56)
      for (let i = 0; i < 6; i++)
        box(p, gold, 0, 1.168 + i * 0.37, 0.433, 0.138, 0.138, 0.038).rotation.z = pi / 4
      const obelisk = group(g, s * (2.381 + j * 3.2), 0, -6.57)
      cyl(obelisk, 0x995031, 0, 0.966, 0, 0.234, 0.342, 1.95, 4).rotation.y = pi / 4
      cyl(obelisk, gold, 0, 2.184, 0, 0, 0.24, 0.49, 4).rotation.y = pi / 4
    }
    for (let i = 0; i < 37; i++) {
      const x = rand() * 10 * s,
        z = -3.692 - rand() * 2.85
      const r = 0.124 + rand() * 0.327
      const stone = box(g, limestone, x, r * 0.32, z, r * 1.85, r, r * 1.61)
      stone.rotation.set(0.16, rand() * pi, 0.18 * rand())
    }
    // A fan of date palm fronds peeks around the outer pillars.
    for (let j = 0; j < 3; j++) {
      const base = V(s * (5.812 + j * 2.47), 0, -4.92),
        crown = base.clone().add(V(-s * 0.23, 2.89, 0))
      rod(g, 0x6a371f, base, crown, 0.114, 0.076)
      for (let k = 0; k < 13; k++) {
        const a = (pi * 2 * k) / 13
        const bend = crown.clone().add(V(0.714 * Math.sin(a), rand() * 0.57, 0.714 * Math.cos(a)))
        rod(g, 0x669836, crown, bend, 0.044, 0.133, 5)
        rod(
          g,
          0x406d39,
          bend,
          bend.clone().add(V(0.841 * Math.sin(a), -0.681, 0.841 * Math.cos(a))),
          0.153,
          0,
          5,
        )
      }
    }
  }
}

export const landmarks = {
  cyber: skyline,
  grove: forest,
  ice: summit,
  volcano: crater,
  sakura: palace,
  sand: dunes,
}
