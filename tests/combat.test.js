import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Match } from '../src/match.js'
import { motion } from '../src/motion.js'

function run(match, seconds, guard = false) {
  for (let i = 0; i < Math.round(120 * seconds); i++) match.tick(1 / 120, 0, guard)
}

test('ready state waits for the player', () => {
  const match = new Match(() => {})
  run(match, 120)
  assert.equal(match.time, 99)
  assert.equal(match.f[0].hp, 100)
})
for (const [inputs, move, hp] of [
  ['JJJ', 'rise', 75],
  ['JJK', 'wheel', 72],
  ['JKK', 'fly', 72],
  ['KKK', 'axe', 69],
  ['L', 'storm', 80],
]) {
  test(inputs + ' can be queued from the opening distance', () => {
    const hits = [],
      match = new Match((type, f, d) => {
        if (type === 'hit') hits.push(d.move)
      })
    for (const key of inputs) match.press(key)
    run(match, 1.66)
    assert.equal(hits.length, 3)
    assert.equal(hits[2], move)
    assert.equal(match.f[1].hp, hp)
    assert.equal(match.f[0].hits, 3)
  })
}
test('a slower input sequence still selects the kick finisher', () => {
  const actions = [],
    match = new Match((t, f, key) => {
      if (t === 'move' && !f.cpu) actions.push(key)
    }, true)
  for (const key of 'JJK') {
    match.press(key)
    run(match, 0.71)
  }
  assert.deepEqual(actions, ['jab', 'cross', 'wheel'])
})
test('holding guard cancels queued moves and reduces damage', () => {
  const match = new Match(() => {})
  match.press('K')
  match.press('Space')
  run(match, 3, true)
  assert.equal(match.f[1].hp, 100)
  assert.ok(match.f[0].hp > 95 && match.f[0].hp < 100)
})
test('special consumes one Ki and ignores a second press when empty', () => {
  const match = new Match(() => {})
  match.press('L')
  run(match, 0.3)
  assert.equal(match.f[0].ki, 0)
  match.start(...match.f, 'L')
  assert.equal(match.f[0].ki, 0)
})
test('practice is untimed with unlimited Ki and no counterattacks', () => {
  const match = new Match(() => {}, true)
  for (let i = 0; i < 60; i++) {
    match.press('L')
    run(match, 2)
  }
  assert.equal(match.time, 99)
  assert.equal(match.f[0].ki, 3)
  assert.deepEqual(
    match.f.map((f) => f.hp),
    [100, 100],
  )
})
test('best of three completes, even after a timeout round', () => {
  const match = new Match(() => {})
  match.press('J')
  match.f[1].hp = 50
  match.time = 0.001
  run(match, 2.7)
  assert.equal(match.round, 2)
  match.f[1].hp = 1
  match.press('K')
  run(match, 4)
  assert.equal(match.state, 'done')
  assert.deepEqual(match.scores, [2, 0])
})
test('AI can close the gap, attack and win a match', () => {
  const match = new Match(() => {})
  match.press('A')
  for (let i = 0; i < 120 * 220 && match.state !== 'done'; i++) match.tick(1 / 120, -1, false)
  assert.deepEqual(match.scores, [0, 2])
})
test('all animated joints produce finite targets during combat', () => {
  const match = new Match(() => {})
  for (let i = 0; i < 120 * 30; i++) {
    if (i % 36 === 0) match.press('JKLJKKKJJJ'[(i / 36) % 10])
    match.tick(1 / 120, 0, false)
    for (const f of match.f) {
      const pose = motion(f, i / 120)
      for (const v of [...pose.hands, ...pose.feet]) assert.ok(v.toArray().every(Number.isFinite))
    }
  }
})

import { roster } from '../src/roster.js'
import { combos, moves } from '../src/motion.js'

test('all eight punch and kick inputs have different finishers', () => {
  assert.equal(new Set(Object.values(combos)).size, 8)
  assert.equal(new Set(roster.map((c) => c.special)).size, roster.length)
})
for (const [i, c] of roster.entries()) {
  const rival = roster[(i + 1) % roster.length]
  for (const [keys, move] of Object.entries({ ...combos, L: c.special })) {
    test(c.name + ' lands ' + moves[move].label + ' from the starting distance', () => {
      const hits = []
      const match = new Match(
        (type, f, d) => {
          if (type === 'hit' && !f.cpu) hits.push(d)
        },
        false,
        [c, rival],
      )
      for (const key of keys) match.press(key)
      run(match, 1.72)
      assert.equal(hits.at(-1)?.move, move)
      assert.equal(hits.at(-1)?.finisher, true)
      assert.equal(hits.length, keys.length - 1 + (moves[move].beats?.length ?? 1))
      assert.ok(hits.every((h) => !h.guard))
      assert.ok(match.f[1].hp <= 80)
      if (keys === 'L') assert.equal(match.f[0].ki, 0)
    })
  }
  test(c.name + ' retains their special as a CPU across rounds', () => {
    const match = new Match(() => {}, false, [rival, c])
    match.newRound()
    match.press('A')
    match.start(match.f[1], match.f[0], 'L')
    assert.equal(match.f[1].action.key, c.special)
    run(match, 1.5)
    assert.ok(match.f[0].hp <= 80)
  })
}

test('fighters have exclusive kicks with distinct animated strikes', () => {
  const keys = roster.flatMap((c) => c.kicks)
  assert.equal(new Set(keys).size, 2 * roster.length)
  const poses = new Set()
  for (const c of roster) {
    for (const key of [...c.kicks, c.special]) {
      const spec = moves[key]
      const fighter = { character: c, step: 0, walk: 0, action: { key } }
      for (let i = 0; i <= 100; i++) {
        fighter.action.u = i / 100
        const pose = motion(fighter, i / 100)
        for (const v of [...pose.hands, ...pose.feet, ...pose.knee.filter(Boolean)])
          assert.ok(v.toArray().every(Number.isFinite), key)
      }
      if (spec.special) continue
      assert.ok(spec.technique)
      fighter.action.u = spec.hit
      const pose = motion(fighter, 0)
      poses.add(
        [spec.limb, ...pose.feet[spec.limb % 2].toArray(), pose.lean, pose.twist]
          .map((n) => n.toFixed(2))
          .join(','),
      )
    }
  }
  assert.equal(poses.size, keys.length)
})

for (const [i, c] of roster.entries()) {
  test(c.name + ' chains two signature kicks on both sides without spending Ki', () => {
    for (const side of [0, 1]) {
      const hits = []
      const pair = [c, roster[(i + 1) % roster.length]]
      const match = new Match(
        (type, f, d) => {
          if (type === 'hit' && +f.cpu === side) hits.push(d.move)
        },
        false,
        side ? pair.reverse() : pair,
      )
      const fighter = match.f[side],
        target = match.f[1 - side]
      match.press('A')
      for (const key of c.kicks) {
        match.start(fighter, target, 'K')
        assert.equal(fighter.action.key, key)
        run(match, moves[key].duration + 0.08)
      }
      assert.deepEqual(hits, c.kicks)
      assert.ok(fighter.ki > 1)
    }
  })
}

test('buffered kicks flow into the next strike without resetting the pose', () => {
  for (const c of roster) {
    const match = new Match(() => {}, true, [c, roster[c === roster[0] ? 1 : 0]])
    for (const key of 'KKK') match.press(key)
    const f = match.f[0]
    let transitions = 0
    for (let i = 0; i < 240; i++) {
      const before = f.action
      match.tick(1 / 120, 0, false)
      if (!f.action?.recovery || before === f.action) continue
      const outgoing = motion({ ...f, action: before }, 0)
      const incoming = motion(f, 0)
      for (const limb of ['feet', 'hands']) {
        for (const j of [0, 1]) assert.ok(outgoing[limb][j].distanceTo(incoming[limb][j]) < 0.001, c.name)
      }
      assert.equal(outgoing.h, incoming.h)
      transitions++
    }
    assert.equal(transitions, 2, c.name)
  }
})
