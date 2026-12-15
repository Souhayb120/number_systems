import { useState } from 'react'
import { ChevronLeft, ChevronRight, Eye, Check } from 'lucide-react'
import { StepVisual } from './Visuals.jsx'
import { N } from './Tiles.jsx'
import { isCorrect, normalize } from '../lib/answer.js'
import { SYSTEMS } from '../data/lessons.js'
import { Button } from './ui.jsx'

/** Guided example: one step at a time, the student tries each step before it is revealed. */
export default function Walkthrough({ ex, onFinish, finishLabel = 'Finish example' }) {
  const [i, setI] = useState(0)
  const [resolved, setResolved] = useState({}) // step index -> 'solved' | 'shown'
  const [value, setValue] = useState('')
  const [msg, setMsg] = useState(null)

  const step = ex.steps[i]
  const waiting = step.ask && !resolved[i]
  const reveal = waiting ? (ex.steps[i - 1]?.reveal ?? {}) : step.reveal
  const last = i === ex.steps.length - 1

  const go = (to) => {
    setI(to)
    setValue('')
    setMsg(null)
  }
  const check = (e) => {
    e.preventDefault()
    const n = normalize(value, step.ask.base, { keepZeros: true })
    if (n.error) return setMsg({ bad: true, text: n.error })
    if (isCorrect(value, step.ask.answer, step.ask.base, step.ask.exact)) {
      setResolved({ ...resolved, [i]: 'solved' })
      setMsg({ text: 'Exactly right.' })
    } else setMsg({ bad: true, text: 'Not quite. Have another go, or tap “Show me”.' })
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-lg">
        Convert <N value={ex.input} base={ex.from} /> to {SYSTEMS[ex.to].name.toLowerCase()}.
      </p>

      <StepVisual ex={ex} reveal={reveal} />

      <div className="rounded-2xl bg-card border border-line p-5 min-h-44 flex flex-col gap-3" aria-live="polite">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-semibold text-lg">{step.title}</h3>
          <span className="text-sm text-muted shrink-0">
            Step {i + 1} of {ex.steps.length}
          </span>
        </div>

        {waiting ? (
          <form onSubmit={check} className="flex flex-col gap-3">
            <label className="text-muted" htmlFor={`ask-${i}`}>
              Your turn: {step.ask.prompt}
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id={`ask-${i}`}
                autoFocus
                value={value}
                onChange={(e) => setValue(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                className="font-mono text-lg w-44 rounded-xl border border-line bg-paper px-3 py-2 focus:border-bin outline-none"
              />
              <Button type="submit">
                <Check size={18} /> Check
              </Button>
              <Button type="button" variant="ghost" onClick={() => setResolved({ ...resolved, [i]: 'shown' })}>
                <Eye size={18} /> Show me
              </Button>
            </div>
            {msg && <p className={msg.bad ? 'text-warn' : 'text-good'}>{msg.text}</p>}
          </form>
        ) : (
          <div className="anim-rise flex flex-col gap-2">
            {msg && !msg.bad && <p className="text-good font-medium">{msg.text}</p>}
            <p className="leading-relaxed">{step.text}</p>
          </div>
        )}
      </div>

      <div className="flex justify-between gap-2">
        <Button variant="ghost" disabled={i === 0} onClick={() => go(i - 1)}>
          <ChevronLeft size={18} /> Back
        </Button>
        {last ? (
          <Button disabled={waiting} onClick={onFinish}>
            {finishLabel} <ChevronRight size={18} />
          </Button>
        ) : (
          <Button disabled={waiting} onClick={() => go(i + 1)}>
            Next step <ChevronRight size={18} />
          </Button>
        )}
      </div>
    </div>
  )
}
