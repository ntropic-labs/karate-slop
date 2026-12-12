import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Match } from '../src/match.js'
import { roster, boss } from '../src/roster.js'
import { moves, motion } from '../src/motion.js'
import { ladder, fightCount, newRun, restoreRun } from '../src/tournament.js'

function advance(game, seconds, guard = false) {
  for (let n = 0; n < seconds * 120; n++) game.tick(1 / 120, 0, guard)
}

test('each hero faces the other six fighters in different arenas, then Raizan', () => {
  for (const hero of roster) {
    const stages = ladder(hero)
    assert.equal(stages.length, 7)
    assert.deepEqual(
      new Set(stages.map((s) => s.opponent)),
      new Set([...roster.filter((c) => c !== hero), boss]),
    )
    assert.equal(new Set(stages.map((s) => s.arena)).size, fightCount)
    assert.equal(stages.at(-1).opponent, boss)
    assert.equal(stages.at(-1).arena, 'volcano')
  }
})

test('higher opponents react faster, defend more, chain more attacks and keep equal health', () => {
  let last
  for (const stage of ladder(roster[0])) {
    const { ai } = stage
    const game = new Match(() => {}, false, [roster[0], stage.opponent], stage)
    assert.deepEqual(
      game.f.map((f) => f.hp),
      [100, 100],
    )
    assert.equal(game.f[1].think, ai.opening)
    if (last) {
      for (const field of ['opening', 'warning', 'recovery', 'followUp'])
        assert.ok(last[field] > ai[field], field)
      for (const field of ['guard', 'counter', 'combo', 'special', 'approach', 'parry'])
        assert.ok(last[field] < ai[field], field)
    }
    last = ai
  }
})

test('a single decisive round ends a tournament fight, a draw replays it', () => {
  const stage = ladder(roster[0])[0]
  for (const winner of [0, 1]) {
    const results = []
    const game = new Match(
      (type, f) => {
        if (type === 'done') results.push(f.character)
      },
      false,
      [roster[0], stage.opponent],
      stage,
    )
    game.press('A')
    game.time = 0.001
    advance(game, 2.7)
    assert.equal(game.state, 'fight')
    assert.equal(game.stage, stage)
    assert.equal(game.round, 2)
    game.f[1 - winner].hp = 50
    game.time = 0.001
    advance(game, 3)
    assert.equal(game.state, 'done')
    assert.deepEqual(results, [game.pair[winner]])
  }
})

test('the final boss has a guardable three-hit attack and gives a counter warning', () => {
  const stage = ladder(roster[0]).at(-1)
  for (const guard of [true, false]) {
    const hits = []
    const game = new Match(
      (type, f, d) => {
        if (type === 'hit') hits.push(d)
      },
      false,
      [roster[0], boss],
      stage,
    )
    game.press('A')
    const [player, cpu] = game.f
    game.start(cpu, player, 'L')
    assert.equal(cpu.action.key, boss.special)
    for (const u of moves[boss.special].beats) {
      const pose = motion({ ...cpu, action: { key: boss.special, u } }, 0)
      for (const limb of [...pose.hands, ...pose.feet]) assert.ok(limb.toArray().every(Number.isFinite))
    }
    advance(game, 1.3, guard)
    assert.equal(hits.length, 3)
    assert.equal(player.hp, guard ? 97 : 70)
    player.action = { key: 'rise', count: 1, u: 0.5 }
    cpu.x = player.x + 1.1
    game.impact(player, cpu, true)
    assert.ok(cpu.counter)
    advance(game, 0.78)
    assert.ok(cpu.warn > 0)
  }
})

test('tournament saves validate the fighter and progress including the championship', () => {
  const run = newRun(roster[0])
  assert.deepEqual(restoreRun(run), run)
  const complete = { ...run, wins: fightCount, losses: 1 }
  assert.deepEqual(restoreRun(complete), complete)
  for (const bad of [
    null,
    {},
    { ...run, hero: 'missing' },
    { ...run, wins: 8 },
    { ...run, wins: -1 },
    { ...run, losses: 1.5 },
  ])
    assert.equal(restoreRun(bad), null)
})
