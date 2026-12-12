import { Match } from './match.js'

// One input per 60 Hz frame. Each frame has two combat steps at 120 Hz.
const maxLead = 10
const buttons = { J: 'J', K: 'K', L: 'L', Space: 'B' }

export class Controls {
  constructor() {
    this.held = new Set()
    this.clear()
  }
  clear() {
    this.held.clear()
    this.taps = ''
  }
  set(key, down) {
    if (!down) return this.held.delete(key)
    if (this.held.has(key)) return
    this.held.add(key)
    if (buttons[key] && this.taps.length < 8) this.taps += buttons[key]
  }
  read() {
    const input = [+this.held.has('D') - +this.held.has('A'), this.held.has('Space'), this.taps]
    this.taps = ''
    return input
  }
}

// Save only mutable simulation data. Character definitions and recovery poses are immutable.
function snapshot(game) {
  const f = game.f.map((p) => ({
    ...p,
    buffer: p.buffer.map((b) => ({ ...b })),
    action: p.action && { ...p.action },
  }))
  return { ...game, f, scores: [...game.scores], winner: game.winner && f[+game.winner.cpu] }
}

export class Duel {
  constructor(pair, emit, side = 0, send = null) {
    this.side = side
    this.send = send
    this.controls = [new Controls(), new Controls()]
    this.local = []
    this.remote = []
    this.predicted = [0, false, '']
    this.stalled = 0
    this.saved = null
    this.frame = this.received = this.debt = 0
    this.game = new Match(
      (...args) => {
        // Only confirmed impacts, sounds, round changes and wins reach the UI.
        if (!this.saved) emit(...args)
      },
      false,
      pair,
      null,
      true,
    )
  }
  receive({ frame, inputs }) {
    if (
      frame !== this.received ||
      !Array.isArray(inputs) ||
      !inputs.length ||
      inputs.length > maxLead ||
      this.remote.length + inputs.length > this.local.length + maxLead
    )
      return false
    for (const input of inputs) {
      if (
        !Array.isArray(input) ||
        input.length !== 3 ||
        ![-1, 0, 1].includes(input[0]) ||
        typeof input[1] !== 'boolean' ||
        typeof input[2] !== 'string' ||
        !/^[JKLB]{0,8}$/.test(input[2])
      )
        return false
    }
    this.remote.push(...inputs)
    this.received += inputs.length
    return true
  }
  simulate(a, b) {
    const game = this.game
    if (game.state === 'done') return 0
    for (const key of a[2]) game.press(key === 'B' ? 'Space' : key, 0)
    for (const key of b[2]) game.press(key === 'B' ? 'Space' : key, 1)
    let elapsed = 0
    for (let i = 0; i < 2 && game.state !== 'done'; i++) elapsed += game.tick(1 / 120, a[0], a[1], b[0], b[1])
    return elapsed
  }
  advance(dt) {
    this.debt = Math.min(5, this.debt + dt * 60)
    let steps = Math.floor(this.debt)
    this.debt -= steps
    let elapsed = 0
    if (!this.send) {
      while (steps--) elapsed += this.simulate(this.controls[0].read(), this.controls[1].read())
      return elapsed
    }
    // A slower display can catch up. Bound speculation if the peer stalls.
    steps = Math.min(maxLead - this.local.length, Math.max(steps, this.remote.length - 2))
    const inputs = Array.from({ length: steps }, () => this.controls[this.side].read())
    if (steps) {
      this.send({ frame: this.frame, inputs })
      this.frame += steps
    }
    this.stalled = !this.remote.length && this.local.length === maxLead ? this.stalled + dt : 0
    const play = (mine, theirs) => (this.side ? this.simulate(theirs, mine) : this.simulate(mine, theirs))
    if (this.saved && this.remote.length) {
      Object.assign(this.game, this.saved)
      this.saved = null
      // Reconstruct already displayed frames without advancing the camera or effects clock.
      while (this.local.length && this.remote.length) {
        const other = this.remote.shift()
        play(this.local.shift(), other)
        this.predicted = [other[0], other[1], '']
      }
      if (this.local.length) {
        this.saved = snapshot(this.game)
        for (const mine of this.local) play(mine, this.predicted)
      }
    }
    for (const mine of inputs) {
      const other = this.remote.shift()
      if (other) {
        // Predict held directions and guard, never repeated attack taps.
        this.predicted = [other[0], other[1], '']
      } else {
        this.saved ??= snapshot(this.game)
        this.local.push(mine)
      }
      elapsed += play(mine, other ?? this.predicted)
    }
    return elapsed
  }
}
