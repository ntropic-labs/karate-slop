import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Duel } from '../src/duel.js'
import { defaultPair } from '../src/roster.js'

function tap(pad, sequence) {
  for (const key of sequence) {
    pad.set(key, true)
    pad.set(key, false)
  }
}

test('both local players can start, buffer combos, and guard without AI assistance', () => {
  for (const side of [0, 1]) {
    const duel = new Duel(defaultPair, () => {})
    const [attacker, defender] = [side, 1 - side].map((i) => duel.controls[i])
    for (let i = 0; i < 240; i++) duel.advance(1 / 60)
    assert.equal(duel.game.state, 'ready')
    tap(attacker, 'JJK')
    defender.set('Space', true)
    for (let i = 0; i < 120; i++) duel.advance(1 / 60)
    assert.equal(duel.game.f[1 - side].hp, 97)
    assert.equal(duel.game.f[side].hp, 100)
    defender.set('Space', false)
    tap(attacker, 'L')
    for (let i = 0; i < 180; i++) duel.advance(1 / 60)
    assert.ok(duel.game.f[1 - side].hp < 97)
    assert.equal(duel.game.f[side].hp, 100)
    assert.equal(duel.game.f[1 - side].counter, false)
  }
})

test('rollback corrects a predicted attack, emitting each confirmed hit once', () => {
  const events = []
  const duel = new Duel(
    defaultPair,
    (type, f, data) => {
      if (type === 'hit') events.push(data.guard)
    },
    0,
    () => {},
  )
  duel.game.f[1].x = 0
  tap(duel.controls[0], 'J')
  for (let i = 0; i < 10; i++) duel.advance(1 / 60)
  assert.ok(duel.game.f[1].hp < 99)
  assert.deepEqual(events, [])
  duel.receive({ frame: 0, inputs: Array(10).fill([0, true, '']) })
  duel.advance(0)
  assert.equal(duel.game.f[1].hp, 99)
  assert.deepEqual(events, [true])
})

test('differently paced peers converge through delayed inputs, knockouts and new rounds', () => {
  const wire = [[], []],
    events = [[], []]
  const players = [0, 1].map(
    (side) =>
      new Duel(
        defaultPair,
        (type, f) => {
          events[side].push([type, f?.cpu])
        },
        side,
        (packet) => wire[1 - side].push(packet),
      ),
  )
  function deliver(side) {
    for (const packet of wire[side].splice(0)) assert.equal(players[side].receive(packet), true)
  }
  for (let n = 0; n < 2500; n++) {
    if (n % 4 === 0) deliver(1)
    if (n % 7 === 0) deliver(0)
    if (n % 20 === 0) tap(players[0].controls[0], 'JJK')
    if (n % 95 === 28) tap(players[1].controls[1], 'K')
    players[0].advance(1 / 60)
    if (n % 2 === 1) players[1].advance(1 / 30)
    if (players.every((p) => p.game.state === 'done' && p.saved?.state === 'done')) break
  }
  deliver(0)
  deliver(1)
  for (const p of players) p.advance(0)
  assert.equal(players[0].game.state, 'done')
  assert.deepEqual(players[0].game.scores, [2, 0])
  assert.deepEqual(events[0], events[1])
  assert.equal(events[0].filter(([type]) => type === 'done').length, 1)
  assert.deepEqual(players[0].game.f, players[1].game.f)
})

test('a stalled connection bounds prediction and rejects malformed or duplicate frames', () => {
  const duel = new Duel(
    defaultPair,
    () => {},
    1,
    () => {},
  )
  for (let i = 0; i < 600; i++) duel.advance(1 / 60)
  assert.equal(duel.frame, 10)
  assert.equal(duel.receive({ frame: 1, inputs: [[0, false, '']] }), false)
  assert.equal(duel.receive({ frame: 0, inputs: [[2, false, '']] }), false)
  assert.equal(duel.receive({ frame: 0, inputs: [[0, false, '???']] }), false)
  assert.equal(duel.receive({ frame: 0, inputs: [[0, false, 'J']] }), true)
  assert.equal(duel.receive({ frame: 0, inputs: [[0, false, 'J']] }), false)
})
