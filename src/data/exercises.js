import { fromDecimal } from '../lib/convert.js'

// Decimal value ranges for each difficulty. Answers are always computed, never typed by hand.
const RANGES = {
  easy: [3, 31],
  medium: [32, 255],
  hard: [256, 4095],
}
// Anything touching binary: keep the bit strings readable.
const RANGES_BIN = { easy: [3, 31], medium: [32, 255], hard: [256, 1023] }

export const TIERS = ['easy', 'easy', 'easy', 'medium', 'medium', 'medium', 'medium', 'hard', 'hard', 'hard']

/** How much step-by-step support each tier gets: the worksheet starts open, can be opened, or only via hints. */
export const SUPPORT = { easy: 'open', medium: 'offer', hard: 'hint' }

const rand = ([lo, hi]) => lo + Math.floor(Math.random() * (hi - lo + 1))

function makeOne(lesson, tier, used, random) {
  const ranges = lesson.to === 2 || lesson.from === 2 ? RANGES_BIN : RANGES
  let n
  do n = random(ranges[tier])
  while (used.has(`${lesson.id}:${n}`))
  used.add(`${lesson.id}:${n}`)
  return { lessonId: lesson.id, tier, from: lesson.from, to: lesson.to, input: fromDecimal(n, lesson.from), answer: fromDecimal(n, lesson.to) }
}

/** 10 fresh exercises: 3 easy, 4 medium, 3 hard. No repeated numbers. */
export function makeExercises(lesson, random = rand) {
  const used = new Set()
  return TIERS.map((tier) => makeOne(lesson, tier, used, random))
}

/** Mixed review: 10 exercises across the given lessons, more often from lessons with more mistakes. */
export function makeReview(lessons, mistakes = {}, random = rand) {
  const pool = lessons.flatMap((l) => Array(1 + Math.min(4, mistakes[l.id] || 0)).fill(l))
  const used = new Set()
  return TIERS.map((tier) => makeOne(pool[random([0, pool.length - 1])], tier, used, random))
}

/** 10 for a clean first try. Hint −3, each extra try −2, each worksheet step shown −1. Never below 3 once solved. */
export function scoreFor({ tries, hinted, shown = 0, revealed }) {
  if (revealed) return 0
  return Math.max(3, 10 - (hinted ? 3 : 0) - 2 * (tries - 1) - shown)
}
