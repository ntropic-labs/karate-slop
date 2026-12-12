import { roster } from './roster.js'
import { fightCount, ladder, newRun, restoreRun } from './tournament.js'
import './ladder.css'

const portraits = import.meta.glob('./portraits/*.webp', { eager: true, import: 'default' })
const storageKey = 'karate-slop-tournament'
const $ = (selector) => document.querySelector(selector)

export function createLadder({ arenas, preview, fight, exit, resume, selectSound }) {
  const panel = $('#ladder')
  let saved = null,
    run,
    phase,
    hero,
    stages
  try {
    saved = restoreRun(JSON.parse(localStorage.getItem(storageKey)))
  } catch {
    /* The run can continue in memory when storage is disabled. */
  }

  function save() {
    saved = run
    try {
      localStorage.setItem(storageKey, JSON.stringify(saved))
    } catch {}
  }

  function render() {
    hero = roster.find((c) => c.name === run.hero)
    stages = ladder(hero)
    const champion = run.wins === fightCount
    const choosing = phase === 'choose'
    const next = stages[Math.min(run.wins, fightCount - 1)]
    const title = champion
      ? 'Champion'
      : ({ win: 'Victory', loss: 'Defeat', pause: 'Paused' }[phase] ?? 'Tournament')
    const action = champion
      ? 'New tournament'
      : ({ win: 'Next fight', loss: 'Retry fight', pause: 'Resume', choose: 'Start tournament' }[phase] ??
        'Continue')
    const record = run.wins + ' wins  /  ' + run.losses + (run.losses === 1 ? ' loss' : ' losses')
    $('#tour-tag').textContent = champion
      ? 'Karate Slop  /  Tournament'
      : choosing
        ? 'Karate Slop  /  Arcade'
        : 'Tournament  /  Fight ' + (phase === 'win' ? run.wins : next.level) + ' of ' + fightCount
    $('#tour-title').textContent = title
    $('#tour-detail').textContent = champion
      ? record
      : choosing
        ? 'Choose your fighter  ·  ' + fightCount + ' fights to the title'
        : phase === 'win'
          ? stages[run.wins - 1].opponent.name + ' defeated  ·  Up next  /  ' + next.opponent.name
          : phase === 'loss'
            ? 'Lost to ' + next.opponent.name + '  ·  Retry this fight'
            : next.opponent.name + '  ·  ' + arenas.find((a) => a.id === next.arena).name
    $('#tour-go').textContent = action
    $('#tour-name').textContent = hero.name
    $('#hero-prev').hidden = $('#hero-next').hidden = !choosing
    $('#tour-new').hidden = choosing || champion || phase === 'pause'
    $('#tour-exit').textContent = choosing && saved ? 'Back' : 'Quick match'
    panel.classList.toggle('champion', champion)
    panel.querySelector('.confetti')?.remove()
    if (champion) {
      const shower = document.createElement('div')
      shower.className = 'confetti'
      for (let i = 0; i < 55; i++) {
        const piece = document.createElement('i')
        piece.style.left = Math.random() * 100 + '%'
        piece.style.animationDelay = -Math.random() * 5 + 's'
        piece.style.animationDuration = 3 + Math.random() * 3 + 's'
        shower.append(piece)
      }
      panel.prepend(shower)
    }
    const list = $('#rungs')
    list.replaceChildren()
    for (const stage of stages.slice().reverse()) {
      const { level, opponent } = stage
      const arena = arenas.find((a) => a.id === stage.arena)
      const row = document.createElement('li')
      const cleared = level <= run.wins,
        current = level === run.wins + 1
      if (current) row.setAttribute('aria-current', 'step')
      if (cleared) row.classList.add('cleared')
      row.style.setProperty('--tone', '#' + opponent.fx.toString(16).padStart(6, '0'))
      const backdrop = document.createElement('div')
      backdrop.className = 'rung-bg'
      backdrop.style.backgroundImage = 'url("' + arena.sky + '")'
      const portrait = new Image()
      portrait.alt = ''
      portrait.src = portraits['./portraits/' + opponent.name + '.webp']
      const status = cleared ? 'Won' : level === fightCount ? 'Boss' : current ? 'Next' : ''
      row.innerHTML =
        '<b>0' +
        level +
        '</b><div class="rung-label"><strong>' +
        opponent.name +
        '</strong><span>' +
        arena.name +
        '</span></div><em>' +
        status +
        '</em>'
      row.prepend(backdrop)
      row.querySelector('b').after(portrait)
      list.append(row)
    }
    preview(hero, next, champion)
  }
  function show(state) {
    phase = state
    render()
    if (!panel.open) panel.showModal()
    $('#tour-go').focus()
  }
  function open(player, paused) {
    run = saved ?? newRun(player)
    show(paused ? 'pause' : saved ? 'continue' : 'choose')
  }
  function result(won) {
    run = { ...run, wins: run.wins + Number(won), losses: run.losses + Number(!won) }
    save()
    show(won ? 'win' : 'loss')
  }
  function cycle(step) {
    if (phase !== 'choose') return
    run = newRun(roster[(roster.indexOf(hero) + step + roster.length) % roster.length])
    render()
    selectSound()
  }
  function reset() {
    run = newRun(hero)
    show('choose')
  }
  function leave() {
    if (phase === 'choose' && saved) {
      run = saved
      show('continue')
    } else {
      panel.close()
      exit()
    }
  }
  function proceed() {
    if (run.wins === fightCount) return reset()
    panel.close()
    if (phase === 'pause') return resume()
    save()
    fight(hero, stages[run.wins])
  }
  $('#hero-prev').onclick = () => cycle(-1)
  $('#hero-next').onclick = () => cycle(1)
  $('#tour-go').onclick = proceed
  $('#tour-new').onclick = reset
  $('#tour-exit').onclick = leave
  panel.oncancel = (e) => {
    e.preventDefault()
    if (phase === 'pause') proceed()
    else leave()
  }
  panel.onkeydown = (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'ArrowRight' || e.code === 'KeyD') {
      e.preventDefault()
      cycle(e.code === 'ArrowLeft' || e.code === 'KeyA' ? -1 : 1)
      $('#tour-go').focus()
    }
  }
  return { open, result }
}
