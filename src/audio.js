let ctx, out, noise
export function audioPending() {
  return ctx?.state === 'suspended' || ctx?.state === 'interrupted'
}
export function audio(enabled) {
  if (!ctx) {
    // Audio may be unavailable even when the browser supports WebGL.
    try {
      ctx = new AudioContext()
    } catch {
      return
    }
    out = ctx.createGain()
    out.connect(ctx.destination)
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  out.gain.value = enabled ? 0.57 : 0
  // Autoplay can leave resume() pending until a user gesture. Never block startup.
  if (enabled && audioPending()) ctx.resume().catch(() => {})
}
function note(freq, end, len, gain, delay = 0, type = 'sine') {
  if (ctx?.state !== 'running' || !out.gain.value) return
  const t = ctx.currentTime + delay,
    vol = ctx.createGain()
  const n = type === 'noise'
  const voice = n ? ctx.createBufferSource() : ctx.createOscillator()
  let pitch
  if (n) {
    voice.buffer = noise
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.Q.value = 1.7
    voice.connect(filter)
    filter.connect(vol)
    pitch = filter.frequency
  } else {
    voice.type = type
    voice.connect(vol)
    pitch = voice.frequency
  }
  pitch.setValueAtTime(freq, t)
  pitch.exponentialRampToValueAtTime(end, t + len)
  vol.gain.setValueAtTime(0.0001, t)
  vol.gain.exponentialRampToValueAtTime(gain, t + 0.009)
  vol.gain.exponentialRampToValueAtTime(0.0001, t + len)
  vol.connect(out)
  voice.start(t)
  voice.stop(t + len)
}
export function sound(event, data) {
  if (event === 'select') note(436, 823, 0.14, 0.123, 0, 'triangle')
  if (event === 'champion' || event === 'advance') {
    const fanfare = event === 'champion' ? [294, 370, 440, 587, 740, 880, 1174] : [330, 440, 660]
    fanfare.forEach((hz, i) => note(hz, hz, 0.62, 0.186, i * 0.114, 'triangle'))
  }
  if (event === 'move') {
    if (data === 'eclipse') for (let j = 0; j < 3; j++) note(154, 39, 0.63, 0.59, 0.32 * j)
    if (data === 'moon') {
      for (const [i, hz] of [587, 880, 1175, 1760].entries())
        note(hz, hz * 1.012, 0.62, 0.143, i * 0.164, 'triangle')
    }
    if (data === 'quake') note(108, 43, 0.78, 0.62, 0.13)
    if (data === 'inferno') note(382, 2763, 0.65, 0.51, 0.09, 'noise')
    if (data === 'gale') note(6000, 312, 0.65, 0.3, 0.1, 'noise')
    if (data === 'bloom' || data === 'pulse') {
      for (let j = 0; j < 5; j++)
        note((data === 'bloom' ? 440 : 196) * 1.25 ** j, 386 * 1.25 ** j, 0.26, 0.159, 0.103 * j, 'triangle')
    }
    note(720, 4600, 0.227, 0.28, 0, 'noise')
    if (data === 'storm')
      for (let j = 0; j < 5; j++) note(245 + j * 80, 530 + j * 165, 0.37, 0.17, 0.086 * j, 'triangle')
  }
  if (event === 'hit') {
    note(186, 36, 0.36, 0.95)
    note(6610, 184, 0.29, 0.71, 0, 'noise')
    if (data.guard) note(1374, 794, 0.41, 0.19)
    if (data.finisher) {
      note(117, 31, 0.81, 0.9, 0.03)
      note(3210, 64, 0.78, 0.85, 0.047, 'noise')
      note(733, 181, 0.52, 0.33, 0.041, 'triangle')
    }
  }
  if (event === 'ko' || event === 'round') {
    for (let [hz, v] of [
      [212, 0.52],
      [316, 0.18],
      [473, 0.12],
      [614, 0.064],
      [930, 0.052],
    ])
      note(hz, hz * 0.97, 2.4, v)
  }
  if (event === 'empty') note(107, 73, 0.22, 0.21, 0, 'triangle')
}

// A sixteenth-note scheduler keeps the drums on time between animation frames.
let beat = 0,
  due = 0
export function rhythm(playing) {
  if (ctx?.state !== 'running' || !playing || !out.gain.value) {
    due = 0
    beat = 0
    return
  }
  if (due < ctx.currentTime) due = ctx.currentTime
  while (due < ctx.currentTime + 0.09) {
    const delay = due - ctx.currentTime,
      n = beat % 16,
      bar = Math.floor(beat / 16) % 8
    if ([0, 3, 6, 8, 11, 14].includes(n)) {
      const downbeat = n % 8 === 0
      note(downbeat ? 129 : 186, downbeat ? 46 : 78, 0.36, downbeat ? 0.33 : 0.158, delay)
      note(1200, 157, 0.18, 0.072, delay, 'noise')
    }
    if (n === 4 || n === 12 || (bar === 7 && n > 12)) {
      note(320, 121, 0.19, 0.133, delay)
      note(4300, 1150, 0.19, 0.101, delay, 'noise')
    }
    if (n % 2 === 0) note(7200, 5200, 0.072, 0.036, delay, 'noise')
    const root = [73.416, 73.416, 87.307, 65.406, 73.416, 73.416, 97.999, 65.406][bar]
    if (n === 0 || n === 6 || n === 10) {
      note(root, root, 0.72, 0.127, delay, 'triangle')
    }
    const pattern =
      bar % 2
        ? [0, 0, 0, 2, 0, 0, 1.5, 0, 1.334, 0, 1.5, 0, 0, 0, 1, 0]
        : [1, 0, 0, 0, 0, 1.122, 1.334, 0, 1.5, 0, 0, 0, 2, 0, 0, 0]
    const pitch = pattern[n] * 293.66
    if (pitch) {
      note(pitch * 1.013, pitch, 0.47, 0.061, delay, 'triangle')
      note(pitch * 2, pitch * 2, 0.23, 0.024, delay)
      note(pitch, pitch, 0.61, 0.018, delay + 0.235)
    }
    beat++
    due += 0.126
  }
}
