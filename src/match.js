import { moves, combos, clamp, smooth, mix } from './motion.js'
import { defaultPair } from './roster.js'
function player(cpu, character) {
  return {
    cpu,
    character,
    dir: cpu ? -1 : 1,
    x: cpu ? 1.49 : -1.49,
    hp: 100,
    lag: 100,
    ki: 1,
    wins: 0,
    walk: 0,
    step: 0,
    path: '',
    hits: 0,
    chain: 0,
    hitTime: 0,
    buffer: [],
    action: null,
    warn: 0,
    think: 1.55,
    counter: false,
    stun: 0,
    stunTotal: 0,
    launch: 0,
    block: false,
    down: false,
    fall: 0,
    velocity: 0,
  }
}
export class Match {
  constructor(emit, practice = false, pair = defaultPair, stage = null, versus = false) {
    this.versus = versus
    this.stage = stage
    this.pair = pair
    this.practice = practice
    this.emit = emit
    this.round = 1
    this.scores = [0, 0]
    this.newRound()
  }
  newRound() {
    this.winner = null
    this.f = this.pair.map((character, i) => player(i === 1, character))
    this.f.forEach((v, i) => (v.wins = this.scores[i]))
    if (this.stage) this.f[1].think = this.stage.ai.opening
    if (this.practice) this.f[0].ki = 3
    this.time = 99
    this.state = 'ready'
    this.freeze = 0
    this.slow = 0
    this.result = 0
    this.emit('ready')
  }
  press(key, side = 0) {
    if (this.state === 'ready') this.state = 'fight'
    const f = this.f[side]
    if (key === 'Space') f.buffer.length = 0
    if (this.state !== 'fight' || !['J', 'K', 'L'].includes(key)) return
    if (f.buffer.length < 3) f.buffer.push({ key, life: 1.42 })
  }
  start(f, b, key) {
    let move
    if (key === 'L') {
      if (f.ki < 1) {
        this.emit('empty', f)
        return
      }
      if (!this.practice) f.ki--
      move = f.character.special
      f.path = ''
    } else {
      if (f.chain <= 0 || f.path.length >= 3) f.path = ''
      f.path += key
      move =
        combos[f.path] ||
        { J: 'jab', K: f.character.kicks[0], JJ: 'cross', JK: 'snap', KJ: 'body', KK: f.character.kicks[1] }[
          f.path
        ]
    }
    const spec = moves[move]
    const space = spec.space ?? (spec.limb < 2 ? 1.24 : 1.34)
    f.action = {
      key: move,
      u: 0,
      count: 0,
      slide: clamp(Math.abs(f.x - b.x) - space, 0, spec.special ? 4.9 : 1.97),
    }
    f.block = false
    f.walk = 0
    f.velocity = 0
    if (this.stage && !f.cpu && !b.action && !b.stun && !b.counter && !b.warn) {
      // Only test once per incoming attack, never in the middle of hit stun.
      b.counter = Math.random() < this.stage.ai.parry
    }
    this.emit('move', f, move)
  }
  impact(f, b, final) {
    const a = f.action,
      spec = moves[a.key],
      finisher = !!spec.label && final
    if (Math.abs(f.x - b.x) > spec.reach) {
      f.hits = 0
      return
    }
    const guard = b.block || b.counter
    const bonus = spec.special ? 0 : (f.character[spec.limb < 2 ? 'punch' : 'kick'] ?? 0)
    const dmg = guard ? 1 : final ? spec.damage + bonus : 4
    if (!this.practice) b.hp = Math.max(0, b.hp - dmg)
    b.ki = Math.min(3, b.ki + (guard ? 0.18 : 0.105))
    if (!spec.special) f.ki = Math.min(3, f.ki + (guard ? 0.08 : 0.275))
    b.velocity = -b.dir * (guard ? 1.9 : finisher ? 8.7 : (spec.push ?? 1.27))
    if (!guard || !b.hp) {
      b.action = null
      b.block = false
      b.warn = 0
      b.path = ''
      b.hits = 0
      b.walk = 0
      b.counter =
        !this.versus &&
        !this.practice &&
        finisher &&
        b.cpu &&
        b.hp > 0 &&
        (!this.stage || Math.random() < this.stage.ai.counter)
      b.stun = b.stunTotal = finisher ? 0.51 : 0.41
      b.launch = !b.hp ? 0.38 : finisher ? (spec.launch ?? 0.44) : 0
      b.think = finisher ? 0 : 0.19
      f.hits = f.hitTime > 0 ? f.hits + 1 : 1
      f.hitTime = 0.99
    }
    this.freeze = guard ? 0.038 : finisher ? 0.102 : 0.057
    this.slow = finisher ? 0.16 : 0
    this.emit('hit', f, { guard, finisher, move: a.key, final, index: a.count - 1 })
    if (!b.hp) this.end(f)
  }
  end(winner) {
    this.state = 'over'
    this.result = 0
    this.freeze = 0.095
    this.winner = winner
    if (winner) {
      const loser = this.f[+!winner.cpu]
      loser.down = true
      loser.action = null
      loser.block = false
      loser.walk = 0
      loser.velocity = -loser.dir * 5.4
      winner.wins++
      this.scores[+winner.cpu]++
    }
    this.emit('ko', winner)
  }
  tick(dt, leftDir, leftGuard, rightDir = 0, rightGuard = false) {
    if (this.freeze > 0) {
      this.freeze -= dt
      return 0
    }
    if (this.state === 'ready' && (leftDir || leftGuard || rightDir || rightGuard)) this.state = 'fight'
    if (this.state === 'over') {
      this.result += dt
      if (this.result > 2.42) {
        if (this.winner?.wins === (this.stage ? 1 : 2)) {
          this.state = 'done'
          this.emit('done', this.winner)
        } else {
          this.round++
          this.newRound()
          this.state = 'fight'
          this.emit('round')
        }
        return 0
      }
      dt *= this.result < 0.91 ? 0.34 : 1
    }
    if (this.slow > 0) {
      this.slow -= dt
      dt *= 0.45
    }
    if (this.state === 'fight' && !this.practice) {
      this.time = Math.max(0, this.time - dt)
      const [a, b] = this.f
      if (!this.time) this.end(a.hp === b.hp ? null : a.hp > b.hp ? a : b)
    }
    const [a, b] = this.f
    // Sample both guards before either fighter's hit can land.
    if (this.versus && this.state === 'fight') {
      if (!a.action && !a.stun) a.block = leftGuard
      if (!b.action && !b.stun) b.block = rightGuard
    }
    for (const f of this.f) {
      const other = f === a ? b : a
      const human = !f.cpu || this.versus
      const dir = f.cpu ? rightDir : leftDir
      const guard = f.cpu ? rightGuard : leftGuard
      f.hitTime -= dt
      f.chain -= dt
      f.stun = Math.max(0, f.stun - dt)
      if (f.down) f.fall += dt
      f.x += f.velocity * dt
      f.velocity *= Math.exp(-7.3 * dt)
      if (f.lag > f.hp) f.lag = Math.max(f.hp, f.lag - 23 * dt)
      f.buffer = f.buffer.filter((btn) => (btn.life -= dt) > 0)
      let walk = 0,
        recovery
      if (f.action) {
        const act = f.action,
          m = moves[act.key],
          last = act.u
        const tempo = !m.label && m.limb < 2 ? (f.character.tempo ?? 1) : 1
        act.u += (dt * tempo) / m.duration
        const beats = m.beats ?? [m.hit]
        const until = beats[0]
        f.x += f.dir * act.slide * (smooth(0, until, act.u) - smooth(0, until, last))
        if (act.u >= beats[act.count] && this.state === 'fight') {
          act.count++
          f.counter = false
          this.impact(f, other, act.count === beats.length)
        }
        if (act.u >= 1 || (!m.label && act.u > 0.81 && f.buffer.length && !guard)) {
          if (act.u < 1) recovery = { key: act.key, u: act.u }
          f.chain = 0.63
          f.action = null
        }
      }
      if (!f.action && !f.stun && this.state === 'fight') {
        if (human) {
          f.block = guard
          if (f.buffer.length && !guard) {
            this.start(f, other, f.buffer.shift().key)
            if (f.action && recovery) f.action.recovery = recovery
          } else walk = dir * (guard ? 0.35 : 1)
        } else if (this.practice) {
          if (b.x - a.x > 2.42) walk = -0.65
        } else {
          const distance = b.x - a.x
          const ai = this.stage?.ai
          f.think -= dt
          if (f.counter && f.warn <= 0) {
            f.block = true
            f.next = ai
              ? f.ki >= 1 && Math.random() < ai.special + 0.32
                ? 'L'
                : 'J'
              : f.ki >= 1.8
                ? 'L'
                : 'J'
            f.warn = ai ? ai.warning : this.round === 1 ? 0.41 : 0.29
          } else if (f.warn > 0) {
            f.warn -= dt
            if (f.warn <= 0) {
              // Tournament rivals guard their counter through its first impact.
              // The warning leaves time to block it or back away.
              if (!ai) f.counter = false
              this.start(f, other, f.next)
              f.think = ai ? ai.recovery * (1 + Math.random() * 0.52) : 0.52 + Math.random() * 0.55
              if (f.path.length < 3 && f.next !== 'L' && Math.random() < (ai?.combo ?? 0.54))
                f.think = ai?.followUp ?? 0.085
            }
          } else if (f.think <= 0) {
            f.block = false
            if (distance > 2.69) walk = -1
            else {
              const chaining = f.chain > 0 && f.path.length > 0 && f.path.length < 3
              f.next =
                ai && !chaining && f.ki >= 1 && Math.random() < ai.special
                  ? 'L'
                  : Math.random() > 0.51
                    ? 'K'
                    : 'J'
              f.warn = ai
                ? chaining
                  ? ai.followUp
                  : ai.warning
                : f.chain > 0
                  ? 0.13
                  : this.round === 1
                    ? 0.46
                    : 0.34
            }
          } else {
            if (f.think < (ai ? 0.1 : 0.41) || distance > 2.38) f.block = false
            if (!f.block && distance > 1.91) walk = -0.42
            if (f.think > 0.9 && distance < 1.53) walk = 0.36
            if (
              this.time < 98 &&
              f.think > (ai ? 0.16 : 0.55) &&
              other.action &&
              distance < 2.1 &&
              Math.random() < dt * (ai?.guard ?? 0.94)
            )
              f.block = true
          }
          if (ai) walk *= ai.approach
        }
      }
      f.walk = mix(f.walk, Math.abs(walk), Math.min(1, dt * 22))
      f.step += walk * dt * 12
      f.x += walk * (human ? 3.37 : 2.16) * f.character.speed * dt
    }
    const gap = 1.071
    if (b.x - a.x < gap) {
      const mid = (b.x + a.x) / 2
      a.x = mid - gap / 2
      b.x = mid + gap / 2
    }
    a.x = clamp(a.x, -4.75, 4.75 - gap)
    b.x = clamp(b.x, a.x + gap, 4.75)
    return dt
  }
}
