const defaults = ['KeyX', 'KeyC', 'KeyV', 'ShiftLeft', 'KeyI', 'KeyO', 'KeyP', 'ShiftRight']
// Previous versions saved the entire layout on Reset.
const previousDefaults = ['KeyR', 'KeyT', 'KeyF', 'ShiftLeft', 'KeyO', 'KeyP', 'KeyL', 'ShiftRight']
const actions = ['Punch', 'Kick', 'Special', 'Block']
const inputs = ['J', 'K', 'L', 'Space']
const movement = { KeyA: [0, 'A'], KeyD: [0, 'D'], ArrowLeft: [1, 'A'], ArrowRight: [1, 'D'] }
const storageKey = 'karate-slop-local-keys'
const symbols = {
  ShiftLeft: 'L Shift',
  ShiftRight: 'R Shift',
  ArrowUp: '↑',
  ArrowDown: '↓',
  Space: 'Space',
  Enter: 'Enter',
  Semicolon: ';',
  Comma: ',',
  Period: '.',
  Slash: '/',
  BracketLeft: '[',
  BracketRight: ']',
  Minus: '-',
  Equal: '=',
  Quote: "'",
}
function allowed(code) {
  return (
    typeof code === 'string' &&
    !movement[code] &&
    code !== 'KeyM' &&
    (Object.hasOwn(symbols, code) || /^(Key[A-Z]|Digit[0-9]|Numpad[0-9])$/.test(code))
  )
}
function label(code) {
  return symbols[code] ?? code.replace(/^(Key|Digit)/, '').replace('Numpad', 'Num ')
}
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (Array.isArray(saved) && saved.length === 8 && saved.every(allowed) && new Set(saved).size === 8)
      return saved.every((key, i) => key === previousDefaults[i]) ? [...defaults] : saved
  } catch {}
  return [...defaults]
}

export function createLocalKeys() {
  const keys = load()
  const editor = document.querySelector('#key-editor')
  const grid = document.querySelector('#key-grid')
  const hint = document.querySelector('#key-hint')
  const buttons = []
  let pending = -1

  function binding(code) {
    const index = keys.indexOf(code)
    return index < 0 ? movement[code] : [Number(index >= 4), inputs[index % 4]]
  }
  function summary(side) {
    const [punch, kick, special, block] = keys.slice(side * 4, side * 4 + 4).map(label)
    return [side ? '← →' : 'A D', [punch, kick, special].join(' '), block].join(' · ')
  }
  function select(index = -1) {
    pending = index
    buttons.forEach((button, i) => {
      button.textContent = i === index ? 'Press key' : label(keys[i])
      button.setAttribute('aria-pressed', String(i === index))
    })
    hint.textContent = index < 0 ? 'Select an action, then press a key.' : 'Press a new key or Esc to cancel.'
  }
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(keys))
    } catch {}
    select()
  }
  actions.forEach((action, i) => {
    const name = document.createElement('span')
    name.textContent = action
    for (const side of [0, 1]) {
      const index = side * 4 + i
      const button = document.createElement('button')
      button.ariaLabel = 'P' + (side + 1) + ' ' + action
      button.onclick = () => select(index)
      if (side) grid.append(name)
      grid.append(button)
      buttons[index] = button
    }
  })
  editor.onkeydown = (event) => {
    if (pending < 0) return
    const code = event.code
    if (code === 'Tab') return select()
    event.preventDefault()
    if (event.repeat) return
    if (code === 'Escape') return select()
    if (!allowed(code) || event.altKey || event.ctrlKey || event.metaKey) {
      hint.textContent = 'Choose a free key. Movement, M and Esc are reserved.'
      return
    }
    const other = keys.indexOf(code)
    if (other !== -1 && other !== pending) {
      hint.textContent = label(code) + ' is already used for ' + buttons[other].ariaLabel + '.'
      return
    }
    keys[pending] = code
    save()
  }
  document.querySelector('#key-reset').onclick = () => {
    keys.splice(0, keys.length, ...defaults)
    try {
      localStorage.removeItem(storageKey)
    } catch {}
    select()
  }
  document.querySelector('#key-done').onclick = () => editor.close()
  function edit(onClose) {
    select()
    editor.onclose = onClose
    editor.showModal()
  }
  return { binding, summary, edit }
}
