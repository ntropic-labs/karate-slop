import './style.css'
import * as T from 'three'
import { buildWorld, arenas } from './world.js'
import { fighter } from './fighter.js'
import { motion, moves, clamp, mix, combos } from './motion.js'
import { effects } from './fx.js'
import { audio, audioPending, sound, rhythm } from './audio.js'
import { roster, defaultPair } from './roster.js'
import { Match } from './match.js'
import { createLadder } from './ladder.js'
import { fightCount } from './tournament.js'
import { adaptiveScale } from './resolution.js'
import { Duel } from './duel.js'
import { createVersus } from './versus.js'

const $ = (sel) => document.querySelector(sel)
const renderer = new T.WebGLRenderer({
  canvas: $('#arena'),
  antialias: true,
  powerPreference: 'high-performance',
})
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(36, 1, 0.1, 65)
const world = buildWorld(scene)
let currentArena = readArena(),
  matchArena
applyArena(currentArena)
const models = new Map(),
  fighters = []
const initialPair = readPair()
showPair(initialPair)
const fx = effects(scene, fighters)
const sampleFrame = adaptiveScale()
const performanceButton = $('#performance-mode')
let distanceHeight = 0,
  quality = 1,
  performanceMode = false
try {
  performanceMode = localStorage.getItem('karate-slop-performance') === 'on'
} catch {}
function resizeBuffer() {
  const pixels = performanceMode ? 1280 * 720 : 2304000
  const ratio = Math.min(
    window.devicePixelRatio,
    performanceMode ? 1 : 1.65,
    2050 / innerWidth,
    Math.sqrt(pixels / (innerWidth * innerHeight)),
  )
  renderer.setDrawingBufferSize(innerWidth, innerHeight, ratio * quality)
}
function resize() {
  distanceHeight = 0
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  resizeBuffer()
}
function applyPerformanceMode() {
  performanceButton.setAttribute('aria-pressed', String(performanceMode))
  performanceButton.textContent = 'Performance mode · ' + (performanceMode ? 'On' : 'Off')
  world.setPerformanceMode(performanceMode)
}
performanceButton.onclick = () => {
  performanceMode = !performanceMode
  try {
    localStorage.setItem('karate-slop-performance', performanceMode ? 'on' : 'off')
  } catch {}
  applyPerformanceMode()
  resizeBuffer()
  renderer.render(scene, camera)
}
applyPerformanceMode()
resize()
window.addEventListener('resize', resize)
const menu = $('#menu'),
  held = new Set()
const hud = ['#you', '#cpu'].map((id) => ({
  bar: $(id + ' .health strong'),
  lag: $(id + ' .health i'),
  ki: [...document.querySelectorAll(id + ' .energy i')],
  wins: [...document.querySelectorAll(id + ' .wins i')],
}))
let enabled = true,
  t = 0,
  last = 0,
  zoom = 1,
  pan = 0,
  angle = 0,
  shake = 0,
  mode = '',
  highlight = 0
function show(selector, text) {
  const n = $(selector)
  n.classList.remove('pop')
  n.innerHTML = text
  void n.offsetWidth
  n.classList.add('pop')
}
function onEvent(type, f, data) {
  sound(type, data)
  if (type === 'hit') {
    fx.burst(f, data)
    shake = data.guard ? 0.017 : data.finisher ? 0.113 : 0.05
    if (!data.guard && f.hits >= 2) {
      $('#hits').classList.toggle('cpu', f.cpu)
      show('#hits', '<b>' + f.hits + '</b> Hits')
    }
    if (data.finisher) highlight = 0.36
  }
  if (type === 'move') {
    const title = moves[data].label ?? (game.practice && moves[data].technique)
    if (title) show('#call', title)
  }
  if (type === 'empty') show('#call', 'Need 1 Ki')
  if (type === 'round') show('#announce', 'Round ' + game.round)
  if (type === 'ko') show('#announce', !f ? 'Draw' : game.time <= 0 ? 'Time up' : 'K.O.')
  if (type === 'done') {
    if (game.versus) versus.done()
    else if (game.stage) {
      enterLadder()
      tournament.result(!f.cpu)
      if (!f.cpu) sound(game.stage.level === fightCount ? 'champion' : 'advance')
    } else openMenu('done')
  }
  if (type === 'ready') {
    for (const n of document.querySelectorAll('.pop')) n.classList.remove('pop')
    fx.reset()
    highlight = 0
    shake = 0
  }
}
let game = new Match(onEvent, false, initialPair),
  match = null
function updateHud() {
  $('#start-music').hidden = !enabled || game.state !== 'ready' || !audioPending()
  $('#counter-cue').hidden = !(game.stage && game.state === 'fight' && game.f[1].counter)
  const timer = game.practice ? '∞' : String(Math.ceil(game.time)).padStart(2, '0')
  const label = game.practice
    ? 'Practice'
    : game.stage
      ? 'Fight ' + game.stage.level + '/' + fightCount
      : 'Round ' + game.round
  if ($('#clock strong').textContent !== timer) $('#clock strong').textContent = timer
  if ($('#clock span').textContent !== label) $('#clock span').textContent = label
  for (let i = 0; i < 2; i++) {
    const f = game.f[i],
      h = hud[i]
    h.bar.style.transform = 'scaleX(' + f.hp / 100 + ')'
    h.lag.style.transform = 'scaleX(' + f.lag / 100 + ')'
    h.ki.forEach((v, j) => v.style.setProperty('--fill', clamp(f.ki - j)))
    h.wins.forEach((v, j) => v.classList.toggle('won', f.wins > j))
  }
}
function release(key) {
  if (duel) duel.controls[duel.side].set(key, false)
  held.delete(key)
  $('[data-key="' + key + '"]')?.classList.remove('pressed')
}
function clearKeys() {
  for (const key of held) release(key)
  duel?.controls.forEach((pad) => pad.clear())
}
const picker = $('#picker')
const picks = Array.from(document.querySelectorAll('.pick'))
let draft, returnMenu
function readSelection(key) {
  // Keep selections saved before the game was renamed.
  return localStorage.getItem('karate-slop-' + key) ?? localStorage.getItem('thunder-fist-' + key)
}
function readPair() {
  try {
    const saved = JSON.parse(readSelection('pair'))
    if (Array.isArray(saved) && saved.length === 2 && saved[0] !== saved[1]) {
      const pair = saved.map((name) => roster.find((c) => c.name === name))
      if (pair.every(Boolean)) return pair
    }
  } catch {
    /* Play normally if storage is unavailable. */
  }
  return defaultPair
}
function showPair(pair) {
  for (const rig of fighters) rig.root.visible = false
  pair.forEach((character, i) => {
    if (!models.has(character)) models.set(character, fighter(scene, character))
    const rig = models.get(character)
    fighters[i] = rig
    rig.root.visible = true
    rig.root.scale.x = i ? -1 : 1
    const side = $(i ? '#cpu' : '#you')
    side.querySelector('.name span').textContent = character.name
    side.style.setProperty('--tone', '#' + character.fx.toString(16).padStart(6, '0'))
  })
  $('#arena').ariaLabel = '3D karate match between ' + pair[0].name + ' and ' + pair[1].name
}
function guideRows() {
  const { name, special, kicks } = game.pair[0]
  const row = (keys, key) =>
    '<div class="row"><strong>' +
    (moves[key].technique ?? moves[key].label) +
    '</strong><span>' +
    (key === special ? '1 Ki ' : '') +
    Array.from(keys, (c) => '<kbd>' + c + '</kbd>').join('') +
    '</span></div>'
  $('#move-list').innerHTML =
    '<div class="signature">' +
    name +
    '’s techniques</div>' +
    '<div class="techniques">' +
    row('K', kicks[0]) +
    row('KK', kicks[1]) +
    row('L', special) +
    '</div>' +
    '<div class="signature">Combo finishers</div><div class="finishers">' +
    Object.entries(combos)
      .map(([k, v]) => row(k, v))
      .join('') +
    '</div>'
}
function preview() {
  showPair(draft)
  draft.forEach((c, i) => {
    const pick = picks[i]
    pick.style.setProperty('--tone', '#' + c.fx.toString(16).padStart(6, '0'))
    pick.querySelector('strong').textContent = c.name
    pick.querySelector('em').textContent = c.style
    pick.querySelector('small').textContent = moves[c.special].label
    pick.querySelector('b').textContent = (i ? 'CPU' : 'P1') + '  /  0' + (roster.indexOf(c) + 1)
  })
  drawPicker(0)
}
function drawPicker(dt) {
  t += dt
  const d = Math.max(4.2, 5.56 / camera.aspect) / Math.tan((camera.fov * Math.PI) / 360) / 2
  camera.position.set(0, 1.58, d)
  camera.lookAt(0, 1.035, 0)
  world.draw(t, innerWidth, innerHeight, 0, 1)
  fighters.forEach((rig, i) => {
    rig.root.position.x = (i ? 1 : -1) * Math.min(1.86, Math.max(1.37, camera.aspect * 1.07))
    rig.pose(motion({ character: draft[i], cpu: i === 1, step: 0, walk: 0 }, t), t)
  })
  renderer.render(scene, camera)
}
function cycle(i, direction) {
  const next = roster[(roster.indexOf(draft[i]) + direction + roster.length) % roster.length]
  if (next === draft[1 - i]) draft[1 - i] = draft[i]
  draft[i] = next
  preview()
  sound('select')
}
picks.forEach((pick, i) => {
  const arrow = (direction) =>
    '<button aria-label="' +
    direction +
    ' ' +
    (i ? 'opponent' : 'fighter') +
    '"><svg viewBox="0 0 24 24"><path d="M16 3 7 12l9 9"/></svg></button>'
  pick.innerHTML =
    arrow('Previous') +
    '<div aria-live="polite"><b></b><strong></strong><em></em><small></small></div>' +
    arrow('Next')
  pick.firstElementChild.onclick = () => cycle(i, -1)
  pick.lastElementChild.onclick = () => cycle(i, 1)
})
function pickFighters() {
  clearKeys()
  returnMenu = mode
  menu.close()
  mode = 'pick'
  draft = [...game.pair]
  $('main').hidden = true
  fx.visible(false)
  $('#confirm').textContent = game.practice
    ? 'Practice'
    : game.state === 'fight' || game.state === 'over'
      ? 'New match'
      : 'Fight'
  picker.showModal()
  $('#confirm').focus()
  preview()
}
function closePicker(confirm) {
  picker.close()
  $('main').hidden = false
  fx.visible(true)
  mode = ''
  if (confirm) {
    game = new Match(onEvent, game.practice, draft)
    if (!game.practice) {
      try {
        localStorage.setItem('karate-slop-pair', JSON.stringify(draft.map((c) => c.name)))
      } catch {}
    }
    pan = angle = distanceHeight = 0
    zoom = 1
  }
  showPair(game.pair)
  draw(0)
  last = performance.now()
  if (!confirm && returnMenu) openMenu(returnMenu)
  else document.activeElement?.blur()
}
$('#select').onclick = $('#change').onclick = pickFighters
$('#confirm').onclick = () => closePicker(true)
$('#cancel').onclick = () => closePicker(false)
picker.oncancel = (e) => {
  e.preventDefault()
  closePicker(false)
}

const stages = $('#stages')
let stageDraft, stageReturn
function readArena() {
  try {
    const id = readSelection('arena')
    return arenas.find((a) => a.id === id) ?? arenas[0]
  } catch {
    return arenas[0]
  }
}
function applyArena(stage) {
  world.select(stage)
  document.title = 'Karate Slop — ' + stage.name
  $('#arena').dataset.stage = stage.id
  $('#venues').title = 'Arenas (V) · ' + stage.name
}
function highlightArena(stage) {
  stageDraft = stage
  world.select(stage)
  $('#arena-name').textContent = stage.name
  for (const button of $('#gallery').children)
    button.setAttribute('aria-pressed', String(button.dataset.id === stage.id))
  drawPicker(0)
}
function shiftArena(step) {
  const n = arenas.length
  highlightArena(arenas[(arenas.indexOf(stageDraft) + step + n) % n])
  sound('select')
}
function pickArena() {
  clearKeys()
  stageReturn = mode
  if (mode === 'pick') picker.close()
  else draft = game.pair
  menu.close()
  mode = 'stage'
  $('main').hidden = true
  fx.visible(false)
  if (!$('#gallery').children.length) {
    for (const stage of arenas) {
      const button = document.createElement('button')
      button.dataset.id = stage.id
      button.title = stage.name
      button.setAttribute('aria-label', stage.name)
      button.style.backgroundImage = 'url(' + stage.sky + ')'
      button.onclick = () => {
        highlightArena(stage)
        sound('select')
      }
      $('#gallery').append(button)
    }
  }
  stages.showModal()
  $('#confirm-stage').focus()
  highlightArena(currentArena)
}
function closeStages(confirm) {
  stages.close()
  if (confirm) {
    currentArena = stageDraft
    if (!game.practice) {
      try {
        localStorage.setItem('karate-slop-arena', currentArena.id)
      } catch {}
    }
  }
  applyArena(currentArena)
  last = performance.now()
  if (stageReturn === 'pick') {
    mode = 'pick'
    picker.showModal()
    $('#confirm').focus()
    drawPicker(0)
  } else {
    mode = ''
    $('main').hidden = false
    fx.visible(true)
    draw(0)
    if (stageReturn) openMenu(stageReturn)
    else document.activeElement?.blur()
  }
}
$('#venues').onclick = $('#change-arena').onclick = $('#pick-arena').onclick = pickArena
$('#prev-stage').onclick = () => shiftArena(-1)
$('#next-stage').onclick = () => shiftArena(1)
$('#random-stage').onclick = () => shiftArena(1 + Math.floor(Math.random() * (arenas.length - 1)))
$('#confirm-stage').onclick = () => closeStages(true)
$('#cancel-stage').onclick = () => closeStages(false)
stages.oncancel = (e) => {
  e.preventDefault()
  closeStages(false)
}

// The tournament owns its arena and opponents. Keep the quick match suspended
// until the player leaves the ladder, including when a run is resumed after reload.
let quickMatch, featured, celebrating
const showcase = new T.PerspectiveCamera(32, 1, 0.1, 65)
const tournament = createLadder({
  arenas,
  selectSound: () => sound('select'),
  preview(hero, stage, champion) {
    celebrating = champion
    featured = hero
    showPair([hero, stage.opponent])
    fighters[1].root.visible = false
    world.select(arenas.find((a) => a.id === stage.arena))
    drawLadder(0)
  },
  fight(hero, stage) {
    currentArena = arenas.find((a) => a.id === stage.arena)
    game = new Match(onEvent, false, [hero, stage.opponent], stage)
    pan = angle = distanceHeight = 0
    zoom = 1
    restoreScene()
    sound('round')
  },
  resume: restoreScene,
  exit() {
    const suspended = quickMatch
    quickMatch = null
    game = suspended.game
    currentArena = suspended.arena
    onEvent('ready')
    pan = angle = distanceHeight = 0
    zoom = 1
    restoreScene()
    if (suspended.menu) openMenu(suspended.menu)
  },
})
function restoreScene() {
  applyArena(currentArena)
  showPair(game.pair)
  $('main').hidden = false
  fx.visible(true)
  $('#select').hidden = $('#venues').hidden = !!game.stage
  $('#versus').hidden = !!game.stage
  $('#tournament span').textContent = game.stage ? 'Ladder' : 'Tournament'
  $('#tournament').ariaLabel = game.stage ? 'Tournament ladder' : 'Tournament'
  $('#tournament').title = game.stage ? 'Tournament ladder (T)' : 'Tournament (T)'
  $('header').classList.toggle('ranked', !!game.stage)
  resume()
  draw(0)
}
function drawLadder(dt) {
  t += dt
  const portrait = innerWidth < innerHeight * 1.03
  const centerX = portrait ? 0.5 : 0.266
  const centerY = portrait ? 0.254 : 0.468
  const h = (portrait ? 8.77 : 4.4) * Math.max(1, featured.height) * (celebrating ? 1.12 : 1)
  const distance = h / 2 / Math.tan((showcase.fov * Math.PI) / 360)
  showcase.setViewOffset(
    innerWidth,
    innerHeight,
    (0.5 - centerX) * innerWidth,
    (0.5 - centerY) * innerHeight,
    innerWidth,
    innerHeight,
  )
  showcase.position.set(distance * 0.538, 1.31, distance * 0.843)
  showcase.lookAt(0, 1.05, 0)
  world.draw(t, innerWidth, innerHeight, 0, 1)
  const rig = fighters[0]
  rig.root.position.x = 0
  const pose = motion({ character: featured, step: 0, walk: 0 }, t)
  if (celebrating) {
    pose.h = 0.954
    pose.lean = 0.09
    pose.twist = -0.52
    pose.hands[0].set(0.48, 1.12 + 0.043 * Math.sin(t * 5), -0.24)
    pose.hands[1].set(0.18, 0.064, 0.38)
    pose.feet[0].set(0.44, 0.114, -0.207)
    pose.pitch[0] = 0
    pose.palm[0] = 1.36
  }
  rig.pose(pose, t)
  renderer.render(scene, showcase)
}
function enterLadder() {
  clearKeys()
  menu.close()
  $('main').hidden = true
  fx.visible(false)
  mode = 'ladder'
}
function openTournament() {
  if (game.practice) return
  sound('select')
  if (!quickMatch) quickMatch = { game, arena: currentArena, menu: mode }
  enterLadder()
  tournament.open(game.pair[0], !!game.stage)
}
$('#tournament').onclick = $('#tour-menu').onclick = openTournament

let duel, suspendedMatch
function freezeVersus() {
  clearKeys()
  mode = 'versus'
}
const versus = createVersus({
  arenas,
  freeze: freezeVersus,
  resume,
  selectSound: () => sound('select'),
  begin(pair, stage, side, send) {
    clearKeys()
    duel = new Duel(pair, onEvent, side, send)
    game = duel.game
    currentArena = stage
    applyArena(stage)
    showPair(pair)
    $('#you .name b').textContent = send && !side ? 'You' : 'P1'
    $('#cpu .name b').textContent = send && side ? 'You' : 'P2'
    $('.library').hidden = true
    $('#duel-status').hidden = false
    $('#local-keys').hidden = !!send
    $('#controls').hidden = !send
    pan = angle = distanceHeight = 0
    zoom = 1
    resume()
    draw(0)
    show('#announce', 'Fight!')
    sound('round')
    return duel
  },
  exit() {
    clearKeys()
    duel = null
    game = suspendedMatch.game
    currentArena = suspendedMatch.arena
    suspendedMatch = null
    $('#you .name b').textContent = 'P1'
    $('#cpu .name b').textContent = 'CPU'
    $('.library').hidden = $('#controls').hidden = false
    $('#duel-status').hidden = $('#local-keys').hidden = true
    pan = angle = distanceHeight = 0
    zoom = 1
    onEvent('ready')
    restoreScene()
  },
})
$('#versus').onclick = () => {
  if (mode || game.stage || game.practice || duel) return
  sound('select')
  suspendedMatch = { game, arena: currentArena }
  freezeVersus()
  versus.open(game.pair, currentArena)
}

function openMenu(next) {
  clearKeys()
  mode = next
  const done = mode === 'done',
    guide = mode === 'guide'
  $('h1').textContent = done ? (game.winner.cpu ? 'Defeat' : 'Victory') : guide ? 'Combos' : 'Paused'
  $('#score').textContent = game.scores.join('  –  ')
  $('#score').hidden = !done
  if (guide) guideRows()
  $('#change').hidden = $('#change-arena').hidden = guide || !!game.stage
  $('#tour-menu').hidden = guide || game.practice
  $('#tour-menu').textContent = game.stage ? 'View ladder' : 'Tournament'
  $('#guide').hidden = !guide
  $('#learn').hidden = guide || done
  performanceButton.hidden = guide || done
  $('#restart').hidden = guide || done || game.practice
  $('#practice').hidden = done || !!game.stage
  $('#restart').textContent = game.stage ? 'Retry fight' : 'Restart match'
  $('#practice').textContent = game.practice ? 'Back to match' : 'Free practice'
  $('#continue').textContent = done
    ? 'Rematch'
    : game.state === 'ready' && !game.practice
      ? 'Fight'
      : 'Resume'
  if (!menu.open) menu.showModal()
  $('#continue').focus()
}
function resume() {
  if (mode === 'done') game = new Match(onEvent, false, game.pair)
  menu.close()
  mode = ''
  last = performance.now()
  document.activeElement?.blur()
}
function toggleMenu(name) {
  if (mode === 'done') return
  if (menu.open) resume()
  else openMenu(name)
}
function mute() {
  enabled = !enabled
  audio(enabled)
  $('#mute').classList.toggle('muted', !enabled)
  $('#mute').ariaLabel = enabled ? 'Mute' : 'Unmute'
}
$('#mute').onclick = mute
// Mouse, keyboard and touch can unlock Web Audio at different points in a gesture.
function unlockAudio() {
  if (enabled && audioPending()) audio(true)
}
window.addEventListener('keydown', unlockAudio, true)
window.addEventListener('pointerdown', unlockAudio, true)
window.addEventListener('pointerup', unlockAudio, true)
$('#start-music').onclick = unlockAudio
$('#list').onclick = $('#learn').onclick = () => openMenu('guide')
$('#pause').onclick = () => (duel ? versus.pause() : openMenu('pause'))
$('#restart').onclick = () => {
  game = new Match(onEvent, false, game.pair, game.stage)
  resume()
}
$('#practice').onclick = () => {
  if (game.practice) {
    currentArena = matchArena
    applyArena(currentArena)
    game = match
    showPair(game.pair)
    match = null
    onEvent('ready')
  } else {
    matchArena = currentArena
    match = game
    game = new Match(onEvent, true, game.pair)
    show('#call', 'Unlimited Ki')
  }
  $('#versus').hidden = $('#tournament').hidden = game.practice
  resume()
}
$('#continue').onclick = resume
menu.oncancel = (e) => {
  e.preventDefault()
  resume()
}
function press(key) {
  if (held.has(key) || mode) return
  held.add(key)
  $('[data-key="' + key + '"]').classList.add('pressed')
  if (duel) duel.controls[duel.side].set(key, true)
  else game.press(key)
}
const keys = {
  ArrowLeft: 'A',
  ArrowRight: 'D',
  KeyA: 'A',
  KeyD: 'D',
  KeyJ: 'J',
  KeyK: 'K',
  KeyL: 'L',
  Space: 'Space',
}
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return
  if (mode === 'ladder' || mode === 'versus') return
  if (duel) {
    const binding = duel.send ? null : versus.binding(e.code)
    if (e.code === 'Escape') versus.pause()
    else if (e.code === 'KeyM') mute()
    else if (binding) duel.controls[binding[0]].set(binding[1], true)
    else if (duel.send && keys[e.code]) press(keys[e.code])
    else return
    e.preventDefault()
    return
  }
  if (e.code === 'KeyP' && !mode && !game.stage && !game.practice) {
    e.preventDefault()
    $('#versus').click()
    return
  }
  if (e.code === 'KeyT' && mode !== 'pick' && mode !== 'stage' && !game.practice) {
    e.preventDefault()
    openTournament()
    return
  }
  if (game.stage && (e.code === 'KeyF' || e.code === 'KeyV')) return
  if (mode === 'stage') {
    if (['ArrowLeft', 'KeyA', 'ArrowRight', 'KeyD'].includes(e.code)) {
      e.preventDefault()
      shiftArena(['ArrowLeft', 'KeyA'].includes(e.code) ? -1 : 1)
      $('#confirm-stage').focus()
    } else if (e.code === 'KeyR') {
      $('#random-stage').click()
      $('#confirm-stage').focus()
    } else if (e.code === 'KeyV') closeStages(false)
    return
  }
  if (e.code === 'KeyV') {
    e.preventDefault()
    pickArena()
    return
  }
  if (mode === 'pick') {
    const shortcuts = { KeyA: [0, -1], KeyD: [0, 1], ArrowLeft: [1, -1], ArrowRight: [1, 1] }
    if (shortcuts[e.code]) {
      e.preventDefault()
      cycle(...shortcuts[e.code])
    }
    if (e.code === 'KeyF') {
      e.preventDefault()
      closePicker(false)
    }
    return
  }
  if (e.code === 'KeyF') {
    e.preventDefault()
    pickFighters()
    return
  }
  if (e.code === 'Escape') {
    if (!menu.open) {
      e.preventDefault()
      openMenu('pause')
    }
  } else if (e.code === 'KeyC') toggleMenu('guide')
  else if (e.code === 'KeyM') mute()
  else if (!mode && keys[e.code]) {
    e.preventDefault()
    press(keys[e.code])
  }
})
window.addEventListener('keyup', (e) => {
  const binding = versus.binding(e.code)
  if (duel && !duel.send && binding) duel.controls[binding[0]].set(binding[1], false)
  else if (keys[e.code]) release(keys[e.code])
})
window.addEventListener('blur', () => {
  clearKeys()
  if (duel) {
    if (!duel.send && !mode) versus.pause()
    return
  }
  if (game.state === 'fight' && !mode) openMenu('pause')
})
for (const el of document.querySelectorAll('[data-key]')) {
  el.onpointerdown = (e) => {
    e.preventDefault()
    el.setPointerCapture(e.pointerId)
    press(el.dataset.key)
  }
  el.onlostpointercapture = el.onpointercancel = el.onpointerup = () => release(el.dataset.key)
  el.oncontextmenu = (e) => e.preventDefault()
  el.onclick = (e) => {
    if (e.detail === 0) {
      press(el.dataset.key)
      release(el.dataset.key)
    }
  }
}
function draw(dt) {
  t += dt
  const [a, b] = game.f
  const gap = b.x - a.x,
    mid = (b.x + a.x) / 2
  const finisher = game.f.find((f) => f.action && moves[f.action.key].label)
  const power = finisher ? Math.sin(finisher.action.u * Math.PI) : 0
  highlight = Math.max(0, highlight - dt)
  const dramatic = Math.max(highlight * 2, power)
  const width = Math.min(1, camera.aspect / 1.49)
  const view = Math.max(4.13, (gap + 2.6) / camera.aspect)
  distanceHeight = distanceHeight ? mix(distanceHeight, view, 1 - Math.exp(-dt * 9)) : view
  const height = distanceHeight
  const focus = 1 + (clamp((3 - gap) * 0.047, 0, 0.09) + dramatic * 0.115) * width
  const move = 1 - Math.exp(-dt * 8.6)
  zoom = mix(zoom, focus, move)
  pan = mix(pan, mid, move)
  angle = mix(angle, (finisher?.dir ?? 1) * dramatic * 0.37, move)
  const d = height / zoom / Math.tan((camera.fov * Math.PI) / 360) / 2
  const jitter = () => shake * (Math.random() - 0.5)
  const target =
    1.14 +
    (['storm', 'moon'].includes(finisher?.action.key) ? power * 0.176 : 0) +
    Math.max(0, height - 4.13) * 0.045 +
    power * 0.132
  camera.position.set(
    pan + Math.sin(angle) * d + jitter(),
    target + 0.516 + Math.max(0, height - 4.13) * 0.125 - power * 0.72 + jitter(),
    d * Math.cos(angle),
  )
  camera.lookAt(pan + jitter(), target + jitter(), 0)
  shake *= Math.exp(-dt * 18)
  world.draw(t, innerWidth, innerHeight, pan / 5 + angle, 1 + (zoom - 1) * 0.52)
  fighters.forEach((f, i) => {
    const state = game.f[i]
    f.root.position.x = state.x
    f.pose(motion(state, t), t)
  })
  fx.update(dt, game)
  renderer.render(scene, camera)
  updateHud()
}
function frame(now) {
  const delta = last ? clamp((now - last) / 1000, 0, 0.072) : 0.016
  last = now
  // Back off fill rate if the device struggles to sustain animation.
  if (!mode && document.visibilityState === 'visible') {
    const scale = sampleFrame(delta)
    if (scale !== quality) {
      quality = scale
      resizeBuffer()
    }
  }
  rhythm(!mode && (game.state === 'ready' || game.state === 'fight'))
  if (mode === 'ladder') drawLadder(delta)
  if (mode === 'pick' || mode === 'stage') drawPicker(delta)
  if (!mode && duel) {
    const elapsed = duel.advance(delta)
    if (!mode) draw(elapsed)
  } else if (!mode) {
    let elapsed = 0,
      remain = delta
    const direction = Number(held.has('D')) - Number(held.has('A'))
    // A knockout can open the ladder during a tick. Stop advancing the old
    // match, but keep scheduling frames for the ladder and the next fight.
    while (remain > 0 && !mode) {
      const step = Math.min(remain, 1 / 120)
      elapsed += game.tick(step, direction, held.has('Space'))
      remain -= step
    }
    if (!mode) draw(elapsed)
  }
  requestAnimationFrame(frame)
}
// Render once during module startup so the loader catches first-frame failures too.
audio(enabled)
frame(performance.now())
$('#boot').remove()
