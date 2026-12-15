import { DIGITS, toDecimal, fromDecimal, padBits, stripZeros, BITS_PER_DIGIT, methodFor, fmt, explain } from './convert.js'

const NAMES = { 2: 'binary', 8: 'octal', 10: 'decimal', 16: 'hexadecimal' }
const PREFIX = { 2: /^0b/i, 8: /^0o/i, 16: /^(0x|#)/i }

// Accept "  0x1f ", "1f", "0001 1111", "1_111", "1F₁₆". Returns { value } or { error }.
export function normalize(raw, base, { keepZeros = false } = {}) {
  let s = String(raw ?? '')
    .trim()
    .replace(/[\s_,]/g, '')
    .replace(/[₀-₉]+$/, '')
    .toUpperCase()
  if (PREFIX[base]) s = s.replace(PREFIX[base], '')
  if (!s) return { error: 'Type an answer first.' }
  const allowed = DIGITS.slice(0, base)
  const bad = [...s].find((ch) => !allowed.includes(ch))
  if (bad) {
    const range = base === 16 ? '0–9 and A–F' : `0–${base - 1}`
    return { error: `“${bad}” isn’t a valid ${NAMES[base]} digit. ${cap(NAMES[base])} only uses ${range}.` }
  }
  return { value: keepZeros ? s : stripZeros(s) }
}

const cap = (s) => s[0].toUpperCase() + s.slice(1)

// Same value? Leading zeros are fine, except where `exact` asks for a fixed width (e.g. "3 bits").
export function isCorrect(raw, expected, base, exact = false) {
  const n = normalize(raw, base, { keepZeros: exact })
  if (n.error) return false
  return exact ? n.value === expected.toUpperCase() : n.value === stripZeros(expected.toUpperCase())
}

const reverse = (s) => [...s].reverse().join('')

/** Explain a wrong answer. Returns a short, specific message. */
export function diagnose(raw, ex) {
  const { input, from, to, answer } = ex
  const n = normalize(raw, to)
  if (n.error) return n.error
  const v = n.value
  const method = methodFor(from, to)

  if (method === 'division' && v === stripZeros(reverse(answer)))
    return 'You have the right remainders, but in the wrong order. The first remainder is the smallest place, so read them from the bottom up.'

  if (method === 'positional') {
    const rev = toDecimal(stripZeros(reverse(input.toUpperCase())) || '0', from)
    if (v === String(rev)) return 'Positions are counted from the right. The rightmost digit is position 0 (worth 1).'
    const digitSum = [...input].reduce((s, d) => s + DIGITS.indexOf(d.toUpperCase()), 0)
    if (v === String(digitSum)) return 'You added the digits themselves. Multiply each digit by its place weight first, then add.'
  }

  if (method === 'group' || method === 'bridge') {
    const bits = method === 'group' ? input : convert2(input, from)
    const k = BITS_PER_DIGIT[to]
    if (v === leftGrouped(bits, k, to))
      return `Group the bits starting from the right, not the left. Add zeros on the left if the last group is short.`
  }

  if (method === 'expand' || method === 'bridge') {
    const k = BITS_PER_DIGIT[from]
    const unpadded = [...input.toUpperCase()].map((d) => DIGITS.indexOf(d).toString(2)).join('')
    if (method === 'expand' && v === stripZeros(unpadded) && unpadded !== padExpanded(input, k))
      return `Every ${NAMES[from]} digit must become exactly ${k} bits. For example 2 is ${'10'.padStart(k, '0')}, not 10.`
  }

  // Generic: compare values and matching leading digits.
  const got = toDecimal(v, to)
  const want = toDecimal(answer, to)
  let msg = to === 10 ? `${got} is ${got > want ? 'too big' : 'too small'}.` : `Your answer equals ${got} in decimal, but ${fmt(input, from)} is ${want}.`
  if (v.length !== answer.length) msg += ` Your answer has ${v.length} digit${v.length > 1 ? 's' : ''}, and the correct one has ${answer.length}.`
  else {
    const i = [...v].findIndex((c, j) => c !== answer[j])
    msg += i > 0 ? ` The first ${i} digit${i > 1 ? 's are' : ' is'} right. Check the next one.` : ' Check the first digit.'
  }
  return msg
}

const convert2 = (input, from) => toDecimal(input, from).toString(2)
const padExpanded = (input, k) => [...input.toUpperCase()].map((d) => DIGITS.indexOf(d).toString(2).padStart(k, '0')).join('')

function leftGrouped(bits, k, to) {
  const out = []
  for (let i = 0; i < bits.length; i += k) out.push(DIGITS[Number.parseInt(bits.slice(i, i + k).padEnd(k, '0'), 2)])
  return stripZeros(out.join(''))
}

/** A first nudge, without giving away the answer. */
export function hintFor(ex) {
  const { input, from, to } = ex
  const method = methodFor(from, to)
  if (method === 'positional') {
    const d = input[0].toUpperCase()
    const pos = input.length - 1
    return `Start with the leftmost digit ${d}. It's in position ${pos}, so it's worth ${DIGITS.indexOf(d)} × ${from}^${pos} = ${DIGITS.indexOf(d) * from ** pos}. Do the same for every digit, then add.`
  }
  if (method === 'division') {
    const n = Number(input)
    return `Divide by ${to} again and again. First row: ${n} ÷ ${to} = ${Math.floor(n / to)}, remainder ${fromDecimal(n % to, to)}. Keep going until the quotient is 0, then read the remainders bottom to top.`
  }
  if (method === 'group') {
    const k = BITS_PER_DIGIT[to]
    const p = padBits(input, k)
    return `Split into groups of ${k} from the right: ${p.match(new RegExp(`.{${k}}`, 'g')).join(' ')}. Turn each group into one digit.`
  }
  if (method === 'expand') {
    const k = BITS_PER_DIGIT[from]
    const d = input[0].toUpperCase()
    return `Replace each digit with exactly ${k} bits. For example ${d} → ${DIGITS.indexOf(d).toString(2).padStart(k, '0')}.`
  }
  const bits = convert2(input, from)
  return `Use binary as a bridge. ${fmt(input, from)} in binary is ${bits}. Now regroup those bits in groups of ${BITS_PER_DIGIT[to]} from the right.`
}

/** One-line reason why the answer is right, shown after a correct submit. */
export function summary(ex) {
  const e = explain(ex.input, ex.from, ex.to)
  if (e.method === 'positional') return e.data.rows.filter((r) => r.product).map((r) => `${r.value}×${r.weight}`).join(' + ') + ` = ${e.result}`
  if (e.method === 'division') return `Remainders read from the bottom up: ${e.data.rows.map((r) => r.digit).reverse().join(' ')}`
  if (e.method === 'group') return e.data.groups.map((g) => `${g.bits} → ${g.digit}`).join(',  ')
  if (e.method === 'expand') return e.data.rows.map((r) => `${r.digit} → ${r.bits}`).join(',  ')
  return `${ex.input} → ${e.data.ex.result} in binary → regrouped: ${e.data.gr.groups.map((g) => `${g.bits} → ${g.digit}`).join(',  ')}`
}
