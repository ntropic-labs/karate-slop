import * as T from 'three'
import { pi, texture, mesh } from './art.js'

// Each platform uses the same sixteen-unit scale so movement and hit ranges stay legible.
const palette = {
  cyber: ['#0c1126', '#283157', '#80eaff'],
  grove: ['#112623', '#386257', '#b5d77e'],
  ice: ['#698eab', '#abc9df', '#e7fbff'],
  volcano: ['#100a19', '#392637', '#ff5716'],
  sakura: ['#663833', '#b36a56', '#ffe7a6'],
  sand: ['#935d39', '#dba974', '#2d706c'],
}
function floorMap(id, rand) {
  const [seam, stone, trim] = palette[id]
  return texture(1024, 1024, (c, w, h) => {
    c.fillStyle = seam
    c.fillRect(0, 0, w, h)
    const board = id === 'sakura',
      metal = id === 'cyber',
      lava = id === 'volcano'
    const tile = board ? 512 : metal ? 128 : 96,
      depth = board ? 32 : metal ? 128 : 64
    for (let i = 0; i < h / depth; i++) {
      for (let j = -1; j < w / tile; j++) {
        const x = (j + (metal ? 0 : (i % 2) / 2)) * tile,
          y = i * depth
        c.fillStyle = stone
        c.fillRect(x, y, tile - 1, depth - 1)
        c.fillStyle = rand() < 0.49 ? '#00051a' : '#ffe8cd'
        c.globalAlpha = rand() * 0.16
        c.fillRect(x, y, tile - 1, depth - 1)
        c.globalAlpha = 1
        c.fillStyle = '#fffee32a'
        c.fillRect(x, y, tile - 1, 1)
        if (metal) {
          c.strokeStyle = '#6971a366'
          c.lineWidth = 1
          c.strokeRect(x + 5, y + 5, 118, 118)
          for (const a of [10, 118])
            for (const b of [10, 118]) {
              c.fillStyle = '#141328'
              c.fillRect(x + a - 1.5, y + b - 1.5, 3, 3)
            }
        }
        for (let k = 0; k < (board ? 90 : 19); k++) {
          c.fillStyle = k % 2 ? '#ffffff0d' : '#12091a1e'
          c.fillRect(x + rand() * tile, y + rand() * depth, 1 + rand() * (board ? 110 : 21), 1 + rand() * 1.5)
        }
      }
    }
    if (lava || id === 'ice') {
      c.lineJoin = 'round'
      const vein = (x, y, a, n, len) => {
        if (n === 0) return
        const dx = x + Math.sin(a) * len,
          dy = y + Math.cos(a) * len
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(dx, dy)
        c.lineWidth = 0.85 + n * 0.31
        c.strokeStyle = lava ? '#ff3e058a' : '#3971a38c'
        c.stroke()
        c.lineWidth = 0.55 + n * 0.11
        c.strokeStyle = lava ? '#ff9b0a' : '#f1ffff'
        c.stroke()
        if (rand() < 0.24) vein(dx, dy, a + 1.23, n >> 1, len * 0.71)
        vein(dx, dy, a + rand() * 1.4 - 0.7, n - 1, len * (0.78 + rand() * 0.4))
      }
      for (let i = 0; i < 34; i++) vein(rand() * w, rand() * h, rand() * 6.28, 7 + Math.floor(rand() * 7), 23)
    }
    c.translate(512, 512)
    c.fillStyle = trim
    c.strokeStyle = trim
    c.globalAlpha = metal ? 0.82 : 0.61
    function ring(r, width, n = 96) {
      c.beginPath()
      c.lineWidth = width
      for (let i = 0; i <= n; i++) c.lineTo(Math.cos((2 * pi * i) / n) * r, Math.sin((2 * pi * i) / n) * r)
      c.closePath()
      c.stroke()
    }
    if (metal) {
      ring(196, 3, 8)
      ring(207, 1, 8)
      for (let i = 0; i < 8; i++) {
        c.rotate(pi / 4)
        c.fillStyle = i % 2 ? '#ff4bbd' : '#74edff'
        c.fillRect(207, -3, 19, 6)
        c.fillRect(233, -1, 125, 2)
        for (let k = 0; k < 6; k++) c.fillRect(363 + k * 6, -4, 3, 8)
      }
    } else if (id === 'sand') {
      ring(179, 4)
      ring(205, 4)
      c.fillStyle = '#ffe18a'
      for (let j = 0; j < 64; j++) {
        c.rotate(pi / 32)
        c.fillRect(183, -6, 16, 12)
        c.fillStyle = j % 2 ? '#fbd678' : '#14534e'
      }
    } else if (id === 'sakura') {
      ring(194, 2)
      ring(203, 3)
      for (let j = 0; j < 10; j++) {
        c.rotate(pi / 5)
        c.beginPath()
        c.ellipse(194, 0, 9, 24, 0, 0, pi * 2)
        c.fill()
      }
    } else {
      const n = lava ? 6 : id === 'ice' ? 8 : 36
      ring(193, 2, n)
      ring(202, 1, n)
      for (let i = 0; i < n; i++) {
        c.rotate((pi * 2) / n)
        c.beginPath()
        c.moveTo(187, -7)
        c.lineTo(217, 0)
        c.lineTo(187, 7)
        c.fill()
      }
    }
  })
}
export function platform(root, id, rand) {
  const map = floorMap(id, rand)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(3, 3)
  const material = new T.MeshStandardMaterial({
    map,
    roughness: id === 'cyber' ? 0.29 : id === 'ice' ? 0.4 : 0.75,
  })
  if (id === 'volcano' || id === 'cyber') {
    material.emissiveMap = map
    material.emissive.set(0xffffff)
    material.emissiveIntensity = 0.69
  }
  const floor = mesh(root, new T.PlaneGeometry(48, 48), material, 0, 0, 16)
  floor.rotation.x = -pi / 2
  floor.receiveShadow = true
}

const conditions = {
  cyber: { count: 530, colors: [0xccefff, 0xf5c1ff], opacity: 0.36 },
  grove: { count: 100, colors: [0xe6ff80, 0x89ffb5, 0xffffad] },
  ice: { count: 490, colors: [0xffffff, 0x9ee3ff], opacity: 0.88 },
  volcano: { count: 183, colors: [0xff7214, 0xffcb37, 0xff4a0b] },
  sakura: { count: 154, colors: [0xff86bf, 0xffe6f4, 0xffb3cd] },
  sand: { count: 170, colors: [0xffdf83, 0xffffdd], opacity: 0.68 },
}
export function weather(root, id, rand) {
  const { count, colors, opacity = 1 } = conditions[id]
  const points = new T.InstancedMesh(
    new T.OctahedronGeometry(),
    new T.MeshBasicMaterial({ transparent: true, opacity, depthWrite: false }),
    count,
  )
  const dummy = new T.Object3D()
  points.frustumCulled = false
  const data = Array.from({ length: count }, (_, i) => {
    points.setColorAt(i, new T.Color(colors[i % colors.length]))
    return [rand() * 22, rand() * 6, rand() * 9 - 6, 0.5 + rand()]
  })
  root.add(points)
  const wrap = (x) => (((x % 22) + 22) % 22) - 11
  return (t, performanceMode) => {
    points.count = performanceMode ? Math.ceil(count / 3) : count
    for (let i = 0; i < points.count; i++) {
      const [x, y, z, s] = data[i]
      const u = t * s
      switch (id) {
        case 'cyber':
          dummy.position.set(wrap(x - u * 2.7), 6 - ((y + u * 9) % 6), z)
          dummy.scale.set(0.003, 0.101 * s, 0.003)
          dummy.rotation.set(0, 0, -0.29)
          break
        case 'ice':
          dummy.position.set(wrap(x + u * 0.44 + 0.31 * Math.sin(y + u)), 6 - ((y + u * 0.85) % 6), z)
          dummy.scale.setScalar(0.017 * s)
          dummy.rotation.set(u, x, u * 0.7)
          break
        case 'sakura':
          dummy.position.set(wrap(x + u * 0.83 + 0.42 * Math.cos(y + u)), 6 - ((y + u * 0.53) % 6), z)
          dummy.scale.set(0.039 * s, 0.008, 0.024 * s)
          dummy.rotation.set(2 * u, x + u, y + u * 3)
          break
        case 'sand':
          dummy.position.set(wrap(x + u * 4.4), 0.09 + y * y * 0.075 + 0.08 * Math.sin(u * 2 + x), z)
          dummy.scale.set(0.048 * s, 0.005, 0.006)
          dummy.rotation.set(0, 0, 0.09 * Math.cos(y + u))
          break
        case 'volcano':
          dummy.position.set(x - 11 + 0.33 * Math.sin(u * 2 + y), (y + u * 1.14) % 6, z - 1)
          dummy.scale.set(0.012 * s, 0.033 * s, 0.01)
          dummy.rotation.set(0, u, 0.25 * Math.sin(u + x))
          break
        case 'grove':
          dummy.position.set(x - 11 + Math.sin(u * 0.87), 0.43 + y * 0.51 + 0.33 * Math.sin(x + u), z - 1)
          dummy.scale.setScalar(0.013 * s * (1 + Math.sin(2 * u + y)))
          break
      }
      dummy.updateMatrix()
      points.setMatrixAt(i, dummy.matrix)
    }
    points.instanceMatrix.needsUpdate = true
  }
}
