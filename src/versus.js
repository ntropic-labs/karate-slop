import { roster } from './roster.js'
import { moves } from './motion.js'
import { createPeer } from './peer.js'
import { createLocalKeys } from './localKeys.js'
import './versus.css'

const portraits = import.meta.glob('./portraits/*.webp', { eager: true, import: 'default' })
const $ = (selector) => document.querySelector(selector)
const localHelp = 'Move / Punch, kick, special / Block'
const onlineHelp = 'A D to move · J K L to attack · Space to block'
const failure =
  'Connection lost or unavailable. Check that both devices can reach each other on the same Wi-Fi and try a new invite.'

export function createVersus({ arenas, begin, freeze, resume, exit, selectSound }) {
  const panel = $('#versus-panel')
  const note = $('#vs-message')
  const input = $('#vs-input')
  const output = $('#vs-output')
  const accept = $('#vs-accept')
  const picks = [$('#vs-p1'), $('#vs-p2')]
  const arena = $('#vs-arena')
  const keys = createLocalKeys()
  function showControls() {
    const labels = [keys.summary(0), keys.summary(1)]
    picks.forEach((card, i) => {
      card.querySelector('span').textContent = labels[i]
      $('#local-keys').children[i].querySelector('span').textContent = labels[i]
    })
    $('#vs-help').textContent = 'P1  ' + labels[0] + '     /     P2  ' + labels[1]
  }
  $('#vs-edit').onclick = () => keys.edit(showControls)
  let phase, peer, side, room, duel, matchId, latency, votes, initial
  function page(name, title, tag = 'Multiplayer') {
    phase = name
    $('#vs-edit').hidden = !!peer || (name !== 'room' && name !== 'result')
    $('#vs-title').textContent = title
    $('#vs-tag').textContent = 'Karate Slop / ' + tag
    for (const id of ['home', 'connect', 'room', 'result']) $('#vs-' + id).hidden = id !== name
    note.textContent = ''
    $('#vs-back').textContent = name === 'connect' ? 'Back' : name === 'home' ? 'Quick match' : 'Leave versus'
    if (!panel.open) panel.showModal()
  }
  function disconnect() {
    peer?.send({ type: 'leave' })
    peer?.close()
    peer = duel = null
    input.value = output.value = ''
  }
  function home(message = '') {
    disconnect()
    side = matchId = 0
    latency = '…'
    room = { picks: [...initial.picks], arena: initial.arena, locked: [false, false] }
    page('home', 'Versus')
    note.textContent = message
    $('#vs-local').focus()
  }
  function open(pair, stage) {
    initial = { picks: pair.map((fighter) => roster.indexOf(fighter)), arena: arenas.indexOf(stage) }
    home()
  }
  function leave() {
    if (phase === 'connect') return home()
    disconnect()
    panel.close()
    phase = ''
    exit()
  }
  function lost() {
    freeze()
    home(failure)
  }
  function showCode(code) {
    output.value = code
    $('#vs-code').hidden = false
    $('#vs-copy').textContent = 'Copy ' + (side ? 'reply' : 'invite')
    $('#vs-entry').hidden = !!side
    $('#vs-instructions').textContent = side
      ? 'Send this reply back to the host. Keep this window open while they connect.'
      : 'Send this invite to your opponent, then paste their reply below. Share codes only with someone you trust.'
  }
  function error(e) {
    note.textContent =
      e.name === 'Error' ? e.message : 'Could not use that code. Check it or create a fresh invite.'
  }
  async function connect(host) {
    if (!window.RTCPeerConnection) {
      note.textContent = 'Direct play needs a browser with WebRTC support.'
      return
    }
    side = host ? 0 : 1
    page('connect', host ? 'Host fight' : 'Join fight', 'Direct play')
    $('#vs-code').hidden = true
    $('#vs-entry').hidden = host
    $('#vs-instructions').textContent = host
      ? 'Preparing your invite…'
      : 'Paste the host’s invite to generate your reply.'
    input.placeholder = host ? 'Paste reply here' : 'Paste invite here'
    accept.textContent = host ? 'Connect' : 'Create reply'
    accept.disabled = false
    input.value = ''
    let link
    try {
      link = peer = createPeer(host, {
        connected() {
          if (host) lobby()
        },
        lost,
        message,
        ping(ms) {
          latency = ms + ' ms'
          if (phase === 'play') status()
        },
      })
      if (host) {
        const code = await link.localCode()
        if (link === peer) showCode(code)
      } else input.focus()
    } catch (e) {
      if (link === peer || !link) error(e)
    }
  }
  $('#vs-copy').onclick = async () => {
    output.select()
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(output.value)
      else if (!document.execCommand('copy')) throw Error()
      $('#vs-copy').textContent = 'Copied!'
    } catch {
      note.textContent = 'Code selected. Use your device’s Copy command.'
    }
  }
  output.onclick = () => output.select()
  accept.onclick = async () => {
    const link = peer
    accept.disabled = true
    note.textContent = 'Connecting…'
    try {
      const code = await link.accept(input.value)
      if (link !== peer || phase !== 'connect') return
      if (side) {
        showCode(code)
        note.textContent = 'Waiting for the host…'
      }
    } catch (e) {
      if (link !== peer) return
      error(e)
      accept.disabled = false
      input.focus()
    }
  }
  $('#vs-host').onclick = () => connect(true)
  $('#vs-join').onclick = () => connect(false)
  $('#vs-local').onclick = () => lobby()
  $('#vs-back').onclick = leave

  // The host serializes every selection, ready flag and start. A guest
  // controls only P2 and never supplies fighter objects or combat state.
  function lobby() {
    duel = null
    room.locked = [false, false]
    syncRoom()
  }
  function syncRoom() {
    if (!side) peer?.send({ type: 'room', room })
    const entering = phase !== 'room'
    page('room', 'Select fighters', peer ? 'You are P' + (side + 1) + ' · Direct play' : 'Local versus')
    picks.forEach((card, i) => {
      const fighter = roster[room.picks[i]]
      const mine = !peer || i === side
      const locked = room.locked[i]
      card.classList.toggle('locked', locked)
      card.querySelector('img').src = portraits['./portraits/' + fighter.name + '.webp']
      card.querySelector('b').textContent = 'P' + (i + 1) + (peer && mine ? ' · You' : '')
      card.querySelector('strong').textContent = fighter.name
      card.querySelector('small').textContent = moves[fighter.special].label
      if (peer) card.querySelector('span').textContent = fighter.style
      const [prev, next, lock] = card.querySelectorAll('button')
      prev.disabled = next.disabled = locked || !mine
      lock.disabled = !mine
      lock.textContent = locked ? '✓ Ready' : mine ? 'Lock in' : 'Choosing…'
      lock.setAttribute('aria-pressed', String(locked))
    })
    if (!peer) showControls()
    const stage = arenas[room.arena]
    arena.style.backgroundImage = 'linear-gradient(#130b1655, #130b16ab), url("' + stage.sky + '")'
    arena.querySelector('strong').textContent = stage.name
    for (const button of arena.querySelectorAll('button')) button.disabled = !!side || room.locked[0]
    $('#vs-controls').textContent = peer
      ? (side ? 'Host picks the arena. ' : 'Choose the arena. ') + 'Both players lock in to fight.'
      : localHelp + ' · Lock in both fighters to start'
    if (entering) picks[side].querySelector('.vs-lock').focus()
  }
  function choose(i, op, step) {
    if (phase !== 'room' || (peer && side && i !== side)) return
    if (side) return peer.send({ type: 'pick', op, step })
    if (op === 'lock') room.locked[i] = !room.locked[i]
    else if (!room.locked[i] && (step === 1 || step === -1)) {
      if (op === 'arena' && i === 0) room.arena = (room.arena + step + arenas.length) % arenas.length
      else if (op === 'fighter') {
        do {
          room.picks[i] = (room.picks[i] + step + roster.length) % roster.length
        } while (room.picks[i] === room.picks[1 - i])
      } else return
    } else return
    selectSound()
    syncRoom()
    if (room.locked.every(Boolean)) start()
  }
  picks.forEach((card, i) => {
    card.innerHTML =
      '<b></b><div><button>‹</button><img alt=""><button>›</button></div>' +
      '<strong></strong><small></small><span></span><button class="vs-lock"></button>'
    const [prev, next, lock] = card.querySelectorAll('button')
    for (const [button, step] of [
      [prev, -1],
      [next, 1],
    ]) {
      button.ariaLabel = (step < 0 ? 'Previous' : 'Next') + ' P' + (i + 1) + ' fighter'
      button.onclick = () => choose(i, 'fighter', step)
    }
    lock.onclick = () => choose(i, 'lock')
  })
  arena.firstElementChild.onclick = () => choose(0, 'arena', -1)
  arena.lastElementChild.onclick = () => choose(0, 'arena', 1)
  panel.onkeydown = (e) => {
    if (phase !== 'room' || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
    const keys = { KeyA: [0, -1], KeyD: [0, 1], ArrowLeft: [1, -1], ArrowRight: [1, 1] }
    const key = keys[e.code]
    if (key) {
      e.preventDefault()
      choose(peer ? side : key[0], 'fighter', key[1])
    }
  }

  function status() {
    const info = duel?.stalled > 0.4 ? 'Waiting for opponent…' : latency
    $('#duel-status').textContent = peer ? 'You · P' + (side + 1) + '  /  ' + info : 'Local VS'
  }
  function start() {
    matchId++
    if (!side) peer?.send({ type: 'start', id: matchId })
    votes = [false, false]
    phase = 'play'
    panel.close()
    duel = begin(
      room.picks.map((id) => roster[id]),
      arenas[room.arena],
      side,
      peer ? (packet) => peer.send({ type: 'input', id: matchId, ...packet }) : null,
    )
    status()
  }
  function result(done) {
    freeze()
    const { winner, scores } = duel.game
    page('result', done ? winner.character.name + ' wins' : 'Paused', peer ? 'Direct play' : 'Local versus')
    $('#vs-score').textContent = scores.join('   —   ')
    if (peer) $('#vs-help').textContent = onlineHelp
    else showControls()
    $('#vs-resume').hidden = done
    $('#vs-rematch').hidden = $('#vs-reselect').hidden = !done
    $('#vs-rematch').textContent = 'Rematch'
    $('#vs-rematch').disabled = false
    if (votes[1 - side]) note.textContent = 'Opponent wants a rematch.'
    $(done ? '#vs-rematch' : '#vs-resume').focus()
  }
  function pause() {
    if (phase !== 'play') return
    peer?.send({ type: 'pause', id: matchId })
    result(false)
  }
  function unpause() {
    phase = 'play'
    panel.close()
    status()
    resume()
  }
  $('#vs-resume').onclick = () => {
    peer?.send({ type: 'resume', id: matchId })
    unpause()
  }
  function rematch(i) {
    votes[i] = true
    if (!peer || (!side && votes.every(Boolean))) return start()
    if (phase !== 'result') return
    note.textContent = votes[side] ? 'Waiting for opponent…' : 'Opponent wants a rematch.'
    $('#vs-rematch').disabled = votes[side]
  }
  $('#vs-rematch').onclick = () => {
    peer?.send({ type: 'again', id: matchId })
    rematch(side)
  }
  $('#vs-reselect').onclick = () => {
    if (side) peer.send({ type: 'reselect', id: matchId })
    else lobby()
  }
  panel.oncancel = (e) => {
    e.preventDefault()
    if (phase === 'result' && !$('#vs-resume').hidden) $('#vs-resume').click()
    else leave()
  }
  function message(packet) {
    const { type, id } = packet
    if (side && type === 'room') {
      const r = packet.room
      if (
        !Array.isArray(r?.picks) ||
        r.picks.length !== 2 ||
        r.picks[0] === r.picks[1] ||
        !r.picks.every((n) => Number.isInteger(n) && roster[n]) ||
        !Number.isInteger(r.arena) ||
        !arenas[r.arena] ||
        !Array.isArray(r.locked) ||
        r.locked.length !== 2 ||
        !r.locked.every((b) => typeof b === 'boolean')
      )
        return lost()
      room = r
      duel = null
      freeze()
      syncRoom()
      return
    }
    if (!side && type === 'pick') return choose(1, packet.op, packet.step)
    if (side && type === 'start' && id === matchId + 1 && room.locked.every(Boolean)) return start()
    if (!duel || id !== matchId) return
    if (type === 'input' && !duel.receive(packet)) return lost()
    if (type === 'pause' && phase === 'play') result(false)
    if (type === 'resume' && phase === 'result' && !$('#vs-resume').hidden) unpause()
    if (type === 'again') rematch(1 - side)
    if (!side && type === 'reselect' && phase === 'result') lobby()
  }
  return { open, pause, done: () => result(true), binding: keys.binding }
}
