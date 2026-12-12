import { roster, boss } from './roster.js'

const order = ['Hayate', 'Ren', 'Sora', 'Daigo', 'Akari', 'Yuna', 'Kage']
const locations = ['dojo', 'grove', 'sakura', 'sand', 'ice', 'cyber', 'volcano']
export const fightCount = locations.length

// Each rung shortens the warning and recovery windows. Everyone keeps 100 HP.
function opponentSkill(index) {
  const skill = index / (fightCount - 1)
  return {
    opening: 1.8 - 1.21 * skill,
    warning: 0.65 - 0.41 * skill,
    recovery: 1.22 - 0.85 * skill,
    combo: 0.15 + 0.74 * skill,
    followUp: 0.215 - 0.2 * skill,
    guard: 0.35 + 3.85 * skill,
    parry: 0.58 * skill ** 2,
    counter: 0.08 + 0.92 * skill,
    special: 0.04 + 0.49 * skill,
    approach: 0.77 + 0.55 * skill,
  }
}

export function ladder(hero) {
  const opponents = order
    .filter((name) => name !== hero.name)
    .map((name) => roster.find((c) => c.name === name))
  return [...opponents, boss].map((opponent, index) => ({
    level: index + 1,
    opponent,
    arena: locations[index],
    ai: opponentSkill(index),
  }))
}

export function newRun(hero) {
  return { hero: hero.name, wins: 0, losses: 0 }
}

export function restoreRun(value) {
  if (
    !roster.some((c) => c.name === value?.hero) ||
    !Number.isInteger(value.wins) ||
    value.wins < 0 ||
    value.wins > fightCount ||
    !Number.isSafeInteger(value.losses) ||
    value.losses < 0
  )
    return null
  return value
}
