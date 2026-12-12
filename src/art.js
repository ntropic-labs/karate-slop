import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const V = (...a) => new T.Vector3(...a),
  pi = Math.PI,
  UP = V(0, 1, 0)
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
const paints = new Map()
export function mat(color) {
  if (color?.isMaterial) return color
  if (!paints.has(color))
    paints.set(color, new T.MeshStandardMaterial({ color, roughness: 0.78, flatShading: true }))
  return paints.get(color)
}
export const glow = (color) => new T.MeshBasicMaterial({ color })
export function mesh(parent, geo, color, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, mat(color))
  parent.add(m)
  m.position.set(x, y, z)
  return m
}
const cube = new T.BoxGeometry(),
  ballGeom = new T.DodecahedronGeometry(1, 0)
export function box(p, c, x, y, z, w, h, d) {
  const m = mesh(p, cube, c, x, y, z)
  m.scale.set(w, h, d)
  return m
}
export function ball(p, c, x, y, z, w, h = w, d = w) {
  const m = mesh(p, ballGeom, c, x, y, z)
  m.scale.set(w, h, d)
  return m
}
export function cyl(p, c, x, y, z, top, bot, h, n = 12) {
  return mesh(p, new T.CylinderGeometry(top, bot, h, n), c, x, y, z)
}
export function rod(p, c, a, b, r, r2 = r, n = 8) {
  const dir = b.clone().sub(a),
    m = cyl(p, c, ...a.clone().lerp(b, 0.5), r2, r, dir.length(), n)
  m.quaternion.setFromUnitVectors(UP, dir.normalize())
  return m
}
// Tailored cross sections [height, depth, width, forward offset, side offset].
export function form(p, c, rings, n = 12, fold = 0) {
  const vs = [],
    ix = []
  for (let i = 0; i < rings.length; i++) {
    const [y, rx, rz, x = 0, z = 0] = rings[i]
    for (let j = 0; j < n; j++) {
      const a = (pi * 2 * (j + 0.5)) / n,
        f = 1 + fold * Math.sin(3 * j + i * 0.7)
      vs.push(x + rx * Math.cos(a) * f, y, z + rz * Math.sin(a) * f)
      const k = i * n + j,
        l = i * n + ((j + 1) % n)
      if (i) ix.push(k - n, k, l, l, l - n, k - n)
    }
  }
  const b = vs.length / 3 - n
  for (let j = 1; j < n - 1; j++) ix.push(0, j, j + 1, b, b + j + 1, b + j)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vs, 3))
  geo.setIndex(ix)
  geo.computeVertexNormals()
  return mesh(p, geo, c)
}
// Bake the solid pieces of each moving part into one draw call.
export function bake(g, shadow = true) {
  return mergeSolids(g, shadow, false)
}
export function bakeGlow(g) {
  return mergeSolids(g, false, true)
}
function mergeSolids(g, shadow, unlit) {
  const gs = [],
    remove = []
  g.updateWorldMatrix(true, true)
  const inv = g.matrixWorld.clone().invert()
  g.traverse((o) => {
    if (!o.isMesh || o.material.map || o.material.vertexColors || o.material.transparent) return
    if (unlit ? !o.material.isMeshBasicMaterial : !o.material.isMeshStandardMaterial) return
    const a = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    a.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))
    const rgb = new Float32Array(a.attributes.position.count * 3)
    for (let j = 0; j < rgb.length; j += 3) o.material.color.toArray(rgb, j)
    a.setAttribute('color', new T.BufferAttribute(rgb, 3))
    a.deleteAttribute('uv')
    gs.push(a)
    remove.push(o)
  })
  remove.forEach((o) => o.removeFromParent())
  if (!gs.length) return
  const m = mesh(
    g,
    mergeGeometries(gs),
    unlit
      ? new T.MeshBasicMaterial({ vertexColors: true })
      : new T.MeshStandardMaterial({ vertexColors: true, flatShading: true }),
  )
  m.castShadow = shadow
  m.receiveShadow = !unlit
  return m
}
// Arena props can share primitives, paint, sprite geometry and halo maps with fighters.
export function disposeStage(root) {
  const shared = new Set([cube, ballGeom, radial, ...paints.values()])
  const resources = new Set()
  root.traverse((o) => {
    if (o.isInstancedMesh) resources.add(o)
    if (o.isMesh) resources.add(o.geometry)
    if (o.material) resources.add(o.material)
    if (o.material?.map) resources.add(o.material.map)
  })
  for (const resource of resources) if (!shared.has(resource)) resource.dispose()
}
export function texture(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export const radial = texture(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [s, a] of [
    [0, 1],
    [0.25, 0.65],
    [0.6, 0.19],
    [1, 0],
  ])
    g.addColorStop(s, 'rgba(255,255,255,' + a + ')')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
})
export function halo(g, x, y, z, size, color, opacity) {
  const s = new T.Sprite(
    new T.SpriteMaterial({
      map: radial,
      color,
      opacity,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  g.add(s)
  s.position.set(x, y, z)
  s.scale.setScalar(size)
  return s
}
