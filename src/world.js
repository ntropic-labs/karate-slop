import * as T from 'three'
import { landmarks } from './landmarks.js'
import { platform, weather } from './platforms.js'
import { V, pi, group, box, ball, cyl, mesh, rod, bake, texture, halo, glow, disposeStage } from './art.js'

let seed = 8391
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const black = 0x1e1520,
  vermilion = 0xa12616,
  wood = 0x68201b,
  gold = 0xf5a347
function planks() {
  return texture(2048, 2048, (c, w, h) => {
    c.fillStyle = '#27111b'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 32; i++) {
      const y = i * 64
      c.fillStyle = 'hsl(' + (12 + rand() * 9) + ' 45% ' + (28 + rand() * 11) + '%)'
      c.fillRect(0, y, w, 62)
      c.fillStyle = '#ffcb8055'
      c.fillRect(0, y, w, 1.5)
      const s = rand() * 1024
      for (let x = s; x < w; x += 1024) {
        c.fillStyle = '#280e1788'
        c.fillRect(x, y, 3, 64)
        for (let k of [-12, 12])
          for (let l of [12, 50]) {
            c.beginPath()
            c.arc(x + k, y + l, 2, 0, 7)
            c.fill()
          }
      }
      for (let j = 0; j < 155; j++) {
        c.fillStyle = rand() < 0.55 ? '#3e0f1360' : '#ffb46532'
        const x = rand() * w,
          a = y + rand() * 62
        c.beginPath()
        c.moveTo(x, a)
        c.lineTo(x + rand() * 210, a + rand() * 3)
        c.lineTo(x + rand() * 300, a)
        c.fill()
      }
    }
    c.translate(1024, 1024)
    for (let i = 0; i < 240; i++) {
      c.strokeStyle = rand() < 0.7 ? '#ffc57940' : '#5f231918'
      c.lineWidth = rand() * 4 + 1
      c.beginPath()
      c.arc(0, 0, 355 + rand() * 26, rand() * 3, 3 + rand() * 3.25)
      c.stroke()
    }
    c.strokeStyle = '#e7a157bb'
    c.lineWidth = 3
    c.beginPath()
    c.arc(0, 0, 394, 0, 7)
    c.stroke()
    for (let j = 0; j < 8; j++) {
      c.rotate(pi / 4)
      c.beginPath()
      c.moveTo(-12, 394)
      c.lineTo(0, 410)
      c.lineTo(12, 394)
      c.lineTo(0, 378)
      c.closePath()
      c.stroke()
    }
  })
}
function gate(g) {
  const p = group(g, 0, 0, -5.7)
  for (let s of [-1, 1]) {
    const col = group(p, 2.1 * s)
    col.rotation.z = 0.045 * s
    cyl(col, vermilion, 0, 1.97, 0, 0.165, 0.21, 4, 16)
    cyl(col, black, 0, 0.39, 0, 0.226, 0.25, 0.78)
    for (let y of [0.12, 0.66, 0.79, 3.8])
      cyl(col, gold, 0, y, 0, y > 3 ? 0.19 : 0.237, y > 3 ? 0.19 : 0.237, 0.045)
    box(col, black, 0, 3.88, 0, 0.5, 0.13, 0.5)
    box(col, gold, 0, 3.95, 0, 0.44, 0.03, 0.44)
  }
  box(p, vermilion, 0, 3.22, 0, 5.55, 0.18, 0.22)
  box(p, wood, 0, 3.51, 0, 0.28, 0.57, 0.23)
  for (let i = -16; i < 16; i++) {
    const x = (i + 0.5) * 0.212,
      y = 4.03 + 0.29 * (x / 3.38) ** 4
    for (const [co, dy, h, d] of [
      [vermilion, 0, 0.19, 0.41],
      [gold, 0.105, 0.025, 0.44],
      [black, 0.19, 0.16, 0.53],
    ]) {
      box(p, co, x, y + dy, 0, 0.222, h, d).rotation.z = 0.34 * (x / 3.38) ** 3
    }
  }
  for (let i = -16; i < 16; i++) {
    const point = (i) => V(i * 0.12, 2.69 + 0.38 * (i / 16) ** 2, 0.16)
    rod(p, 0xb07742, point(i), point(i + 1), 0.027)
    if (i % 4 === 0 && i !== -16) {
      const a = point(i)
      for (let j = 0; j < 3; j++)
        box(p, 0xffe6bf, a.x + (j % 2) * 0.045, a.y - 0.06 - j * 0.088, 0.16, 0.076, 0.13, 0.012).rotation.z =
          -0.42
    }
  }
}
function maple(g, x, y, z, s) {
  const p = group(g, x, y, z)
  p.scale.x = s
  const colors = [0xf74418, 0xed2011, 0x961221, 0xb51713, 0x68141d]
  function branch(a, b, r, n) {
    rod(p, 0x31151d, a, b, r, r * 0.57, 6)
    if (n > 0) {
      for (let j = 0; j < 3; j++) {
        const d = V((j - 1) * (0.5 + rand()) + 0.25, 0.2 + rand() * 0.83, rand() * 1.7 - 0.85)
        branch(b, b.clone().addScaledVector(d, n * 0.48), r * 0.57, n - 1)
      }
    } else {
      for (let j = 0; j < 6; j++) {
        ball(
          p,
          colors[Math.floor(rand() * 5)],
          b.x + rand() - 0.5,
          b.y + rand() * 0.38,
          b.z + rand() - 0.5,
          0.3 + rand() * 0.51,
          0.13 + rand() * 0.22,
          0.64,
        )
      }
    }
  }
  branch(V(), V(0.35, 2.4, 0), 0.34, 3)
}
function sunset(scene) {
  seed = 8391
  const boards = planks()
  boards.wrapS = boards.wrapT = T.RepeatWrapping
  boards.repeat.set(3, 3)
  const floor = mesh(
    scene,
    new T.PlaneGeometry(48, 48),
    new T.MeshStandardMaterial({ map: boards, roughness: 0.57, color: 0xdfc9ce }),
  )
  floor.rotation.x = -pi / 2
  floor.receiveShadow = true
  floor.position.z = 16
  const g = group(scene)
  gate(g)
  const lamps = []
  const light = glow(0xffce73),
    hot = glow(0xfff1af)
  for (let s of [-1, 1]) {
    maple(g, s * 7, -0.85, -5.1, -s)
    maple(g, s * 8, -1.7, -6.8, -s)
    for (let j = 0; j < 3; j++) {
      const lamp = group(g, s * (3.45 + j * 2.7), 0, -3.3)
      for (let [y, w, h, c] of [
        [0.13, 0.53, 0.26, black],
        [0.5, 0.28, 0.65, wood],
        [0.77, 0.57, 0.1, black],
        [0.85, 0.44, 0.07, gold],
        [1.12, 0.36, 0.5, light],
        [1.4, 0.56, 0.08, black],
      ]) {
        box(lamp, c, 0, y, 0, w, h, w)
      }
      for (let x of [-0.19, 0.19])
        for (let z of [-0.19, 0.19]) box(lamp, wood, x, 1.13, z, 0.042, 0.51, 0.042)
      box(lamp, hot, 0, 1.12, 0.182, 0.24, 0.39, 0.01)
      cyl(lamp, black, 0, 1.54, 0, 0.09, 0.55, 0.23, 4).rotation.y = pi / 4
      ball(lamp, gold, 0, 1.72, 0, 0.083, 0.15, 0.083)
      lamps.push(halo(lamp, 0, 1.11, 0.25, 1.8, 0xff650c, 0.72))
    }
  }
  for (let i = -8; i <= 8; i++) {
    const x = i * 1.25
    box(g, wood, x, 0.43, -4, 0.14, 0.95, 0.15)
    box(g, black, x, 0.91, -4, 0.18, 0.1, 0.2)
    box(g, gold, x, 0.99, -4, 0.14, 0.06, 0.16)
    box(g, wood, x + 0.625, 0.35, -4, 1.25, 0.09, 0.1)
    box(g, vermilion, x + 0.625, 0.74, -4, 1.25, 0.115, 0.15)
    box(g, black, x + 0.625, 0.81, -4, 1.25, 0.033, 0.18)
  }
  bake(g, false)
  const leaves = new T.InstancedMesh(new T.OctahedronGeometry(), new T.MeshBasicMaterial(), 460)
  const dummy = new T.Object3D(),
    data = []
  for (let j = 0; j < leaves.count; j++) {
    const x = rand() * 18 - 9,
      z = rand() * 9 - 5
    leaves.setColorAt(j, new T.Color([0xff5730, 0xff9a38, 0xc41224, 0xfb3013][j % 4]))
    dummy.scale.set(0.026 + rand() * 0.042, 0.003, 0.02 + rand() * 0.02)
    dummy.position.set(x, 0.008, z)
    dummy.rotation.y = rand() * 6
    dummy.updateMatrix()
    leaves.setMatrixAt(j, dummy.matrix)
    if (j < 100) data.push([x, rand() * 8, z, rand() + 0.4])
  }
  scene.add(leaves)
  return (t) => {
    lamps.forEach((s, i) => (s.material.opacity = 0.64 + 0.08 * Math.sin(10 * t + i)))
    data.forEach(([x, y, z, s], i) => {
      dummy.position.set(
        ((x + 10 + t * 0.73 * s) % 18) - 9 + Math.sin(t * s + y) * 0.28,
        8 - ((y + t * 0.54 * s) % 8),
        z,
      )
      dummy.rotation.set(t * 3 * s, x + t * s, y + t * 2 * s)
      dummy.scale.set(0.046 * s, 0.005, 0.024 * s)
      dummy.updateMatrix()
      leaves.setMatrixAt(i, dummy.matrix)
    })
    leaves.instanceMatrix.needsUpdate = true
  }
}

const skies = import.meta.glob('../public/**/*.{png,webp}', { eager: true, import: 'default' })

// Sky, bounce, key, fill, distant haze. The single shadow map follows the active stage.
export const arenas = [
  { id: 'dojo', name: 'Sunset Dojo', lights: [0xffede7, 0xffaf9a, 0xffb255, 0xfff4ef, 0xff8962] },
  {
    id: 'cyber',
    shift: 0.023,
    name: 'Neon Heights',
    lights: [0xb8ceff, 0xdb81fc, 0xff43ba, 0xb7ecff, 0x765ae9],
  },
  {
    id: 'grove',
    shift: 0.042,
    name: 'Firefly Grove',
    lights: [0xc4f8e9, 0x60bfb8, 0x98ff9a, 0xdaeaff, 0x26be99],
  },
  { id: 'ice', name: 'Aurora Peak', lights: [0xc8ebff, 0x7dbaff, 0x75eeff, 0xf3eeff, 0x77aeff] },
  {
    id: 'volcano',
    shift: 0.012,
    center: 0.408,
    name: 'Inferno Crater',
    lights: [0xffd0c8, 0xff5935, 0xff6a14, 0xffeddf, 0xe1420e],
  },
  {
    id: 'sakura',
    shift: 0.042,
    name: 'Sakura Palace',
    lights: [0xfff9ff, 0xffbbd0, 0xffe6ce, 0xfffaf7, 0xf7bcd5],
  },
  {
    id: 'sand',
    shift: 0.005,
    name: 'Temple of Dunes',
    lights: [0xfdfdff, 0xffc583, 0xffc675, 0xfff6e8, 0xffc77d],
  },
].map((arena) => ({
  ...arena,
  sky: skies[arena.id === 'dojo' ? '../public/valley.png' : '../public/stages/' + arena.id + '.webp'],
}))

function buildStage(arena) {
  const root = new T.Group()
  const sky = new T.TextureLoader().load(arena.sky)
  sky.colorSpace = T.SRGBColorSpace
  if (arena.id === 'dojo') return { root, sky, animate: sunset(root) }
  let state = 5381 + arenas.indexOf(arena)
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647
  platform(root, arena.id, random)
  const props = group(root)
  const update = landmarks[arena.id](props, random)
  bake(props, false)
  const particles = weather(root, arena.id, random)
  return {
    root,
    sky,
    animate(t, performanceMode) {
      update?.(t)
      particles(t, performanceMode)
    },
  }
}

export function buildWorld(scene) {
  const cache = new Map()
  const hemisphere = new T.HemisphereLight(0xffffff, 0xffffff, 1.45)
  scene.add(hemisphere)
  scene.fog = new T.FogExp2(0xff8962, 0.021)
  const sun = new T.DirectionalLight(0xffb255, 3.4)
  sun.position.set(-2, 5, -5)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 0.1, far: 24 })
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.bias = -0.0003
  sun.shadow.normalBias = 0.015
  scene.add(sun)
  const fill = new T.DirectionalLight(0xfff4ef, 1.65)
  fill.position.set(4, 7, 3)
  scene.add(fill)
  let active, location
  let performanceMode = false
  function setPerformanceMode(enabled) {
    performanceMode = enabled
    sun.castShadow = !enabled
  }
  function select(arena) {
    if (arena === location) return
    location = arena
    if (active) scene.remove(active.root)
    // Keep the previous arena ready for preview/cancel without retaining a whole tournament.
    active = cache.get(arena) ?? buildStage(arena)
    cache.delete(arena)
    cache.set(arena, active)
    if (cache.size > 2) {
      const [oldest, stage] = cache.entries().next().value
      cache.delete(oldest)
      stage.sky.dispose()
      disposeStage(stage.root)
    }
    scene.add(active.root)
    scene.background = active.sky
    const [sky, bounce, key, front, haze] = arena.lights
    hemisphere.color.set(sky)
    hemisphere.groundColor.set(bounce)
    sun.color.set(key)
    fill.color.set(front)
    scene.fog.color.set(haze)
  }
  function draw(t, w, h, pan, zoom) {
    const bg = active.sky
    const ratio = Math.min(1, w / h / 2)
    bg.repeat.set((0.91 / zoom) * ratio, 0.91 / zoom)
    const margin = (1 - bg.repeat.x) / 2
    const offset = T.MathUtils.clamp((location.center ?? 0.5) - 0.5 + pan * 0.035, -margin, margin)
    bg.offset.set(margin + offset, (1 - bg.repeat.y) / 2 + (location.shift ?? -0.035))
    active.animate(t, performanceMode)
  }
  return { select, draw, setPerformanceMode }
}
