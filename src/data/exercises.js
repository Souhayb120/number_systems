import { fromDecimal } from '../lib/convert.js'

// Decimal value ranges for each difficulty. Answers are always computed, never typed by hand.
const RANGES = {
  easy: [3, 31],
  medium: [32, 255],
  hard: [256, 4095],
}
// Decimal → X: harder means a longer division table, but keep binary readable.
const RANGES_BIN_OUT = { easy: [3, 31], medium: [32, 255], hard: [256, 1023] }

export const TIERS = ['easy', 'easy', 'easy', 'medium', 'medium', 'medium', 'medium', 'hard', 'hard', 'hard']

const rand = ([lo, hi]) => lo + Math.floor(Math.random() * (hi - lo + 1))

/** 10 fresh exercises: 3 easy, 4 medium, 3 hard. No repeated numbers. */
export function makeExercises(lesson, random = rand) {
  const used = new Set()
  return TIERS.map((tier, i) => {
    const ranges = lesson.to === 2 || lesson.from === 2 ? RANGES_BIN_OUT : RANGES
    let n
    do n = random(ranges[tier])
    while (used.has(n))
    used.add(n)
    return {
      n: i + 1,
      tier,
      from: lesson.from,
      to: lesson.to,
      input: fromDecimal(n, lesson.from),
      answer: fromDecimal(n, lesson.to),
    }
  })
}
