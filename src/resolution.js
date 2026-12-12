// Sample wall time, independent of hit pauses and slow-motion finishers.
export function adaptiveScale() {
  const scales = [1, 0.84, 0.7, 0.56]
  let level = 0,
    elapsed = 0,
    frames = 0,
    slow = 0,
    stable = 0
  return (dt) => {
    elapsed += dt
    frames++
    if (dt > 0.02) slow++
    if (elapsed >= 0.65) {
      const fps = frames / elapsed
      // Ignore isolated stalls. Require a longer recovery to avoid cycling resolutions.
      if (fps < 45 && slow >= 5) level = Math.min(level + 1, scales.length - 1)
      stable = level && fps >= 55 ? stable + elapsed : 0
      if (stable >= 8) {
        level--
        stable = 0
      }
      elapsed = frames = slow = 0
    }
    return scales[level]
  }
}
