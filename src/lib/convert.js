// Pure conversion algorithms. Every example, exercise answer, hint and solution comes from here.

export const DIGITS = '0123456789ABCDEF'
export const SUB = (n) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d])
export const fmt = (str, base) => `${str}${SUB(base)}`

export const BITS_PER_DIGIT = { 8: 3, 16: 4 }

export function digitValue(ch) {
  return DIGITS.indexOf(ch.toUpperCase())
}

// Positional weights: sum of digit × base^position.
export function toDecimal(str, base) {
  let total = 0
  for (const ch of str.toUpperCase()) {
    const v = digitValue(ch)
    if (v < 0 || v >= base) throw new Error(`"${ch}" is not a base-${base} digit`)
    total = total * base + v
  }
  return total
}

// Repeated division: remainders read bottom to top.
export function fromDecimal(n, base) {
  if (!Number.isInteger(n) || n < 0) throw new Error('Expected a non-negative integer')
  if (n === 0) return '0'
  let out = ''
  while (n > 0) {
    out = DIGITS[n % base] + out
    n = Math.floor(n / base)
  }
  return out
}

export function convert(str, from, to) {
  return fromDecimal(toDecimal(str, from), to)
}

export const padBits = (bits, k) => bits.padStart(Math.ceil(bits.length / k) * k, '0')
export const stripZeros = (s) => s.replace(/^0+(?=.)/, '')

// Which teaching method a lesson uses.
export function methodFor(from, to) {
  if (to === 10) return 'positional'
  if (from === 10) return 'division'
  if (from === 2) return 'group'
  if (to === 2) return 'expand'
  return 'bridge' // octal <-> hex, through binary
}

/* ---------- Step builders ----------
   explain() returns { method, from, to, input, result, data, steps }.
   Each step: { title, text, reveal, ask? }  where `reveal` tells the visual how much to show
   and `ask` = { prompt, answer, base } is the student's "your turn" question. */

function positional(input, base) {
  const ds = input.toUpperCase().split('')
  const rows = ds.map((d, i) => {
    const pos = ds.length - 1 - i
    const weight = base ** pos
    return { digit: d, value: digitValue(d), pos, weight, product: digitValue(d) * weight }
  })
  const result = String(rows.reduce((s, r) => s + r.product, 0))
  const steps = [
    {
      title: 'Label each position',
      text: `Number the positions from the right, starting at 0. Each position is worth ${base} times the one to its right.`,
      reveal: { weights: true, products: 0 },
    },
  ]
  // Walk from the rightmost (smallest) place, like you would by hand.
  ;[...rows].reverse().forEach((r, k) => {
    const valNote = r.value > 9 ? ` (${r.digit} means ${r.value})` : ''
    steps.push({
      title: `Position ${r.pos}`,
      text:
        r.value === 0
          ? `The digit here is 0, so it adds nothing: 0 × ${r.weight} = 0.`
          : `Digit ${r.digit}${valNote} sits in position ${r.pos}, worth ${base}^${r.pos} = ${r.weight}. So it adds ${r.value} × ${r.weight}.`,
      reveal: { weights: true, products: k + 1 },
      ask: r.value === 0 ? undefined : { prompt: `${r.value} × ${r.weight} = ?`, answer: String(r.product), base: 10 },
    })
  })
  steps.push({
    title: 'Add everything up',
    text: `Add all the products: ${rows.map((r) => r.product).join(' + ')}.`,
    reveal: { weights: true, products: rows.length, sum: true },
    ask: { prompt: 'What is the total?', answer: result, base: 10 },
  })
  return { data: { rows, base }, steps, result }
}

function division(input, base) {
  let n = Number.parseInt(input, 10)
  const rows = []
  do {
    rows.push({ n, q: Math.floor(n / base), r: n % base, digit: DIGITS[n % base] })
    n = Math.floor(n / base)
  } while (n > 0)
  const result = rows.map((r) => r.digit).reverse().join('')
  const steps = rows.map((r, i) => ({
    title: i === 0 ? 'Divide by ' + base : 'Divide the quotient again',
    text:
      `${r.n} ÷ ${base} = ${r.q}, remainder ${r.r}.` +
      (r.r > 9 ? ` In base ${base} the remainder ${r.r} is written as the digit ${r.digit}.` : '') +
      (r.q === 0 ? ' The quotient is 0, so we stop.' : ` Carry the quotient ${r.q} down to the next row.`),
    reveal: { rows: i + 1 },
    ask: { prompt: `${r.n} ÷ ${base}: what is the remainder${base === 16 ? ' (as a hex digit)' : ''}?`, answer: r.digit, base },
  }))
  steps.push({
    title: 'Read the remainders bottom to top',
    text: `The first remainder is the ones place (the smallest), and the last remainder is the biggest place. So we read from the bottom row up.`,
    reveal: { rows: rows.length, read: true },
    ask: { prompt: 'Read the remainders from bottom to top:', answer: result, base },
  })
  return { data: { rows, base }, steps, result }
}

function grouping(bits, k, target) {
  const padded = padBits(bits, k)
  const groups = []
  for (let i = 0; i < padded.length; i += k) {
    const g = padded.slice(i, i + k)
    groups.push({ bits: g, digit: DIGITS[Number.parseInt(g, 2)] })
  }
  return { padded, groups, result: stripZeros(groups.map((g) => g.digit).join('')), k, target }
}

function groupSteps(gr, offset = 0, label = '') {
  const { groups, k, target } = gr
  const steps = [
    {
      title: `${label}Split into groups of ${k}`,
      text: `Start from the right and cut the bits into groups of ${k}.` + (gr.padNote ? ` ${gr.padNote}` : ''),
      reveal: { groupsShown: true, mapped: 0, phase: offset },
    },
  ]
  groups.forEach((g, i) =>
    steps.push({
      title: `${label}Group ${i + 1} of ${groups.length}`,
      text: `${g.bits} → ${weightsSentence(g.bits)} = ${Number.parseInt(g.bits, 2)}${target === 16 && Number.parseInt(g.bits, 2) > 9 ? `, written ${g.digit} in hex` : ''}.`,
      reveal: { groupsShown: true, mapped: i + 1, phase: offset },
      ask: { prompt: `${g.bits} is which ${target === 8 ? 'octal' : 'hex'} digit?`, answer: g.digit, base: target },
    }),
  )
  steps.push({
    title: `${label}Join the digits`,
    text: 'Write the digits side by side, in the same order.' + (groups.length > 1 && groups[0].digit === '0' ? ' A leading 0 can be dropped.' : ''),
    reveal: { groupsShown: true, mapped: groups.length, joined: true, phase: offset },
    ask: { prompt: 'What is the final answer?', answer: gr.result, base: target },
  })
  return steps
}

// "101" -> "4 + 0 + 1"
function weightsSentence(bits) {
  return bits
    .split('')
    .map((b, i) => (b === '1' ? 2 ** (bits.length - 1 - i) : 0))
    .join(' + ')
}

function expanding(input, from) {
  const k = BITS_PER_DIGIT[from]
  const rows = input
    .toUpperCase()
    .split('')
    .map((d) => ({ digit: d, value: digitValue(d), bits: digitValue(d).toString(2).padStart(k, '0') }))
  const joined = rows.map((r) => r.bits).join('')
  return { rows, k, from, joined, result: stripZeros(joined) }
}

function expandSteps(ex, offset = 0, label = '', finalAsk = true) {
  const { rows, k, from } = ex
  const steps = rows.map((r, i) => ({
    title: `${label}Digit ${r.digit}`,
    text: `${r.digit}${r.value > 9 ? ` (= ${r.value})` : ''} becomes exactly ${k} bits: ${r.bits}  (${weightsSentence(r.bits)} = ${r.value}).`,
    reveal: { expanded: i + 1, phase: offset },
    ask: { prompt: `Write ${r.digit}${SUB(from)} as ${k} bits:`, answer: r.bits, base: 2, exact: true },
  }))
  steps.push({
    title: `${label}Join the bits`,
    text:
      'Put all the bit groups together in order.' +
      (ex.joined !== ex.result ? ' Zeros at the very front don’t change the value, so you can drop them.' : ''),
    reveal: { expanded: rows.length, joined: true, phase: offset },
    ask: finalAsk ? { prompt: 'Write the full binary number:', answer: ex.result, base: 2 } : undefined,
  })
  return steps
}

export function explain(input, from, to) {
  input = String(input).toUpperCase()
  const method = methodFor(from, to)
  let out
  if (method === 'positional') out = positional(input, from)
  else if (method === 'division') out = division(input, to)
  else if (method === 'group') {
    const gr = grouping(input, BITS_PER_DIGIT[to], to)
    const extra = gr.padded.length - input.length
    gr.padNote = extra ? `The last group on the left is short, so add ${extra} zero${extra > 1 ? 's' : ''} in front: ${gr.padded}.` : ''
    out = { data: gr, steps: groupSteps(gr), result: gr.result }
  } else if (method === 'expand') {
    const ex = expanding(input, from)
    out = { data: ex, steps: expandSteps(ex), result: ex.result }
  } else {
    const ex = expanding(input, from)
    const gr = grouping(ex.result, BITS_PER_DIGIT[to], to)
    const extra = gr.padded.length - ex.result.length
    gr.padNote = extra ? `Pad the left with ${extra} zero${extra > 1 ? 's' : ''} so the groups come out even: ${gr.padded}.` : ''
    const steps = [
      ...expandSteps(ex, 0, 'Part 1: ', true),
      ...groupSteps(gr, 1, 'Part 2: '),
    ]
    out = { data: { ex, gr }, steps, result: gr.result }
  }
  return { method, from, to, input, ...out }
}
