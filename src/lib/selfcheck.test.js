// Run: npm test
import assert from 'node:assert/strict'
import { toDecimal, fromDecimal, convert, explain } from './convert.js'
import { normalize, isCorrect, diagnose, hintFor, summary } from './answer.js'
import { LESSONS } from '../data/lessons.js'
import { makeExercises } from '../data/exercises.js'

const BASES = [2, 8, 10, 16]
let checks = 0
const ok = (...a) => (assert.equal(...a), checks++)

// 1. Algorithms agree with the platform for every pair of bases over a wide range.
for (let n = 0; n <= 5000; n++)
  for (const from of BASES)
    for (const to of BASES) {
      const src = n.toString(from).toUpperCase()
      ok(toDecimal(src, from), n)
      ok(convert(src, from, to), n.toString(to).toUpperCase())
    }

// 2. The spec's example.
ok(fromDecimal(13, 2), '1101')
ok(explain('13', 10, 2).steps.slice(0, 4).map((s) => s.ask.answer).join(''), '1011') // remainders top to bottom

// 3. Every step-by-step explanation lands on the right answer, and every "your turn" answer is valid.
for (let n = 1; n <= 1500; n++)
  for (const l of LESSONS) {
    const input = n.toString(l.from).toUpperCase()
    const ex = explain(input, l.from, l.to)
    ok(ex.result, n.toString(l.to).toUpperCase(), `${l.id} ${input}`)
    for (const s of ex.steps) if (s.ask) ok(isCorrect(s.ask.answer, s.ask.answer, s.ask.base, s.ask.exact), true)
  }

// 4. Answer validation.
ok(isCorrect('ff', 'FF', 16), true)
ok(isCorrect('0x00Ff', 'FF', 16), true)
ok(isCorrect(' 0001 1010 ', '11010', 2), true)
ok(isCorrect('0b11010', '11010', 2), true)
ok(isCorrect('11010₂', '11010', 2), true)
ok(isCorrect('0', '0', 10), true)
ok(isCorrect('1011', '1101', 2), false)
ok(isCorrect('10', '010', 2, true), false) // exact width wanted: "010"
ok(isCorrect('010', '010', 2, true), true)
ok(!!normalize('12', 2).error, true)
ok(!!normalize('8', 8).error, true)
ok(!!normalize('G', 16).error, true)
ok(!!normalize('', 10).error, true)
ok(normalize('0', 2).value, '0')

// 5. Mistake diagnosis catches the classic errors.
const ex = (from, to, input) => ({ from, to, input, answer: convert(input, from, to) })
assert.match(diagnose('1011', ex(10, 2, '13')), /wrong order/)
assert.match(diagnose('11', ex(2, 10, '1101')), /from the right/) // read 1011 = 11
assert.match(diagnose('3', ex(2, 10, '1101')), /added the digits/)
assert.match(diagnose('64', ex(2, 8, '1101')), /from the right/) // 110|1 -> 6,4
assert.match(diagnose('10110', ex(8, 2, '52')), /exactly 3 bits/)
assert.match(diagnose('9', ex(10, 8, '20')), /valid octal digit/)
checks += 6

// 6. Exercises: exactly 10, 3/4/3 split, correct answers, getting harder.
for (const l of LESSONS)
  for (let t = 0; t < 50; t++) {
    const list = makeExercises(l)
    ok(list.length, 10)
    ok(list.filter((e) => e.tier === 'easy').length, 3)
    ok(list.filter((e) => e.tier === 'hard').length, 3)
    ok(new Set(list.map((e) => e.input)).size, 10)
    for (const e of list) {
      ok(convert(e.input, e.from, e.to), e.answer)
      ok(isCorrect(e.answer.toLowerCase(), e.answer, e.to), true)
      assert.ok(hintFor(e).length > 10)
    }
  }

console.log(`All ${checks} checks passed.`)
// summary() runs for every method
for (const l of LESSONS) assert.ok(summary({ input: l.examples[0], from: l.from, to: l.to }).length > 3)

// 7. Scoring and mixed review.
import { scoreFor, makeReview } from '../data/exercises.js'
ok(scoreFor({ tries: 1, hinted: false }), 10)
ok(scoreFor({ tries: 1, hinted: true }), 7)
ok(scoreFor({ tries: 2, hinted: false, shown: 1 }), 7)
ok(scoreFor({ tries: 9, hinted: true, shown: 5 }), 3)
ok(scoreFor({ tries: 1, hinted: false, revealed: true }), 0)
{
  const three = LESSONS.slice(0, 3)
  for (let t = 0; t < 200; t++) {
    const r = makeReview(three, { [three[0].id]: 50 })
    ok(r.length, 10)
    ok(new Set(r.map((e) => e.lessonId + e.input)).size, 10)
    for (const e of r) ok(convert(e.input, e.from, e.to), e.answer)
  }
  // a lesson with many mistakes shows up more often
  let heavy = 0
  for (let t = 0; t < 300; t++) heavy += makeReview(three, { [three[0].id]: 50 }).filter((e) => e.lessonId === three[0].id).length
  assert.ok(heavy / 3000 > 0.5, 'review should favour weak lessons')
}
console.log('Scoring and review checks passed.')
