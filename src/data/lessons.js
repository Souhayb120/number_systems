import { methodFor } from '../lib/convert.js'

export const SYSTEMS = {
  2: {
    name: 'Binary',
    short: 'BIN',
    digits: '0 1',
    color: 'bin',
    what: 'Binary uses only two digits: 0 and 1. Think of a row of light switches. Each switch is off (0) or on (1).',
    where: 'Computers store everything in binary, because a circuit is either off or on.',
    sample: '1101',
  },
  10: {
    name: 'Decimal',
    short: 'DEC',
    digits: '0 1 2 3 4 5 6 7 8 9',
    color: 'dec',
    what: 'Decimal is the system you already use every day. It has ten digits, 0 to 9, probably because we have ten fingers.',
    where: 'Prices, ages, scores: almost every number you read is decimal.',
    sample: '13',
  },
  8: {
    name: 'Octal',
    short: 'OCT',
    digits: '0 1 2 3 4 5 6 7',
    color: 'oct',
    what: 'Octal uses eight digits, 0 to 7. After 7 comes 10, which means “one eight and zero ones”.',
    where: 'One octal digit is exactly 3 bits, so octal is a short way to write binary. Unix file permissions like 755 are octal.',
    sample: '15',
  },
  16: {
    name: 'Hexadecimal',
    short: 'HEX',
    digits: '0–9 A B C D E F',
    color: 'hex',
    what: 'Hexadecimal (“hex”) uses sixteen digits. After 9 it borrows letters: A=10, B=11, C=12, D=13, E=14, F=15.',
    where: 'One hex digit is exactly 4 bits. Web colors like #FF8800 and memory addresses are written in hex.',
    sample: 'D',
  },
}

// Short explanation cards for each method, shown one at a time.
export const METHODS = {
  positional: {
    name: 'Place values',
    cards: (from) => [
      {
        title: 'Every place has a weight',
        text: `In decimal, 352 means 3 hundreds + 5 tens + 2 ones. Base ${from} works the same way, but each place is worth ${from} times the place to its right.`,
        visual: 'weights',
      },
      { title: 'Multiply each digit by its weight', text: 'A digit tells you how many of that weight you have. A 0 means none.' },
      { title: 'Add the results', text: 'The sum of all the products is the decimal value. That’s the whole method.' },
    ],
  },
  division: {
    name: 'Repeated division',
    cards: (_, to) => [
      {
        title: `Divide by ${to}, keep the remainder`,
        text: `The remainder after dividing by ${to} is exactly what is left over for the ones place. It is always smaller than ${to}, so it’s always a valid digit.`,
      },
      { title: 'Repeat with the quotient', text: 'Divide the quotient again, and again, until the quotient becomes 0.', visual: 'division' },
      {
        title: 'Read bottom to top',
        text: 'The first remainder is the smallest place (ones). Each later remainder is a bigger place. So the last remainder you wrote is the first digit of the answer.',
      },
    ],
  },
  group: {
    name: 'Bit grouping',
    cards: (_, to) => {
      const k = to === 8 ? 3 : 4
      return [
        {
          title: `${k} bits make exactly one digit`,
          text: `${k} bits can count from 0 to ${2 ** k - 1}, which is exactly the ${to} digits of ${to === 8 ? 'octal' : 'hex'}. So each group of ${k} bits becomes one digit, with no arithmetic on the whole number.`,
          visual: 'table',
        },
        { title: 'Group from the right', text: `Cut the bits into groups of ${k}, starting at the right end. If the leftmost group is short, add zeros in front. Zeros at the front never change a value.` },
        { title: 'Swap each group for its digit', text: 'Use the table, or add the weights inside the group (4-2-1 or 8-4-2-1). Then write the digits in order.' },
      ]
    },
  },
  expand: {
    name: 'Digit expansion',
    cards: (from) => {
      const k = from === 8 ? 3 : 4
      return [
        {
          title: `One digit becomes ${k} bits`,
          text: `This is bit grouping in reverse. Each ${from === 8 ? 'octal' : 'hex'} digit turns into exactly ${k} bits.`,
          visual: 'table',
        },
        { title: `Always write all ${k} bits`, text: `2 must be written as ${'10'.padStart(k, '0')}, not 10. Dropping a zero inside the number shifts everything and changes the value.` },
        { title: 'Join, then tidy up', text: 'Put the bit groups side by side. Zeros at the very front can be removed.' },
      ]
    },
  },
  bridge: {
    name: 'Binary bridge',
    cards: (from, to) => [
      {
        title: 'Use binary as a bridge',
        text: `Octal digits are 3 bits and hex digits are 4 bits. Both connect easily to binary, so we go ${from === 8 ? 'octal' : 'hex'} → binary → ${to === 8 ? 'octal' : 'hex'}.`,
        visual: 'table',
      },
      { title: `Part 1: expand to bits`, text: `Turn each ${from === 8 ? 'octal' : 'hex'} digit into exactly ${from === 8 ? 3 : 4} bits.` },
      { title: `Part 2: regroup`, text: `Regroup the same bits into groups of ${to === 8 ? 3 : 4}, from the right, and turn each group into a digit.` },
    ],
  },
}

const WHY = {
  '2-10': 'To read what a computer stores. 01000001 means little to us, but 65 does.',
  '10-2': 'To see how a computer stores a number you know. This is how 13 becomes switches.',
  '2-8': 'Long binary is hard to read. Octal writes the same bits three times shorter.',
  '8-2': 'To see the actual bits behind an octal value, like the permission 7 = 111 (read, write, run).',
  '2-16': 'Hex writes binary four times shorter. That’s why programmers use it for bytes and colors.',
  '16-2': 'To see the bits inside a hex value, like a color or a memory address.',
  '10-8': 'To write a number in octal, for example to set file permissions.',
  '10-16': 'To write a number in hex, for example the red amount 255 in a color code (FF).',
  '8-10': 'To understand how big an octal number really is.',
  '16-10': 'To understand a hex value as a normal number. #80 of red is 128 out of 255.',
  '8-16': 'Both are short forms of binary. Sometimes you need to switch from one to the other.',
  '16-8': 'To move a hex value into a system that expects octal.',
}

const nm = (b) => SYSTEMS[b].name.toLowerCase()

// One multiple-choice question at the end of "Learn the idea", checking the key idea of the method.
export const CHECKS = {
  positional: (from) => ({
    q: `In base ${from}, how much is the second place from the right worth?`,
    options: [String(from), String(from * from), '10'],
    answer: 0,
    why: `Places go 1, ${from}, ${from * from}, … from the right, so the second place is worth ${from}.`,
  }),
  division: (_, to) => ({
    q: `You divide by ${to} again and again. Which remainder becomes the leftmost digit of the answer?`,
    options: ['The first remainder', 'The last remainder'],
    answer: 1,
    why: 'The first remainder is the ones place. The last one is the biggest place, so it goes on the left.',
  }),
  group: (_, to) => ({
    q: `How many bits make exactly one ${nm(to)} digit?`,
    options: ['2', '3', '4'],
    answer: to === 8 ? 1 : 2,
    why: `${to === 8 ? '3 bits count 0–7' : '4 bits count 0–15'}, exactly the digits of ${nm(to)}.`,
  }),
  expand: (from) =>
    from === 8
      ? { q: 'The octal digit 5 written as bits is:', options: ['101', '0101', '11'], answer: 0, why: 'Each octal digit becomes exactly 3 bits: 5 = 4 + 1 = 101.' }
      : { q: 'The hex digit A written as bits is:', options: ['101', '1010', '01010'], answer: 1, why: 'A = 10 = 8 + 2, and each hex digit becomes exactly 4 bits: 1010.' },
  bridge: () => ({
    q: 'Which system do we pass through on the way?',
    options: ['Decimal', 'Binary'],
    answer: 1,
    why: 'Octal and hex digits are both whole groups of bits, so binary connects them without any arithmetic.',
  }),
}

// Unique lessons, grouped by the system you start from (no duplicates).
const DEFS = [
  [2, 10, 1, [1101, 101101, 11111111]],
  [2, 8, 1, [110101, 1111, 10110111]],
  [2, 16, 1, [10111010, 111001, 110011110001]],
  [10, 2, 1, [13, 37, 100]],
  [10, 8, 2, [83, 200, 511]],
  [10, 16, 2, [45, 255, 700]],
  [8, 10, 2, [17, 254, 1752]],
  [8, 2, 1, [52, 704, 365]],
  [8, 16, 3, [17, 376, 1234]],
  [16, 10, 2, ['2F', 'FF', '1A3']],
  [16, 2, 1, ['B7', '3C', '1F0']],
  [16, 8, 3, ['2B', 'FF', '1C9']],
]

export const LEVELS = { 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced' }

export const LESSONS = DEFS.map(([from, to, level, examples]) => ({
  id: `${SYSTEMS[from].short.toLowerCase()}-to-${SYSTEMS[to].short.toLowerCase()}`,
  from,
  to,
  level,
  method: methodFor(from, to),
  why: WHY[`${from}-${to}`],
  examples: examples.map(String),
}))

// Suggested learning order for "what next".
export const ORDER = ['bin-to-dec', 'dec-to-bin', 'bin-to-oct', 'oct-to-bin', 'bin-to-hex', 'hex-to-bin', 'oct-to-dec', 'hex-to-dec', 'dec-to-oct', 'dec-to-hex', 'oct-to-hex', 'hex-to-oct']

export const lessonById = (id) => LESSONS.find((l) => l.id === id)
