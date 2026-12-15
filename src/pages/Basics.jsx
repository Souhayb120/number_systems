import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronLeft, ChevronRight, Minus, Plus, RotateCcw, Check } from 'lucide-react'
import { fromDecimal } from '../lib/convert.js'
import { isCorrect, normalize } from '../lib/answer.js'
import { SYSTEMS } from '../data/lessons.js'
import { useProgress } from '../state/progress.jsx'
import { tone, N } from '../components/Tiles.jsx'
import AnswerInput from '../components/AnswerInput.jsx'
import { Button } from '../components/ui.jsx'
import { Dots } from './Lesson.jsx'

/** Lesson 0: place value and counting in any base, before any conversion. */
export default function Basics() {
  const { dispatch } = useProgress()
  const nav = useNavigate()
  const [i, setI] = useState(0)
  const [checked, setChecked] = useState(false)

  const cards = [
    <div className="flex flex-col gap-5">
      <h2 className="text-2xl font-semibold">Every digit has a place</h2>
      <p className="text-lg leading-relaxed max-w-2xl">
        In 352, the 3 doesn’t mean three. It means three <b>hundreds</b>. A digit’s value depends on where it sits.
      </p>
      <div className="flex flex-wrap items-end gap-3 font-mono" style={tone(10)}>
        {[
          ['3', 100],
          ['5', 10],
          ['2', 1],
        ].map(([d, w]) => (
          <div key={w} className="flex flex-col items-center gap-1.5">
            <span className="h-14 w-12 grid place-items-center rounded-xl text-3xl font-semibold bg-(--cs) text-(--c)">{d}</span>
            <span className="text-sm text-muted">× {w}</span>
            <span className="text-sm font-semibold">{d * w}</span>
          </div>
        ))}
        <span className="pb-1 text-muted">300 + 50 + 2 = 352</span>
      </div>
      <p className="text-muted">Each place is worth 10 times the place on its right. That “10” is the base.</p>
    </div>,
    <div className="flex flex-col gap-5">
      <h2 className="text-2xl font-semibold">Counting is a roll-over</h2>
      <p className="text-lg leading-relaxed max-w-2xl">
        Press +1 and watch the right-hand digit. When it passes 9 it rolls back to 0, and the next place goes up by one. Like a car’s odometer.
      </p>
      <Odometer base={10} start={7} />
    </div>,
    <div className="flex flex-col gap-5">
      <h2 className="text-2xl font-semibold">Same rule, different number of digits</h2>
      <p className="text-lg leading-relaxed max-w-2xl">
        Other bases follow exactly the same rule. They just roll over sooner (or later). Pick a base and count.
      </p>
      <Odometer pick start={6} />
    </div>,
    <div className="flex flex-col gap-5">
      <h2 className="text-2xl font-semibold">So, what is a base?</h2>
      <p className="text-lg leading-relaxed max-w-2xl">
        The base is how many digits a system has. It’s also what each place is multiplied by as you move left.
      </p>
      <div className="grid sm:grid-cols-2 gap-3">
        {[2, 8, 10, 16].map((b) => (
          <div key={b} className="rounded-xl border border-line p-4 flex flex-col gap-1.5" style={tone(b)}>
            <p className="font-semibold text-(--c)">
              {SYSTEMS[b].name} <span className="text-muted font-normal">(base {b})</span>
            </p>
            <p className="font-mono text-sm">Digits: {SYSTEMS[b].digits}</p>
            <p className="font-mono text-sm text-muted">
              Places: … {b ** 3}, {b ** 2}, {b}, 1
            </p>
          </div>
        ))}
      </div>
      <p className="text-muted">
        That’s why <N value="10" base={2} /> is two, <N value="10" base={8} /> is eight and <N value="10" base={16} /> is sixteen.
      </p>
    </div>,
    <QuickCheck
      onDone={() => {
        setChecked(true)
        dispatch({ type: 'basics' })
      }}
    />,
  ]
  const last = i === cards.length - 1

  return (
    <div className="flex flex-col gap-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-muted hover:text-ink w-fit">
        <ArrowLeft size={16} /> All lessons
      </Link>
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold">How numbers work</h1>
        <p className="text-muted">Lesson 0, about 5 minutes. Start here if “base” is a new word.</p>
      </div>

      <div key={i} className="anim-rise rounded-2xl bg-card border border-line p-6 sm:p-8 min-h-80">
        {cards[i]}
      </div>
      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" disabled={i === 0} onClick={() => setI(i - 1)}>
          <ChevronLeft size={18} /> Back
        </Button>
        <Dots count={cards.length} index={i} onPick={setI} />
        {last ? (
          <Button disabled={!checked} onClick={() => nav('/lesson/bin-to-dec')}>
            First lesson <ChevronRight size={18} />
          </Button>
        ) : (
          <Button onClick={() => setI(i + 1)}>
            Next <ChevronRight size={18} />
          </Button>
        )}
      </div>
    </div>
  )
}

/** A counter whose digits roll over at the base. */
function Odometer({ base: fixed, pick, start = 0 }) {
  const [base, setBase] = useState(fixed ?? 2)
  const [n, setN] = useState(start)
  const digits = fromDecimal(n, base).padStart(base === 2 ? 6 : 4, '0')
  const set = (v) => setN(Math.max(0, Math.min(base ** digits.length - 1, v)))

  return (
    <div className="flex flex-col gap-4">
      {pick && (
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Base">
          {[2, 8, 16].map((b) => (
            <button
              key={b}
              role="radio"
              aria-checked={base === b}
              onClick={() => {
                setBase(b)
                setN(b - 2)
              }}
              style={tone(b)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium border ${base === b ? 'bg-(--cs) text-(--c) border-(--c)' : 'border-line text-muted'}`}
            >
              {SYSTEMS[b].name}
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-end gap-2" style={tone(base)} aria-live="polite" aria-label={`Counter shows ${digits} in base ${base}, which is ${n}`}>
        {[...digits].map((d, k) => {
          const p = digits.length - 1 - k
          return (
            <div key={k} className="flex flex-col items-center gap-1.5" aria-hidden>
              <span className="h-16 w-12 overflow-hidden grid place-items-center rounded-xl bg-ink text-paper font-mono text-3xl font-semibold">
                <span key={d} className="anim-roll">
                  {d}
                </span>
              </span>
              <span className="font-mono text-xs text-(--c)">{base ** p}</span>
            </div>
          )
        })}
        <span className="pb-6 pl-2 text-muted">
          = {n} in decimal
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="ghost" onClick={() => set(n - 1)} aria-label="Count down">
          <Minus size={18} />
        </Button>
        <Button onClick={() => set(n + 1)}>
          <Plus size={18} /> 1
        </Button>
        <Button variant="ghost" onClick={() => set(n - (n % base) + base - 1)}>
          Jump to just before a roll-over
        </Button>
        <Button variant="ghost" onClick={() => set(0)} aria-label="Reset to zero">
          <RotateCcw size={18} />
        </Button>
      </div>
    </div>
  )
}

const QUESTIONS = [
  { q: 'Counting in binary: what comes after 111?', base: 2, answer: '1000', why: 'Every place is at its biggest digit (1), so they all roll over, like 999 + 1 = 1000.' },
  { q: 'Counting in octal: what comes after 17?', base: 8, answer: '20', why: '7 is the biggest octal digit, so it rolls over to 0 and the 1 becomes 2.' },
]

function QuickCheck({ onDone }) {
  const [k, setK] = useState(0)
  const [value, setValue] = useState('')
  const [msg, setMsg] = useState(null)
  const done = k >= QUESTIONS.length
  const item = QUESTIONS[Math.min(k, QUESTIONS.length - 1)]

  const check = (e) => {
    e.preventDefault()
    const n = normalize(value, item.base)
    if (n.error) return setMsg({ bad: true, text: n.error })
    if (!isCorrect(value, item.answer, item.base)) return setMsg({ bad: true, text: `Not quite. Use the counter on the earlier cards if it helps. Hint: ${item.why.split(',')[0]}.` })
    setMsg({ text: `Yes! ${item.why}` })
    setValue('')
    if (k + 1 === QUESTIONS.length) onDone()
    setK(k + 1)
  }

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-2xl font-semibold">Quick check</h2>
      {!done && (
        <form onSubmit={check} className="flex flex-col gap-3">
          <p className="text-lg">
            {k + 1}. {item.q}
          </p>
          <div className="flex flex-wrap items-start gap-2">
            <AnswerInput id={`basics-${k}`} label={item.q} value={value} onChange={setValue} base={item.base} size="md" autoFocus />
            <Button type="submit">
              <Check size={18} /> Check
            </Button>
          </div>
        </form>
      )}
      {msg && <p className={`anim-rise ${msg.bad ? 'text-warn' : 'text-good'}`}>{msg.text}</p>}
      {done && <p className="text-lg">You’re ready. Next: turn binary into normal numbers.</p>}
    </div>
  )
}
