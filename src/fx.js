import * as T from 'three'
import { V, UP, mesh, halo, group, glow } from './art.js'
import { moves, clamp } from './motion.js'
const render = { side: T.DoubleSide, transparent: true, blending: T.AdditiveBlending, depthWrite: false }
function ribbon(scene, width) {
  const count = 21,
    geo = new T.BufferGeometry()
  const pos = new T.BufferAttribute(new Float32Array(count * 6), 3),
    colors = [],
    ix = []
  geo.setAttribute('position', pos)
  for (let i = 0; i < count; i++) {
    const j = i * 2,
      f = 1 - i / count
    const col = new T.Color(0xffffff)
    colors.push(col.r, col.g, col.b, f, col.r, col.g, col.b, 0)
    if (i) ix.push(j - 2, j - 1, j, j, j - 1, j + 1)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 4))
  geo.setIndex(ix)
  const m = mesh(scene, geo, new T.MeshBasicMaterial({ ...render, vertexColors: true }))
  m.frustumCulled = false
  const points = []
  return (v, base, dt, tint) => {
    if (dt === Infinity) points.length = 0
    m.material.color.set(tint)
    for (const a of points) a.age += dt
    if (v && dt) points.unshift({ v, base, age: 0 })
    while (points.length > count || points.at(-1)?.age > 0.184) points.pop()
    m.visible = points.length > 1
    if (!m.visible) return
    points.forEach(({ v, base, age }, i) => {
      const w = width * (1 - age / 0.185)
      pos.setXYZ(2 * i, ...v)
      pos.setXYZ(2 * i + 1, ...v.clone().lerp(base, w))
    })
    m.material.opacity = clamp(1 - points[0].age / 0.18)
    pos.needsUpdate = true
    geo.setDrawRange(0, (points.length - 1) * 6)
  }
}
export function effects(scene, fighters) {
  const fx = group(scene)
  const trails = fighters.map((f, i) => [ribbon(fx, 0.44), ribbon(fx, 0.085)])
  const handLight = fighters.map((f, i) => halo(fx, 0, 0, 0, 0.8, 0xffffff, 0))
  const shards = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false }),
    180,
  )
  shards.frustumCulled = false
  shards.count = 0
  fx.add(shards)
  const dummy = new T.Object3D(),
    sparks = [],
    rings = []
  const flare = halo(fx, 0, 0, 0, 1.8, 0xffe994, 0)
  const ringGeo = new T.RingGeometry(0.925, 1, 44)
  const crescent = new T.Shape()
  crescent.moveTo(0, -1)
  crescent.bezierCurveTo(1.33, -1, 1.33, 1, 0, 1)
  crescent.bezierCurveTo(0.972, 0.78, 0.972, -0.78, 0, -1)
  const moonGeo = new T.ShapeGeometry(crescent)
  const bolt = group(fx),
    flash = new T.PointLight(0xbdeeff, 0, 5)
  fx.add(flash)
  // Reuse the tapered segments for every strike, batching by thickness.
  const segments = 13
  const axis = V()
  function strands(material, top, bottom, count) {
    const batch = new T.InstancedMesh(new T.CylinderGeometry(top, bottom, 1, 4), material, count * segments)
    batch.frustumCulled = false
    bolt.add(batch)
    return batch
  }
  const edge = glow(0xffffff)
  const trunk = strands(edge, 0.014, 0.039, 1)
  const forks = strands(edge, 0.014, 0.022, 2)
  const core = strands(glow(0xf6ffff), 0.005, 0.016, 3)
  bolt.visible = false
  function lightning(point, co) {
    bolt.visible = true
    trunk.count = forks.count = core.count = 0
    edge.color.set(co)
    flash.color.set(co)
    flash.position.copy(point)
    flash.position.z += 0.48
    flash.intensity = 11
    for (let arm = -1; arm <= 1; arm++) {
      let a = point
      const strand = arm ? forks : trunk
      for (let j = 1; j <= segments; j++) {
        const d = arm === 0 ? 0.254 : -0.129
        const b = point
          .clone()
          .add(V(arm * j * 0.083 + (Math.random() - 0.5) * 0.49, j * d, (Math.random() - 0.5) * 0.26))
        axis.subVectors(b, a)
        dummy.position.lerpVectors(a, b, 0.5)
        dummy.scale.set(1, axis.length(), 1)
        dummy.quaternion.setFromUnitVectors(UP, axis.normalize())
        dummy.updateMatrix()
        strand.setMatrixAt(strand.count++, dummy.matrix)
        dummy.position.z += 0.033
        dummy.updateMatrix()
        core.setMatrixAt(core.count++, dummy.matrix)
        a = b
      }
    }
    for (const batch of bolt.children) batch.instanceMatrix.needsUpdate = true
  }
  function burst(f, { guard, finisher, move, index }) {
    const i = +f.cpu
    const x = move === 'quake' ? f.x + f.dir * 1.04 : fighters[1 - i].root.position.x - f.dir * 0.106
    const level = moves[move].levels?.[index] ?? (move === 'sweep' ? 0.32 : move === 'rise' ? 1.74 : 1.525)
    const point = V(x, level * f.character.height, 0.22)
    const co = guard ? 0xffba57 : f.character.fx
    if (moves[move].special && !guard) {
      bolt.visible = false
      flash.color.set(co)
      flash.position.copy(point)
      flash.position.z += 0.6
      flash.intensity = finisher ? 8 : 3
      if ((move === 'storm' || move === 'eclipse') && finisher) lightning(point, co)
      else if (move === 'moon' || move === 'eclipse') {
        for (let j = 0; j < (finisher ? 3 : 2); j++) {
          const m = mesh(
            fx,
            moonGeo,
            new T.MeshBasicMaterial({ ...render, color: j % 2 ? f.character.light : co }),
          )
          m.position.copy(point)
          m.rotation.set(0.24 * j, f.dir * 0.48, f.dir * (index * 1.28 + j * 2.18))
          rings.push({
            m,
            speed: finisher ? 5.8 : 3.48,
            age: 0,
            life: finisher ? 0.413 : 0.298,
            spin: f.dir * 5.2,
          })
        }
      } else if (move === 'quake' || move === 'gale' || move === 'bloom') {
        for (let j = 0; j < 4; j++) {
          const m = mesh(
            fx,
            ringGeo,
            new T.MeshBasicMaterial({ ...render, color: j % 2 ? co : f.character.light }),
          )
          m.position.copy(point)
          m.position.y = move === 'quake' ? 0.034 + j * 0.049 : point.y - 0.26 + j * 0.168
          m.rotation.x = Math.PI / 2 + (move === 'quake' ? 0 : (j - 2) * 0.215)
          rings.push({
            m,
            speed: move === 'quake' ? 5 + j * 1.54 : 2.6 + j,
            age: 0,
            life: move === 'quake' ? 0.44 : 0.29,
          })
        }
      }
    }
    const power = finisher ? 1.31 : guard ? 0.65 : 0.92
    flare.position.copy(point)
    flare.material.opacity = 1.04
    flare.scale.setScalar(1.63 * power)
    for (let j = 0; j < 30 * power; j++) {
      const a = Math.random() * 6.28,
        speed = 1.1 + Math.random() * 7
      const velocity = V(
        Math.cos(a) + 0.33 * f.dir,
        Math.sin(a) + (move === 'inferno' || move === 'quake' ? 0.97 : 0),
        Math.random() - 0.45,
      ).multiplyScalar(speed * power)
      const life = 0.124 + Math.random() * 0.32
      sparks.push({
        x: point.clone(),
        velocity,
        life,
        max: life,
        size: (0.007 + Math.random() * 0.021) * power,
        c: new T.Color(j % 3 ? co : j % 2 ? 0xffb53c : 0xfffbe0),
      })
    }
    for (let j = 0; j < 3; j++) {
      const m = mesh(fx, ringGeo, new T.MeshBasicMaterial({ ...render, color: j ? co : 0xffffcf }))
      m.position.copy(point)
      m.rotation.set(0.12, j ? 0.95 * f.dir : 0, 0.12)
      rings.push({ m, speed: (3 + j * 1.6) * power, age: 0, life: 0.241 })
    }
  }
  function update(dt, game) {
    flash.intensity *= Math.exp(-dt * 17)
    if (flash.intensity <= 0.96) bolt.visible = false
    flare.material.opacity = Math.max(0, flare.material.opacity - 9 * dt)
    flare.visible = flare.material.opacity > 0
    sparks.splice(0, Math.max(0, sparks.length - 180))
    shards.count = 0
    for (let j = sparks.length - 1; j >= 0; j--) {
      const s = sparks[j]
      s.life -= dt
      if (s.life <= 0) {
        sparks.splice(j, 1)
        continue
      }
      s.x.addScaledVector(s.velocity, dt)
      s.velocity.y -= 6.9 * dt
      s.velocity.multiplyScalar(Math.exp(-dt * 3.1))
      const q = (s.size * s.life) / s.max
      dummy.scale.set(q, q * (1 + s.velocity.length() * 1.76), q)
      dummy.position.copy(s.x)
      dummy.quaternion.setFromUnitVectors(UP, axis.copy(s.velocity).normalize())
      dummy.updateMatrix()
      shards.setColorAt(shards.count, s.c)
      shards.setMatrixAt(shards.count++, dummy.matrix)
    }
    shards.visible = shards.count > 0
    if (shards.visible) {
      shards.instanceMatrix.needsUpdate = true
      shards.instanceColor.needsUpdate = true
    }
    for (let j = rings.length - 1; j >= 0; j--) {
      const r = rings[j]
      r.age += dt
      if (r.spin) r.m.rotation.z += dt * r.spin
      r.m.scale.setScalar(0.078 + r.age * r.speed)
      r.m.material.opacity = (1 - r.age / r.life) ** 2
      if (r.age >= r.life) {
        r.m.removeFromParent()
        r.m.material.dispose()
        rings.splice(j, 1)
      }
    }
    game.f.forEach((f, i) => {
      const { action: a } = f,
        m = moves[a?.key],
        u = a?.u
      const active = a && u > (m.beats?.[0] ?? m.hit) * 0.37 && u < (m.beats?.at(-1) ?? m.hit) + 0.172
      const beat = m?.beats?.findIndex((v, j, arr) => j === arr.length - 1 || u < (v + arr[j + 1]) * 0.5)
      const limb = m?.limbs?.[beat] ?? m?.limb ?? 0
      handLight[i].material.color.set(f.character.fx)
      const knee = m?.joint === 'knee'
      const bone = fighters[i].sides[limb % 2][knee ? 'shin' : limb < 2 ? 'hand' : 'foot']
      let v = null,
        base = null
      if (active || f.warn > 0) {
        v = bone.localToWorld(V(knee ? 0 : limb < 2 ? 0.107 : 0.22, 0, 0))
        base = fighters[i].body.localToWorld(V(0, limb < 2 ? 0.472 : 0.08, 0))
        handLight[i].position.copy(v)
      }
      handLight[i].material.opacity = active ? 0.95 : f.warn > 0 ? 0.69 : 0
      handLight[i].visible = handLight[i].material.opacity > 0
      trails[i].forEach((trail, j) =>
        trail(active ? v : null, base, dt, j ? f.character.light : f.character.fx),
      )
    })
  }
  function reset() {
    for (const pair of trails) for (const trail of pair) trail(null, null, Infinity, 0)
    for (const r of rings) {
      r.m.removeFromParent()
      r.m.material.dispose()
    }
    rings.length = sparks.length = 0
    flash.intensity = shards.count = flare.material.opacity = 0
    bolt.visible = false
  }
  return {
    burst,
    update,
    reset,
    visible(value) {
      fx.visible = value
    },
  }
}
